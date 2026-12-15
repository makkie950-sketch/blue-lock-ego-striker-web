import { useEffect, useRef, useState } from "react";

type Props = {
  eventId: string;
  chapterNumber: number;
  startedAt: number;
  onFinish: () => void;
  isHost: boolean;
  playbackControl: { eventId: string; action: "play" | "pause" | "seek"; position: number; issuedAt: number } | null;
  onPlaybackControl: (action: "play" | "pause" | "seek", position: number) => void;
};

function useObjectUrl(file: File | null) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!file) { setUrl(""); return; }
    const nextUrl = URL.createObjectURL(file);
    setUrl(nextUrl);
    return () => URL.revokeObjectURL(nextUrl);
  }, [file]);
  return url;
}

function subtitleToVtt(source: string) {
  if (source.trimStart().startsWith("WEBVTT")) return source;
  const normalized = source.replace(/\r/g, "").replace(/^(\d+)\s*\r?\n/gm, "");
  return "WEBVTT\n\n" + normalized.replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, "$1.$2");
}


function openSceneAssetDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("blue-lock-ego-scenes", 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains("assets")) request.result.createObjectStore("assets");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function readSceneAssets(chapterNumber: number): Promise<{ videoFile: File | null; audioFile: File | null; subtitleFile: File | null }> {
  const db = await openSceneAssetDb();
  return new Promise((resolve, reject) => {
    const request = db.transaction("assets", "readonly").objectStore("assets").get(String(chapterNumber));
    request.onsuccess = () => {
      const data = request.result as { videoFile?: File; audioFile?: File; subtitleFile?: File } | undefined;
      resolve({ videoFile: data?.videoFile ?? null, audioFile: data?.audioFile ?? null, subtitleFile: data?.subtitleFile ?? null });
      db.close();
    };
    request.onerror = () => { db.close(); reject(request.error); };
  });
}

async function writeSceneAssets(chapterNumber: number, assets: { videoFile: File | null; audioFile: File | null; subtitleFile: File | null }) {
  const db = await openSceneAssetDb();
  return new Promise<void>((resolve, reject) => {
    const transaction = db.transaction("assets", "readwrite");
    transaction.objectStore("assets").put(assets, String(chapterNumber));
    transaction.oncomplete = () => { db.close(); resolve(); };
    transaction.onerror = () => { db.close(); reject(transaction.error); };
  });
}

