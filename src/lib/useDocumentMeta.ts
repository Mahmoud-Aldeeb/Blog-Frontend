import { useEffect } from "react";

interface DocumentMeta {
  title: string;
  description?: string;
  image?: string;
  url?: string;
  type?: "article" | "website";
}

/** Sets one head tag, adding it when the page does not have it yet. */
const setTag = (attribute: "name" | "property", key: string, content?: string) => {
  if (!content) return;
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
};

/**
 * Keeps the tab title, the description and the preview tags in step with the
 * page the reader is on. Crawlers that run JavaScript read these; the ones
 * that do not are served the same tags in the HTML by api/post-meta.js.
 */
export const useDocumentMeta = ({ title, description, image, url, type = "website" }: DocumentMeta) => {
  useEffect(() => {
    document.title = title;
    setTag("name", "description", description);
    setTag("property", "og:title", title);
    setTag("property", "og:description", description);
    setTag("property", "og:type", type);
    setTag("property", "og:image", image);
    setTag("property", "og:url", url);
    setTag("name", "twitter:card", image ? "summary_large_image" : "summary");
    setTag("name", "twitter:title", title);
    setTag("name", "twitter:description", description);
    setTag("name", "twitter:image", image);

    if (url) {
      let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!link) {
        link = document.createElement("link");
        link.setAttribute("rel", "canonical");
        document.head.appendChild(link);
      }
      link.setAttribute("href", url);
    }
  }, [title, description, image, url, type]);
};
