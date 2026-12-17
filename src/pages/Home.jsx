import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Accent } from "../components/Accent";
import { MediaPlayer } from "../components/MediaPlayer";
import { WorkPreview } from "../components/WorkPreview";
import { asset } from "../lib/asset";
import { useCms } from "../state/store";

function usePin(ref) {
  const [progress, setProgress] = useState(0);
  const [mode, setMode] = useState("top");

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    let frame = 0;
    const paint = () => {
      const rect = node.getBoundingClientRect();
      const total = Math.max(1, node.offsetHeight - window.innerHeight);
      const passed = Math.min(total, Math.max(0, -rect.top));
      setProgress(passed / total);
      if (rect.top <= 1 && rect.bottom > window.innerHeight + 1) setMode("fixed");
      else if (rect.bottom <= window.innerHeight + 1) setMode("bottom");
      else setMode("top");
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ref]);

  return { progress, mode };
}

const FLOATS = [
  { x: -38, y: -28, size: 42, color: "var(--gold)", rot: -12 },
  { x: 34, y: -18, size: 28, color: "var(--red)", rot: 18 },
  { x: -22, y: 30, size: 34, color: "var(--red)", rot: 8 },
  { x: 40, y: 24, size: 22, color: "var(--gold)", rot: -22 },
  { x: 8, y: -36, size: 18, color: "var(--pink)", rot: 6 },
];

function pieceMedia(cms, id, fallback) {
  const piece = (cms.nosotros || []).find((item) => item.id === id);
  if (piece?.media) return piece.media;
  return asset(fallback);
}

