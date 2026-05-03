/** Shared expert chat helpers — keep room ids and emails consistent */
function normalizeExpertEmail(e) {
  return String(e || "").trim().toLowerCase();
}

/**
 * One chat thread id per farmer mobile + expert email.
 * Mobile digits only; email lowercased so "Om@X.com" and "om@x.com" match.
 */
function canonicalExpertRoomId(farmerMobile, expertEmail) {
  const digits = String(farmerMobile ?? "").replace(/\D/g, "");
  return digits + normalizeExpertEmail(expertEmail);
}

/**
 * Normalize an existing room id string (digits + email tail) so casing matches canonical.
 */
function normalizeExpertRoomId(rid) {
  const s = String(rid || "").trim();
  const m = s.match(/^(\d+)(.+)$/);
  if (!m) return s;
  return m[1] + normalizeExpertEmail(m[2]);
}

module.exports = {
  normalizeExpertEmail,
  canonicalExpertRoomId,
  normalizeExpertRoomId,
};
