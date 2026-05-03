import React, { useCallback, useEffect, useRef, useState } from "react";
import { getApiBase } from "../../config/apiBase";
import "./IshaAssistant.css";

function formatReply(text) {
  if (!text) return "";
  return text.replace(/\*\*(.+?)\*\*/g, "$1");
}

const CHIP_PROMPTS = [
  { label: "Crop advice", prompt: "What should I consider when choosing crops for my farm?" },
  { label: "Government schemes", prompt: "How do I find and apply for agriculture schemes?" },
  { label: "Soil & yield", prompt: "How can I improve soil health and yield?" },
];

export default function IshaAssistant() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState([]);
  const [sending, setSending] = useState(false);
  const panelRef = useRef(null);
  const fabRef = useRef(null);
  const messagesEndRef = useRef(null);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  useEffect(() => {
    if (open && panelRef.current) {
      const el = panelRef.current.querySelector(".isha-input");
      if (el) el.focus();
    }
  }, [open]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open, sending]);

  const sendText = async (rawText) => {
    const text = rawText.trim();
    if (!text || sending) return;

    const threadForApi = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));
    const userPayload = { role: "user", content: text };
    const userId = `u-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setMessages((prev) => [...prev, { id: userId, role: "user", content: text }]);
    setSending(true);

    try {
      const chatUrl = `${getApiBase()}/isha/chat`;
      const res = await fetch(chatUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          messages: [...threadForApi, userPayload],
        }),
      });
      let data = {};
      try {
        data = await res.json();
      } catch {
        data = {};
      }
      if (!res.ok) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }
      const reply = data.reply != null ? String(data.reply) : "";
      if (!reply) {
        throw new Error("Empty reply from assistant");
      }
      const source = data.source === "openai" ? "openai" : "local";
      const aid = `a-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setMessages((prev) => [
        ...prev,
        { id: aid, role: "assistant", content: reply, source },
      ]);
    } catch (err) {
      const aid = `a-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const fallback =
        err.message && err.message.includes("Failed to fetch")
          ? "I could not reach the server. Start the API on port 8000 (e.g. `npm start` in the server folder) and try again."
          : `Something went wrong: ${err.message}. If the API is running, check the console for details.`;
      setMessages((prev) => [...prev, { id: aid, role: "assistant", content: fallback }]);
    } finally {
      setSending(false);
    }
  };

  const onSend = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    sendText(text);
  };

  return (
    <>
      <button
        ref={fabRef}
        type="button"
        className="isha-fab"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Open ISHA, your AI assistant"
      >
        <span className="isha-fab-inner" aria-hidden="true">
          <img src={`${process.env.PUBLIC_URL}/Logo.svg`} alt="" />
        </span>
      </button>

      {open && (
        <>
          <div className="isha-backdrop" onClick={close} aria-hidden="true" />
          <div
            ref={panelRef}
            className="isha-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="isha-title"
          >
            <div className="isha-panel-header">
              <div className="isha-panel-title-row">
                <div className="isha-panel-logo" aria-hidden="true">
                  <img src={`${process.env.PUBLIC_URL}/Logo.svg`} alt="" />
                </div>
                <div className="isha-panel-titles">
                  <h2 id="isha-title">ISHA</h2>
                  <p>AI assistant</p>
                </div>
              </div>
              <button type="button" className="isha-panel-close" onClick={close} aria-label="Close ISHA">
                ×
              </button>
            </div>

            <div className="isha-panel-body">
              {messages.length === 0 && (
                <>
                  <p className="isha-intro">
                    Hi — I&apos;m <strong>ISHA</strong>, your AgroIndia companion. Ask about crops, schemes,
                    weather, soil, or farm records. Answers use the app API (smart replies when{" "}
                    <code className="isha-code">OPENAI_API_KEY</code> is set on the server).
                  </p>
                  <div className="isha-chip-row">
                    {CHIP_PROMPTS.map(({ label, prompt }) => (
                      <button
                        key={label}
                        type="button"
                        className="isha-chip isha-chip-btn"
                        onClick={() => {
                          setDraft(prompt);
                          requestAnimationFrame(() => {
                            const input = panelRef.current?.querySelector(".isha-input");
                            input?.focus();
                          });
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </>
              )}

              <div className="isha-messages" aria-live="polite">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`isha-msg isha-msg-${m.role}`}
                  >
                    <span className="isha-msg-label">
                      {m.role === "user" ? "You" : "ISHA"}
                      {m.role === "assistant" && m.source ? (
                        <span className={`isha-source isha-source-${m.source}`}>
                          {m.source === "openai" ? " · OpenAI" : " · Offline tips"}
                        </span>
                      ) : null}
                    </span>
                    <p className="isha-msg-text">{formatReply(m.content)}</p>
                  </div>
                ))}
                {sending && (
                  <div className="isha-msg isha-msg-assistant isha-msg-pending">
                    <span className="isha-msg-label">ISHA</span>
                    <p className="isha-msg-text isha-typing">Thinking…</p>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>

            <form className="isha-panel-footer" onSubmit={onSend}>
              <div className="isha-input-row">
                <input
                  className="isha-input"
                  type="text"
                  placeholder="Message ISHA…"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  autoComplete="off"
                  disabled={sending}
                />
                <button className="isha-send" type="submit" disabled={!draft.trim() || sending}>
                  Send
                </button>
              </div>
            </form>
          </div>
        </>
      )}
    </>
  );
}
