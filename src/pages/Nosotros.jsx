import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Accent } from "../components/Accent";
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

  return (
    <section className="nosotros-stage">
      <div className="wrap nosotros-stage-inner">
        <header className="nosotros-head light">
          <p className="kicker">Nosotros</p>
          <h1>
            Tres piezas. Un mismo <em>desorden</em>.
          </h1>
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
                    onClick={() => setActive(piece.id)}
                  >
                    <span>
                      <Accent text={piece.kicker || piece.title} />
                    </span>
                    <svg className="nosotros-arrow" viewBox="0 0 48 24" aria-hidden="true">
                      <path d="M2 18 L12 6 L22 18 L32 6 L42 12" />
                      <path d="M36 8 L44 12 L36 16" />
                    </svg>
                  </button>
                </li>
              );
            })}
          </ul>

          <aside className="nosotros-preview" aria-live="polite">
            {current && (
              <>
                {isVideo ? (
                  <video key={currentSrc} src={currentSrc} muted loop playsInline autoPlay />
                ) : (
                  <img src={currentSrc} alt="" />
                )}
                <div className="nosotros-preview-copy">
                  <p className="kicker">{current.kicker}</p>
                  <h2>
                    <Accent text={current.title} />
                  </h2>
                  <p>{current.body}</p>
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
    </section>
  );
}
