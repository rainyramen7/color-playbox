export interface Point {
  x: number;
  y: number;
}

export type TraceDeck = 'abc' | '123';

export interface TraceCharacter {
  id: string;
  label: string;
  deck: TraceDeck;
  strokes: Point[][];
}

function pt(x: number, y: number): Point {
  return { x, y };
}

function arc(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  startDeg: number,
  endDeg: number,
  steps = 16,
): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const rad = ((startDeg + (endDeg - startDeg) * t) * Math.PI) / 180;
    pts.push({
      x: cx + Math.cos(rad) * rx,
      y: cy + Math.sin(rad) * ry,
    });
  }
  return pts;
}

export const ABC_CHARACTERS: readonly TraceCharacter[] = [
  {
    id: 'A',
    label: 'A',
    deck: 'abc',
    strokes: [
      [pt(0.5, 0.14), pt(0.22, 0.86)],
      [pt(0.5, 0.14), pt(0.78, 0.86)],
      [pt(0.32, 0.62), pt(0.68, 0.62)],
    ],
  },
  {
    id: 'B',
    label: 'B',
    deck: 'abc',
    strokes: [
      [pt(0.28, 0.14), pt(0.28, 0.86)],
      [pt(0.28, 0.14), pt(0.56, 0.14), ...arc(0.56, 0.31, 0.18, 0.17, -90, 90, 12), pt(0.28, 0.48)],
      [pt(0.28, 0.48), pt(0.58, 0.48), ...arc(0.58, 0.67, 0.2, 0.19, -90, 90, 12), pt(0.28, 0.86)],
    ],
  },
  {
    id: 'C',
    label: 'C',
    deck: 'abc',
    strokes: [arc(0.54, 0.5, 0.3, 0.36, -42, -318, 22)],
  },
  {
    id: 'D',
    label: 'D',
    deck: 'abc',
    strokes: [
      [pt(0.28, 0.14), pt(0.28, 0.86)],
      [pt(0.28, 0.14), pt(0.46, 0.14), ...arc(0.46, 0.5, 0.32, 0.36, -90, 90, 18), pt(0.28, 0.86)],
    ],
  },
  {
    id: 'E',
    label: 'E',
    deck: 'abc',
    strokes: [
      [pt(0.28, 0.14), pt(0.28, 0.86)],
      [pt(0.28, 0.14), pt(0.74, 0.14)],
      [pt(0.28, 0.5), pt(0.66, 0.5)],
      [pt(0.28, 0.86), pt(0.74, 0.86)],
    ],
  },
  {
    id: 'F',
    label: 'F',
    deck: 'abc',
    strokes: [
      [pt(0.3, 0.14), pt(0.3, 0.86)],
      [pt(0.3, 0.14), pt(0.74, 0.14)],
      [pt(0.3, 0.5), pt(0.66, 0.5)],
    ],
  },
  {
    id: 'G',
    label: 'G',
    deck: 'abc',
    strokes: [
      [...arc(0.52, 0.5, 0.3, 0.36, -38, -360, 22), pt(0.54, 0.5)],
    ],
  },
  {
    id: 'H',
    label: 'H',
    deck: 'abc',
    strokes: [
      [pt(0.26, 0.14), pt(0.26, 0.86)],
      [pt(0.74, 0.14), pt(0.74, 0.86)],
      [pt(0.26, 0.5), pt(0.74, 0.5)],
    ],
  },
  {
    id: 'I',
    label: 'I',
    deck: 'abc',
    strokes: [
      [pt(0.5, 0.14), pt(0.5, 0.86)],
      [pt(0.32, 0.14), pt(0.68, 0.14)],
      [pt(0.32, 0.86), pt(0.68, 0.86)],
    ],
  },
  {
    id: 'J',
    label: 'J',
    deck: 'abc',
    strokes: [
      [pt(0.66, 0.14), pt(0.66, 0.64), ...arc(0.46, 0.64, 0.2, 0.22, 0, 175, 14)],
      [pt(0.42, 0.14), pt(0.78, 0.14)],
    ],
  },
  {
    id: 'K',
    label: 'K',
    deck: 'abc',
    strokes: [
      [pt(0.28, 0.14), pt(0.28, 0.86)],
      [pt(0.74, 0.14), pt(0.28, 0.52)],
      [pt(0.38, 0.44), pt(0.76, 0.86)],
    ],
  },
  {
    id: 'L',
    label: 'L',
    deck: 'abc',
    strokes: [
      [pt(0.3, 0.14), pt(0.3, 0.86), pt(0.74, 0.86)],
    ],
  },
  {
    id: 'M',
    label: 'M',
    deck: 'abc',
    strokes: [
      [pt(0.2, 0.86), pt(0.2, 0.14), pt(0.5, 0.58), pt(0.8, 0.14), pt(0.8, 0.86)],
    ],
  },
  {
    id: 'N',
    label: 'N',
    deck: 'abc',
    strokes: [
      [pt(0.26, 0.86), pt(0.26, 0.14), pt(0.74, 0.86), pt(0.74, 0.14)],
    ],
  },
  {
    id: 'O',
    label: 'O',
    deck: 'abc',
    strokes: [arc(0.5, 0.5, 0.3, 0.36, -90, -450, 26)],
  },
  {
    id: 'P',
    label: 'P',
    deck: 'abc',
    strokes: [
      [pt(0.3, 0.14), pt(0.3, 0.86)],
      [pt(0.3, 0.14), pt(0.56, 0.14), ...arc(0.56, 0.34, 0.2, 0.2, -90, 90, 14), pt(0.3, 0.54)],
    ],
  },
  {
    id: 'Q',
    label: 'Q',
    deck: 'abc',
    strokes: [
      arc(0.5, 0.48, 0.29, 0.34, -90, -450, 26),
      [pt(0.56, 0.64), pt(0.8, 0.88)],
    ],
  },
  {
    id: 'R',
    label: 'R',
    deck: 'abc',
    strokes: [
      [pt(0.28, 0.14), pt(0.28, 0.86)],
      [pt(0.28, 0.14), pt(0.55, 0.14), ...arc(0.55, 0.33, 0.19, 0.19, -90, 90, 14), pt(0.28, 0.52)],
      [pt(0.5, 0.52), pt(0.76, 0.86)],
    ],
  },
  {
    id: 'S',
    label: 'S',
    deck: 'abc',
    strokes: [
      [
        ...arc(0.5, 0.32, 0.22, 0.18, -25, -265, 14),
        ...arc(0.5, 0.68, 0.24, 0.18, -95, 165, 14),
      ],
    ],
  },
  {
    id: 'T',
    label: 'T',
    deck: 'abc',
    strokes: [
      [pt(0.2, 0.16), pt(0.8, 0.16)],
      [pt(0.5, 0.16), pt(0.5, 0.86)],
    ],
  },
  {
    id: 'U',
    label: 'U',
    deck: 'abc',
    strokes: [
      [pt(0.26, 0.14), pt(0.26, 0.6), ...arc(0.5, 0.6, 0.24, 0.26, 180, 0, 16), pt(0.74, 0.14)],
    ],
  },
  {
    id: 'V',
    label: 'V',
    deck: 'abc',
    strokes: [
      [pt(0.22, 0.14), pt(0.5, 0.86), pt(0.78, 0.14)],
    ],
  },
  {
    id: 'W',
    label: 'W',
    deck: 'abc',
    strokes: [
      [pt(0.16, 0.16), pt(0.32, 0.86), pt(0.5, 0.44), pt(0.68, 0.86), pt(0.84, 0.16)],
    ],
  },
  {
    id: 'X',
    label: 'X',
    deck: 'abc',
    strokes: [
      [pt(0.24, 0.16), pt(0.76, 0.84)],
      [pt(0.76, 0.16), pt(0.24, 0.84)],
    ],
  },
  {
    id: 'Y',
    label: 'Y',
    deck: 'abc',
    strokes: [
      [pt(0.22, 0.16), pt(0.5, 0.52)],
      [pt(0.78, 0.16), pt(0.5, 0.52), pt(0.5, 0.86)],
    ],
  },
  {
    id: 'Z',
    label: 'Z',
    deck: 'abc',
    strokes: [
      [pt(0.24, 0.16), pt(0.76, 0.16), pt(0.24, 0.84), pt(0.76, 0.84)],
    ],
  },
];

