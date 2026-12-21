"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Status = "idle" | "starting" | "running" | "error";

/** Friendly text for the getUserMedia failures people actually hit. */
function explain(err: unknown): string {
  const e = err as { name?: string; message?: string };
  switch (e?.name) {
    case "NotAllowedError":
    case "SecurityError":
      return "Microphone access was blocked. Click the padlock or camera icon in your browser's address bar, allow the microphone for this site, then try again.";
    case "NotFoundError":
    case "OverconstrainedError":
      return "No microphone was found. Check that it's plugged in and, on a desktop, that it's selected as an input device in your sound settings.";
    case "NotReadableError":
    case "TrackStartError":
      return "Your microphone is busy — another app such as Zoom, Teams or Meet is holding it. Close that app and try again.";
    default:
      return e?.message
        ? `The microphone could not be started: ${e.message}`
        : "The microphone could not be started.";
  }
}

export default function MicTest() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [deviceId, setDeviceId] = useState("");
  const [recording, setRecording] = useState(false);
  const [clipUrl, setClipUrl] = useState("");
  const [silent, setSilent] = useState(false);

  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const clipUrlRef = useRef("");

  /* The meter runs at display rate. Writing straight to the DOM keeps 60
     re-renders a second off the React tree, which protects INP. */
  const barRef = useRef<HTMLElement | null>(null);
  const peakRef = useRef<HTMLElement | null>(null);
  const dbRef = useRef<HTMLSpanElement | null>(null);
  const peakDbRef = useRef<HTMLSpanElement | null>(null);

  const teardown = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    recorderRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    ctxRef.current?.close().catch(() => {});
    ctxRef.current = null;
  }, []);

  const stop = useCallback(() => {
    teardown();
    setStatus("idle");
    setRecording(false);
    setSilent(false);
  }, [teardown]);

  useEffect(() => {
    return () => {
      teardown();
      if (clipUrlRef.current) URL.revokeObjectURL(clipUrlRef.current);
    };
  }, [teardown]);

  const start = useCallback(
    async (id?: string) => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus("error");
        setError(
          "This browser doesn't support microphone capture, or the page isn't on a secure (https) connection."
        );
        return;
      }
      teardown();
      setStatus("starting");
      setError("");
      setSilent(false);

      try {
        /* Processing off, so the meter shows what the mic really hears rather
           than what noise suppression decides to keep. */
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            deviceId: id ? { exact: id } : undefined,
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
          },
        });
        streamRef.current = stream;

        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new Ctx();
        ctxRef.current = ctx;
        await ctx.resume().catch(() => {});

        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 2048;
        analyser.smoothingTimeConstant = 0.6;
        source.connect(analyser);
        // Deliberately NOT connected to ctx.destination — that would feed the
        // mic straight back to the speakers and howl.

        const buf = new Float32Array(analyser.fftSize);
        let peak = 0;
        let loudestSeen = 0;
        const started = performance.now();

        const tick = () => {
          analyser.getFloatTimeDomainData(buf);
          let sum = 0;
          let frameMax = 0;
          for (let i = 0; i < buf.length; i++) {
            const v = buf[i];
            sum += v * v;
            const a = Math.abs(v);
            if (a > frameMax) frameMax = a;
          }
          const rms = Math.sqrt(sum / buf.length);
          if (frameMax > loudestSeen) loudestSeen = frameMax;
          peak = frameMax > peak ? frameMax : peak * 0.94; // peak with decay

          // dBFS: 0 dB is digital full scale, so speech normally sits around −30.
          const db = rms > 0.00001 ? 20 * Math.log10(rms) : -100;
          const peakDb = peak > 0.00001 ? 20 * Math.log10(peak) : -100;

          // Map −60…0 dB onto 0…1 for the bar.
          const norm = Math.max(0, Math.min(1, (db + 60) / 60));
          const peakNorm = Math.max(0, Math.min(1, (peakDb + 60) / 60));

          if (barRef.current) barRef.current.style.transform = `scaleX(${norm.toFixed(3)})`;
          if (peakRef.current) peakRef.current.style.left = `${(peakNorm * 100).toFixed(1)}%`;
          if (dbRef.current) dbRef.current.textContent = db <= -99 ? "−∞" : db.toFixed(1);
          if (peakDbRef.current) peakDbRef.current.textContent = peakDb <= -99 ? "−∞" : peakDb.toFixed(1);

          // Nothing at all after 4 seconds is worth calling out.
          if (performance.now() - started > 4000 && loudestSeen < 0.008) {
            setSilent(true);
            loudestSeen = 1; // only warn once
          }

          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);

        setStatus("running");

        /* Labels are only exposed once permission has been granted, so the
           device list is populated after the stream opens. */
        const all = await navigator.mediaDevices.enumerateDevices();
        setDevices(all.filter((d) => d.kind === "audioinput"));
        const actual = stream.getAudioTracks()[0]?.getSettings().deviceId;
        if (actual) setDeviceId(actual);
      } catch (err) {
        teardown();
        setStatus("error");
        setError(explain(err));
      }
    },
    [teardown]
  );

  const toggleRecord = useCallback(() => {
    const stream = streamRef.current;
    if (!stream) return;

    if (recording) {
      recorderRef.current?.stop();
      setRecording(false);
      return;
    }
    if (typeof MediaRecorder === "undefined") {
      setError("This browser can't record audio, but the live meter above still works.");
      return;
    }
    const mime = ["audio/webm", "audio/mp4", "audio/ogg"].find(
      (m) => MediaRecorder.isTypeSupported?.(m)
    );
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    chunksRef.current = [];
    rec.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };
    rec.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: mime || "audio/webm" });
      if (clipUrlRef.current) URL.revokeObjectURL(clipUrlRef.current);
      const url = URL.createObjectURL(blob);
      clipUrlRef.current = url;
      setClipUrl(url);
    };
    recorderRef.current = rec;
    rec.start();
    setRecording(true);
  }, [recording]);

  const running = status === "running";

  return (
    <div>
      <div className="stat-grid">
        <div className="stat-cell">
          <dt>Input level</dt>
          <dd>
            <span ref={dbRef}>−∞</span>
            <small> dBFS</small>
          </dd>
        </div>
        <div className="stat-cell">
          <dt>Peak</dt>
          <dd>
            <span ref={peakDbRef}>−∞</span>
            <small> dBFS</small>
          </dd>
        </div>
        <div className="stat-cell">
          <dt>Status</dt>
          <dd style={{ fontSize: "1.05rem" }}>
            {status === "idle" && "Not started"}
            {status === "starting" && "Requesting…"}
            {running && (silent ? "No sound yet" : "Listening")}
            {status === "error" && "Blocked"}
          </dd>
        </div>
      </div>

      <div className="level mt-3" role="presentation">
        <i ref={barRef} style={{ transform: "scaleX(0)" }} />
        <b ref={peakRef} style={{ left: "0%" }} />
      </div>
      <p className="mt-1 flex justify-between text-[0.72rem] text-ink-faint">
        <span>−60 dB</span>
        <span>−30 dB (normal speech)</span>
        <span>0 dB (clipping)</span>
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {!running ? (
          <button
            type="button"
            className="tool-cta"
            onClick={() => start(deviceId || undefined)}
            disabled={status === "starting"}
          >
            {status === "starting" ? "Requesting access…" : "Start microphone test"}
          </button>
        ) : (
          <>
            <button type="button" className="ctl" onClick={stop}>
              Stop
            </button>
            <button type="button" className="ctl" aria-pressed={recording} onClick={toggleRecord}>
              {recording ? "■ Stop recording" : "● Record a clip"}
            </button>
          </>
        )}

        {devices.length > 1 && running && (
          <label className="flex items-center gap-2 text-[0.82rem] text-ink-faint">
            Input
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
                  {d.label || `Microphone ${i + 1}`}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {status === "error" && <p className="tool-note mt-4">{error}</p>}

      {silent && running && (
        <p className="tool-note mt-4">
          The microphone opened but no sound is coming through. Check that it isn&apos;t
          muted by a hardware switch or the mute key, that the right input is selected
          above, and that your operating system&apos;s input volume isn&apos;t at zero.
        </p>
      )}

      {clipUrl && (
        <div className="tool-panel mt-4 p-4">
          <p className="eyebrow">Your recording</p>
          <p className="mt-1 mb-3 text-[0.86rem] text-ink-dim">
            This is exactly what the person on the other end of a call hears. It stays on
            your device — nothing was uploaded.
          </p>
          <audio controls src={clipUrl} className="w-full" />
        </div>
      )}

      {status === "idle" && (
        <p className="mt-4 text-[0.82rem] text-ink-faint">
          Your browser will ask for permission first. Audio is analysed on your device
          only — it is never sent to a server, and the microphone is released the moment
          you press Stop or leave the page.
        </p>
      )}
    </div>
  );
}
