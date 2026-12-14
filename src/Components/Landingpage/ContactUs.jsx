import AOS from "aos";
import "aos/dist/aos.css";
import ctstyle from "./ContactUs.module.css";
import contact from "./images/contactUs.png";
import { useContext, useState } from "react";
import themeContext from "../Context/Theme/ThemeContext";
import { api } from "../../api/client";

const EMPTY = { firstName: "", lastName: "", email: "", message: "" };

function ContactUs() {
  const mode = useContext(themeContext);
  AOS.init();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle, sending or sent

  const onChange = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value });
    setStatus("idle");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setStatus("sending");
    try {
      await api("/contact", { method: "POST", body: values });
      setValues(EMPTY);
      setStatus("sent");
    } catch (error) {
      const fields = error.fieldErrors();
      setErrors(Object.keys(fields).length ? fields : { form: error.message });
      setStatus("idle");
    }
  };

  const fieldError = (name) =>
    errors[name] && (
      <p className={ctstyle.error} role="alert">
        {errors[name]}
      </p>
    );
  return (
    <div>
      <div className={`${ctstyle.section}`}>
        <div className="container">
          <div
            className={`${ctstyle.areacontainer} row justify-content-between`}
          >
            <div className="col-lg-5" data-aos="fade-up">
              <div className={`${ctstyle.headingtext}`}>
                <span
                  className={`${ctstyle.lighttext} ${
                    mode.theme === "dark"
                      ? ctstyle.lighttextDark
                      : ctstyle.lighttextLight
                  }`}
                >
                  Contact Us
                </span>
                <h2
                  className={`${ctstyle.headings} ${
                    mode.theme === "dark"
                      ? ctstyle.headingsDark
                      : ctstyle.headingsLight
                  } mt-2`}
                >
                  Get In Touch
                </h2>
                <p
                  className={`${ctstyle.desctext} ${
                    mode.theme === "dark" ? ctstyle.descDark : ctstyle.descLight
                  } mt-2`}
                >
                  Separated they live in Bookmarksgrove right at the coast of
                  the Semantics, a large language ocean.
                </p>
              </div>

              <form className="row g-3" onSubmit={handleSubmit}>
                <div className="col-md-6">
                  <label
                    htmlFor="fname"
                    className={` ${ctstyle.desctext} ${
                      mode.theme === "dark"
                        ? ctstyle.descDark
                        : ctstyle.descLight
                    } form-label mb-0`}
                  >
                    First Name
                  </label>
                  <input
                    type="text"
                    className={`${mode.theme === "dark"? ctstyle.inputDark: ctstyle.inputLight}  form-control`}
                    id="fname"
                    name="firstName"
                    autoComplete="given-name"
                    required
                    value={values.firstName}
                    onChange={onChange}
                  />
                  {fieldError("firstName")}
                </div>
                <div className="col-md-6">
                  <label
                    htmlFor="lname"
                    className={` ${ctstyle.desctext} ${
                      mode.theme === "dark"
                        ? ctstyle.descDark
                        : ctstyle.descLight
                    } form-label mb-0`}
                  >
                    Last Name
                  </label>
                  <input
                    type="text"
                    className={`${mode.theme === "dark"? ctstyle.inputDark: ctstyle.inputLight}  form-control`}
                    id="lname"
                    name="lastName"
                    autoComplete="family-name"
                    required
                    value={values.lastName}
                    onChange={onChange}
                  />
                  {fieldError("lastName")}
                </div>
                <div className="col-12">
                  <label
                    htmlFor="email"
                    className={` ${ctstyle.desctext} ${
                      mode.theme === "dark"
                        ? ctstyle.descDark
                        : ctstyle.descLight
                    } form-label mb-0`}
                  >
                    Email
                  </label>
                  <input
                    type="email"
                    className={`${mode.theme === "dark"? ctstyle.inputDark: ctstyle.inputLight}  form-control`}
                    id="email"
                    name="email"
                    autoComplete="email"
                    required
                    value={values.email}
                    onChange={onChange}
                  />
                  {fieldError("email")}
                </div>
                <div className="col-12">
                  <label
                    htmlFor="message"
                    className={` ${ctstyle.desctext} ${
                      mode.theme === "dark"
                        ? ctstyle.descDark
                        : ctstyle.descLight
                    } form-label mb-0`}
                  >
                    Message
                  </label>
                  <textarea
                    className={`${mode.theme === "dark"? ctstyle.inputDark: ctstyle.inputLight} form-control `}         
                    id="message"
                    name="message"
                    rows="4"
                    required
                    minLength={10}
                    maxLength={5000}
                    value={values.message}
                    onChange={onChange}
                  ></textarea>
                  {fieldError("message")}
                </div>
                <div>
                  {fieldError("form")}
                  {status === "sent" && (
                    <p className={ctstyle.sent} role="status">
                      Thank you. Your message was sent.
                    </p>
                  )}
                  <button
                    disabled={status === "sending"}
                    className={`${ctstyle.contactbtn} ${
                      ctstyle[mode.btnTheme]
                    }`}
                  >
                    Send Message
                  </button>
                </div>
              </form>
            </div>
            <div className="col-lg-6 p-0">
              <div
                className={`img-wrap`}
                data-aos="fade-left"
                data-aos-delay="400"
              >
                <img src={contact} alt="" className="img-fluid" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ContactUs;
