import React from "react";
import { parseExpertChatContent } from "../../../utils/expertChatMessage";

export function ExpertChatMessageBubble({
  msg,
  expertEmail,
  expertName,
  className = "",
}) {
  const f = String(msg.From || "").trim();
  const exTag = String(expertEmail || "").toLowerCase();
  const fromExpert =
    f.toLowerCase() === exTag ||
    (expertName && f === String(expertName).trim());
  const parsed = parseExpertChatContent(msg.content);

  return (
    <div
      className={
        "et-msg " + (fromExpert ? "et-msg--expert" : "et-msg--farmer") + " " + className
      }
    >
      <div className="et-msg-meta">{f || "—"}</div>
      {parsed.kind === "text" ? (
        <div className="et-msg-body">{parsed.text}</div>
      ) : null}
      {parsed.kind === "image" ? (
        <div className="et-msg-media">
          <img src={parsed.dataUrl} alt={parsed.name || ""} className="et-msg-img" />
          {parsed.name ? <span className="et-msg-caption">{parsed.name}</span> : null}
        </div>
      ) : null}
      {parsed.kind === "file" ? (
        <a
          className="et-msg-file"
          href={parsed.dataUrl}
          download={parsed.name || "download"}
          target="_blank"
          rel="noopener noreferrer"
        >
          📎 {parsed.name}
        </a>
      ) : null}
      {msg.time ? (
        <div className="et-msg-time">
          {new Date(msg.time).toLocaleString(undefined, {
            dateStyle: "short",
            timeStyle: "short",
          })}
        </div>
      ) : null}
    </div>
  );
}
