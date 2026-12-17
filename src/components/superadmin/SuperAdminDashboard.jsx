import { useEffect, useMemo, useRef, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import Icon from '../ui/Icon';
import BrandLogo from '../ui/BrandLogo';
import '../../styles/superadmin.css';

function formatDate(value) {
  if (!value) return '—';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? '—' : parsed.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function initials(value = '') {
  return value.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase() || 'S';
}

export default function SuperAdminDashboard({ currentUser, onLogout }) {
  const { createStore } = useAuth();
  const [stores, setStores] = useState([]);
  const [accounts, setAccounts] = useState({});
  const [memberships, setMemberships] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [queryText, setQueryText] = useState('');
  const [storeFilter, setStoreFilter] = useState('ALL');
  const [storeName, setStoreName] = useState('');
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPhone, setAdminPhone] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [storeMargin, setStoreMargin] = useState('');
  const [notes, setNotes] = useState('');
  const [temporaryPassword, setTemporaryPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [sidebarCompact, setSidebarCompact] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    if (!profileOpen) return undefined;
    function closeOutside(event) {
      if (!profileRef.current?.contains(event.target)) setProfileOpen(false);
    }
    function closeOnEscape(event) {
      if (event.key === 'Escape') setProfileOpen(false);
    }
    document.addEventListener('pointerdown', closeOutside);
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [profileOpen]);

  useEffect(() => {
    let storesLoaded = false;
    let accountsLoaded = false;
    let membershipsLoaded = false;
    const reportError = failure => setError(`Platform data could not load: ${failure.message}`);
    const stops = [
      onSnapshot(collection(db, 'stores'), snapshot => {
        setStores(snapshot.docs.map(item => ({ id: item.id, ...item.data() })));
        storesLoaded = true;
        if (storesLoaded && accountsLoaded && membershipsLoaded) setError('');
      }, reportError),
      onSnapshot(collection(db, 'store_accounts'), snapshot => {
        setAccounts(Object.fromEntries(snapshot.docs.map(item => [item.id, item.data()])));
        accountsLoaded = true;
        if (storesLoaded && accountsLoaded && membershipsLoaded) setError('');
      }, reportError),
      onSnapshot(collection(db, 'store_memberships'), snapshot => {
        setMemberships(snapshot.docs.map(item => item.data()));
        membershipsLoaded = true;
        if (storesLoaded && accountsLoaded && membershipsLoaded) setError('');
      }, reportError)
    ];
    return () => stops.forEach(stop => stop());
  }, []);

  const counts = useMemo(() => memberships.reduce((result, membership) => {
    if (membership.isActive === true && membership.storeId) result[membership.storeId] = (result[membership.storeId] || 0) + 1;
    return result;
  }, {}), [memberships]);
  const activeStores = stores.filter(store => (store.status || 'ACTIVE') === 'ACTIVE').length;
  const pausedStores = stores.length - activeStores;
  const activeMembers = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const onboarding = stores.filter(store => (accounts[store.id]?.onboardingStatus || 'IN_PROGRESS') !== 'ONBOARDED').length;
  const filteredStores = useMemo(() => stores.filter(store => {
    const account = accounts[store.id] || {};
    const search = `${store.name || ''} ${account.contactName || ''} ${account.contactEmail || ''} ${account.businessType || ''}`.toLowerCase();
    const status = store.status || 'ACTIVE';
    return search.includes(queryText.trim().toLowerCase())
      && (storeFilter === 'ALL' || (storeFilter === 'ACTIVE' ? status === 'ACTIVE' : status === 'PAUSED'));
  }).sort((a, b) => (a.name || '').localeCompare(b.name || '')), [stores, accounts, queryText, storeFilter]);

  async function handleCreateStore(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    const result = await createStore({ storeName, adminName, adminEmail, adminPhone, businessType, notes, temporaryPassword, storeMargin });
    setSaving(false);
    if (!result.success) {
      setError(result.message);
      return;
    }
    setNotice(`${result.message} Share the temporary sign-in details with the Store Admin privately.`);
    setStoreName('');
    setAdminName('');
    setAdminEmail('');
    setAdminPhone('');
    setBusinessType('');
    setStoreMargin('');
    setNotes('');
    setTemporaryPassword('');
  }

  return (
    <div className={`sa-shell${sidebarCompact ? ' sa-shell-compact' : ''}`}>
      <aside className="sa-sidebar">
        <div className="sa-brand"><BrandLogo compact /><span className="sa-brand-copy"><strong><span>Pulse</span>Store</strong><small>PLATFORM CONSOLE</small></span></div>
        <div className="sa-side-label">WORKSPACE</div>
        <nav className="sa-nav" aria-label="Platform navigation">
          <a className="is-current" href="#overview" title={sidebarCompact ? 'Overview' : undefined}><Icon name="grid" /><span>Overview</span></a>
          <a href="#clients" title={sidebarCompact ? 'Store accounts' : undefined}><Icon name="building" /><span>Store accounts</span><small>{stores.length}</small></a>
          <a href="#onboarding" title={sidebarCompact ? 'Add a store' : undefined}><Icon name="user-plus" /><span>Add a store</span></a>
        </nav>
        <div className="sa-sidebar-footer"><span className="sa-secure-icon"><Icon name="shield" /></span><div><strong>Tenant data is isolated</strong><small>Platform view contains account metadata only.</small></div></div>
      </aside>

      <div className="sa-content">
        <header className="sa-topbar">
          <div className="sa-topbar-left">
            <button type="button" className="sa-sidebar-toggle" onClick={() => setSidebarCompact(value => !value)} aria-label={sidebarCompact ? 'Expand sidebar' : 'Collapse sidebar'} title={sidebarCompact ? 'Expand sidebar' : 'Collapse sidebar'}>
              <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="3" width="15" height="14" rx="2" /><path d="M7 3v14M10 7h4M10 10h4M10 13h4" /></svg>
            </button>
            <div className="sa-breadcrumb"><span>Platform</span><b>›</b><strong>Overview</strong></div>
          </div>
          <div className="sa-session">
            <span className="sa-live-dot" /><span className="sa-platform-label">Platform access</span><span className="sa-session-divider" />
            <div className="sa-profile" ref={profileRef}>
              <button type="button" className="sa-profile-trigger" aria-expanded={profileOpen} aria-controls="sa-profile-menu" onClick={() => setProfileOpen(value => !value)}>
                <span className="sa-avatar">{initials(currentUser?.name || currentUser?.email || 'Admin')}</span>
                <span className="sa-session-copy"><strong>{currentUser?.name || currentUser?.email}</strong><small>Super Admin</small></span>
                <span className="sa-chevron" aria-hidden="true" />
              </button>
              {profileOpen && <div className="sa-profile-menu" id="sa-profile-menu" role="menu">
                <strong>{currentUser?.name || 'Platform administrator'}</strong>
                <span>{currentUser?.email}</span>
                <small>Super Admin · Platform console</small>
                <div />
                <button type="button" role="menuitem" onClick={() => { setProfileOpen(false); onLogout?.(); }}><Icon name="logout" />Logout</button>
              </div>}
            </div>
          </div>
        </header>

        <main className="sa-main" id="overview">
          <section className="sa-page-heading">
            <div><p className="sa-eyebrow">PLATFORM OPERATIONS</p><h1>Overview</h1><p>Manage customer accounts, onboarding and service adoption from one place.</p></div>
            <a className="sa-primary-button" href="#onboarding"><Icon name="plus" /> Add store</a>
          </section>

          {error && <div className="sa-alert sa-alert-error" role="alert"><Icon name="alert" />{error}</div>}
          {notice && <div className="sa-alert sa-alert-success" role="status"><Icon name="check-circle" />{notice}<button type="button" onClick={() => setNotice('')} aria-label="Dismiss"><Icon name="x" /></button></div>}

          <section className="sa-metrics" aria-label="Platform metrics">
            <article className="sa-metric-card"><div className="sa-metric-icon indigo"><Icon name="building" /></div><div><span>Active stores</span><strong>{activeStores}</strong><small>{pausedStores ? `${pausedStores} paused` : 'All registered stores'}</small></div></article>
            <article className="sa-metric-card"><div className="sa-metric-icon teal"><Icon name="users" /></div><div><span>Active user seats</span><strong>{activeMembers}</strong><small>Across all store accounts</small></div></article>
            <article className="sa-metric-card"><div className="sa-metric-icon amber"><Icon name="clock" /></div><div><span>Onboarding</span><strong>{onboarding}</strong><small>{onboarding ? 'Accounts to follow up' : 'All stores onboarded'}</small></div></article>
            <article className="sa-metric-card"><div className="sa-metric-icon slate"><Icon name="chart" /></div><div><span>Total accounts</span><strong>{stores.length}</strong><small>Registered on PulseStore</small></div></article>
          </section>

          <div className="sa-workspace-grid">
            <section className="sa-panel sa-accounts-panel" id="clients">
              <div className="sa-panel-heading"><div><div className="sa-heading-line"><h2>Store accounts</h2><span className="sa-count-pill">{filteredStores.length}</span></div><p>Customer directory and account health</p></div><button type="button" className="sa-icon-button" title="Refresh is automatic" aria-label="Live account list"><Icon name="history" /></button></div>
              <div className="sa-table-tools"><label className="sa-search"><Icon name="search" /><input value={queryText} onChange={event => setQueryText(event.target.value)} placeholder="Search stores or contacts" aria-label="Search store accounts" /></label><select value={storeFilter} onChange={event => setStoreFilter(event.target.value)} aria-label="Filter accounts by status"><option value="ALL">All statuses</option><option value="ACTIVE">Active</option><option value="PAUSED">Paused</option></select></div>
              {filteredStores.length === 0 ? <div className="sa-empty"><span><Icon name="building" /></span><strong>{stores.length ? 'No matching accounts' : 'No store accounts yet'}</strong><p>{stores.length ? 'Try changing your search or status filter.' : 'Add your first customer account to start tracking onboarding and usage.'}</p>{!stores.length && <a href="#onboarding" className="sa-primary-button"><Icon name="plus" /> Add first store</a>}</div> : (
                <div className="sa-table-wrap"><table className="sa-table"><thead><tr><th>STORE / CONTACT</th><th>STATUS</th><th>ACTIVE USERS</th><th>ONBOARDING</th><th>CREATED</th></tr></thead><tbody>{filteredStores.map(store => {
                  const account = accounts[store.id] || {};
                  const status = store.status || 'ACTIVE';
                  const onboarded = account.onboardingStatus === 'ONBOARDED';
                  return <tr key={store.id}>
                    <td><div className="sa-store-cell"><span className="sa-store-avatar">{initials(store.name)}</span><div><strong>{store.name || store.id}</strong><small>{account.contactName || 'Contact not added'}{account.businessType ? ` · ${account.businessType}` : ''}</small>{account.contactEmail && <small className="sa-contact-email">{account.contactEmail}{account.contactPhone ? ` · ${account.contactPhone}` : ''}</small>}</div></div></td>
                    <td><span className={`sa-status ${status === 'ACTIVE' ? 'active' : 'paused'}`}><i />{status === 'ACTIVE' ? 'Active' : 'Paused'}</span></td>
                    <td><span className="sa-users-number">{counts[store.id] || 0}</span><small className="sa-cell-caption">seat{counts[store.id] === 1 ? '' : 's'}</small></td>
                    <td><span className={`sa-onboarding ${onboarded ? 'complete' : 'pending'}`}><Icon name={onboarded ? 'check-circle' : 'clock'} />{onboarded ? 'Complete' : 'In progress'}</span></td>
                    <td className="sa-date-cell">{formatDate(store.createdAt)}</td>
                  </tr>;
                })}</tbody></table></div>
              )}
              <div className="sa-panel-footnote"><Icon name="lock" />Contact details and internal notes are visible only to platform administration.</div>
            </section>

            <section className="sa-panel sa-onboard-panel" id="onboarding">
              <div className="sa-panel-heading"><div><div className="sa-heading-line"><span className="sa-form-icon"><Icon name="user-plus" /></span><h2>Onboard a store</h2></div><p>Create a customer account and its first Store Admin login.</p></div></div>
              <form onSubmit={handleCreateStore} className="sa-form">
                <div className="sa-form-section"><span>01</span><div><strong>Business details</strong><small>Customer account information</small></div></div>
                <label>Store or business name<input required maxLength={100} value={storeName} onChange={event => setStoreName(event.target.value)} placeholder="e.g. Greenfield Market" /></label>
                <label>Business type <span className="sa-optional">Optional</span><input maxLength={60} value={businessType} onChange={event => setBusinessType(event.target.value)} placeholder="Grocery, pharmacy, retail…" /></label>
                <label>Store minimum margin (%)<input required type="number" min="0" max="99.99" step="0.01" value={storeMargin} onChange={event => setStoreMargin(event.target.value)} placeholder="e.g. 10" /><small className="sa-help">Required before the store is created. Category, subcategory, and product rules can override it later.</small></label>
                <div className="sa-form-section sa-section-spaced"><span>02</span><div><strong>Primary contact</strong><small>First Store Admin and account contact</small></div></div>
                <label>Contact name<input required maxLength={60} value={adminName} onChange={event => setAdminName(event.target.value)} placeholder="Full name" /></label>
                <label>Email address<input required type="email" maxLength={150} value={adminEmail} onChange={event => setAdminEmail(event.target.value)} placeholder="name@business.com" /></label>
                <label>Phone number <span className="sa-optional">Optional</span><input type="tel" maxLength={30} value={adminPhone} onChange={event => setAdminPhone(event.target.value)} placeholder="+91 00000 00000" /></label>
                <label>Temporary password<input required type="password" autoComplete="new-password" value={temporaryPassword} onChange={event => setTemporaryPassword(event.target.value)} placeholder="Set a secure one-time password" /><small className="sa-help">At least 8 characters, with a letter, number and symbol. Share privately; it is not stored in Firestore.</small></label>
                <label>Internal onboarding note <span className="sa-optional">Optional</span><textarea maxLength={500} rows={3} value={notes} onChange={event => setNotes(event.target.value)} placeholder="Setup context for your platform team" /></label>
                <button className="sa-submit" disabled={saving}><Icon name={saving ? 'clock' : 'plus'} />{saving ? 'Creating account…' : 'Create store account'}<span>→</span></button>
                <div className="sa-privacy-note"><Icon name="shield" /><span>Business contact details and notes are stored separately from store inventory, sales and staff data.</span></div>
              </form>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
