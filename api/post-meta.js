// Serves the app shell for a post page with that post's title, description
// and preview tags filled in, so crawlers and link previews that do not run
// JavaScript see the real post instead of the site-wide default.
const SITE = process.env.META_SITE || "https://blog-frontend-psi-beryl.vercel.app";
const API = process.env.META_API || "https://blog-backend-pink-phi.vercel.app";

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const trim = (s, max) => {
  const t = String(s ?? "").replace(/\s+/g, " ").trim();
  return t.length <= max ? t : `${t.slice(0, max - 1).trimEnd()}…`;
};

// Everything this file writes is removed from the shell first, so a page can
// never carry two titles, two descriptions or two sets of preview tags.
const STRIP = [
  /<title>[\s\S]*?<\/title>/gi,
  /<meta\s+name=["']description["'][^>]*>/gi,
  /<meta\s+(?:property|name)=["'](?:og:[^"']+|twitter:[^"']+|article:[^"']+)["'][^>]*>/gi,
  /<link\s+rel=["']canonical["'][^>]*>/gi,
];

module.exports = async (req, res) => {
  const origin = process.env.META_ORIGIN || `https://${req.headers.host}`;
  const id = String(req.query.id || "");

  let html = "";
  try {
    const shell = await fetch(`${origin}/index.html`);
    html = shell.ok ? await shell.text() : "";
  } catch {
    html = "";
  }
  if (!html) {
    res.status(503).send("unavailable");
    return;
  }
  const shellHtml = STRIP.reduce((out, pattern) => out.replace(pattern, ""), html);

  const withTags = (title, description, image, url, extra) => {
    const tags = [
      `<title>${esc(title)}</title>`,
      `<meta name="description" content="${esc(description)}"/>`,
      `<link rel="canonical" href="${esc(url)}"/>`,
      `<meta property="og:type" content="${extra.published ? "article" : "website"}"/>`,
      `<meta property="og:site_name" content="Blog"/>`,
      `<meta property="og:title" content="${esc(title)}"/>`,
      `<meta property="og:description" content="${esc(description)}"/>`,
      `<meta property="og:url" content="${esc(url)}"/>`,
      image ? `<meta property="og:image" content="${esc(image)}"/>` : "",
      image ? `<meta property="og:image:alt" content="${esc(title)}"/>` : "",
      extra.published ? `<meta property="article:published_time" content="${esc(extra.published)}"/>` : "",
      extra.author ? `<meta property="article:author" content="${esc(extra.author)}"/>` : "",
      `<meta name="twitter:card" content="${image ? "summary_large_image" : "summary"}"/>`,
      `<meta name="twitter:title" content="${esc(title)}"/>`,
      `<meta name="twitter:description" content="${esc(description)}"/>`,
      image ? `<meta name="twitter:image" content="${esc(image)}"/>` : "",
      extra.indexable ? "" : `<meta name="robots" content="noindex"/>`,
    ]
      .filter(Boolean)
      .join("");

    return shellHtml.replace(/<\/head>/i, `${tags}</head>`);
  };

  try {
    const postRes = await fetch(`${API}/api/posts/${encodeURIComponent(id)}`);
    if (postRes.ok) {
      const post = await postRes.json();
      const title = `${trim(post.title, 70)} | Blog`;
      const description = trim(
        post.excerpt || post.description || `${post.title} on Blog`,
        180
      );
      const image = post.image?.optimized_url || post.image?.url || "";
      const url = `${SITE}/posts/details/${post._id}`;
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=86400");
      res.status(200).send(
        withTags(title, description, image, url, {
          published: post.createdAt,
          author: post.user?.username,
          indexable: true,
        })
      );
      return;
    }
  } catch {
    // fall through to the plain shell
  }

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=60");
  res.status(200).send(
    withTags(
      "Post not found | Blog",
      "This post is not available.",
      "",
      `${SITE}/posts/details/${id}`,
      { indexable: false }
    )
  );
};
