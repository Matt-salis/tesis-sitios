import { useEffect, useState } from "react";
import { mediaUrl } from "../lib/cmsApi";
import { loadBlob } from "../lib/media";
import { Carousel } from "./Carousel";
import { FbxView } from "./FbxView";

export function ProjectMedia({ file, files }) {
  if (files?.length) {
    return <Carousel slides={files} />;
  }

  const remote = file.url || mediaUrl(file.id);
  const [url, setUrl] = useState(file.kind === "fbx" ? "" : remote);

  useEffect(() => {
    if (file.kind !== "fbx") {
      setUrl(remote);
      return undefined;
    }
    let alive = true;
    let current = "";
    loadBlob(file.id)
      .then((blob) => {
        if (!blob) return;
        current = URL.createObjectURL(blob);
        if (alive) setUrl(current);
        else URL.revokeObjectURL(current);
      })
      .catch(() => {});
    return () => {
      alive = false;
      if (current) URL.revokeObjectURL(current);
    };
  }, [file.id, file.kind, remote]);

  if (!url) return <p className="quiet">Cargando {file.name}…</p>;
  if (file.kind === "video") return <video className="project-video" src={url} controls playsInline />;
  if (file.kind === "gif" || file.kind === "image") {
    return <img className="project-gif" src={url} alt={file.name} />;
  }
  if (file.kind === "fbx") return <FbxView url={url} />;
  return null;
}

export function ProjectFiles({ files = [] }) {
  const images = files.filter((file) => file.kind === "image");
  const rest = files.filter((file) => file.kind !== "image");
  return (
    <div className="project-files">
      {images.length > 0 && <Carousel slides={images} />}
      {rest.map((file) => (
        <ProjectMedia key={file.id} file={file} />
      ))}
    </div>
  );
}
