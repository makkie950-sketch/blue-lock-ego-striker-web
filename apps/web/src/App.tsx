import { useMemo, useState } from "react";
import { PROJECT_NAME, firstSelectionChapter, type StoryChoice } from "@ego/shared";
import "./styles.css";

type Result = { title: string; body: string; effects: string[]; next: string };
const results: Record<string, Result> = {
  ego: { title: "คุณเลือกเชื่อมั่นในตัวเอง", body: "คุณตัดสินใจเล่นตามสัญชาตญาณของกองหน้า แม้เพื่อนร่วมทีมจะไม่เห็นด้วย การตัดสินใจครั้งนี้ทำให้ทุกคนเริ่มจับตามองคุณ", effects: ["EGO +2", "ความมั่นใจ +1", "ความไว้วางใจจากทีม -1"], next: "การทดสอบครั้งต่อไปจะเริ่มขึ้นโดยที่เพื่อนร่วมทีมยังไม่แน่ใจว่าจะร่วมมือกับคุณหรือไม่" },
  read: { title: "คุณเลือกอ่านเกมก่อนลงมือ", body: "คุณสังเกตตำแหน่งของเพื่อนและคู่แข่ง ก่อนเลือกจังหวะที่ทำให้ทีมได้เปรียบ คุณเริ่มเห็นรูปแบบการเคลื่อนไหวที่คนอื่นมองข้าม", effects: ["การอ่านเกม +2", "ความใจเย็น +1", "ความไว้วางใจจากทีม +1"], next: "ผู้เล่นคนหนึ่งเริ่มสนใจวิธีคิดของคุณ และอาจกลายเป็นคู่แข่งหรือพันธมิตรในอนาคต" },
  team: { title: "คุณเลือกใช้ทีมเป็นส่วนหนึ่งของแผน", body: "คุณประสานงานกับเพื่อนร่วมทีมเพื่อเปิดพื้นที่ ก่อนหาจังหวะสร้างโอกาสของตัวเอง การตัดสินใจนี้เปลี่ยนมุมมองของเพื่อนที่เคยไม่ไว้ใจคุณ", effects: ["การทำงานเป็นทีม +2", "ความไว้วางใจจากทีม +2", "EGO +1"], next: "ทีมเริ่มวางแผนร่วมกัน แต่คู่แข่งกำลังศึกษารูปแบบการเล่นของคุณอยู่" }
};

