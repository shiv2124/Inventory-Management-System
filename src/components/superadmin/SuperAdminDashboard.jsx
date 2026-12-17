import { useEffect, useMemo, useRef, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { useLocation, useNavigate } from 'react-router-dom';
import { db } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import Icon from '../ui/Icon';
import BrandLogo from '../ui/BrandLogo';
import { validateEmail } from '../../utils/validation';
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
  const location = useLocation();
  const navigate = useNavigate();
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
  const [sidebarCompact, setSidebarCompact] = useState(() => localStorage.getItem('ims_platform_sidebar_compact') === 'true');
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const stored = Number(localStorage.getItem('ims_platform_sidebar_width'));
    return Number.isFinite(stored) && stored >= 200 && stored <= 320 ? stored : 240;
  });
  const [isResizing, setIsResizing] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);
  const route = location.pathname === '/platform/accounts' ? 'accounts' : location.pathname === '/platform/onboarding' ? 'onboarding' : 'overview';

  useEffect(() => {
    if (!location.pathname.startsWith('/platform')) navigate('/platform/overview', { replace: true });
  }, [location.pathname, navigate]);

  useEffect(() => {
    function resize(event) {
      if (!isResizing) return;
      const next = Math.max(200, Math.min(320, event.clientX));
      if (event.clientX < 96) {
        setSidebarCompact(true);
        localStorage.setItem('ims_platform_sidebar_compact', 'true');
      } else {
        setSidebarCompact(false);
        localStorage.setItem('ims_platform_sidebar_compact', 'false');
        setSidebarWidth(next);
        localStorage.setItem('ims_platform_sidebar_width', String(next));
      }
    }
    function stop() { setIsResizing(false); }
    if (isResizing) {
      window.addEventListener('mousemove', resize);
      window.addEventListener('mouseup', stop);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    }
    return () => {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stop);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizing]);

  useEffect(() => {
    if (!profileOpen) return undefined;
    function closeOutside(event) {
      if (!profileRef.current?.contains(event.target)) setProfileOpen(false);
    }
    function closeOnEscape(event) {
      if (event.key === 'Escape') setProfileOpen(false);
    }
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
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
    const emailValidation = validateEmail(adminEmail.trim());
    if (!emailValidation.isValid) {
      setError(emailValidation.message);
      return;
    }
    const phoneDigits = adminPhone.replace(/\D/g, '');
    if (adminPhone && (phoneDigits.length < 7 || phoneDigits.length > 15)) {
      setError('Enter a phone number containing 7 to 15 digits, including country code if applicable.');
      return;
    }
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
    <div className={`sa-shell${sidebarCompact ? ' sa-shell-compact' : ''}`} style={{ '--sa-sidebar-width': `${sidebarCompact ? 76 : sidebarWidth}px` }}>
      <aside className="sa-sidebar">
        <div className="sa-brand"><BrandLogo compact /><span className="sa-brand-copy"><strong><span>Pulse</span>Store</strong><small>PLATFORM CONSOLE</small></span></div>
        <div className="sa-side-label">WORKSPACE</div>
        <nav className="sa-nav" aria-label="Platform navigation">
          <button type="button" className={route === 'overview' ? 'is-current' : ''} aria-current={route === 'overview' ? 'page' : undefined} onClick={() => navigate('/platform/overview')} title={sidebarCompact ? 'Overview' : undefined}><Icon name="grid" /><span>Overview</span></button>
          <button type="button" className={route === 'accounts' ? 'is-current' : ''} aria-current={route === 'accounts' ? 'page' : undefined} onClick={() => navigate('/platform/accounts')} title={sidebarCompact ? 'Store accounts' : undefined}><Icon name="building" /><span>Store accounts</span><small>{stores.length}</small></button>
          <button type="button" className={route === 'onboarding' ? 'is-current' : ''} aria-current={route === 'onboarding' ? 'page' : undefined} onClick={() => navigate('/platform/onboarding')} title={sidebarCompact ? 'Add a store' : undefined}><Icon name="user-plus" /><span>Add a store</span></button>
        </nav>
        <div className="sa-sidebar-footer"><span className="sa-secure-icon"><Icon name="shield" /></span><div><strong>Tenant data is isolated</strong><small>Platform view contains account metadata only.</small></div></div>
        <button type="button" className="sa-sidebar-resizer" aria-label="Drag to resize sidebar" title="Drag to resize sidebar" onMouseDown={() => setIsResizing(true)} />
      </aside>

      <div className="sa-content">
        <header className="sa-topbar">
          <div className="sa-topbar-left">
            <div className="sa-sidebar-toggle-wrap">
              <button type="button" className="sa-sidebar-toggle" onClick={() => { const next = !sidebarCompact; setSidebarCompact(next); localStorage.setItem('ims_platform_sidebar_compact', String(next)); if (!next) { setSidebarWidth(240); localStorage.setItem('ims_platform_sidebar_width', '240'); } }} aria-label={sidebarCompact ? 'Expand sidebar' : 'Collapse sidebar'}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" /><path d={sidebarCompact ? 'M9 4v16M13 10l2 2-2 2' : 'M9 4v16M15 10l-2 2 2 2'} /></svg>
              </button>
              <span className="sa-toggle-tooltip">{sidebarCompact ? 'Expand' : 'Collapse'}</span>
            </div>
            <div className="sa-breadcrumb"><span>Platform</span><b>›</b><strong>{route === 'accounts' ? 'Store accounts' : route === 'onboarding' ? 'Add a store' : 'Overview'}</strong></div>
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
                <small>Super Admin</small>
                <small>PulseStore Platform</small>
                <div />
                <button type="button" role="menuitem" onClick={() => { setProfileOpen(false); onLogout?.(); }}><Icon name="logout" />Logout</button>
              </div>}
            </div>
          </div>
        </header>

        <main className={`sa-main sa-page-${route}`}>
          <section className="sa-page-heading">
            <div><p className="sa-eyebrow">PLATFORM OPERATIONS</p><h1>{route === 'accounts' ? 'Store accounts' : route === 'onboarding' ? 'Add a store' : 'Overview'}</h1><p>{route === 'accounts' ? 'Review customer accounts, contacts and onboarding status.' : route === 'onboarding' ? 'Set up a customer account and its first Store Admin login.' : 'Monitor platform activity and manage customer accounts.'}</p></div>
            {route === 'accounts' && <button type="button" className="sa-primary-button" onClick={() => navigate('/platform/onboarding')}><Icon name="plus" /> Add store</button>}
          </section>

          {error && <div className="sa-alert sa-alert-error" role="alert"><Icon name="alert" />{error}</div>}
          {notice && <div className="sa-alert sa-alert-success" role="status"><Icon name="check-circle" />{notice}<button type="button" onClick={() => setNotice('')} aria-label="Dismiss"><Icon name="x" /></button></div>}

          {route === 'overview' && <section className="sa-metrics" aria-label="Platform metrics">
            <article className="sa-metric-card"><div className="sa-metric-icon indigo"><Icon name="building" /></div><div><span>Active stores</span><strong>{activeStores}</strong><small>{pausedStores ? `${pausedStores} paused` : 'All registered stores'}</small></div></article>
            <article className="sa-metric-card"><div className="sa-metric-icon teal"><Icon name="users" /></div><div><span>Active user seats</span><strong>{activeMembers}</strong><small>Across all store accounts</small></div></article>
            <article className="sa-metric-card"><div className="sa-metric-icon amber"><Icon name="clock" /></div><div><span>Onboarding</span><strong>{onboarding}</strong><small>{onboarding ? 'Accounts to follow up' : 'All stores onboarded'}</small></div></article>
            <article className="sa-metric-card"><div className="sa-metric-icon slate"><Icon name="chart" /></div><div><span>Total accounts</span><strong>{stores.length}</strong><small>Registered on PulseStore</small></div></article>
          </section>}

          {route === 'overview' && <section className="sa-overview-welcome"><div><span className="sa-eyebrow">YOUR PLATFORM, AT A GLANCE</span><h2>Platform health</h2><p>Quickly check account activity and onboarding progress.</p></div><span className="sa-admin-badge"><Icon name="shield" /> Super Admin</span></section>}
          {route === 'overview' && <section className="sa-overview-actions">
            <article className="sa-panel sa-overview-action"><span className="sa-metric-icon indigo"><Icon name="building" /></span><div><h2>Store accounts</h2><p>{stores.length} customer account{stores.length === 1 ? '' : 's'} managed on PulseStore.</p></div><button type="button" onClick={() => navigate('/platform/accounts')}>View accounts <span>→</span></button></article>
            <article className="sa-panel sa-overview-action"><span className="sa-metric-icon teal"><Icon name="user-plus" /></span><div><h2>Onboard a customer</h2><p>Create a store and its first Store Admin account.</p></div><button type="button" onClick={() => navigate('/platform/onboarding')}>Add a store <span>→</span></button></article>
          </section>}
          {route === 'accounts' && <section className="sa-panel sa-accounts-panel">
              <div className="sa-panel-heading"><div><div className="sa-heading-line"><h2>Store accounts</h2><span className="sa-count-pill">{filteredStores.length}</span></div><p>Customer directory and account health</p></div><button type="button" className="sa-icon-button" title="Refresh is automatic" aria-label="Live account list"><Icon name="history" /></button></div>
              {route === 'accounts' && <div className="sa-table-tools"><label className="sa-search"><Icon name="search" /><input value={queryText} onChange={event => setQueryText(event.target.value)} placeholder="Search stores or contacts" aria-label="Search store accounts" /></label><select value={storeFilter} onChange={event => setStoreFilter(event.target.value)} aria-label="Filter accounts by status"><option value="ALL">All statuses</option><option value="ACTIVE">Active</option><option value="PAUSED">Paused</option></select></div>}
              {filteredStores.length === 0 ? <div className="sa-empty"><span><Icon name="building" /></span><strong>{stores.length ? 'No matching accounts' : 'No store accounts yet'}</strong><p>{stores.length ? 'Try changing your search or status filter.' : 'Add your first customer account to start tracking onboarding and usage.'}</p>{!stores.length && <button type="button" onClick={() => navigate('/platform/onboarding')} className="sa-primary-button"><Icon name="plus" /> Add first store</button>}</div> : (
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
              {route === 'accounts' && <div className="sa-panel-footnote"><Icon name="lock" />Contact details and internal notes are visible only to platform administration.</div>}
          </section>}

          {route === 'onboarding' && <section className="sa-panel sa-onboard-panel">
              <div className="sa-panel-heading"><div><div className="sa-heading-line"><span className="sa-form-icon"><Icon name="user-plus" /></span><h2>Onboard a store</h2></div><p>Create a customer account and its first Store Admin login.</p></div></div>
              <form onSubmit={handleCreateStore} className="sa-form">
                <div className="sa-form-section"><span>01</span><div><strong>Business details</strong><small>Customer account information</small></div></div>
                <label>Store or business name<input required minLength={2} maxLength={100} value={storeName} onChange={event => setStoreName(event.target.value)} placeholder="e.g. Greenfield Market" /><small className="sa-help">2 to 100 characters.</small></label>
                <label>Business type <span className="sa-optional">Optional</span><input maxLength={60} value={businessType} onChange={event => setBusinessType(event.target.value)} placeholder="Grocery, pharmacy, retail…" /></label>
                <label>Store minimum margin (%)<input required type="number" min="0" max="99.99" step="0.01" value={storeMargin} onChange={event => setStoreMargin(event.target.value)} placeholder="e.g. 10" /><small className="sa-help">Required before the store is created. Category, subcategory, and product rules can override it later.</small></label>
                <div className="sa-form-section sa-section-spaced"><span>02</span><div><strong>Primary contact</strong><small>First Store Admin and account contact</small></div></div>
                <label>Contact name<input required minLength={2} maxLength={60} value={adminName} onChange={event => setAdminName(event.target.value)} placeholder="Full name" /><small className="sa-help">2 to 60 characters.</small></label>
                <label>Email address<input required type="text" inputMode="email" autoComplete="email" maxLength={150} value={adminEmail} onChange={event => setAdminEmail(event.target.value)} onBlur={() => { if (adminEmail.trim()) { const validation = validateEmail(adminEmail.trim()); setError(validation.isValid ? '' : validation.message); } }} placeholder="name@business.com" /><small className="sa-help">Must be a valid email not already registered in Firebase Authentication.</small></label>
                <label>Phone number <span className="sa-optional">Optional</span><input type="tel" maxLength={30} value={adminPhone} onChange={event => setAdminPhone(event.target.value)} placeholder="+91 00000 00000" /><small className="sa-help">If provided, include 7 to 15 digits.</small></label>
                <label>Temporary password<input required type="password" autoComplete="new-password" minLength={8} maxLength={64} value={temporaryPassword} onChange={event => setTemporaryPassword(event.target.value)} placeholder="Set a secure one-time password" /><small className="sa-help">8 to 64 characters, with a letter, number and symbol. Share privately; it is not stored in Firestore.</small></label>
                <label>Internal onboarding note <span className="sa-optional">Optional</span><textarea maxLength={500} rows={3} value={notes} onChange={event => setNotes(event.target.value)} placeholder="Setup context for your platform team" /></label>
                <button className="sa-submit" disabled={saving}><Icon name={saving ? 'clock' : 'plus'} />{saving ? 'Creating account…' : 'Create store account'}<span>→</span></button>
                <div className="sa-privacy-note"><Icon name="shield" /><span>Business contact details and notes are stored separately from store inventory, sales and staff data.</span></div>
              </form>
          </section>}
        </main>
      </div>
    </div>
  );
}
