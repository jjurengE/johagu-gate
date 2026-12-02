import { buildGate } from './_core.js';

// GET /api/gate -> 대문에 필요한 데이터 전부 (치지직 + 네이버 카페 + 유튜브)
// 1분 동안 Vercel 엣지에 캐시되므로 방문자가 많아도 원본 API는 1분에 한 번만 호출됨
export default async function handler(req, res) {
  try {
    const data = await buildGate();
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=600');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.status(200).json(data);
  } catch (e) {
    res.setHeader('Cache-Control', 's-maxage=30');
    res.status(500).json({ error: String(e?.message || e) });
  }
}