export default function App() {
  const [choice, setChoice] = useState<StoryChoice | null>(null);
  const [chapter, setChapter] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [playerName, setPlayerName] = useState("STRIKER 001");
  const [nameEditing, setNameEditing] = useState(false);
  const result = useMemo(() => choice ? results[choice.id] : null, [choice]);

  function selectChoice(item: StoryChoice) {
    setChoice(item);
    setShowResult(true);
  }
  function continueStory() {
    setChoice(null);
    setShowResult(false);
    setChapter((value) => value + 1);
  }

  return (
    <main className="story-app">
      <header className="topbar">
        <a className="brand" href="#home"><span className="brand-mark">E</span><span><strong>BLUE LOCK</strong><small>EGO STRIKER WEB</small></span></a>
        <div className="top-meta"><span className="online-dot" /> STORY MODE <i /> BUILD 0.3.0</div>
      </header>

      <div className="story-layout">
        <aside className="profile-rail">
          <div className="rail-label">YOUR EGO PROFILE</div>
          <div className="avatar"> ego </div>
          {nameEditing ? <input className="name-input" value={playerName} onChange={(e) => setPlayerName(e.target.value)} onBlur={() => setNameEditing(false)} onKeyDown={(e) => e.key === "Enter" && setNameEditing(false)} autoFocus /> : <button className="player-name" onClick={() => setNameEditing(true)}>{playerName} <span>✎</span></button>}
          <div className="profile-stat"><span>STORY ROUTE</span><b>FIRST SELECTION</b></div>
          <div className="profile-stat"><span>CHAPTER</span><b>{String(chapter + 1).padStart(2, "0")} / 11</b></div>
          <div className="rail-divider" />
          <div className="rail-label">PERSONAL ATTRIBUTES</div>
          <Stat label="EGO" value={choice?.id === "ego" ? 72 : 60} />
          <Stat label="GAME IQ" value={choice?.id === "read" ? 68 : 50} />
          <Stat label="TEAM TRUST" value={choice?.id === "team" ? 70 : choice?.id === "ego" ? 42 : 55} />
          <div className="rail-note"><span>●</span> YOUR CHOICES SHAPE YOUR ROUTE</div>
        </aside>

        <section className="story-main">
          <div className="chapter-top"><div><div className="eyebrow">BLUE LOCK PROJECT / STORY MODE / FIRST SELECTION</div><h1>{showResult ? "CONSEQUENCES" : chapter === 0 ? "THE STRIKER'S TEST" : "THE NEXT EVOLUTION"}</h1></div><div className="chapter-count">CHAPTER <b>{String(chapter + 1).padStart(2, "0")}</b></div></div>
          <section className="cinematic">
            <div className="cinematic-overlay" />
            <div className="cinematic-content"><span className="scene-tag">EPISODE 01 · THE BEGINNING</span><div className="cinematic-title">AWAKEN<br/><em>YOUR EGO.</em></div><p>BLUE LOCK — FIRST SELECTION</p></div>
            <div className="cinematic-side">STRIKER<br/>PROJECT<br/><b>001</b></div>
          </section>

          {!showResult ? (
            <section className="decision-panel">
              <div className="scene-heading"><span className="scene-number">01</span><div><div className="eyebrow">CURRENT SCENARIO</div><h2>{chapter === 0 ? firstSelectionChapter.title : "A NEW CHALLENGE AWAITS"}</h2></div></div>
              <p className="story-text">{chapter === 0 ? firstSelectionChapter.description : "การทดสอบดำเนินต่อไป ทุกการตัดสินใจจะส่งผลต่อเส้นทางส่วนตัวของคุณ ผู้เล่นคนอื่นในห้องเดียวกันจะมีสิทธิ์เลือกเส้นทางของตัวเองเช่นกัน"}</p>
              <div className="dialogue"><span>JINPACHI EGO</span><p>“ที่นี่ไม่มีใครจะมอบตำแหน่งกองหน้าอันดับหนึ่งให้นาย จงเลือกด้วยตัวเอง แล้วพิสูจน์ว่าการตัดสินใจของนายมีความหมาย!”</p></div>
              <div className="choice-heading"><span>MAKE YOUR DECISION</span><small>เลือกได้หนึ่งข้อ · ผลลัพธ์เป็นของคุณเอง</small></div>
              <div className="choice-list">
                {firstSelectionChapter.choices.map((item, index) => <button className="choice-card" key={item.id} onClick={() => selectChoice(item)}><span className="choice-letter">{String.fromCharCode(65 + index)}</span><span className="choice-copy"><b>{item.title}</b><small>{item.description}</small></span><span className="choice-arrow">↗</span></button>)}
              </div>
            </section>
          ) : result && (
            <section className="decision-panel result-panel">
              <div className="result-kicker">YOUR PERSONAL STORY RESULT</div>
              <h2>{result.title}</h2><p className="story-text">{result.body}</p>
              <div className="effects"><span>STATUS CHANGES</span>{result.effects.map((effect) => <b key={effect}>＋ {effect}</b>)}</div>
              <div className="dialogue"><span>NARRATIVE UPDATE</span><p>{result.next}</p></div>
              <button className="continue-button" onClick={continueStory}>CONTINUE STORY <span>→</span></button>
            </section>
          )}

          <div className="multiplayer-strip"><div className="multi-icon">◎</div><div><b>INDIVIDUAL CHOICE MULTIPLAYER</b><p>ผู้เล่นแต่ละคนมีเส้นทางและผลลัพธ์ของตัวเอง แม้อยู่ในเหตุการณ์เดียวกัน</p></div><span className="planned-pill">ROOM SYSTEM NEXT</span></div>
          <footer><span>{PROJECT_NAME}</span><span>UNOFFICIAL FAN PROJECT · STORY PROTOTYPE</span></footer>
        </section>
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return <div className="stat-row"><div><span>{label}</span><b>{value}</b></div><div className="stat-track"><i style={{ width: value + "%" }} /></div></div>;
}
