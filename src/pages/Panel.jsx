import { useState } from "react";
import { fileToCover } from "../lib/image";
import { mediaUrl } from "../lib/cmsApi";
import { clearMedia, kindOf, removeBlob, saveBlob } from "../lib/media";
import { formatDate, plainTitle } from "../lib/format";
import { useCms } from "../state/store";

const AUTH_KEY = "zigzag-admin";

function today() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function blank(sectionId) {
  return {
    id: "",
    sectionId: sectionId || "",
    title: "",
    excerpt: "",
    body: "",
    image: "",
    files: [],
    date: today(),
  };
}

export function Panel() {
  const cms = useCms();
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(AUTH_KEY) === "ok");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [draft, setDraft] = useState(null);
  const [sectionName, setSectionName] = useState("");
  const [sectionBlurb, setSectionBlurb] = useState("");
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("trabajos");
  const [siteDraft, setSiteDraft] = useState(null);

  function openSite() {
    setTab("sitio");
    setDraft(null);
    setSiteDraft({
      portadaVideo: cms.portadaVideo || "",
      nosotros: (cms.nosotros || []).map((piece) => ({ ...piece })),
    });
  }

  function login(event) {
    event.preventDefault();
    if (password.trim().toLowerCase() === "zigzag") {
      sessionStorage.setItem(AUTH_KEY, "ok");
      setAuthed(true);
      setAuthError("");
      return;
    }
    setAuthError("Clave incorrecta.");
  }

  function logout() {
    sessionStorage.removeItem(AUTH_KEY);
    setAuthed(false);
    setDraft(null);
  }

  async function createSection(event) {
    event.preventDefault();
    const created = await cms.addSection(sectionName, sectionBlurb);
    if (!created) {
      setMessage("Poné un nombre para la sección.");
      return;
    }
    setSectionName("");
    setSectionBlurb("");
    setMessage("Sección creada. Ya se ve para todos.");
  }

  async function removeSection(section) {
    const removed = await cms.deleteSection(section.id);
    setMessage(
      removed
        ? "Sección borrada."
        : "Esa sección tiene publicaciones. Borralas o pasalas a otra antes.",
    );
  }

  function startNew(sectionId) {
    setFormError("");
    setDraft(blank(sectionId || cms.sections[0]?.id));
  }

  function startEdit(post) {
    setFormError("");
    setDraft({ ...post, files: post.files || [] });
  }

  async function removePost(post) {
    const sure = window.confirm(`¿Borrar “${plainTitle(post.title)}”?`);
    if (!sure) return;
    await Promise.all((post.files || []).map((file) => removeBlob(file.id).catch(() => {})));
    await cms.deletePost(post.id);
    setMessage("Publicación borrada.");
  }

  async function onFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !draft) return;
    setBusy(true);
    setFormError("");
    try {
      const image = await fileToCover(file);
      setDraft((current) => ({ ...current, image }));
    } catch (error) {
      setFormError(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function savePost(event) {
    event.preventDefault();
    if (!draft.title.trim()) {
      setFormError("Poné un título.");
      return;
    }
    if (!draft.body.trim()) {
      setFormError("Escribí el texto de la publicación.");
      return;
    }
    if (!draft.sectionId) {
      setFormError("Elegí una sección.");
      return;
    }
    setBusy(true);
    setFormError("");
    try {
      await cms.savePost(draft);
      setDraft(null);
      setMessage("Proyecto guardado. Ya se ve para todos.");
    } catch {
      setFormError("No se pudo guardar. Intentá de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  async function resetDemo() {
    const sure = window.confirm("Esto borra lo que cargaste y vuelve a las publicaciones de ejemplo.");
    if (!sure) return;
    setBusy(true);
    try {
      await clearMedia().catch(() => {});
      await cms.reset();
      setDraft(null);
      setMessage("Volviste al contenido de ejemplo.");
    } finally {
      setBusy(false);
    }
  }

  async function onMedia(event) {
    const selected = [...(event.target.files || [])];
    event.target.value = "";
    if (!selected.length || !draft) return;
    setBusy(true);
    setFormError("");
    try {
      const added = [];
      for (const file of selected) {
        const kind = kindOf(file);
        if (!kind) {
          setFormError("Subí imágenes, video MP4/WebM, GIF o FBX.");
          continue;
        }
        if (file.size > 45 * 1024 * 1024) {
          setFormError("Hay un archivo de más de 45 MB.");
          continue;
        }
        const id = `${kind}-${Math.random().toString(36).slice(2, 8)}`;
        const url = await saveBlob(id, file);
        added.push({ id, name: file.name, kind, url: url || mediaUrl(id) });
      }
      if (added.length) {
        setDraft((current) => ({
          ...current,
          files: [...(current.files || []), ...added],
        }));
      }
    } catch {
      setFormError("No se pudo guardar el archivo.");
    } finally {
      setBusy(false);
    }
  }

  async function removeMedia(id) {
    await removeBlob(id).catch(() => {});
    setDraft((current) => ({
      ...current,
      files: (current.files || []).filter((file) => file.id !== id),
    }));
  }

  if (!authed) {
    return (
      <div className="wrap login">
        <form onSubmit={login}>
          <p className="kicker">Panel</p>
          <h1>Cargar el estudio</h1>
          <p>Editá Nosotros, el portfolio y los archivos del estudio. Los cambios se publican para todos.</p>
          <label>
            Clave
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
            />
          </label>
          {authError && <p className="form-error">{authError}</p>}
          <button type="submit" className="btn">
            Entrar
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="wrap panel">
      <header className="panel-head">
        <div>
          <p className="kicker">Panel del estudio</p>
          <h1>Contenido editable</h1>
          <p className="lede">
            Subí trabajos, carruseles, videos y las piezas de Nosotros. Todo se actualiza en el sitio
            público.
          </p>
        </div>
        <div className="row-actions">
          <button type="button" className="btn ghost" onClick={resetDemo}>
            Restaurar ejemplo
          </button>
          <button type="button" className="btn ghost" onClick={logout}>
            Salir
          </button>
        </div>
      </header>

      <div className="chips panel-tabs" role="tablist" aria-label="Áreas del panel">
        <button
          type="button"
          className={tab === "trabajos" ? "chip on" : "chip"}
          onClick={() => {
            setTab("trabajos");
            setSiteDraft(null);
          }}
        >
          Trabajos
        </button>
        <button type="button" className={tab === "sitio" ? "chip on" : "chip"} onClick={openSite}>
          Nosotros y portada
        </button>
      </div>

      {message && <p className="notice">{message}</p>}
      {cms.storageError && <p className="form-error">{cms.storageError}</p>}

      {tab === "sitio" && siteDraft ? (
        <form
          className="editor site-editor"
          onSubmit={async (event) => {
            event.preventDefault();
            setBusy(true);
            try {
              await cms.saveSite(siteDraft);
              setMessage("Nosotros y portada actualizados para todos.");
            } catch {
              setFormError("No se pudo guardar el sitio.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <div className="editor-head">
            <h2>Nosotros y portada</h2>
            <button className="btn" type="submit" disabled={busy}>
              Guardar sitio
            </button>
          </div>
          <div className="stack site-block">
            <h3>Video de portada</h3>
            <p className="quiet">Se ve a través de la palabra “dispersión” y termina a pantalla completa.</p>
            <label className="drop media-drop">
              <span>{siteDraft.portadaVideo ? "Reemplazar video de portada" : "Subir video de portada"}</span>
              <input
                type="file"
                accept="video/mp4,video/webm"
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (!file) return;
                  if (file.size > 45 * 1024 * 1024) {
                    setFormError("El video pesa más de 45 MB.");
                    return;
                  }
                  setBusy(true);
                  setFormError("");
                  try {
                    const id = `portada-${Date.now().toString(36)}`;
                    const url = await saveBlob(id, file);
                    setSiteDraft((current) => ({ ...current, portadaVideo: url || mediaUrl(id) }));
                  } catch {
                    setFormError("No se pudo subir el video.");
                  } finally {
                    setBusy(false);
                  }
                }}
              />
            </label>
            {siteDraft.portadaVideo && (
              <video className="site-preview" src={siteDraft.portadaVideo} controls muted playsInline />
            )}
          </div>
          {siteDraft.nosotros.map((piece, index) => (
            <div key={piece.id} className="stack site-block">
              <h3>{piece.kicker}</h3>
              <label>
                Título
                <input
                  value={piece.title}
                  onChange={(event) => {
                    const title = event.target.value;
                    setSiteDraft((current) => {
                      const nosotros = current.nosotros.map((item, i) =>
                        i === index ? { ...item, title } : item,
                      );
                      return { ...current, nosotros };
                    });
                  }}
                />
              </label>
              <label>
                Texto
                <textarea
                  rows={4}
                  value={piece.body}
                  onChange={(event) => {
                    const body = event.target.value;
                    setSiteDraft((current) => {
                      const nosotros = current.nosotros.map((item, i) =>
                        i === index ? { ...item, body } : item,
                      );
                      return { ...current, nosotros };
                    });
                  }}
                />
              </label>
              <label className="drop media-drop">
                <span>
                  {piece.mediaKind === "image" ? "Subir imagen" : "Subir video"} de {piece.kicker}
                </span>
                <input
                  type="file"
                  accept={piece.mediaKind === "image" ? "image/jpeg,image/png,image/webp" : "video/mp4,video/webm"}
                  onChange={async (event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (!file) return;
                    if (file.size > 45 * 1024 * 1024) {
                      setFormError("El archivo pesa más de 45 MB.");
                      return;
                    }
                    setBusy(true);
                    setFormError("");
                    try {
                      const id = `nosotros-${piece.id}-${Date.now().toString(36)}`;
                      const url = await saveBlob(id, file);
                      setSiteDraft((current) => {
                        const nosotros = current.nosotros.map((item, i) =>
                          i === index ? { ...item, media: url || mediaUrl(id) } : item,
                        );
                        return { ...current, nosotros };
                      });
                    } catch {
                      setFormError("No se pudo subir el archivo.");
                    } finally {
                      setBusy(false);
                    }
                  }}
                />
              </label>
              {piece.media &&
                (piece.mediaKind === "image" ? (
                  <img className="site-preview" src={piece.media} alt="" />
                ) : (
                  <video className="site-preview" src={piece.media} controls muted playsInline />
                ))}
            </div>
          ))}
          {busy && <p className="quiet">Procesando…</p>}
          {formError && <p className="form-error">{formError}</p>}
        </form>
      ) : draft ? (
        <form className="editor" onSubmit={savePost}>
          <div className="editor-head">
            <h2>{draft.id ? "Editar publicación" : "Nueva publicación"}</h2>
            <button type="button" className="btn ghost" onClick={() => setDraft(null)}>
              Volver al listado
            </button>
          </div>
          <div className="editor-grid">
            <div className="stack">
              <label>
                Título
                <input
                  value={draft.title}
                  onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                />
              </label>
              <p className="quiet">Para destacar una palabra en Avallon, encerrala entre asteriscos: *desorden*.</p>
              <label>
                Sección
                <select
                  value={draft.sectionId}
                  onChange={(event) => setDraft({ ...draft, sectionId: event.target.value })}
                >
                  {cms.sections.map((section) => (
                    <option key={section.id} value={section.id}>
                      {section.name || "Sin nombre"}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Fecha
                <input
                  type="date"
                  value={draft.date}
                  onChange={(event) => setDraft({ ...draft, date: event.target.value })}
                />
              </label>
              <label>
                Bajada
                <textarea
                  rows={3}
                  value={draft.excerpt}
                  onChange={(event) => setDraft({ ...draft, excerpt: event.target.value })}
                />
              </label>
              <label>
                Texto
                <textarea
                  rows={10}
                  value={draft.body}
                  onChange={(event) => setDraft({ ...draft, body: event.target.value })}
                  placeholder="Dejá una línea en blanco para separar párrafos."
                />
              </label>
            </div>
            <div className="stack">
              <label className="drop">
                {draft.image ? <img src={draft.image} alt="Vista previa" /> : <span>Subir imagen</span>}
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onFile} />
              </label>
              {draft.image && (
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => setDraft({ ...draft, image: "" })}
                >
                  Quitar imagen
                </button>
              )}
              <label className="drop media-drop">
                <span>Sumar carrusel, video, GIF o FBX</span>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,.fbx"
                  onChange={onMedia}
                />
              </label>
              <p className="quiet">Varias fotos juntas forman el carrusel del proyecto.</p>
              {(draft.files || []).length > 0 && (
                <ul className="media-list">
                  {draft.files.map((file) => (
                    <li key={file.id}>
                      <span>
                        {file.kind.toUpperCase()} · {file.name}
                      </span>
                      <button type="button" className="textish" onClick={() => removeMedia(file.id)}>
                        Quitar
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {busy && <p className="quiet">Procesando archivo…</p>}
              {formError && <p className="form-error">{formError}</p>}
              <button type="submit" className="btn" disabled={busy || cms.sections.length === 0}>
                Guardar publicación
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="panel-grid">
          <aside className="section-box">
            <h2>Secciones</h2>
            <form className="stack" onSubmit={createSection}>
              <label>
                Nueva sección
                <input
                  value={sectionName}
                  onChange={(event) => setSectionName(event.target.value)}
                  placeholder="Por ejemplo, Campaña"
                />
              </label>
              <label>
                Descripción
                <input
                  value={sectionBlurb}
                  onChange={(event) => setSectionBlurb(event.target.value)}
                  placeholder="Una línea para el estudio"
                />
              </label>
              <button type="submit" className="btn">
                Crear sección
              </button>
            </form>
            <ul className="section-list">
              {cms.sections.map((section) => {
                const count = cms.posts.filter((post) => post.sectionId === section.id).length;
                return (
                  <li key={section.id}>
                    <label>
                      Nombre
                      <input
                        value={section.name}
                        onChange={(event) =>
                          cms.updateSection(section.id, { name: event.target.value })
                        }
                      />
                    </label>
                    <label>
                      Descripción
                      <input
                        value={section.blurb}
                        onChange={(event) =>
                          cms.updateSection(section.id, { blurb: event.target.value })
                        }
                      />
                    </label>
                    <div className="row-actions">
                      <span className="quiet">
                        {count} {count === 1 ? "publicación" : "publicaciones"}
                      </span>
                      <button type="button" className="textish" onClick={() => removeSection(section)}>
                        Borrar
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </aside>

          <div className="post-admin">
            <div className="editor-head">
              <h2>Publicaciones</h2>
              <button
                type="button"
                className="btn"
                onClick={() => startNew(cms.sections[0]?.id)}
                disabled={cms.sections.length === 0}
              >
                Nueva publicación
              </button>
            </div>
            {cms.sections.map((section) => {
              const posts = cms.posts.filter((post) => post.sectionId === section.id);
              return (
                <section key={section.id} className="group">
                  <header>
                    <h3>{section.name || "Sin nombre"}</h3>
                    <button type="button" className="textish" onClick={() => startNew(section.id)}>
                      Cargar en esta sección
                    </button>
                  </header>
                  {posts.length === 0 ? (
                    <p className="quiet">Sin publicaciones.</p>
                  ) : (
                    <ul>
                      {posts.map((post) => (
                        <li key={post.id}>
                          {post.image ? <img src={post.image} alt="" /> : <span className="ph" />}
                          <div>
                            <strong>{plainTitle(post.title)}</strong>
                            <span>{formatDate(post.date)}</span>
                          </div>
                          <button type="button" className="textish" onClick={() => startEdit(post)}>
                            Editar
                          </button>
                          <button type="button" className="textish" onClick={() => removePost(post)}>
                            Borrar
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
