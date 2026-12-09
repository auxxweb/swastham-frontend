import { useContext } from "react";
import { ContentContext, ContentStatusContext } from "../context/ContentProvider.jsx";

/** All website content (CMS where published, built-in otherwise) plus lookup helpers. */
export const useContent = () => useContext(ContentContext);
/** Where the content came from: fallback | prerendered | cache | api; and preview mode. */
export const useContentStatus = () => useContext(ContentStatusContext);
/** Heading, SEO and extra blocks for a built-in page (about, contact, …). */
export const usePage = (key) => useContext(ContentContext).getPage(key);
