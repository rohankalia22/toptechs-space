"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Status = "idle" | "starting" | "running" | "error";

type VideoWithFrameCb = HTMLVideoElement & {
  requestVideoFrameCallback?: (cb: () => void) => number;
};

function explain(err: unknown): string {
  const e = err as { name?: string; message?: string };
  switch (e?.name) {
    case "NotAllowedError":
    case "SecurityError":
      return "Camera access was blocked. Click the padlock or camera icon in your browser's address bar, allow the camera for this site, then try again.";
    case "NotFoundError":
    case "OverconstrainedError":
      return "No camera was found. On a desktop, check that your webcam is plugged in; on a laptop, check that a privacy shutter or switch isn't disabling it.";
    case "NotReadableError":
    case "TrackStartError":
      return "The camera is busy — another app such as Zoom, Teams, Meet or the Camera app is already using it. Close that app and try again.";
    default:
      return e?.message
        ? `The camera could not be started: ${e.message}`
        : "The camera could not be started.";
  }
}

export default function WebcamTest() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [deviceId, setDeviceId] = useState("");
  const [info, setInfo] = useState({ w: 0, h: 0, reported: 0, label: "" });
  const [fps, setFps] = useState(0);
  const [mirror, setMirror] = useState(true);
  /* The snapshot carries the size it was actually captured at, so its caption,
     alt text and width/height can never disagree with the pixels in the file. */
  const [shot, setShot] = useState<{ url: string; w: number; h: number } | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const shotUrlRef = useRef("");
  const stopFpsRef = useRef<(() => void) | null>(null);

  const teardown = useCallback(() => {
    stopFpsRef.current?.();
    stopFpsRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  const stop = useCallback(() => {
    teardown();
    setStatus("idle");
    setFps(0);
    setInfo({ w: 0, h: 0, reported: 0, label: "" });
  }, [teardown]);

  useEffect(() => {
    return () => {
      teardown();
      if (shotUrlRef.current) URL.revokeObjectURL(shotUrlRef.current);
    };
  }, [teardown]);

  /** Count real presented frames for one second at a time. */
  const measureFps = useCallback(() => {
    const video = videoRef.current as VideoWithFrameCb | null;
    if (!video) return;

    let frames = 0;
    let last = performance.now();
    let cancelled = false;
    let rafId = 0;

    const useVfc = typeof video.requestVideoFrameCallback === "function";

    const onFrame = () => {
      if (cancelled) return;
      frames++;
      const now = performance.now();
      if (now - last >= 1000) {
        setFps(Math.round((frames * 1000) / (now - last)));
        frames = 0;
        last = now;
      }
      if (useVfc) video.requestVideoFrameCallback!(onFrame);
      else rafId = requestAnimationFrame(onFrame);
    };

    if (useVfc) video.requestVideoFrameCallback!(onFrame);
    else rafId = requestAnimationFrame(onFrame);

    stopFpsRef.current = () => {
      cancelled = true;
      if (!useVfc && rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const start = useCallback(
    async (id?: string) => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus("error");
        setError(
          "This browser doesn't support camera capture, or the page isn't on a secure (https) connection."
        );
        return;
      }
      teardown();
      setStatus("starting");
      setError("");

      try {
        /* Ask for 1080p as an upper bound — the browser hands back the closest
           the camera can actually do, which is the number worth reporting. */
        const stream = await navigator.mediaDevices.getUserMedia({
          video: id
            ? { deviceId: { exact: id } }
            : { width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false,
        });
        streamRef.current = stream;

        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play().catch(() => {});

        const track = stream.getVideoTracks()[0];
        const settings = track?.getSettings() ?? {};

        const readSize = () => {
          setInfo({
            w: video.videoWidth,
            h: video.videoHeight,
            reported: Math.round(settings.frameRate ?? 0),
            label: track?.label ?? "",
          });
        };
        if (video.videoWidth) readSize();
        else video.addEventListener("loadedmetadata", readSize, { once: true });

        measureFps();
        setStatus("running");

        const all = await navigator.mediaDevices.enumerateDevices();
        setDevices(all.filter((d) => d.kind === "videoinput"));
        if (settings.deviceId) setDeviceId(settings.deviceId);
      } catch (err) {
        teardown();
        setStatus("error");
        setError(explain(err));
      }
    },
    [measureFps, teardown]
  );

  const snapshot = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    // Prefer the element's live size; fall back to what the track reported.
    const w = video.videoWidth || info.w;
    const h = video.videoHeight || info.h;
    if (!w || !h) return;

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (mirror) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, w, h);
    canvas.toBlob((blob) => {
      if (!blob) return;
      if (shotUrlRef.current) URL.revokeObjectURL(shotUrlRef.current);
      const url = URL.createObjectURL(blob);
      shotUrlRef.current = url;
      setShot({ url, w, h });
    }, "image/png");
  }, [mirror, info.w, info.h]);

  const running = status === "running";
  const megapixels = info.w ? ((info.w * info.h) / 1_000_000).toFixed(1) : "0";

  return (
    <div>
      <div className="stat-grid">
        <div className="stat-cell">
          <dt>Resolution</dt>
          <dd style={{ fontSize: "1.15rem" }}>
            {info.w ? `${info.w} × ${info.h}` : "—"}
          </dd>
        </div>
        <div className="stat-cell">
          <dt>Measured FPS</dt>
          <dd>
            {fps || "—"}
            {info.reported ? <small> camera says {info.reported}</small> : null}
          </dd>
        </div>
        <div className="stat-cell">
          <dt>Megapixels</dt>
          <dd>{info.w ? megapixels : "—"}</dd>
        </div>
        <div className="stat-cell">
          <dt>Status</dt>
          <dd style={{ fontSize: "1.05rem" }}>
            {status === "idle" && "Not started"}
            {status === "starting" && "Requesting…"}
            {running && "Live"}
            {status === "error" && "Blocked"}
          </dd>
        </div>
      </div>

      {/* Fixed 16:9 box, so switching the camera on never shifts the page. */}
      <div className="cam-frame mt-4">
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          style={{
            transform: mirror ? "scaleX(-1)" : undefined,
            visibility: running ? "visible" : "hidden",
          }}
        />
        {!running && (
          <span className="cam-idle">
            {status === "error"
              ? "Camera unavailable"
              : status === "starting"
                ? "Waiting for permission…"
                : "Your camera preview will appear here"}
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {!running ? (
          <button
            type="button"
            className="tool-cta"
            onClick={() => start(deviceId || undefined)}
            disabled={status === "starting"}
          >
            {status === "starting" ? "Requesting access…" : "Start camera test"}
          </button>
        ) : (
          <>
            <button type="button" className="ctl" onClick={stop}>
              Stop camera
            </button>
            <button type="button" className="ctl" onClick={snapshot}>
              Take snapshot
            </button>
            <button
              type="button"
              className="ctl"
              aria-pressed={mirror}
              onClick={() => setMirror((m) => !m)}
            >
              Mirror {mirror ? "on" : "off"}
            </button>
          </>
        )}

        {devices.length > 1 && running && (
          <label className="flex items-center gap-2 text-[0.82rem] text-ink-faint">
            Camera
            <select
              className="input"
              style={{ width: "auto", padding: "0.4rem 0.6rem", fontSize: "0.85rem" }}
              value={deviceId}
              onChange={(e) => {
                setDeviceId(e.target.value);
                start(e.target.value);
              }}
            >
              {devices.map((d, i) => (
                <option key={d.deviceId || i} value={d.deviceId}>
                  {d.label || `Camera ${i + 1}`}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {running && info.label && (
        <p className="mt-3 text-[0.84rem] text-ink-faint">In use: {info.label}</p>
      )}

      {status === "error" && <p className="tool-note mt-4">{error}</p>}

      {shot && (
        <div className="tool-panel mt-4 p-4">
          <p className="eyebrow">Snapshot</p>
          <p className="mt-1 mb-3 text-[0.86rem] text-ink-dim">
            Captured at the camera&apos;s full {shot.w} × {shot.h}. Saved nowhere but your
            browser — right-click to save it, or use the link below.
          </p>
          {/* A blob: URL created in this tab — next/image can't optimise it, and
              there is nothing to optimise. Dimensions are known, so no CLS. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={shot.url}
            width={shot.w}
            height={shot.h}
            alt={`Webcam test snapshot at ${shot.w} by ${shot.h} pixels`}
            className="h-auto max-w-full border border-line"
            decoding="async"
          />
          <a href={shot.url} download="webcam-test.png" className="btn-ghost mt-3">
            Download snapshot
          </a>
        </div>
      )}

      {status === "idle" && (
        <p className="mt-4 text-[0.82rem] text-ink-faint">
          Your browser will ask for permission first. The video stream stays on your
          device — no frame is uploaded — and the camera light goes out the moment you
          press Stop or leave the page.
        </p>
      )}
    </div>
  );
}
