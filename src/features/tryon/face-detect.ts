"use client";

/**
 * On-device face landmark detection for the try-on (tiny models self-hosted in
 * /public/models/face-api). Images and video never leave the browser; nothing
 * is identified or stored. Loaded lazily, only on the try-on page.
 */

export interface Point {
  x: number;
  y: number;
}

export interface FaceGeometry {
  /** Centres of the viewer-left and viewer-right eyes, in media pixels. */
  left: Point;
  right: Point;
  jaw: Point[];
  browMid: Point;
  chin: Point;
}

type FaceApi = typeof import("@vladmandic/face-api/dist/face-api.esm.js");

let loading: Promise<FaceApi> | null = null;

export function loadFaceApi(): Promise<FaceApi> {
  if (!loading) {
    loading = (async () => {
      const faceapi = await import("@vladmandic/face-api/dist/face-api.esm.js");
      const tf = faceapi.tf as unknown as {
        setBackend: (b: string) => Promise<boolean>;
        ready: () => Promise<void>;
      };
      try {
        if (!(await tf.setBackend("webgl"))) await tf.setBackend("cpu");
      } catch {
        await tf.setBackend("cpu");
      }
      await tf.ready();
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri("/models/face-api"),
        faceapi.nets.faceLandmark68TinyNet.loadFromUri("/models/face-api"),
      ]);
      return faceapi;
    })().catch((error) => {
      loading = null;
      throw error;
    });
  }
  return loading;
}

const centre = (pts: Point[]) => ({
  x: pts.reduce((s, p) => s + p.x, 0) / pts.length,
  y: pts.reduce((s, p) => s + p.y, 0) / pts.length,
});

/**
 * `thorough` (still photos) retries at a higher resolution and a lower
 * threshold, for small or partly lit faces; video stays on the fast pass.
 */
export async function detectFace(
  input: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement,
  thorough = false,
): Promise<FaceGeometry | null> {
  const faceapi = await loadFaceApi();
  let result = await faceapi
    .detectSingleFace(
      input,
      new faceapi.TinyFaceDetectorOptions({
        inputSize: 320,
        scoreThreshold: 0.45,
      }),
    )
    .withFaceLandmarks(true);
  if (!result && thorough) {
    result = await faceapi
      .detectSingleFace(
        input,
        new faceapi.TinyFaceDetectorOptions({
          inputSize: 608,
          scoreThreshold: 0.2,
        }),
      )
      .withFaceLandmarks(true);
  }
  if (!result) return null;
  const lm = result.landmarks;
  const a = centre(lm.getLeftEye());
  const b = centre(lm.getRightEye());
  const [left, right] = a.x <= b.x ? [a, b] : [b, a];
  const brows = [...lm.getLeftEyeBrow(), ...lm.getRightEyeBrow()];
  const jaw = lm.getJawOutline();
  return {
    left,
    right,
    jaw,
    browMid: centre(brows),
    chin: jaw[8] ?? jaw[Math.floor(jaw.length / 2)]!,
  };
}

const dist = (p: Point, q: Point) => Math.hypot(p.x - q.x, p.y - q.y);

/** Indicative face-shape estimate from jaw and face proportions. */
export function estimateFaceShape(
  g: FaceGeometry,
): "ovale" | "rond" | "carre" | "allonge" | "coeur" {
  const jaw = g.jaw;
  if (jaw.length < 17) return "ovale";
  const faceWidth = dist(jaw[0]!, jaw[16]!);
  const jawWidth = dist(jaw[4]!, jaw[12]!);
  const chinWidth = dist(jaw[6]!, jaw[10]!);
  // Landmarks stop at the brows; the forehead adds roughly a third.
  const height = dist(g.browMid, g.chin) * 1.35;
  const ratio = height / faceWidth;
  const jawRatio = jawWidth / faceWidth;
  // Calibrated on frontal portraits: the tiny landmark model gives height
  // ratios around 1.27–1.37 and jaw ratios around 0.80–0.83 for typical faces.
  if (ratio > 1.36) return "allonge";
  if (jawRatio > 0.835 && ratio < 1.32) return "carre";
  if (ratio < 1.25 && jawRatio >= 0.8) return "rond";
  if (chinWidth / faceWidth < 0.49 && jawRatio < 0.79) return "coeur";
  return "ovale";
}
