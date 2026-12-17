import { useEffect, useMemo, useRef, useState } from 'react';
import { collection, doc, onSnapshot } from 'firebase/firestore';
import { useLocation, useNavigate } from 'react-router-dom';
import { db } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import Icon from '../ui/Icon';
import BrandLogo from '../ui/BrandLogo';
import { validateEmail, validatePassword } from '../../utils/validation';
import { COUNTRY_PHONE_CODES } from '../../data/countryPhoneCodes';
import { CountryCodePicker } from '../purchases/AddSupplierModal';
import Input from '../ui/Input';
import NumberInput from '../ui/NumberInput';
import SearchInput from '../ui/SearchInput';
import FilterSelect from '../ui/FilterSelect';
import Pagination, { SortSelect } from '../ui/Pagination';
import usePaginatedList from '../../hooks/usePaginatedList';
import ModalPortal from '../ui/ModalPortal';
import '../../styles/superadmin.css';

const ACCOUNT_SORTS = [
  { value: 'name-asc', label: 'Name A–Z', field: 'name' },
  { value: 'name-desc', label: 'Name Z–A', field: 'name', direction: 'desc' },
  { value: 'newest', label: 'Newest first', field: 'createdAt', type: 'date', direction: 'desc' },
  { value: 'oldest', label: 'Oldest first', field: 'createdAt', type: 'date' },
];

