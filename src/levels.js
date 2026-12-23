export const PALETTE = [
  { name: "JADE", color: "#77efb0", glow: "#35f2a0" },
  { name: "CORAL", color: "#ff987b", glow: "#ff654f" },
  { name: "AZURE", color: "#77c9ff", glow: "#4ca9ff" },
  { name: "GOLD", color: "#f7de74", glow: "#ffc94d" },
  { name: "VIOLET", color: "#c89aff", glow: "#a16bff" }
];

export const LEVELS = [
  {
    name: "CHROMATIC JUNGLE",
    title: "Chromatic Jungle Tutorial",
    seconds: 145,
    required: 4,
    predators: false,
    difficulty: "GENTLE FIELD STUDY",
    rails: [
      { id: "vine-a", points: [[130, 535], [1070, 535]] },
      { id: "vine-b", points: [[600, 535], [600, 340], [815, 340]] }
    ],
    nodes: [
      { id: "A", rail: 0, t: 0.17, charge: 0, focus: 155, angle: -0.75 },
      { id: "B", rail: 0, t: 0.78, charge: 1, focus: 160, angle: -2.35 }
    ],
    targets: [
      { color: 0, x: 340, y: 337, rx: 30, ry: 48, phase: 0.4, speed: 0.52 },
      { color: 1, x: 825, y: 332, rx: 34, ry: 48, phase: 2.2, speed: 0.43 },
      { color: 2, x: 507, y: 224, rx: 28, ry: 42, phase: 4.1, speed: 0.48 },
      { color: 3, x: 700, y: 218, rx: 32, ry: 46, phase: 1.2, speed: 0.39 }
    ],
    eyes: []
  },
  {
    name: "PREDATOR'S CHALLENGE",
    title: "Predator's Chromatic Challenge",
    seconds: 112,
    required: 7,
    predators: true,
    difficulty: "HIGH-RISK CANOPY",
    rails: [
      { id: "lower-vine", points: [[100, 555], [1100, 555]] },
      { id: "upper-vine", points: [[155, 337], [1045, 337]] },
      { id: "cross-vine", points: [[415, 555], [415, 337], [680, 337], [680, 555]] }
    ],
    nodes: [
      { id: "A", rail: 0, t: 0.15, charge: 0, focus: 150, angle: -0.65 },
      { id: "B", rail: 1, t: 0.78, charge: 1, focus: 155, angle: -2.45 },
      { id: "C", rail: 2, t: 0.46, charge: 2, focus: 150, angle: -1.6 }
    ],
    targets: [
      { color: 0, x: 280, y: 431, rx: 28, ry: 43, phase: 0.7, speed: 0.78 },
      { color: 1, x: 900, y: 428, rx: 31, ry: 46, phase: 2.5, speed: 0.68 },
      { color: 2, x: 403, y: 242, rx: 29, ry: 43, phase: 4.4, speed: 0.74 },
      { color: 3, x: 707, y: 240, rx: 31, ry: 47, phase: 1.5, speed: 0.82 },
      { color: 4, x: 572, y: 151, rx: 27, ry: 41, phase: 3.2, speed: 0.75 },
      { color: 0, x: 1020, y: 221, rx: 29, ry: 44, phase: 5.2, speed: 0.63 },
      { color: 2, x: 206, y: 238, rx: 28, ry: 42, phase: 2.0, speed: 0.72 }
    ],
    eyes: [
      { x: 90, y: 185, phase: 0.5 },
      { x: 1090, y: 270, phase: 2.1 },
      { x: 589, y: 94, phase: 4.4 }
    ]
  }
];

