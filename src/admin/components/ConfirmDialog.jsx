import AdminModal from './AdminModal';

export default function ConfirmDialog({ open, title = 'Confirm Action', message, onConfirm, onCancel }) {
  return (
    <AdminModal open={open} title={title} onClose={onCancel}>
      <p style={{ marginBottom: 22 }}>{message}</p>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
        <button type="button" className="btn btn-outline-teal btn-sm" onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className="btn btn-coral btn-sm" onClick={onConfirm}>
          Confirm
        </button>
      </div>
    </AdminModal>
  );
}
