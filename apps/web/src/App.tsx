import { useMemo, useState } from "react";
import { PROJECT_NAME, storyChapters, strikerProfiles, type StoryChoice } from "@ego/shared";
import "./styles.css";
import MultiplayerPanel from "./components/MultiplayerPanel";

export default function App() {
  const [choice, setChoice] = useState<StoryChoice | null>(null);
  const [chapter, setChapter] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [playerName, setPlayerName] = useState("STRIKER 001");
  const [nameEditing, setNameEditing] = useState(false);
  const [selectedStrikerId, setSelectedStrikerId] = useState("isagi");
  const selectedStriker = strikerProfiles.find(item => item.id === selectedStrikerId) ?? strikerProfiles[0];
  const [attributes, setAttributes] = useState({ ego: 50, gameIq: 50, teamTrust: 50 });
  const [routeFlags, setRouteFlags] = useState<string[]>([]);
  const [rivalRecognition, setRivalRecognition] = useState(0);
  const [rivalRelationships, setRivalRelationships] = useState({ barou: { affinity: 0, rivalry: 0 }, isagi: { affinity: 0, rivalry: 0 }, bachira: { affinity: 0, rivalry: 0 } });
  const routeContext = routeFlags.includes("independent-route")
    ? "คู่แข่งเริ่มจับตาการเล่นแบบพึ่งพาตัวเองของคุณ และกำลังเตรียมปิดพื้นที่ที่คุณชอบใช้"
    : routeFlags.includes("observer-route")
      ? "คู่แข่งรู้ว่าคุณชอบอ่านเกม พวกเขาจึงเริ่มเคลื่อนไหวหลอกเพื่อป้อนข้อมูลผิดให้คุณ"
      : routeFlags.includes("cooperation-route")
        ? "คู่แข่งเริ่มจับทางการประสานงานของคุณ และพยายามตัดความเชื่อมโยงระหว่างผู้เล่น"
        : "คู่แข่งกำลังวิเคราะห์จุดแข็งจากการตัดสินใจที่ผ่านมา เพื่อหาวิธีหยุดคุณ";
  const activeChapter = storyChapters[chapter];
  const strongestBond = Object.entries(rivalRelationships).sort((a, b) => (b[1].affinity + b[1].rivalry) - (a[1].affinity + a[1].rivalry))[0];
  const chapterFiveContext = strongestBond && (strongestBond[1].affinity + strongestBond[1].rivalry) > 0
    ? strongestBond[0] === "barou" ? "Barou ไม่ลืมคำท้าของคุณ เขามองคุณเป็นคู่แข่งโดยตรงและรอพิสูจน์ว่าใครเหนือกว่า"
      : strongestBond[0] === "isagi" ? "Isagi เริ่มเข้าใจวิธีคิดของคุณ เขาต้องการทดสอบว่ามุมมองของคุณจะรับมือกับสถานการณ์ใหม่ได้หรือไม่"
      : "Bachira เริ่มเปิดใจร่วมสร้างจังหวะกับคุณ แต่เขายังต้องการเห็นว่าคุณจะตอบสนองต่อความคิดสร้างสรรค์ได้แค่ไหน"
    : "Barou, Isagi และ Bachira ต่างกำลังประเมินคุณ เลือกคนที่คุณต้องการสร้างความสัมพันธ์หรือการแข่งขันด้วย";
  const chapterSixContext = strongestBond && (strongestBond[1].affinity + strongestBond[1].rivalry) > 0
    ? strongestBond[0] === "barou" ? "RIVAL EVENT · Barou ยังจำคำท้าของคุณได้ เขาต้องการเห็นว่าคุณมีความสามารถพอจะยืนหยัดต่อหน้าเขาหรือไม่"
      : strongestBond[0] === "isagi" ? "RIVAL EVENT · Isagi ต้องการทดสอบว่าความเข้าใจในวิธีคิดของกันและกันจะช่วยให้คุณปรับตัวได้จริงหรือไม่"
      : "RIVAL EVENT · Bachira ต้องการทดลองจังหวะใหม่กับคุณ แต่เขาจะดูว่าคุณกล้าตอบสนองต่อความคิดที่คาดเดาไม่ได้แค่ไหน"
    : "RIVAL EVENT · ยังไม่มีคู่แข่งคนใดที่คุณสร้างสายสัมพันธ์ชัดเจน นี่คือโอกาสกำหนดทิศทางความสัมพันธ์ครั้งแรก";
  const rivalEventProfile = strongestBond && (strongestBond[1].affinity + strongestBond[1].rivalry) > 0
    ? {
        id: strongestBond[0],
        name: strongestBond[0] === "barou" ? "SHOEI BAROU" : strongestBond[0] === "isagi" ? "YOICHI ISAGI" : "MEGURU BACHIRA",
        type: strongestBond[0] === "barou" ? "DIRECT RIVALRY" : strongestBond[0] === "isagi" ? "TACTICAL RECOGNITION" : "CREATIVE BOND",
        score: strongestBond[1].affinity + strongestBond[1].rivalry,
        line: strongestBond[0] === "barou" ? "“อย่าคิดว่าคำท้าของนายจะทำให้ฉันยอมรับง่าย ๆ”" : strongestBond[0] === "isagi" ? "“ฉันอยากเห็นว่านายจะอ่านสถานการณ์นี้ต่างจากฉันยังไง”" : "“มาลองสร้างจังหวะที่ไม่มีใครคาดเดาได้กันเถอะ!”"
      }
    : { id: "unknown", name: "UNDECIDED RIVAL", type: "FIRST IMPRESSION", score: 0, line: "“แสดงให้เห็นก่อนว่านายเป็นผู้เล่นแบบไหน”" };
  const result = useMemo(() => choice?.result ?? null, [choice]);

  function selectChoice(item: StoryChoice) {
    setChoice(item);
    if (item.id === "challenge-barou") setRivalRelationships(current => ({ ...current, barou: { ...current.barou, rivalry: Math.min(100, current.barou.rivalry + 3) } }));
    if (item.id === "analyze-isagi") setRivalRelationships(current => ({ ...current, isagi: { ...current.isagi, affinity: Math.min(100, current.isagi.affinity + 2) } }));
    if (item.id === "connect-bachira") setRivalRelationships(current => ({ ...current, bachira: { ...current.bachira, affinity: Math.min(100, current.bachira.affinity + 3) } }));
    if (chapter === 3) {
      const gain = item.id === "build-link" ? 3 : item.id === "counter-read" ? 2 : 1;
      setRivalRecognition(value => Math.min(100, value + gain));
    }
    setRouteFlags(current => [...new Set([...current, ...item.flags])]);
    setAttributes(current => {
      const next = { ...current };
      for (const [key, delta] of Object.entries(item.effects)) {
        if (key in next) next[key as keyof typeof next] = Math.max(0, Math.min(100, next[key as keyof typeof next] + delta));
      }
      return next;
    });
    setShowResult(true);
  }

  function continueStory() {
    if (chapter >= storyChapters.length - 1) return;
    setChoice(null);
    setShowResult(false);
    setChapter(value => value + 1);
  }

  return (
    <main className="story-app">
      <header className="topbar">
        <a className="brand" href="#home"><span className="brand-mark">E</span><span><strong>BLUE LOCK</strong><small>EGO STRIKER WEB</small></span></a>
        <div className="top-meta"><span className="online-dot" /> STORY MODE <i /> BUILD 0.4.0</div>
      </header>

      <div className="story-layout">
        <aside className="profile-rail">
          <div className="rail-label">YOUR EGO PROFILE</div>
          <div className="avatar"> ego </div>
          {nameEditing ? <input className="name-input" value={playerName} onChange={e => setPlayerName(e.target.value.slice(0, 20))} onBlur={() => setNameEditing(false)} onKeyDown={e => e.key === "Enter" && setNameEditing(false)} autoFocus /> : <button className="player-name" onClick={() => setNameEditing(true)}>{playerName} <span>✎</span></button>}
          <div className="profile-stat"><span>STORY ROUTE</span><b>FIRST SELECTION</b></div>
          <div className="profile-stat"><span>CHAPTER</span><b>{String(chapter + 1).padStart(2, "0")} / {String(storyChapters.length).padStart(2, "0")}</b></div>
          <div className="rail-divider" />
          <div className="rail-label">PERSONAL ATTRIBUTES</div>
          <Stat label="EGO" value={attributes.ego} />
          <Stat label="GAME IQ" value={attributes.gameIq} />
          <Stat label="TEAM TRUST" value={attributes.teamTrust} />
          <Stat label="RIVAL RECOGNITION" value={rivalRecognition} />
          <div className="rival-mini"><span>RIVAL RELATIONSHIPS</span><small>BAROU · RIVALRY {rivalRelationships.barou.rivalry}</small><small>ISAGI · BOND {rivalRelationships.isagi.affinity}</small><small>BACHIRA · BOND {rivalRelationships.bachira.affinity}</small></div>
          <div className="rail-note"><span>●</span> YOUR CHOICES SHAPE YOUR ROUTE</div>
        </aside>

        <section className="story-main">
          <div className="chapter-top"><div><div className="eyebrow">BLUE LOCK PROJECT / STORY MODE / FIRST SELECTION</div><h1>{showResult ? "CONSEQUENCES" : activeChapter.sceneTitle}</h1></div><div className="chapter-count">CHAPTER <b>{String(chapter + 1).padStart(2, "0")}</b></div></div>
          <section className="cinematic">
            <div className="cinematic-overlay" />
            <div className="cinematic-content"><span className="scene-tag">{activeChapter.episode}</span><div className="cinematic-title">AWAKEN<br/><em>YOUR EGO.</em></div><p>BLUE LOCK — FIRST SELECTION</p></div>
            <div className="cinematic-side">STRIKER<br/>PROJECT<br/><b>{String(chapter + 1).padStart(3, "0")}</b></div>
          </section>

          {chapter === 5 && (
            <section className={`rival-cinematic rival-${rivalEventProfile.id}`} aria-live="polite">
              <div className="rival-cinematic-top"><span>SYNCED STORY EVENT · EPISODE 06</span><b>{rivalEventProfile.type}</b></div>
              <div className="rival-cinematic-body">
                <div className="rival-emblem">{rivalEventProfile.name.split(" ").map(part => part[0]).join("")}</div>
                <div className="rival-cinematic-copy"><small>YOUR ENCOUNTER</small><h2>{rivalEventProfile.name}</h2><p>{rivalEventProfile.line}</p></div>
                <div className="rival-bond-score"><strong>{rivalEventProfile.score}</strong><small>BOND</small></div>
              </div>
              <div className="rival-cinematic-foot"><span>RELATIONSHIP TRACE</span><i><b style={{ width: Math.min(100, rivalEventProfile.score * 10) + "%" }} /></i><small>{rivalEventProfile.score > 0 ? "PAST CHOICES DETECTED" : "NO PRIOR BOND"}</small></div>
            </section>
          )}

          {!showResult ? (
            <section className="decision-panel">
              <div className="scene-heading"><span className="scene-number">{String(chapter + 1).padStart(2, "0")}</span><div><div className="eyebrow">CURRENT SCENARIO</div><h2>{activeChapter.title}</h2></div></div>
              <p className="story-text">{chapter === 3 ? routeContext : chapter === 4 ? chapterFiveContext : chapter === 5 ? chapterSixContext : activeChapter.description}</p>
              <div className="dialogue"><span>PROJECT DIRECTIVE</span><p>“{chapter === 3 ? "คู่แข่งอ่านรูปแบบเดิมของนายออกแล้ว จงเลือกว่าจะตอบโต้ด้วยวิธีไหน" : chapter === 4 ? "เลือกว่าจะสร้างความเข้าใจหรือประกาศการแข่งขันกับใคร" : chapter === 5 ? "ความสัมพันธ์ที่สร้างไว้จะถูกทดสอบ จงเลือกว่าจะพิสูจน์ตัวเอง เรียนรู้ หรือสร้างจังหวะร่วมกัน" : activeChapter.dialogue}”</p></div>
              <div className="choice-heading"><span>MAKE YOUR DECISION</span><small>เลือกได้หนึ่งข้อ · ผลลัพธ์จะส่งผลต่อค่าสถานะของคุณ</small></div>
              <div className="choice-list">
                {activeChapter.choices.map((item, index) => <button className="choice-card" key={item.id} onClick={() => selectChoice(item)}><span className="choice-letter">{String.fromCharCode(65 + index)}</span><span className="choice-copy"><b>{item.title}</b><small>{item.description}</small></span><span className="choice-arrow">↗</span></button>)}
              </div>
            </section>
          ) : result && (
            <section className="decision-panel result-panel">
              <div className="result-kicker">YOUR PERSONAL STORY RESULT · {activeChapter.episode}</div>
              <h2>{result.title}</h2><p className="story-text">{result.body}</p>
              <div className="effects"><span>STATUS CHANGES</span>{Object.entries(choice?.effects ?? {}).map(([key, value]) => <b key={key}>{value >= 0 ? "＋" : "−"} {key.toUpperCase()} {Math.abs(value)}</b>)}</div>
              <div className="dialogue"><span>NARRATIVE UPDATE</span><p>{result.next}</p></div>
              {chapter < storyChapters.length - 1
                ? <button className="continue-button" onClick={continueStory}>CONTINUE STORY <span>→</span></button>
                : <div className="dialogue"><span>CHAPTER COMPLETE</span><p>คุณผ่านบททดสอบตัวอย่างทั้งหกแล้ว ระดับการยอมรับจากคู่แข่งของคุณคือ {rivalRecognition}/100 และเส้นทางถัดไปจะใช้ผลการตัดสินใจนี้</p></div>}
            </section>
          )}

          <section className="striker-archive">
            <div className="archive-heading"><div><div className="eyebrow">BLUE LOCK / PLAYER DATABASE</div><h2>STRIKER WEAPON ARCHIVE</h2></div><span>SELECT A PROFILE</span></div>
            <p className="archive-intro">เลือกนักเตะเพื่อดูอาวุธประจำตัวและสไตล์การเล่น ข้อมูลนี้เป็นโปรไฟล์อ้างอิง ไม่ได้เปลี่ยนรูปแบบเกมให้เป็นการควบคุมฟุตบอลแบบเรียลไทม์</p>
            <div className="striker-grid">
              {strikerProfiles.map(item => <button key={item.id} className={selectedStrikerId === item.id ? "striker-card active" : "striker-card"} onClick={() => setSelectedStrikerId(item.id)} aria-pressed={selectedStrikerId === item.id}>
                <span className="striker-index">BL / {String(strikerProfiles.indexOf(item) + 1).padStart(2, "0")}</span><b>{item.name}</b><small>{item.style}</small>
              </button>)}
            </div>
            <div className="weapon-detail"><div><span>SELECTED STRIKER</span><h3>{selectedStriker.name}</h3></div><div><span>SIGNATURE WEAPON</span><strong>{selectedStriker.weapon}</strong></div><p>{selectedStriker.description}</p><small>FOCUS ATTRIBUTE · {selectedStriker.attribute}</small></div>
          </section>
          <MultiplayerPanel displayName={playerName} selectedChoiceId={choice?.id} chapterNumber={chapter + 1} />
          <footer><span>{PROJECT_NAME}</span><span>UNOFFICIAL FAN PROJECT · STORY PROTOTYPE</span></footer>
        </section>
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return <div className="stat-row"><div><span>{label}</span><b>{value}</b></div><div className="stat-track"><i style={{ width: value + "%" }} /></div></div>;
}
