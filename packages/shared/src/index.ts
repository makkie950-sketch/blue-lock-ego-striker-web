export const PROJECT_NAME = "BLUE LOCK – EGO STRIKER WEB";
export const PROJECT_STATUS = "INTERACTIVE STORY PROTOTYPE";
export type Platform = "web" | "mobile" | "tablet";
export type MatchPhase = "lobby" | "warmup" | "playing" | "finished";

export type StoryChoice = {
  id: "ego" | "read" | "team";
  title: string;
  description: string;
};

export type PlayerStoryState = {
  playerId: string;
  chapterId: string;
  selectedChoiceId?: string;
  attributes: Record<string, number>;
  relationshipFlags: string[];
};

export type StoryRoomPlayer = {
  playerId: string;
  displayName: string;
  connected: boolean;
  storyState: PlayerStoryState;
};

export const firstSelectionChapter = {
  id: "first-selection-awakening",
  title: "การทดสอบแรก: จุดเริ่มต้นของอีโก้",
  description: "คุณได้รับจดหมายเรียกตัวเข้าสู่โครงการ Blue Lock และยืนอยู่ในห้องทดสอบร่วมกับกองหน้าคนอื่น ๆ ประตูจะเปิดในไม่ช้า เสียงประกาศดังขึ้น ทุกคนต้องตัดสินใจว่าจะใช้สัญชาตญาณแบบใดเพื่อเอาชีวิตรอดในการทดสอบแรก",
  choices: [
    { id: "ego", title: "เชื่อมั่นในสัญชาตญาณของตัวเอง", description: "เลือกเส้นทางที่ให้ความสำคัญกับอีโก้และการพิสูจน์ตัวเอง" },
    { id: "read", title: "อ่านสถานการณ์และประเมินทุกคนก่อน", description: "สังเกตคู่แข่ง พื้นที่ และจังหวะ ก่อนตัดสินใจ" },
    { id: "team", title: "สร้างโอกาสร่วมกับผู้เล่นคนอื่น", description: "ใช้ความร่วมมือเพื่อเพิ่มโอกาสรอดในการทดสอบ" }
  ] satisfies StoryChoice[]
} as const;
