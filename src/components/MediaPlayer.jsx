import { useEffect, useRef } from "react";

export function MediaPlayer({ src, title, kind = "video", onClose }) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (!src) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (kind === "video" && videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [src, kind, onClose]);

  if (!src) return null;

  return (
    <div className="media-player-back" onClick={onClose}>
      <div
        className="media-player"
        role="dialog"
        aria-modal="true"
        aria-label={title || "Reproductor"}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="media-player-bar">
          <p>{title || "Reproducción"}</p>
          <button type="button" className="textish" onClick={onClose}>
            Cerrar
          </button>
        </div>
        {kind === "video" ? (
          <video ref={videoRef} src={src} controls autoPlay playsInline />
        ) : (
          <img src={src} alt={title || ""} />
        )}
      </div>
    </div>
  );
}
