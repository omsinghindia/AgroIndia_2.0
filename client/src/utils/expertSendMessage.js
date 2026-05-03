import { API_BASE } from "../config/apiBase";

/**
 * Send expert-room chat: Socket.IO when connected, otherwise POST so messages still persist.
 */
export async function sendExpertRoomMessage(socket, payload) {
  if (socket && socket.connected) {
    socket.emit("send-message-in-expertroom", payload);
    return {};
  }
  const r = await fetch(`${API_BASE}/expert/send_message`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!r.ok) {
    let msg = `Could not send (${r.status})`;
    try {
      const j = await r.json();
      if (j.error) msg = j.error;
    } catch {
      /* ignore */
    }
    throw new Error(msg);
  }
  return r.json();
}
