import { API_BASE } from "../../../config/apiBase";
import React, { useEffect, useState, useContext, useCallback, useRef, useMemo } from "react";
import { Button } from "react-bootstrap";
import {
  FaPhone,
  FaVideo,
  FaPaperclip,
  FaTimes,
  FaLeaf,
  FaComments,
} from "react-icons/fa";
import "./Exper_Talk.css";
import { AppContext } from "../Farmer_account/appContext";
import { canonicalExpertRoomId } from "../../../utils/expertChatRoom";
import { sendExpertRoomMessage } from "../../../utils/expertSendMessage";
import { buildImageMessage, buildFileMessage } from "../../../utils/expertChatMessage";
import { useExpertWebRTC } from "../../../hooks/useExpertWebRTC";
import { ExpertChatMessageBubble } from "./ExpertChatMessageBubble";

function expertAvatarUrl(ex) {
  const url = (ex.AvatarUrl && String(ex.AvatarUrl).trim()) || "";
  if (url) return url;
  const name = encodeURIComponent(ex.Name || "Expert");
  return `https://ui-avatars.com/api/?name=${name}&size=128&background=228944&color=fff`;
}

function expertField(ex) {
  const f = (ex.Field && String(ex.Field).trim()) || "";
  return f || "Agriculture advisory";
}

