// BioScan — 1:1 Matte Jet-Black Forensic HUD Engine
// Real MediaPipe 468-pt FaceLandmarker (with tessellation wireframe) + real Web Audio API
// Palette: Jet Black, Crisp White, Cobalt Blue, Solar Gold, Burnt Copper/Crimson (zero green, zero pink/purple)

const COLORS = {
  bg: "#06080c",
  white: "#f8fafc",
  whiteSoft: "rgba(248, 250, 252, 0.72)",
  whiteDim: "rgba(248, 250, 252, 0.24)",
  cobalt: "#3b82f6",
  cobaltBright: "#60a5fa",
  gold: "#f5b82e",
  goldBright: "#fcd34d",
  copper: "#e05226",
  crimson: "#dc2626"
};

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

const els = {
  hudCanvas: document.getElementById("hudCanvas"),
  scanSweep: document.getElementById("scanSweep"),
  sourceVideo: document.getElementById("sourceVideo"),
  mesh3dCanvas: document.getElementById("mesh3dCanvas"),
  dialIntonation: document.getElementById("dialIntonation"),
  dialLoudness: document.getElementById("dialLoudness"),
  dialTremor: document.getElementById("dialTremor"),
  polygraphCanvas: document.getElementById("polygraphCanvas"),
  spectrogramCanvas: document.getElementById("spectrogramCanvas"),
  leftEyeCanvas: document.getElementById("leftEyeCanvas"),
  rightEyeCanvas: document.getElementById("rightEyeCanvas"),
  skinCanvas: document.getElementById("skinCanvas"),
  vocalFoldsCanvas: document.getElementById("vocalFoldsCanvas"),
  vowelCanvas: document.getElementById("vowelCanvas"),

  videoFileInput: document.getElementById("videoFileInput"),
  btnUpload: document.getElementById("btnUpload"),
  btnCamera: document.getElementById("btnCamera"),
  btnDemo: document.getElementById("btnDemo"),
  btnPlayPause: document.getElementById("btnPlayPause"),
  btnAiCheck: document.getElementById("btnAiCheck"),
  btnRecord: document.getElementById("btnRecord"),

  trackPill: document.getElementById("trackPill"),
  trackStatusText: document.getElementById("trackStatusText"),
  timecodePill: document.getElementById("timecodePill"),
  sourceTag: document.getElementById("sourceTag"),
  engineTag: document.getElementById("engineTag"),
  aiToast: document.getElementById("aiToast"),
  recBadge: document.getElementById("recBadge"),
  recTimer: document.getElementById("recTimer"),
  verdictBanner: document.getElementById("verdictBanner"),
  verdictBannerText: document.getElementById("verdictBannerText"),
  hudSubtext: document.getElementById("hudSubtext"),

  meshPtsMeta: document.getElementById("meshPtsMeta"),
  meshVelMeta: document.getElementById("meshVelMeta"),
  valBrow: document.getElementById("valBrow"),
  valEyeOpen: document.getElementById("valEyeOpen"),
  valPupils: document.getElementById("valPupils"),
  valNose: document.getElementById("valNose"),
  valMouthW: document.getElementById("valMouthW"),
  valMouthO: document.getElementById("valMouthO"),

  humanStateMeta: document.getElementById("humanStateMeta"),
  gaugeArc: document.getElementById("gaugeArc"),
  gaugePct: document.getElementById("gaugePct"),
  valBlinks: document.getElementById("valBlinks"),
  valNoBlink: document.getElementById("valNoBlink"),

  voiceStateMeta: document.getElementById("voiceStateMeta"),
  valPitchBig: document.getElementById("valPitchBig"),
  valSemi: document.getElementById("valSemi"),
  valJitter: document.getElementById("valJitter"),
  valShimmer: document.getElementById("valShimmer"),
  valClarity: document.getElementById("valClarity"),
  valBright: document.getElementById("valBright"),
  valLevel: document.getElementById("valLevel"),

  valDialInton: document.getElementById("valDialInton"),
  valDialLoud: document.getElementById("valDialLoud"),
  valDialTremor: document.getElementById("valDialTremor"),

  specMeta: document.getElementById("specMeta"),
  valGazeMm: document.getElementById("valGazeMm"),
  valSkinPct: document.getElementById("valSkinPct"),
  valFoldsMeta: document.getElementById("valFoldsMeta"),
  valVowelHz: document.getElementById("valVowelHz"),

  au: {
    au1: document.getElementById("au1"),
    au2: document.getElementById("au2"),
    au4: document.getElementById("au4"),
    au6: document.getElementById("au6"),
    au12: document.getElementById("au12"),
    au15: document.getElementById("au15"),
    au25: document.getElementById("au25"),
    au26: document.getElementById("au26")
  },

  forensicHud: document.getElementById("forensicHud"),
  mobileTabs: document.getElementById("mobileTabs")
};

const sampleCanvas = document.createElement("canvas");
sampleCanvas.width = 48;
sampleCanvas.height = 48;
const sampleCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });

// Scrolling offscreen spectrogram canvas
const specBuf = document.createElement("canvas");
specBuf.width = 240;
specBuf.height = 56;
const specBufCtx = specBuf.getContext("2d");
specBufCtx.fillStyle = COLORS.bg;
specBufCtx.fillRect(0, 0, specBuf.width, specBuf.height);


// ============================================================
// 60FPS SPRING-DAMPED HARDWARE INTERPOLATION
// ============================================================
class SpringValue {
  constructor(initial, stiffness = 170, damping = 20) {
    this.value = initial;
    this.vel = 0;
    this.stiffness = stiffness;
    this.damping = damping;
  }
  step(target, dt) {
    const clampedDt = Math.min(dt, 0.05);
    const force = (target - this.value) * this.stiffness;
    const damp = this.vel * this.damping;
    this.vel += (force - damp) * clampedDt;
    this.value += this.vel * clampedDt;
    return this.value;
  }
}

const smooth = {
  dialInton: new SpringValue(0.45, 135, 21),
  dialLoud: new SpringValue(0.55, 140, 22),
  dialTremor: new SpringValue(0.42, 130, 21),
  humanScore: new SpringValue(84.2, 95, 18),
  brow: new SpringValue(25.4, 115, 21),
  eyeOpen: new SpringValue(10.8, 115, 21),
  pupils: new SpringValue(63.8, 115, 21),
  nose: new SpringValue(54.0, 115, 21),
  mouthW: new SpringValue(53.2, 115, 21),
  mouthO: new SpringValue(2.4, 120, 21),
  au: {
    au1: new SpringValue(0.18, 150, 23),
    au2: new SpringValue(0.15, 150, 23),
    au4: new SpringValue(0.12, 150, 23),
    au6: new SpringValue(0.2, 150, 23),
    au12: new SpringValue(0.22, 150, 23),
    au15: new SpringValue(0.1, 150, 23),
    au25: new SpringValue(0.24, 150, 23),
    au26: new SpringValue(0.14, 150, 23)
  }
};

const state = {
  mode: "demo",
  playing: true,
  startedAt: performance.now(),
  lastFrameTime: performance.now(),
  fps: 30,
  frameCount: 0,
  fpsAccum: 0,
  fpsLastUpdate: performance.now(),

  // MediaPipe
  faceLandmarker: null,
  tessellationEdges: null,
  landmarkerReady: false,
  lastVideoTime: -1,
  lastLandmarks: null,
  prevLandmarks: null,
  faceLocked: false,

  // Media & Audio
  cameraStream: null,
  videoObjectUrl: null,
  audioCtx: null,
  analyser: null,
  mediaElemSource: null,
  cameraAudioSource: null,
  audioTimeData: null,
  audioFreqData: null,

  // Face callout biometrics
  browHeightMm: 25.4,
  eyeOpeningMm: 10.8,
  pupilsMm: 63.8,
  noseMm: 54.0,
  mouthWidthMm: 53.2,
  mouthOpenMm: 2.4,
  meshVelMmS: 10,

  // Human / Blink
  blinkCount: 2,
  blinkActive: false,
  lastBlinkAt: performance.now() - 1800,
  noBlinkSec: 1.8,
  eyeOpenAvg: 0.30,
  mouthOpenAvg: 0.10,
  meshJitter: 0.08,
  gazeOffsetMm: 1.2,
  skinVariancePct: 8.9,
  humanScore: 84.2,
  aiOverrideScore: null,
  aiVerdictLabel: null,
  aiBusy: false,

  // Voice
  pitchHz: 130,
  prevPitchHz: 130,
  semitone: -1.2,
  voiceJitterPct: 1.42,
  shimmerPct: 14.8,
  clarityDb: 18.4,
  brightnessHz: 1720,
  levelDb: -26.4,
  prevRms: 0.05,
  tremorDb: 3.8,
  voiced: true,
  lipSyncCorr: 0.78,

  // Action Units (0..1)
  auVals: { au1: 0.25, au2: 0.18, au4: 0.15, au6: 0.22, au12: 0.30, au15: 0.12, au25: 0.28, au26: 0.16 },

  // Vowel formant normalized coords (0..1, 0..1)
  vowelX: 0.48,
  vowelY: 0.52,
  vowelF2Hz: 1360,

  // 8-pen polygraph history (70 vertical rows x 8 channels, each -1..+1)
  polyRows: Array.from({ length: 72 }, () => [0, 0, 0, 0, 0, 0, 0, 0]),

  // Skin wave history (40 pts)
  skinHist: new Array(44).fill(0.5),

  // Vocal folds waveform snapshot (48 pts)
  foldsWave: new Array(48).fill(0),

  // Recording
  mediaRecorder: null,
  recordedChunks: [],
  recording: false,
  recStartMs: 0,

  demoPhase: 0
};

