/** Rich chat payloads stored as JSON in expert_message.content */

const MAX_IMAGE_CHARS = 900_000; // ~675KB base64 — stay under Mongo 16MB doc limit

export function encodeExpertChatPayload(payload) {
  return JSON.stringify({ v: 1, ...payload });
}

export function parseExpertChatContent(raw) {
  const s = String(raw ?? "");
  if (!s.trim()) return { kind: "text", text: "" };
  if (s[0] !== "{") return { kind: "text", text: s };
  try {
    const o = JSON.parse(s);
    if (o && o.v === 1 && o.kind === "image" && o.dataUrl) {
      return { kind: "image", dataUrl: o.dataUrl, name: o.name || "Image" };
    }
    if (o && o.v === 1 && o.kind === "file" && o.dataUrl) {
      return { kind: "file", dataUrl: o.dataUrl, name: o.name || "File", mime: o.mime || "" };
    }
  } catch {
    /* fall through */
  }
  return { kind: "text", text: s };
}

export function buildImageMessage(dataUrl, name) {
  if (dataUrl.length > MAX_IMAGE_CHARS) {
    throw new Error("Image is too large. Try a smaller photo (under ~600KB).");
  }
  return encodeExpertChatPayload({ kind: "image", dataUrl, name: name || "Photo" });
}

export function buildFileMessage(dataUrl, name, mime) {
  if (dataUrl.length > MAX_IMAGE_CHARS) {
    throw new Error("File is too large to send.");
  }
  return encodeExpertChatPayload({ kind: "file", dataUrl, name: name || "Attachment", mime: mime || "" });
}
