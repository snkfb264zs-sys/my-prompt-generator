import express from "express";

const app = express();
const PORT = 3001;
const BASE_URL = "https://apihub.agnes-ai.com";

app.use(express.json({ limit: "25mb" }));

function getHeaders() {
  if (!process.env.AGNES_API_KEY) {
    throw new Error("AGNES_API_KEY is not configured.");
  }

  return {
    Authorization: `Bearer ${process.env.AGNES_API_KEY}`,
    "Content-Type": "application/json",
  };
}

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    apiKeyConfigured: Boolean(process.env.AGNES_API_KEY),
  });
});

// IMAGE GENERATION AND IMAGE EDITING
app.post("/api/generate-image", async (req, res) => {
  try {
    const { prompt, size = "1K", ratio = "9:16", images = [] } = req.body;

    if (!prompt?.trim()) {
      return res.status(400).json({ error: "Prompt is required." });
    }

    const payload = {
      model: "agnes-image-2.5-flash",
      prompt,
      size,
      n: 1,
      extra_body: {
        ratio,
        response_format: "url",
        ...(images.length ? { image: images } : {}),
      },
    };

    const response = await fetch(
      `${BASE_URL}/v1/images/generations`,
      {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(payload),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || data.message || "Image generation failed.",
      });
    }

    res.json({
      success: true,
      image: data.data?.[0]?.url,
      base64: data.data?.[0]?.b64_json,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// VIDEO GENERATION
app.post("/api/generate-video", async (req, res) => {
  try {
    const {
      prompt,
      seconds = "4",
      aspect_ratio = "9:16",
      first_frame,
    } = req.body;

    if (!prompt?.trim()) {
      return res.status(400).json({ error: "Prompt is required." });
    }

    const payload = {
      model: "agnes-video-2.5-flash",
      prompt,
      mode: first_frame ? "keyframe" : "text",
      seconds: String(seconds),
      size: "720P",
      aspect_ratio,
      n: 1,
      ...(first_frame ? { first_frame } : {}),
    };

    const response = await fetch(`${BASE_URL}/v1/videos`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.message || data.error?.message || "Video generation failed.",
      });
    }

    res.json({
      success: true,
      video_id: data.video_id,
      task_id: data.task_id,
      status: data.status || "processing",
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// CHECK VIDEO GENERATION STATUS
app.get("/api/video-status/:id", async (req, res) => {
  try {
    const url = new URL(`${BASE_URL}/agnesapi`);
    url.searchParams.set("video_id", req.params.id);
    url.searchParams.set("model_name", "agnes-video-2.5-flash");

    const response = await fetch(url, {
      headers: getHeaders(),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Agnes backend running on port ${PORT}`);
});
