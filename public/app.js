// BioScan — Real-Time Face & Voice AI Detector HUD
// Palette: Deep Obsidian, Cobalt Blue, Solar Gold, Burnt Copper (zero green, zero pink/purple)

const COLORS = {
  obsidian: "#05070c",
  obsidianPanel: "#0a0f18",
  cobalt: "#3b82f6",
  cobaltBright: "#60a5fa",
  cobaltDim: "rgba(59, 130, 246, 0.25)",
  gold: "#fbbf24",
  goldBright: "#fcd34d",
  goldDim: "rgba(251, 191, 36, 0.28)",
  copper: "#ea580c",
  copperBright: "#f97316",
  white: "#f8fafc",
  whiteSoft: "rgba(248, 250, 252, 0.72)",
  wire: "rgba(248, 250, 252, 0.34)",
  grid: "rgba(59, 130, 246, 0.14)"
};

// MediaPipe FaceMesh key contour index chains (standard 468-pt topology)
const CONTOURS = {
  silhouette: [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109, 10],
  leftEye: [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246, 33],
  rightEye: [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398, 362],
  leftBrow: [70, 63, 105, 66, 107, 55, 65, 52, 53, 46],
  rightBrow: [300, 293, 334, 296, 336, 285, 295, 282, 283, 276],
  lipsOuter: [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185, 61],
  lipsInner: [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310, 311, 312, 13, 82, 81, 80, 191, 78],
  noseBridge: [168, 6, 197, 195, 5, 4, 1, 19, 94, 2],
  noseWing: [98, 97, 2, 326, 327],
  cheekLeft: [234, 116, 117, 118, 100, 36, 205, 207, 187, 147, 234],
  cheekRight: [454, 345, 346, 347, 329, 266, 425, 427, 411, 376, 454],
  foreheadCross: [21, 68, 104, 69, 108, 151, 337, 299, 333, 298, 251]
};

// DOM Elements
const els = {
  hudCanvas: document.getElementById("hudCanvas"),
  sourceVideo: document.getElementById("sourceVideo"),
  stageFrame: document.getElementById("stageFrame"),
  mesh3dCanvas: document.getElementById("mesh3dCanvas"),
  voiceCanvas: document.getElementById("voiceCanvas"),
  leftEyeCanvas: document.getElementById("leftEyeCanvas"),
  rightEyeCanvas: document.getElementById("rightEyeCanvas"),
  videoFileInput: document.getElementById("videoFileInput"),
  btnUpload: document.getElementById("btnUpload"),
  btnCamera: document.getElementById("btnCamera"),
  btnDemo: document.getElementById("btnDemo"),
  btnPlayPause: document.getElementById("btnPlayPause"),
  btnAiCheck: document.getElementById("btnAiCheck"),
  btnRecord: document.getElementById("btnRecord"),
  iconPause: document.getElementById("iconPause"),
  iconPlay: document.getElementById("iconPlay"),
  playPauseLabel: document.getElementById("playPauseLabel"),
  aiCheckLabel: document.getElementById("aiCheckLabel"),
  recordLabel: document.getElementById("recordLabel"),
  recBadge: document.getElementById("recBadge"),
  recTimer: document.getElementById("recTimer"),
  modePill: document.getElementById("modePill"),
  verdictBanner: document.getElementById("verdictBanner"),
  verdictBannerText: document.getElementById("verdictBannerText"),
  trackPill: document.getElementById("trackPill"),
  trackStatusText: document.getElementById("trackStatusText"),
  timecodePill: document.getElementById("timecodePill"),
  sourceTag: document.getElementById("sourceTag"),
  engineTag: document.getElementById("engineTag"),
  meshPtsBadge: document.getElementById("meshPtsBadge"),
  valFps: document.getElementById("valFps"),
  valBlinkRate: document.getElementById("valBlinkRate"),
  valEar: document.getElementById("valEar"),
  valMouth: document.getElementById("valMouth"),
  valSymm: document.getElementById("valSymm"),
  valJitter: document.getElementById("valJitter"),
  gaugeArc: document.getElementById("gaugeArc"),
  gaugePct: document.getElementById("gaugePct"),
  gaugeSub: document.getElementById("gaugeSub"),
  scoreSourceBadge: document.getElementById("scoreSourceBadge"),
  audioStatusBadge: document.getElementById("audioStatusBadge"),
  valDb: document.getElementById("valDb"),
  valPitch: document.getElementById("valPitch"),
  valClarity: document.getElementById("valClarity"),
  valPeak: document.getElementById("valPeak"),
  valSharpness: document.getElementById("valSharpness"),
  sharpnessFill: document.getElementById("sharpnessFill"),
  aiSourceBadge: document.getElementById("aiSourceBadge"),
  aiSummary: document.getElementById("aiSummary"),
  aiAnomaly: document.getElementById("aiAnomaly"),
  aiAnomalyText: document.getElementById("aiAnomalyText"),
  dashboard: document.getElementById("dashboard"),
  mobileTabs: document.getElementById("mobileTabs"),
  mgEarVal: document.getElementById("mgEarVal"),
  mgLipVal: document.getElementById("mgLipVal"),
  mgPitchVal: document.getElementById("mgPitchVal"),
  mgLoudVal: document.getElementById("mgLoudVal"),
  mgJitterVal: document.getElementById("mgJitterVal"),
  mgPoseVal: document.getElementById("mgPoseVal")
};

const microCanvases = {};
document.querySelectorAll(".mg-canvas").forEach((c) => {
  microCanvases[c.dataset.channel] = c;
});

// Offscreen helper canvas for sharpness/ROI sampling & keyframe capture
const sampleCanvas = document.createElement("canvas");
sampleCanvas.width = 96;
sampleCanvas.height = 96;
const sampleCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });

// Application State
const state = {
  mode: "demo", // "demo" | "video" | "camera"
  playing: true,
  startedAt: performance.now(),
  lastFrameTime: performance.now(),
  fps: 30,
  frameCount: 0,
  fpsAccum: 0,
  fpsLastUpdate: performance.now(),

  // MediaPipe FaceLandmarker
  faceLandmarker: null,
  landmarkerReady: false,
  landmarkerStatus: "LOADING",
  lastVideoTime: -1,
  lastLandmarks: null,
  prevLandmarks: null,
  faceLocked: false,

  // Media streams / URLs
  cameraStream: null,
  videoObjectUrl: null,
  uploadedFileName: "",

  // Web Audio
  audioCtx: null,
  analyser: null,
  mediaElemSource: null,
  cameraAudioSource: null,
  audioTimeData: null,
  audioFreqData: null,

  // Biometric telemetry
  blinkCount: 0,
  blinkActive: false,
  blinksPerMin: 15.2,
  eyeOpenAvg: 0.30,
  mouthOpenAvg: 0.14,
  symmetry: 94,
  meshJitter: 0.08,
  headYaw: 0,
  lipSyncCorr: 0.78,
  sharpness: 79,
  loudnessDb: -22,
  pitchHz: 142,
  clarity: 84,
  peak: 0.48,
  humanScore: 86,
  aiOverrideScore: null,
  aiVerdictLabel: null,
  aiBusy: false,

  // Rolling correlations
  mouthHist: [],
  audioHist: [],

  // History buffers for 6 micro-graphs (60 points each)
  history: {
    ear: new Array(60).fill(0.30),
    lip: new Array(60).fill(0.78),
    pitch: new Array(60).fill(142),
    loud: new Array(60).fill(-24),
    jitter: new Array(60).fill(0.08),
    pose: new Array(60).fill(0)
  },

  // Scrolling voice waveform history
  voiceWave: new Array(90).fill(0.15),

  // Recording
  mediaRecorder: null,
  recordedChunks: [],
  recording: false,
  recStartMs: 0,

  // Demo procedural state
  demoPhase: 0,
  demoBlinkTimer: 0
};

