import React, { useRef, useEffect, useState, useCallback } from "react";
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";
import Alert from "react-bootstrap/Alert";

function downscaleDataUrl(dataUrl, maxEdge = 720) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width <= maxEdge && height <= maxEdge) {
        resolve(dataUrl);
        return;
      }
      const scale = maxEdge / Math.max(width, height);
      width = Math.round(width * scale);
      height = Math.round(height * scale);
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL("image/jpeg", 0.88));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export default function ProfilePhotoModal({
  show,
  onHide,
  farmerId,
  onSaved,
}) {
  const videoRef = useRef(null);
  const fileInputRef = useRef(null);
  const [mode, setMode] = useState("choose");
  const [stream, setStream] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [error, setError] = useState("");
  const [facing, setFacing] = useState("user");

  const stopStream = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, [stream]);

  useEffect(() => {
    if (!show) {
      stopStream();
      setMode("choose");
      setPreviewUrl(null);
      setError("");
    }
  }, [show, stopStream]);

  useEffect(() => {
    if (mode === "camera" && videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [mode, stream]);

  const startCamera = async () => {
    setError("");
    stopStream();
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError(
          "Camera is not supported in this browser. Please use Upload instead."
        );
        return;
      }
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing },
        audio: false,
      });
      setStream(s);
      setMode("camera");
    } catch {
      setError(
        "Could not access the camera (permission denied or no camera). Try Upload photo instead."
      );
    }
  };

  const flipCamera = async () => {
    const next = facing === "user" ? "environment" : "user";
    setError("");
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
    }
    setStream(null);
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setFacing(next);
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: next },
        audio: false,
      });
      setStream(s);
      if (videoRef.current) {
        videoRef.current.srcObject = s;
      }
    } catch {
      setError("Could not switch camera.");
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video?.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0);
    stopStream();
    setPreviewUrl(canvas.toDataURL("image/jpeg", 0.88));
    setMode("preview");
  };

  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (!f || !f.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(reader.result);
      setMode("preview");
    };
    reader.readAsDataURL(f);
    e.target.value = "";
  };

  const save = async () => {
    if (!previewUrl || !farmerId) return;
    const scaled = await downscaleDataUrl(previewUrl, 720);
    localStorage.setItem(`growfarm_farmer_avatar_${farmerId}`, scaled);
    onSaved(scaled);
    onHide();
  };

  const handleClose = () => {
    stopStream();
    onHide();
  };

  return (
    <Modal show={show} onHide={handleClose} centered size="lg" backdrop="static">
      <Modal.Header closeButton className="fa-photo-modal-head">
        <Modal.Title>Update profile photo</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {error ? <Alert variant="warning">{error}</Alert> : null}

        {mode === "choose" ? (
          <div className="fa-photo-choose">
            <p className="text-muted small mb-3">
              Use your camera or pick an image from your device. The photo is
              stored on this device with your account.
            </p>
            <div className="d-grid gap-2">
              <Button variant="success" size="lg" onClick={startCamera}>
                Take photo (camera)
              </Button>
              <Button
                variant="outline-primary"
                size="lg"
                onClick={() => fileInputRef.current?.click()}
              >
                Upload picture
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="d-none"
                onChange={onFile}
              />
            </div>
          </div>
        ) : null}

        {mode === "camera" ? (
          <div className="fa-photo-camera">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="fa-photo-video"
            />
            <div className="fa-photo-actions mt-3 d-flex flex-wrap gap-2">
              <Button variant="success" onClick={capturePhoto}>
                Capture
              </Button>
              <Button variant="outline-secondary" onClick={flipCamera}>
                Flip camera
              </Button>
              <Button
                variant="outline-secondary"
                onClick={() => {
                  stopStream();
                  setMode("choose");
                }}
              >
                Back
              </Button>
            </div>
          </div>
        ) : null}

        {mode === "preview" && previewUrl ? (
          <div className="fa-photo-preview">
            <img src={previewUrl} alt="Preview" className="fa-photo-preview-img" />
            <div className="fa-photo-actions mt-3 d-flex flex-wrap gap-2">
              <Button variant="success" onClick={save}>
                Save as profile photo
              </Button>
              <Button
                variant="outline-secondary"
                onClick={() => {
                  setPreviewUrl(null);
                  setMode("choose");
                }}
              >
                Choose again
              </Button>
            </div>
          </div>
        ) : null}
      </Modal.Body>
    </Modal>
  );
}