function syncCanvasSize(canvas, maxDpr = 1.5) {
  const rect = canvas.getBoundingClientRect();
  if (rect.width < 2 || rect.height < 2) return false;
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  const w = Math.round(rect.width * dpr);
  const h = Math.round(rect.height * dpr);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  return true;
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function dist2D(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// ============================================================
// MEDIAPIPE FACE LANDMARKER + TESSELLATION EDGES
// ============================================================
async function initFaceLandmarker() {
  try {
    els.engineTag.textContent = "MESH: LOADING";
    const vision = await import(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/vision_bundle.mjs"
    );
    const { FaceLandmarker, FilesetResolver } = vision;

    // Extract actual MediaPipe tessellation edge list for connected 3D wireframe
    if (Array.isArray(FaceLandmarker.FACE_LANDMARKS_TESSELATION)) {
      // Sample every 2nd edge for crisp high-FPS 3D wireframe without clutter
      state.tessellationEdges = FaceLandmarker.FACE_LANDMARKS_TESSELATION.slice();
      state.meshTriangles = buildTrianglesFromEdges(state.tessellationEdges);
    }

    const filesetResolver = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm"
    );
    const modelAssetPath =
      "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

    try {
      state.faceLandmarker = await FaceLandmarker.createFromOptions(filesetResolver, {
        baseOptions: { modelAssetPath, delegate: "GPU" },
        runningMode: "VIDEO",
        numFaces: 1
      });
      els.engineTag.textContent = "MESH: 468-PT GPU";
    } catch (_gpu) {
      state.faceLandmarker = await FaceLandmarker.createFromOptions(filesetResolver, {
        baseOptions: { modelAssetPath, delegate: "CPU" },
        runningMode: "VIDEO",
        numFaces: 1
      });
      els.engineTag.textContent = "MESH: 468-PT CPU";
    }
    state.landmarkerReady = true;
  } catch (_err) {
    state.landmarkerReady = false;
    els.engineTag.textContent = "MESH: FALLBACK";
  }
}

// ============================================================
// REAL WEB AUDIO API ENGINE
// ============================================================
function ensureAudioContext() {
  if (!state.audioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    state.audioCtx = new AudioCtx();
    state.analyser = state.audioCtx.createAnalyser();
    state.analyser.fftSize = 1024;
    state.analyser.smoothingTimeConstant = 0.72;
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
  } catch (_err) {}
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
    }
  } catch (_err) {}
}

function detectPitch(buf, sr) {
  let rms = 0;
  for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / buf.length);
  if (rms < 0.01) return 0;

  let bestLag = -1;
  let bestCorr = 0;
  const minLag = Math.floor(sr / 360);
  const maxLag = Math.min(buf.length - 1, Math.floor(sr / 75));
  for (let lag = minLag; lag <= maxLag; lag++) {
    let corr = 0;
    for (let i = 0; i < buf.length - lag; i += 2) {
      corr += buf[i] * buf[i + lag];
    }
    if (corr > bestCorr) {
      bestCorr = corr;
      bestLag = lag;
    }
  }
  return bestLag > 0 && bestCorr > 0.008 ? sr / bestLag : 0;
}

function updateRealAudio() {
  if (!state.analyser || !state.audioTimeData) return;
  state.analyser.getFloatTimeDomainData(state.audioTimeData);
  state.analyser.getByteFrequencyData(state.audioFreqData);

  const sr = state.audioCtx ? state.audioCtx.sampleRate : 44100;
  let sumSq = 0;
  for (let i = 0; i < state.audioTimeData.length; i++) {
    sumSq += state.audioTimeData[i] * state.audioTimeData[i];
  }
  const rms = Math.sqrt(sumSq / state.audioTimeData.length);
  const db = rms > 0.0001 ? 20 * Math.log10(rms) : -60;
  state.levelDb = state.levelDb * 0.7 + clamp(db, -60, 0) * 0.3;
  state.voiced = rms > 0.015;

  // Shimmer & tremor from short-term amplitude modulation
  const ampDelta = Math.abs(rms - state.prevRms) / Math.max(0.005, rms + state.prevRms);
  state.prevRms = rms;
  state.shimmerPct = state.shimmerPct * 0.85 + clamp(ampDelta * 45, 2, 32) * 0.15;
  state.tremorDb = state.tremorDb * 0.85 + clamp(ampDelta * 14, 0.4, 9.5) * 0.15;

  // Pitch & jitter
  const p = detectPitch(state.audioTimeData, sr);
  if (p > 70 && p < 380) {
    const pDiff = Math.abs(p - state.prevPitchHz) / Math.max(70, state.prevPitchHz);
    state.voiceJitterPct = state.voiceJitterPct * 0.82 + clamp(pDiff * 18, 0.25, 6.5) * 0.18;
    state.prevPitchHz = p;
    state.pitchHz = state.pitchHz * 0.72 + p * 0.28;
    state.semitone = 12 * Math.log2(state.pitchHz / 135);
  }

  // Spectral centroid (Brightness) + Clarity + Vowel formant proxy
  const binHz = sr / state.analyser.fftSize;
  let weightedSum = 0;
  let magSum = 1;
  let voiceBand = 0;
  let lowBand = 1;
  let midBand = 1;
  for (let i = 1; i < state.audioFreqData.length; i++) {
    const m = state.audioFreqData[i];
    const hz = i * binHz;
    weightedSum += m * hz;
    magSum += m;
    if (hz >= 90 && hz <= 3400) voiceBand += m;
    if (hz >= 250 && hz <= 900) lowBand += m;
    if (hz >= 900 && hz <= 2600) midBand += m;
  }
  const centroid = weightedSum / magSum;
  state.brightnessHz = state.brightnessHz * 0.8 + clamp(centroid, 350, 4800) * 0.2;
  const hnr = clamp((voiceBand / magSum) * 26, 4, 28);
  state.clarityDb = state.clarityDb * 0.85 + hnr * 0.15;

  // Vowel F1/F2 approx
  state.vowelX = state.vowelX * 0.8 + clamp(midBand / (lowBand + midBand), 0.12, 0.88) * 0.2;
  state.vowelY = state.vowelY * 0.8 + clamp(1 - (centroid - 600) / 2800, 0.15, 0.85) * 0.2;
  state.vowelF2Hz = Math.round(700 + state.vowelX * 1800);

  // Vocal folds waveform snapshot
  const step = Math.floor(state.audioTimeData.length / 48);
  for (let i = 0; i < 48; i++) {
    state.foldsWave[i] = clamp(state.audioTimeData[i * step] * 2.4, -1, 1);
  }

  // Push one FFT column onto scrolling spectrogram
  pushSpectrogramColumn(state.audioFreqData);
}

// ============================================================
// BIOMETRICS FROM 468-PT LANDMARKS
// ============================================================
function computeBiometrics(lm, dtSec, now) {
  // Normalize scale using inter-pupillary distance (~63.5mm human average)
  const lEyeCenter = lm[468] || { x: (lm[33].x + lm[133].x) * 0.5, y: (lm[159].y + lm[145].y) * 0.5 };
  const rEyeCenter = lm[473] || { x: (lm[362].x + lm[263].x) * 0.5, y: (lm[386].y + lm[374].y) * 0.5 };
  const ipdNorm = Math.max(0.02, dist2D(lEyeCenter, rEyeCenter));
  const mmPerNorm = 63.5 / ipdNorm;

  // Callout metrics in mm
  const browDist = (Math.abs(lm[105].y - lm[159].y) + Math.abs(lm[334].y - lm[386].y)) * 0.5 * mmPerNorm;
  const eyeOpenL = dist2D(lm[159], lm[145]) * mmPerNorm;
  const eyeOpenR = dist2D(lm[386], lm[374]) * mmPerNorm;
  const eyeOpenMm = (eyeOpenL + eyeOpenR) * 0.5;
  const noseLenMm = dist2D(lm[168], lm[2]) * mmPerNorm;
  const mouthWMm = dist2D(lm[61], lm[291]) * mmPerNorm;
  const mouthOMm = dist2D(lm[13], lm[14]) * mmPerNorm;

  state.browHeightMm = state.browHeightMm * 0.7 + clamp(browDist, 10, 42) * 0.3;
  state.eyeOpeningMm = state.eyeOpeningMm * 0.65 + clamp(eyeOpenMm, 1, 20) * 0.35;
  state.pupilsMm = state.pupilsMm * 0.8 + clamp(ipdNorm * mmPerNorm + (lm[1].x - 0.5) * 4, 58, 70) * 0.2;
  state.noseMm = state.noseMm * 0.75 + clamp(noseLenMm, 36, 72) * 0.25;
  state.mouthWidthMm = state.mouthWidthMm * 0.75 + clamp(mouthWMm, 34, 74) * 0.25;
  state.mouthOpenMm = state.mouthOpenMm * 0.6 + clamp(mouthOMm, 0.2, 35) * 0.4;

  // EAR & blink detection
  const lEar = (dist2D(lm[159], lm[145]) + dist2D(lm[158], lm[153])) / (2 * Math.max(0.001, dist2D(lm[33], lm[133])));
  const rEar = (dist2D(lm[386], lm[374]) + dist2D(lm[385], lm[380])) / (2 * Math.max(0.001, dist2D(lm[362], lm[263])));
  const ear = clamp((lEar + rEar) * 0.5, 0.05, 0.52);
  state.eyeOpenAvg = state.eyeOpenAvg * 0.65 + ear * 0.35;

  if (ear < 0.205 && !state.blinkActive) {
    state.blinkActive = true;
    state.blinkCount += 1;
    state.lastBlinkAt = now;
  } else if (ear > 0.235 && state.blinkActive) {
    state.blinkActive = false;
  }
  state.noBlinkSec = Math.max(0, (now - state.lastBlinkAt) / 1000);

  // Mouth MAR
  const mar = dist2D(lm[13], lm[14]) / Math.max(0.001, dist2D(lm[78], lm[308]));
  state.mouthOpenAvg = state.mouthOpenAvg * 0.65 + clamp(mar, 0, 0.85) * 0.35;

  // Gaze horizontal offset in mm
  const lEyeMidX = (lm[33].x + lm[133].x) * 0.5;
  const rEyeMidX = (lm[362].x + lm[263].x) * 0.5;
  const gazeDelta = ((lEyeCenter.x - lEyeMidX) + (rEyeCenter.x - rEyeMidX)) * 0.5 * mmPerNorm;
  state.gazeOffsetMm = state.gazeOffsetMm * 0.7 + clamp(gazeDelta * 3.5, -8, 8) * 0.3;

  // Mesh velocity (mm/s) & jitter
  if (state.prevLandmarks && state.prevLandmarks.length >= 468) {
    const sampleIdx = [1, 33, 133, 263, 362, 61, 291, 152, 10, 234, 454];
    let diff = 0;
    for (const idx of sampleIdx) diff += dist2D(lm[idx], state.prevLandmarks[idx]);
    const avgMm = (diff / sampleIdx.length) * mmPerNorm;
    const vel = avgMm / Math.max(0.016, dtSec);
    state.meshVelMmS = state.meshVelMmS * 0.8 + clamp(vel, 0.5, 95) * 0.2;
    state.meshJitter = state.meshJitter * 0.82 + clamp(vel / 65, 0.01, 0.9) * 0.18;
  }
  state.prevLandmarks = lm.map((p) => ({ x: p.x, y: p.y, z: p.z || 0 }));

  // Action Units (AU1, AU2, AU4, AU6, AU12, AU15, AU25, AU26)
  state.auVals.au1 = clamp((state.browHeightMm - 18) / 14, 0.06, 0.96);
  state.auVals.au2 = clamp((Math.abs(lm[70].y - lm[33].y) * mmPerNorm - 14) / 14, 0.06, 0.95);
  state.auVals.au4 = clamp(1 - (dist2D(lm[107], lm[336]) * mmPerNorm - 18) / 18, 0.08, 0.92);
  state.auVals.au6 = clamp(1 - (eyeOpenMm - 6) / 10, 0.08, 0.92);
  state.auVals.au12 = clamp((state.mouthWidthMm - 44) / 22, 0.08, 0.96);
  state.auVals.au15 = clamp(((lm[61].y + lm[291].y) * 0.5 - lm[13].y) * mmPerNorm / 8, 0.06, 0.9);
  state.auVals.au25 = clamp(state.mouthOpenMm / 12, 0.06, 0.98);
  state.auVals.au26 = clamp(state.mouthOpenAvg * 1.8, 0.05, 0.95);

  // Live Human Authenticity Score
  let score = 84;
  if (state.noBlinkSec > 8) score -= 18;
  else if (state.noBlinkSec > 5) score -= 8;
  if (state.meshJitter > 0.36) score -= 16;
  if (state.skinVariancePct < 3.5) score -= 10;
  const target = state.aiOverrideScore !== null ? state.aiOverrideScore * 0.72 + score * 0.28 : score;
  state.humanScore = state.humanScore * 0.92 + clamp(target, 8, 98) * 0.08;
}

