import { createContext, useContext, useState } from "react";
import styles from "./ConfirmLogout.module.css";
import { useAuth } from "../../../auth/AuthContext";

const LogoutDialogContext = createContext(null);

export function LogoutDialogProvider({ children }) {
  const [isVisible, setIsVisible] = useState(false);
  return (
    <LogoutDialogContext.Provider value={{ isVisible, setIsVisible }}>
      {children}
    </LogoutDialogContext.Provider>
  );
}

export const useLogoutDialog = () => useContext(LogoutDialogContext);

function ConfirmLogout() {
  const { isVisible, setIsVisible } = useLogoutDialog();
  const { logout } = useAuth();
  const close = () => setIsVisible(false);

  if (!isVisible) return <div />;
  return (
    <div>
      <div id="logoutModel" onClick={close} className={styles.logoutPopupModel}>
        <div className={styles.logoutDialogBox} onClick={(e) => e.stopPropagation()}>
          <p>Are you sure you want to logout?</p>
          <div className={styles.confirmBtns}>
            <button
              onClick={() => {
                close();
                logout();
              }}
              className={styles.btnYes}
            >
              Yes
            </button>
            <button onClick={close} className={styles.btnNo}>
              No
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ConfirmLogout;
