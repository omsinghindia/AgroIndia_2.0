/** Match server/utils/expertChat.js — same room id rules */
export function normalizeExpertEmail(e) {
  return String(e || "").trim().toLowerCase();
}

export function canonicalExpertRoomId(farmerMobile, expertEmail) {
  const digits = String(farmerMobile ?? "").replace(/\D/g, "");
  return digits + normalizeExpertEmail(expertEmail);
}

export function normalizeExpertRoomId(rid) {
  const s = String(rid || "").trim();
  const m = s.match(/^(\d+)(.+)$/);
  if (!m) return s;
  return m[1] + normalizeExpertEmail(m[2]);
}