// Utility: Resize canvas to match CSS display size cleanly
function syncCanvasSize(canvas, maxDpr = 1.5) {
  const rect = canvas.getBoundingClientRect();
  if (rect.width < 2 || rect.height < 2) return false;
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  const targetW = Math.round(rect.width * dpr);
  const targetH = Math.round(rect.height * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  return true;
}

function dist2D(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function pushHistory(arr, val) {
  arr.push(val);
  if (arr.length > 60) arr.shift();
}

// ============================================================
// MEDIAPIPE FACE LANDMARKER INITIALIZATION (ASYNC, NON-BLOCKING)
// ============================================================
async function initFaceLandmarker() {
  try {
    els.engineTag.textContent = "MESH ENGINE: LOADING WASM";
    const vision = await import(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/vision_bundle.mjs"
    );
    const { FaceLandmarker, FilesetResolver } = vision;
    const filesetResolver = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm"
    );

    const modelAssetPath =
      "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

    try {
      state.faceLandmarker = await FaceLandmarker.createFromOptions(filesetResolver, {
        baseOptions: { modelAssetPath, delegate: "GPU" },
        runningMode: "VIDEO",
        numFaces: 1,
        outputFaceBlendshapes: false
      });
      state.landmarkerStatus = "468-PT GPU";
    } catch (_gpuErr) {
      state.faceLandmarker = await FaceLandmarker.createFromOptions(filesetResolver, {
        baseOptions: { modelAssetPath, delegate: "CPU" },
        runningMode: "VIDEO",
        numFaces: 1,
        outputFaceBlendshapes: false
      });
      state.landmarkerStatus = "468-PT CPU";
    }

    state.landmarkerReady = true;
    els.engineTag.textContent = `MESH ENGINE: ${state.landmarkerStatus} READY`;
  } catch (_err) {
    state.landmarkerReady = false;
    state.landmarkerStatus = "FALLBACK";
    els.engineTag.textContent = "MESH ENGINE: FALLBACK ACTIVE";
  }
}

// ============================================================
// WEB AUDIO API ENGINE (REAL VIDEO / CAMERA AUDIO ANALYSIS)
// ============================================================
function ensureAudioContext() {
  if (!state.audioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    state.audioCtx = new AudioCtx();
    state.analyser = state.audioCtx.createAnalyser();
    state.analyser.fftSize = 1024;
    state.analyser.smoothingTimeConstant = 0.78;
    state.audioTimeData = new Float32Array(state.analyser.fftSize);
    state.audioFreqData = new Uint8Array(state.analyser.frequencyBinCount);
  }
  if (state.audioCtx.state === "suspended") {
    state.audioCtx.resume().catch(() => {});
  }
  return state.audioCtx;
}

function attachVideoAudio() {
  const ctx = ensureAudioContext();
  if (!ctx) return;
  try {
    if (!state.mediaElemSource) {
      state.mediaElemSource = ctx.createMediaElementSource(els.sourceVideo);
      state.mediaElemSource.connect(state.analyser);
      state.analyser.connect(ctx.destination);
    }
    els.sourceVideo.muted = false;
    els.audioStatusBadge.textContent = "LIVE VIDEO AUDIO";
  } catch (_err) {
    els.audioStatusBadge.textContent = "VIDEO AUDIO";
  }
}

function attachCameraAudio(stream) {
  const ctx = ensureAudioContext();
  if (!ctx) return;
  try {
    if (state.cameraAudioSource) {
      state.cameraAudioSource.disconnect();
      state.cameraAudioSource = null;
    }
    if (stream.getAudioTracks().length > 0) {
      state.cameraAudioSource = ctx.createMediaStreamSource(stream);
      state.cameraAudioSource.connect(state.analyser);
      els.audioStatusBadge.textContent = "LIVE MIC AUDIO";
    } else {
      els.audioStatusBadge.textContent = "NO MIC TRACK";
    }
  } catch (_err) {
    els.audioStatusBadge.textContent = "MIC STANDBY";
  }
}

function detectPitchAutocorr(buf, sampleRate) {
  let rms = 0;
  for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / buf.length);
  if (rms < 0.012) return 0;

  let bestOffset = -1;
  let bestCorr = 0;
  const minLag = Math.floor(sampleRate / 380);
  const maxLag = Math.min(buf.length - 1, Math.floor(sampleRate / 70));

  for (let lag = minLag; lag <= maxLag; lag++) {
    let corr = 0;
    for (let i = 0; i < buf.length - lag; i++) {
      corr += buf[i] * buf[i + lag];
    }
    if (corr > bestCorr) {
      bestCorr = corr;
      bestOffset = lag;
    }
  }
  if (bestOffset > 0 && bestCorr > 0.01) {
    return sampleRate / bestOffset;
  }
  return 0;
}

function updateRealAudio() {
  if (!state.analyser || !state.audioTimeData) return;
  state.analyser.getFloatTimeDomainData(state.audioTimeData);
  state.analyser.getByteFrequencyData(state.audioFreqData);

  let sumSq = 0;
  let peak = 0;
  for (let i = 0; i < state.audioTimeData.length; i++) {
    const v = Math.abs(state.audioTimeData[i]);
    sumSq += v * v;
    if (v > peak) peak = v;
  }
  const rms = Math.sqrt(sumSq / state.audioTimeData.length);
  const db = rms > 0.0001 ? 20 * Math.log10(rms) : -60;
  state.loudnessDb = state.loudnessDb * 0.7 + clamp(db, -60, 0) * 0.3;
  state.peak = state.peak * 0.7 + clamp(peak, 0, 1) * 0.3;

  const detectedPitch = detectPitchAutocorr(
    state.audioTimeData,
    state.audioCtx ? state.audioCtx.sampleRate : 44100
  );
  if (detectedPitch > 65 && detectedPitch < 420) {
    state.pitchHz = state.pitchHz * 0.72 + detectedPitch * 0.28;
  }

  // Spectral clarity (ratio of voice band 80Hz-3400Hz energy vs total)
  let voiceBand = 0;
  let totalBand = 1;
  const binHz = (state.audioCtx ? state.audioCtx.sampleRate : 44100) / state.analyser.fftSize;
  for (let i = 1; i < state.audioFreqData.length; i++) {
    const val = state.audioFreqData[i];
    totalBand += val;
    const hz = i * binHz;
    if (hz >= 85 && hz <= 3400) voiceBand += val;
  }
  const rawClarity = clamp((voiceBand / totalBand) * 115, 18, 98);
  state.clarity = state.clarity * 0.8 + rawClarity * 0.2;

  const normAmp = clamp(rms * 4.2, 0.03, 1);
  state.voiceWave.push(normAmp);
  if (state.voiceWave.length > 90) state.voiceWave.shift();
}

