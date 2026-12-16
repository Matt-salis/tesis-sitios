import { CMS_API, CMS_WRITE_KEY, mediaUrl } from "./cmsApi";

export function kindOf(file) {
  const name = file.name.toLowerCase();
  if (file.type === "image/gif" || name.endsWith(".gif")) return "gif";
  if (
    file.type === "image/jpeg" ||
    file.type === "image/png" ||
    file.type === "image/webp" ||
    name.endsWith(".jpg") ||
    name.endsWith(".jpeg") ||
    name.endsWith(".png") ||
    name.endsWith(".webp")
  ) {
    return "image";
  }
  if (file.type.startsWith("video/") || name.endsWith(".mp4") || name.endsWith(".webm")) return "video";
  if (name.endsWith(".fbx")) return "fbx";
  return "";
}

export async function saveBlob(id, blob) {
  const response = await fetch(mediaUrl(id), {
    method: "PUT",
    headers: {
      "Content-Type": blob.type || "application/octet-stream",
      "X-ZigZag-Key": CMS_WRITE_KEY,
    },
    body: blob,
  });
  if (!response.ok) throw new Error("No se pudo subir el archivo.");
  return mediaUrl(id);
}

export async function loadBlob(id) {
  const response = await fetch(mediaUrl(id));
  if (!response.ok) return null;
  return response.blob();
}

export async function removeBlob(id) {
  const response = await fetch(mediaUrl(id), {
    method: "DELETE",
    headers: { "X-ZigZag-Key": CMS_WRITE_KEY },
  });
  if (!response.ok && response.status !== 404) {
    throw new Error("No se pudo borrar el archivo.");
  }
}

export async function clearMedia() {
  const response = await fetch(`${CMS_API}/media`, {
    method: "DELETE",
    headers: { "X-ZigZag-Key": CMS_WRITE_KEY },
  });
  if (!response.ok) throw new Error("No se pudo limpiar los archivos.");
}
