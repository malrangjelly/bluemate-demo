// Posts "arrived" notices to the announcement channel. Call it every few minutes (external scheduler, or Vercel cron on a plan that allows it).
const { kv, tg } = require('./_lib');
module.exports = async (req, res) => {
  if (req.headers.authorization !== 'Bearer ' + process.env.CRON_SECRET) return res.status(403).json({ error: 'forbidden' });
  const now = Date.now(), ids = await kv('ZRANGEBYSCORE', 'ships', now - 3600000, now);
  let sent = 0;
  for (const sid of ids) {
    if (!(await kv('SETNX', `ship:${sid}:arrived`, '1'))) continue;
    const h = await kv('HGETALL', `ship:${sid}`); const o = {}; for (let i = 0; i < h.length; i += 2) o[h[i]] = h[i + 1];
    if (process.env.ANNOUNCE_CHAT_ID) { await tg('sendMessage', { chat_id: process.env.ANNOUNCE_CHAT_ID, text: `${o.name}의 수송선이 도착했습니다. 그룹에 입장해 출석 체크를 하세요.\n${o.url}` }); sent++; }
  }
  res.status(200).json({ sent });
};
