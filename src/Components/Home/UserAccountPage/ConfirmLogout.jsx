import styles from './ConfirmLogout.module.css'
import { useContext } from "react";
import { Link, useNavigate} from "react-router-dom";
import userContext from "../../../UserContext";


function ConfirmLogout() {
   const navigate = useNavigate()

    const {isVisible, handleClose} = useContext(userContext);


const handleLogout = ()=>{
    localStorage.removeItem('token');

    // Use history.replaceState to prevent navigation to previous pages
    window.history.pushState(null, '', window.location.href);
    window.addEventListener('popstate', handlePopState);

    // Function to handle 'popstate' event
    function handlePopState() {
      window.history.pushState(null, '', window.location.href);
      navigate('/');
    }
}
  return (
    <div>
      {isVisible && (
        <div id="logoutModel" onClick={handleClose} className={styles.logoutPopupModel}>
          <div className={styles.logoutDialogBox}>
            <p>Are you sure you want to logout?</p>
            <div className={styles.confirmBtns}>
                <Link to='/'>
              <button onClick={handleLogout} className={styles.btnYes}>Yes</button>
                </Link>
              <button onClick={handleClose} className={styles.btnNo}>No</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ConfirmLogout;
