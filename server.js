const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "8mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    app: "bioscan-hud",
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString()
  });
});

function buildRuleBasedVerdict(telemetry = {}) {
  const blinksPerMin = Number(telemetry.blinksPerMin ?? 14);
  const meshJitter = Number(telemetry.meshJitter ?? 0.12);
  const lipSyncCorr = Number(telemetry.lipSyncCorr ?? 0.72);
  const loudnessDb = Number(telemetry.loudnessDb ?? -24);
  const eyeOpenAvg = Number(telemetry.eyeOpenAvg ?? 0.29);
  const mode = String(telemetry.mode || "demo");

  let score = 82;
  const anomalies = [];

  if (blinksPerMin < 4 || blinksPerMin > 38) {
    score -= 18;
    anomalies.push(`Atypical blink cadence (${blinksPerMin.toFixed(1)}/min)`);
  }
  if (meshJitter > 0.35) {
    score -= 22;
    anomalies.push(`Elevated facial landmark jitter (${(meshJitter * 100).toFixed(0)}%)`);
  } else if (meshJitter < 0.015 && mode !== "demo") {
    score -= 10;
    anomalies.push("Unusually rigid micro-expression stability");
  }
  if (loudnessDb > -42 && lipSyncCorr < 0.35) {
    score -= 18;
    anomalies.push(`Weak lip-to-audio correlation (${Math.round(lipSyncCorr * 100)}%)`);
  }
  if (eyeOpenAvg < 0.14 || eyeOpenAvg > 0.48) {
    score -= 8;
    anomalies.push("Irregular eye aspect ratio baseline");
  }

  score = Math.max(8, Math.min(97, Math.round(score)));
  const verdictLabel =
    score >= 70 ? "LIKELY REAL" : score >= 45 ? "UNCERTAIN" : "SYNTHETIC RISK";

  if (anomalies.length === 0) {
    anomalies.push("Natural blink interval and stable 468-pt facial geometry");
  }

  const summary =
    mode === "demo"
      ? "Simulated telemetry baseline active. Upload a video or enable Live Camera for real forensic verification."
      : score >= 70
      ? "Biometric telemetry aligns with natural human micro-expressions, blink cadence, and vocal cadence."
      : score >= 45
      ? "Mixed biometric signals detected; inspect eye-region stability and lip-sync alignment closely."
      : "Multiple synthetic-risk indicators detected across facial mesh stability and audio-visual sync.";

  return {
    humanScore: score,
    verdictLabel,
    summary,
    anomalies: anomalies.slice(0, 3),
    source: "telemetry-rules"
  };
}

async function callGeminiVerdict(frames, telemetry) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const models = ["gemini-3.5-flash-lite", "gemini-flash-lite-latest"];
  const parts = [];

  const safeFrames = Array.isArray(frames) ? frames.slice(0, 2) : [];
  for (const frame of safeFrames) {
    if (typeof frame !== "string" || frame.length < 100) continue;
    const cleaned = frame.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, "");
    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: cleaned
      }
    });
  }

  const prompt = `You are a forensic media analyst inside BioScan HUD evaluating whether a video subject appears to be a real human or AI-generated/deepfaked.
Analyze the provided video keyframe(s) (if any) and the measured real-time biometric telemetry JSON below:
${JSON.stringify(telemetry || {}, null, 2)}

Look for: facial boundary blending artifacts, unnatural skin smoothing, eye/pupil reflections, blink cadence, landmark jitter, lip-to-audio correlation, and lighting consistency.
Return STRICT JSON only with this exact schema:
{
  "humanScore": <integer 0 to 100 where 100 is definitely real human>,
  "verdictLabel": "LIKELY REAL" | "UNCERTAIN" | "SYNTHETIC RISK",
  "summary": "<1 to 2 crisp forensic sentences, max 170 chars>",
  "anomalies": ["<short finding 1>", "<short finding 2>"]
}`;

  parts.push({ text: prompt });

  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts }],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 320,
            responseMimeType: "application/json"
          }
        })
      });

      if (!response.ok) {
        continue;
      }

      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) continue;

      const parsed = JSON.parse(rawText);
      const score = Math.max(
        0,
        Math.min(100, Math.round(Number(parsed.humanScore ?? 75)))
      );
      const validLabels = ["LIKELY REAL", "UNCERTAIN", "SYNTHETIC RISK"];
      const verdictLabel = validLabels.includes(parsed.verdictLabel)
        ? parsed.verdictLabel
        : score >= 70
        ? "LIKELY REAL"
        : score >= 45
        ? "UNCERTAIN"
        : "SYNTHETIC RISK";

      return {
        humanScore: score,
        verdictLabel,
        summary: String(parsed.summary || "Forensic visual & telemetry check completed.").slice(0, 220),
        anomalies: Array.isArray(parsed.anomalies)
          ? parsed.anomalies.map((a) => String(a).slice(0, 90)).slice(0, 3)
          : [],
        source: `gemini:${model}`
      };
    } catch (_err) {
      // Try next fallback model silently
    }
  }

  return null;
}

app.post("/api/ai-verdict", async (req, res) => {
  try {
    const { frames = [], telemetry = {} } = req.body || {};
    const geminiResult = await callGeminiVerdict(frames, telemetry);
    if (geminiResult) {
      return res.json(geminiResult);
    }
    return res.json(buildRuleBasedVerdict(telemetry));
  } catch (_err) {
    return res.json(buildRuleBasedVerdict(req.body?.telemetry || {}));
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`BioScan HUD listening on port ${PORT}`);
});
