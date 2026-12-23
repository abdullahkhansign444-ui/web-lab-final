import Modal from './Modal.jsx';

// Asks before deleting one task or all completed tasks
export default function ConfirmDialog({ tasks, onConfirm, onCancel }) {
  const one = tasks.length === 1;
  return (
    <Modal title={one ? 'Delete this task?' : `Delete ${tasks.length} completed tasks?`} onClose={onCancel}>
      <p>{one ? `“${tasks[0].title}” will be deleted permanently.` : 'They will be deleted permanently.'}</p>
      <div className="actions end">
        <button onClick={onCancel}>{one ? 'Keep task' : 'Keep tasks'}</button>
        <button className="danger solid" onClick={onConfirm}>{one ? 'Delete task' : 'Delete tasks'}</button>
      </div>
    </Modal>
  );
}
