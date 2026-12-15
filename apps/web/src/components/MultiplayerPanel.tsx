import { useEffect, useRef, useState } from "react";
import CinematicAssetPlayer from "./CinematicAssetPlayer";

type RoomPlayer = { playerId: string; displayName: string; connected: boolean; chapterNumber: number; hasChosen: boolean };
type RoomView = { roomId: string; hostPlayerId: string; players: RoomPlayer[]; cinematic?: { eventId: string; chapterNumber: number; startedAt: number; startedBy: string } | null };
type StoryState = { playerId?: string; chapterId: string; attributes: Record<string, number>; selectedChoiceId?: string };
type ServerMessage = {
  type: string;
  room?: RoomView;
  playerId?: string;
  yourStoryState?: StoryState;
  message?: string;
  code?: string;
  cinematic?: { eventId: string; chapterNumber: number; startedAt: number; startedBy: string };
  eventId?: string;
  control?: { eventId: string; action: "play" | "pause" | "seek"; position: number; issuedAt: number };
};

const socketUrl = import.meta.env.VITE_WS_URL ||
  `${window.location.protocol === "https:" ? "wss" : "ws"}://${window.location.hostname}:3001/ws`;

export default function MultiplayerPanel({ displayName, selectedChoiceId, chapterNumber }: {
  displayName: string;
  selectedChoiceId?: string;
  chapterNumber: number;
}) {
  const socket = useRef<WebSocket | null>(null);
  const sentChoice = useRef<string | null>(null);
  const lastSentChapter = useRef(1);
  const [status, setStatus] = useState("DISCONNECTED");
  const [room, setRoom] = useState<RoomView | null>(null);
  const [roomCode, setRoomCode] = useState("");
  const [error, setError] = useState("");
  const [story, setStory] = useState<StoryState | null>(null);
  const [cinematic, setCinematic] = useState<ServerMessage["cinematic"] | null>(null);
  const [playbackControl, setPlaybackControl] = useState<NonNullable<ServerMessage["control"]> | null>(null);

  useEffect(() => () => socket.current?.close(), []);

  // Advance the local player's story first, then submit any pending choice.
  useEffect(() => {
    if (room && chapterNumber > lastSentChapter.current && socket.current?.readyState === WebSocket.OPEN) {
      socket.current.send(JSON.stringify({ type: "advance_chapter", chapterNumber }));
      lastSentChapter.current = chapterNumber;
      sentChoice.current = null;
    }
  }, [room, chapterNumber]);

  useEffect(() => {
    if (room && selectedChoiceId && sentChoice.current !== selectedChoiceId && socket.current?.readyState === WebSocket.OPEN) {
      socket.current.send(JSON.stringify({ type: "choose", choiceId: selectedChoiceId }));
      sentChoice.current = selectedChoiceId;
    }
  }, [room, selectedChoiceId, chapterNumber]);

  function connect(action: "create_room" | "join_room") {
    setError("");
    setStatus("CONNECTING");
    setRoom(null);
    sentChoice.current = null;
    lastSentChapter.current = 1;
    socket.current?.close();
    const ws = new WebSocket(socketUrl);
    socket.current = ws;

    ws.onopen = () => {
      ws.send(JSON.stringify(action === "create_room"
        ? { type: action, displayName }
        : { type: action, displayName, roomId: roomCode }));
    };
    ws.onmessage = event => {
      const message = JSON.parse(String(event.data)) as ServerMessage;
      if (message.type === "connected") setStatus("CONNECTED");
      if (message.type === "room_joined") {
        setCinematic(message.room?.cinematic ?? null);
        setPlaybackControl(null);
        setRoom(message.room ?? null);
        setStory(message.yourStoryState ?? null);
        sentChoice.current = null;
        lastSentChapter.current = 1;
        setStatus("IN ROOM");
      }
      if (message.type === "room_update" && message.room) { setRoom(message.room); setCinematic(message.room.cinematic ?? null); }
      if (message.type === "cinematic_started" && message.cinematic) setCinematic(message.cinematic);
      if (message.type === "cinematic_finished") { setCinematic(null); setPlaybackControl(null); }
      if (message.type === "cinematic_control" && message.control) setPlaybackControl(message.control);
      if (message.type === "choice_result" || message.type === "chapter_advanced") {
        setStory(message.yourStoryState ?? null);
      }
      if (message.type === "room_left") {
        setRoom(null);
        setStory(null);
        setCinematic(null);
        sentChoice.current = null;
        setStatus("CONNECTED");
        ws.close();
      }
      if (message.type === "error") setError(message.message ?? message.code ?? "เกิดข้อผิดพลาด");
    };
    ws.onerror = () => {
      setError("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ตรวจสอบว่าเซิร์ฟเวอร์เปิดอยู่");
      setStatus("ERROR");
    };
    ws.onclose = () => {
      if (socket.current === ws) {
        setRoom(null);
        setCinematic(null);
        setStatus("DISCONNECTED");
      }
    };
  }

  function leave() {
    if (socket.current?.readyState === WebSocket.OPEN) {
      socket.current.send(JSON.stringify({ type: "leave_room" }));
    }
  }

  return (
    <>
    <section className="decision-panel multiplayer-panel">
      <div className="scene-heading">
        <span className="scene-number">◎</span>
        <div><div className="eyebrow">ONLINE SESSION · WEBSOCKET</div><h2>MULTIPLAYER ROOM</h2></div>
        <span className="room-status">{status}</span>
      </div>
      {!room ? (
        <>
          <p className="story-text">สร้างห้องหรือเข้าร่วมห้องด้วยรหัส 6 หลัก ผู้เล่นแต่ละคนจะเลือกเส้นทางของตัวเอง</p>
          <div className="room-controls">
            <button className="continue-button" disabled={status === "CONNECTING"} onClick={() => connect("create_room")}>CREATE ROOM ＋</button>
            <input aria-label="Room code" className="room-code-input" value={roomCode} onChange={e => setRoomCode(e.target.value.toUpperCase().slice(0, 6))} placeholder="ROOM CODE" maxLength={6}/>
            <button className="continue-button" disabled={status === "CONNECTING" || roomCode.trim().length !== 6} onClick={() => connect("join_room")}>JOIN ROOM →</button>
          </div>
        </>
      ) : (
        <>
          <div className="room-code-line">
            <span>ROOM CODE</span><strong>{room.roomId}</strong>
            <button onClick={() => navigator.clipboard?.writeText(room.roomId)}>COPY</button>
            <button className="leave-room" onClick={leave}>LEAVE</button>
          </div>
          <div className="room-player-list">
            {room.players.map(player => (
              <div className="room-player" key={player.playerId}>
                <span className={player.connected ? "online-dot" : "offline-dot"}/>
                <b>{player.displayName}</b>
                {player.playerId === room.hostPlayerId && <small>HOST</small>}
                <em>CHAPTER {player.chapterNumber} · {player.hasChosen ? "CHOICE LOCKED" : "DECIDING…"}</em>
              </div>
            ))}
          </div>
          <p className="story-text">ผู้เล่นแต่ละคนดำเนินบทของตัวเองได้ สถานะการเลือกของคนอื่นจะแสดงโดยไม่เปิดเผยคำตอบ</p>
          <div className="cinematic-sync-controls">
            {cinematic ? (
              <div className="cinematic-live"><span className="cinematic-live-dot"/> ROOM EVENT ACTIVE · EPISODE {cinematic.chapterNumber}</div>
            ) : (
              <div className="cinematic-ready">
                <div><b>ROOM-WIDE CINEMATIC</b><small>ทุกคนในห้องจะได้รับสัญญาณเริ่มฉากพร้อมกัน เมื่อหัวหน้าห้องปลดล็อกบทที่ 6</small></div>
                <button className="continue-button" disabled={chapterNumber < 6 || room.hostPlayerId !== story?.playerId} onClick={() => socket.current?.send(JSON.stringify({ type: "start_cinematic" }))}>START CINEMATIC ▶</button>
              </div>
            )}
          </div>

          {story?.selectedChoiceId && (
            <div className="effects"><span>YOUR PERSONAL ATTRIBUTES</span>
              {Object.entries(story.attributes).map(([key, value]) => <b key={key}>{key.toUpperCase()} {value}</b>)}
            </div>
          )}
        </>
      )}
      {error && <p className="room-error" role="alert">{error}</p>}
      <small className="room-footnote">MVP · สูงสุด 8 คนต่อห้อง · ข้อมูลห้องยังไม่บันทึกถาวร</small>
    </section>
    {cinematic && room && (
      <div className="room-cinematic-overlay" role="dialog" aria-modal="true" aria-label="Room-wide cinematic event">
        <div className="room-cinematic-backdrop" />
        <div className="room-cinematic-scene">
          <div className="room-cinematic-grid" />
          <div className="room-cinematic-orbit room-cinematic-orbit-one" />
          <div className="room-cinematic-orbit room-cinematic-orbit-two" />
          <div className="room-cinematic-topline"><span><i /> ROOM EVENT · ALL STRIKERS</span><span>#{room.roomId}</span></div>
          <div className="room-cinematic-center">
            <div className="room-cinematic-kicker">BLUE LOCK PROJECT / FIRST SELECTION</div>
            <div className="room-cinematic-episode">EPISODE <b>{String(cinematic.chapterNumber).padStart(2, "0")}</b></div>
            <h2>THE EGO<br/><em>AWAKENS.</em></h2>
            <p>ทุกการตัดสินใจนำผู้เล่นมาสู่จุดนี้<br/>ฉากเหตุการณ์ของห้องเริ่มต้นแล้ว</p>
            <div className="room-cinematic-sync"><span className="cinematic-live-dot" /> EVENT SIGNAL RECEIVED</div>
          </div>
          <CinematicAssetPlayer
            eventId={cinematic.eventId}
            chapterNumber={cinematic.chapterNumber}
            startedAt={cinematic.startedAt}
            isHost={room.hostPlayerId === story?.playerId}
            playbackControl={playbackControl}
            onPlaybackControl={(action, position) => socket.current?.send(JSON.stringify({ type: "cinematic_control", eventId: cinematic.eventId, action, position }))}
            onFinish={() => socket.current?.send(JSON.stringify({ type: "finish_cinematic" }))}
          />
          <div className="room-cinematic-footer">
            <span>EVENT ID · {cinematic.eventId.slice(0, 8).toUpperCase()}</span>
            <span>STARTED BY · {room.players.find(player => player.playerId === cinematic.startedBy)?.displayName ?? "ROOM HOST"}</span>
            {room.hostPlayerId === story?.playerId && <button className="continue-button" onClick={() => socket.current?.send(JSON.stringify({ type: "finish_cinematic" }))}>END SCENE ×</button>}
          </div>
        </div>
      </div>
    )}
    </>
  );
}