function sampleSkinVariance(source, lm) {
  try {
    const sw = source.videoWidth || source.width;
    const sh = source.videoHeight || source.height;
    if (!sw || !sh || !lm) return;
    const cx = lm[205].x * sw;
    const cy = lm[205].y * sh;
    const r = Math.max(12, Math.abs(lm[454].x - lm[234].x) * sw * 0.16);
    sampleCtx.drawImage(source, clamp(cx - r, 0, sw - 24), clamp(cy - r, 0, sh - 24), r * 2, r * 2, 0, 0, 24, 24);
    const data = sampleCtx.getImageData(0, 0, 24, 24).data;
    let sum = 0, sumSq = 0, n = 0;
    for (let i = 0; i < data.length; i += 4) {
      const lum = data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11;
      sum += lum;
      sumSq += lum * lum;
      n++;
    }
    const mean = sum / n;
    const std = Math.sqrt(Math.max(0, sumSq / n - mean * mean));
    const pct = clamp((std / 255) * 85, 1.5, 24);
    state.skinVariancePct = state.skinVariancePct * 0.8 + pct * 0.2;
    state.skinHist.push(clamp(pct / 22, 0.08, 0.95));
    if (state.skinHist.length > 44) state.skinHist.shift();
  } catch (_err) {}
}

// ============================================================
// DRAWING: LEFT VIDEO STAGE 468-PT MESH + SOLAR GOLD PUPILS
// ============================================================
function drawVideoFaceOverlay(ctx, lm, dx, dy, dw, dh) {
  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  const chain = (idxs, stroke, lw) => {
    ctx.beginPath();
    for (let i = 0; i < idxs.length; i++) {
      const p = lm[idxs[i]];
      if (!p) continue;
      const x = dx + p.x * dw;
      const y = dy + p.y * dh;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  };

  chain(CONTOURS.silhouette, "rgba(248, 250, 252, 0.34)", 0.9);
  chain(CONTOURS.cheekLeft, "rgba(248, 250, 252, 0.22)", 0.7);
  chain(CONTOURS.cheekRight, "rgba(248, 250, 252, 0.22)", 0.7);
  chain(CONTOURS.foreheadCross, "rgba(248, 250, 252, 0.24)", 0.7);
  chain(CONTOURS.leftBrow, "rgba(248, 250, 252, 0.65)", 1.0);
  chain(CONTOURS.rightBrow, "rgba(248, 250, 252, 0.65)", 1.0);
  chain(CONTOURS.leftEye, "rgba(248, 250, 252, 0.85)", 1.1);
  chain(CONTOURS.rightEye, "rgba(248, 250, 252, 0.85)", 1.1);
  chain(CONTOURS.noseBridge, "rgba(248, 250, 252, 0.52)", 0.9);
  chain(CONTOURS.noseWing, "rgba(248, 250, 252, 0.45)", 0.85);
  chain(CONTOURS.lipsOuter, "rgba(248, 250, 252, 0.78)", 1.05);
  chain(CONTOURS.lipsInner, "rgba(245, 184, 46, 0.52)", 0.85);

  // Small crisp white landmark dots
  ctx.fillStyle = "rgba(248, 250, 252, 0.86)";
  for (let i = 0; i < Math.min(468, lm.length); i += 2) {
    const p = lm[i];
    ctx.fillRect(dx + p.x * dw - 0.85, dy + p.y * dh - 0.85, 1.7, 1.7);
  }

  // Solid Solar-Gold Iris / Pupil Trackers
  const lIris = lm[468] || { x: (lm[33].x + lm[133].x) * 0.5, y: (lm[159].y + lm[145].y) * 0.5 };
  const rIris = lm[473] || { x: (lm[362].x + lm[263].x) * 0.5, y: (lm[386].y + lm[374].y) * 0.5 };
  for (const iris of [lIris, rIris]) {
    const ix = dx + iris.x * dw;
    const iy = dy + iris.y * dh;
    ctx.beginPath();
    ctx.arc(ix, iy, 7.5, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(245, 184, 46, 0.75)";
    ctx.lineWidth = 1.1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(ix, iy, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.gold;
    ctx.shadowColor = COLORS.gold;
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

// ============================================================
// SECTION 1: METALLIC SILVER 3D FACE — NORMAL-BASED BLINN-PHONG SHINE
// ============================================================
function buildTrianglesFromEdges(edges) {
  const adj = new Map();
  const add = (a, b) => {
    if (!adj.has(a)) adj.set(a, new Set());
    adj.get(a).add(b);
  };
  for (const e of edges) {
    add(e.start, e.end);
    add(e.end, e.start);
  }
  const tris = [];
  const seen = new Set();
  for (const e of edges) {
    const a = e.start, b = e.end;
    const na = adj.get(a), nb = adj.get(b);
    if (!na || !nb) continue;
    for (const c of na) {
      if (c === b || !nb.has(c)) continue;
      const key = [a, b, c].sort((x, y) => x - y).join(",");
      if (seen.has(key)) continue;
      seen.add(key);
      tris.push([a, b, c]);
    }
  }
  return tris;
}

// Procedural sculpted demo bust (dense triangulated head with facial relief)
let demoBust = null;
function getDemoBust() {
  if (demoBust) return demoBust;
  const rows = 34, cols = 44;
  const verts = [];
  const tris = [];
  const gauss = (x, y, cx, cy, sx, sy) => Math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2));
  for (let r = 0; r <= rows; r++) {
    const v = r / rows;
    const yy = (v - 0.5) * 2;      // -1 top .. 1 bottom
    for (let c = 0; c <= cols; c++) {
      const u = c / cols;
      const xx = (u - 0.5) * 2;
      const jaw = yy > 0.15 ? 1 - 0.42 * ((yy - 0.15) / 0.85) ** 1.6 : 1;
      const topTaper = yy < -0.55 ? 1 - 0.25 * ((-yy - 0.55) / 0.45) ** 2 : 1;
      const halfW = Math.sqrt(Math.max(0, 1 - yy * yy)) * jaw * topTaper;
      const x = xx * halfW;
      const y = yy;
      let z = Math.sqrt(Math.max(0, 1 - xx * xx)) * Math.sqrt(Math.max(0, 1 - yy * yy * 0.55)) * 0.62;
      z += 0.20 * gauss(x, y, 0, 0.02, 0.13, 0.30);          // nose bridge
      z += 0.10 * gauss(x, y, 0, 0.26, 0.10, 0.07);           // nose tip
      z += 0.07 * gauss(x, y, -0.42, -0.02, 0.20, 0.12);      // left cheekbone
      z += 0.07 * gauss(x, y, 0.42, -0.02, 0.20, 0.12);       // right cheekbone
      z += 0.06 * gauss(x, y, 0, -0.36, 0.55, 0.08);          // brow ridge
      z -= 0.07 * gauss(x, y, -0.34, -0.20, 0.15, 0.08);      // left eye socket
      z -= 0.07 * gauss(x, y, 0.34, -0.20, 0.15, 0.08);       // right eye socket
      z += 0.06 * gauss(x, y, 0, 0.50, 0.26, 0.07);           // lips
      z -= 0.035 * gauss(x, y, 0, 0.40, 0.20, 0.025);         // philtrum
      z += 0.05 * gauss(x, y, 0, 0.74, 0.22, 0.09);           // chin
      verts.push({ x, y, z });
    }
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i0 = r * (cols + 1) + c;
      const i1 = i0 + 1;
      const i2 = i0 + (cols + 1);
      const i3 = i2 + 1;
      tris.push([i0, i2, i1]);
      tris.push([i1, i2, i3]);
    }
  }
  demoBust = { verts, tris };
  return demoBust;
}

// 2-light studio rig + Blinn-Phong metallic silver. Normals in screen space, +z toward camera.
function shadeSilverFacet(nx, ny, nz, t, brushed) {
  const ka = -0.55 + Math.sin(t * 0.45) * 0.38;
  const klx = Math.sin(ka) * 0.75, kly = -0.62, klz = Math.cos(ka) * 0.75;
  const klen = Math.hypot(klx, kly, klz) || 1;
  const Kx = klx / klen, Ky = kly / klen, Kz = klz / klen;
  const rlen = Math.hypot(0.78, 0.55, 0.30);
  const Rx = 0.78 / rlen, Ry = 0.55 / rlen, Rz = 0.30 / rlen;

  const ndotk = Math.max(0, nx * Kx + ny * Ky + nz * Kz);
  const ndotr = Math.max(0, nx * Rx + ny * Ry + nz * Rz);
  const ndotv = Math.max(0, nz);

  let hx = Kx, hy = Ky, hz = Kz + 1;
  const hl = Math.hypot(hx, hy, hz) || 1;
  hx /= hl; hy /= hl; hz /= hl;
  const specK = Math.pow(Math.max(0, nx * hx + ny * hy + nz * hz), 28);

  let r2x = Rx, r2y = Ry, r2z = Rz + 1;
  const rl2 = Math.hypot(r2x, r2y, r2z) || 1;
  r2x /= rl2; r2y /= rl2; r2z /= rl2;
  const specR = Math.pow(Math.max(0, nx * r2x + ny * r2y + nz * r2z), 48);

  const fres = Math.pow(1 - ndotv, 3.0);
  const brush = brushed ? 0.975 + 0.025 * Math.sin(ny * 26) : 1;
  const d = Math.min(1, (0.16 + 0.70 * ndotk + 0.16 * ndotr) * brush);

  let rC, gC, bC;
  if (d < 0.55) {
    const k = d / 0.55;
    rC = 36 + (154 - 36) * k; gC = 44 + (168 - 44) * k; bC = 56 + (186 - 56) * k;
  } else {
    const k = (d - 0.55) / 0.45;
    rC = 154 + (214 - 154) * k; gC = 168 + (220 - 168) * k; bC = 186 + (232 - 186) * k;
  }
  const glint = Math.min(1, specK * 1.15 + specR * 0.7);
  rC += (244 - rC) * glint + fres * 70;
  gC += (248 - gC) * glint + fres * 78;
  bC += (255 - bC) * glint + fres * 90;
  const shine = Math.min(1, glint + fres * 0.6 + ndotk * 0.35);
  return [Math.min(255, rC) | 0, Math.min(255, gC) | 0, Math.min(255, bC) | 0, shine];
}

// pts: array of [sx, sy, z3] with +z toward camera
const smoothCache = new WeakMap();
let silverRaster = null;

// Per-pixel barycentric Gouraud rasterizer (true smooth normal-interpolated shine)
function rasterSilverTriangles(ctx, w, h, tris, pts, shades, alpha, depthOrder) {
  if (!silverRaster || silverRaster.canvas.width !== w || silverRaster.canvas.height !== h) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    silverRaster = { canvas: c, ctx: c.getContext("2d", { willReadFrequently: true }) };
  }
  const rc = silverRaster.ctx;
  const img = rc.createImageData(w, h);
  const D = img.data;
  const Z = new Float32Array(w * h).fill(-1e9);

  for (const [i] of depthOrder) {
    const tri = tris[i];
    const A = pts[tri[0]], B = pts[tri[1]], C = pts[tri[2]];
    const sA = shades[tri[0]], sB = shades[tri[1]], sC = shades[tri[2]];
    const denom = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]);
    if (Math.abs(denom) < 1e-9) continue;
    const minX = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0])));
    const maxX = Math.min(w - 1, Math.ceil(Math.max(A[0], B[0], C[0])));
    const minY = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1])));
    const maxY = Math.min(h - 1, Math.ceil(Math.max(A[1], B[1], C[1])));
    for (let y = minY; y <= maxY; y++) {
      const py = y + 0.5;
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5;
        let l1 = ((B[1] - C[1]) * (px - C[0]) + (C[0] - B[0]) * (py - C[1])) / denom;
        let l2 = ((C[1] - A[1]) * (px - C[0]) + (A[0] - C[0]) * (py - C[1])) / denom;
        let l3 = 1 - l1 - l2;
        if (l1 < -0.002 || l2 < -0.002 || l3 < -0.002) continue;
        const z = l1 * A[2] + l2 * B[2] + l3 * C[2];
        const idx = y * w + x;
        if (z < Z[idx]) continue;
        Z[idx] = z;
        const o = idx * 4;
        D[o] = l1 * sA[0] + l2 * sB[0] + l3 * sC[0];
        D[o + 1] = l1 * sA[1] + l2 * sB[1] + l3 * sC[1];
        D[o + 2] = l1 * sA[2] + l2 * sB[2] + l3 * sC[2];
        D[o + 3] = 255;
      }
    }
  }
  rc.putImageData(img, 0, 0);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(silverRaster.canvas, 0, 0);
  ctx.restore();
}

