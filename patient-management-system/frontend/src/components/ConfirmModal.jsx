import Modal from './Modal';
import ErrorMessage from './ErrorMessage';

export default function ConfirmModal({ message, onConfirm, onCancel, loading, error }) {
  return (
    <Modal title="Confirm" onClose={onCancel}>
      <p>{message}</p>
      <ErrorMessage message={error} />
      <div className="actions">
        <button className="btn btn-outline" onClick={onCancel}>Cancel</button>
        <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
          {loading ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </Modal>
  );
}