// ============================================================
// BIOMETRIC METRICS FROM 468-PT LANDMARKS
// ============================================================
function computeBiometrics(lm, dtSec) {
  // Left Eye EAR: 33 (outer), 133 (inner), 159/145 & 158/153
  const lEar =
    (dist2D(lm[159], lm[145]) + dist2D(lm[158], lm[153])) /
    (2 * Math.max(0.001, dist2D(lm[33], lm[133])));
  // Right Eye EAR: 362 (inner), 263 (outer), 386/374 & 385/380
  const rEar =
    (dist2D(lm[386], lm[374]) + dist2D(lm[385], lm[380])) /
    (2 * Math.max(0.001, dist2D(lm[362], lm[263])));
  const ear = clamp((lEar + rEar) * 0.5, 0.05, 0.55);
  state.eyeOpenAvg = state.eyeOpenAvg * 0.7 + ear * 0.3;

  // Blink detection
  if (ear < 0.205 && !state.blinkActive) {
    state.blinkActive = true;
    state.blinkCount += 1;
  } else if (ear > 0.235 && state.blinkActive) {
    state.blinkActive = false;
  }
  const elapsedMin = Math.max(0.18, (performance.now() - state.startedAt) / 60000);
  const measuredRate = state.blinkCount / elapsedMin;
  state.blinksPerMin =
    state.blinkCount > 0 ? clamp(measuredRate, 2, 48) : state.blinksPerMin * 0.98 + 12 * 0.02;

  // Mouth Openness (MAR): inner lip top 13, bottom 14, corners 78 & 308
  const mar = dist2D(lm[13], lm[14]) / Math.max(0.001, dist2D(lm[78], lm[308]));
  state.mouthOpenAvg = state.mouthOpenAvg * 0.65 + clamp(mar, 0, 0.85) * 0.35;

  // Facial Symmetry % (compare left/right distances to nose bridge 1)
  const nose = lm[1];
  const lCheek = dist2D(nose, lm[234]);
  const rCheek = dist2D(nose, lm[454]);
  const lEyeDist = dist2D(nose, lm[33]);
  const rEyeDist = dist2D(nose, lm[263]);
  const sym1 = 1 - Math.abs(lCheek - rCheek) / Math.max(0.001, lCheek + rCheek);
  const sym2 = 1 - Math.abs(lEyeDist - rEyeDist) / Math.max(0.001, lEyeDist + rEyeDist);
  state.symmetry = state.symmetry * 0.8 + clamp(((sym1 + sym2) * 0.5) * 100, 62, 99) * 0.2;

  // Head Pose Yaw (degrees approx)
  const yawRaw = ((lCheek - rCheek) / Math.max(0.001, lCheek + rCheek)) * 90;
  state.headYaw = state.headYaw * 0.75 + clamp(yawRaw, -45, 45) * 0.25;

  // Mesh Jitter (normalized landmark displacement vs inter-ocular distance)
  if (state.prevLandmarks && state.prevLandmarks.length >= 468) {
    const iod = Math.max(0.02, dist2D(lm[33], lm[263]));
    const sampleIdx = [1, 33, 133, 263, 362, 61, 291, 152, 10, 234, 454];
    let diffSum = 0;
    for (const idx of sampleIdx) {
      diffSum += dist2D(lm[idx], state.prevLandmarks[idx]);
    }
    const avgMove = (diffSum / sampleIdx.length) / iod;
    const normJitter = clamp(avgMove * (1 / Math.max(0.016, dtSec)) * 0.08, 0.01, 0.95);
    state.meshJitter = state.meshJitter * 0.82 + normJitter * 0.18;
  }
  state.prevLandmarks = lm.map((p) => ({ x: p.x, y: p.y, z: p.z || 0 }));

  // Lip-to-audio correlation
  const audioEnv = clamp((state.loudnessDb + 58) / 52, 0, 1);
  state.mouthHist.push(state.mouthOpenAvg);
  state.audioHist.push(audioEnv);
  if (state.mouthHist.length > 45) {
    state.mouthHist.shift();
    state.audioHist.shift();
  }
  if (state.mouthHist.length >= 12) {
    let mMean = 0, aMean = 0;
    for (let i = 0; i < state.mouthHist.length; i++) {
      mMean += state.mouthHist[i];
      aMean += state.audioHist[i];
    }
    mMean /= state.mouthHist.length;
    aMean /= state.audioHist.length;
    let num = 0, dM = 0, dA = 0;
    for (let i = 0; i < state.mouthHist.length; i++) {
      const dm = state.mouthHist[i] - mMean;
      const da = state.audioHist[i] - aMean;
      num += dm * da;
      dM += dm * dm;
      dA += da * da;
    }
    if (dM > 1e-6 && dA > 1e-6) {
      const r = num / Math.sqrt(dM * dA);
      const mapped = clamp(0.55 + r * 0.42, 0.15, 0.97);
      state.lipSyncCorr = state.lipSyncCorr * 0.88 + mapped * 0.12;
    }
  }

  // Compute live Human Authenticity Score
  let liveScore = 84;
  if (state.blinksPerMin < 4 || state.blinksPerMin > 36) liveScore -= 12;
  if (state.meshJitter > 0.34) liveScore -= 18;
  if (state.loudnessDb > -42 && state.lipSyncCorr < 0.38) liveScore -= 14;
  if (state.sharpness < 32) liveScore -= 8;
  if (state.symmetry > 84 && state.symmetry < 98) liveScore += 5;

  const targetScore =
    state.aiOverrideScore !== null
      ? state.aiOverrideScore * 0.7 + liveScore * 0.3
      : liveScore;
  state.humanScore = state.humanScore * 0.92 + clamp(targetScore, 10, 98) * 0.08;
}

function measureSharpnessFromSource(source, lm) {
  try {
    const sw = source.videoWidth || source.width;
    const sh = source.videoHeight || source.height;
    if (!sw || !sh || !lm) return;

    const minX = clamp(lm[234].x * sw, 0, sw - 20);
    const maxX = clamp(lm[454].x * sw, minX + 20, sw);
    const minY = clamp(lm[10].y * sh, 0, sh - 20);
    const maxY = clamp(lm[152].y * sh, minY + 20, sh);

    sampleCtx.drawImage(source, minX, minY, maxX - minX, maxY - minY, 0, 0, 48, 48);
    const img = sampleCtx.getImageData(0, 0, 48, 48).data;
    let gradSum = 0;
    for (let y = 1; y < 47; y += 2) {
      for (let x = 1; x < 47; x += 2) {
        const i = (y * 48 + x) * 4;
        const c = img[i] * 0.3 + img[i + 1] * 0.59 + img[i + 2] * 0.11;
        const r = img[i + 4] * 0.3 + img[i + 5] * 0.59 + img[i + 6] * 0.11;
        const d = img[i + 48 * 4] * 0.3 + img[i + 48 * 4 + 1] * 0.59 + img[i + 48 * 4 + 2] * 0.11;
        gradSum += Math.abs(c - r) + Math.abs(c - d);
      }
    }
    const avgGrad = gradSum / (23 * 23);
    const sharp = clamp(avgGrad * 3.1, 22, 97);
    state.sharpness = state.sharpness * 0.85 + sharp * 0.15;
  } catch (_err) {
    // Ignore tainted canvas / transient errors
  }
}

