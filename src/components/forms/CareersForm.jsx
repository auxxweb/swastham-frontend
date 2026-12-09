import { useId, useRef, useState } from "react";
import { useContent } from "../../hooks/useContent.js";
import { isValidEmail, isValidPhone, submitForm, validateCv } from "../../lib/submitForm.js";

/** Job application — same payload as the previous site's careers form. */
export default function CareersForm({ role, onRoleChange }) {
  const { careers } = useContent();
  const uid = useId();
  const id = (n) => `${uid}-${n}`;
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ status: "idle", msg: "" });
  const [fileName, setFileName] = useState("");
  const statusRef = useRef(null);

  async function onSubmit(ev) {
    ev.preventDefault();
    const form = ev.currentTarget;
    const fd = new FormData(form);
    const d = Object.fromEntries([...fd.entries()].filter(([, v]) => typeof v === "string").map(([k, v]) => [k, v.trim()]));
    if (d.website) return;
    const cv = fd.get("cv");
    const cvFile = cv && cv.size ? cv : null;
    const e = {};
    if (!d.name) e.name = "Please enter your name.";
    if (!isValidEmail(d.email)) e.email = "Please enter a valid email address.";
    if (!isValidPhone(d.phoneNumber)) e.phoneNumber = "Please enter a valid phone number.";
    if (!d.designation) e.designation = "Please choose the role you’re applying for.";
    const cvErr = validateCv(cvFile);
    if (cvErr) e.cv = cvErr;
    setErrors(e);
    if (Object.keys(e).length) {
      form.querySelector(`[name="${Object.keys(e)[0]}"]`)?.focus();
      return;
    }
    setState({ status: "loading", msg: "" });
    try {
      await submitForm(
        "careers",
        {
          name: d.name,
          email: d.email,
          phoneNumber: d.phoneNumber,
          age: d.age || "",
          designation: d.designation,
          experience: d.experience || "",
          qualification: d.qualification || "",
          location: d.location || "",
        },
        { cvFile }
      );
      form.reset();
      setFileName("");
      setState({ status: "ok", msg: "Thank you — your application has been received. Our team will contact you if your profile matches the role." });
    } catch (err) {
      setState({ status: "error", msg: err.message });
    }
    requestAnimationFrame(() => statusRef.current?.focus());
  }

  const f = (n, label, props = {}, opt = false) => (
    <div className={`field${props.full ? " field--full" : ""}`} data-invalid={errors[n] ? "true" : undefined}>
      <label htmlFor={id(n)}>
        {label} {opt && <span className="opt">(optional)</span>}
      </label>
      <input id={id(n)} name={n} aria-invalid={errors[n] ? true : undefined} aria-describedby={errors[n] ? `${id(n)}-e` : undefined} {...props} full={undefined} />
      {errors[n] && (
        <p className="field__error" id={`${id(n)}-e`}>
          {errors[n]}
        </p>
      )}
    </div>
  );

  return (
    <form className="form" onSubmit={onSubmit} noValidate aria-label="Job application">
      <div className="field" data-invalid={errors.designation ? "true" : undefined}>
        <label htmlFor={id("designation")}>Role</label>
        <select id={id("designation")} name="designation" value={role} onChange={(e) => onRoleChange(e.target.value)} aria-invalid={errors.designation ? true : undefined}>
          <option value="">Select a role</option>
          {careers.map((c) => (
            <option key={c.title}>{c.title}</option>
          ))}
        </select>
        {errors.designation && <p className="field__error">{errors.designation}</p>}
      </div>
      {f("name", "Full name", { autoComplete: "name" })}
      {f("email", "Email", { type: "email", autoComplete: "email" })}
      {f("phoneNumber", "Phone", { type: "tel", autoComplete: "tel", inputMode: "tel" })}
      {f("age", "Age", { inputMode: "numeric" }, true)}
      {f("experience", "Experience", { placeholder: "e.g. 3 years" }, true)}
      {f("qualification", "Qualification", {}, true)}
      {f("location", "Current location", { autoComplete: "address-level2" }, true)}
      <div className="field field--full" data-invalid={errors.cv ? "true" : undefined}>
        <label htmlFor={id("cv")}>Upload CV — PDF, DOC or DOCX, max 5 MB</label>
        <input
          id={id("cv")}
          name="cv"
          type="file"
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={(e) => setFileName(e.target.files?.[0]?.name || "")}
          aria-invalid={errors.cv ? true : undefined}
        />
        {fileName && <p className="muted" style={{ fontSize: "var(--fs-sm)" }}>Selected: {fileName}</p>}
        {errors.cv && <p className="field__error">{errors.cv}</p>}
      </div>
      <div className="hp" aria-hidden="true">
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {(state.status === "ok" || state.status === "error") && (
        <div ref={statusRef} tabIndex={-1} role={state.status === "error" ? "alert" : "status"} className={`form__status form__status--${state.status === "ok" ? "ok" : "err"}`}>
          {state.msg}
        </div>
      )}
      <div className="form__foot">
        <p className="form__note">Your application is shared only with the Swastam hiring team.</p>
        <button className="btn" type="submit" disabled={state.status === "loading"} aria-busy={state.status === "loading"}>
          {state.status === "loading" ? <span className="spinner" aria-hidden="true" /> : null}
          <span>{state.status === "loading" ? "Submitting…" : "Submit Application"}</span>
        </button>
      </div>
    </form>
  );
}
