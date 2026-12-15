export const PROJECT_NAME = "BLUE LOCK – EGO STRIKER WEB";
export const PROJECT_STATUS = "CHOICE-DRIVEN STORY PROTOTYPE";
export type Platform = "web" | "mobile" | "tablet";
export type MatchPhase = "lobby" | "warmup" | "playing" | "finished";

export type StoryChoice = {
  id: string;
  title: string;
  description: string;
  effects: Record<string, number>;
  flags: string[];
  result: { title: string; body: string; next: string };
};

export type StoryChapter = {
  id: string;
  title: string;
  episode: string;
  sceneTitle: string;
  description: string;
  dialogue: string;
  choices: StoryChoice[];
};

export type RivalRelationship = { rivalId: string; affinity: number; rivalry: number; };

export type PlayerStoryState = {
  playerId: string;
  chapterId: string;
  selectedChoiceId?: string;
  attributes: Record<string, number>;
  relationshipFlags: string[];
  rivalRecognition: number;
  rivalRelationships: RivalRelationship[];
};

export type StoryRoomPlayer = {
  playerId: string;
  displayName: string;
  connected: boolean;
  storyState: PlayerStoryState;
};

export const storyChapters: StoryChapter[] = [
  {
    id: "first-selection-awakening",
    title: "การทดสอบแรก: จุดเริ่มต้นของอีโก้",
    episode: "EPISODE 01 · THE BEGINNING",
    sceneTitle: "THE STRIKER'S TEST",
    description: "ประตูสนามฝึกปิดลง ผู้เล่นในห้องได้รับโจทย์เดียวกัน: แสดงให้เห็นว่าตัวเองมีอะไรที่กองหน้าคนอื่นไม่มี เสียงนับถอยหลังดังขึ้น และทุกสายตากำลังจับจ้องไปยังลูกบอลตรงกลางสนาม",
    dialogue: "อย่าถามว่าคนอื่นจะทำอะไร จงตัดสินใจว่าตัวเองจะสร้างโอกาสได้อย่างไร",
    choices: [
      { id: "ego", title: "พุ่งเข้าหาโอกาสแรกทันที", description: "เสี่ยงเปิดเกมด้วยตัวเอง เพื่อประกาศว่าคุณพร้อมเป็นศูนย์กลาง", effects: { ego: 2, teamTrust: -1 }, flags: ["independent-route"], result: { title: "คุณเปิดเกมด้วยอีโก้", body: "คุณตัดสินใจเคลื่อนตัวก่อนคนอื่นและบังคับให้ทุกคนต้องตอบสนองต่อจังหวะของคุณ การเริ่มต้นที่รวดเร็วทำให้คู่แข่งเริ่มระวังคุณ", next: "แต่การเล่นคนเดียวอาจทำให้คุณพลาดข้อมูลสำคัญจากผู้เล่นรอบตัว" } },
      { id: "read", title: "อ่านตำแหน่งทุกคนก่อนขยับ", description: "สังเกตพื้นที่ว่างและรูปแบบการเคลื่อนไหว เพื่อเลือกจังหวะที่คุ้มค่าที่สุด", effects: { gameIq: 2, teamTrust: 1 }, flags: ["observer-route"], result: { title: "คุณมองเห็นรูปแบบที่ซ่อนอยู่", body: "คุณไม่รีบร้อน แต่เก็บข้อมูลจากการเคลื่อนที่ของทุกคน ก่อนเลือกตำแหน่งที่เปิดโอกาสให้คุณได้เปรียบ", next: "ข้อมูลที่คุณเก็บได้อาจช่วยให้คาดเดาการเคลื่อนไหวครั้งต่อไปได้" } },
      { id: "team", title: "ประสานจังหวะกับคนใกล้ตัว", description: "สร้างจังหวะร่วมกันก่อนหาพื้นที่สำหรับโอกาสของตัวเอง", effects: { teamTrust: 2, ego: 1 }, flags: ["cooperation-route"], result: { title: "คุณสร้างจังหวะจากความร่วมมือ", body: "การส่งสัญญาณและเคลื่อนที่ประสานกันทำให้เกิดพื้นที่ใหม่ คุณเริ่มเข้าใจว่าความร่วมมือก็สามารถเปิดทางให้อีโก้ของตัวเองได้", next: "อย่างไรก็ตาม คู่แข่งอาจเริ่มอ่านรูปแบบการประสานงานของคุณ" } }
    ]
  },
  {
    id: "first-selection-reading",
    title: "บททดสอบที่สอง: อ่านเกมหรือสร้างเกม",
    episode: "EPISODE 02 · PRESSURE",
    sceneTitle: "THE PRESSURE SHIFT",
    description: "การทดสอบเข้าสู่ช่วงกดดัน พื้นที่เล่นแคบลงและคู่แข่งเริ่มปรับตัวตามสิ่งที่คุณทำในรอบแรก คุณได้รับโอกาสเพียงครั้งเดียวในการเปลี่ยนจังหวะของสถานการณ์",
    dialogue: "คนที่เก่งไม่ได้มีแค่แผนเดียว จงพิสูจน์ว่านายปรับตัวได้เมื่อสนามเปลี่ยนไป",
    choices: [
      { id: "breakthrough", title: "ฝ่าการประกบด้วยการเคลื่อนที่ฉับพลัน", description: "ใช้ความมั่นใจและจังหวะที่คาดไม่ถึงเพื่อสร้างช่องทางใหม่", effects: { ego: 2, gameIq: 1 }, flags: ["breakthrough-route"], result: { title: "คุณทำลายจังหวะการประกบ", body: "การเปลี่ยนจังหวะอย่างเด็ดขาดทำให้คู่แข่งเสียตำแหน่งชั่วครู่ คุณได้พื้นที่สำหรับสร้างโอกาสของตัวเอง", next: "คู่แข่งจะเริ่มจับตาจังหวะเร่งเกมของคุณมากขึ้น" } },
      { id: "adapt", title: "หลอกให้คู่แข่งเปิดพื้นที่", description: "เปลี่ยนรูปแบบการเคลื่อนที่เพื่อบังคับให้ฝ่ายตรงข้ามเผยช่องว่าง", effects: { gameIq: 2, teamTrust: 1 }, flags: ["adaptive-route"], result: { title: "คุณเปลี่ยนแรงกดดันให้เป็นข้อมูล", body: "คุณใช้การเคลื่อนที่ล่อให้คู่แข่งเปิดพื้นที่ ก่อนเลือกทางที่ปลอดภัยและมีประสิทธิภาพกว่าเดิม", next: "ความสามารถในการอ่านเกมของคุณกำลังกลายเป็นจุดเด่น" } },
      { id: "linkup", title: "ใช้การประสานงานเปลี่ยนทิศทางเกม", description: "เชื่อมจังหวะกับผู้เล่นที่เข้าใจแผน เพื่อเปิดทางเลือกใหม่", effects: { teamTrust: 2, gameIq: 1 }, flags: ["linkup-route"], result: { title: "คุณสร้างทางเลือกที่คาดไม่ถึง", body: "การประสานจังหวะทำให้แนวรับต้องแบ่งความสนใจ คุณใช้ช่วงเวลานั้นหาพื้นที่ที่เหมาะกับตัวเอง", next: "ความไว้ใจที่สร้างขึ้นอาจเป็นข้อได้เปรียบในสถานการณ์ถัดไป" } }
    ]
  },
  {
    id: "first-selection-awakening-choice",
    title: "บททดสอบที่สาม: ค้นหาอาวุธของตัวเอง",
    episode: "EPISODE 03 · YOUR WEAPON",
    sceneTitle: "DEFINE YOUR WEAPON",
    description: "ก่อนเข้าสู่ด่านต่อไป คุณต้องเลือกจุดแข็งที่จะพัฒนาอย่างจริงจัง ทุกเส้นทางมีข้อแลกเปลี่ยน และไม่มีคำตอบที่ดีที่สุดสำหรับทุกคน",
    dialogue: "อาวุธของนายต้องทำให้คนอื่นจดจำได้ จงเลือกสิ่งที่นายพร้อมจะขัดเกลา",
    choices: [
      { id: "finisher", title: "พัฒนาความเด็ดขาดในจังหวะสุดท้าย", description: "มุ่งเน้นการตัดสินใจและความมั่นใจเมื่อมีโอกาส", effects: { ego: 2 }, flags: ["finisher-weapon"], result: { title: "คุณเลือกความเด็ดขาด", body: "คุณตั้งเป้าพัฒนาความสามารถในการเปลี่ยนโอกาสให้เป็นผลงาน จุดแข็งนี้จะต้องพิสูจน์ตัวเองภายใต้แรงกดดัน", next: "เส้นทางต่อไปจะทดสอบว่าคุณรักษาความเด็ดขาดได้หรือไม่" } },
      { id: "vision", title: "พัฒนาวิสัยทัศน์และการคาดการณ์", description: "มองภาพรวมล่วงหน้าและค้นหาพื้นที่ที่คนอื่นยังไม่เห็น", effects: { gameIq: 2 }, flags: ["vision-weapon"], result: { title: "คุณเลือกพัฒนาวิสัยทัศน์", body: "คุณจะฝึกมองสถานการณ์ล่วงหน้าและหาความเป็นไปได้ที่ซ่อนอยู่ ยิ่งอ่านเกมได้ดี คุณยิ่งสร้างทางเลือกได้มาก", next: "การทดสอบถัดไปจะดูว่าคุณใช้ข้อมูลได้รวดเร็วแค่ไหน" } },
      { id: "link", title: "พัฒนาการเชื่อมเกมเพื่อสร้างโอกาส", description: "ใช้การประสานงานเป็นเครื่องมือเปิดพื้นที่ให้ตัวเองและทีม", effects: { teamTrust: 2 }, flags: ["link-weapon"], result: { title: "คุณเลือกการเชื่อมเกม", body: "คุณจะพัฒนาความสามารถในการเชื่อมจังหวะกับผู้เล่นรอบตัว โดยยังต้องรักษาเป้าหมายของตัวเองให้ชัดเจน", next: "เส้นทางต่อไปจะทดสอบว่าคุณสร้างความร่วมมือได้ภายใต้แรงกดดันหรือไม่" } }
    ]
  }
  ,
  {
    id: "first-selection-rival-read",
    title: "บททดสอบที่สี่: คู่แข่งเริ่มอ่านอีโก้ของคุณ",
    episode: "EPISODE 04 · RIVAL ANALYSIS",
    sceneTitle: "THE RIVAL'S RESPONSE",
    description: "คู่แข่งเริ่มปรับตัวจากสิ่งที่คุณแสดงออกในการทดสอบก่อนหน้า ทุกการตัดสินใจทิ้งร่องรอยไว้ และตอนนี้พวกเขากำลังใช้ร่องรอยเหล่านั้นคาดเดาคุณ",
    dialogue: "ถ้าคนอื่นอ่านนายออก อาวุธของนายก็ไม่มีความหมาย จงพิสูจน์ว่าพวกเขาคิดผิด",
    choices: [
      { id: "counter-read", title: "เปลี่ยนรูปแบบเพื่อหลอกการคาดการณ์", description: "ใช้ข้อมูลที่สังเกตได้เพื่อสร้างจังหวะที่คู่แข่งไม่คาดคิด", effects: { gameIq: 2, ego: 1 }, flags: ["counter-read-route"], result: { title: "คุณตอบโต้ด้วยการอ่านเกม", body: "คุณสังเกตว่าคู่แข่งกำลังรอรูปแบบเดิม ก่อนเปลี่ยนจังหวะและสร้างทางเลือกใหม่ การปรับตัวทำให้พวกเขาต้องเริ่มวิเคราะห์คุณอีกครั้ง", next: "คู่แข่งคนนี้จะจับตาการเปลี่ยนจังหวะของคุณในบทต่อไป" } },
      { id: "own-weapon", title: "ยกระดับอาวุธหลักให้เฉียบคมกว่าเดิม", description: "ยอมรับว่าคู่แข่งรู้จุดแข็งของคุณ แล้วพัฒนามันให้รับมือได้ยากขึ้น", effects: { ego: 2 }, flags: ["weapon-mastery-route"], result: { title: "คุณเลือกพัฒนาอาวุธให้ถึงขีดสุด", body: "แทนที่จะหนีจากจุดแข็ง คุณฝึกใช้มันในสถานการณ์ที่ยากกว่าเดิม คู่แข่งอาจรู้ว่าคุณถนัดอะไร แต่ยังหยุดคุณไม่ได้ง่าย ๆ", next: "การรักษาความเฉียบคมของอาวุธจะเป็นบททดสอบสำคัญต่อไป" } },
      { id: "build-link", title: "สร้างจังหวะใหม่ร่วมกับผู้เล่นที่ไว้ใจ", description: "เปลี่ยนความสัมพันธ์และความเข้าใจให้กลายเป็นทางเลือกที่คู่แข่งคาดไม่ถึง", effects: { teamTrust: 2, gameIq: 1 }, flags: ["rival-link-route"], result: { title: "คุณสร้างทางเลือกผ่านความเข้าใจ", body: "คุณใช้ความเข้าใจระหว่างผู้เล่นสร้างรูปแบบใหม่ที่คู่แข่งยังไม่มีข้อมูล การร่วมมือครั้งนี้เปิดโอกาสให้คุณแสดงอีโก้ในมุมที่ต่างออกไป", next: "ผู้เล่นที่ร่วมทางอาจกลายเป็นทั้งพันธมิตรและคู่แข่งในอนาคต" } }
    ]
  }
  ,
  {
    id: "first-selection-rival-bonds",
    title: "บททดสอบที่ห้า: สายสัมพันธ์และศัตรู",
    episode: "EPISODE 05 · RIVAL BONDS",
    sceneTitle: "WHO WILL YOU FACE?",
    description: "หลังการทดสอบที่ผ่านมา ผู้เล่นสามคนเริ่มมีท่าทีต่อคุณแตกต่างกัน บางคนต้องการท้าทาย บางคนสนใจวิธีคิด และบางคนอาจร่วมมือกับคุณได้",
    dialogue: "คู่แข่งไม่ใช่แค่กำแพงขวางทาง แต่เป็นกระจกที่สะท้อนตัวตนของนาย เลือกว่าจะเผชิญหน้ากับใคร",
    choices: [
      { id: "challenge-barou", title: "ประกาศท้าทาย Shoei Barou", description: "เผชิญหน้ากับอีโก้ที่ไม่ยอมก้มหัวให้ใคร ยอมรับการแข่งขันโดยตรง", effects: { ego: 2, teamTrust: -1 }, flags: ["barou-rivalry"], result: { title: "ราชาได้รับคำท้า", body: "Barou มองคุณเป็นคู่แข่งที่ต้องเอาชนะ เขาไม่ยอมรับคำพูดง่าย ๆ แต่จะจดจำการท้าทายครั้งนี้", next: "การแข่งขันระหว่างคุณกับ Barou จะเข้มข้นขึ้นเมื่อเส้นทางมาบรรจบกัน" } },
      { id: "analyze-isagi", title: "แลกเปลี่ยนมุมมองกับ Yoichi Isagi", description: "ทดสอบวิธีอ่านเกมของคุณกับผู้เล่นที่มองเห็นภาพรวมของสนาม", effects: { gameIq: 2, teamTrust: 1 }, flags: ["isagi-understanding"], result: { title: "สองมุมมองเริ่มเชื่อมกัน", body: "Isagi สนใจวิธีคิดของคุณ การแลกเปลี่ยนข้อมูลทำให้ทั้งสองฝ่ายเริ่มเข้าใจวิธีอ่านเกมของกันและกัน", next: "ความเข้าใจนี้อาจกลายเป็นทั้งความได้เปรียบและการแข่งขันทางความคิด" } },
      { id: "connect-bachira", title: "เปิดโอกาสร่วมสร้างจังหวะกับ Meguru Bachira", description: "ยอมรับความคิดสร้างสรรค์ที่คาดเดายาก และค้นหาจังหวะที่ทั้งคู่ต่อยอดได้", effects: { teamTrust: 2, ego: 1 }, flags: ["bachira-bond"], result: { title: "จังหวะที่คาดเดาไม่ได้", body: "Bachira สนุกกับการตอบสนองต่อไอเดียของคุณ ความสัมพันธ์เริ่มก่อตัวจากการเล่นที่เปิดพื้นที่ให้กัน", next: "ความไว้ใจจะถูกทดสอบเมื่อเป้าหมายของแต่ละคนไม่ตรงกัน" } }
    ]
  }
  ,
  {
    id: "first-selection-rival-event",
    title: "บททดสอบที่หก: เผชิญหน้ากับผลลัพธ์",
    episode: "EPISODE 06 · RIVAL EVENT",
    sceneTitle: "THE NEXT ENCOUNTER",
    description: "ความสัมพันธ์ที่คุณสร้างไว้กำลังถูกทดสอบ คู่แข่งที่คุณเลือกให้ความสำคัญต้องการเห็นว่าการตัดสินใจที่ผ่านมาเป็นเพียงคำพูด หรือเป็นจุดเริ่มต้นของการเปลี่ยนแปลงจริง",
    dialogue: "ความสัมพันธ์จะมีความหมายก็ต่อเมื่อมันเปลี่ยนวิธีที่นายเผชิญหน้ากับสนาม",
    choices: [
      { id: "rival-event-prove", title: "พิสูจน์ตัวเองในการเผชิญหน้า", description: "ยอมรับแรงกดดันและแสดงให้คู่แข่งเห็นว่าคุณพัฒนาขึ้น", effects: { ego: 2, gameIq: 1 }, flags: ["rival-event-prove"], result: { title: "คุณเลือกพิสูจน์ตัวเอง", body: "คุณไม่หลบเลี่ยงการประเมินจากคู่แข่ง และใช้แรงกดดันเป็นโอกาสแสดงพัฒนาการ", next: "การเผชิญหน้าครั้งนี้จะกลายเป็นจุดอ้างอิงของคู่แข่งในครั้งต่อไป" } },
      { id: "rival-event-learn", title: "เรียนรู้จากวิธีคิดของคู่แข่ง", description: "สังเกตจุดแข็งและปรับแผนของตัวเองโดยไม่ละทิ้งอีโก้", effects: { gameIq: 2 }, flags: ["rival-event-learn"], result: { title: "คุณเก็บบทเรียนจากคู่แข่ง", body: "การเผชิญหน้าทำให้คุณเห็นข้อจำกัดของวิธีคิดเดิม และได้ข้อมูลสำหรับพัฒนาตัวเอง", next: "ข้อมูลใหม่นี้อาจเปิดทางเลือกที่คุณยังไม่เคยมองเห็น" } },
      { id: "rival-event-connect", title: "สร้างจังหวะที่ทั้งสองฝ่ายได้ประโยชน์", description: "ทดลองร่วมมือชั่วคราวเพื่อค้นหาความเป็นไปได้ใหม่", effects: { teamTrust: 2, ego: 1 }, flags: ["rival-event-connect"], result: { title: "คุณเปลี่ยนคู่แข่งให้เป็นโอกาส", body: "คุณทดลองเชื่อมจังหวะโดยยังรักษาเป้าหมายของตัวเอง ความสัมพันธ์จึงพัฒนาไปอีกขั้น", next: "ความร่วมมือครั้งนี้ไม่ได้ลบการแข่งขัน แต่ทำให้ทั้งสองฝ่ายต้องยกระดับตัวเอง" } }
    ]
  }
];