export const NUMBER_CHARACTERS: readonly TraceCharacter[] = [
  {
    id: '1',
    label: '1',
    deck: '123',
    strokes: [
      [pt(0.38, 0.28), pt(0.54, 0.14), pt(0.54, 0.86)],
    ],
  },
  {
    id: '2',
    label: '2',
    deck: '123',
    strokes: [
      [...arc(0.5, 0.34, 0.22, 0.2, -165, 25, 16), pt(0.26, 0.84), pt(0.76, 0.84)],
    ],
  },
  {
    id: '3',
    label: '3',
    deck: '123',
    strokes: [
      [
        ...arc(0.48, 0.32, 0.22, 0.18, -145, 90, 14),
        ...arc(0.48, 0.68, 0.24, 0.18, -90, 155, 14),
      ],
    ],
  },
  {
    id: '4',
    label: '4',
    deck: '123',
    strokes: [
      [pt(0.62, 0.14), pt(0.24, 0.62), pt(0.78, 0.62)],
      [pt(0.62, 0.14), pt(0.62, 0.86)],
    ],
  },
  {
    id: '5',
    label: '5',
    deck: '123',
    strokes: [
      [pt(0.72, 0.16), pt(0.32, 0.16), pt(0.3, 0.46), ...arc(0.5, 0.66, 0.24, 0.2, -120, 155, 16)],
    ],
  },
  {
    id: '6',
    label: '6',
    deck: '123',
    strokes: [
      [
        ...arc(0.52, 0.48, 0.24, 0.34, -55, -200, 12),
        ...arc(0.5, 0.66, 0.22, 0.2, 180, -180, 20),
      ],
    ],
  },
  {
    id: '7',
    label: '7',
    deck: '123',
    strokes: [
      [pt(0.24, 0.16), pt(0.76, 0.16), pt(0.42, 0.86)],
    ],
  },
  {
    id: '8',
    label: '8',
    deck: '123',
    strokes: [
      [
        ...arc(0.5, 0.32, 0.2, 0.18, -90, -450, 18),
        ...arc(0.5, 0.68, 0.24, 0.18, -90, 270, 18),
      ],
    ],
  },
  {
    id: '9',
    label: '9',
    deck: '123',
    strokes: [
      [...arc(0.5, 0.34, 0.22, 0.2, 0, -360, 20)],
      [pt(0.72, 0.34), pt(0.72, 0.66), ...arc(0.5, 0.66, 0.22, 0.2, 0, 135, 12)],
    ],
  },
  {
    id: '10',
    label: '10',
    deck: '123',
    strokes: [
      [pt(0.18, 0.28), pt(0.28, 0.16), pt(0.28, 0.84)],
      arc(0.66, 0.5, 0.2, 0.34, -90, -450, 24),
    ],
  },
];

export function getCharactersForDeck(deck: TraceDeck): readonly TraceCharacter[] {
  return deck === 'abc' ? ABC_CHARACTERS : NUMBER_CHARACTERS;
}

export function sampleStrokeCheckpoints(
  stroke: readonly Point[],
  spacing = 0.035,
): Point[] {
  if (stroke.length <= 1) return [...stroke];

  const sampled: Point[] = [stroke[0]];
  let carry = 0;

  for (let i = 1; i < stroke.length; i++) {
    const a = stroke[i - 1];
    const b = stroke[i];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const segLen = Math.hypot(dx, dy);
    if (segLen < 1e-6) continue;

    let dist = spacing - carry;
    while (dist <= segLen) {
      const t = dist / segLen;
      sampled.push({ x: a.x + dx * t, y: a.y + dy * t });
      dist += spacing;
    }
    carry = segLen - (dist - spacing);
  }

  const last = stroke[stroke.length - 1];
  const prev = sampled[sampled.length - 1];
  if (Math.hypot(last.x - prev.x, last.y - prev.y) > 1e-4) {
    sampled.push(last);
  }

  return sampled;
}