// ============================================================
// DRAWING: 468-PT FACE MESH + SOLAR GOLD PUPIL TRACKERS
// ============================================================
function drawFaceMeshOverlay(ctx, lm, dx, dy, dw, dh) {
  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  // 1. Subtle structural wireframe contours
  const drawChain = (indices, strokeStyle, lineWidth) => {
    ctx.beginPath();
    for (let i = 0; i < indices.length; i++) {
      const p = lm[indices[i]];
      if (!p) continue;
      const x = dx + p.x * dw;
      const y = dy + p.y * dh;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  };

  drawChain(CONTOURS.silhouette, "rgba(248, 250, 252, 0.38)", 1.0);
  drawChain(CONTOURS.cheekLeft, "rgba(96, 165, 250, 0.28)", 0.8);
  drawChain(CONTOURS.cheekRight, "rgba(96, 165, 250, 0.28)", 0.8);
  drawChain(CONTOURS.foreheadCross, "rgba(96, 165, 250, 0.28)", 0.8);
  drawChain(CONTOURS.leftBrow, "rgba(248, 250, 252, 0.55)", 1.1);
  drawChain(CONTOURS.rightBrow, "rgba(248, 250, 252, 0.55)", 1.1);
  drawChain(CONTOURS.leftEye, "rgba(248, 250, 252, 0.78)", 1.2);
  drawChain(CONTOURS.rightEye, "rgba(248, 250, 252, 0.78)", 1.2);
  drawChain(CONTOURS.noseBridge, "rgba(248, 250, 252, 0.52)", 1.0);
  drawChain(CONTOURS.noseWing, "rgba(248, 250, 252, 0.45)", 0.9);
  drawChain(CONTOURS.lipsOuter, "rgba(248, 250, 252, 0.72)", 1.15);
  drawChain(CONTOURS.lipsInner, "rgba(251, 191, 36, 0.55)", 0.9);

  // 2. Crisp white 468-point facial landmark dots
  ctx.fillStyle = "rgba(248, 250, 252, 0.82)";
  const count = Math.min(468, lm.length);
  for (let i = 0; i < count; i += 2) {
    const p = lm[i];
    const x = dx + p.x * dw;
    const y = dy + p.y * dh;
    ctx.fillRect(x - 0.9, y - 0.9, 1.8, 1.8);
  }

  // 3. Solid Solar-Gold Pupil Trackers (MediaPipe iris centers 468 & 473, fallback to eye midpoints)
  const leftIris =
    lm[468] || {
      x: (lm[33].x + lm[133].x) * 0.5,
      y: (lm[159].y + lm[145].y) * 0.5
    };
  const rightIris =
    lm[473] || {
      x: (lm[362].x + lm[263].x) * 0.5,
      y: (lm[386].y + lm[374].y) * 0.5
    };

  for (const iris of [leftIris, rightIris]) {
    const ix = dx + iris.x * dw;
    const iy = dy + iris.y * dh;

    // Outer targeting ring
    ctx.beginPath();
    ctx.arc(ix, iy, 8.5, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(251, 191, 36, 0.75)";
    ctx.lineWidth = 1.25;
    ctx.stroke();

    // Fine crosshair ticks
    ctx.beginPath();
    ctx.moveTo(ix - 13, iy);
    ctx.lineTo(ix - 5, iy);
    ctx.moveTo(ix + 5, iy);
    ctx.lineTo(ix + 13, iy);
    ctx.moveTo(ix, iy - 13);
    ctx.lineTo(ix, iy - 5);
    ctx.moveTo(ix, iy + 5);
    ctx.lineTo(ix, iy + 13);
    ctx.strokeStyle = "rgba(251, 191, 36, 0.65)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Solid solar-gold pupil core
    ctx.beginPath();
    ctx.arc(ix, iy, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.gold;
    ctx.shadowColor = COLORS.gold;
    ctx.shadowBlur = 10;
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  // 4. Subtle biometric face bounding corners
  const xMin = dx + lm[234].x * dw - 14;
  const xMax = dx + lm[454].x * dw + 14;
  const yMin = dy + lm[10].y * dh - 16;
  const yMax = dy + lm[152].y * dh + 14;
  const bLen = 14;
  ctx.strokeStyle = "rgba(59, 130, 246, 0.65)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  // TL
  ctx.moveTo(xMin, yMin + bLen); ctx.lineTo(xMin, yMin); ctx.lineTo(xMin + bLen, yMin);
  // TR
  ctx.moveTo(xMax - bLen, yMin); ctx.lineTo(xMax, yMin); ctx.lineTo(xMax, yMin + bLen);
  // BL
  ctx.moveTo(xMin, yMax - bLen); ctx.lineTo(xMin, yMax); ctx.lineTo(xMin + bLen, yMax);
  // BR
  ctx.moveTo(xMax - bLen, yMax); ctx.lineTo(xMax, yMax); ctx.lineTo(xMax, yMax - bLen);
  ctx.stroke();

  ctx.restore();
}

// ============================================================
// INTERACTIVE DEMO MODE (PROCEDURAL FACE + AUDIO SIMULATION)
// ============================================================
function renderDemoStage(ctx, w, h, t) {
  // Deep forensic studio backdrop
  const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  bgGrad.addColorStop(0, "#121d33");
  bgGrad.addColorStop(0.55, "#090f1c");
  bgGrad.addColorStop(1, "#04060b");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle cobalt HUD radar grid
  ctx.strokeStyle = "rgba(59, 130, 246, 0.08)";
  ctx.lineWidth = 1;
  const step = Math.max(28, Math.round(w / 22));
  for (let x = step; x < w; x += step) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let y = step; y < h; y += step) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  // Animated subject parameters
  const yaw = Math.sin(t * 0.65) * 0.14;
  const pitch = Math.sin(t * 0.45) * 0.05;
  const blinkWave = Math.sin(t * 1.9);
  const isBlink = blinkWave > 0.96;
  const ear = isBlink ? 0.11 : 0.30 + Math.sin(t * 0.9) * 0.025;
  const speak = Math.max(0, Math.sin(t * 3.8) * Math.sin(t * 1.3));
  const mouthOpen = 0.06 + speak * 0.24;

  // Update demo telemetry
  state.faceLocked = true;
  state.eyeOpenAvg = ear;
  state.mouthOpenAvg = mouthOpen;
  state.headYaw = yaw * 65;
  state.symmetry = 93.4 + Math.sin(t * 0.5) * 1.4;
  state.meshJitter = 0.075 + Math.abs(Math.sin(t * 2.1)) * 0.04;
  state.lipSyncCorr = 0.81 + Math.sin(t * 0.8) * 0.06;
  state.sharpness = 82 + Math.sin(t * 0.6) * 3;
  state.loudnessDb = -36 + speak * 22 + Math.sin(t * 7.5) * 2.5;
  state.pitchHz = 128 + speak * 42 + Math.sin(t * 3.1) * 9;
  state.clarity = 84 + Math.sin(t * 1.1) * 5;
  state.peak = clamp(0.18 + speak * 0.62, 0.08, 0.92);
  state.blinksPerMin = 15.2 + Math.sin(t * 0.25) * 1.1;

  const targetDemoScore = state.aiOverrideScore !== null ? state.aiOverrideScore : 87 + Math.sin(t * 0.4) * 2.5;
  state.humanScore = state.humanScore * 0.92 + targetDemoScore * 0.08;

  state.voiceWave.push(clamp(0.1 + speak * 0.72 + Math.abs(Math.sin(t * 11)) * 0.12, 0.05, 0.96));
  if (state.voiceWave.length > 90) state.voiceWave.shift();

  // Draw stylized holographic human head + 468-like wireframe
  const cx = w * 0.5 + yaw * w * 0.05;
  const cy = h * 0.49 + pitch * h * 0.04;
  const rx = Math.min(w * 0.165, h * 0.25);
  const ry = rx * 1.32;

  // Soft obsidian/cobalt bust silhouette
  ctx.save();
  const bustGrad = ctx.createRadialGradient(cx, cy - ry * 0.15, rx * 0.1, cx, cy, ry * 1.25);
  bustGrad.addColorStop(0, "rgba(59, 130, 246, 0.22)");
  bustGrad.addColorStop(0.65, "rgba(15, 23, 42, 0.65)");
  bustGrad.addColorStop(1, "rgba(5, 7, 12, 0)");
  ctx.fillStyle = bustGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx * 1.06, ry * 1.04, 0, 0, Math.PI * 2);
  ctx.fill();

  // Geodesic latitude/longitude wireframe lines
  ctx.strokeStyle = "rgba(248, 250, 252, 0.28)";
  ctx.lineWidth = 0.95;
  for (let lat = -4; lat <= 4; lat++) {
    const frac = lat / 5;
    const yPos = cy + frac * ry * 0.92;
    const rowW = Math.sqrt(Math.max(0.05, 1 - frac * frac)) * rx;
    ctx.beginPath();
    ctx.ellipse(cx, yPos, rowW, rowW * 0.16, 0, 0, Math.PI);
    ctx.stroke();
  }
  for (let lon = -3; lon <= 3; lon++) {
    const offset = (lon / 3.5 + yaw * 0.8) * rx;
    ctx.beginPath();
    ctx.moveTo(cx + offset * 0.35, cy - ry);
    ctx.quadraticCurveTo(cx + offset * 1.15, cy, cx + offset * 0.28, cy + ry);
    ctx.stroke();
  }

  // Outer jaw / face contour
  ctx.strokeStyle = "rgba(248, 250, 252, 0.62)";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Dense white landmark dots across face mesh
  ctx.fillStyle = "rgba(248, 250, 252, 0.85)";
  for (let ring = -6; ring <= 6; ring++) {
    const yf = ring / 6.5;
    const rw = Math.sqrt(Math.max(0.04, 1 - yf * yf)) * rx;
    const pts = Math.max(5, Math.round(13 * Math.sqrt(Math.max(0.1, 1 - yf * yf))));
    for (let j = 0; j < pts; j++) {
      const xf = (j / (pts - 1)) * 2 - 1;
      const px = cx + xf * rw + yaw * rx * 0.22 * (1 - Math.abs(xf));
      const py = cy + yf * ry;
      ctx.fillRect(px - 1, py - 1, 2, 2);
    }
  }

  // Eyebrows
  const eyeY = cy - ry * 0.14;
  const eyeSep = rx * 0.42;
  const gazeX = Math.sin(t * 1.1) * rx * 0.045;
  const lEyeX = cx - eyeSep + yaw * rx * 0.35;
  const rEyeX = cx + eyeSep + yaw * rx * 0.35;

  ctx.strokeStyle = "rgba(248, 250, 252, 0.78)";
  ctx.lineWidth = 1.4;
  for (const ex of [lEyeX, rEyeX]) {
    ctx.beginPath();
    ctx.moveTo(ex - rx * 0.18, eyeY - ry * 0.14);
    ctx.quadraticCurveTo(ex, eyeY - ry * 0.20, ex + rx * 0.18, eyeY - ry * 0.13);
    ctx.stroke();

    // Eye contour
    const eyeH = Math.max(1.5, ear * ry * 0.26);
    ctx.beginPath();
    ctx.ellipse(ex, eyeY, rx * 0.16, eyeH, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Solar gold pupil tracker
    const px = ex + gazeX;
    ctx.beginPath();
    ctx.arc(px, eyeY, 9, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(251, 191, 36, 0.78)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(px, eyeY, 3.8, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.gold;
    ctx.shadowColor = COLORS.gold;
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(248, 250, 252, 0.78)";
  }

  // Nose bridge
  const noseX = cx + yaw * rx * 0.45;
  ctx.beginPath();
  ctx.moveTo(noseX, eyeY - ry * 0.06);
  ctx.lineTo(noseX, cy + ry * 0.18);
  ctx.lineTo(noseX - rx * 0.12, cy + ry * 0.22);
  ctx.moveTo(noseX, cy + ry * 0.18);
  ctx.lineTo(noseX + rx * 0.12, cy + ry * 0.22);
  ctx.strokeStyle = "rgba(248, 250, 252, 0.65)";
  ctx.lineWidth = 1.15;
  ctx.stroke();

  // Lips
  const mouthY = cy + ry * 0.44;
  const mouthW = rx * 0.34;
  const mouthH = Math.max(2, mouthOpen * ry * 0.28);
  ctx.beginPath();
  ctx.ellipse(cx + yaw * rx * 0.32, mouthY, mouthW, mouthH, 0, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(248, 250, 252, 0.8)";
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx + yaw * rx * 0.32, mouthY, mouthW * 0.72, mouthH * 0.55, 0, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(251, 191, 36, 0.6)";
  ctx.lineWidth = 1;
  ctx.stroke();

  // Biometric bounding brackets
  const bx1 = cx - rx * 1.18, bx2 = cx + rx * 1.18;
  const by1 = cy - ry * 1.12, by2 = cy + ry * 1.12;
  const bl = 16;
  ctx.strokeStyle = COLORS.cobaltBright;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(bx1, by1 + bl); ctx.lineTo(bx1, by1); ctx.lineTo(bx1 + bl, by1);
  ctx.moveTo(bx2 - bl, by1); ctx.lineTo(bx2, by1); ctx.lineTo(bx2, by1 + bl);
  ctx.moveTo(bx1, by2 - bl); ctx.lineTo(bx1, by2); ctx.lineTo(bx1 + bl, by2);
  ctx.moveTo(bx2 - bl, by2); ctx.lineTo(bx2, by2); ctx.lineTo(bx2, by2 - bl);
  ctx.stroke();

  ctx.restore();

  // Render procedural eye crops in demo mode
  drawDemoEyeCrop(els.leftEyeCanvas, gazeX / rx, ear);
  drawDemoEyeCrop(els.rightEyeCanvas, gazeX / rx, ear);
}

function drawDemoEyeCrop(canvas, gazeNorm, ear) {
  if (!syncCanvasSize(canvas, 1.5)) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;
  ctx.fillStyle = "#060a12";
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.5;
  const ew = w * 0.38;
  const eh = Math.max(3, ear * h * 0.95);

  ctx.strokeStyle = "rgba(248, 250, 252, 0.75)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(cx, cy, ew, eh, 0, 0, Math.PI * 2);
  ctx.stroke();

  const px = cx + gazeNorm * w * 0.85;
  ctx.fillStyle = "rgba(59, 130, 246, 0.45)";
  ctx.beginPath();
  ctx.arc(px, cy, Math.min(ew * 0.34, eh * 0.85), 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = COLORS.gold;
  ctx.beginPath();
  ctx.arc(px, cy, Math.max(2.5, Math.min(ew * 0.16, eh * 0.45)), 0, Math.PI * 2);
  ctx.fill();

  drawEyeCrosshair(ctx, w, h, px, cy);
}

function drawEyeCrosshair(ctx, w, h, tx, ty) {
  ctx.strokeStyle = "rgba(251, 191, 36, 0.55)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(tx, 0); ctx.lineTo(tx, h);
  ctx.moveTo(0, ty); ctx.lineTo(w, ty);
  ctx.stroke();
}

function drawRealEyeCrop(canvas, video, lm, cornerA, cornerB, topPt, botPt, irisIdx) {
  if (!syncCanvasSize(canvas, 1.5)) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;
  const vw = video.videoWidth, vh = video.videoHeight;
  if (!vw || !vh || !lm) return;

  const cx = ((lm[cornerA].x + lm[cornerB].x) * 0.5) * vw;
  const cy = ((lm[topPt].y + lm[botPt].y) * 0.5) * vh;
  const eyeW = Math.max(24, Math.abs(lm[cornerB].x - lm[cornerA].x) * vw * 1.9);
  const eyeH = eyeW * (h / Math.max(1, w));

  ctx.fillStyle = "#05070c";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(
    video,
    clamp(cx - eyeW * 0.5, 0, vw - eyeW),
    clamp(cy - eyeH * 0.5, 0, vh - eyeH),
    eyeW,
    eyeH,
    0,
    0,
    w,
    h
  );

  // Overlay solar-gold gaze crosshair on pupil
  const iris = lm[irisIdx] || { x: cx / vw, y: cy / vh };
  const relX = clamp(((iris.x * vw - (cx - eyeW * 0.5)) / eyeW) * w, 4, w - 4);
  const relY = clamp(((iris.y * vh - (cy - eyeH * 0.5)) / eyeH) * h, 4, h - 4);
  drawEyeCrosshair(ctx, w, h, relX, relY);

  ctx.beginPath();
  ctx.arc(relX, relY, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.gold;
  ctx.fill();
}

// ============================================================
// RIGHT PANEL CANVASES: 3D MESH, VOICE WAVEFORM, 6 SPARKLINES
// ============================================================
function draw3DMeshPanel(t) {
  const canvas = els.mesh3dCanvas;
  if (!syncCanvasSize(canvas, 1.5)) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;

  ctx.fillStyle = COLORS.obsidian;
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.5;
  const rot = t * 0.75;
  const cosR = Math.cos(rot);
  const sinR = Math.sin(rot);

  if (state.mode !== "demo" && state.lastLandmarks && state.lastLandmarks.length >= 468) {
    // Project real 3D MediaPipe landmarks with smooth orbital rotation
    const lm = state.lastLandmarks;
    const anchor = lm[1];
    const scale = Math.min(w, h) * 1.95;

    ctx.fillStyle = "rgba(96, 165, 250, 0.85)";
    for (let i = 0; i < 468; i += 3) {
      const p = lm[i];
      const dx = p.x - anchor.x;
      const dy = p.y - anchor.y;
      const dz = (p.z || 0) - (anchor.z || 0);
      const rx = dx * cosR - dz * sinR;
      const sx = cx + rx * scale;
      const sy = cy + dy * scale;
      ctx.fillRect(sx - 0.9, sy - 0.9, 1.8, 1.8);
    }

    // Highlight eye/lip landmarks in solar gold
    ctx.fillStyle = COLORS.gold;
    for (const idx of [33, 133, 263, 362, 61, 291, 13, 14, 1]) {
      const p = lm[idx];
      const dx = p.x - anchor.x;
      const dy = p.y - anchor.y;
      const dz = (p.z || 0) - (anchor.z || 0);
      const rx = dx * cosR - dz * sinR;
      ctx.fillRect(cx + rx * scale - 1.5, cy + dy * scale - 1.5, 3, 3);
    }
  } else {
    // Procedural rotating 3D head mesh
    const r = Math.min(w, h) * 0.36;
    ctx.strokeStyle = "rgba(59, 130, 246, 0.45)";
    ctx.lineWidth = 1;

    for (let lat = -3; lat <= 3; lat++) {
      const phi = (lat / 4) * (Math.PI * 0.46);
      const y = cy + Math.sin(phi) * r * 1.18;
      const rad = Math.cos(phi) * r * 0.88;
      ctx.beginPath();
      ctx.ellipse(cx, y, rad, rad * 0.22, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (let lon = 0; lon < 6; lon++) {
      const theta = (lon / 6) * Math.PI + rot;
      ctx.beginPath();
      for (let s = 0; s <= 18; s++) {
        const a = (s / 18) * Math.PI * 2;
        const px = Math.cos(a) * Math.cos(theta) * r * 0.88;
        const py = Math.sin(a) * r * 1.18;
        if (s === 0) ctx.moveTo(cx + px, cy + py);
        else ctx.lineTo(cx + px, cy + py);
      }
      ctx.stroke();
    }

    // Gold axis points
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.arc(cx - r * 0.28 * Math.cos(rot * 0.5), cy - r * 0.14, 2.5, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.28 * Math.cos(rot * 0.5), cy - r * 0.14, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawVoicePanel() {
  const canvas = els.voiceCanvas;
  if (!syncCanvasSize(canvas, 1.5)) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;

  ctx.fillStyle = COLORS.obsidian;
  ctx.fillRect(0, 0, w, h);

  // Midline grid
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.5);
  ctx.lineTo(w, h * 0.5);
  ctx.stroke();

  // Scrolling symmetrical voice waveform bars in Cobalt & Solar Gold
  const bars = state.voiceWave;
  const barW = w / bars.length;
  for (let i = 0; i < bars.length; i++) {
    const v = bars[i];
    const bh = Math.max(2, v * h * 0.84);
    const x = i * barW;
    const y = (h - bh) * 0.5;
    ctx.fillStyle = v > 0.62 ? COLORS.gold : v > 0.32 ? COLORS.cobaltBright : COLORS.cobalt;
    ctx.fillRect(x + 0.5, y, Math.max(1.5, barW - 1.5), bh);
  }
}

function drawMicroGraphs() {
  const specs = [
    { key: "ear", min: 0.05, max: 0.45, color: COLORS.gold },
    { key: "lip", min: 0, max: 1, color: COLORS.cobaltBright },
    { key: "pitch", min: 70, max: 260, color: COLORS.gold },
    { key: "loud", min: -60, max: 0, color: COLORS.cobaltBright },
    { key: "jitter", min: 0, max: 0.55, color: COLORS.copperBright },
    { key: "pose", min: -35, max: 35, color: COLORS.cobaltBright }
  ];

  for (const s of specs) {
    const canvas = microCanvases[s.key];
    if (!canvas || !syncCanvasSize(canvas, 1.5)) continue;
    const ctx = canvas.getContext("2d");
    const w = canvas.width, h = canvas.height;
    const data = state.history[s.key];

    ctx.fillStyle = COLORS.obsidian;
    ctx.fillRect(0, 0, w, h);

    // Subtle baseline
    ctx.strokeStyle = "rgba(59, 130, 246, 0.14)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.5);
    ctx.lineTo(w, h * 0.5);
    ctx.stroke();

    // Sparkline curve
    ctx.beginPath();
    for (let i = 0; i < data.length; i++) {
      const norm = clamp((data[i] - s.min) / (s.max - s.min), 0.05, 0.95);
      const x = (i / (data.length - 1)) * w;
      const y = h - norm * h;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Subtle area fill
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle =
      s.color === COLORS.gold
        ? "rgba(251, 191, 36, 0.12)"
        : s.color === COLORS.copperBright
        ? "rgba(249, 115, 22, 0.14)"
        : "rgba(59, 130, 246, 0.13)";
    ctx.fill();
  }
}

// ============================================================
// UI TELEMETRY SYNC
// ============================================================
function updateDomReadouts(now) {
  const score = Math.round(state.humanScore);
  const label =
    state.aiVerdictLabel ||
    (score >= 70 ? "LIKELY REAL" : score >= 45 ? "UNCERTAIN" : "SYNTHETIC RISK");

  // Gauge arc (circumference = 2 * PI * 48 = 301.59)
  const circ = 301.59;
  const offset = circ * (1 - score / 100);
  els.gaugeArc.style.strokeDashoffset = offset.toFixed(1);
  els.gaugePct.textContent = `${score}%`;
  els.gaugeSub.textContent = label;

  const isRisk = score < 45;
  const isMid = score >= 45 && score < 70;
  const arcColor = isRisk ? COLORS.copperBright : isMid ? COLORS.cobaltBright : COLORS.gold;
  els.gaugeArc.style.stroke = arcColor;
  els.gaugePct.style.color = arcColor;

  els.verdictBanner.classList.remove("state-gold", "state-cobalt", "state-copper");
  els.verdictBanner.classList.add(isRisk ? "state-copper" : isMid ? "state-cobalt" : "state-gold");
  els.verdictBannerText.textContent = isRisk
    ? `SYNTHETIC RISK ${score}%`
    : `HUMAN ${score}%`;

  // Face metrics
  els.valFps.textContent = String(Math.round(state.fps));
  els.valBlinkRate.textContent = state.blinksPerMin.toFixed(1);
  els.valEar.textContent = state.eyeOpenAvg.toFixed(2);
  els.valMouth.textContent = state.mouthOpenAvg.toFixed(2);
  els.valSymm.textContent = `${Math.round(state.symmetry)}%`;
  els.valJitter.textContent = state.meshJitter.toFixed(2);
  els.meshPtsBadge.textContent = state.faceLocked ? "468 PTS" : "NO FACE";

  // Voice metrics
  els.valDb.textContent = `${Math.round(state.loudnessDb)} dB`;
  els.valPitch.textContent = `${Math.round(state.pitchHz)} Hz`;
  els.valClarity.textContent = `${Math.round(state.clarity)}%`;
  els.valPeak.textContent = state.peak.toFixed(2);

  // Micro-graph headers
  els.mgEarVal.textContent = state.eyeOpenAvg.toFixed(2);
  els.mgLipVal.textContent = `${Math.round(state.lipSyncCorr * 100)}%`;
  els.mgPitchVal.textContent = `${Math.round(state.pitchHz)}Hz`;
  els.mgLoudVal.textContent = `${Math.round(state.loudnessDb)}dB`;
  els.mgJitterVal.textContent = state.meshJitter.toFixed(2);
  const yawInt = Math.round(state.headYaw);
  els.mgPoseVal.textContent = `${yawInt >= 0 ? "+" : ""}${yawInt}°`;

  // Sharpness
  const sharpInt = Math.round(state.sharpness);
  els.valSharpness.textContent = `${sharpInt}%`;
  els.sharpnessFill.style.width = `${sharpInt}%`;

  // Stage badges
  els.trackPill.classList.toggle("no-face", !state.faceLocked);
  if (state.mode === "demo") {
    els.trackStatusText.textContent = "DEMO // 468 PTS LOCKED";
  } else if (state.faceLocked) {
    els.trackStatusText.textContent = "468 PTS LOCKED";
  } else {
    els.trackStatusText.textContent = "SCANNING // NO FACE";
  }

  // Timecode
  const elapsedSec =
    state.mode === "video" && els.sourceVideo.currentTime
      ? els.sourceVideo.currentTime
      : (now - state.startedAt) / 1000;
  const mins = String(Math.floor(elapsedSec / 60)).padStart(2, "0");
  const secs = (elapsedSec % 60).toFixed(2).padStart(5, "0");
  els.timecodePill.textContent = `${mins}:${secs} // ${Math.round(state.fps)} FPS`;

  // Rec timer
  if (state.recording) {
    const rSec = Math.floor((now - state.recStartMs) / 1000);
    const rm = String(Math.floor(rSec / 60)).padStart(2, "0");
    const rs = String(rSec % 60).padStart(2, "0");
    els.recTimer.textContent = `${rm}:${rs}`;
  }
}

// ============================================================
// MAIN RENDER LOOP
// ============================================================
let lastHistoryPush = 0;
let lastDomSync = 0;
let lastSharpnessCheck = 0;

function tick(now) {
  requestAnimationFrame(tick);

  const dtSec = Math.max(0.004, (now - state.lastFrameTime) / 1000);
  state.lastFrameTime = now;

  // FPS calculation
  state.frameCount++;
  state.fpsAccum += 1 / dtSec;
  if (now - state.fpsLastUpdate > 450) {
    state.fps = clamp(state.fpsAccum / Math.max(1, state.frameCount), 5, 60);
    state.frameCount = 0;
    state.fpsAccum = 0;
    state.fpsLastUpdate = now;
  }

  const canvas = els.hudCanvas;
  if (!syncCanvasSize(canvas, 1.5)) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;

  if (state.mode === "demo") {
    if (state.playing) state.demoPhase += dtSec;
    renderDemoStage(ctx, w, h, state.demoPhase);
  } else {
    const video = els.sourceVideo;
    ctx.fillStyle = COLORS.obsidian;
    ctx.fillRect(0, 0, w, h);

    if (video.readyState >= 2 && video.videoWidth > 0) {
      // Aspect-preserving draw (contain)
      const vAspect = video.videoWidth / video.videoHeight;
      const cAspect = w / h;
      let dw = w, dh = h, dx = 0, dy = 0;
      if (vAspect > cAspect) {
        dh = w / vAspect;
        dy = (h - dh) * 0.5;
      } else {
        dw = h * vAspect;
        dx = (w - dw) * 0.5;
      }

      ctx.drawImage(video, dx, dy, dw, dh);

      // Run MediaPipe FaceLandmarker when video frame advances
      if (state.landmarkerReady && state.faceLandmarker && video.currentTime !== state.lastVideoTime) {
        state.lastVideoTime = video.currentTime;
        try {
          const result = state.faceLandmarker.detectForVideo(video, now);
          if (result && result.faceLandmarks && result.faceLandmarks.length > 0) {
            state.lastLandmarks = result.faceLandmarks[0];
            state.faceLocked = true;
            computeBiometrics(state.lastLandmarks, dtSec);
            if (now - lastSharpnessCheck > 320) {
              measureSharpnessFromSource(video, state.lastLandmarks);
              lastSharpnessCheck = now;
            }
          } else {
            state.faceLocked = false;
            state.lastLandmarks = null;
          }
        } catch (_err) {
          // Skip transient frame errors
        }
      }

      if (state.faceLocked && state.lastLandmarks) {
        drawFaceMeshOverlay(ctx, state.lastLandmarks, dx, dy, dw, dh);
        drawRealEyeCrop(els.leftEyeCanvas, video, state.lastLandmarks, 33, 133, 159, 145, 468);
        drawRealEyeCrop(els.rightEyeCanvas, video, state.lastLandmarks, 362, 263, 386, 374, 473);
      }

      if (state.playing) {
        updateRealAudio();
      }
    }
  }

  // Push telemetry histories at ~15 Hz
  if (state.playing && now - lastHistoryPush > 66) {
    lastHistoryPush = now;
    pushHistory(state.history.ear, state.eyeOpenAvg);
    pushHistory(state.history.lip, state.lipSyncCorr);
    pushHistory(state.history.pitch, state.pitchHz);
    pushHistory(state.history.loud, state.loudnessDb);
    pushHistory(state.history.jitter, state.meshJitter);
    pushHistory(state.history.pose, state.headYaw);
  }

  // Draw right-panel visualizations
  draw3DMeshPanel(now / 1000);
  drawVoicePanel();
  drawMicroGraphs();

  // Sync DOM readouts at ~12 Hz
  if (now - lastDomSync > 80) {
    lastDomSync = now;
    updateDomReadouts(now);
  }
}

// ============================================================
// MODE SWITCHING & CONTROLS
// ============================================================
function stopCameraStream() {
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach((tr) => tr.stop());
    state.cameraStream = null;
  }
}

function resetTelemetryCounters() {
  state.blinkCount = 0;
  state.blinkActive = false;
  state.startedAt = performance.now();
  state.prevLandmarks = null;
  state.lastLandmarks = null;
  state.lastVideoTime = -1;
  state.mouthHist = [];
  state.audioHist = [];
  state.aiOverrideScore = null;
  state.aiVerdictLabel = null;
  els.scoreSourceBadge.textContent = "LIVE";
}

function setActiveModeButtons(mode) {
  els.btnDemo.classList.toggle("active", mode === "demo");
  els.btnCamera.classList.toggle("active", mode === "camera");
  els.btnUpload.classList.toggle("active", mode === "video");
}

function setPlayPauseUI(playing) {
  state.playing = playing;
  els.iconPause.classList.toggle("hidden", !playing);
  els.iconPlay.classList.toggle("hidden", playing);
  els.playPauseLabel.textContent = playing ? "Pause" : "Play";
}

function switchToDemo() {
  stopCameraStream();
  els.sourceVideo.pause();
  els.sourceVideo.srcObject = null;
  state.mode = "demo";
  resetTelemetryCounters();
  setActiveModeButtons("demo");
  setPlayPauseUI(true);
  els.modePill.textContent = "DEMO SIGNAL";
  els.audioStatusBadge.textContent = "SYNTH DEMO";
  els.sourceTag.textContent = "INTERACTIVE DEMO — UPLOAD VIDEO OR ENABLE CAMERA";
}

async function switchToCamera() {
  try {
    stopCameraStream();
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: true
    });
    state.cameraStream = stream;
    els.sourceVideo.src = "";
    els.sourceVideo.srcObject = stream;
    els.sourceVideo.muted = true; // prevent feedback loop
    await els.sourceVideo.play();
    attachCameraAudio(stream);

    state.mode = "camera";
    resetTelemetryCounters();
    setActiveModeButtons("camera");
    setPlayPauseUI(true);
    els.modePill.textContent = "LIVE CAMERA";
    els.sourceTag.textContent = "LIVE WEBCAM STREAM // REAL-TIME 468-PT BIOMETRICS";
  } catch (_err) {
    els.aiSummary.textContent =
      "Camera permission denied or unavailable on this device. Upload a video file or use Demo mode.";
    els.aiSourceBadge.textContent = "CAMERA ERR";
  }
}

async function handleVideoUpload(file) {
  if (!file) return;
  stopCameraStream();
  if (state.videoObjectUrl) {
    URL.revokeObjectURL(state.videoObjectUrl);
  }
  state.videoObjectUrl = URL.createObjectURL(file);
  state.uploadedFileName = file.name;

  els.sourceVideo.srcObject = null;
  els.sourceVideo.src = state.videoObjectUrl;
  els.sourceVideo.loop = true;
  els.sourceVideo.load();

  state.mode = "video";
  resetTelemetryCounters();
  setActiveModeButtons("video");
  els.modePill.textContent = "VIDEO FILE";
  els.sourceTag.textContent = `TARGET: ${file.name.slice(0, 42).toUpperCase()}`;

  try {
    attachVideoAudio();
    await els.sourceVideo.play();
    setPlayPauseUI(true);
  } catch (_err) {
    // Fallback muted autoplay if browser blocks audio autoplay before gesture
    els.sourceVideo.muted = true;
    await els.sourceVideo.play().catch(() => {});
    setPlayPauseUI(true);
  }
}

// ============================================================
// AI DEEP-CHECK (POST /api/ai-verdict WITH UP TO 2 KEYFRAMES)
// ============================================================
function captureKeyframeJpeg() {
  const cap = document.createElement("canvas");
  cap.width = 480;
  cap.height = 270;
  const cctx = cap.getContext("2d");
  if (state.mode !== "demo" && els.sourceVideo.readyState >= 2 && els.sourceVideo.videoWidth > 0) {
    cctx.drawImage(els.sourceVideo, 0, 0, cap.width, cap.height);
  } else {
    cctx.drawImage(els.hudCanvas, 0, 0, cap.width, cap.height);
  }
  return cap.toDataURL("image/jpeg", 0.78);
}

async function runAiDeepCheck() {
  if (state.aiBusy) return;
  state.aiBusy = true;
  els.btnAiCheck.disabled = true;
  els.aiCheckLabel.textContent = "Scanning...";
  els.aiSourceBadge.textContent = "ANALYZING";
  els.aiSummary.textContent = "Capturing keyframes and running multimodal forensic analysis...";

  try {
    const frame1 = captureKeyframeJpeg();
    await new Promise((r) => setTimeout(r, 320));
    const frame2 = captureKeyframeJpeg();

    const telemetry = {
      mode: state.mode,
      blinksPerMin: Number(state.blinksPerMin.toFixed(1)),
      blinkCount: state.blinkCount,
      eyeOpenAvg: Number(state.eyeOpenAvg.toFixed(3)),
      mouthOpenAvg: Number(state.mouthOpenAvg.toFixed(3)),
      meshJitter: Number(state.meshJitter.toFixed(3)),
      lipSyncCorr: Number(state.lipSyncCorr.toFixed(2)),
      loudnessDb: Number(state.loudnessDb.toFixed(1)),
      pitchHz: Number(state.pitchHz.toFixed(0)),
      sharpness: Number(state.sharpness.toFixed(0)),
      durationSec: Number(((performance.now() - state.startedAt) / 1000).toFixed(1))
    };

    const res = await fetch("/api/ai-verdict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ frames: [frame1, frame2], telemetry })
    });

    if (!res.ok) throw new Error("Verdict endpoint error");
    const data = await res.json();

    state.aiOverrideScore = data.humanScore;
    state.aiVerdictLabel = data.verdictLabel;
    state.humanScore = data.humanScore;

    els.scoreSourceBadge.textContent = data.source?.startsWith("gemini") ? "GEMINI AI" : "RULES";
    els.aiSourceBadge.textContent = data.source?.startsWith("gemini") ? "GEMINI AI" : "TELEMETRY";
    els.aiSummary.textContent = data.summary || "Forensic verdict updated.";

    const topAnomaly = (data.anomalies && data.anomalies[0]) || "No major synthetic artifacts detected";
    els.aiAnomalyText.textContent = topAnomaly;
    els.aiAnomaly.classList.toggle("risk", data.humanScore < 55);
  } catch (_err) {
    els.aiSourceBadge.textContent = "OFFLINE";
    els.aiSummary.textContent = "Could not reach AI verdict endpoint. Live local biometric scoring remains active.";
  } finally {
    state.aiBusy = false;
    els.btnAiCheck.disabled = false;
    els.aiCheckLabel.textContent = "AI Check";
  }
}

// ============================================================
// RECORD HUD CLIP (canvas.captureStream + MediaRecorder)
// ============================================================
function toggleHudRecording() {
  if (state.recording) {
    if (state.mediaRecorder && state.mediaRecorder.state !== "inactive") {
      state.mediaRecorder.stop();
    }
    return;
  }

  try {
    const stream = els.hudCanvas.captureStream(30);
    // Attach audio track from camera if active
    if (state.cameraStream) {
      state.cameraStream.getAudioTracks().forEach((t) => stream.addTrack(t));
    }

    const mimeTypes = [
      "video/webm;codecs=vp9",
      "video/webm;codecs=vp8",
      "video/webm"
    ];
    const mimeType = mimeTypes.find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || "";

    state.recordedChunks = [];
    state.mediaRecorder = mimeType
      ? new MediaRecorder(stream, { mimeType })
      : new MediaRecorder(stream);

    state.mediaRecorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) state.recordedChunks.push(ev.data);
    };

    state.mediaRecorder.onstop = () => {
      state.recording = false;
      els.btnRecord.classList.remove("recording");
      els.recordLabel.textContent = "Rec HUD";
      els.recBadge.classList.add("hidden");

      if (state.recordedChunks.length > 0) {
        const blob = new Blob(state.recordedChunks, { type: mimeType || "video/webm" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `bioscan-hud-${Date.now()}.webm`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
      }
    };

    state.mediaRecorder.start(250);
    state.recording = true;
    state.recStartMs = performance.now();
    els.btnRecord.classList.add("recording");
    els.recordLabel.textContent = "Stop Rec";
    els.recBadge.classList.remove("hidden");
  } catch (_err) {
    els.aiSummary.textContent = "HUD recording is not supported in this browser.";
  }
}

// ============================================================
// EVENT LISTENERS
// ============================================================
els.btnUpload.addEventListener("click", () => els.videoFileInput.click());
els.videoFileInput.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (file) handleVideoUpload(file);
  e.target.value = "";
});

els.btnCamera.addEventListener("click", () => {
  if (state.mode === "camera") switchToDemo();
  else switchToCamera();
});

els.btnDemo.addEventListener("click", switchToDemo);

els.btnPlayPause.addEventListener("click", () => {
  const next = !state.playing;
  setPlayPauseUI(next);
  if (state.mode === "video") {
    if (next) els.sourceVideo.play().catch(() => {});
    else els.sourceVideo.pause();
  }
});

els.btnAiCheck.addEventListener("click", runAiDeepCheck);
els.btnRecord.addEventListener("click", toggleHudRecording);

// Mobile tab switching
els.mobileTabs.addEventListener("click", (e) => {
  const btn = e.target.closest(".tab-btn");
  if (!btn) return;
  const tab = btn.dataset.tab;
  els.dashboard.dataset.activeTab = tab;
  els.mobileTabs.querySelectorAll(".tab-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.tab === tab);
  });
});

// Boot
initFaceLandmarker();
requestAnimationFrame(tick);
