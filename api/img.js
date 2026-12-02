// 네이버 이미지가 외부 사이트에서 안 뜰 때를 대비한 이미지 중계 (pstatic.net, ytimg.com만 허용)
const ALLOW = /(^|\.)(pstatic\.net|ytimg\.com)$/;

export default async function handler(req, res) {
  try {
    const u = new URL(String(req.query.u || ''));
    if (u.protocol !== 'https:' || !ALLOW.test(u.hostname)) return res.status(400).end();
    const r = await fetch(u, { headers: { Referer: 'https://cafe.naver.com/', 'User-Agent': 'Mozilla/5.0' } });
    if (!r.ok) return res.status(r.status).end();
    res.setHeader('Content-Type', r.headers.get('content-type') || 'image/jpeg');
    res.setHeader('Cache-Control', 'public, s-maxage=86400, max-age=86400');
    res.status(200).send(Buffer.from(await r.arrayBuffer()));
  } catch {
    res.status(400).end();
  }
}
