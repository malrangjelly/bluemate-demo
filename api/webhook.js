// Bot webhook: pre-checkout, payments, ship creation. Needs KV_REST_API_URL / KV_REST_API_TOKEN for ad ships.
const { kv, tg, advertiser, PACKS, loadPoints, PER_USER } = require('./_lib');
module.exports = async (req, res) => {
  const u = req.body || {};
  if (u.pre_checkout_query) await tg('answerPreCheckoutQuery', { pre_checkout_query_id: u.pre_checkout_query.id, ok: true });
  const m = u.message, sp = m && m.successful_payment;
  if (sp) {
    const uid = m.from.id, payload = String(sp.invoice_payload), charge = sp.telegram_payment_charge_id;
    // payment record (needed for refunds and for the company's books)
    try { await kv('LPUSH', 'payments', JSON.stringify({ uid, payload, amount: sp.total_amount, charge, t: Date.now() })); } catch (e) {}
    if (payload.startsWith('tide-') && process.env.INNER_CHAT_ID) {
      // single-use invite so the link cannot be shared; bot must be admin of the group
      const r = await tg('createChatInviteLink', { chat_id: process.env.INNER_CHAT_ID, member_limit: 1 });
      if (r.ok) await tg('sendMessage', { chat_id: m.chat.id, text: '이너 써클 입장 링크: ' + r.result.invite_link });
    }
    if (payload.startsWith('adship:')) {
      const [, n, minute] = payload.split(':'), stars = Number(n), adv = advertiser(uid);
      if (PACKS[stars] && adv) {
        const id = charge.replace(/[^A-Za-z0-9_-]/g, '').slice(-24), pool = loadPoints(stars);
        // idempotent: Telegram may resend the update
        if (await kv('SETNX', `ship:${id}:created`, '1')) {
          await kv('HSET', `ship:${id}`, 'seat', adv.seat, 'name', adv.name, 'chat', adv.chat, 'url', adv.url,
            'pool', pool, 'per', PER_USER(), 'at', Number(minute) * 60000, 'uid', uid, 'stars', stars);
          await kv('SET', `ship:${id}:left`, pool);
          await kv('ZADD', 'ships', Number(minute) * 60000, id);
          if (process.env.ANNOUNCE_CHAT_ID) {
            const when = new Date(Number(minute) * 60000).toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
            await tg('sendMessage', { chat_id: process.env.ANNOUNCE_CHAT_ID, text: `${adv.name}의 수송선이 ${pool.toLocaleString('en-US')} 포인트를 싣고 ${when}에 도착합니다. 그룹 입장 후 출석 체크를 하면 수송선이 도착합니다.\n${adv.url}` });
          }
        }
      } else {
        await tg('sendMessage', { chat_id: m.chat.id, text: '결제는 받았지만 광고주 등록이 확인되지 않았습니다. 운영팀에 문의해 주세요.' });
      }
    }
  }
  res.status(200).json({ ok: true });
};
