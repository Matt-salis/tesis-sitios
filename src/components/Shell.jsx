import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { asset } from "../lib/asset";
import { ZigzagTrail } from "./ZigzagTrail";

export function Shell() {
  const { pathname } = useLocation();
  const isPanel = pathname.startsWith("/panel");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (pathname.startsWith("/nota/") || pathname.startsWith("/proyecto/")) return;
    if (isPanel) document.title = "ZigZag — Panel";
    else if (pathname.startsWith("/portfolio")) document.title = "ZigZag — Portfolio";
    else if (pathname.startsWith("/nosotros")) document.title = "ZigZag — Nosotros";
    else document.title = "ZigZag — Estudio";
  }, [pathname, isPanel]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <div className={`site ${isPanel ? "site-panel" : "site-estudio"}`}>
      <ZigzagTrail />
      <header className="top">
        <div className="wrap top-bar top-bar-center">
          <button
            type="button"
            className={`menu-toggle ${menuOpen ? "on" : ""}`}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <i className="menu-bars" aria-hidden="true">
              <span />
              <span />
              <span />
            </i>
            <em>{menuOpen ? "Cerrar" : "Menú"}</em>
          </button>
          <NavLink to="/" className="brand brand-center" end onClick={() => setMenuOpen(false)}>
            <img src={asset("isotipo.png")} alt="" />
            <span>ZigZag</span>
          </NavLink>
          <span className="top-spacer" aria-hidden="true" />
        </div>
        {menuOpen && (
          <div className="menu-drop" id="site-menu">
            <div className="wrap">
              <nav className="nav nav-drop" aria-label="Estudio">
                <NavLink to="/" end>
                  Estudio
                </NavLink>
                <NavLink to="/nosotros">Nosotros</NavLink>
                <NavLink to="/portfolio">Portfolio</NavLink>
                <NavLink to="/panel">Panel</NavLink>
              </nav>
            </div>
          </div>
        )}
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="foot">
        <div className="wrap foot-grid">
          <div>
            <strong>ZigZag</strong>
            <p>
              De la <em>dispersión</em> nace nuestro <em>método</em>.
            </p>
          </div>
          <div className="foot-actions">
            <a className="btn" href="mailto:hola@estudiozigzag.com">
              Contacto
            </a>
            <p className="credit">Desarrollado por ZigZag</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
