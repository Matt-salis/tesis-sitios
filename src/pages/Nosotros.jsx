import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Accent } from "../components/Accent";
import { BrandBoard } from "../components/BrandBoard";
import { MediaPlayer } from "../components/MediaPlayer";
import { asset } from "../lib/asset";
import { useCms } from "../state/store";

function pieceSrc(piece) {
  if (piece.media) return piece.media;
  return asset(piece.defaultAsset || "isotipo.png");
}

export function Nosotros() {
  const cms = useCms();
  const pieces = cms.nosotros || [];
  const [active, setActive] = useState(pieces[0]?.id || "reel");
  const [player, setPlayer] = useState(null);

  useEffect(() => {
    document.title = "ZigZag — Nosotros";
  }, []);

  useEffect(() => {
    if (!pieces.some((piece) => piece.id === active) && pieces[0]) {
      setActive(pieces[0].id);
    }
  }, [pieces, active]);

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (hash && pieces.some((piece) => piece.id === hash)) setActive(hash);
  }, [pieces]);

  const current = useMemo(
    () => pieces.find((piece) => piece.id === active) || pieces[0],
    [pieces, active],
  );
  const currentSrc = current ? pieceSrc(current) : "";
  const isVideo = (current?.mediaKind || current?.kind) === "video";
  const isIdentidad = current?.id === "identidad";

  function openCurrent() {
    if (!current) return;
    if (isIdentidad && !current.media) {
      setPlayer({ src: "", title: current.kicker, kind: "board" });
      return;
    }
    setPlayer({
      src: currentSrc,
      title: current.kicker || current.title,
      kind: isVideo ? "video" : "image",
    });
  }

  return (
    <section className="nosotros-stage">
      <div className="wrap nosotros-stage-inner">
        <header className="nosotros-head light">
          <p className="kicker">Nosotros</p>
          <h1>
            Tres piezas. Un mismo <em>desorden</em>.
          </h1>
          <p className="lede light-lede">Pasá por cada una y dale play para verla en grande.</p>
        </header>

        <div className="nosotros-layout">
          <ul className="nosotros-list">
            {pieces.map((piece) => {
              const on = piece.id === active;
              return (
                <li key={piece.id}>
                  <button
                    type="button"
                    className={on ? "on" : ""}
                    onMouseEnter={() => setActive(piece.id)}
                    onFocus={() => setActive(piece.id)}
                    onClick={() => {
                      setActive(piece.id);
                      const src = pieceSrc(piece);
                      const video = (piece.mediaKind || piece.kind) === "video";
                      if (piece.id === "identidad" && !piece.media) {
                        setPlayer({ src: "", title: piece.kicker, kind: "board" });
                        return;
                      }
                      setPlayer({
                        src,
                        title: piece.kicker || piece.title,
                        kind: video ? "video" : "image",
                      });
                    }}
                  >
                    <span>
                      <Accent text={piece.kicker || piece.title} />
                    </span>
                    <span className="nosotros-play" aria-hidden="true">
                      ▶
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <aside className="nosotros-preview" aria-live="polite">
            {current && (
              <>
                <button type="button" className="nosotros-preview-hit" onClick={openCurrent}>
                  {isIdentidad && !current.media ? (
                    <BrandBoard />
                  ) : isVideo ? (
                    <video key={currentSrc} src={currentSrc} muted loop playsInline autoPlay />
                  ) : (
                    <img src={currentSrc} alt="" />
                  )}
                  <span className="play-badge">▶</span>
                </button>
                <div className="nosotros-preview-copy">
                  <p className="kicker">{current.kicker}</p>
                  <h2>
                    <Accent text={current.title} />
                  </h2>
                  <p>{current.body}</p>
                  <button type="button" className="btn gold play-btn" onClick={openCurrent}>
                    ▶ Ver en grande
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>

        <p className="nosotros-foot light">
          <Link className="btn gold" to="/portfolio">
            Ver el portfolio
          </Link>
        </p>
      </div>

      {player?.kind === "board" ? (
        <div className="media-player-back" onClick={() => setPlayer(null)}>
          <div
            className="media-player media-player-board"
            role="dialog"
            aria-modal="true"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="media-player-bar">
              <p>Identidad de marca</p>
              <button type="button" className="textish" onClick={() => setPlayer(null)}>
                Cerrar
              </button>
            </div>
            <BrandBoard />
          </div>
        </div>
      ) : (
        <MediaPlayer
          src={player?.src}
          title={player?.title}
          kind={player?.kind}
          onClose={() => setPlayer(null)}
        />
      )}
    </section>
  );
}
