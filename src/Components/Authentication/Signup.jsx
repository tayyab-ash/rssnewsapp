import loginstyle from "./Login.module.css";
import logo from "../Landingpage/images/Black and White Monogram Business Logo.png";
import { useEffect } from "react";
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from "../../auth/AuthContext";
import AOS from "aos";
import "aos/dist/aos.css";
import { useContext, useState } from "react";
import themeContext from "../Context/Theme/ThemeContext";

function Signup() {
    AOS.init();
    const mode = useContext(themeContext)
    useEffect(() => {
      if(mode.theme === "dark"){
        document.body.style.background = '#171720'
      }
      else{
        document.body.style.background = '#060b41'
      }
      return () => {
        document.body.style.background = '';
      };
    }, [mode.theme]);


    const [credentials, setcredentials] = useState({fname: "", lname: "", email: "", password: "", cpassword: "" });
    const [accepted, setAccepted] = useState(false);
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();
    const { signup, isLoggedIn } = useAuth();

    const handleSubmit = async (e) => {
      e.preventDefault();
      const { fname, lname, email, password, cpassword } = credentials;
      const problems = {};
      if (password !== cpassword) problems.cpassword = "The passwords do not match.";
      if (!accepted) problems.terms = "Accept the terms and conditions to continue.";
      setErrors(problems);
      if (Object.keys(problems).length) return;

      setSubmitting(true);
      try {
        await signup({ firstName: fname, lastName: lname, email, password });
        navigate("/home", { replace: true });
      } catch (error) {
        const fields = error.fieldErrors();
        setErrors({
          fname: fields.firstName,
          lname: fields.lastName,
          email: fields.email || (error.status === 409 ? error.message : undefined),
          password: fields.password,
          form: Object.keys(fields).length || error.status === 409 ? undefined : error.message,
        });
        setSubmitting(false);
      }
    };

    const onChange = (e) => {
      setcredentials({ ...credentials, [e.target.name]: e.target.value });
    };

    const fieldError = (name) =>
      errors[name] ? (
        <label className={`${loginstyle.wrong} ${loginstyle.wrongCred} form-label mb-0`} role="alert">
          {errors[name]}
        </label>
      ) : null;

  if (isLoggedIn && !submitting) return <Navigate to="/home" replace />;

  return (
    <div>
      <div className={``}>
        <div className="row g-0">
          <div
            className={`${loginstyle.loginside} row justify-content-center col-lg-6 text-center pt-5 g-0`}
            data-aos="fade-up"
            data-aos-delay="200"
          >
            <div className="col-lg-10 col-md-10 col-sm-10 col-10 pt-5">
              <div className="">
                <h2 className={`${loginstyle.loginH} mb-5`}>Welcome to</h2>
              </div>
              <div className={`${loginstyle.img}`}>
                <img
                  src={logo}
                  width={"80px"}
                  alt=""
                  className={`${loginstyle.logoimg} mt-5`}
                />
              </div>
              <div className="">
                <h2 className={`${loginstyle.loginH2} mb-5 mt-5`}>ZenFeed</h2>
              </div>
              <div className={`${loginstyle.desctext} pt-5 mb-5`}>
                <p>
                Welcome to Zen Feed, your serene sanctuary in the digital world of news. We collect and organizes news articles and updates from multiple sources into a single interface. Making it easier for our user to access the content of their favorite topics on a single platform.
                </p>
              </div>
            </div>
            <div className={`row g-0`}>
              <div
                className={`${loginstyle.copyright} col-lg-12 text-center mt-2 mb-3`}
              >
                <p>Copyright ©2024 All rights reserved | ZenFeed</p>
              </div>
            </div>
          </div>


          <form
            className={`${loginstyle.loginform} row justify-content-center col-lg-6 pt-4 pb-5 g-0`}
            action=""
            data-aos="fade-left"
            data-aos-delay="200"
            onSubmit={handleSubmit}
          >
            <div className="col-lg-7 col-md-8 col-sm-8 col-8 pt-5">
              <div className="text-center">
                <h2 className={`${loginstyle.formH} ${mode.theme === "dark"? loginstyle.formHdark:""} mb-5`}>
                  Let's get started
                </h2>
              </div>

              {/* FIRST NAME & LAST NAME */}
              <div className="row">
              <div className="col-lg-6 mb-3">
                <label
                  className={`${`${loginstyle.labeltxt}`} form-label mb-0`}
                  htmlFor="fname"
                >
                  First Name
                </label>
                <input
                  id="fname"
                  type="text"
                  name="fname"
                  className={`${loginstyle["form-control"]} form-control`}
                  onChange={onChange}
                  autoComplete="given-name"
                  required
                />
                {fieldError("fname")}
              </div>
                
   
              <div className="col-lg-6 mb-3">
                <label
                  className={`${`${loginstyle.labeltxt}`} form-label mb-0`}
                  htmlFor="lname"
                >
                  Last Name
                </label>
                <input
                id="lname"
                name="lname"
                  className={`${loginstyle["form-control"]} form-control`}
                  type="text"
                  onChange={onChange}
                  autoComplete="family-name"
                  required
                />
                {fieldError("lname")}

              </div>
              </div>

              {/* PASSWORD */}
              <div className=" mb-3">
                <label
                  className={`${`${loginstyle.labeltxt}`} form-label mb-0`}
                  htmlFor="password"
                >
                  Password
                </label>
                <input
                id="password"
                name="password"
                  type="password"
                  className={`${loginstyle["form-control"]} form-control`}
                  onChange={onChange}
                  minLength={8}
                  autoComplete="new-password"
                  required
                />
                {fieldError("password")}
              </div>

                {/* CONFIRM PASSWORD */}
              <div className=" mb-3">
                <label
                  className={`${`${loginstyle.labeltxt}`} form-label mb-0`}
                  htmlFor="cpassword"
                >
                  Confirm Password
                </label>
                <input
                id="cpassword"
                name="cpassword"
                  type="password"
                  className={`${loginstyle["form-control"]} form-control`}
                  onChange={onChange}
                  autoComplete="new-password"
                  required
                />
                {fieldError("cpassword")}
              </div>
              
              {/* EMAIL */}
              <div className=" mb-5">
                <label
                  className={`${`${loginstyle.labeltxt}`} form-label mb-0`}
                  htmlFor="email"
                >
                  Email
                </label>
                <input
                id="email"
                name="email"
                  type="email"
                  className={`${loginstyle["form-control"]} form-control`}
                  onChange={onChange}
                  autoComplete="email"
                  required
                />
                {fieldError("email")}
              </div>
              

              <div className="form-check m-lg-3">
                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={(e) => setAccepted(e.target.checked)}
                  className={`${loginstyle["form-check-input"]} form-check-input`}
                  id="dropdownCheck"
                />
                <label
                  className={`${`${loginstyle.remembermetxt}`} form-check-label`}
                  htmlFor="dropdownCheck"
                >
                  I have accepted the  <a className={`${loginstyle.linktxt} ${mode.theme === "dark"? loginstyle.linktxtDark:""}`} href="/">Terms & Conditions</a>
                </label>
                <div>{fieldError("terms")}</div>
              </div>
              <div className="mt-3">
                {fieldError("form")}
                <button type="submit" disabled={submitting} className={`${loginstyle.loginbtn} ${mode.theme === "dark"? loginstyle.btnDark:""} w-100`}>
                  Signup
                </button>
              </div>
              <div className={`text-center mt-2`}>
                <span className={`${loginstyle.labeltxt}`}>or</span> 
              </div>
              <div className={`${loginstyle.gbutton} mt-3`}>
                <button type="button" className={`${loginstyle.googlebtn} w-100`}>
                    Continue with Google
                </button>
              </div>
              <div className={`text-center mt-2`}>
                <span className={`${loginstyle.labeltxt}`}>Already have an account?<Link className={`${loginstyle.linktxt} ${mode.theme === "dark"? loginstyle.linktxtDark:""}`} to="/login">login here</Link></span> 
              </div>
            </div>
          </form>

        </div>
      </div>
    </div>
  )
}

export default Signup