function renderSilverMesh(ctx, pts, tris, t, opts) {
  const order = [];
  for (let i = 0; i < tris.length; i++) {
    const tri = tris[i];
    const A = pts[tri[0]], B = pts[tri[1]], C = pts[tri[2]];
    if (!A || !B || !C) continue;
    order.push([i, (A[2] + B[2] + C[2]) / 3]);
  }
  order.sort((p, q) => p[1] - q[1]); // back to front

  const alpha = opts.alpha;

  // Smooth per-vertex normals (area-weighted) for curved chrome shading
  const NA = new Float32Array(pts.length * 3);
  for (let i = 0; i < tris.length; i++) {
    const tri = tris[i];
    const A = pts[tri[0]], B = pts[tri[1]], C = pts[tri[2]];
    if (!A || !B || !C) continue;
    const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2];
    const vx = C[0] - A[0], vy = C[1] - A[1], vz = C[2] - A[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; } // orient toward camera
    for (let k = 0; k < 3; k++) { NA[tri[k] * 3] += nx; NA[tri[k] * 3 + 1] += ny; NA[tri[k] * 3 + 2] += nz; }
  }
  const shades = new Array(pts.length);
  for (let i = 0; i < pts.length; i++) {
    if (!pts[i]) { shades[i] = [0, 0, 0, 0]; continue; }
    let x = NA[i * 3], y = NA[i * 3 + 1], z = NA[i * 3 + 2];
    const l = Math.hypot(x, y, z);
    if (l < 1e-9) { shades[i] = shadeSilverFacet(0, 0, 1, t, opts.brushed); continue; }
    x /= l; y /= l; z /= l;
    if (z < 0) { x = -x; y = -y; z = -z; }
    shades[i] = shadeSilverFacet(x, y, z, t, opts.brushed);
  }

  if (opts.smooth) {
    rasterSilverTriangles(ctx, ctx.canvas.width, ctx.canvas.height, tris, pts, shades, alpha, order);
  } else {
    ctx.save();
    for (const [i] of order) {
      const tri = tris[i];
      const A = pts[tri[0]], B = pts[tri[1]], C = pts[tri[2]];
      const r0 = Math.round((shades[tri[0]][0] + shades[tri[1]][0] + shades[tri[2]][0]) / 3);
      const g0 = Math.round((shades[tri[0]][1] + shades[tri[1]][1] + shades[tri[2]][1]) / 3);
      const b0 = Math.round((shades[tri[0]][2] + shades[tri[1]][2] + shades[tri[2]][2]) / 3);
      const col = "rgba(" + r0 + "," + g0 + "," + b0 + "," + alpha + ")";
      ctx.beginPath();
      ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(C[0], C[1]); ctx.closePath();
      ctx.fillStyle = col; ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 0.7; ctx.stroke();
    }
    ctx.restore();
  }

  if (opts.wire) {
    const buckets = [[], [], [], []];
    for (let i = 0; i < tris.length; i++) {
      const tri = tris[i];
      const A = pts[tri[0]], B = pts[tri[1]], C = pts[tri[2]];
      if (!A || !B || !C) continue;
      const s = (shades[tri[0]][3] + shades[tri[1]][3] + shades[tri[2]][3]) / 3;
      const bucket = s > 0.78 ? 3 : s > 0.55 ? 2 : s > 0.32 ? 1 : 0;
      buckets[bucket].push(A, B, B, C, C, A);
    }
    const wa = opts.wireAlpha;
    const styles = [
      ["rgba(52,62,76," + 0.30 * wa + ")", 0.45],
      ["rgba(150,164,182," + 0.36 * wa + ")", 0.5],
      ["rgba(214,224,238," + 0.5 * wa + ")", 0.55],
      ["rgba(244,248,255," + 0.8 * wa + ")", 0.65]
    ];
    ctx.save();
    for (let k = 0; k < 4; k++) {
      const list = buckets[k];
      if (!list.length) continue;
      ctx.beginPath();
      for (let j = 0; j < list.length; j += 2) {
        ctx.moveTo(list[j][0], list[j][1]);
        ctx.lineTo(list[j + 1][0], list[j + 1][1]);
      }
      ctx.strokeStyle = styles[k][0];
      ctx.lineWidth = styles[k][1];
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawConnected3DMesh(t) {
  const canvas = els.mesh3dCanvas;
  if (!syncCanvasSize(canvas, 2)) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;

  const bg = ctx.createRadialGradient(w * 0.5, h * 0.46, 4, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
  bg.addColorStop(0, "#1a212b");
  bg.addColorStop(0.55, "#0b0f15");
  bg.addColorStop(1, "#06080c");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.52;
  const yaw = Math.sin(t * 0.7) * 0.34;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const live = state.mode !== "demo" && state.lastLandmarks && state.lastLandmarks.length >= 468;

  if (live) {
    const lm = state.lastLandmarks;
    const anchor = lm[1];
    const faceH = Math.max(0.15, dist2D(lm[10], lm[152]));
    const scale = (Math.min(w, h) * 0.78) / faceH;

    const pts = new Array(lm.length);
    for (let i = 0; i < lm.length; i++) {
      const p = lm[i];
      const dx = p.x - anchor.x;
      const dy = p.y - anchor.y;
      const dz = -((p.z || 0) - (anchor.z || 0)); // MediaPipe: smaller z = closer
      const xr = dx * cosY + dz * sinY;
      const zr = -dx * sinY + dz * cosY;
      pts[i] = [cx + xr * scale, cy + dy * scale, zr * scale];
    }

    if ((!state.meshTriangles || !state.meshTriangles.length) && state.tessellationEdges) {
      state.meshTriangles = buildTrianglesFromEdges(state.tessellationEdges);
    }
    if (state.meshTriangles && state.meshTriangles.length) {
      renderSilverMesh(ctx, pts, state.meshTriangles, t, { alpha: 0.56, wire: true, wireAlpha: 0.9, brushed: true, smooth: true });
    }

    const draw3DChain = (idxs, stroke, lw) => {
      ctx.beginPath();
      for (let i = 0; i < idxs.length; i++) {
        const pt = pts[idxs[i]];
        if (!pt) continue;
        if (i === 0) ctx.moveTo(pt[0], pt[1]);
        else ctx.lineTo(pt[0], pt[1]);
      }
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
    };
    draw3DChain(CONTOURS.silhouette, "rgba(226,234,244,0.75)", 1.0);
    draw3DChain(CONTOURS.leftEye, "rgba(245,184,46,0.95)", 1.15);
    draw3DChain(CONTOURS.rightEye, "rgba(245,184,46,0.95)", 1.15);
    draw3DChain(CONTOURS.lipsOuter, "rgba(245,184,46,0.85)", 1.05);
    draw3DChain(CONTOURS.noseBridge, "rgba(244,248,255,0.85)", 0.9);
  } else {
    const bust = getDemoBust();
    const rx = Math.min(w, h) * 0.40;
    const ry = rx * 1.22;
    const rz = rx * 0.95;
    const pts = bust.verts.map((p) => {
      const x3 = p.x * rx, y3 = p.y * ry, z3 = p.z * rz;
      return [cx + x3 * cosY + z3 * sinY, cy + y3, -x3 * sinY + z3 * cosY];
    });
    renderSilverMesh(ctx, pts, bust.tris, t, { alpha: 0.94, wire: true, wireAlpha: 0.28, brushed: true, smooth: true });

    const P = (x, y) => [cx + x * rx * cosY + 0.62 * rz * sinY, cy + y * ry];
    ctx.lineWidth = 1.2;
    for (const ex of [-0.34, 0.34]) {
      const e = P(ex, -0.20);
      ctx.beginPath();
      ctx.ellipse(e[0], e[1], rx * 0.13, ry * 0.045, 0, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(245,184,46,0.9)";
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(e[0], e[1], Math.max(1.6, rx * 0.035), 0, Math.PI * 2);
      ctx.fillStyle = "rgba(245,184,46,0.95)";
      ctx.fill();
    }
    const m = P(0, 0.50);
    ctx.beginPath();
    ctx.ellipse(m[0], m[1], rx * 0.24, ry * 0.05, 0, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(244,248,255,0.8)";
    ctx.stroke();
  }
}

// ============================================================
// SECTION 3: 3 SEMICIRCULAR ANALOG NEEDLE DIALS
// ============================================================
function drawNeedleDial(canvas, normVal, accentColor) {
  if (!syncCanvasSize(canvas, 2)) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.87;
  const r = Math.min(w * 0.43, h * 0.77);
  if (r < 6) return;

  const clamped = clamp(normVal, 0, 1);
  const valAngle = Math.PI + clamped * Math.PI;

  // Machined brushed-silver bezel arc
  const bezel = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy);
  bezel.addColorStop(0, "rgba(244, 248, 253, 0.75)");
  bezel.addColorStop(0.35, "rgba(150, 163, 181, 0.45)");
  bezel.addColorStop(0.65, "rgba(226, 234, 244, 0.7)");
  bezel.addColorStop(1, "rgba(143, 158, 176, 0.4)");
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, Math.PI - 0.04, Math.PI * 2 + 0.04);
  ctx.strokeStyle = bezel;
  ctx.lineWidth = 1.6;
  ctx.lineCap = "butt";
  ctx.stroke();

  // Recessed outer bezel track
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, Math.PI * 2);
  ctx.strokeStyle = "rgba(206, 216, 230, 0.2)";
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  ctx.stroke();

  // Luminous active arc
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, valAngle);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2.8;
  ctx.lineCap = "round";
  ctx.shadowColor = accentColor;
  ctx.shadowBlur = 7;
  ctx.stroke();
  ctx.restore();

  // Major + minor precision ticks
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI + (i / 12) * Math.PI;
    const isMajor = i % 2 === 0;
    const inner = r - (isMajor ? 5 : 3);
    const outer = r + 0.5;
    ctx.strokeStyle = isMajor ? "rgba(248, 250, 252, 0.38)" : "rgba(148, 163, 184, 0.18)";
    ctx.lineWidth = isMajor ? 1.1 : 0.75;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
    ctx.stroke();
  }

  // Tapered hardware needle with soft glow
  const tipX = cx + Math.cos(valAngle) * (r - 2.5);
  const tipY = cy + Math.sin(valAngle) * (r - 2.5);
  const perp = valAngle + Math.PI * 0.5;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx + Math.cos(perp) * 1.4, cy + Math.sin(perp) * 1.4);
  ctx.lineTo(tipX, tipY);
  ctx.lineTo(cx - Math.cos(perp) * 1.4, cy - Math.sin(perp) * 1.4);
  ctx.closePath();
  ctx.fillStyle = "#f2f6fb";
  ctx.shadowColor = accentColor;
  ctx.shadowBlur = 5;
  ctx.fill();
  ctx.restore();

  // Brushed center pivot cap
  ctx.beginPath();
  ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = "#0b1120";
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = accentColor;
  ctx.stroke();
}

