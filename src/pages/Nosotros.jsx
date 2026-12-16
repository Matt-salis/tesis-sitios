import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Accent } from "../components/Accent";
import { asset } from "../lib/asset";

const PIECES = [
  {
    id: "reel",
    kicker: "Reel",
    title: "El *movimiento* de la marca",
    body: "Un corte corto que junta tono, ritmo y piezas. Es la entrada rápida a ZigZag: desorden con método.",
    media: "zigzag/reel.mp4",
    kind: "video",
  },
  {
    id: "manifiesto",
    kicker: "Manifiesto",
    title: "De la *dispersión* nace nuestro *método*",
    body: "La pieza de manifiesto dice la marca en voz alta. Corre en loop detrás de la palabra en la portada y acá se ve completa.",
    media: "zigzag/manifiesto.mp4",
    kind: "video",
  },
  {
    id: "identidad",
    kicker: "Identidad de marca",
    title: "En nuestro *desorden* nos entendemos",
    body: "Rojo que ocupa espacio, ámbar como señal, Barlow para leer y Avallon para destacar. El sistema se reconoce aunque la pieza esté torcida.",
    media: "isotipo.png",
    kind: "image",
  },
];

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

export function Nosotros() {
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
        <p className="lede">
          Tres piezas que explican el estudio: cómo se mueve, qué dice y cómo se ve.
        </p>
      </header>

      <div className="nosotros-grid">
        {PIECES.map((piece) => (
          <article key={piece.id} className="nosotros-card" id={piece.id}>
            <div className="nosotros-media">
              {piece.kind === "video" ? (
                <AutoVideo src={asset(piece.media)} />
              ) : (
                <img src={asset(piece.media)} alt="" />
              )}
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
        ))}
      </div>

      <p className="nosotros-foot">
        <Link className="btn" to="/portfolio">
          Ver el portfolio
        </Link>
      </p>
    </div>
  );
}
