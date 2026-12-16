import { useState } from "react";
import { mediaUrl } from "../lib/cmsApi";

export function Carousel({ slides }) {
  const [index, setIndex] = useState(0);
  if (!slides?.length) return null;
  const total = slides.length;
  const go = (next) => setIndex((current) => (current + next + total) % total);

  return (
    <div className="carousel" role="region" aria-label="Carrusel">
      <div className="carousel-track" style={{ transform: `translateX(-${index * 100}%)` }}>
        {slides.map((slide) => (
          <img key={slide.id} src={slide.url || mediaUrl(slide.id)} alt={slide.name || ""} />
        ))}
      </div>
      {total > 1 && (
        <>
          <div className="carousel-nav">
            <button type="button" aria-label="Anterior" onClick={() => go(-1)}>
              ←
            </button>
            <button type="button" aria-label="Siguiente" onClick={() => go(1)}>
              →
            </button>
          </div>
          <div className="carousel-dots">
            {slides.map((slide, dot) => (
              <button
                key={slide.id}
                type="button"
                className={dot === index ? "on" : ""}
                aria-label={`Imagen ${dot + 1}`}
                onClick={() => setIndex(dot)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