export default function CinematicAssetPlayer({ eventId, chapterNumber, startedAt, onFinish, isHost, playbackControl, onPlaybackControl }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [subtitleFile, setSubtitleFile] = useState<File | null>(null);
  const [subtitleUrl, setSubtitleUrl] = useState("");
  const [assetsLoaded, setAssetsLoaded] = useState(false);
  const videoUrl = useObjectUrl(videoFile);
  const audioUrl = useObjectUrl(audioFile);

  useEffect(() => {
    let active = true;
    readSceneAssets(chapterNumber).then(assets => {
      if (!active) return;
      setVideoFile(assets.videoFile);
      setAudioFile(assets.audioFile);
      setSubtitleFile(assets.subtitleFile);
      setAssetsLoaded(true);
    }).catch(() => { if (active) setAssetsLoaded(true); });
    return () => { active = false; };
  }, [chapterNumber]);

  useEffect(() => {
    if (!assetsLoaded) return;
    void writeSceneAssets(chapterNumber, { videoFile, audioFile, subtitleFile }).catch(() => undefined);
  }, [assetsLoaded, chapterNumber, videoFile, audioFile, subtitleFile]);

  useEffect(() => {
    if (!subtitleFile) { setSubtitleUrl(""); return; }
    let active = true;
    const reader = new FileReader();
    reader.onload = () => {
      if (!active) return;
      const vtt = subtitleToVtt(String(reader.result ?? ""));
      const url = URL.createObjectURL(new Blob([vtt], { type: "text/vtt" }));
      setSubtitleUrl(previous => {
        if (previous) URL.revokeObjectURL(previous);
        return url;
      });
    };
    reader.readAsText(subtitleFile);
    return () => {
      active = false;
      reader.abort();
    };
  }, [subtitleFile]);

  useEffect(() => () => {
    if (subtitleUrl) URL.revokeObjectURL(subtitleUrl);
  }, [subtitleUrl]);

  function applyControl(action: "play" | "pause" | "seek", position: number) {
    const video = videoRef.current;
    const audio = audioRef.current;
    if (video) video.currentTime = Math.max(0, position);
    if (audio) audio.currentTime = Math.max(0, position);
    if (action === "pause") { video?.pause(); audio?.pause(); }
    if (action === "play") { void video?.play().catch(() => undefined); void audio?.play().catch(() => undefined); }
  }

  useEffect(() => {
    if (!playbackControl || playbackControl.eventId !== eventId) return;
    const elapsed = Math.max(0, (Date.now() - playbackControl.issuedAt) / 1000);
    const position = playbackControl.action === "play" ? playbackControl.position + elapsed : playbackControl.position;
    applyControl(playbackControl.action, position);
  }, [playbackControl, eventId]);

  return (
    <div className="cinematic-asset-player">
      <div className="cinematic-asset-heading">
        <span>SCENE {String(chapterNumber).padStart(2, "0")} · LOCAL ASSET LIBRARY</span>
        <small>EVENT {eventId.slice(0, 8).toUpperCase()}</small>
      </div>
      <div className="cinematic-asset-inputs">
        <label>VIDEO CLIP<input type="file" accept="video/mp4,video/webm,video/ogg" onChange={event => setVideoFile(event.target.files?.[0] ?? null)} /></label>
        <label>VOICE / AUDIO<input type="file" accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/mp4" onChange={event => setAudioFile(event.target.files?.[0] ?? null)} /></label>
        <label>SUBTITLES · EN<input type="file" accept=".vtt,.srt,text/vtt,application/x-subrip" onChange={event => setSubtitleFile(event.target.files?.[0] ?? null)} /></label>
      </div>
      {videoUrl ? (
        <video ref={videoRef} className="cinematic-asset-video" controls playsInline preload="metadata">
          <source src={videoUrl} />
          {subtitleUrl && <track kind="subtitles" src={subtitleUrl} srcLang="en" label="English" default />}
        </video>
      ) : (
        <div className="cinematic-asset-placeholder">เลือกไฟล์วิดีโอของฉากนี้เพื่อแสดงภาพ Cinematic</div>
      )}
      {audioUrl && <audio ref={audioRef} src={audioUrl} controls preload="metadata" />}
      <div className="cinematic-asset-actions">
        <span>{!assetsLoaded ? "LOADING SAVED ASSETS…" : videoFile || audioFile || subtitleFile ? "ASSETS SAVED · THIS DEVICE" : "WAITING FOR YOUR ASSETS"}</span>
        <button className="continue-button" onClick={() => { const position = Math.max(0, (Date.now() - startedAt) / 1000); applyControl("play", position); if (isHost) onPlaybackControl("play", position); }} disabled={!videoFile && !audioFile}>PLAY FROM SYNC TIME ▶</button>
        {isHost && <><button className="cinematic-transport-button" onClick={() => { const position = videoRef.current?.currentTime ?? audioRef.current?.currentTime ?? 0; applyControl("pause", position); onPlaybackControl("pause", position); }}>PAUSE ALL</button><button className="cinematic-transport-button" onClick={() => { const position = (videoRef.current?.currentTime ?? audioRef.current?.currentTime ?? 0) + 10; applyControl("seek", position); onPlaybackControl("seek", position); }}>SEEK +10s</button></>}
      </div>
      <p className="cinematic-asset-note">ไฟล์จะเล่นจากอุปกรณ์ของแต่ละคน ไม่ได้อัปโหลดขึ้นเซิร์ฟเวอร์ ทุกคนต้องเลือกไฟล์ชุดเดียวกันเอง การกดเล่นจะชดเชยเวลาที่ผ่านไปนับจากเริ่ม Event</p>
      {isHost && <button className="cinematic-asset-end" onClick={onFinish}>END ROOM SCENE ×</button>}
    </div>
  );
}