export default function ExpertTalk() {
  const [Expertlist, setExpertlist] = useState([]);
  const [chatbox, setchatbox] = useState(false);
  const [ExpertEmail, setExpertEmail] = useState("");
  const [activeExpert, setActiveExpert] = useState(null);
  const { socket } = useContext(AppContext);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [sendErr, setSendErr] = useState("");
  const [attachBusy, setAttachBusy] = useState(false);
  const auth = localStorage.getItem("user");
  const roomHandlerRef = useRef(null);
  const fileInputRef = useRef(null);

  const roomid = useMemo(() => {
    if (!auth || !ExpertEmail) return "";
    try {
      const u = JSON.parse(auth);
      return canonicalExpertRoomId(u.Mobilenum, ExpertEmail);
    } catch {
      return "";
    }
  }, [auth, ExpertEmail]);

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
    fromRole: "farmer",
    enabled: !!(chatbox && roomid && socket),
  });

  useEffect(() => {
    fetch(`${API_BASE}/expert/list_of_experts`, { method: "GET", crossDomain: true })
      .then((response) => response.json())
      .then((data) => {
        if (Array.isArray(data)) setExpertlist(data);
      })
      .catch(() => setExpertlist([]));
  }, []);

  const handelemit = useCallback((Expertlistnew) => {
    if (!auth) return;
    setchatbox(true);
    setActiveExpert(Expertlistnew);
    setExpertEmail(Expertlistnew.Email);
    setMessages([]);
    setSendErr("");
  }, [auth]);

  const closeChat = useCallback(() => {
    closePeer();
    setchatbox(false);
    setExpertEmail("");
    setActiveExpert(null);
    setMessages([]);
    setMessage("");
  }, [closePeer]);

  useEffect(() => {
    if (!chatbox || !ExpertEmail || !auth) return;
    const u = JSON.parse(auth);
    const mob = u.Mobilenum;
    const rid = canonicalExpertRoomId(mob, ExpertEmail);

    if (roomHandlerRef.current && socket) {
      socket.off("get-roommessages", roomHandlerRef.current);
    }
    const handler = (data) => {
      setMessages(Array.isArray(data) ? data : []);
    };
    roomHandlerRef.current = handler;
    if (socket) {
      socket.on("get-roommessages", handler);
      socket.emit("join-in-expertroom", {
        roomid: rid,
        Farmer: mob,
        expert_email: ExpertEmail,
      });
    }

    fetch(`${API_BASE}/expert/room_messages/${encodeURIComponent(rid)}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setMessages(data);
      })
      .catch(() => {});

    return () => {
      if (roomHandlerRef.current && socket) {
        socket.off("get-roommessages", roomHandlerRef.current);
        roomHandlerRef.current = null;
      }
    };
  }, [chatbox, ExpertEmail, auth, socket]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSendErr("");
    if (!auth || !ExpertEmail) return;
    const u = JSON.parse(auth);
    const rid = canonicalExpertRoomId(u.Mobilenum, ExpertEmail);
    const text = (message || "").trim();
    if (!text) return;
    const payload = {
      content: text,
      roomid: rid,
      to: activeExpert?.Name || "Expert",
      From: u.Name,
      Farmer_number: u.Mobilenum,
      expert: ExpertEmail,
    };
    setMessage("");
    try {
      const res = await sendExpertRoomMessage(socket, payload);
      if (res.messages) setMessages(res.messages);
    } catch (err) {
      setSendErr(err.message || "Could not send message");
    }
  }

  const sendRichContent = useCallback(
    async (content) => {
      if (!auth || !ExpertEmail) return;
      const u = JSON.parse(auth);
      const rid = canonicalExpertRoomId(u.Mobilenum, ExpertEmail);
      const payload = {
        content,
        roomid: rid,
        to: activeExpert?.Name || "Expert",
        From: u.Name,
        Farmer_number: u.Mobilenum,
        expert: ExpertEmail,
      };
      try {
        const res = await sendExpertRoomMessage(socket, payload);
        if (res.messages) setMessages(res.messages);
      } catch (err) {
        setSendErr(err.message || "Could not send attachment");
      }
    },
    [auth, ExpertEmail, socket, activeExpert]
  );

  const onPickFile = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setAttachBusy(true);
    setSendErr("");
    try {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const dataUrl = reader.result;
          const name = file.name || "attachment";
          if (file.type.startsWith("image/")) {
            sendRichContent(buildImageMessage(dataUrl, name));
          } else {
            sendRichContent(buildFileMessage(dataUrl, name, file.type));
          }
        } catch (err) {
          setSendErr(err.message || "Could not send attachment");
        } finally {
          setAttachBusy(false);
        }
      };
      reader.onerror = () => {
        setAttachBusy(false);
        setSendErr("Could not read file");
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setAttachBusy(false);
      setSendErr(err.message || "Attachment failed");
    }
  };

  const callOverlayOpen =
    callStatus === "outgoing" ||
    callStatus === "active" ||
    callStatus === "ringing" ||
    incoming;

  return (
    <div className="et-page">
      <header className="et-hero">
        <div className="et-hero-icon" aria-hidden>
          <FaComments />
        </div>
        <div>
          <h1 className="et-title">Expert Talk</h1>
          <p className="et-sub">
            Choose an advisor, chat in real time, share photos or files, and start voice or video
            calls when you need a face-to-face conversation.
          </p>
        </div>
      </header>

      <div className={"et-layout" + (chatbox ? " et-layout--split" : "")}>
        <section className="et-experts" aria-label="Expert advisors">
          <h2 className="et-section-title">
            <FaLeaf /> Advisors
          </h2>
          <div className="et-expert-grid">
            {Expertlist.map((ex) => (
              <button
                key={ex.Email || ex._id}
                type="button"
                className={
                  "et-expert-card" +
                  (chatbox && ExpertEmail === ex.Email ? " et-expert-card--active" : "")
                }
                onClick={() => handelemit(ex)}
              >
                <div className="et-expert-avatar-wrap">
                  <img
                    src={expertAvatarUrl(ex)}
                    alt=""
                    className="et-expert-avatar"
                  />
                </div>
                <div className="et-expert-info">
                  <span className="et-expert-name">{ex.Name}</span>
                  <span className="et-expert-field">{expertField(ex)}</span>
                  <span className="et-expert-email">{ex.Email}</span>
                </div>
                <span className="et-expert-cta">Message</span>
              </button>
            ))}
          </div>
          {Expertlist.length === 0 ? (
            <p className="et-empty">No experts are listed yet. Check back soon.</p>
          ) : null}
        </section>

        {chatbox && activeExpert ? (
          <section className="et-chat" aria-label="Chat with expert">
            <div className="et-chat-head">
              <div className="et-chat-head-profile">
                <img
                  src={expertAvatarUrl(activeExpert)}
                  alt=""
                  className="et-chat-head-avatar"
                />
                <div>
                  <div className="et-chat-head-name">{activeExpert.Name}</div>
                  <div className="et-chat-head-field">{expertField(activeExpert)}</div>
                </div>
              </div>
              <div className="et-chat-head-actions">
                <button
                  type="button"
                  className="et-call-btn et-call-btn--audio"
                  title="Voice call"
                  onClick={() => startCall(false)}
                  disabled={!roomid}
                >
                  <FaPhone />
                </button>
                <button
                  type="button"
                  className="et-call-btn et-call-btn--video"
                  title="Video call"
                  onClick={() => startCall(true)}
                  disabled={!roomid}
                >
                  <FaVideo />
                </button>
                <button type="button" className="et-chat-close" onClick={closeChat} title="Close">
                  <FaTimes />
                </button>
              </div>
            </div>

            <div className="et-chat-messages">
              {messages.map((m, idx) => (
                <ExpertChatMessageBubble
                  key={idx}
                  msg={m}
                  expertEmail={ExpertEmail}
                  expertName={activeExpert.Name}
                />
              ))}
            </div>

            <form className="et-composer" onSubmit={handleSubmit}>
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
                title="Attach photo or file"
                onClick={() => fileInputRef.current && fileInputRef.current.click()}
                disabled={attachBusy}
              >
                <FaPaperclip />
              </button>
              <input
                type="text"
                className="et-input"
                placeholder="Type a message…"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                autoComplete="off"
              />
              <Button type="submit" variant="success" className="et-send-btn" disabled={attachBusy}>
                Send
              </Button>
            </form>
            {sendErr ? <div className="et-err">{sendErr}</div> : null}
            {callError ? <div className="et-err">{callError}</div> : null}
          </section>
        ) : null}
      </div>

      {callOverlayOpen ? (
        <div className="et-call-overlay" role="dialog" aria-modal="true" aria-label="Call">
          {callStatus === "ringing" && incoming ? (
            <div className="et-call-incoming">
              <p className="et-call-incoming-title">Incoming call</p>
              <p className="et-call-incoming-sub">
                {incoming.video ? "Video" : "Voice"} from {activeExpert?.Name || "expert"}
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
            <div className="et-call-videos">
              <video ref={remoteVideoRef} className="et-call-remote" autoPlay playsInline muted={false} />
              <video ref={localVideoRef} className="et-call-local" autoPlay playsInline muted />
            </div>
          )}

          {(callStatus === "outgoing" || callStatus === "active") && (
            <div className="et-call-bar">
              {callStatus === "outgoing" ? <span>Calling…</span> : <span>Connected</span>}
              <Button variant="danger" onClick={endCall}>
                End call
              </Button>
            </div>
          )}
        </div>
      ) : null}

      <p className="et-footnote">
        Voice and video use your browser (WebRTC). Both sides should allow camera/microphone. Some
        networks may need a TURN server for reliable video.
      </p>
    </div>
  );
}