// ============================================================
// SECTION 4: 8-PEN VERTICAL SCROLLING POLYGRAPH
// ============================================================
function drawPolygraph() {
  const canvas = els.polygraphCanvas;
  if (!syncCanvasSize(canvas, 2)) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;

  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, w, h);

  const cols = 8;
  const colW = w / cols;
  const rows = state.polyRows;

  // Faint vertical column centerlines
  ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
  ctx.lineWidth = 1;
  for (let c = 0; c < cols; c++) {
    const cx = (c + 0.5) * colW;
    ctx.beginPath();
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.stroke();
  }

  // 8 vertical scrolling ink pens (white & solar gold)
  for (let c = 0; c < cols; c++) {
    const cx = (c + 0.5) * colW;
    const amp = colW * 0.42;
    ctx.beginPath();
    for (let r = 0; r < rows.length; r++) {
      const y = (r / (rows.length - 1)) * h;
      const x = cx + rows[r][c] * amp;
      if (r === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = c === 2 || c === 6 ? COLORS.gold : "rgba(248, 250, 252, 0.85)";
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
}

// ============================================================
// SECTION 5: VOICE SCAN (SCROLLING COBALT-TO-GOLD SPECTROGRAM)
// ============================================================
function pushSpectrogramColumn(freqData) {
  const bw = specBuf.width;
  const bh = specBuf.height;
  // Scroll buffer 1px left
  specBufCtx.drawImage(specBuf, 1, 0, bw - 1, bh, 0, 0, bw - 1, bh);

  // Draw new rightmost column using cobalt -> white -> solar gold heat palette
  const bins = Math.min(96, freqData ? freqData.length : 64);
  for (let y = 0; y < bh; y++) {
    const binIdx = Math.floor(((bh - 1 - y) / bh) * bins);
    const val = freqData ? freqData[binIdx] / 255 : 0;
    let r = 3, g = 6, b = 12;
    if (val > 0.72) {
      r = 245; g = 184; b = 46; // Solar gold peaks
    } else if (val > 0.42) {
      const k = (val - 0.42) / 0.3;
      r = Math.round(96 + k * 149);
      g = Math.round(165 + k * 35);
      b = Math.round(250 - k * 160);
    } else if (val > 0.12) {
      const k = (val - 0.12) / 0.3;
      r = Math.round(10 + k * 50);
      g = Math.round(30 + k * 100);
      b = Math.round(85 + k * 160);
    }
    specBufCtx.fillStyle = `rgb(${r},${g},${b})`;
    specBufCtx.fillRect(bw - 1, y, 1, 1);
  }
}

function pushDemoSpectrogramColumn(t, speak) {
  const fake = new Uint8Array(96);
  const f1 = 10 + Math.sin(t * 2.4) * 5;
  const f2 = 34 + Math.sin(t * 1.7) * 10;
  const f3 = 62 + Math.cos(t * 2.1) * 8;
  for (let i = 0; i < 96; i++) {
    const b1 = Math.exp(-Math.pow((i - f1) / 5, 2)) * (0.55 + speak * 0.45);
    const b2 = Math.exp(-Math.pow((i - f2) / 7, 2)) * (0.4 + speak * 0.55);
    const b3 = Math.exp(-Math.pow((i - f3) / 9, 2)) * (0.2 + speak * 0.35);
    const noise = Math.abs(Math.sin(t * 13 + i * 0.7)) * 0.12;
    fake[i] = Math.min(255, Math.round((b1 + b2 + b3 + noise) * 245));
  }
  pushSpectrogramColumn(fake);
}

function drawSpectrogram() {
  const canvas = els.spectrogramCanvas;
  if (!syncCanvasSize(canvas, 2)) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;
  ctx.drawImage(specBuf, 0, 0, w, h);

  // Subtle horizontal pitch contour hairline
  ctx.strokeStyle = "rgba(248, 250, 252, 0.25)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.52);
  ctx.lineTo(w, h * 0.52);
  ctx.stroke();
}

// ============================================================
// SECTION 6: GAZE CROPS, SKIN CONTOUR, VOCAL FOLDS
// ============================================================
function drawEyeCrosshair(ctx, w, h, tx, ty) {
  ctx.strokeStyle = "rgba(245, 184, 46, 0.65)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(tx, 0); ctx.lineTo(tx, h);
  ctx.moveTo(0, ty); ctx.lineTo(w, ty);
  ctx.stroke();
}

function drawRealEyeCrop(canvas, video, lm, cA, cB, topP, botP, irisIdx) {
  if (!syncCanvasSize(canvas, 2)) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;
  const vw = video.videoWidth, vh = video.videoHeight;
  if (!vw || !vh || !lm) return;

  const cx = ((lm[cA].x + lm[cB].x) * 0.5) * vw;
  const cy = ((lm[topP].y + lm[botP].y) * 0.5) * vh;
  const eyeW = Math.max(24, Math.abs(lm[cB].x - lm[cA].x) * vw * 1.75);
  const eyeH = eyeW * (h / Math.max(1, w));

  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(video, clamp(cx - eyeW * 0.5, 0, vw - eyeW), clamp(cy - eyeH * 0.5, 0, vh - eyeH), eyeW, eyeH, 0, 0, w, h);

  const iris = lm[irisIdx] || { x: cx / vw, y: cy / vh };
  const rx = clamp(((iris.x * vw - (cx - eyeW * 0.5)) / eyeW) * w, 3, w - 3);
  const ry = clamp(((iris.y * vh - (cy - eyeH * 0.5)) / eyeH) * h, 3, h - 3);
  drawEyeCrosshair(ctx, w, h, rx, ry);
}

function drawDemoEyeCrop(canvas, gazeNorm, ear) {
  if (!syncCanvasSize(canvas, 2)) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5, cy = h * 0.5;
  ctx.strokeStyle = "rgba(248, 250, 252, 0.72)";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(cx, cy, w * 0.32, Math.max(2.5, ear * h * 1.1), 0, 0, Math.PI * 2);
  ctx.stroke();

  const px = cx + gazeNorm * w * 0.45;
  ctx.fillStyle = COLORS.gold;
  ctx.beginPath();
  ctx.arc(px, cy, Math.max(2.5, h * 0.18), 0, Math.PI * 2);
  ctx.fill();
  drawEyeCrosshair(ctx, w, h, px, cy);
}

function drawSkinWave(t) {
  const canvas = els.skinCanvas;
  if (!syncCanvasSize(canvas, 2)) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, w, h);

  // Multi-layer luminance/skin contour lines in cobalt & gold
  const layers = [
    { color: "rgba(59, 130, 246, 0.65)", offset: 0.25, phase: 0 },
    { color: "rgba(248, 250, 252, 0.55)", offset: 0.5, phase: 1.4 },
    { color: "rgba(245, 184, 46, 0.85)", offset: 0.72, phase: 2.8 }
  ];
  const hist = state.skinHist;
  for (const l of layers) {
    ctx.beginPath();
    for (let i = 0; i < hist.length; i++) {
      const x = (i / (hist.length - 1)) * w;
      const wave = Math.sin(i * 0.45 + t * 2 + l.phase) * h * 0.08;
      const y = h * l.offset + (hist[i] - 0.5) * h * 0.45 + wave;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = l.color;
    ctx.lineWidth = 1.05;
    ctx.stroke();
  }
}

function drawVocalFolds() {
  const canvas = els.vocalFoldsCanvas;
  if (!syncCanvasSize(canvas, 2)) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.5);
  ctx.lineTo(w, h * 0.5);
  ctx.stroke();

  const pts = state.foldsWave;
  const barW = w / pts.length;
  ctx.fillStyle = COLORS.white;
  for (let i = 0; i < pts.length; i++) {
    const bh = Math.max(1.5, Math.abs(pts[i]) * h * 0.85);
    ctx.fillRect(i * barW, (h - bh) * 0.5, Math.max(1, barW - 1), bh);
  }
}

// ============================================================
// SECTION 7: VOWEL FORMANT 2D PLOT
// ============================================================
function drawVowelPlot() {
  const canvas = els.vowelCanvas;
  if (!syncCanvasSize(canvas, 2)) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle vowel trapezoid wireframe
  const anchors = [
    { lbl: "i", x: 0.16, y: 0.22 },
    { lbl: "u", x: 0.84, y: 0.22 },
    { lbl: "o", x: 0.78, y: 0.56 },
    { lbl: "a", x: 0.56, y: 0.84 },
    { lbl: "e", x: 0.24, y: 0.56 }
  ];

  ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  anchors.forEach((a, i) => {
    const px = a.x * w, py = a.y * h;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = "rgba(148, 163, 184, 0.8)";
  ctx.font = `${Math.max(9, Math.round(h * 0.17))}px JetBrains Mono, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const a of anchors) {
    ctx.fillText(a.lbl, a.x * w, a.y * h);
  }

  // Live glowing solar-gold formant cursor
  const vx = clamp(state.vowelX, 0.15, 0.85) * w;
  const vy = clamp(state.vowelY, 0.18, 0.82) * h;
  ctx.beginPath();
  ctx.arc(vx, vy, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(245, 184, 46, 0.25)";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(vx, vy, 2.5, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.gold;
  ctx.fill();
}

// ============================================================
// INTERACTIVE DEMO MODE
// ============================================================
function renderDemoStage(ctx, w, h, t) {
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 18, w * 0.5, h * 0.5, Math.max(w, h) * 0.7);
  grad.addColorStop(0, "#101622");
  grad.addColorStop(0.6, "#06080d");
  grad.addColorStop(1, "#020304");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const yaw = Math.sin(t * 0.65) * 0.14;
  const blinkWave = Math.sin(t * 1.45);
  const isBlink = blinkWave > 0.96;
  const ear = isBlink ? 0.10 : 0.30 + Math.sin(t * 0.9) * 0.02;
  const speak = Math.max(0, Math.sin(t * 3.5) * Math.sin(t * 1.25));

  if (isBlink && !state.blinkActive) {
    state.blinkActive = true;
    state.blinkCount += 1;
    state.lastBlinkAt = performance.now();
  } else if (!isBlink && state.blinkActive) {
    state.blinkActive = false;
  }
  state.noBlinkSec = Math.max(0, (performance.now() - state.lastBlinkAt) / 1000);

  state.faceLocked = true;
  state.eyeOpenAvg = ear;
  state.mouthOpenAvg = 0.06 + speak * 0.22;
  state.browHeightMm = 25.2 + Math.sin(t * 0.8) * 1.6;
  state.eyeOpeningMm = isBlink ? 2.1 : 10.6 + Math.sin(t * 0.9) * 0.8;
  state.pupilsMm = 63.8 + Math.sin(t * 0.5) * 0.3;
  state.noseMm = 54.0 + Math.sin(t * 0.4) * 0.2;
  state.mouthWidthMm = 53.2 + speak * 3.4;
  state.mouthOpenMm = 0.8 + speak * 9.5;
  state.meshVelMmS = 8 + speak * 7;

  state.pitchHz = 128 + speak * 36 + Math.sin(t * 2.8) * 8;
  state.semitone = 12 * Math.log2(state.pitchHz / 135);
  state.voiceJitterPct = 1.3 + Math.abs(Math.sin(t * 2.3)) * 0.7;
  state.shimmerPct = 14 + speak * 8;
  state.clarityDb = 18.2 + Math.sin(t * 1.1) * 1.5;
  state.brightnessHz = 1680 + speak * 520;
  state.levelDb = -36 + speak * 20 + Math.sin(t * 6.5) * 2;
  state.tremorDb = 3.2 + Math.abs(Math.sin(t * 3.1)) * 1.6;
  state.voiced = speak > 0.12;
  state.gazeOffsetMm = Math.sin(t * 1.1) * 2.4;
  state.skinVariancePct = 8.9 + Math.sin(t * 0.7) * 0.8;
  state.vowelX = 0.48 + Math.sin(t * 1.7) * 0.22;
  state.vowelY = 0.50 + Math.cos(t * 1.3) * 0.22;
  state.vowelF2Hz = Math.round(700 + state.vowelX * 1800);

  state.auVals.au1 = 0.25 + Math.abs(Math.sin(t * 0.7)) * 0.3;
  state.auVals.au2 = 0.18 + Math.abs(Math.sin(t * 0.9)) * 0.25;
  state.auVals.au4 = 0.16 + Math.abs(Math.cos(t * 0.6)) * 0.2;
  state.auVals.au6 = 0.22 + speak * 0.35;
  state.auVals.au12 = 0.28 + speak * 0.4;
  state.auVals.au15 = 0.12 + Math.abs(Math.sin(t * 1.2)) * 0.15;
  state.auVals.au25 = 0.15 + speak * 0.7;
  state.auVals.au26 = 0.10 + speak * 0.55;

  const targetScore = state.aiOverrideScore !== null ? state.aiOverrideScore : 84.5 + Math.sin(t * 0.4) * 2.2;
  state.humanScore = state.humanScore * 0.92 + targetScore * 0.08;

  for (let i = 0; i < 48; i++) {
    state.foldsWave[i] = Math.sin(i * 0.42 + t * 14) * (0.14 + speak * 0.72) * Math.sin((i / 47) * Math.PI);
  }
  state.skinHist.push(0.5 + Math.sin(t * 2.2) * 0.22);
  if (state.skinHist.length > 44) state.skinHist.shift();

  // Draw gleaming metallic silver 3D bust on left stage
  const cx = w * 0.5;
  const cy = h * 0.5;
  const rx = Math.min(w * 0.17, h * 0.27);
  const ry = rx * 1.32;
  const rz = rx * 0.95;
  const cosY2 = Math.cos(yaw), sinY2 = Math.sin(yaw);
  const bust = getDemoBust();
  const pts = bust.verts.map((p) => {
    const x3 = p.x * rx, y3 = p.y * ry, z3 = p.z * rz;
    return [cx + x3 * cosY2 + z3 * sinY2, cy + y3, -x3 * sinY2 + z3 * cosY2];
  });
  renderSilverMesh(ctx, pts, bust.tris, t, { alpha: 0.92, wire: true, wireAlpha: 0.26, brushed: true, smooth: true });

  ctx.save();
  const shift = sinY2 * rx * 0.37;
  const eyeY = cy - ry * 0.20;
  const eyeSep = rx * 0.34;
  const gazeX = Math.sin(t * 1.1) * rx * 0.05;
  for (const ex of [cx - eyeSep + shift, cx + eyeSep + shift]) {
    ctx.beginPath();
    ctx.ellipse(ex, eyeY, rx * 0.15, Math.max(1.5, ear * ry * 0.2), 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(14,18,26,0.55)";
    ctx.fill();
    ctx.strokeStyle = "rgba(236,242,250,0.85)";
    ctx.lineWidth = 1.1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(ex + gazeX, eyeY, 7.5, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(245, 184, 46, 0.8)";
    ctx.lineWidth = 1.1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(ex + gazeX, eyeY, 3.4, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.gold;
    ctx.shadowColor = COLORS.gold;
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  const lipOpen = Math.max(2, state.mouthOpenAvg * ry * 0.26);
  ctx.beginPath();
  ctx.ellipse(cx + shift, cy + ry * 0.50, rx * 0.25, lipOpen, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(20,26,36,0.45)";
  ctx.fill();
  ctx.strokeStyle = "rgba(244,248,255,0.85)";
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();

  drawDemoEyeCrop(els.leftEyeCanvas, gazeX / rx, ear);
  drawDemoEyeCrop(els.rightEyeCanvas, gazeX / rx, ear);
}

// ============================================================
// UI SYNC
// ============================================================
function syncDom(now) {
  const score = state.humanScore;
  const scoreInt = Math.round(score);
  const isRisk = score < 45;
  const isMid = score >= 45 && score < 70;

  // Header Verdict Pill
  els.verdictBanner.classList.remove("state-gold", "state-cobalt", "state-copper");
  els.verdictBanner.classList.add(isRisk ? "state-copper" : isMid ? "state-cobalt" : "state-gold");
  els.verdictBannerText.textContent = isRisk ? `SYNTHETIC RISK ${scoreInt}%` : `HUMAN ${scoreInt}%`;

  // Section 1 Callouts
  els.meshPtsMeta.textContent = state.faceLocked ? "468 points" : "no face";
  els.meshVelMeta.textContent = `${Math.round(state.meshVelMmS)} mm/s`;
  els.valBrow.textContent = smooth.brow.value.toFixed(1);
  els.valEyeOpen.textContent = smooth.eyeOpen.value.toFixed(1);
  els.valPupils.textContent = smooth.pupils.value.toFixed(1);
  els.valNose.textContent = smooth.nose.value.toFixed(1);
  els.valMouthW.textContent = smooth.mouthW.value.toFixed(1);
  els.valMouthO.textContent = smooth.mouthO.value.toFixed(1);

  // Section 2 Human Ring & Blinks
  const circ = 201.06;
  els.gaugeArc.style.strokeDashoffset = (circ * (1 - score / 100)).toFixed(1);
  els.gaugeArc.style.stroke = isRisk ? COLORS.copper : isMid ? COLORS.cobaltBright : COLORS.gold;
  els.gaugePct.textContent = score.toFixed(1);
  els.humanStateMeta.textContent = state.aiVerdictLabel
    ? state.aiVerdictLabel.toLowerCase()
    : isRisk
    ? "synthetic"
    : "checking";
  els.valBlinks.textContent = String(state.blinkCount);
  els.valNoBlink.textContent = `${state.noBlinkSec.toFixed(1)} s`;
  els.valNoBlink.classList.toggle("noblink-warn", state.noBlinkSec >= 4 && state.noBlinkSec < 6.5);
  els.valNoBlink.classList.toggle("noblink-alert", state.noBlinkSec >= 6.5);

  // Section 2 Voice Table
  els.voiceStateMeta.textContent = state.voiced ? "voiced" : "pause";
  els.valPitchBig.textContent = `${Math.round(state.pitchHz)} Hz`;
  els.valSemi.textContent = `${state.semitone >= 0 ? "+" : ""}${state.semitone.toFixed(1)} st`;
  els.valJitter.textContent = `${state.voiceJitterPct.toFixed(2)}%`;
  els.valShimmer.textContent = `${state.shimmerPct.toFixed(1)}%`;
  els.valClarity.textContent = `${state.clarityDb.toFixed(1)} dB`;
  els.valBright.textContent = `${Math.round(state.brightnessHz)} Hz`;
  els.valLevel.textContent = `${state.levelDb.toFixed(1)} dB`;

  // Section 3 Dials Readouts
  els.valDialInton.textContent = `${state.semitone >= 0 ? "+" : ""}${state.semitone.toFixed(1)} st`;
  els.valDialLoud.textContent = `${Math.round(state.levelDb)} dB`;
  els.valDialTremor.textContent = `${state.tremorDb.toFixed(1)} dB`;

  // Section 5 & 6 Meta
  els.specMeta.textContent = `pitch ${Math.round(state.pitchHz)} Hz · tremor ${state.tremorDb.toFixed(1)} dB`;
  els.valGazeMm.textContent = `${state.gazeOffsetMm >= 0 ? "+" : ""}${state.gazeOffsetMm.toFixed(1)} mm`;
  els.valSkinPct.textContent = `${state.skinVariancePct.toFixed(1)}%`;
  els.valFoldsMeta.textContent = state.voiced ? "voiced" : "quiet";
  els.valVowelHz.textContent = String(state.vowelF2Hz);

  // Section 7 AU Bars are updated at 60fps via GPU scaleX in tick()

  // Stage badges
  els.trackPill.classList.toggle("no-face", !state.faceLocked);
  els.trackStatusText.textContent = state.faceLocked ? "468 PTS" : "NO FACE";
  const sec = state.mode === "video" && els.sourceVideo.currentTime ? els.sourceVideo.currentTime : (now - state.startedAt) / 1000;
  const mm = String(Math.floor(sec / 60)).padStart(2, "0");
  const ss = (sec % 60).toFixed(2).padStart(5, "0");
  els.timecodePill.textContent = `${mm}:${ss} // ${Math.round(state.fps)} FPS`;

  if (state.recording) {
    const r = Math.floor((now - state.recStartMs) / 1000);
    els.recTimer.textContent = `${String(Math.floor(r / 60)).padStart(2, "0")}:${String(r % 60).padStart(2, "0")}`;
  }
}

// ============================================================
// MAIN LOOP
// ============================================================
let lastPolyTick = 0;
let lastDomTick = 0;
let lastSkinTick = 0;

function tick(now) {
  requestAnimationFrame(tick);

  const dtSec = Math.max(0.004, (now - state.lastFrameTime) / 1000);
  state.lastFrameTime = now;

  state.frameCount++;
  state.fpsAccum += 1 / dtSec;
  if (now - state.fpsLastUpdate > 450) {
    state.fps = clamp(state.fpsAccum / Math.max(1, state.frameCount), 4, 60);
    state.frameCount = 0;
    state.fpsAccum = 0;
    state.fpsLastUpdate = now;
  }

  const canvas = els.hudCanvas;
  if (!syncCanvasSize(canvas, 2)) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;

  if (state.mode === "demo") {
    if (state.playing) state.demoPhase += dtSec;
    renderDemoStage(ctx, w, h, state.demoPhase);
    if (state.playing) {
      const speak = Math.max(0, Math.sin(state.demoPhase * 3.5) * Math.sin(state.demoPhase * 1.25));
      pushDemoSpectrogramColumn(state.demoPhase, speak);
    }
  } else {
    const video = els.sourceVideo;
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, w, h);

    if (video.readyState >= 2 && video.videoWidth > 0) {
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

      if (state.landmarkerReady && state.faceLandmarker && video.currentTime !== state.lastVideoTime) {
        state.lastVideoTime = video.currentTime;
        try {
          const result = state.faceLandmarker.detectForVideo(video, now);
          if (result?.faceLandmarks?.length > 0) {
            state.lastLandmarks = result.faceLandmarks[0];
            state.faceLocked = true;
            computeBiometrics(state.lastLandmarks, dtSec, now);
            if (now - lastSkinTick > 220) {
              sampleSkinVariance(video, state.lastLandmarks);
              lastSkinTick = now;
            }
          } else {
            state.faceLocked = false;
            state.lastLandmarks = null;
          }
        } catch (_err) {}
      }

      if (state.faceLocked && state.lastLandmarks) {
        drawVideoFaceOverlay(ctx, state.lastLandmarks, dx, dy, dw, dh);
        drawRealEyeCrop(els.leftEyeCanvas, video, state.lastLandmarks, 33, 133, 159, 145, 468);
        drawRealEyeCrop(els.rightEyeCanvas, video, state.lastLandmarks, 362, 263, 386, 374, 473);
      }

      if (state.playing) updateRealAudio();
    }
  }

  // Push 8-pen polygraph row at ~22 Hz
  if (state.playing && now - lastPolyTick > 45) {
    lastPolyTick = now;
    const row = [
      clamp(state.semitone / 6, -1, 1),                          // Tone
      clamp((state.levelDb + 32) / 28, -1, 1),                   // Level
      clamp((state.tremorDb - 3.5) / 4.5, -1, 1),                // Tremor
      clamp((state.mouthOpenMm - 3) / 10, -1, 1),                // Jaw
      clamp((state.mouthWidthMm - 53) / 10, -1, 1),              // Lips
      clamp((state.browHeightMm - 25) / 7, -1, 1),               // Brow
      clamp((state.eyeOpenAvg - 0.28) / 0.16, -1, 1),            // Lids
      clamp(state.gazeOffsetMm / 5, -1, 1)                       // Gaze
    ];
    state.polyRows.unshift(row);
    if (state.polyRows.length > 72) state.polyRows.pop();
  }

  // Step 60fps spring-damped telemetry
  const targetScore = state.aiOverrideScore !== null ? state.aiOverrideScore : state.humanScore;
  const sScore = clamp(smooth.humanScore.step(targetScore, dtSec), 0, 100);
  const sInton = smooth.dialInton.step(clamp((state.semitone + 6) / 12, 0, 1), dtSec);
  const sLoud = smooth.dialLoud.step(clamp((state.levelDb + 60) / 55, 0, 1), dtSec);
  const sTremor = smooth.dialTremor.step(clamp(state.tremorDb / 9, 0, 1), dtSec);

  smooth.brow.step(state.browHeightMm, dtSec);
  smooth.eyeOpen.step(state.eyeOpeningMm, dtSec);
  smooth.pupils.step(state.pupilsMm, dtSec);
  smooth.nose.step(state.noseMm, dtSec);
  smooth.mouthW.step(state.mouthWidthMm, dtSec);
  smooth.mouthO.step(state.mouthOpenMm, dtSec);

  // Smooth 60fps ring arc & GPU-composited AU bars
  els.gaugeArc.style.strokeDashoffset = (201.06 * (1 - sScore / 100)).toFixed(2);
  els.gaugePct.textContent = sScore.toFixed(1);
  for (const [k, el] of Object.entries(els.au)) {
    if (el && smooth.au[k]) {
      const v = clamp(smooth.au[k].step(clamp(state.auVals[k] || 0.1, 0.04, 1), dtSec), 0.04, 1);
      el.style.transform = `scaleX(${v.toFixed(3)})`;
    }
  }

  // Draw right HUD canvases
  drawConnected3DMesh(now / 1000);
  drawNeedleDial(els.dialIntonation, sInton, COLORS.cobaltBright);
  drawNeedleDial(els.dialLoudness, sLoud, COLORS.gold);
  drawNeedleDial(els.dialTremor, sTremor, state.tremorDb > 5.5 ? COLORS.copper : COLORS.gold);
  drawPolygraph();
  drawSpectrogram();
  drawSkinWave(now / 1000);
  drawVocalFolds();
  drawVowelPlot();

  if (now - lastDomTick > 80) {
    lastDomTick = now;
    syncDom(now);
  }
}

// ============================================================
// CONTROLS, AI CHECK, RECORDING
// ============================================================
function stopCamera() {
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach((t) => t.stop());
    state.cameraStream = null;
  }
}

function resetRun() {
  state.blinkCount = 0;
  state.blinkActive = false;
  state.lastBlinkAt = performance.now();
  state.startedAt = performance.now();
  state.prevLandmarks = null;
  state.lastLandmarks = null;
  state.lastVideoTime = -1;
  state.aiOverrideScore = null;
  state.aiVerdictLabel = null;
  els.aiToast.textContent = "";
}

function setModeBtn(mode) {
  els.btnDemo.classList.toggle("active", mode === "demo");
  els.btnCamera.classList.toggle("active", mode === "camera");
  els.btnUpload.classList.toggle("active", mode === "video");
}

function switchToDemo() {
  stopCamera();
  els.sourceVideo.pause();
  els.sourceVideo.srcObject = null;
  state.mode = "demo";
  state.playing = true;
  els.btnPlayPause.textContent = "Pause";
  resetRun();
  setModeBtn("demo");
  els.sourceTag.textContent = "DEMO SIGNAL — UPLOAD VIDEO OR ENABLE CAMERA";
}

async function switchToCamera() {
  try {
    stopCamera();
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: true
    });
    state.cameraStream = stream;
    els.sourceVideo.src = "";
    els.sourceVideo.srcObject = stream;
    els.sourceVideo.muted = true;
    await els.sourceVideo.play();
    attachCameraAudio(stream);
    state.mode = "camera";
    state.playing = true;
    els.btnPlayPause.textContent = "Pause";
    resetRun();
    setModeBtn("camera");
    els.sourceTag.textContent = "LIVE WEBCAM STREAM";
  } catch (_err) {
    els.aiToast.textContent = "Camera unavailable — upload video or use Demo";
  }
}

