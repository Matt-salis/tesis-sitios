import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Accent } from "../components/Accent";
import { asset } from "../lib/asset";
import { useCms } from "../state/store";

function AutoVideo({ src }) {
  const ref = useRef(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const play = () => video.play().catch(() => {});
    play();
    video.addEventListener("loadeddata", play);
    return () => video.removeEventListener("loadeddata", play);
  }, [src]);
  return <video ref={ref} className="nosotros-video" src={src} muted loop playsInline controls />;
}

function pieceSrc(piece) {
  if (piece.media) return piece.media;
  return asset(piece.defaultAsset || "isotipo.png");
}

export function Nosotros() {
  const cms = useCms();
  const pieces = cms.nosotros || [];

  useEffect(() => {
    document.title = "ZigZag — Nosotros";
  }, []);

  return (
    <div className="wrap nosotros">
      <header className="nosotros-head">
        <p className="kicker">Nosotros</p>
        <h1>
          Reel, manifiesto e <em>identidad</em>
        </h1>
        <p className="lede">Tres piezas del estudio: cómo se mueve, qué dice y cómo se ve.</p>
      </header>

      <div className="nosotros-grid">
        {pieces.map((piece) => {
          const src = pieceSrc(piece);
          const isVideo = (piece.mediaKind || piece.kind) === "video";
          return (
            <article key={piece.id} className="nosotros-card" id={piece.id}>
              <div className="nosotros-media">
                {isVideo ? <AutoVideo src={src} /> : <img src={src} alt="" />}
                <span className="sq-gold" aria-hidden="true" />
                <span className="sq-red" aria-hidden="true" />
              </div>
              <div className="nosotros-copy">
                <p className="kicker">{piece.kicker}</p>
                <h2>
                  <Accent text={piece.title} />
                </h2>
                <p>{piece.body}</p>
              </div>
            </article>
          );
        })}
      </div>

      <p className="nosotros-foot">
        <Link className="btn" to="/portfolio">
          Ver el portfolio
        </Link>
      </p>
    </div>
  );
}
