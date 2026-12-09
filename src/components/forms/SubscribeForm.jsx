import { useId, useState } from "react";
import { isValidEmail, submitForm } from "../../lib/submitForm.js";

export default function SubscribeForm() {
  const id = useId();
  const [state, setState] = useState({ status: "idle", msg: "" });

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get("company")) return; // honeypot
    const email = String(data.get("email") || "").trim();
    if (!isValidEmail(email)) {
      setState({ status: "error", msg: "Please enter a valid email address." });
      return;
    }
    setState({ status: "loading", msg: "" });
    try {
      await submitForm("subscribe", { email });
      form.reset();
      setState({ status: "ok", msg: "Thank you — you’re subscribed." });
    } catch (err) {
      setState({ status: "error", msg: err.message });
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="subscribe">
        <label htmlFor={id} className="sr-only">
          Email address
        </label>
        <input id={id} name="email" type="email" autoComplete="email" placeholder="Your email address" required />
        <input className="hp" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <button type="submit" disabled={state.status === "loading"}>
          {state.status === "loading" ? "…" : "Subscribe"}
        </button>
      </div>
      <p className="subscribe-msg" role="status" aria-live="polite">
        {state.msg}
      </p>
    </form>
  );
}
