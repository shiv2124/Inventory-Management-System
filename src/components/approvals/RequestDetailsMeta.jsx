import { requestAttribution, requestDate } from '../../data/approvalPresentation';

export default function RequestDetailsMeta({ request, currentUser, users, roles }) {
  const attribution = requestAttribution(request, currentUser, users, roles);
  return (
    <section aria-label="Request information" className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 mb-5 text-xs">
      <div className="flex items-center justify-between gap-3 mb-3">
        <h3 className="font-bold text-slate-900">Request information</h3>
        <span className="font-semibold text-slate-600">{request.status}</span>
      </div>
      <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div><dt className="text-slate-500 mb-1">Submitted by</dt><dd className="font-semibold text-slate-900 break-words">{attribution.name}</dd></div>
        <div><dt className="text-slate-500 mb-1">{attribution.roleLabel}</dt><dd className="font-semibold text-slate-900 break-words">{attribution.role}</dd></div>
        <div><dt className="text-slate-500 mb-1">Submitted on</dt><dd className="font-semibold text-slate-900">{requestDate(request.submittedAt)}</dd></div>
      </dl>
      {request.resolvedAt && <p className="mt-3 text-slate-600">{request.status === 'REJECTED' ? 'Rejected' : 'Approved'} by {request.rejecterName || request.approverName || 'Approver'} · {requestDate(request.resolvedAt)}</p>}
      {request.rejectionReason && <p className="mt-2 text-rose-700">Reason: {request.rejectionReason}</p>}
      {request.autoApprovedReason && <p className="mt-2 text-slate-600">{request.autoApprovedReason}</p>}
    </section>
  );
}
