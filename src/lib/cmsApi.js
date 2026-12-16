export const CMS_API = "https://zigzag-cms.salismatt24.workers.dev";
export const CMS_WRITE_KEY = "zigzag";

export function mediaUrl(id) {
  return `${CMS_API}/media/${encodeURIComponent(id)}`;
}

export async function fetchCms() {
  const response = await fetch(`${CMS_API}/cms`);
  if (!response.ok) throw new Error("No se pudo leer el portfolio.");
  return response.json();
}

export async function saveCms(payload) {
  const response = await fetch(`${CMS_API}/cms`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "X-ZigZag-Key": CMS_WRITE_KEY,
    },
    body: JSON.stringify({
      sections: payload.sections,
      posts: payload.posts,
      portadaVideo: payload.portadaVideo || "",
      nosotros: payload.nosotros || [],
    }),
  });
  if (!response.ok) throw new Error("No se pudo guardar el portfolio.");
  return response.json();
}
