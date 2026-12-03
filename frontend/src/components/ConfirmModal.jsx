import Modal from './Modal.jsx';
import Icon from './Icon.jsx';

export default function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Eliminar',
  onConfirm,
  onCancel
}) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onCancel}
      maxWidth={440}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Cancelar
          </button>
          <button type="button" className="btn btn-danger-soft" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="confirm-body">
        <div className="confirm-icon">
          <Icon name="alert" size={20} />
        </div>
        <p>{message}</p>
      </div>
    </Modal>
  );
}
