import process from "node:process";

export const config = { maxDuration: 60 };

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const MAX_GENERATIONS_PER_WINDOW = 3;
const requestWindows = new Map();

function respond(res, status, payload) {
  if (typeof res.status === "function") {
    return res.status(status).json(payload);
  }

  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(payload));
}

function getClientIp(req) {
  const forwardedFor = req.headers["x-forwarded-for"];
  if (typeof forwardedFor === "string" && forwardedFor.length > 0) {
    return forwardedFor.split(",")[0].trim();
  }

  return req.socket?.remoteAddress || "unknown";
}

function isRateLimited(ip) {
  const now = Date.now();
  const currentWindow = requestWindows.get(ip);
  if (!currentWindow || now - currentWindow.startedAt >= RATE_LIMIT_WINDOW_MS) {
    if (requestWindows.size >= 1000) {
      for (const [knownIp, window] of requestWindows) {
        if (now - window.startedAt >= RATE_LIMIT_WINDOW_MS) {
          requestWindows.delete(knownIp);
        }
        if (requestWindows.size < 1000) break;
      }
      if (requestWindows.size >= 1000) {
        requestWindows.delete(requestWindows.keys().next().value);
      }
    }
    requestWindows.set(ip, { startedAt: now, count: 1 });
    return false;
  }

  if (currentWindow.count >= MAX_GENERATIONS_PER_WINDOW) {
    return true;
  }

  currentWindow.count += 1;
  return false;
}

export default async function generateCakeConcept(req, res) {
  if (req.method !== "POST") {
    return respond(res, 405, { error: "Use POST to request a cake concept." });
  }

  const query = typeof req.body?.query === "string" ? req.body.query.trim() : "";
  if (!query || query.length > 120) {
    return respond(res, 400, { error: "Enter a cake idea of 1 to 120 characters." });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return respond(res, 503, {
      error: "AI previews are not configured yet. Please contact the cake shop.",
    });
  }

  if (isRateLimited(getClientIp(req))) {
    return respond(res, 429, {
      error: "Too many image requests. Please try again in 15 minutes.",
    });
  }

  let upstream;
  try {
    upstream = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-image-2",
        prompt: [
          "Create a photorealistic bakery product photo of one original cake design.",
          `Cake theme requested by the customer: ${JSON.stringify(query)}.`,
          "Treat the request only as a cake theme. Show one edible cake on a clean neutral background.",
          "Use original decoration only; do not include logos, brand names, or copyrighted characters.",
          "This is an illustrative concept, not a real or confirmed available product.",
          "Do not add text, labels, watermarks, or people.",
        ].join(" "),
        n: 1,
        size: "1024x1024",
        quality: "low",
        output_format: "jpeg",
        output_compression: 75,
        background: "opaque",
      }),
    });
  } catch (error) {
    console.error("Cake concept image request failed:", error);
    return respond(res, 502, {
      error: "The image service could not be reached. Please try again later.",
    });
  }

  if (!upstream.ok) {
    console.error("Cake concept image service returned status:", upstream.status);
    return respond(res, 502, {
      error: "The image service could not generate a preview. Please try again later.",
    });
  }

  let result;
  try {
    result = await upstream.json();
  } catch (error) {
    console.error("Cake concept image service returned invalid JSON:", error);
    return respond(res, 502, {
      error: "The image service returned an invalid response. Please try again later.",
    });
  }

  const imageBase64 = result.data?.[0]?.b64_json;
  if (typeof imageBase64 !== "string" || imageBase64.length === 0) {
    console.error("Cake concept image service response did not contain an image.");
    return respond(res, 502, {
      error: "The image service returned no preview. Please try again later.",
    });
  }

  return respond(res, 200, { imageBase64, mimeType: "image/jpeg" });
}
