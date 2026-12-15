import { useEffect, useRef, useState } from "react";

type RoomPlayer = { playerId: string; displayName: string; connected: boolean; chapterNumber: number; hasChosen: boolean };
type RoomView = { roomId: string; hostPlayerId: string; players: RoomPlayer[] };
type StoryState = { attributes: Record<string, number>; selectedChoiceId?: string };
type ServerMessage = { type: string; room?: RoomView; playerId?: string; yourStoryState?: StoryState; message?: string; code?: string; choiceId?: string };

const socketUrl = import.meta.env.VITE_WS_URL ||
  `${window.location.protocol === "https:" ? "wss" : "ws"}://${window.location.hostname}:3001/ws`;

export default function MultiplayerPanel({ displayName, selectedChoiceId, chapterNumber }: { displayName: string; selectedChoiceId?: string; chapterNumber: number }) {
  const socket = useRef<WebSocket | null>(null);
  const [status, setStatus] = useState("DISCONNECTED");
  const [room, setRoom] = useState<RoomView | null>(null);
  const [playerId, setPlayerId] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [error, setError] = useState("");
  const [story, setStory] = useState<StoryState | null>(null);
  const sentChoice = useRef<string | null>(null);\n  const lastSentChapter = useRef(1);

  useEffect(() => () => socket.current?.close(), []);

  useEffect(() => {
    if (room && selectedChoiceId && sentChoice.current !== selectedChoiceId && socket.current?.readyState === WebSocket.OPEN) {
      socket.current.send(JSON.stringify({ type: "choose", choiceId: selectedChoiceId }));
      sentChoice.current = selectedChoiceId;
    }
  }, [room, selectedChoiceId]);

  function connect(action: "create_room" | "join_room") {
    setError("");
    setStatus("CONNECTING");
    const ws = new WebSocket(socketUrl);
    socket.current = ws;
    ws.onopen = () => ws.send(JSON.stringify(action === "create_room"
      ? { type: action, displayName }
      : { type: action, displayName, roomId: roomCode }));
    ws.onmessage = event => {
      const message = JSON.parse(String(event.data)) as ServerMessage;
      if (message.type === "connected") setStatus("CONNECTED");
      if (message.type === "room_joined") {
        setRoom(message.room ?? null);
        setPlayerId(message.playerId ?? "");
        setStory(message.yourStoryState ?? null);
        setStatus("IN ROOM");
      }
      if (message.type === "room_update" && message.room) {
        setRoom(message.room);
        if (message.yourStoryState) setStory(message.yourStoryState);
      }
      if (message.type === "choice_result" || message.type === "chapter_advanced") setStory(message.yourStoryState ?? null);
      if (message.type === "room_left") { setRoom(null); setPlayerId(""); setStory(null); setStatus("CONNECTED"); }
      if (message.type === "error") setError(message.message ?? message.code ?? "เกิดข้อผิดพลาด");
    };
    ws.onerror = () => { setError("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ตรวจสอบว่าเซิร์ฟเวอร์เปิดอยู่"); setStatus("ERROR"); };
    ws.onclose = () => { if (socket.current === ws) { setRoom(null); setPlayerId(""); setStatus("DISCONNECTED"); } };
  }

  function send(type: string, extra: Record<string, string> = {}) {
    if (socket.current?.readyState === WebSocket.OPEN) socket.current.send(JSON.stringify({ type, ...extra }));
  }
  function leave() { send("leave_room"); socket.current?.close(); }

  return (
    <section className="decision-panel multiplayer-panel">
      <div className="scene-heading"><span className="scene-number">◎</span><div><div className="eyebrow">ONLINE SESSION · WEBSOCKET</div><h2>MULTIPLAYER ROOM</h2></div><span className="room-status">{status}</span></div>
      {!room ? (
        <>
          <p className="story-text">สร้างห้องหรือเข้าร่วมห้องด้วยรหัส 6 หลัก ผู้เล่นแต่ละคนจะเลือกเส้นทางของตัวเอง</p>
          <div className="room-controls">
            <button className="continue-button" onClick={() => connect("create_room")}>CREATE ROOM ＋</button>
            <input aria-label="Room code" className="room-code-input" value={roomCode} onChange={e => setRoomCode(e.target.value.toUpperCase().slice(0, 6))} placeholder="ROOM CODE" maxLength={6}/>
            <button className="continue-button" disabled={roomCode.trim().length !== 6} onClick={() => connect("join_room")}>JOIN ROOM →</button>
          </div>
        </>
      ) : (
        <>
          <div className="room-code-line"><span>ROOM CODE</span><strong>{room.roomId}</strong><button onClick={() => navigator.clipboard?.writeText(room.roomId)}>COPY</button><button className="leave-room" onClick={leave}>LEAVE</button></div>
          <div className="room-player-list">{room.players.map(player => <div className="room-player" key={player.playerId}><span className={player.connected ? "online-dot" : "offline-dot"}/><b>{player.displayName}</b>{player.playerId === room.hostPlayerId && <small>HOST</small>}<em>{`CHAPTER ${player.chapterNumber} · ${player.hasChosen ? "CHOICE LOCKED" : "DECIDING…"}` }</em></div>)}</div>
          <p className="story-text">สถานะการเลือกของผู้เล่นคนอื่นจะแสดงให้เห็น แต่ตัวเลือกและผลลัพธ์ส่วนตัวจะไม่ถูกเปิดเผย</p>
          {story?.selectedChoiceId && <div className="effects"><span>YOUR PERSONAL ATTRIBUTES</span>{Object.entries(story.attributes).map(([key, value]) => <b key={key}>{key.toUpperCase()} {value}</b>)}</div>}
        </>
      )}
      {error && <p className="room-error" role="alert">{error}</p>}
      <small className="room-footnote">MVP · สูงสุด 8 คนต่อห้อง · ข้อมูลห้องยังไม่บันทึกถาวร</small>
    </section>
  );
}
