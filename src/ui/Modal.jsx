import { useId, useLayoutEffect, useRef } from "react";
import { X } from "lucide-react";
import styles from "./ui.module.css";

// A dialog over the page. The browser's own <dialog> keeps the keyboard inside
// it, closes on Escape and gives focus back to the button that opened it.
function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={styles.modal}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className={styles.modalBody}>
        <div className={styles.modalHead}>
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="icon-button" aria-label="Close" onClick={onClose}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

// A question with one button that does it and one that does not.
export function ConfirmModal({ title, text, action, error, busy, onConfirm, onClose }) {
  return (
    <Modal title={title} onClose={onClose}>
      {text && <p>{text}</p>}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className={styles.modalActions}>
        <button type="button" className="button" onClick={onClose}>
          Cancel
        </button>
        <button type="button" className="button danger" disabled={busy} onClick={onConfirm}>
          {action}
        </button>
      </div>
    </Modal>
  );
}

export default Modal;
