// GET  /api/submit  -> { closed }            (is the game still open?)
// POST /api/submit  { name, guesses:{1:"..",...} } -> saves one final entry per player name
const { N, norm, redis, body } = require('./_lib');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const closed = (await redis(['GET', 'game:closed'])) === '1';
      return res.status(200).json({ closed });
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const b = body(req);
    const name = String(b.name || '').trim().replace(/\s+/g, ' ').slice(0, 60);
    if (name.length < 2) return res.status(400).json({ error: 'Please enter your name first.' });

    const guesses = {};
    const src = b.guesses && typeof b.guesses === 'object' ? b.guesses : {};
    for (let n = 1; n <= N; n++) {
      const v = String(src[n] || '').trim().replace(/\s+/g, ' ').slice(0, 60);
      if (v) guesses[n] = v;
    }
    if (!Object.keys(guesses).length) return res.status(400).json({ error: 'Guess at least one snowman before submitting.' });

    if ((await redis(['GET', 'game:closed'])) === '1') {
      return res.status(403).json({ error: 'Sorry, the game is closed now.' });
    }

    const at = Date.now(); // server time decides who was first
    const entry = { name, guesses, at };
    // NX: only the first submission for a name is kept, so nobody can resubmit to improve their score.
    const ok = await redis(['SET', 'player:' + norm(name), JSON.stringify(entry), 'NX']);
    if (ok !== 'OK') {
      return res.status(409).json({ error: `"${name}" has already submitted. If that isn't you, add your surname or initial.` });
    }
    await redis(['RPUSH', 'entries', JSON.stringify(entry)]);
    return res.status(200).json({ ok: true, at, filled: Object.keys(guesses).length });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Could not save right now. Please try again in a moment.' });
  }
};