export function Home() {
  const cms = useCms();
  const reelRef = useRef(null);
  const depthRef = useRef(null);
  const wordRef = useRef(null);
  const videoRef = useRef(null);
  const reelClipRef = useRef(null);
  const reel = usePin(reelRef);
  const depth = usePin(depthRef);
  const reelProgress = reel.progress;
  const depthProgress = depth.progress;
  const [shift, setShift] = useState(0);
  const [preview, setPreview] = useState(null);
  const [player, setPlayer] = useState(null);
  const posts = cms.posts.slice().sort((a, b) => b.date.localeCompare(a.date));
  const reduce =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const manifestoSrc = useMemo(
    () => cms.portadaVideo || pieceMedia(cms, "manifiesto", "zigzag/manifiesto.mp4"),
    [cms],
  );
  const reelSrc = useMemo(() => pieceMedia(cms, "reel", "zigzag/reel.mp4"), [cms]);

  const slidePhase = Math.min(1, reelProgress / 0.48);
  const zoomPhase = Math.max(0, Math.min(1, (reelProgress - 0.48) / 0.34));
  const bridgePhase = Math.max(0, (reelProgress - 0.82) / 0.18);
  const wordOpacity = 1 - Math.min(1, zoomPhase * 1.25);
  const wordScale = 1 + slidePhase * 0.18 + zoomPhase * 1.6;
  const wordTracking = -0.04 - zoomPhase * 0.03;
  const videoScale = 1 + zoomPhase * 1.55;
  const maskFade = Math.max(0, 1 - zoomPhase * 1.15);

  useEffect(() => {
    const word = wordRef.current;
    if (!word) return;
    if (reduce) {
      setShift(0);
      return;
    }
    const travel = word.offsetWidth + window.innerWidth * 1.05;
    setShift(window.innerWidth * 0.78 - slidePhase * travel);
  }, [slidePhase, reduce]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const play = () => video.play().catch(() => {});
    play();
    video.addEventListener("loadeddata", play);
    return () => video.removeEventListener("loadeddata", play);
  }, [manifestoSrc]);

  useEffect(() => {
    const video = reelClipRef.current;
    if (!video) return;
    const play = () => video.play().catch(() => {});
    play();
    video.addEventListener("loadeddata", play);
    return () => video.removeEventListener("loadeddata", play);
  }, [reelSrc]);

  useEffect(() => {
    if (!preview) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setPreview(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [preview]);

  const section = cms.sections.find((item) => item.id === preview?.sectionId);
  const depthCount = Math.max(posts.length, 1);
  const depthIndex = depthProgress * Math.max(depthCount - 1, 1);

  return (
    <>
      <section className="reel" ref={reelRef}>
        <div className={`reel-pin ${reel.mode}`}>
          <div className="reel-stage">
            <video
              ref={videoRef}
              className="reel-video"
              src={manifestoSrc}
              muted
              loop
              playsInline
              autoPlay
              style={{ transform: `scale(${reduce ? 1 : videoScale})` }}
            />
            <div className="reel-mask" style={{ opacity: reduce ? 1 : maskFade }} aria-hidden={zoomPhase > 0.9}>
              <h1
                ref={wordRef}
                className="reel-word"
                style={{
                  transform: `translate3d(${shift}px, 0, 0) scale(${reduce ? 1 : wordScale})`,
                  letterSpacing: `${wordTracking}em`,
                  opacity: reduce ? 1 : wordOpacity,
                }}
              >
                DISPERSIÓN
              </h1>
            </div>
            <p
              className="reel-tag"
              style={{ opacity: reduce ? 1 : Math.max(0, 1 - slidePhase * 1.4 - zoomPhase) }}
            >
              En nuestro <em>desorden</em> nos entendemos.
            </p>
            <div
              className="reel-bridge"
              style={{
                opacity: reduce ? 0 : bridgePhase,
                transform: `translateY(${(1 - bridgePhase) * 28}px)`,
              }}
            >
              <p className="reel-bridge-line">
                De la <em>dispersión</em> nace nuestro <em>método</em>
              </p>
              <button
                type="button"
                className="btn gold play-btn"
                onClick={() => setPlayer({ src: manifestoSrc, title: "Manifiesto", kind: "video" })}
              >
                ▶ Ver el manifiesto
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="home-reel wrap">
        <div className="home-reel-copy">
          <p className="kicker">Reel</p>
          <h2>
            El movimiento de la <em>marca</em>
          </h2>
          <p className="lede">
            El reel del estudio. Reproduclo acá, en grande, sin ir a otra sección.
          </p>
          <button
            type="button"
            className="btn play-btn"
            onClick={() => setPlayer({ src: reelSrc, title: "Reel", kind: "video" })}
          >
            ▶ Reproducir reel
          </button>
        </div>
        <button
          type="button"
          className="home-reel-stage"
          onClick={() => setPlayer({ src: reelSrc, title: "Reel", kind: "video" })}
          aria-label="Reproducir reel"
        >
          <video ref={reelClipRef} src={reelSrc} muted loop playsInline autoPlay />
          <span className="play-badge" aria-hidden="true">
            ▶
          </span>
        </button>
      </section>

      <section className="depth" ref={depthRef} style={{ height: `${Math.max(posts.length, 3) * 95}vh` }}>
        <div className={`depth-pin ${depth.mode}`}>
          <div className="depth-head" style={{ opacity: Math.max(0.25, 1 - depthProgress * 1.2) }}>
            <p className="kicker">Portfolio</p>
            <h2>
              Trabajos en <em>profundidad</em>
            </h2>
          </div>
          <div className="depth-scene">
            {FLOATS.map((item, index) => {
              const drift = (depthProgress * 180 + index * 40) % 220;
              return (
                <span
                  key={`float-${index}`}
                  className="depth-float"
                  style={{
                    left: `calc(50% + ${item.x}%)`,
                    top: `calc(50% + ${item.y}% - ${drift * 0.15}px)`,
                    width: item.size,
                    height: item.size,
                    background: item.color,
                    transform: `translate(-50%, -50%) rotate(${item.rot}deg) translateZ(${-120 - index * 40}px)`,
                    opacity: 0.55 + (index % 2) * 0.2,
                  }}
                  aria-hidden="true"
                />
              );
            })}
            {posts.map((post, index) => {
              const offset = index - depthIndex;
              const distance = Math.abs(offset);
              const ahead = offset < -0.15;
              const blur = Math.min(18, distance * 9);
              const scale = Math.max(0.28, 1.08 - distance * 0.38);
              const z = -offset * 520;
              const y = ahead ? offset * 40 : distance * 10;
              const owner = cms.sections.find((item) => item.id === post.sectionId);
              return (
                <button
                  key={post.id}
                  type="button"
                  className="depth-card"
                  style={{
                    transform: `translate3d(${offset * 70}px, ${y}px, ${z}px) scale(${scale})`,
                    opacity: ahead ? Math.max(0, 1 + offset * 1.4) : Math.max(0.08, 1 - distance * 0.42),
                    filter: `blur(${blur}px)`,
                    zIndex: 50 - Math.round(distance * 10),
                    pointerEvents: distance < 0.55 ? "auto" : "none",
                  }}
                  onClick={() => setPreview(post)}
                >
                  <img src={post.image || asset("isotipo.png")} alt="" />
                  <span className="depth-meta">
                    <small>{owner?.name || "Trabajo"}</small>
                    <strong>
                      <Accent text={post.title} />
                    </strong>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="depth-progress" aria-hidden="true">
            <svg viewBox="0 0 220 18" preserveAspectRatio="none">
              <path
                className="depth-progress-track"
                d="M2 9 L18 2 L34 16 L50 2 L66 16 L82 2 L98 16 L114 2 L130 16 L146 2 L162 16 L178 2 L194 16 L210 9"
              />
              <path
                className="depth-progress-fill"
                d="M2 9 L18 2 L34 16 L50 2 L66 16 L82 2 L98 16 L114 2 L130 16 L146 2 L162 16 L178 2 L194 16 L210 9"
                style={{ strokeDashoffset: `${(1 - depthProgress) * 280}` }}
              />
            </svg>
          </div>
          <Link className="btn" to="/portfolio">
            Ver el portfolio
          </Link>
        </div>
      </section>

      <WorkPreview post={preview} section={section} onClose={() => setPreview(null)} />
      <MediaPlayer
        src={player?.src}
        title={player?.title}
        kind={player?.kind}
        onClose={() => setPlayer(null)}
      />
    </>
  );
}
