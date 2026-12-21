// Bot webhook: answers pre_checkout_query and records successful_payment. Add your own database call where marked.
module.exports = async (req, res) => {
  const token = process.env.BOT_TOKEN, u = req.body || {};
  const call = (m, b) => fetch(`https://api.telegram.org/bot${token}/${m}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
  if (u.pre_checkout_query) await call('answerPreCheckoutQuery', { pre_checkout_query_id: u.pre_checkout_query.id, ok: true });
  const sp = u.message && u.message.successful_payment;
  if (sp) {
    /* TODO: save sp.invoice_payload, sp.total_amount, sp.telegram_payment_charge_id, user id (needed for refunds) */
    if (String(sp.invoice_payload).startsWith('tide-') && process.env.INNER_CHAT_ID) {
      // single-use invite so the link cannot be shared; bot must be admin of the group
      const r = await (await call('createChatInviteLink', { chat_id: process.env.INNER_CHAT_ID, member_limit: 1 })).json();
      if (r.ok) await call('sendMessage', { chat_id: u.message.chat.id, text: '이너 써클 입장 링크: ' + r.result.invite_link });
    }
  }
  res.status(200).json({ ok: true });
};
