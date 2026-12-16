const WRITE_KEY = "zigzag";
const CMS_KEY = "content";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, PUT, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-ZigZag-Key",
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

function okWrite(request) {
  return request.headers.get("X-ZigZag-Key") === WRITE_KEY;
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";

    if (path === "/cms" && request.method === "GET") {
      const raw = await env.CMS.get(CMS_KEY);
      if (!raw) return json({ sections: [], posts: [], empty: true });
      return json(JSON.parse(raw));
    }

    if (path === "/cms" && request.method === "PUT") {
      if (!okWrite(request)) return json({ error: "unauthorized" }, 401);
      const body = await request.json();
      if (!Array.isArray(body.sections) || !Array.isArray(body.posts)) {
        return json({ error: "invalid" }, 400);
      }
      await env.CMS.put(
        CMS_KEY,
        JSON.stringify({
          sections: body.sections,
          posts: body.posts,
          portadaVideo: body.portadaVideo || "",
          nosotros: Array.isArray(body.nosotros) ? body.nosotros : [],
        }),
      );
      return json({ ok: true });
    }

    const mediaMatch = path.match(/^\/media\/([^/]+)$/);
    if (mediaMatch) {
      const id = decodeURIComponent(mediaMatch[1]);
      if (request.method === "GET") {
        const object = await env.MEDIA.get(id);
        if (!object) return new Response("Not found", { status: 404, headers: cors });
        const headers = new Headers(cors);
        object.writeHttpMetadata(headers);
        headers.set("etag", object.httpEtag);
        headers.set("Cache-Control", "public, max-age=31536000, immutable");
        return new Response(object.body, { headers });
      }
      if (request.method === "PUT") {
        if (!okWrite(request)) return json({ error: "unauthorized" }, 401);
        const contentType = request.headers.get("Content-Type") || "application/octet-stream";
        await env.MEDIA.put(id, request.body, {
          httpMetadata: { contentType },
        });
        return json({ ok: true, id });
      }
      if (request.method === "DELETE") {
        if (!okWrite(request)) return json({ error: "unauthorized" }, 401);
        await env.MEDIA.delete(id);
        return json({ ok: true });
      }
    }

    if (path === "/media" && request.method === "DELETE") {
      if (!okWrite(request)) return json({ error: "unauthorized" }, 401);
      const listed = await env.MEDIA.list({ limit: 1000 });
      await Promise.all(listed.objects.map((obj) => env.MEDIA.delete(obj.key)));
      return json({ ok: true });
    }

    return json({ error: "not found" }, 404);
  },
};
