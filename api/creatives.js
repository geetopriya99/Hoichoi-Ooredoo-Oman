import { creatives } from '../server/sheets.js';

export default async function handler(req, res) {
  try {
    const data = await creatives('refresh' in (req.query || {}));
    res.setHeader('cache-control', 's-maxage=60, stale-while-revalidate=60');
    res.status(200).json({ ...data, fetchedAt: new Date().toISOString() });
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
}
