import { createServer } from "node:http";
import { randomBytes, randomUUID } from "node:crypto";
import { WebSocket, WebSocketServer, type RawData } from "ws";
import { storyChapters, getStoryChapter, type PlayerStoryState } from "@ego/shared";
type Player = { playerId: string; displayName: string; connected: boolean; chapterNumber: number; state: PlayerStoryState };
type Room = { roomId: string; hostPlayerId: string; players: Map<string, Player>; cinematic: { eventId: string; chapterNumber: number; startedAt: number; startedBy: string } | null };
type Client = WebSocket & { playerId?: string; roomId?: string };

const rooms = new Map<string, Room>();
const clients = new Set<Client>();
const port = Number(process.env.PORT ?? 3001);
const maxPlayers = 8;

const server = createServer((_req, res) => {
  res.writeHead(200, { "content-type": "application/json; charset=utf-8", "access-control-allow-origin": "*" });
  res.end(JSON.stringify({ name: "BLUE LOCK – EGO STRIKER WEB", status: "multiplayer-room-server", websocket: "/ws", rooms: rooms.size, persistence: "in-memory" }));
});
const wss = new WebSocketServer({ noServer: true });

server.on("upgrade", (req, socket, head) => {
  if (req.url !== "/ws") { socket.write("HTTP/1.1 404 Not Found\r\n\r\n"); socket.destroy(); return; }
  wss.handleUpgrade(req, socket, head, ws => wss.emit("connection", ws, req));
});

