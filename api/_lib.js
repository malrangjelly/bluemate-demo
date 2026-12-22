// Shared helpers. Files starting with "_" are not exposed as routes on Vercel.
const crypto = require('crypto');

// Telegram initData check -> returns the Telegram user object or null
function userFromInitData(initData, token) {
  if (!initData || !token) return null;
  const p = new URLSearchParams(initData); const hash = p.get('hash'); p.delete('hash');
  const str = [...p.entries()].map(([k, v]) => k + '=' + v).sort().join('\n');
  const secret = crypto.createHmac('sha256', 'WebAppData').update(token).digest();
  if (crypto.createHmac('sha256', secret).update(str).digest('hex') !== hash) return null;
  const age = Date.now() / 1000 - Number(p.get('auth_date') || 0);
  if (age > 86400) return null; // stale initData
  try { return JSON.parse(p.get('user')); } catch (e) { return null; }
}

// Upstash Redis REST (free tier is enough for an MVP). Env: KV_REST_API_URL, KV_REST_API_TOKEN
async function kv(...cmd) {
  const r = await fetch(process.env.KV_REST_API_URL, {
    method: 'POST', headers: { Authorization: 'Bearer ' + process.env.KV_REST_API_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd.map(String))
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

async function tg(method, body) {
  const r = await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/${method}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  });
  return r.json();
}

// Advertisers are registered by the company (env ADV_REGISTRY), after the $10,000 advertiser NFT is bought.
// {"<telegram user id>":{"seat":0,"name":"광고주명","chat":"-100123...","url":"https://t.me/..."}}
function advertiser(uid) {
  try { return JSON.parse(process.env.ADV_REGISTRY || '{}')[String(uid)] || null; } catch (e) { return null; }
}

const PACKS = { 1000: 1, 5000: 1, 25000: 1 };         // allowed Stars packages
const PT_PER_STAR = () => Number(process.env.PT_PER_STAR || 20);   // proposal, set the real rate
const FEE = 0.03;                                       // company fee
const PER_USER = () => Number(process.env.PER_USER || 500);
const loadPoints = (stars) => Math.floor(stars * (1 - FEE) * PT_PER_STAR());

module.exports = { userFromInitData, kv, tg, advertiser, PACKS, PT_PER_STAR, FEE, PER_USER, loadPoints };
