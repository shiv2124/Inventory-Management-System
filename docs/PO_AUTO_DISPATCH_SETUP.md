> **Copied legacy guide:** This email/Cloud Functions setup targets paid services and is not part of the Spark 2.0 plan. Do not run these commands. Replace the project placeholder only after the 2.0 Firebase project exists; this feature is not configured for this experiment.

# PR supplier orders and automatic email dispatch

> Optional backend deployment reference. The current Spark app does not run automatic supplier-email Cloud Functions; its dispatch status is unavailable. This document describes the retained optional backend, not a required step for Spark purchasing.

## Implemented flow

1. Requester submits a PR; manager reviews quantities as before.
2. Purchasing opens Prepare Purchase Orders and chooses one eligible supplier per approved product. Quantity is fixed. Costs, delivery dates and notes are entered on this screen.
3. Submit creates one PENDING_APPROVAL PO per supplier. There is no draft action in the preparation forms. PR-linked orders require PO review even when the creator also holds approval permission. Direct PO creation keeps its existing behaviour.
4. Manager approves or rejects each PO directly from its details card. A server trigger queues approved supplier POs automatically. Pending, rejected and cancelled orders are not sent.
5. PO rows show recorded email status. PO details show recipient, provider acceptance time, errors and permission-checked Queue supplier email / Retry email actions. Missing jobs and permission errors are explained in details without adding an “Email not queued” list badge.

A multi-supplier submission commits one PO at a time. If a later supplier fails, already saved orders remain linked and reserved. Only unallocated products are retried. Pending orders are not sent, and no physical stock is added by email dispatch.

## Required one-time setup (not performed by the UI)

The implementation uses Resend's HTTPS API, called only by Firebase Cloud Functions. No email credentials belong in Vite/React environment variables. Firebase billing and the services needed for second-generation Functions and Cloud Scheduler must be enabled.

`npm run firebase:deploy` publishes Firestore rules and indexes only. It does **not** deploy the email functions or configure email sending. The recipient address on a supplier is necessary, but does not configure the sender or worker.

1. Create a Resend sending API key and verify a sender domain in Resend. Use a real supplier inbox. Test-guide addresses ending in .example cannot receive mail and are rejected visibly.
2. From this repository, set the secret interactively:

```powershell
npx --yes firebase-tools functions:secrets:set RESEND_API_KEY --project YOUR_2_0_FIREBASE_PROJECT_ID
```

3. Configure the non-secret PO_EMAIL_FROM parameter with a verified sender, for example `PulseStore <purchases@your-real-domain.com>`. Set it in the Firebase deployment prompt, or in the ignored `functions/.env.YOUR_2_0_FIREBASE_PROJECT_ID` file. The empty default deliberately fails visibly instead of guessing a sender.
4. Publish this repository's firestore.rules using your existing Console copy/paste process. The new purchase_order_dispatches collection permits reads by purchasing staff and prohibits every browser write, including admin writes.
5. Publish the index in firestore.indexes.json (status + nextAttemptAt on purchase_order_dispatches). For CLI-managed indexes:

```powershell
npx --yes firebase-tools deploy --only firestore:indexes --project YOUR_2_0_FIREBASE_PROJECT_ID
```

6. Deploy the existing Functions codebase, which now also exports the PO dispatch functions:

```powershell
npx --yes firebase-tools deploy --only functions:sales --project YOUR_2_0_FIREBASE_PROJECT_ID
```

No deployment, secret configuration or real supplier email was performed during implementation. Local build/unit tests do not establish that live delivery is configured.

## Sending behaviour and recovery

- Automatic dispatch applies to PR-linked POs newly transitioning from PENDING_APPROVAL to ORDERED. Older approved orders and direct POs are not bulk emailed on deployment. After setup, an authorized purchasing user can open an older approved PR-linked PO's details and click **Queue supplier email** if no job exists. This creates one server-owned job for that existing PO; it does not create or re-approve a PO. Sent jobs cannot be requeued through this action.
- Email contains the approved product lines, quantities, unit costs, totals, payment terms, PR reference, expected delivery date and notes as a readable HTML/plain-text PO. It is not a PDF attachment.
- One server-owned dispatch document per PO snapshots the approved order and supplier. The payload is frozen on the first send attempt; retries preserve it.
- QUEUED / SENDING / RETRY / SENT / FAILED / REVIEW_REQUIRED are independent of purchase/receiving statuses. SENT means accepted by Resend, not delivered to the inbox or accepted by the supplier. Delivery/bounce webhooks are not implemented.
- A transaction lease prevents concurrent workers, and a stable Resend idempotency key prevents duplicate acceptance during its 24-hour retention window. Uncertain jobs stop after 23 hours and require provider-history investigation rather than blindly resending.
- Scheduled recovery runs every five minutes, including stale leases. Transient failures retry up to seven attempts; authorized staff can retry failed jobs within the safe window.
- Configuration/contact errors before the first API attempt can be corrected and retried. That retry refreshes the supplier contact. After any API attempt the recipient/payload remains frozen to preserve idempotency.
- A cancelled order is checked again before dispatch begins. Once an email request has started, cancellation cannot recall it; check provider history and communicate changes separately.
- A missing dispatch job is explained inside PO details. The removed “Email not queued” badge stays absent from the list. Permission failures are shown separately from missing jobs.

## Metro approved, but no email arrived

For the main snack request, Metro's PO is **₹1,130**, containing Balaji 40, Good Day 30 and Lay's 30. Patel's separate ₹400 PO uses its own supplier address, which is a dummy address in the manual guide. Only Metro's order should reach your real mailbox in this step.

1. Refresh the approved Metro PO and open its details. Check Supplier email dispatch:
   - **No email job exists:** check deployment below. After setup, use **Queue supplier email** on that same PO. Do not create a duplicate PO.
   - **Unable to read email sending details:** publish the current Firestore rules and check the signed-in purchasing user's access.
   - **Email failed:** read the displayed error. Missing RESEND_API_KEY / PO_EMAIL_FROM requires backend setup; invalid supplier email requires correction. Then use **Retry email**.
   - **Email queued / sending / retry scheduled:** check worker and scheduler logs.
   - **Email sent:** check the displayed To address and that mailbox's Spam folder. This means provider acceptance, not confirmed inbox delivery.
2. Sign in to the Firebase CLI and check the deployed functions:

```powershell
npx --yes firebase-tools login
npx --yes firebase-tools functions:list --project YOUR_2_0_FIREBASE_PROJECT_ID
```

Expect `queuePurchaseOrderEmail`, `sendPurchaseOrderEmail`, `retryQueuedPurchaseOrderEmails` and `retryPurchaseOrderEmail`. The earlier one-time setup section covers the secret, verified sender, index and functions deployment. Deploy the updated functions before using the new missing-job queue action.

The repository's local tests cannot establish the live project's configuration. A CLI authentication failure also does not prove that functions are absent; it means the deployment check could not be completed.

## Validation

```powershell
node --test functions/poDispatch.test.js
npm run build
```

Tests cover authorization, pending/direct exclusion, duplicate events/workers, escaped PO contents, cancellations, invalid contacts, missing configuration, network uncertainty, immutable retry payload and the expired retry window. They use a transactional in-memory Firestore substitute and a fake provider; live deployment and a controlled real-inbox test remain required.

References: https://resend.com/changelog/idempotency-keys and https://firebase.google.com/docs/functions/config-env
