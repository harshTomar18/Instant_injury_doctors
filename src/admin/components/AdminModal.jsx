import { X } from 'lucide-react';

export default function AdminModal({ open, title, onClose, children }) {
  if (!open) return null;
  return (
    <div className="admin-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal__head">
          <h3 style={{ margin: 0, fontSize: 18 }}>{title}</h3>
          <button
            type="button"
            className="admin-action-btn"
            onClick={onClose}
            aria-label="Close modal"
            title="Close"
          >
            <X size={17} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
