/**
 * Form submission → Google Apps Script web app (writes to the Swastam sheet).
 * Same endpoint and payload shape as the previous site, so the existing
 * Apps Script keeps working: { formType, submittedAt, pageUrl, ...fields }.
 *
 * Endpoint resolution: VITE_GOOGLE_SCRIPT_URL at build time, otherwise
 * /form-config.json ({ "googleScriptUrl": "..." }) at runtime.
 */
import { asset } from "./base.js";
import { apiPost } from "../services/api.js";

const ENV_URL = (import.meta.env.VITE_GOOGLE_SCRIPT_URL || "").trim();
const CV_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
export const CV_MAX_BYTES = 5 * 1024 * 1024;

const isScriptUrl = (u) => !!u && u.includes("script.google.com") && u.includes("/exec");

let cached = isScriptUrl(ENV_URL) ? ENV_URL : null;
let pending = null;

async function endpoint() {
  if (cached) return cached;
  pending ??= fetch(asset("/form-config.json"), { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : {}))
    .then((j) => {
      const u = String(j?.googleScriptUrl || "").trim();
      if (isScriptUrl(u)) cached = u;
      return cached;
    })
    .catch(() => null)
    .finally(() => (pending = null));
  return pending;
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => {
      const s = String(r.result || "");
      resolve(s.includes(",") ? s.split(",")[1] : s);
    };
    r.onerror = () => reject(new Error("Could not read the CV file."));
    r.readAsDataURL(file);
  });
}

export function validateCv(file) {
  if (!file) return "Please attach your CV.";
  if (file.size > CV_MAX_BYTES) return "Your CV must be 5 MB or smaller.";
  if (file.type && !CV_TYPES.includes(file.type)) return "Please upload a PDF or Word document (.pdf, .doc, .docx).";
  return null;
}

/**
 * @param {"contact"|"careers"|"subscribe"} formType
 * @param {Record<string,string>} fields
 * @param {{cvFile?: File}} [opts]
 */
export async function submitForm(formType, fields, opts = {}) {
  const url = await endpoint();
  if (!url) {
    throw new Error("Our form is temporarily unavailable. Please call or WhatsApp us instead.");
  }
  const payload = {
    formType,
    submittedAt: new Date().toISOString(),
    pageUrl: window.location.href,
    ...fields,
  };
  if (formType === "careers" && opts.cvFile) {
    const err = validateCv(opts.cvFile);
    if (err) throw new Error(err);
    payload.cvFileName = opts.cvFile.name;
    payload.cvMimeType = opts.cvFile.type || "application/pdf";
    payload.cvBase64 = await fileToBase64(opts.cvFile);
  }
  let res;
  try {
    res = await fetch(url, {
      method: "POST",
      // text/plain avoids a CORS preflight, which Apps Script cannot answer.
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      redirect: "follow",
    });
  } catch {
    throw new Error("We couldn't reach our server. Please check your connection and try again.");
  }
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error("Unexpected response from the server. Please try again or contact us directly.");
  }
  if (!res.ok || json.ok === false || json.result === "error") throw new Error(json.error || json.message || "Submission failed. Please try again.");
  return json;
}

/** Indian mobile / landline, optionally with +91 / 0 prefix. */
export function isValidPhone(v) {
  const d = String(v).replace(/[\s\-().]/g, "");
  return /^(\+?91|0)?[6-9]\d{9}$/.test(d) || /^(\+?91|0)?\d{10,11}$/.test(d) || /^\+\d{8,15}$/.test(d);
}

export function isValidEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim());
}

/**
 * Project enquiry → Swastam CMS (lead management) with automatic fallback to
 * the Google Sheet when the CMS API can't be reached. Validation errors from
 * the API are reported back (never silently re-sent elsewhere), and success is
 * only reported when one of the two actually accepted the enquiry.
 *
 * @returns {Promise<{ via: "api" | "sheet", reference?: string }>}
 */
export async function submitInquiry(fields, { submissionId, sourceForm = "contact" } = {}) {
  try {
    const r = await apiPost("/public/leads", {
      ...fields,
      submissionId,
      sourceForm,
      sourcePage: window.location.pathname,
      utm: utmParams(),
    });
    return { via: "api", reference: r.data?.reference || undefined };
  } catch (err) {
    if (!err.unreachable) throw err; // the server answered: show its message
  }
  const details = [
    fields.projectType && `Project type: ${fields.projectType}`,
    fields.propertyType && `Property: ${fields.propertyType}`,
    fields.location && `Location: ${fields.location}`,
    fields.area && `Approx. area: ${fields.area}`,
    fields.budget && `Budget: ${fields.budget}`,
  ].filter(Boolean);
  const message = [fields.message, details.length ? `\n— ${details.join(" · ")}` : ""].join("").trim();
  await submitForm("contact", { ...fields, message });
  return { via: "sheet" };
}

function utmParams() {
  try {
    const q = new URLSearchParams(window.location.search);
    const u = { source: q.get("utm_source") || "", medium: q.get("utm_medium") || "", campaign: q.get("utm_campaign") || "" };
    return u.source || u.medium || u.campaign ? u : undefined;
  } catch {
    return undefined;
  }
}

/** Random id that makes retries of the same submission idempotent on the server. */
export function newSubmissionId() {
  const a = new Uint8Array(12);
  (globalThis.crypto || window.crypto).getRandomValues(a);
  return Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
}
