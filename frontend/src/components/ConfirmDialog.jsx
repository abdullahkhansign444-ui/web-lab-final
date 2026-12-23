import Modal from './Modal.jsx';

export default function ConfirmDialog({ task, onConfirm, onCancel }) {
  return (
    <Modal title="Delete this task?" onClose={onCancel}>
      <p>“{task.title}” will be deleted permanently.</p>
      <div className="actions end">
        <button onClick={onCancel}>Keep task</button>
        <button className="danger solid" onClick={onConfirm}>Delete task</button>
      </div>
    </Modal>
  );
}
