/**
 * Cloudflare Pages Function: /api/top-reels
 * Automatically fetches @gkcollections_vizag Reels via Meta Instagram Graph API
 * and sorts them by highest view count.
 *
 * Required Cloudflare Pages Environment Variables:
 *   - IG_USER_ID: Your Instagram Professional/Business Account ID
 *   - IG_ACCESS_TOKEN: Long-lived Instagram Graph API Access Token
 */

const GRAPH_BASE = "https://graph.facebook.com/v21.0";

function extractShortcode(permalink = "") {
  const match = permalink.match(/instagram\.com\/(?:reels?|p)\/([^/?#]+)/i);
  return match ? match[1] : "";
}

async function fetchReelViews(mediaId, token) {
  for (const metric of ["views", "plays"]) {
    const url = `${GRAPH_BASE}/${encodeURIComponent(mediaId)}/insights?metric=${metric}&access_token=${encodeURIComponent(token)}`;
    const res = await fetch(url);
    if (!res.ok) continue;
    const data = await res.json();
    const val = data?.data?.[0]?.values?.[0]?.value;
    if (typeof val === "number") return val;
  }
  return 0;
}

export async function onRequestGet({ env }) {
  const igUserId = env?.IG_USER_ID;
  const token = env?.IG_ACCESS_TOKEN;

  if (!igUserId || !token) {
    return Response.json(
      { configured: false, reels: [] },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const mediaUrl =
      `${GRAPH_BASE}/${encodeURIComponent(igUserId)}/media` +
      `?fields=id,caption,media_type,media_product_type,permalink,shortcode,timestamp` +
      `&limit=25&access_token=${encodeURIComponent(token)}`;

    const mediaRes = await fetch(mediaUrl);
    if (!mediaRes.ok) {
      throw new Error(`Instagram Graph API error: ${mediaRes.status}`);
    }

    const mediaJson = await mediaRes.json();
    const candidates = (mediaJson.data || [])
      .filter((item) => item.media_product_type === "REELS" || item.media_type === "VIDEO")
      .slice(0, 15);

    const enriched = await Promise.all(
      candidates.map(async (item) => {
        const views = await fetchReelViews(item.id, token);
        const shortcode = item.shortcode || extractShortcode(item.permalink);
        return {
          id: item.id,
          shortcode,
          permalink: item.permalink || `https://www.instagram.com/reels/${shortcode}/`,
          views,
          caption: item.caption || ""
        };
      })
    );

    const topReels = enriched
      .filter((r) => Boolean(r.shortcode))
      .sort((a, b) => b.views - a.views)
      .slice(0, 4);

    return Response.json(
      { configured: true, reels: topReels },
      {
        headers: {
          "Cache-Control": "public, max-age=3600, s-maxage=3600"
        }
      }
    );
  } catch (err) {
    return Response.json(
      { configured: true, error: err.message, reels: [] },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}
