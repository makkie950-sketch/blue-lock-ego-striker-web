import { PROJECT_NAME, PROJECT_STATUS } from "@ego/shared";

export default function App() {
  return (
    <main className="shell">
      <section className="hero">
        <p className="eyebrow">PROJECT INITIALIZATION · PHASE 1</p>
        <h1>BLUE LOCK</h1>
        <h2>EGO STRIKER WEB</h2>
        <p className="status">{PROJECT_STATUS}</p>
        <p className="note">
          The foundation is being prepared. Gameplay and multiplayer features
          will be developed in later phases.
        </p>
        <small>{PROJECT_NAME}</small>
      </section>
    </main>
  );
}