async function handleVideoUpload(file) {
  if (!file) return;
  stopCamera();
  if (state.videoObjectUrl) URL.revokeObjectURL(state.videoObjectUrl);
  state.videoObjectUrl = URL.createObjectURL(file);
  els.sourceVideo.srcObject = null;
  els.sourceVideo.src = state.videoObjectUrl;
  els.sourceVideo.loop = true;
  els.sourceVideo.load();
  state.mode = "video";
  state.playing = true;
  els.btnPlayPause.textContent = "Pause";
  resetRun();
  setModeBtn("video");
  els.sourceTag.textContent = `FILE: ${file.name.slice(0, 36)}`;
  try {
    attachVideoAudio();
    await els.sourceVideo.play();
  } catch (_err) {
    els.sourceVideo.muted = true;
    await els.sourceVideo.play().catch(() => {});
  }
}

function captureKeyframe() {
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

async function runAiCheck() {
  if (state.aiBusy) return;
  state.aiBusy = true;
  els.btnAiCheck.disabled = true;
  els.btnAiCheck.textContent = "Scanning...";

  // Trigger stage laser scan sweep
  if (els.scanSweep) {
    els.scanSweep.classList.remove("active");
    void els.scanSweep.offsetWidth;
    els.scanSweep.classList.add("active");
  }
  els.aiToast.textContent = "FORENSIC SCAN: Evaluating 468-pt mesh, blink cadence & vocal spectrum...";

  await new Promise((r) => setTimeout(r, 620));

  try {
    // 100% client-side multi-signal biometric authenticity evaluation
    const blinkFactor =
      state.noBlinkSec > 7.5 ? -18 :
      state.noBlinkSec > 5.5 ? -8 :
      state.blinkCount >= 1 ? 6 : 0;

    const auValues = Object.values(state.auVals || {});
    const auMean = auValues.reduce((a, b) => a + b, 0) / Math.max(1, auValues.length);
    const auSpread = auValues.reduce((a, b) => a + Math.abs(b - auMean), 0) / Math.max(1, auValues.length);
    const exprFactor = auSpread > 0.08 ? 6 : auSpread < 0.03 ? -10 : 1;

    const jitterNatural = state.voiceJitterPct >= 0.35 && state.voiceJitterPct <= 3.2 ? 5 : -7;
    const skinNatural = state.skinVariancePct >= 4.5 && state.skinVariancePct <= 18 ? 4 : -6;
    const tremorPenalty = state.tremorDb > 6.8 ? -8 : 2;
    const lockPenalty = state.faceLocked ? 0 : -14;

    const raw = clamp(
      state.humanScore * 0.72 + 22 + blinkFactor + exprFactor + jitterNatural + skinNatural + tremorPenalty + lockPenalty,
      14,
      98.4
    );
    const finalScore = Number(raw.toFixed(1));
    const verdict =
      finalScore >= 78 ? "VERIFIED HUMAN" :
      finalScore >= 60 ? "LIKELY HUMAN" :
      finalScore >= 42 ? "UNCERTAIN" :
      "SYNTHETIC RISK";

    state.aiOverrideScore = finalScore;
    state.aiVerdictLabel = verdict;
    state.humanScore = finalScore;

    const notes = [];
    if (state.noBlinkSec > 6.0) notes.push("extended gaze lock");
    else notes.push("natural blink cadence");
    notes.push(`AU spread ${(auSpread * 100).toFixed(0)}%`);
    notes.push(`jitter ${state.voiceJitterPct.toFixed(2)}%`);

    els.aiToast.textContent = `FORENSIC CHECK: ${verdict} (${finalScore}%) · ${notes.join(" · ")}`;
  } finally {
    state.aiBusy = false;
    els.btnAiCheck.disabled = false;
    els.btnAiCheck.textContent = "AI Check";
  }
}

function toggleRecord() {
  if (state.recording) {
    if (state.mediaRecorder && state.mediaRecorder.state !== "inactive") state.mediaRecorder.stop();
    return;
  }
  try {
    const stream = els.hudCanvas.captureStream(30);
    if (state.cameraStream) state.cameraStream.getAudioTracks().forEach((t) => stream.addTrack(t));
    const mime = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find((m) => MediaRecorder.isTypeSupported(m)) || "";
    state.recordedChunks = [];
    state.mediaRecorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
    state.mediaRecorder.ondataavailable = (e) => { if (e.data?.size > 0) state.recordedChunks.push(e.data); };
    state.mediaRecorder.onstop = () => {
      state.recording = false;
      els.btnRecord.classList.remove("recording");
      els.btnRecord.textContent = "Rec HUD";
      els.recBadge.classList.add("hidden");
      if (state.recordedChunks.length > 0) {
        const blob = new Blob(state.recordedChunks, { type: mime || "video/webm" });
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
    els.btnRecord.textContent = "Stop Rec";
    els.recBadge.classList.remove("hidden");
  } catch (_err) {
    els.aiToast.textContent = "Recording not supported in this browser";
  }
}

els.btnUpload.addEventListener("click", () => els.videoFileInput.click());
els.videoFileInput.addEventListener("change", (e) => {
  const f = e.target.files?.[0];
  if (f) handleVideoUpload(f);
  e.target.value = "";
});
els.btnCamera.addEventListener("click", () => (state.mode === "camera" ? switchToDemo() : switchToCamera()));
els.btnDemo.addEventListener("click", switchToDemo);
els.btnPlayPause.addEventListener("click", () => {
  state.playing = !state.playing;
  els.btnPlayPause.textContent = state.playing ? "Pause" : "Play";
  if (state.mode === "video") {
    if (state.playing) els.sourceVideo.play().catch(() => {});
    else els.sourceVideo.pause();
  }
});
els.btnAiCheck.addEventListener("click", runAiCheck);
els.btnRecord.addEventListener("click", toggleRecord);

els.mobileTabs.addEventListener("click", (e) => {
  const btn = e.target.closest(".tab-btn");
  if (!btn) return;
  const tab = btn.dataset.tab;
  els.forensicHud.dataset.activeTab = tab;
  els.mobileTabs.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
});

initFaceLandmarker();
requestAnimationFrame(tick);
