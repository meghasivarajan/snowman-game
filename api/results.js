// Host only. Every request needs the header  x-admin-password: <ADMIN_PASSWORD>
// GET  /api/results                      -> ranked results
// POST /api/results { action:"close" }   -> stop new submissions
// POST /api/results { action:"open" }    -> allow submissions again
// POST /api/results { action:"reset", confirm:"RESET" } -> delete all entries (for test runs)
const { ANSWERS, N, norm, redis, body, samePassword } = require('./_lib');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return res.status(500).json({ error: 'Set the ADMIN_PASSWORD environment variable in Vercel, then redeploy.' });
  if (!samePassword(req.headers['x-admin-password'] || '', pw)) return res.status(401).json({ error: 'Wrong password.' });

  try {
    if (req.method === 'POST') {
      const b = body(req);
      if (b.action === 'close') await redis(['SET', 'game:closed', '1']);
      else if (b.action === 'open') await redis(['DEL', 'game:closed']);
      else if (b.action === 'reset' && b.confirm === 'RESET') {
        const list = (await redis(['LRANGE', 'entries', 0, -1])) || [];
        for (const s of list) { try { await redis(['DEL', 'player:' + norm(JSON.parse(s).name)]); } catch {} }
        await redis(['DEL', 'entries']);
      } else return res.status(400).json({ error: 'Unknown action.' });
    } else if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

    const closed = (await redis(['GET', 'game:closed'])) === '1';
    const list = (await redis(['LRANGE', 'entries', 0, -1])) || [];
    const rows = [];
    for (const s of list) {
      let e; try { e = JSON.parse(s); } catch { continue; }
      const detail = [];
      let score = 0;
      for (let n = 1; n <= N; n++) {
        const g = e.guesses?.[n] || '';
        const ok = !!g && norm(g) === norm(ANSWERS[n]);
        if (ok) score++;
        detail.push({ n, guess: g, answer: ANSWERS[n], ok });
      }
      rows.push({ name: e.name, at: e.at, score, filled: Object.keys(e.guesses || {}).length, detail });
    }
    // Most correct wins; on a tie, whoever submitted first wins.
    rows.sort((a, b) => b.score - a.score || a.at - b.at);
    return res.status(200).json({ closed, total: rows.length, outOf: N, rows });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: String(e.message || e) });
  }
};
