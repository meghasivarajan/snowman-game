// Shared helpers for the API. Files starting with "_" are not exposed as routes by Vercel.
const crypto = require('crypto');

// The correct answers live only on the server, so players can't find them in the page source.
const ANSWERS = {
  1: 'Nitheesh', 2: 'Akhil Dev', 3: 'Abhijith', 4: 'Arathy', 5: 'Akhil Shekar', 6: 'Arjun', 7: 'Feba',
  8: 'Dhanshree', 9: 'Robin', 10: 'Adithyan Hari', 11: 'Vipin', 12: 'Suraj', 13: 'Jeny', 14: 'Volga',
  15: 'Akhila', 16: 'Don', 17: 'Megha', 18: 'Kavya', 19: 'Anoop', 20: 'Banny', 21: 'Anurag',
  22: 'Vyshnav', 23: 'Manu', 24: 'Joel', 25: 'Alex Johnson', 26: 'Aswin', 27: 'Ajai', 28: 'Nishan'
};
const N = 28;

const norm = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');

// Upstash Redis over its REST API (no npm packages needed).
// Vercel's Upstash integration sets KV_REST_API_URL / KV_REST_API_TOKEN; Upstash itself uses UPSTASH_REDIS_REST_*.
async function redis(cmd) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('Database not connected: add an Upstash Redis store to this Vercel project.');
  const r = await fetch(url, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd)
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

function body(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch { return {}; } }
  return req.body;
}

function samePassword(given, real) {
  const a = Buffer.from(String(given)), b = Buffer.from(String(real));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = { ANSWERS, N, norm, redis, body, samePassword };
