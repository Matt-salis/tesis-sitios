import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { NOSOTROS_SEED, SEED } from "../data/seed";
import { fetchCms, saveCms } from "../lib/cmsApi";

const CmsContext = createContext(null);
const SITE_POST_ID = "__site__";

function slug(value) {
  const base = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return base || "seccion";
}

function uid() {
  return Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
}

function defaultNosotros() {
  return NOSOTROS_SEED.map((piece) => ({ ...piece }));
}

function packForApi(cms) {
  const visiblePosts = (cms.posts || []).filter((post) => post.id !== SITE_POST_ID);
  const sitePost = {
    id: SITE_POST_ID,
    sectionId: cms.sections[0]?.id || "identidad",
    title: "Sitio",
    excerpt: "",
    body: JSON.stringify({
      portadaVideo: cms.portadaVideo || "",
      nosotros: cms.nosotros || defaultNosotros(),
    }),
    image: "",
    files: [],
    date: "1970-01-01",
  };
  return {
    sections: cms.sections,
    posts: [...visiblePosts, sitePost],
    portadaVideo: cms.portadaVideo || "",
    nosotros: cms.nosotros || defaultNosotros(),
  };
}

function normalizeCms(data) {
  const base = structuredClone(SEED);
  if (!data || !Array.isArray(data.sections) || !Array.isArray(data.posts)) return base;

  let portadaVideo = data.portadaVideo || "";
  let nosotros = Array.isArray(data.nosotros) && data.nosotros.length ? data.nosotros : null;
  const sitePost = data.posts.find((post) => post.id === SITE_POST_ID);
  if (sitePost?.body) {
    try {
      const parsed = JSON.parse(sitePost.body);
      if (parsed.portadaVideo) portadaVideo = parsed.portadaVideo;
      if (Array.isArray(parsed.nosotros) && parsed.nosotros.length) nosotros = parsed.nosotros;
    } catch {
      /* ignore */
    }
  }

  const mergedNosotros = (nosotros || base.nosotros).map((piece) => {
    const fallback = NOSOTROS_SEED.find((item) => item.id === piece.id) || {};
    return { ...fallback, ...piece };
  });

  return {
    ...base,
    sections: data.sections,
    posts: data.posts.filter((post) => post.id !== SITE_POST_ID),
    portadaVideo,
    nosotros: mergedNosotros,
  };
}

function isValidCms(data) {
  return data && Array.isArray(data.sections) && data.sections.length > 0 && Array.isArray(data.posts);
}

export function AppState({ children }) {
  const [cms, setCms] = useState(() => structuredClone(SEED));
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const remote = await fetchCms();
        if (!alive) return;
        if (isValidCms(remote) && !remote.empty) {
          setCms(normalizeCms(remote));
          setStorageError("");
        } else {
          const seed = structuredClone(SEED);
          setCms(seed);
          await saveCms(packForApi(seed));
        }
      } catch {
        if (!alive) return;
        setStorageError("No se pudo conectar con el portfolio compartido. Se muestran los ejemplos.");
      } finally {
        if (alive) setReady(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const commitCms = useCallback(async (next) => {
    setCms(next);
    try {
      await saveCms(packForApi(next));
      setStorageError("");
    } catch {
      setStorageError("No se pudo guardar en el portfolio compartido. Revisá la conexión e intentá de nuevo.");
    }
  }, []);

  const cmsApi = useMemo(
    () => ({
      sections: cms.sections,
      posts: cms.posts,
      portadaVideo: cms.portadaVideo || "",
      nosotros: cms.nosotros || defaultNosotros(),
      ready,
      storageError,
      async addSection(name, blurb) {
        const clean = name.trim();
        if (!clean) return false;
        let id = slug(clean);
        if (cms.sections.some((section) => section.id === id)) {
          id = `${id}-${Math.random().toString(36).slice(2, 5)}`;
        }
        await commitCms({
          ...cms,
          sections: [...cms.sections, { id, name: clean, blurb: blurb.trim() }],
        });
        return true;
      },
      updateSection(id, patch) {
        return commitCms({
          ...cms,
          sections: cms.sections.map((section) =>
            section.id === id ? { ...section, ...patch } : section,
          ),
        });
      },
      async deleteSection(id) {
        if (cms.posts.some((post) => post.sectionId === id)) return false;
        await commitCms({
          ...cms,
          sections: cms.sections.filter((section) => section.id !== id),
        });
        return true;
      },
      async savePost(draft) {
        const post = {
          ...draft,
          id: draft.id || uid(),
          title: draft.title.trim(),
          excerpt: draft.excerpt.trim(),
          body: draft.body.trim(),
        };
        const exists = cms.posts.some((item) => item.id === post.id);
        const posts = exists
          ? cms.posts.map((item) => (item.id === post.id ? post : item))
          : [post, ...cms.posts];
        await commitCms({ ...cms, posts });
        return post.id;
      },
      deletePost(id) {
        return commitCms({ ...cms, posts: cms.posts.filter((post) => post.id !== id) });
      },
      saveSite({ portadaVideo, nosotros }) {
        return commitCms({
          ...cms,
          portadaVideo: portadaVideo ?? cms.portadaVideo,
          nosotros: nosotros ?? cms.nosotros,
        });
      },
      reset() {
        return commitCms(structuredClone(SEED));
      },
    }),
    [cms, ready, storageError, commitCms],
  );

  return <CmsContext.Provider value={cmsApi}>{children}</CmsContext.Provider>;
}

export function useCms() {
  return useContext(CmsContext);
}