function send(ws: WebSocket, type: string, data: Record<string, unknown> = {}) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type, ...data }));
}
function fail(ws: WebSocket, code: string, message: string) { send(ws, "error", { code, message }); }
function makeCode() { return randomBytes(4).toString("hex").slice(0, 6).toUpperCase(); }
function roomView(room: Room) {
  return { roomId: room.roomId, hostPlayerId: room.hostPlayerId, cinematic: room.cinematic,
    players: [...room.players.values()].map(p => ({ playerId: p.playerId, displayName: p.displayName, connected: p.connected, chapterNumber: p.chapterNumber, hasChosen: Boolean(p.state.selectedChoiceId) })) };
}
function broadcast(room: Room) {
  const view = roomView(room);
  for (const client of clients) if (client.roomId === room.roomId) send(client, "room_update", { room: view });
}
function nameOf(value: unknown) { return typeof value === "string" && value.trim() ? value.trim().slice(0, 20) : "STRIKER"; }
function current(client: Client) {
  const room = client.roomId ? rooms.get(client.roomId) : undefined;
  const player = room && client.playerId ? room.players.get(client.playerId) : undefined;
  return { room, player };
}
function newPlayer(displayName: unknown): Player {
  const playerId = randomUUID();
  return { playerId, displayName: nameOf(displayName), connected: true, chapterNumber: 1,
    state: { playerId, chapterId: storyChapters[0].id, attributes: { ego: 50, gameIq: 50, teamTrust: 50 }, relationshipFlags: [], rivalRecognition: 0, rivalRelationships: [
      { rivalId: "barou", affinity: 0, rivalry: 0 },
      { rivalId: "isagi", affinity: 0, rivalry: 0 },
      { rivalId: "bachira", affinity: 0, rivalry: 0 }
    ] } };
}
function clientsHasPlayer(room: Room, playerId: string) {
  return [...clients].some(c => c.roomId === room.roomId && c.playerId === playerId);
}
function handle(client: Client, raw: RawData) {
  let msg: any;
  try { msg = JSON.parse(raw.toString()); } catch { fail(client, "INVALID_JSON", "ข้อมูลที่ส่งมาไม่ใช่ JSON"); return; }
  if (!msg || typeof msg.type !== "string") { fail(client, "INVALID_MESSAGE", "ไม่พบประเภทคำสั่ง"); return; }

  if (msg.type === "create_room" || msg.type === "join_room") {
    if (client.roomId) { fail(client, "ALREADY_IN_ROOM", "คุณอยู่ในห้องแล้ว"); return; }
    let room: Room | undefined;
    if (msg.type === "create_room") {
      let code = makeCode(); while (rooms.has(code)) code = makeCode();
      const player = newPlayer(msg.displayName);
      room = { roomId: code, hostPlayerId: player.playerId, players: new Map([[player.playerId, player]]), cinematic: null };
      rooms.set(code, room);
    } else {
      const code = typeof msg.roomId === "string" ? msg.roomId.trim().toUpperCase() : "";
      room = rooms.get(code);
      if (!room) { fail(client, "ROOM_NOT_FOUND", "ไม่พบห้องนี้"); return; }
      if (room.players.size >= maxPlayers) { fail(client, "ROOM_FULL", "ห้องนี้มีผู้เล่นครบแล้ว"); return; }
      const player = newPlayer(msg.displayName);
      room.players.set(player.playerId, player);
    }
    const player = [...room.players.values()].find(p => p.connected && !clientsHasPlayer(room!, p.playerId));
    if (!player) { fail(client, "JOIN_FAILED", "ไม่สามารถเข้าห้องได้"); return; }
    client.roomId = room.roomId; client.playerId = player.playerId;
    send(client, "room_joined", { playerId: player.playerId, room: roomView(room), yourStoryState: player.state });
    broadcast(room);
    return;
  }

  const { room, player } = current(client);
  if (!room || !player) { fail(client, "NOT_IN_ROOM", "กรุณาสร้างหรือเข้าร่วมห้องก่อน"); return; }
  if (msg.type === "choose") {
    const activeChapter = getStoryChapter(player.chapterNumber);
    const selected = activeChapter?.choices.find(c => c.id === msg.choiceId);
    if (!selected) { fail(client, "INVALID_CHOICE", "ไม่พบตัวเลือกนี้"); return; }
    if (player.state.selectedChoiceId) { fail(client, "CHOICE_LOCKED", "คุณเลือกไปแล้วในบทนี้"); return; }
    player.state.selectedChoiceId = selected.id;
    for (const [attribute, delta] of Object.entries(selected.effects)) {
      player.state.attributes[attribute] = (player.state.attributes[attribute] ?? 0) + delta;
    }
    for (const flag of selected.flags) {
      if (!player.state.relationshipFlags.includes(flag)) player.state.relationshipFlags.push(flag);
    }
    const bond = player.state.rivalRelationships.find(item =>
      (selected.id === "challenge-barou" && item.rivalId === "barou") ||
      (selected.id === "analyze-isagi" && item.rivalId === "isagi") ||
      (selected.id === "connect-bachira" && item.rivalId === "bachira")
    );
    if (bond) {
      if (selected.id === "challenge-barou") bond.rivalry = Math.min(100, bond.rivalry + 3);
      else bond.affinity = Math.min(100, bond.affinity + (selected.id === "connect-bachira" ? 3 : 2));
    }
    const recognitionGain = player.chapterNumber === 4
      ? selected.id === "build-link" ? 3 : selected.id === "counter-read" ? 2 : 1
      : 0;
    player.state.rivalRecognition = Math.min(100, (player.state.rivalRecognition ?? 0) + recognitionGain);
    const rivalReaction = player.state.rivalRecognition >= 3
      ? "คู่แข่งเริ่มยอมรับว่าคุณเป็นผู้เล่นที่ต้องจับตามอง"
      : player.state.rivalRecognition >= 1
        ? "คู่แข่งเริ่มจดจำรูปแบบการเล่นและชื่อของคุณ"
        : "คู่แข่งยังประเมินความสามารถของคุณไม่ชัดเจน";
    const relationshipReaction = bond
      ? bond.rivalry > 0 ? "ความท้าทายระหว่างคุณกับ Barou เพิ่มขึ้น" : `ความเข้าใจระหว่างคุณกับ ${bond.rivalId} เพิ่มขึ้น`
      : rivalReaction;
    send(client, "choice_result", { choiceId: selected.id, yourStoryState: player.state, result: selected.result, rivalReaction: relationshipReaction });
    broadcast(room);
    return;
  }
  if (msg.type === "advance_chapter") {
    const target = Number(msg.chapterNumber);
    if (!player.state.selectedChoiceId) { fail(client, "CHOICE_REQUIRED", "กรุณาเลือกตัวเลือกของบทนี้ก่อน"); return; }
    if (!Number.isInteger(target) || target !== player.chapterNumber + 1 || !getStoryChapter(target)) {
      fail(client, "INVALID_CHAPTER", "หมายเลขบทถัดไปไม่ถูกต้อง");
      return;
    }
    player.chapterNumber = target;
    player.state.chapterId = getStoryChapter(target)!.id;
    delete player.state.selectedChoiceId;
    send(client, "chapter_advanced", { chapterNumber: target, yourStoryState: player.state });
    broadcast(room);
    return;
  }
  if (msg.type === "start_cinematic") {
    if (player.playerId !== room.hostPlayerId) { fail(client, "HOST_ONLY", "เฉพาะหัวหน้าห้องเท่านั้นที่เริ่มฉากพร้อมกันได้"); return; }
    if (player.chapterNumber < 6) { fail(client, "CINEMATIC_LOCKED", "ต้องปลดล็อกบทที่ 6 ก่อนเริ่มฉากพิเศษ"); return; }
    if (room.cinematic) { fail(client, "CINEMATIC_ACTIVE", "ฉากพิเศษกำลังเล่นอยู่"); return; }
    room.cinematic = { eventId: randomUUID(), chapterNumber: 6, startedAt: Date.now(), startedBy: player.playerId };
    for (const member of clients) if (member.roomId === room.roomId) send(member, "cinematic_started", { cinematic: room.cinematic });
    broadcast(room);
    return;
  }
  if (msg.type === "cinematic_control") {
    if (player.playerId !== room.hostPlayerId) { fail(client, "HOST_ONLY", "เฉพาะหัวหน้าห้องเท่านั้นที่ควบคุมการเล่นฉากได้"); return; }
    if (!room.cinematic || msg.eventId !== room.cinematic.eventId) { fail(client, "NO_CINEMATIC", "ไม่พบฉากที่ตรงกับ Event ปัจจุบัน"); return; }
    const action = msg.action;
    if (action !== "play" && action !== "pause" && action !== "seek") { fail(client, "INVALID_CINEMATIC_ACTION", "คำสั่งควบคุมฉากไม่ถูกต้อง"); return; }
    const position = Number(msg.position);
    if (!Number.isFinite(position) || position < 0 || position > 86400) { fail(client, "INVALID_CINEMATIC_POSITION", "ตำแหน่งเวลาไม่ถูกต้อง"); return; }
    const control = { eventId: room.cinematic.eventId, action, position, issuedAt: Date.now() };
    for (const member of clients) if (member.roomId === room.roomId) send(member, "cinematic_control", { control });
    return;
  }
  if (msg.type === "finish_cinematic") {
    if (player.playerId !== room.hostPlayerId) { fail(client, "HOST_ONLY", "เฉพาะหัวหน้าห้องเท่านั้นที่จบฉากพร้อมกันได้"); return; }
    if (!room.cinematic) { fail(client, "NO_CINEMATIC", "ไม่มีฉากพิเศษที่กำลังเล่น"); return; }
    const finished = room.cinematic.eventId;
    room.cinematic = null;
    for (const member of clients) if (member.roomId === room.roomId) send(member, "cinematic_finished", { eventId: finished });
    broadcast(room);
    return;
  }
  if (msg.type === "get_room") { send(client, "room_update", { room: roomView(room), yourStoryState: player.state }); return; }
  if (msg.type === "leave_room") {
    room.players.delete(player.playerId); client.roomId = undefined; client.playerId = undefined; send(client, "room_left");
    if (!room.players.size) rooms.delete(room.roomId);
    else { if (room.hostPlayerId === player.playerId) room.hostPlayerId = room.players.keys().next().value!; broadcast(room); }
    return;
  }
  fail(client, "UNKNOWN_ACTION", "ไม่รู้จักคำสั่งนี้");
}
wss.on("connection", socket => {
  const client = socket as Client; clients.add(client);
  send(client, "connected", { protocolVersion: 1, maxPlayersPerRoom: maxPlayers });
  client.on("message", raw => handle(client, raw));
  client.on("close", () => {
    clients.delete(client);
    const { room, player } = current(client);
    if (!room || !player) return;
    player.connected = false;
    if (room.hostPlayerId === player.playerId) {
      const next = [...room.players.values()].find(p => p.connected);
      if (next) room.hostPlayerId = next.playerId;
    }
    broadcast(room);
  });
});
server.listen(port, "0.0.0.0", () => console.log(`EGO STRIKER multiplayer server listening on :${port}`));
