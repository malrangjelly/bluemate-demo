// Vercel serverless: creates a Telegram Stars (XTR) invoice link. Prices are fixed on the SERVER, never taken from the client.
const crypto = require('crypto');
const CATALOG = {
  'tide-lurer': { title: '초롱아귀 NFT', usd: 100 },
  'tide-barrel': { title: '배럴아이 NFT', usd: 200 },
  'tide-swallow': { title: '블랙 스왈로어 NFT', usd: 500 },
  'tide-blob': { title: '블롭피쉬 NFT', usd: 1000 },
  'tide-shark': { title: '마귀상어 NFT', usd: 5000 },
  'tide-ship': { title: '수송선 NFT', usd: 10000 },
  'booking-offline': { title: '프놈펜 클라쓰 오프라인 메이트 (4인)', usd: 999 },
  'booking-online': { title: '프놈펜 온라인 메이트', usd: 299 }
};
const STARS_PER_USD = 50; // adjust to the real rate you decide
function validInitData(initData, token) {
  const p = new URLSearchParams(initData); const hash = p.get('hash'); p.delete('hash');
  const str = [...p.entries()].map(([k, v]) => k + '=' + v).sort().join('\n');
  const secret = crypto.createHmac('sha256', 'WebAppData').update(token).digest();
  return crypto.createHmac('sha256', secret).update(str).digest('hex') === hash;
}
module.exports = async (req, res) => {
  const token = process.env.BOT_TOKEN;
  if (req.method !== 'POST' || !token) return res.status(400).json({ error: 'bad request' });
  const { key, initData } = req.body || {};
  const item = CATALOG[key] || (key && key.startsWith('track-') ? { title: '음원 1곡', usd: 0.2 } : null);
  if (!item || !initData || !validInitData(initData, token)) return res.status(403).json({ error: 'forbidden' });
  const stars = Math.round(item.usd * STARS_PER_USD);
  const r = await fetch(`https://api.telegram.org/bot${token}/createInvoiceLink`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: item.title, description: item.title, payload: key, currency: 'XTR', prices: [{ label: item.title, amount: stars }] })
  });
  const j = await r.json();
  res.status(200).json({ link: j.result });
};
