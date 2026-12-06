// Builds /sitemap.xml from the live post list so every post has a crawlable URL.
const SITE = "https://blog-frontend-psi-beryl.vercel.app";
const API = "https://blog-backend-pink-phi.vercel.app";

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

module.exports = async (req, res) => {
  try {
    const [postsRes, catsRes] = await Promise.all([
      fetch(`${API}/api/posts`),
      fetch(`${API}/api/categories`),
    ]);
    const posts = postsRes.ok ? await postsRes.json() : [];
    const cats = catsRes.ok ? await catsRes.json() : [];

    const urls = [
      { loc: `${SITE}/`, freq: "daily" },
      { loc: `${SITE}/posts`, freq: "daily" },
      ...cats.map((c) => ({
        loc: `${SITE}/posts?category=${encodeURIComponent(c.title)}`,
        freq: "weekly",
      })),
      ...posts.map((p) => ({
        loc: `${SITE}/posts/details/${p._id}`,
        lastmod: new Date(p.updatedAt || p.createdAt).toISOString().slice(0, 10),
        freq: "monthly",
      })),
    ];

    const body =
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      urls
        .map(
          (u) =>
            `  <url><loc>${esc(u.loc)}</loc>` +
            (u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : "") +
            `<changefreq>${u.freq}</changefreq></url>`
        )
        .join("\n") +
      "\n</urlset>\n";

    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    res.status(200).send(body);
  } catch (e) {
    res.status(500).send("sitemap unavailable");
  }
};
