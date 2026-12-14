import { createPortal } from "react-dom";
import styles from "./UserAccountPage/ConfirmLogout.module.css";

// Asks a yes or no question over the whole page. Rendered on <body>, so no
// parent can cover or clip it.
function ConfirmDialog({ question, error, busy, onYes, onNo }) {
  return createPortal(
    <div onClick={onNo} className={styles.logoutPopupModel}>
      <div
        className={styles.logoutDialogBox}
        role="dialog"
        aria-modal="true"
        aria-label={question}
        onClick={(e) => e.stopPropagation()}
      >
        <p>{question}</p>
        {error && <p role="alert">{error}</p>}
        <div className={styles.confirmBtns}>
          <button onClick={onYes} className={styles.btnYes} disabled={busy}>
            Yes
          </button>
          <button onClick={onNo} className={styles.btnNo}>
            No
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default ConfirmDialog;
