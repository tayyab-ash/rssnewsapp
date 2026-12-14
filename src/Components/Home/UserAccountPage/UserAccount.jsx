import styles from "./UserAccount.module.css";

import { useAuth } from "../../../auth/AuthContext";
import { useLogoutDialog } from "./ConfirmLogout";

function UserAccount() {
  const { user } = useAuth();
  const { setIsVisible } = useLogoutDialog();
  return (
    <div>
      
      <div className={`${styles.userContainer}`}>
        <div className={`${styles.innerContainer} `}>
          <div>
            <h2>Profile</h2>
          </div>
          <hr />
          <div className="row mt-5">
            <div className="col-lg-6">
              <div className="d-flex flex-column d-inline">
                <div className={`${styles.imgContainer}`}></div>
                <div className={`${styles.imgButtons} mt-3`}>
                  <button>Upload new</button>
                  <button>Remove</button>
                </div>
              </div>
            </div>
            <div className={`${styles.userDetail} col-lg-6 mt-4`}>
              {/* Saving changes comes in Phase 5; until then the form does nothing. */}
              <form onSubmit={(e) => e.preventDefault()}>
                <label className={` form-label mb-2`} htmlFor="name">
                  Name
                </label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  key={user ? user.id : "loading"}
                  defaultValue={user ? `${user.firstName} ${user.lastName}` : ""}
                  className={`${styles["form-control"]} form-control`}
                />

                <label className={` form-label mt-4 mb-2`} htmlFor="email">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  key={user ? `${user.id}-email` : "loading-email"}
                  defaultValue={user ? user.email : ""}
                  className={`${styles["form-control"]} form-control`}
                />
                <button>Save Changes</button>
              </form>
              <div className={`${styles.logoutBtn}`}>
                     <button onClick={()=> setIsVisible(true)}>Logout</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserAccount;