export const firstSelectionChapter = storyChapters[0];
export const getStoryChapter = (chapterNumber: number) => storyChapters[chapterNumber - 1] ?? null;


export type StrikerProfile = {
  id: string;
  name: string;
  weapon: string;
  style: string;
  description: string;
  attribute: string;
};

export const strikerProfiles: StrikerProfile[] = [
  { id: "isagi", name: "Yoichi Isagi", weapon: "Spatial Awareness · Direct Shot", style: "FIELD VISION", description: "อ่านตำแหน่งผู้เล่นและพื้นที่ว่างเพื่อคาดการณ์จังหวะสำคัญ ก่อนจบสกอร์ด้วย Direct Shot", attribute: "GAME IQ" },
  { id: "bachira", name: "Meguru Bachira", weapon: "Ginga-style Dribbling", style: "CREATIVE DRIBBLER", description: "ใช้การเลี้ยงบอลที่คาดเดายากและจังหวะสร้างสรรค์เพื่อผ่านคู่แข่ง", attribute: "DRIBBLING" },
  { id: "chigiri", name: "Hyoma Chigiri", weapon: "Explosive Speed", style: "SPEEDSTER", description: "เร่งความเร็วเพื่อโจมตีพื้นที่ด้านหลังแนวรับและสร้างความได้เปรียบจากการวิ่ง", attribute: "SPEED" },
  { id: "kunigami", name: "Rensuke Kunigami", weapon: "Powerful Left-footed Shot", style: "POWER STRIKER", description: "ใช้พละกำลังและการยิงด้วยเท้าซ้ายเพื่อสร้างโอกาสจบสกอร์จากระยะไกล", attribute: "SHOOTING POWER" },
  { id: "nagi", name: "Seishiro Nagi", weapon: "Trapping", style: "GENIUS TRAPPER", description: "ควบคุมบอลแรกได้อย่างโดดเด่น เปลี่ยนบอลยากให้กลายเป็นจังหวะเล่นต่อ", attribute: "BALL CONTROL" },
  { id: "barou", name: "Shoei Barou", weapon: "Predator Eye · Powerful Shot", style: "KING OF THE FIELD", description: "มองหาช่องยิงในจังหวะที่เหมาะสมและใช้ความเด็ดขาดเพื่อจบการบุก", attribute: "FINISHING" }
];
