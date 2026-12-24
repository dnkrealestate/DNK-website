export const dynamic = "force-dynamic";

const SITE_ORIGIN = "https://www.dnkre.com";

const LANDING_PAGE_PATHS = [
    "/address-villas-the-oasis",
    "/aldar-dubai-new-launch",
    "/aldar-dubai-new-launch-ar",
    "/damac-islands",
    "/damac-lagoons-apartments",
    "/dubai-apartments",
    "/grand-polo-club-resort",
    "/hudayriyat-island",
    "/manchester-city-yas-residences",
    "/masaar",
    "/nad-al-sheba-gardens",
    "/palm-springs-nakheel",
    "/palm-springs-nakheel-premium",
    "/palm-springs-nakheel-premium-ar",
    "/palmjebelali/beach-villas",
    "/palmjebelali/beach-villas/form",
    "/the-tropics",
    "/yas-riva-reserve",
];

function extractExistingLocs(xml) {
    const locs = new Set();
    const locRegex = /<loc>([\s\S]*?)<\/loc>/gi;
    let match;
    while ((match = locRegex.exec(xml)) !== null) {
        const normalized = match[1].trim().replace(/\/+$/, "");
        if (normalized) locs.add(normalized);
    }
    return locs;
}

function buildUrlEntries(paths, existingLocs, lastmod) {
    return paths
        .map((path) => `${SITE_ORIGIN}${path}`)
        .filter((fullUrl) => !existingLocs.has(fullUrl.replace(/\/+$/, "")))
        .map(
            (fullUrl) => `  <url>
    <loc>${fullUrl}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>`
        )
        .join("\n");
}

function mergeLandingUrlsIntoSitemap(xml, lastmod) {
    const existingLocs = extractExistingLocs(xml);
    const additions = buildUrlEntries(LANDING_PAGE_PATHS, existingLocs, lastmod);
    if (!additions) return xml;

    const closeIdx = xml.toLowerCase().lastIndexOf("</urlset>");
    if (closeIdx === -1) return xml;

    return `${xml.slice(0, closeIdx)}${additions}\n${xml.slice(closeIdx)}`;
}

export async function GET() {
    const origin = "https://dnkserver.com";
    const url = `${origin}/sitemap.xml`;
    const lastmod = new Date().toISOString();

    try {
        const resp = await fetch(url, { cache: "no-store" });
        if (!resp.ok) {
            throw new Error(`Upstream returned ${resp.status}`);
        }

        const upstreamXml = await resp.text();
        const xml = mergeLandingUrlsIntoSitemap(upstreamXml, lastmod);

        return new Response(xml, { headers: { "Content-Type": "application/xml" } });
    } catch (err) {
        const landingEntries = buildUrlEntries(LANDING_PAGE_PATHS, new Set(), lastmod);
        const fallback = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_ORIGIN}/</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
${landingEntries}
</urlset>`;
        return new Response(fallback, {
            status: 503,
            headers: { "Content-Type": "application/xml" },
        });
    }
}
