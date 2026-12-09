import { useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useContent } from "../../hooks/useContent.js";
import { isValidEmail, isValidPhone, newSubmissionId, submitInquiry } from "../../lib/submitForm.js";
import { WhatsAppIcon } from "../ui/Icons.jsx";

const MIN_FILL_MS = 2500; // bots submit instantly

/** Built-in labels; the CMS enquiry form settings may rename, hide or require fields. */
const DEFAULT_FIELDS = {
  name: { label: "Your name", required: true },
  phoneNumber: { label: "Phone", required: true, placeholder: "+91" },
  email: { label: "Email" },
  location: { label: "Project location", placeholder: "e.g. Kakkanad, Kochi" },
  projectType: { label: "What are you planning?" },
  propertyType: { label: "Property type" },
  area: { label: "Approximate area", placeholder: "e.g. 1,800 sq.ft / 3 BHK" },
  budget: { label: "Budget range" },
  message: { label: "Tell us about your space" },
};

function Field({ id, label, optional, error, children, full }) {
  return (
    <div className={`field${full ? " field--full" : ""}`} data-invalid={error ? "true" : undefined}>
      <label htmlFor={id}>
        {label} {optional && <span className="opt">(optional)</span>}
      </label>
      {children}
      {error && (
        <p className="field__error" id={`${id}-err`}>
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * Project enquiry form. Sends to the Swastam CMS (lead management); if the CMS
 * can't be reached it falls back to the Google Sheet used by the previous site.
 */
export default function InquiryForm({ defaultType = "", compact = false, sourceForm = "contact" }) {
  const { form, company, whatsappLink } = useContent();
  const uid = useId();
  const id = (n) => `${uid}-${n}`;
  const started = useRef(Date.now());
  const submission = useRef(null);
  const [type, setType] = useState(defaultType);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ status: "idle", msg: "" });
  const statusRef = useRef(null);

  const cfgList = form.fields;
  const cfg = (key) => {
    const c = cfgList?.find((x) => x.key === key);
    const d = DEFAULT_FIELDS[key];
    const always = key === "name" || key === "phoneNumber";
    return {
      label: c?.label || d.label,
      placeholder: c?.placeholder || d.placeholder || undefined,
      visible: always || (c ? c.visible !== false : true),
      required: always || (c ? Boolean(c.required) : Boolean(d.required)),
    };
  };
  const F = Object.fromEntries(Object.keys(DEFAULT_FIELDS).map((k) => [k, cfg(k)]));
  const phone = company.phones[0];

  if (!form.enabled) {
    return (
      <div className="form form__status form__status--err" role="status">
        Online enquiries are paused right now. Please{" "}
        <a className="text-link" href={whatsappLink()} target="_blank" rel="noopener noreferrer">
          WhatsApp us
        </a>
        {phone && (
          <>
            {" "}
            or call{" "}
            <a className="text-link" href={`tel:${phone.tel}`}>
              {phone.display}
            </a>
          </>
        )}
        .
      </div>
    );
  }

  function validate(d) {
    const e = {};
    if (!d.name || d.name.length < 2) e.name = "Please tell us your name.";
    if (!d.phoneNumber) e.phoneNumber = "Please share a phone number so we can call you back.";
    else if (!isValidPhone(d.phoneNumber)) e.phoneNumber = "That phone number doesn’t look right — please check it.";
    if (d.email && !isValidEmail(d.email)) e.email = "Please enter a valid email address.";
    for (const k of ["email", "location", "projectType", "propertyType", "area", "budget", "message"]) {
      if (F[k].visible && F[k].required && !d[k] && !e[k]) e[k] = `Please fill in “${F[k].label}”.`;
    }
    return e;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    const formEl = ev.currentTarget;
    const fd = new FormData(formEl);
    const d = Object.fromEntries([...fd.entries()].map(([k, v]) => [k, String(v).trim()]));
    if (d.website) return; // honeypot
    const e = validate(d);
    setErrors(e);
    if (Object.keys(e).length) {
      formEl.querySelector(`[name="${Object.keys(e)[0]}"]`)?.focus();
      return;
    }
    if (Date.now() - started.current < MIN_FILL_MS) {
      setState({ status: "error", msg: "Please take a moment to check your details, then submit again." });
      return;
    }
    submission.current ??= newSubmissionId(); // same id if the visitor retries
    setState({ status: "loading", msg: "" });
    try {
      const r = await submitInquiry(
        {
          name: d.name,
          email: d.email || "",
          phoneNumber: d.phoneNumber,
          message: d.message || "",
          projectType: d.projectType || "",
          propertyType: d.propertyType || "",
          location: d.location || "",
          area: d.area || "",
          budget: d.budget || "",
        },
        { submissionId: submission.current, sourceForm }
      );
      formEl.reset();
      setType("");
      submission.current = null;
      started.current = Date.now();
      setState({ status: "ok", msg: `${form.successMessage}${r.reference ? ` Your reference: ${r.reference}.` : ""}` });
    } catch (err) {
      const fieldErrors = err.details?.errors;
      if (Array.isArray(fieldErrors) && fieldErrors.length) {
        setErrors(Object.fromEntries(fieldErrors.map((x) => [x.path === "phone" ? "phoneNumber" : x.path, x.message])));
      }
      setState({ status: "error", msg: err.message });
    }
    requestAnimationFrame(() => statusRef.current?.focus());
  }

  const err = (n) => (errors[n] ? { "aria-invalid": true, "aria-describedby": `${id(n)}-err` } : {});
  const opt = (k) => !F[k].required;

  return (
    <form className="form" onSubmit={onSubmit} noValidate aria-label="Project enquiry">
      {form.title && <p className="form__title h4 field--full">{form.title}</p>}
      <Field id={id("name")} label={F.name.label} error={errors.name}>
        <input id={id("name")} name="name" autoComplete="name" required placeholder={F.name.placeholder} {...err("name")} />
      </Field>
      <Field id={id("phoneNumber")} label={F.phoneNumber.label} error={errors.phoneNumber}>
        <input id={id("phoneNumber")} name="phoneNumber" type="tel" inputMode="tel" autoComplete="tel" required placeholder={F.phoneNumber.placeholder} {...err("phoneNumber")} />
      </Field>
      {F.email.visible && (
        <Field id={id("email")} label={F.email.label} optional={opt("email")} error={errors.email}>
          <input id={id("email")} name="email" type="email" autoComplete="email" required={F.email.required} placeholder={F.email.placeholder} {...err("email")} />
        </Field>
      )}
      {F.location.visible && (
        <Field id={id("location")} label={F.location.label} optional={opt("location")} error={errors.location}>
          <input id={id("location")} name="location" autoComplete="address-level2" placeholder={F.location.placeholder} {...err("location")} />
        </Field>
      )}

      {F.projectType.visible && form.projectTypes.length > 0 && (
        <fieldset className="chips field--full" data-invalid={errors.projectType ? "true" : undefined}>
          <legend className="chips__legend">
            {F.projectType.label} {opt("projectType") && <span className="opt">(optional)</span>}
          </legend>
          {form.projectTypes.map((t) => (
            <label className="chip" key={t}>
              <input type="radio" name="projectType" value={t} checked={type === t} onChange={() => setType(t)} />
              <span>{t}</span>
            </label>
          ))}
          {errors.projectType && <p className="field__error">{errors.projectType}</p>}
        </fieldset>
      )}

      {!compact && (
        <>
          {F.propertyType.visible && (
            <Field id={id("propertyType")} label={F.propertyType.label} optional={opt("propertyType")} error={errors.propertyType}>
              <select id={id("propertyType")} name="propertyType" defaultValue="" {...err("propertyType")}>
                <option value="">Select</option>
                {form.propertyTypes.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </Field>
          )}
          {F.area.visible && (
            <Field id={id("area")} label={F.area.label} optional={opt("area")} error={errors.area}>
              <input id={id("area")} name="area" placeholder={F.area.placeholder} {...err("area")} />
            </Field>
          )}
          {F.budget.visible && (
            <Field id={id("budget")} label={F.budget.label} optional={opt("budget")} error={errors.budget} full>
              <select id={id("budget")} name="budget" defaultValue="" {...err("budget")}>
                <option value="">Prefer to discuss</option>
                {form.budgetRanges.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </Field>
          )}
        </>
      )}

      {F.message.visible && (
        <Field id={id("message")} label={F.message.label} optional={opt("message")} error={errors.message} full>
          <textarea id={id("message")} name="message" rows={compact ? 3 : 4} placeholder={F.message.placeholder} {...err("message")} />
        </Field>
      )}

      <div className="hp" aria-hidden="true">
        <label htmlFor={id("website")}>Leave this field empty</label>
        <input id={id("website")} name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {state.status !== "idle" && state.status !== "loading" && (
        <div ref={statusRef} tabIndex={-1} role={state.status === "error" ? "alert" : "status"} className={`form__status form__status--${state.status === "ok" ? "ok" : "err"}`}>
          {state.msg}
          {state.status === "error" && (
            <>
              {" "}
              You can also reach us on{" "}
              <a className="text-link" href={whatsappLink(type || null)} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
              {phone && (
                <>
                  {" "}
                  or{" "}
                  <a className="text-link" href={`tel:${phone.tel}`}>
                    {phone.display}
                  </a>
                </>
              )}
              .
            </>
          )}
        </div>
      )}

      <div className="form__foot">
        <p className="form__note">
          We use your details only to respond to this enquiry. See our <Link className="text-link" to="/privacy/">privacy policy</Link>.
        </p>
        <div className="btn-row">
          <a className="btn btn--ghost" href={whatsappLink(type || null)} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon width="18" height="18" />
            <span>WhatsApp</span>
          </a>
          <button className="btn" type="submit" disabled={state.status === "loading"} aria-busy={state.status === "loading"}>
            {state.status === "loading" ? (
              <>
                <span className="spinner" aria-hidden="true" />
                <span>Sending…</span>
              </>
            ) : (
              <>
                <span>{form.submitLabel}</span>
                <span className="btn__arrow" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
