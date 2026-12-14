/**
 * Const: serenaCollage — elementos decorativos determinísticos do fundo Y2K de colagem.
 */
function seededRandom(seed: number) {
  let current = seed;
  return function () {
    let t = (current += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const random = seededRandom(12345);

export const COLLAGE_LOCAL_IMAGES = [
  "/img/polaroid-1.png",
  "/img/polaroid-2.png",
  "/img/polaroid-3.png",
];

export const COLLAGE_CLIPPINGS = [...Array(20)].map(() => {
  const lineCount = 3 + Math.floor(random() * 3);
  return {
    top: random() * 100,
    left: random() * 100,
    width: 60 + random() * 80,
    height: 40 + random() * 60,
    rotation: random() * 360 - 180,
    lineWidths: [...Array(lineCount)].map(() => 50 + random() * 40),
  };
});

export const COLLAGE_LARGE_CLIPPINGS = [...Array(8)].map(() => ({
  top: random() * 80,
  left: random() * 80,
  width: 100 + random() * 80,
  height: 80 + random() * 60,
  rotation: random() * 60 - 30,
  lineWidths: [...Array(4)].map(() => 60 + random() * 30),
}));

export const COLLAGE_PHOTOS = COLLAGE_LOCAL_IMAGES.map(() => ({
  top: 15 + random() * 70,
  left: 10 + random() * 80,
  rotation: random() * 40 - 20,
}));

export const COLLAGE_TORN_PAPERS = [...Array(6)].map(() => ({
  top: random() * 100,
  left: random() * 100,
  width: 20 + random() * 40,
  height: 3 + random() * 5,
  rotation: random() * 360,
  clipPath: `polygon(0% 0%, ${80 + random() * 20}% 0%, 100% 100%, ${10 + random() * 20}% 100%)`,
}));

export const COLLAGE_STICKERS = [...Array(4)].map(() => ({
  top: 20 + random() * 60,
  left: 20 + random() * 60,
  rotation: random() * 60 - 30,
}));

export const COLLAGE_TEXTS = [
  { text: "FASHION", pos: { top: "20%", left: "5%" }, rotation: "-12deg", fontSize: 8 + random() * 6 },
  { text: "STYLE", pos: { top: "60%", left: "85%" }, rotation: "18deg", fontSize: 8 + random() * 6 },
  { text: "TREND", pos: { top: "80%", left: "15%" }, rotation: "-8deg", fontSize: 8 + random() * 6 },
  { text: "2000s", pos: { top: "15%", right: "10%" }, rotation: "25deg", fontSize: 8 + random() * 6 },
  { text: "RETRO", pos: { top: "40%", left: "2%" }, rotation: "-25deg", fontSize: 8 + random() * 6 },
  { text: "GLAM", pos: { top: "75%", right: "5%" }, rotation: "15deg", fontSize: 8 + random() * 6 },
];
