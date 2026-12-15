import { useEffect, useRef, useState } from "react";

type Props = {
  eventId: string;
  startedAt: number;
  onFinish: () => void;
  isHost: boolean;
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
  const normalized = source.replace(/\r/g, "").replace(/^(\d+)\s*\n/gm, "");
  return "WEBVTT\n\n" + normalized.replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, "$1.$2");
}

export default function CinematicAssetPlayer({ eventId, startedAt, onFinish, isHost, playbackControl, onPlaybackControl }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [subtitleFile, setSubtitleFile] = useState<File | null>(null);
  const [subtitleUrl, setSubtitleUrl] = useState("");
  const videoUrl = useObjectUrl(videoFile);
  const audioUrl = useObjectUrl(audioFile);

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

  function applyControl(action: "play" | "pause" | "seek", position: number) {\n    const video = videoRef.current;\n    const audio = audioRef.current;\n    if (video) video.currentTime = Math.max(0, position);\n    if (audio) audio.currentTime = Math.max(0, position);\n    if (action === "pause") { video?.pause(); audio?.pause(); }\n    if (action === "play") { void video?.play().catch(() => undefined); void audio?.play().catch(() => undefined); }\n  }\n\n  useEffect(() => {\n    if (!playbackControl || playbackControl.eventId !== eventId) return;\n    const elapsed = Math.max(0, (Date.now() - playbackControl.issuedAt) / 1000);\n    const position = playbackControl.action === "play" ? playbackControl.position + elapsed : playbackControl.position;\n    applyControl(playbackControl.action, position);\n  }, [playbackControl, eventId]);\n\n  async function playSynchronized() {
    const offset = Math.max(0, (Date.now() - startedAt) / 1000);
    const video = videoRef.current;
    const audio = audioRef.current;
    if (video) {
      video.currentTime = Number.isFinite(video.duration) ? Math.min(offset, Math.max(0, video.duration - 0.1)) : offset;
      if (audioFile) video.muted = true;
    }
    if (audio) audio.currentTime = Number.isFinite(audio.duration) ? Math.min(offset, Math.max(0, audio.duration - 0.1)) : offset;
    try {
      await Promise.all([video?.play(), audio?.play()].filter(Boolean));
    } catch {
      // Browsers may block playback until the user presses the sync button again.
    }
  }

  return (
    <div className="cinematic-asset-player">
      <div className="cinematic-asset-heading">
        <span>LOCAL CINEMATIC ASSETS</span>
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
        <span>{videoFile || audioFile ? "ASSETS READY · LOCAL DEVICE" : "WAITING FOR YOUR ASSETS"}</span>
        <button className="continue-button" onClick={() => { const position = Math.max(0, (Date.now() - startedAt) / 1000); applyControl("play", position); if (isHost) onPlaybackControl("play", position); }} disabled={!videoFile && !audioFile}>PLAY FROM SYNC TIME ▶</button>\n        {isHost && <><button className="cinematic-transport-button" onClick={() => { const position = videoRef.current?.currentTime ?? audioRef.current?.currentTime ?? 0; applyControl("pause", position); onPlaybackControl("pause", position); }}>PAUSE ALL</button><button className="cinematic-transport-button" onClick={() => { const position = (videoRef.current?.currentTime ?? audioRef.current?.currentTime ?? 0) + 10; applyControl("seek", position); onPlaybackControl("seek", position); }}>SEEK +10s</button></>}
      </div>
      <p className="cinematic-asset-note">ไฟล์จะเล่นจากอุปกรณ์ของแต่ละคน ไม่ได้อัปโหลดขึ้นเซิร์ฟเวอร์ ทุกคนต้องเลือกไฟล์ชุดเดียวกันเอง การกดเล่นจะชดเชยเวลาที่ผ่านไปนับจากเริ่ม Event</p>
      {isHost && <button className="cinematic-asset-end" onClick={onFinish}>END ROOM SCENE ×</button>}
    </div>
  );
}
