import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { SEED } from "../data/seed";
import { fetchCms, saveCms } from "../lib/cmsApi";

const CmsContext = createContext(null);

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
          setCms({ sections: remote.sections, posts: remote.posts });
          setStorageError("");
        } else {
          const seed = structuredClone(SEED);
          setCms(seed);
          await saveCms(seed);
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
      await saveCms(next);
      setStorageError("");
    } catch {
      setStorageError("No se pudo guardar en el portfolio compartido. Revisá la conexión e intentá de nuevo.");
    }
  }, []);

  const cmsApi = useMemo(
    () => ({
      sections: cms.sections,
      posts: cms.posts,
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
