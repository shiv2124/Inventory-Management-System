import { StatusBadge as Status } from '../ui/Badge';
import Button from '../ui/Button';
import Icon from '../ui/Icon';
import ModalCloseButton from '../ui/ModalCloseButton';
import ModalPortal from '../ui/ModalPortal';
import { useId, useRef } from 'react';
import { useModalFocusTrap } from '../../hooks/useModalFocusTrap';
import { useData } from '../../context/DataContext';
import { supplierProductIds } from '../../utils/supplierProducts';


function Facts({ rows }) {
  return (
    <dl className="divide-y divide-slate-100">
      {rows.map(([label, value]) => (
        <div key={label} className="grid grid-cols-[minmax(130px,2fr)_3fr] gap-4 py-2">
          <dt className="text-slate-500">{label}</dt>
          <dd className="font-medium text-slate-900 break-words min-w-0">{value || '—'}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function SupplierDetailsModal({
  supplier,
  purchaseOrders = [],
  canManage = false,
  onClose,
  onEdit,
  onDelete
}) {
  const { products } = useData();
  const modalRef = useRef(null);
  const titleId = useId();
  useModalFocusTrap(Boolean(supplier), onClose, modalRef);
  if (!supplier) return null;

  const linkedOrders = purchaseOrders.filter(po => po.supplierId === supplier.id);
  const brands = Array.isArray(supplier.brands) ? supplier.brands : [];
  const categories = Array.isArray(supplier.categories) ? supplier.categories : [];

  const detailsRows = [
    ['Contact person', supplier.contactPerson || 'Sales Desk'],
    ['Mobile number', supplier.phone || '—'],
    ['Email address', supplier.email || '—'],
    ['GSTIN / Tax ID', supplier.gstin || '—'],
    ['Payment terms', supplier.paymentTerms || 'Net 15 Days'],
    ['Warehouse address', supplier.address || '—'],
    ['Purchase orders', `${linkedOrders.length} ${linkedOrders.length === 1 ? 'order' : 'orders'}`]
  ];

  return (
    <ModalPortal onClose={onClose}>
    <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4" onClick={onClose}>
      <section
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={e => e.stopPropagation()}
        className="bg-white w-full max-w-2xl max-h-[90dvh] rounded-2xl border border-slate-200 shadow-2xl flex flex-col min-h-0 overflow-hidden text-xs animate-in fade-in zoom-in-95 duration-150"
      >
        <header className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-5 shrink-0">
          <div className="min-w-0">
            <p className="text-[11px] text-blue-600 font-bold uppercase tracking-[0.16em] mb-2">
              Purchases / Supplier
            </p>
            <h2 id={titleId} className="text-base font-bold text-slate-900 break-words">
              {supplier.name}
            </h2>
            <div className="flex flex-wrap items-center gap-3 mt-2">
              <Status value={supplier.status || 'ACTIVE'} />
              {supplier.createdAt && (
                <span className="text-xs text-slate-500">
                  Added {typeof supplier.createdAt === 'string' ? supplier.createdAt.slice(0, 10) : supplier.createdAt.toDate?.().toLocaleDateString('en-IN')}
                </span>
              )}
            </div>
          </div>
          <ModalCloseButton aria-label="Close supplier details" onClick={onClose} />
        </header>

        <div className="min-h-0 overflow-y-auto p-6 space-y-5">
          <section>
            <h3 className="font-bold text-slate-900 mb-2">Supplier information</h3>
            <Facts rows={detailsRows} />
          </section>

          <section className="border-t border-slate-200 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <h3 className="font-bold text-slate-900 mb-2">Supplied brands</h3>
              {brands.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {brands.map((brand, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-100">{"\n                      "}<Icon name="tag" />{" "}{brand}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-slate-400">—</p>
              )}
            </div>

            <div>
              <h3 className="font-bold text-slate-900 mb-2">Supplied categories</h3>
              {categories.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((cat, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">{"\n                      "}<Icon name="folder-tree" />{" "}{cat}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-slate-400">—</p>
              )}
            </div>
          </section>
          <section className="border-t border-slate-200 pt-4">
            <h3 className="font-bold text-slate-900 mb-2">Supplied products</h3>
            {supplierProductIds(supplier).length ? (
              <ul className="space-y-1 text-slate-700">
                {supplierProductIds(supplier).map(id => <li key={id}>{products.find(product => product.id === id)?.name || `Unavailable product (${id})`}</li>)}
              </ul>
            ) : <p className="text-slate-500">No products assigned. Edit this supplier before creating a purchase order.</p>}
          </section>
        </div>

        <footer className="px-6 py-4 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0 bg-white">
          <div className="flex flex-wrap items-center gap-2">
            {canManage && (
              <Button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit?.(supplier);
                }}
                variant="edit"
              >
                <span aria-hidden="true"><Icon name="edit" /></span> Edit supplier
              </Button>
            )}
            {canManage && (
              <Button
                type="button"
                onClick={() => {
                  onClose();
                  onDelete?.(supplier);
                }}
                variant="danger"
              >
                <span aria-hidden="true"><Icon name="trash" /></span> Delete
              </Button>
            )}
          </div>
          
        </footer>
      </section>
    </div>
    </ModalPortal>
  );
}
