import { createContext, useContext, useState } from "react";
import ConfirmDialog from "../ConfirmDialog";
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

  return (
    <div>
      {isVisible && (
        <ConfirmDialog
          question="Are you sure you want to logout?"
          onYes={() => {
            close();
            logout();
          }}
          onNo={close}
        />
      )}
    </div>
  );
}

export default ConfirmLogout;
