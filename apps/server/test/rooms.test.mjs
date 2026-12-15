import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import WebSocket from "ws";

let serverProcess;
let port;
const clients = [];

async function freePort() {
  const probe = createServer();
  await new Promise(resolve => probe.listen(0, "127.0.0.1", resolve));
  const address = probe.address();
  const chosen = address.port;
  await new Promise((resolve, reject) => probe.close(error => error ? reject(error) : resolve()));
  return chosen;
}

async function waitForHealth(url) {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  throw new Error("Multiplayer server did not become ready");
}

function createClient() {
  const ws = new WebSocket(`ws://127.0.0.1:${port}/ws`);
  const queue = [];
  const waiters = [];
  ws.on("message", raw => {
    const message = JSON.parse(raw.toString());
    const index = waiters.findIndex(waiter => waiter.predicate(message));
    if (index >= 0) {
      const [waiter] = waiters.splice(index, 1);
      clearTimeout(waiter.timer);
      waiter.resolve(message);
    } else queue.push(message);
  });
  const client = {
    ws,
    async open() {
      await new Promise((resolve, reject) => {
        ws.once("open", resolve);
        ws.once("error", reject);
      });
      await client.waitFor("connected");
    },
    send(type, payload = {}) {
      ws.send(JSON.stringify({ type, ...payload }));
    },
    waitFor(type, predicate = () => true) {
      const matches = message => message.type === type && predicate(message);
      const existing = queue.findIndex(matches);
      if (existing >= 0) return Promise.resolve(queue.splice(existing, 1)[0]);
      return new Promise((resolve, reject) => {
        const waiter = { predicate: matches, resolve, reject, timer: null };
        waiter.timer = setTimeout(() => {
          const index = waiters.indexOf(waiter);
          if (index >= 0) waiters.splice(index, 1);
          reject(new Error(`Timed out waiting for ${type}`));
        }, 5000);
        waiters.push(waiter);
      });
    },
    close() {
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) ws.close();
    }
  };
  clients.push(client);
  return client;
}

before(async () => {
  port = await freePort();
  serverProcess = spawn(process.execPath, ["--import", "tsx", "src/index.ts"], {
    cwd: process.cwd(),
    env: { ...process.env, PORT: String(port) },
    stdio: "ignore"
  });
  await waitForHealth(`http://127.0.0.1:${port}/`);
});

after(async () => {
  for (const client of clients) client.close();
  if (serverProcess && serverProcess.exitCode === null) {
    serverProcess.kill("SIGTERM");
    await new Promise(resolve => serverProcess.once("exit", resolve));
  }
});

