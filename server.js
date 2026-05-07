require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

const PORT = Number(process.env.PORT || 8787);
const API_KEYS = String(process.env.YOUTUBE_API_KEYS || "")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);
const ALLOWED_ORIGINS = String(process.env.ALLOWED_ORIGINS || "*")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || ALLOWED_ORIGINS.includes("*") || ALLOWED_ORIGINS.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error("Origen no permitido por CORS."));
  }
}));

app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "musicas-search-backend"
  });
});

app.get("/api/search", async (req, res) => {
  try {
    const query = String(req.query.q || "").trim();

    if (!query) {
      res.status(422).json({
        ok: false,
        message: "Escribe una cancion para buscar."
      });
      return;
    }

    if (!API_KEYS.length) {
      res.status(500).json({
        ok: false,
        message: "No hay API keys de YouTube configuradas en el servidor."
      });
      return;
    }

    let lastError = null;

    for (const apiKey of API_KEYS) {
      const searchUrl = new URL("https://www.googleapis.com/youtube/v3/search");
      searchUrl.searchParams.set("part", "snippet");
      searchUrl.searchParams.set("type", "video");
      searchUrl.searchParams.set("maxResults", "10");
      searchUrl.searchParams.set("q", query);
      searchUrl.searchParams.set("key", apiKey);

      const searchResponse = await fetch(searchUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0"
        }
      });
      const searchData = await searchResponse.json();

      if (!searchResponse.ok) {
        lastError = searchData;
        continue;
      }

      const ids = (searchData.items || [])
        .map((item) => item?.id?.videoId)
        .filter(Boolean);

      if (!ids.length) {
        res.json({ ok: true, items: [] });
        return;
      }

      const videosUrl = new URL("https://www.googleapis.com/youtube/v3/videos");
      videosUrl.searchParams.set("part", "status,snippet,contentDetails");
      videosUrl.searchParams.set("id", ids.join(","));
      videosUrl.searchParams.set("key", apiKey);

      const videosResponse = await fetch(videosUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0"
        }
      });
      const videosData = await videosResponse.json();

      if (!videosResponse.ok) {
        lastError = videosData;
        continue;
      }

      const items = (videosData.items || [])
        .filter((video) => video?.status?.embeddable === true)
        .map((video) => ({
          id: { videoId: video.id },
          snippet: video.snippet,
          duration_seconds: parseDuration(video?.contentDetails?.duration)
        }));

      res.json({
        ok: true,
        items
      });
      return;
    }

    res.status(502).json({
      ok: false,
      message: formatYoutubeError(lastError)
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: error?.message || "No se pudo consultar YouTube."
    });
  }
});

app.listen(PORT, () => {
  console.log(`Search backend listo en http://localhost:${PORT}`);
});

function parseDuration(raw) {
  const match = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(raw || "PT0S");
  if (!match) {
    return 0;
  }

  return (Number(match[1] || 0) * 3600) + (Number(match[2] || 0) * 60) + Number(match[3] || 0);
}

function formatYoutubeError(data) {
  const message = String(data?.error?.message || "");
  return message || "YouTube no devolvio resultados validos.";
}
