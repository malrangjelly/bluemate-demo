// POST {initData, action:'list'|'claim', id}. Company-side abuse control lives here.
const { userFromInitData, kv, tg } = require('./_lib');
const DAILY_CAP = () => Number(process.env.DAILY_CAP || 3);   // max ships a user can claim per day
module.exports = async (req, res) => {
  const { initData, action, id } = req.body || {};
  const user = userFromInitData(initData, process.env.BOT_TOKEN);
  if (!user) return res.status(403).json({ error: 'forbidden' });
  const uid = user.id, now = Date.now();
  if (action === 'list') {
    const ids = await kv('ZRANGEBYSCORE', 'ships', now - 6 * 3600000, now + 7 * 86400000);
    const ships = [];
    for (const sid of ids) {
      const h = await kv('HGETALL', `ship:${sid}`); const o = {};
      for (let i = 0; i < h.length; i += 2) o[h[i]] = h[i + 1];
      const left = Number(await kv('GET', `ship:${sid}:left`));
      const got = await kv('SISMEMBER', `ship:${sid}:claimed`, uid);
      ships.push({ id: sid, name: o.name, url: o.url, pool: +o.pool, left, per: +o.per, at: +o.at, got: !!got });
    }
    return res.status(200).json({ ships, points: Number(await kv('GET', `pts:${uid}`)) || 0 });
  }
  if (action === 'claim') {
    const h = await kv('HGETALL', `ship:${id}`); if (!h || !h.length) return res.status(404).json({ error: 'no_ship' });
    const o = {}; for (let i = 0; i < h.length; i += 2) o[h[i]] = h[i + 1];
    if (now < +o.at) return res.status(409).json({ error: 'not_arrived' });
    if (String(uid) === String(o.uid)) return res.status(403).json({ error: 'own_ship' });
    // 1) must be a member of the advertiser group (attendance check)
    const cm = await tg('getChatMember', { chat_id: o.chat, user_id: uid });
    const st = cm.ok && cm.result.status;
    if (!['member', 'administrator', 'creator'].includes(st)) return res.status(403).json({ error: 'join_group_first', url: o.url });
    // 2) daily cap per Telegram account
    const day = new Date().toISOString().slice(0, 10), capKey = `cap:${uid}:${day}`;
    if (Number(await kv('INCR', capKey)) > DAILY_CAP()) return res.status(429).json({ error: 'daily_cap' });
    await kv('EXPIRE', capKey, 172800);
    // 3) one claim per account per ship
    if (!(await kv('SADD', `ship:${id}:claimed`, uid))) return res.status(409).json({ error: 'already' });
    // 4) atomic pool decrement
    const left = Number(await kv('DECRBY', `ship:${id}:left`, +o.per));
    if (left < 0) { await kv('INCRBY', `ship:${id}:left`, +o.per); await kv('SREM', `ship:${id}:claimed`, uid); return res.status(409).json({ error: 'sold_out' }); }
    const total = Number(await kv('INCRBY', `pts:${uid}`, +o.per));
    await kv('LPUSH', 'ledger', JSON.stringify({ uid, ship: id, seat: o.seat, pts: +o.per, t: now }));
    return res.status(200).json({ ok: true, points: +o.per, total, left });
  }
  res.status(400).json({ error: 'bad_action' });
};