test("players can choose independently and progress chapters separately", async () => {
  const first = createClient();
  await first.open();
  first.send("create_room", { displayName: "STRIKER A" });
  const created = await first.waitFor("room_joined");
  const roomId = created.room.roomId;

  const second = createClient();
  await second.open();
  second.send("join_room", { displayName: "STRIKER B", roomId });
  await second.waitFor("room_joined");

  first.send("choose", { choiceId: "ego" });
  const firstChoice = await first.waitFor("choice_result");
  assert.equal(firstChoice.yourStoryState.selectedChoiceId, "ego");
  assert.equal(firstChoice.yourStoryState.attributes.ego, 52);

  second.send("choose", { choiceId: "team" });
  const secondChoice = await second.waitFor("choice_result");
  assert.equal(secondChoice.yourStoryState.selectedChoiceId, "team");
  assert.equal(secondChoice.yourStoryState.attributes.teamTrust, 52);
  assert.equal(secondChoice.yourStoryState.attributes.ego, 51);

  first.send("advance_chapter", { chapterNumber: 2 });
  const firstAdvanced = await first.waitFor("chapter_advanced");
  assert.equal(firstAdvanced.yourStoryState.chapterId, "first-selection-reading");
  assert.equal(firstAdvanced.yourStoryState.selectedChoiceId, undefined);

  const roster = await second.waitFor("room_update", message =>
    message.room.players.some(player => player.displayName === "STRIKER A" && player.chapterNumber === 2) &&
    message.room.players.some(player => player.displayName === "STRIKER B" && player.chapterNumber === 1)
  );
  assert.equal(roster.room.players.length, 2);

  second.send("advance_chapter", { chapterNumber: 2 });
  await second.waitFor("chapter_advanced");
  second.send("choose", { choiceId: "adapt" });
  const secondNextChoice = await second.waitFor("choice_result");
  assert.equal(secondNextChoice.yourStoryState.selectedChoiceId, "adapt");
  assert.equal(secondNextChoice.yourStoryState.attributes.gameIq, 52);
  assert.equal(secondNextChoice.yourStoryState.attributes.teamTrust, 53);

  second.send("advance_chapter", { chapterNumber: 3 });
  const secondThird = await second.waitFor("chapter_advanced");
  assert.equal(secondThird.yourStoryState.chapterId, "first-selection-awakening-choice");
  second.send("choose", { choiceId: "vision" });
  await second.waitFor("choice_result");
  second.send("advance_chapter", { chapterNumber: 4 });
  const secondFourth = await second.waitFor("chapter_advanced");
  assert.equal(secondFourth.yourStoryState.chapterId, "first-selection-rival-read");
  second.send("choose", { choiceId: "counter-read" });
  const fourthChoice = await second.waitFor("choice_result");
  assert.equal(fourthChoice.yourStoryState.selectedChoiceId, "counter-read");
  assert.ok(fourthChoice.yourStoryState.relationshipFlags.includes("counter-read-route"));
  assert.equal(fourthChoice.yourStoryState.rivalRecognition, 2);
  assert.equal(typeof fourthChoice.rivalReaction, "string");
  second.send("advance_chapter", { chapterNumber: 5 });
  const fifthChapter = await second.waitFor("chapter_advanced");
  assert.equal(fifthChapter.yourStoryState.chapterId, "first-selection-rival-bonds");
  second.send("choose", { choiceId: "connect-bachira" });
  const bondChoice = await second.waitFor("choice_result");
  assert.equal(bondChoice.yourStoryState.rivalRelationships.find(item => item.rivalId === "bachira").affinity, 3);
  second.send("advance_chapter", { chapterNumber: 6 });
  const sixthChapter = await second.waitFor("chapter_advanced");
  assert.equal(sixthChapter.yourStoryState.chapterId, "first-selection-rival-event");
  second.send("choose", { choiceId: "rival-event-connect" });
  const rivalEvent = await second.waitFor("choice_result");
  assert.equal(rivalEvent.yourStoryState.selectedChoiceId, "rival-event-connect");
  assert.ok(rivalEvent.yourStoryState.relationshipFlags.includes("rival-event-connect"));
  assert.equal(rivalEvent.yourStoryState.attributes.teamTrust, 57);

  first.send("choose", { choiceId: "adapt" });
  await first.waitFor("choice_result");
  first.send("advance_chapter", { chapterNumber: 3 });
  await first.waitFor("chapter_advanced");
  first.send("choose", { choiceId: "vision" });
  await first.waitFor("choice_result");
  first.send("advance_chapter", { chapterNumber: 4 });
  await first.waitFor("chapter_advanced");
  first.send("choose", { choiceId: "counter-read" });
  await first.waitFor("choice_result");
  first.send("advance_chapter", { chapterNumber: 5 });
  await first.waitFor("chapter_advanced");
  first.send("choose", { choiceId: "challenge-barou" });
  await first.waitFor("choice_result");
  first.send("advance_chapter", { chapterNumber: 6 });
  await first.waitFor("chapter_advanced");
  first.send("start_cinematic");
  const hostCinematic = await first.waitFor("cinematic_started");
  const guestCinematic = await second.waitFor("cinematic_started");
  assert.equal(hostCinematic.cinematic.eventId, guestCinematic.cinematic.eventId);
  assert.equal(guestCinematic.cinematic.chapterNumber, 6);
  second.send("cinematic_control", { eventId: hostCinematic.cinematic.eventId, action: "pause", position: 12 });
  const deniedControl = await second.waitFor("error", message => message.code === "HOST_ONLY");
  assert.equal(deniedControl.code, "HOST_ONLY");
  first.send("cinematic_control", { eventId: hostCinematic.cinematic.eventId, action: "pause", position: 12 });
  const hostPause = await first.waitFor("cinematic_control");
  const guestPause = await second.waitFor("cinematic_control");
  assert.equal(hostPause.control.action, "pause");
  assert.equal(guestPause.control.eventId, hostCinematic.cinematic.eventId);
  assert.equal(guestPause.control.position, 12);
  first.send("cinematic_control", { eventId: hostCinematic.cinematic.eventId, action: "seek", position: 25 });
  const hostSeek = await first.waitFor("cinematic_control");
  const guestSeek = await second.waitFor("cinematic_control");
  assert.equal(hostSeek.control.action, "seek");
  assert.equal(guestSeek.control.position, 25);
  first.send("finish_cinematic");
  await first.waitFor("cinematic_finished");
  await second.waitFor("cinematic_finished");
});