function formatDate(value) {
  if (!value) return '—';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? '—' : parsed.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function initials(value = '') {
  return value.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase() || 'S';
}

function DetailItem({ label, value }) {
  return <div className="sa-detail-item"><span>{label}</span><strong>{value || 'Not provided'}</strong></div>;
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
  const [fieldErrors, setFieldErrors] = useState({});
  const [storeName, setStoreName] = useState('');
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [phoneIso, setPhoneIso] = useState('IN');
  const [phoneCountry, setPhoneCountry] = useState('+91');
  const [phoneDigits, setPhoneDigits] = useState('');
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
  const [selectedStoreId, setSelectedStoreId] = useState(null);
  const [storeMargins, setStoreMargins] = useState({});
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);
  const onboardingRefs = useRef({});
  const noticeRef = useRef(null);
  const errorRef = useRef(null);
  const route = location.pathname === '/platform/accounts' ? 'accounts' : location.pathname === '/platform/onboarding' ? 'onboarding' : 'overview';
  const selectedCountry = COUNTRY_PHONE_CODES.find(country => country.iso === phoneIso && country.code === phoneCountry) || COUNTRY_PHONE_CODES[0];
  const selectedStore = stores.find(store => store.id === selectedStoreId);
  const selectedStoreAccount = selectedStore ? accounts[selectedStore.id] || {} : {};
  const selectedShopProfile = selectedStoreAccount.shopProfile || {};
  const selectedMinimumMargin = selectedStore ? (storeMargins[selectedStore.id] ?? selectedStore.initialMinimumMargin) : null;

  useEffect(() => {
    if (route !== 'onboarding') return undefined;
    const frame = requestAnimationFrame(() => focusOnboardingField('storeName'));
    return () => cancelAnimationFrame(frame);
  }, [route]);

  useEffect(() => {
    if (!notice) return undefined;
    requestAnimationFrame(() => noticeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    const timeout = window.setTimeout(() => setNotice(''), 5000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    if (!error) return;
    requestAnimationFrame(() => errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  }, [error]);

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
    if (!selectedStoreId) return undefined;
    function closeOnEscape(event) { if (event.key === 'Escape') setSelectedStoreId(null); }
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [selectedStoreId]);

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

  useEffect(() => {
    const stops = stores.map(store => onSnapshot(doc(db, 'stores', store.id, 'margin_policies', 'store'), snapshot => {
      setStoreMargins(previous => ({ ...previous, [store.id]: snapshot.exists() ? snapshot.data().minimum : null }));
    }, () => {}));
    return () => stops.forEach(stop => stop());
  }, [stores]);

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
    const search = `${store.name || ''} ${account.contactName || ''} ${account.contactEmail || ''} ${account.businessType || ''} ${account.shopProfile?.legalName || ''}`.toLowerCase();
    const status = store.status || 'ACTIVE';
    return search.includes(queryText.trim().toLowerCase())
      && (storeFilter === 'ALL' || (storeFilter === 'ACTIVE' ? status === 'ACTIVE' : status === 'PAUSED'));
  }), [stores, accounts, queryText, storeFilter]);
  const accountList = usePaginatedList(filteredStores, { resetKey: JSON.stringify([queryText, storeFilter]), sortOptions: ACCOUNT_SORTS, defaultPageSize: 10 });

  function validateOnboardingField(field, value) {
    const text = String(value ?? '').trim();
    if (field === 'storeName') return !text ? 'Store name is required.' : text.length < 2 ? 'Enter at least 2 characters.' : text.length > 100 ? 'Maximum 100 characters allowed.' : '';
    if (field === 'businessType') return text.length > 60 ? 'Maximum 60 characters allowed.' : '';
    if (field === 'storeMargin') return !text ? 'Store minimum margin is required.' : !/^\d{1,2}(\.\d{1,2})?$/.test(text) || Number(text) <= 0 || Number(text) >= 100 ? 'Enter a margin greater than 0 and less than 100, with up to 2 decimal places.' : '';
    if (field === 'adminName') return !text ? 'Contact name is required.' : text.length < 2 ? 'Enter at least 2 characters.' : text.length > 60 ? 'Maximum 60 characters allowed.' : '';
    if (field === 'adminEmail') return validateEmail(text).message;
    if (field === 'adminPhone') return phoneDigits && (phoneDigits.length < selectedCountry.min || phoneDigits.length > selectedCountry.max) ? `Enter ${selectedCountry.min === selectedCountry.max ? selectedCountry.min : `${selectedCountry.min}–${selectedCountry.max}`} digits for ${selectedCountry.name}.` : '';
    if (field === 'temporaryPassword') {
      const result = validatePassword(value);
      return result.isValid ? '' : result.message;
    }
    if (field === 'notes') return text.length > 500 ? 'Maximum 500 characters allowed.' : '';
    return '';
  }

  function updateField(field, value, setter) {
    setter(value);
    setFieldErrors(previous => ({ ...previous, [field]: '' }));
    setError('');
  }

  function focusOnboardingField(field) {
    const element = onboardingRefs.current[field];
    if (!element) return;
    element.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
    element.focus?.({ preventScroll: true });
  }

  function validateOnboardingForm() {
    const errors = {
      storeName: validateOnboardingField('storeName', storeName),
      businessType: validateOnboardingField('businessType', businessType),
      storeMargin: validateOnboardingField('storeMargin', storeMargin),
      adminName: validateOnboardingField('adminName', adminName),
      adminEmail: validateOnboardingField('adminEmail', adminEmail),
      adminPhone: validateOnboardingField('adminPhone', phoneDigits),
      temporaryPassword: validateOnboardingField('temporaryPassword', temporaryPassword),
      notes: validateOnboardingField('notes', notes),
    };
    setFieldErrors(errors);
    const firstInvalid = Object.keys(errors).find(field => errors[field]);
    if (firstInvalid) requestAnimationFrame(() => focusOnboardingField(firstInvalid));
    return !firstInvalid;
  }

  function handleOnboardingKeyDown(event) {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing || event.ctrlKey || event.altKey || event.metaKey) return;
    const field = event.target?.dataset?.onboardField;
    if (!field || field === 'submit') return;
    event.preventDefault();
    const order = ['storeName', 'businessType', 'storeMargin', 'adminName', 'adminEmail', 'countryCode', 'adminPhone', 'temporaryPassword', 'notes', 'submit'];
    const next = order[order.indexOf(field) + 1];
    if (next) {
      focusOnboardingField(next);
      if (next === 'countryCode') requestAnimationFrame(() => onboardingRefs.current.countryCode?.click());
    }
  }

  async function handleCreateStore(event) {
    event.preventDefault();
    setError('');
    if (!validateOnboardingForm()) return;
    setSaving(true);
    setError('');
    setNotice('');
    const internationalPhone = phoneDigits ? `${phoneCountry} ${phoneDigits}` : '';
    const result = await createStore({ storeName, adminName, adminEmail, adminPhone: internationalPhone, businessType, notes, temporaryPassword, storeMargin });
    setSaving(false);
    if (!result.success) {
      if (result.field === 'adminEmail') {
        setFieldErrors(previous => ({ ...previous, adminEmail: result.message }));
        requestAnimationFrame(() => focusOnboardingField('adminEmail'));
        return;
      }
      setError(result.message);
      return;
    }
    setNotice(`${result.message} Share the temporary sign-in details with the Store Admin privately.`);
    setStoreName('');
    setAdminName('');
    setAdminEmail('');
    setPhoneIso('IN');
    setPhoneCountry('+91');
    setPhoneDigits('');
    setBusinessType('');
    setStoreMargin('');
    setNotes('');
    setTemporaryPassword('');
    setFieldErrors({});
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

          {error && <div ref={errorRef} className="sa-alert sa-alert-error" role="alert"><Icon name="alert" />{error}</div>}
          {notice && <div ref={noticeRef} className="sa-alert sa-alert-success" role="status"><Icon name="check-circle" />{notice}<button type="button" onClick={() => setNotice('')} aria-label="Dismiss"><Icon name="x" /></button></div>}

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
              <div className="sa-panel-heading"><div><div className="sa-heading-line"><h2>Store accounts</h2><span className="sa-count-pill">{filteredStores.length}</span></div><p>Customer directory and account health</p></div></div>
              {route === 'accounts' && <div className="sa-table-tools"><SearchInput className="sa-search" label="Search store accounts" placeholder="Search stores or contacts..." value={queryText} onChange={event => setQueryText(event.target.value)} onClear={() => setQueryText('')} /><div className="sa-table-filters"><FilterSelect menuClassName="sa-dropdown-menu" label="Filter accounts by status" value={storeFilter} onChange={setStoreFilter} options={[{ value: 'ALL', label: 'All statuses' }, { value: 'ACTIVE', label: 'Active' }, { value: 'PAUSED', label: 'Paused' }]} /><SortSelect menuClassName="sa-dropdown-menu" list={accountList} /></div></div>}
              {accountList.total === 0 ? <div className="sa-empty"><span><Icon name="building" /></span><strong>{stores.length ? 'No matching accounts' : 'No store accounts yet'}</strong><p>{stores.length ? 'Try changing your search or status filter.' : 'Add your first customer account to start tracking onboarding and usage.'}</p>{!stores.length && <button type="button" onClick={() => navigate('/platform/onboarding')} className="sa-primary-button"><Icon name="plus" /> Add first store</button>}</div> : (
                <div className="sa-table-wrap"><table className="sa-table"><thead><tr><th>STORE / CONTACT</th><th>STATUS</th><th>ACTIVE USERS</th><th>ONBOARDING</th><th>CREATED</th></tr></thead><tbody>{accountList.items.map(store => {
                  const account = accounts[store.id] || {};
                  const status = store.status || 'ACTIVE';
                  const onboarded = account.onboardingStatus === 'ONBOARDED';
                  return <tr key={store.id}>
                    <td><button type="button" className="sa-store-open" onClick={() => setSelectedStoreId(store.id)} aria-label={`Open details for ${store.name || store.id}`}><span className="sa-store-cell"><span className="sa-store-avatar">{initials(store.name)}</span><span><strong>{store.name || store.id}</strong><small>{account.contactName || 'Contact not added'}{account.businessType ? ` · ${account.businessType}` : ''}</small><small className="sa-contact-email">{account.shopProfile?.email ?? account.contactEmail ?? 'Email not configured'}{(account.shopProfile?.phone ?? account.contactPhone) ? ` · ${account.shopProfile?.phone ?? account.contactPhone}` : ''}</small></span></span></button></td>
                    <td><span className={`sa-status ${status === 'ACTIVE' ? 'active' : 'paused'}`}><i />{status === 'ACTIVE' ? 'Active' : 'Paused'}</span></td>
                    <td><span className="sa-users-number">{counts[store.id] || 0}</span><small className="sa-cell-caption">seat{counts[store.id] === 1 ? '' : 's'}</small></td>
                    <td><span className={`sa-onboarding ${onboarded ? 'complete' : 'pending'}`}><Icon name={onboarded ? 'check-circle' : 'clock'} />{onboarded ? 'Complete' : 'In progress'}</span></td>
                    <td className="sa-date-cell">{formatDate(store.createdAt)}</td>
                  </tr>;
                })}</tbody></table></div>
              )}
              {route === 'accounts' && <><Pagination list={accountList} label="stores" /><div className="sa-panel-footnote"><Icon name="lock" />Contact details and internal notes are visible only to platform administration.</div></>}
          </section>}

          {route === 'onboarding' && <section className="sa-panel sa-onboard-panel">
              <div className="sa-panel-heading"><div><div className="sa-heading-line"><span className="sa-form-icon"><Icon name="user-plus" /></span><h2>Onboard a store</h2></div><p>Create a customer account and its first Store Admin login.</p></div></div>
              <form onSubmit={handleCreateStore} onKeyDown={handleOnboardingKeyDown} noValidate className="sa-form">
                <div className="sa-form-section"><span>01</span><div><strong>Business details</strong><small>Customer account information</small></div></div>
                <label>Store or business name<Input ref={node => { onboardingRefs.current.storeName = node; }} data-onboard-field="storeName" name="storeName" maxLength={100} value={storeName} onChange={event => updateField('storeName', event.target.value, setStoreName)} onBlur={() => setFieldErrors(previous => ({ ...previous, storeName: validateOnboardingField('storeName', storeName) }))} placeholder="e.g. Greenfield Market" aria-invalid={!!fieldErrors.storeName} />{fieldErrors.storeName && <small className="sa-field-error" role="alert">{fieldErrors.storeName}</small>}</label>
                <label>Business type <span className="sa-optional">Optional</span><Input ref={node => { onboardingRefs.current.businessType = node; }} data-onboard-field="businessType" name="businessType" maxLength={60} value={businessType} onChange={event => updateField('businessType', event.target.value, setBusinessType)} onBlur={() => setFieldErrors(previous => ({ ...previous, businessType: validateOnboardingField('businessType', businessType) }))} placeholder="Grocery, pharmacy, retail…" aria-invalid={!!fieldErrors.businessType} />{fieldErrors.businessType && <small className="sa-field-error" role="alert">{fieldErrors.businessType}</small>}</label>
                <label>Store minimum margin (%)<NumberInput ref={node => { onboardingRefs.current.storeMargin = node; }} data-onboard-field="storeMargin" name="storeMargin" min="0.01" max="99.99" step="0.01" precision={2} value={storeMargin} onChange={event => updateField('storeMargin', event.target.value, setStoreMargin)} onBlur={() => setFieldErrors(previous => ({ ...previous, storeMargin: validateOnboardingField('storeMargin', storeMargin) }))} placeholder="e.g. 10" error={fieldErrors.storeMargin} hideErrorMessage aria-invalid={!!fieldErrors.storeMargin} />{fieldErrors.storeMargin && <small className="sa-field-error" role="alert">{fieldErrors.storeMargin}</small>}</label>
                <div className="sa-form-section sa-section-spaced"><span>02</span><div><strong>Primary contact</strong><small>First Store Admin and account contact</small></div></div>
                <label>Contact name<Input ref={node => { onboardingRefs.current.adminName = node; }} data-onboard-field="adminName" name="adminName" maxLength={60} value={adminName} onChange={event => updateField('adminName', event.target.value, setAdminName)} onBlur={() => setFieldErrors(previous => ({ ...previous, adminName: validateOnboardingField('adminName', adminName) }))} placeholder="Full name" aria-invalid={!!fieldErrors.adminName} />{fieldErrors.adminName && <small className="sa-field-error" role="alert">{fieldErrors.adminName}</small>}</label>
                <label>Email address<Input ref={node => { onboardingRefs.current.adminEmail = node; }} data-onboard-field="adminEmail" name="adminEmail" type="email" inputMode="email" autoComplete="email" maxLength={150} value={adminEmail} onChange={event => updateField('adminEmail', event.target.value, setAdminEmail)} onBlur={() => setFieldErrors(previous => ({ ...previous, adminEmail: validateOnboardingField('adminEmail', adminEmail) }))} placeholder="name@business.com" aria-invalid={!!fieldErrors.adminEmail} />{fieldErrors.adminEmail && <small className="sa-field-error" role="alert">{fieldErrors.adminEmail}</small>}</label>
                <label>Phone number <span className="sa-optional">Optional</span><span className="sa-phone-field"><CountryCodePicker inputRef={node => { onboardingRefs.current.countryCode = node; }} selectedCountry={selectedCountry} onSelect={country => { setPhoneIso(country.iso); setPhoneCountry(country.code); setPhoneDigits(previous => previous.slice(0, country.max)); setFieldErrors(previous => ({ ...previous, adminPhone: '' })); requestAnimationFrame(() => focusOnboardingField('adminPhone')); }} /><input ref={node => { onboardingRefs.current.adminPhone = node; }} data-onboard-field="adminPhone" type="tel" inputMode="numeric" maxLength={selectedCountry.max} value={phoneDigits} onChange={event => { setPhoneDigits(event.target.value.replace(/\D/g, '').slice(0, selectedCountry.max)); setFieldErrors(previous => ({ ...previous, adminPhone: '' })); }} onBlur={() => setFieldErrors(previous => ({ ...previous, adminPhone: validateOnboardingField('adminPhone', phoneDigits) }))} placeholder={'9'.padEnd(selectedCountry.max, '0')} aria-label="Phone number" aria-invalid={!!fieldErrors.adminPhone} /></span>{fieldErrors.adminPhone && <small className="sa-field-error" role="alert">{fieldErrors.adminPhone}</small>}</label>
                <label>Temporary password<Input ref={node => { onboardingRefs.current.temporaryPassword = node; }} data-onboard-field="temporaryPassword" name="temporaryPassword" type="password" autoComplete="new-password" maxLength={64} value={temporaryPassword} onChange={event => updateField('temporaryPassword', event.target.value, setTemporaryPassword)} onBlur={() => setFieldErrors(previous => ({ ...previous, temporaryPassword: validateOnboardingField('temporaryPassword', temporaryPassword) }))} placeholder="Set a secure one-time password" aria-invalid={!!fieldErrors.temporaryPassword} />{fieldErrors.temporaryPassword && <small className="sa-field-error" role="alert">{fieldErrors.temporaryPassword}</small>}</label>
                <label className="sa-notes-field">Internal onboarding note <span className="sa-optional">Optional</span><Input ref={node => { onboardingRefs.current.notes = node; }} data-onboard-field="notes" as="textarea" name="notes" maxLength={500} rows={3} value={notes} onChange={event => updateField('notes', event.target.value, setNotes)} onBlur={() => setFieldErrors(previous => ({ ...previous, notes: validateOnboardingField('notes', notes) }))} placeholder="Setup context for your platform team" aria-invalid={!!fieldErrors.notes} />{fieldErrors.notes && <small className="sa-field-error" role="alert">{fieldErrors.notes}</small>}</label>
                <button ref={node => { onboardingRefs.current.submit = node; }} data-onboard-field="submit" className="sa-submit" disabled={saving}><Icon name={saving ? 'clock' : 'plus'} />{saving ? 'Creating account…' : 'Create store account'}<span>→</span></button>
                <div className="sa-privacy-note"><Icon name="shield" /><span>Business contact details and notes are stored separately from store inventory, sales and staff data.</span></div>
              </form>
          </section>}
        </main>
      </div>
      {selectedStore && <ModalPortal onClose={() => setSelectedStoreId(null)}>
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <section className="sa-store-detail-modal" role="dialog" aria-modal="true" aria-labelledby="sa-store-detail-title" onClick={event => event.stopPropagation()}>
            <header><div><p className="sa-eyebrow">STORE ACCOUNT</p><h2 id="sa-store-detail-title">{selectedStore.name || selectedStore.id}</h2><p>{selectedShopProfile.legalName || selectedStoreAccount.businessType || 'Business profile'}</p></div><button type="button" className="sa-icon-button" onClick={() => setSelectedStoreId(null)} aria-label="Close store details"><Icon name="x" /></button></header>
            <div className="sa-detail-content">
              <div className="sa-detail-section"><h3>Account</h3><div className="sa-detail-grid"><DetailItem label="Store name" value={selectedStore.name} /><DetailItem label="Business type" value={selectedStoreAccount.businessType} /><DetailItem label="Status" value={selectedStore.status || 'ACTIVE'} /><DetailItem label="Onboarding" value={selectedStoreAccount.onboardingStatus === 'ONBOARDED' ? 'Complete' : 'In progress'} /><DetailItem label="Created" value={formatDate(selectedStore.createdAt)} /><DetailItem label="Store minimum margin" value={selectedMinimumMargin != null ? `${selectedMinimumMargin}%` : 'Not configured'} /></div></div>
              <div className="sa-detail-section"><h3>Primary contact and shop profile</h3><div className="sa-detail-grid"><DetailItem label="Contact name" value={selectedStoreAccount.contactName} /><DetailItem label="Contact email" value={selectedShopProfile.email ?? selectedStoreAccount.contactEmail} /><DetailItem label="Phone number" value={selectedShopProfile.phone ?? selectedStoreAccount.contactPhone} /><DetailItem label="Legal company name" value={selectedShopProfile.legalName} /><DetailItem label="GSTIN" value={selectedShopProfile.gstin} /><DetailItem label="Shop address" value={selectedShopProfile.address} /></div></div>
              <div className="sa-detail-section"><h3>Internal onboarding note</h3><p className="sa-detail-notes">{selectedStoreAccount.notes || 'No onboarding note was added.'}</p></div>
              <p className="sa-detail-live"><Icon name="check-circle" /> Profile fields update here when the store administrator saves Shop Settings.</p>
            </div>
          </section>
        </div>
      </ModalPortal>}
    </div>
  );
}
