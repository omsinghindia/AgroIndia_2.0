const expert_message = require('../models/expert_message');
const { normalizeExpertEmail, canonicalExpertRoomId, normalizeExpertRoomId } = require('../utils/expertChat');

async function findRoomMessages(room) {
  const r = String(room || '').trim();
  const norm = normalizeExpertRoomId(r);
  const ids = norm === r ? [norm] : [r, norm];
  return expert_message.find({ roomid: { $in: ids } }).sort({ time: 1 });
}

/**
 * Persist a message and return full thread (same shape as socket handler).
 * @param {object} data — same fields as socket `send-message-in-expertroom`
 */
async function appendExpertRoomMessage(data) {
  let rid = String(data.roomid ?? '').trim();
  if (rid) {
    rid = normalizeExpertRoomId(rid);
  } else {
    rid = canonicalExpertRoomId(data.Farmer_number ?? data.Farmer, data.expert);
  }
  const expMail = normalizeExpertEmail(data.expert);

  await expert_message.create({
    content: data.content,
    roomid: rid,
    to: data.to,
    From: data.From,
    expert_email: expMail,
    Farmer_number: data.Farmer_number,
  });

  const messages = await findRoomMessages(rid);
  return { rid, messages };
}

module.exports = {
  findRoomMessages,
  appendExpertRoomMessage,
};
