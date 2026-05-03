import { useCallback, useEffect, useRef, useState } from "react";

const ICE_SERVERS = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
};

/**
 * WebRTC voice/video for Expert Talk rooms. Signaling via socket.io (expert-webrtc-signal).
 * Requires HTTPS or localhost for getUserMedia in most browsers.
 */
export function useExpertWebRTC({ socket, roomid, fromRole, enabled }) {
  const [status, setStatus] = useState("idle");
  /** incoming offer waiting for Accept — callee only */
  const [incoming, setIncoming] = useState(null);
  const [lastError, setLastError] = useState("");
  const pcRef = useRef(null);
  const localStreamRef = useRef(null);
  const pendingRemoteIceRef = useRef([]);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);

  const emitSignal = useCallback(
    (payload) => {
      if (!socket || !roomid) return;
      socket.emit("expert-webrtc-signal", { roomid, fromRole, payload });
    },
    [socket, roomid, fromRole]
  );

  const cleanupMedia = useCallback(() => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
  }, []);

  const closePeer = useCallback(() => {
    pendingRemoteIceRef.current = [];
    if (pcRef.current) {
      try {
        pcRef.current.close();
      } catch {
        /* ignore */
      }
      pcRef.current = null;
    }
    cleanupMedia();
  }, [cleanupMedia]);

  const applyPendingIce = useCallback(() => {
    const pc = pcRef.current;
    if (!pc || !pc.remoteDescription) return;
    const q = pendingRemoteIceRef.current;
    pendingRemoteIceRef.current = [];
    q.forEach((c) => {
      pc.addIceCandidate(c).catch(() => {});
    });
  }, []);

  const endCall = useCallback(() => {
    emitSignal({ type: "hangup" });
    closePeer();
    setIncoming(null);
    setStatus("idle");
  }, [emitSignal, closePeer]);

  const rejectIncoming = useCallback(() => {
    emitSignal({ type: "hangup" });
    setIncoming(null);
    setStatus("idle");
  }, [emitSignal]);

  const startCall = useCallback(
    async (videoCall) => {
      if (!enabled || !socket || !roomid) return;
      setLastError("");
      closePeer();
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: videoCall ? { facingMode: "user" } : false,
        });
        localStreamRef.current = stream;
        if (localVideoRef.current) localVideoRef.current.srcObject = stream;

        const pc = new RTCPeerConnection(ICE_SERVERS);
        pcRef.current = pc;
        stream.getTracks().forEach((t) => pc.addTrack(t, stream));

        pc.onicecandidate = (e) => {
          if (e.candidate) {
            emitSignal({ type: "ice", candidate: e.candidate.toJSON() });
          }
        };
        pc.ontrack = (e) => {
          if (remoteVideoRef.current && e.streams[0]) {
            remoteVideoRef.current.srcObject = e.streams[0];
          }
        };

        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        emitSignal({ type: "offer", sdp: offer.sdp, video: !!videoCall });
        setStatus("outgoing");
      } catch (e) {
        setLastError(e.message || "Could not access camera/microphone");
        closePeer();
        setStatus("idle");
      }
    },
    [enabled, socket, roomid, emitSignal, closePeer]
  );

  const acceptIncoming = useCallback(async () => {
    if (!incoming || !socket || !roomid) return;
    setLastError("");
    const { sdp, video } = incoming;
    setIncoming(null);
    try {
      const pc = new RTCPeerConnection(ICE_SERVERS);
      pcRef.current = pc;

      pc.onicecandidate = (e) => {
        if (e.candidate) {
          emitSignal({ type: "ice", candidate: e.candidate.toJSON() });
        }
      };
      pc.ontrack = (e) => {
        if (remoteVideoRef.current && e.streams[0]) {
          remoteVideoRef.current.srcObject = e.streams[0];
        }
      };

      await pc.setRemoteDescription(new RTCSessionDescription({ type: "offer", sdp }));

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: video ? { facingMode: "user" } : false,
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;
      stream.getTracks().forEach((t) => pc.addTrack(t, stream));

      applyPendingIce();
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      emitSignal({ type: "answer", sdp: answer.sdp });
      setStatus("active");
    } catch (e) {
      setLastError(e.message || "Could not answer call");
      closePeer();
      setStatus("idle");
    }
  }, [incoming, socket, roomid, emitSignal, closePeer, applyPendingIce]);

  useEffect(() => {
    if (!enabled || !socket || !roomid) return;

    const onSignal = async (msg) => {
      if (!msg || msg.fromRole === fromRole) return;
      const { payload } = msg;
      if (!payload) return;

      if (payload.type === "offer") {
        setIncoming({ sdp: payload.sdp, video: !!payload.video });
        setStatus("ringing");
        return;
      }

      if (payload.type === "answer" && pcRef.current) {
        try {
          await pcRef.current.setRemoteDescription(
            new RTCSessionDescription({ type: "answer", sdp: payload.sdp })
          );
          applyPendingIce();
          setStatus("active");
        } catch {
          /* ignore */
        }
        return;
      }

      if (payload.type === "ice" && payload.candidate) {
        try {
          const cand = new RTCIceCandidate(payload.candidate);
          if (!pcRef.current) {
            pendingRemoteIceRef.current.push(cand);
            return;
          }
          if (!pcRef.current.remoteDescription) {
            pendingRemoteIceRef.current.push(cand);
            return;
          }
          await pcRef.current.addIceCandidate(cand);
        } catch {
          /* ignore */
        }
        return;
      }

      if (payload.type === "hangup") {
        closePeer();
        setIncoming(null);
        setStatus("idle");
      }
    };

    socket.on("expert-webrtc-signal", onSignal);
    return () => socket.off("expert-webrtc-signal", onSignal);
  }, [enabled, socket, roomid, fromRole, closePeer, applyPendingIce]);

  return {
    status,
    incoming,
    lastError,
    startCall,
    endCall,
    acceptIncoming,
    rejectIncoming,
    localVideoRef,
    remoteVideoRef,
    closePeer,
  };
}
