const { userFromInitData, advertiser, PACKS } = require('./_lib');
const CATALOG = {
  'tide-lurer': { title: '초롱아귀 NFT', usd: 100 },
  'tide-barrel': { title: '배럴아이 NFT', usd: 200 },
  'tide-swallow': { title: '블랙 스왈로어 NFT', usd: 500 },
  'tide-blob': { title: '블롭피쉬 NFT', usd: 1000 },
  'tide-shark': { title: '마귀상어 NFT', usd: 5000 },
  'tide-ship': { title: '광고주 수송선 NFT', usd: 10000 },
  'booking-offline': { title: '프놈펜 클라쓰 오프라인 메이트 (4인)', usd: 999 },
  'booking-online': { title: '프놈펜 온라인 메이트', usd: 299 }
};
const STARS_PER_USD = 50; // adjust to the real rate you decide
module.exports = async (req, res) => {
  const token = process.env.BOT_TOKEN;
  const { key, initData, at } = req.body || {};
  const user = userFromInitData(initData, token);
  if (!user) return res.status(403).json({ error: 'forbidden' });
  let title, stars, payload = key;
  if (key && key.startsWith('adship-')) {
    // advertiser point charge: only registered advertisers (they own the $10,000 ship NFT)
    const n = Number(key.slice(7)), adv = advertiser(user.id), when = Number(at);
    if (!PACKS[n] || !adv) return res.status(403).json({ error: 'not_advertiser' });
    if (!(when > Date.now() + 5 * 60000) || when > Date.now() + 60 * 86400000) return res.status(400).json({ error: 'bad_time' });
    title = '광고주 수송선 충전 ' + n + '★'; stars = n;
    payload = `adship:${n}:${Math.floor(when / 60000)}`; // user id comes from the payment message itself
  } else {
    const item = CATALOG[key] || (key && key.startsWith('track-') ? { title: '음원 1곡', usd: 0.2 } : null);
    if (!item) return res.status(403).json({ error: 'forbidden' });
    title = item.title; stars = Math.round(item.usd * STARS_PER_USD);
  }
  const r = await fetch(`https://api.telegram.org/bot${token}/createInvoiceLink`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, description: title, payload, currency: 'XTR', prices: [{ label: title, amount: stars }] })
  });
  const j = await r.json();
  res.status(200).json({ link: j.result });
};
