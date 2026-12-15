import { useState } from "react";
import { PROJECT_NAME } from "@ego/shared";
import Scene3D from "./components/Scene3D";

type Panel = "home" | "training" | "locker" | "settings";

const navigation: { id: Panel; label: string; number: string }[] = [
  { id: "home", label: "HOME", number: "01" },
  { id: "training", label: "TRAINING", number: "02" },
  { id: "locker", label: "EGO LOCKER", number: "03" },
  { id: "settings", label: "SETTINGS", number: "04" }
];

export default function App() {
  const [panel, setPanel] = useState<Panel>("home");

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home" onClick={() => setPanel("home")} aria-label="EGO STRIKER home">
          <span className="brand-mark">E</span>
          <span><strong>BLUE LOCK</strong><small>EGO STRIKER WEB</small></span>
        </a>
        <div className="topbar-right">
          <span className="connection"><i /> FOUNDATION PREVIEW</span>
          <span className="version">BUILD 0.2.0</span>
        </div>
      </header>

      <div className="main-layout">
        <aside className="sidebar">
          <p className="side-label">MAIN MENU</p>
          <nav>
            {navigation.map((item) => (
              <button
                className={panel === item.id ? "nav-item active" : "nav-item"}
                key={item.id}
                onClick={() => setPanel(item.id)}
              >
                <span className="nav-number">{item.number}</span>
                <span>{item.label}</span>
                {panel === item.id && <span className="nav-arrow">›</span>}
              </button>
            ))}
          </nav>
          <div className="sidebar-bottom">
            <span className="ego-symbol"> ego </span>
            <p>AWAKEN YOUR EGO.</p>
            <small>PROJECT IN DEVELOPMENT</small>
          </div>
        </aside>

        <section className="content-area">
          <div className="page-heading">
            <div>
              <p className="eyebrow">BLUE LOCK PROJECT / {panel.toUpperCase()}</p>
              <h1>{panel === "home" ? "PROVE YOUR EGO." : navigation.find((item) => item.id === panel)?.label}</h1>
            </div>
            <div className="player-placeholder"><span>GUEST</span><b>G</b></div>
          </div>

          {panel === "home" && (
            <>
              <section className="feature-card">
                <div className="feature-copy">
                  <span className="tag">3D FIELD PREVIEW</span>
                  <h2>THE WORLD<br /><em>IS YOUR FIELD.</em></h2>
                  <p>ก้าวเข้าสู่สนามจำลอง 3D สำรวจสนามและเตรียมพร้อมสำหรับระบบฟุตบอลที่จะพัฒนาในขั้นตอนถัดไป</p>
                  <button className="primary-button" onClick={() => setPanel("training")}>
                    EXPLORE TRAINING <span>↗</span>
                  </button>
                </div>
                <div className="feature-scene"><Scene3D /></div>
                <div className="feature-index">FIELD / 001</div>
              </section>
              <div className="info-grid">
                <article className="info-card"><span className="info-number">01</span><div><b>3D ENVIRONMENT</b><p>สนามฟุตบอลจำลองพร้อมกล้องหมุนดูได้</p></div><span className="coming">PREVIEW</span></article>
                <article className="info-card"><span className="info-number">02</span><div><b>MULTIPLAYER</b><p>ระบบแข่งขันออนไลน์อยู่ในแผนพัฒนา</p></div><span className="coming">PLANNED</span></article>
                <article className="info-card"><span className="info-number">03</span><div><b>EGO ABILITIES</b><p>ระบบตัวละครและสกิลจะเพิ่มภายหลัง</p></div><span className="coming">PLANNED</span></article>
              </div>
            </>
          )}

          {panel === "training" && (
            <section className="wide-panel">
              <div className="panel-intro"><span className="tag">TRAINING ZONE / PREVIEW</span><h2>สนามฝึกซ้อม 3D</h2><p>ขณะนี้เป็นฉากสนามจำลองสำหรับทดสอบภาพและกล้องเท่านั้น ยังไม่มีระบบควบคุมนักฟุตบอลหรือการแข่งขัน</p></div>
              <div className="training-scene"><Scene3D /></div>
              <p className="hint">คำแนะนำ: ลากเมาส์หรือใช้นิ้วเพื่อหมุนมุมกล้อง และเลื่อนเพื่อซูม</p>
            </section>
          )}

          {panel === "locker" && (
            <section className="wide-panel empty-panel"><span className="tag">PLAYER COLLECTION</span><h2>EGO LOCKER</h2><p>พื้นที่สำหรับตัวละคร ชุดแข่ง และความสามารถของผู้เล่น จะเปิดใช้งานเมื่อเริ่มพัฒนาระบบตัวละคร</p><span className="large-ego">EGO</span><span className="coming">COMING IN A FUTURE PHASE</span></section>
          )}

          {panel === "settings" && (
            <section className="wide-panel settings-panel"><span className="tag">CONFIGURATION</span><h2>PROJECT SETTINGS</h2><div className="setting-row"><div><b>Graphics preview</b><p>แสดงฉากสนาม 3D ในหน้าเว็บ</p></div><span className="setting-value">ON</span></div><div className="setting-row"><div><b>Language</b><p>ภาษาเมนูในเวอร์ชันปัจจุบัน</p></div><span className="setting-value">TH / EN</span></div><div className="setting-row"><div><b>Game status</b><p>ระบบเกมจริงยังอยู่ระหว่างพัฒนา</p></div><span className="setting-value">PRE-ALPHA</span></div></section>
          )}
          <footer className="footer"><span>{PROJECT_NAME}</span><span>UNOFFICIAL FAN PROJECT · DEVELOPMENT BUILD</span></footer>
        </section>
      </div>
    </main>
  );
}