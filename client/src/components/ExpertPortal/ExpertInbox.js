import React, { useCallback, useContext, useEffect, useMemo, useState, useRef } from "react";
import { API_BASE } from "../../config/apiBase";
import { AppContext } from "../AuthenticateFarmer/Farmer_account/appContext";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { FaPhone, FaVideo, FaPaperclip, FaSyncAlt } from "react-icons/fa";
import { useExpertWebRTC } from "../../hooks/useExpertWebRTC";
import { ExpertChatMessageBubble } from "../AuthenticateFarmer/Expert_Talk/ExpertChatMessageBubble";
import { buildImageMessage, buildFileMessage } from "../../utils/expertChatMessage";
import { sendExpertRoomMessage } from "../../utils/expertSendMessage";
import "../AuthenticateFarmer/Expert_Talk/Exper_Talk.css";
import "./ExpertInboxPortal.css";

function parseExpert() {
  const raw = localStorage.getItem("expertUser");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function farmerLabel(conv, expertEmail) {
  const from = String(conv?.last_from || "").trim();
  if (from && from.toLowerCase() !== String(expertEmail || "").toLowerCase()) {
    return from;
  }
  return `Farmer ${conv?.Farmer_number ?? "—"}`;
}

function previewLine(raw) {
  if (raw == null || raw === "") return "—";
  const s = String(raw);
  if (s[0] === "{") {
    try {
      const o = JSON.parse(s);
      if (o.kind === "image") return "📷 Photo";
      if (o.kind === "file") return `📎 ${o.name || "File"}`;
    } catch {
      /* fall through */
    }
  }
  return s.length > 72 ? `${s.slice(0, 72)}…` : s;
}

export default function ExpertInbox() {
  const { socket } = useContext(AppContext);
  const expert = useMemo(() => parseExpert(), []);
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [sendError, setSendError] = useState("");
  const [attachBusy, setAttachBusy] = useState(false);
  const fileInputRef = useRef(null);

  const roomid = selected?.roomid ? String(selected.roomid) : "";

  const {
    status: callStatus,
    incoming,
    lastError: callError,
    startCall,
    endCall,
    acceptIncoming,
    rejectIncoming,
    localVideoRef,
    remoteVideoRef,
    closePeer,
  } = useExpertWebRTC({
    socket,
    roomid,
    fromRole: "expert",
    enabled: !!(selected && roomid && socket),
  });

  const loadConversations = useCallback(() => {
    if (!expert?.Email) return;
    setLoading(true);
    fetch(`${API_BASE}/expert/conversations/${encodeURIComponent(expert.Email)}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setConversations(data);
        else setConversations([]);
      })
      .catch(() => setConversations([]))
      .finally(() => setLoading(false));
  }, [expert?.Email]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    const t = setInterval(() => loadConversations(), 12000);
    return () => clearInterval(t);
  }, [loadConversations]);

  useEffect(() => {
    if (!selected || !expert?.Email) return;

    const onRoomMessages = (data) => {
      setMessages(Array.isArray(data) ? data : []);
    };

    const rid = String(selected.roomid || "");
    if (socket) {
      socket.off("get-roommessages", onRoomMessages);
      socket.on("get-roommessages", onRoomMessages);
      socket.emit("join-in-expertroom", {
        roomid: rid,
        Farmer: selected.Farmer_number,
        expert_email: expert.Email,
      });
    }

    fetch(`${API_BASE}/expert/room_messages/${encodeURIComponent(rid)}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setMessages(data);
      })
      .catch(() => {});

    return () => {
      if (socket) {
        socket.off("get-roommessages", onRoomMessages);
      }
    };
  }, [selected, expert?.Email, socket]);

  const emitMessage = useCallback(
    async (content) => {
      if (!selected || !expert?.Email) return;
      const farmerNum = selected.Farmer_number;
      const rid = String(selected.roomid || "");
      if (!rid) {
        setSendError("Missing conversation id — refresh the list.");
        return;
      }
      const expertTag = String(expert.Name || expert.Email || "").trim().toLowerCase();
      const farmerName =
        messages.find((m) => {
          const f = String(m.From || "").trim();
          if (!f) return false;
          return f.toLowerCase() !== expertTag && f !== String(expert.Email);
        })?.From || "Farmer";

      const payload = {
        content,
        roomid: rid,
        to: farmerName,
        From: String(expert.Name || expert.Email).trim(),
        expert: expert.Email,
        Farmer_number: farmerNum,
      };
      try {
        const res = await sendExpertRoomMessage(socket, payload);
        if (res.messages) setMessages(res.messages);
      } catch (e) {
        setSendError(e.message || "Send failed");
      }
      loadConversations();
    },
    [selected, expert, socket, messages, loadConversations]
  );

  const sendReply = (e) => {
    e.preventDefault();
    setSendError("");
    const text = (draft || "").trim();
    if (!text) {
      setSendError("Enter a message.");
      return;
    }
    emitMessage(text);
    setDraft("");
  };

  const onPickFile = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setAttachBusy(true);
    setSendError("");
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const dataUrl = reader.result;
        const name = file.name || "attachment";
        if (file.type.startsWith("image/")) {
          emitMessage(buildImageMessage(dataUrl, name));
        } else {
          emitMessage(buildFileMessage(dataUrl, name, file.type));
        }
      } catch (err) {
        setSendError(err.message || "Could not send attachment");
      } finally {
        setAttachBusy(false);
      }
    };
    reader.onerror = () => {
      setAttachBusy(false);
      setSendError("Could not read file");
    };
    reader.readAsDataURL(file);
  };

  const callOverlayOpen =
    callStatus === "outgoing" ||
    callStatus === "active" ||
    callStatus === "ringing" ||
    incoming;

  if (!expert?.Email) {
    return (
      <p className="ex-inbox-muted" style={{ padding: "1rem" }}>
        Sign in as an expert to view messages.
      </p>
    );
  }

  return (
    <div className="ex-inbox-root ex-inbox-root--portal">
      <header className="ex-inbox-head">
        <div className="ex-inbox-toolbar">
          <div>
            <h1>Messages</h1>
            <p>
              Open a thread, reply in real time, attach files, or start a voice/video call with the
              farmer.
            </p>
          </div>
          <button
            type="button"
            className="ex-inbox-refresh"
            onClick={() => loadConversations()}
            disabled={loading}
            title="Refresh conversation list"
          >
            <FaSyncAlt style={loading ? { animation: "ep-spin 0.8s linear infinite" } : undefined} />
            Refresh
          </button>
        </div>
      </header>

      <div className="expert-inbox-grid ex-inbox-grid">
        <div className="ex-inbox-list">
          <div className="ex-inbox-list-title">Conversations</div>
          <div className="ex-inbox-list-scroll">
            {loading ? (
              <p className="ex-inbox-muted">Loading…</p>
            ) : conversations.length === 0 ? (
              <p className="ex-inbox-muted">
                No messages yet. Farmers will appear here after they contact you from Expert Talk.
              </p>
            ) : (
              conversations.map((c) => {
                const active = selected?.roomid === c.roomid;
                return (
                  <button
                    key={c.roomid}
                    type="button"
                    className={"ex-inbox-row" + (active ? " ex-inbox-row--active" : "")}
                    onClick={() => {
                      closePeer();
                      setSelected(c);
                      setMessages([]);
                    }}
                  >
                    <div className="ex-inbox-row-name">{farmerLabel(c, expert.Email)}</div>
                    <div className="ex-inbox-row-preview">{previewLine(c.last_content)}</div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="ex-inbox-chat">
          {!selected ? (
            <div className="ex-inbox-empty">Select a conversation to read and reply.</div>
          ) : (
            <>
              <div className="et-chat-head ex-inbox-chat-head">
                <div className="et-chat-head-profile">
                  <div className="ex-inbox-farmer-avatar" aria-hidden>
                    {String(farmerLabel(selected, expert.Email) || "F")
                      .trim()
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div>
                    <div className="et-chat-head-name">{farmerLabel(selected, expert.Email)}</div>
                    <div className="et-chat-head-field">Farmer · {String(selected.Farmer_number)}</div>
                  </div>
                </div>
                <div className="et-chat-head-actions">
                  <button
                    type="button"
                    className="et-call-btn et-call-btn--audio"
                    title="Voice call"
                    onClick={() => startCall(false)}
                  >
                    <FaPhone />
                  </button>
                  <button
                    type="button"
                    className="et-call-btn et-call-btn--video"
                    title="Video call"
                    onClick={() => startCall(true)}
                  >
                    <FaVideo />
                  </button>
                </div>
              </div>

              <div className="et-chat-messages ex-inbox-messages">
                {messages.map((m, idx) => (
                  <ExpertChatMessageBubble
                    key={idx}
                    msg={m}
                    expertEmail={expert.Email}
                    expertName={expert.Name}
                  />
                ))}
              </div>

              <form className="et-composer" onSubmit={sendReply}>
                <input
                  ref={fileInputRef}
                  type="file"
                  className="et-file-input"
                  accept="image/*,.pdf,.doc,.docx,.txt"
                  onChange={onPickFile}
                />
                <button
                  type="button"
                  className="et-attach-btn"
                  title="Attach"
                  onClick={() => fileInputRef.current && fileInputRef.current.click()}
                  disabled={attachBusy}
                >
                  <FaPaperclip />
                </button>
                <Form.Control
                  as="textarea"
                  rows={2}
                  placeholder="Type your reply…"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  className="ex-inbox-textarea"
                />
                <Button type="submit" variant="success" className="et-send-btn" disabled={attachBusy}>
                  Send
                </Button>
              </form>
              {sendError ? <div className="et-err">{sendError}</div> : null}
              {callError ? <div className="et-err">{callError}</div> : null}
            </>
          )}
        </div>
      </div>

      {callOverlayOpen ? (
        <div className="et-call-overlay" role="dialog" aria-modal="true" aria-label="Call">
          {callStatus === "ringing" && incoming ? (
            <div className="et-call-incoming">
              <p className="et-call-incoming-title">Incoming call</p>
              <p className="et-call-incoming-sub">
                {incoming.video ? "Video" : "Voice"} from {farmerLabel(selected, expert.Email)}
              </p>
              <div className="et-call-incoming-actions">
                <Button variant="success" size="lg" onClick={acceptIncoming}>
                  Accept
                </Button>
                <Button variant="outline-secondary" size="lg" onClick={rejectIncoming}>
                  Decline
                </Button>
              </div>
            </div>
          ) : null}

          {(callStatus === "outgoing" || callStatus === "active") && (
            <>
              <div className="et-call-videos">
                <video ref={remoteVideoRef} className="et-call-remote" autoPlay playsInline />
                <video ref={localVideoRef} className="et-call-local" autoPlay playsInline muted />
              </div>
              <div className="et-call-bar">
                {callStatus === "outgoing" ? <span>Calling…</span> : <span>Connected</span>}
                <Button variant="danger" onClick={endCall}>
                  End call
                </Button>
              </div>
            </>
          )}
        </div>
      ) : null}

      <style>{`
        @media (max-width: 900px) {
          .ex-inbox-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
