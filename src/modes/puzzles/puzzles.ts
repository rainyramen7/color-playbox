import { TODDLER_PALETTE, type ColorSwatch } from '../../palette';

export interface PuzzleShape {
  tag: 'path' | 'circle' | 'ellipse' | 'rect' | 'polygon';
  attrs: Record<string, string | number>;
}

export interface PuzzlePieceDef {
  id: string;
  label: string;
  color: ColorSwatch;
  shape: PuzzleShape;
  details?: readonly PuzzleShape[];
  trayViewBox: string;
}

export interface PuzzleDef {
  id: string;
  title: string;
  kind: 'inset' | 'picture';
  viewBox: string;
  pieces: readonly PuzzlePieceDef[];
  boardDecorations?: readonly PuzzleShape[];
  celebrationAnim: 'bounce' | 'flutter' | 'shimmer' | 'rocket';
}

function colorById(id: string): ColorSwatch {
  return TODDLER_PALETTE.find((c) => c.id === id) ?? TODDLER_PALETTE[0];
}

export const PUZZLES: readonly PuzzleDef[] = [
  // =========================================================================
  // 3 WOODEN INSET BOARDS (Super-clear warm-ups)
  // =========================================================================

  // 1. Colorful Shapes (4 pieces)
  {
    id: 'shapes-board',
    title: 'Colorful Shapes',
    kind: 'inset',
    viewBox: '0 0 600 480',
    celebrationAnim: 'bounce',
    pieces: [
      {
        id: 'heart',
        label: 'Red Heart',
        color: colorById('coral'),
        shape: {
          tag: 'path',
          attrs: {
            d: 'M165 212 C165 212 85 162 85 110 C85 78 110 58 136 58 C152 58 161 68 165 80 C169 68 178 58 194 58 C220 58 245 78 245 110 C245 162 165 212 165 212 Z',
          },
        },
        trayViewBox: '65 38 200 194',
      },
      {
        id: 'star',
        label: 'Yellow Star',
        color: colorById('marigold'),
        shape: {
          tag: 'polygon',
          attrs: {
            points:
              '435,50 457,104 516,108 470,145 485,204 435,171 385,204 400,145 354,108 413,104',
          },
        },
        trayViewBox: '334 32 202 192',
      },
      {
        id: 'circle',
        label: 'Blue Circle',
        color: colorById('royal'),
        shape: {
          tag: 'circle',
          attrs: { cx: 165, cy: 356, r: 78 },
        },
        details: [
          { tag: 'circle', attrs: { cx: 140, cy: 330, r: 16, fill: 'rgba(255,255,255,0.45)', stroke: 'none' } },
        ],
        trayViewBox: '67 258 196 196',
      },
      {
        id: 'square',
        label: 'Green Square',
        color: colorById('lime'),
        shape: {
          tag: 'rect',
          attrs: { x: 360, y: 282, width: 150, height: 150, rx: 28 },
        },
        trayViewBox: '340 262 190 190',
      },
    ],
  },

  // 2. Rainbow Gems (4 pieces)
  {
    id: 'gems-board',
    title: 'Rainbow Gems',
    kind: 'inset',
    viewBox: '0 0 600 480',
    celebrationAnim: 'shimmer',
    pieces: [
      {
        id: 'triangle',
        label: 'Orange Triangle',
        color: colorById('tangerine'),
        shape: {
          tag: 'polygon',
          attrs: { points: '165,54 248,208 82,208' },
        },
        trayViewBox: '62 34 206 194',
      },
      {
        id: 'diamond',
        label: 'Purple Diamond',
        color: colorById('purple'),
        shape: {
          tag: 'polygon',
          attrs: { points: '435,48 514,132 435,216 356,132' },
        },
        trayViewBox: '336 28 198 208',
      },
      {
        id: 'oval',
        label: 'Turquoise Oval',
        color: colorById('emerald'),
        shape: {
          tag: 'ellipse',
          attrs: { cx: 165, cy: 356, rx: 94, ry: 64 },
        },
        trayViewBox: '51 272 228 168',
      },
      {
        id: 'hexagon',
        label: 'Pink Hexagon',
        color: colorById('magenta'),
        shape: {
          tag: 'polygon',
          attrs: { points: '386,282 484,282 524,356 484,430 386,430 346,356' },
        },
        trayViewBox: '326 262 218 188',
      },
    ],
  },

  // 3. Sky & Garden (3 pieces)
  {
    id: 'sky-garden-board',
    title: 'Sky & Garden',
    kind: 'inset',
    viewBox: '0 0 600 480',
    celebrationAnim: 'shimmer',
    pieces: [
      {
        id: 'sun',
        label: 'Smiling Sun',
        color: colorById('marigold'),
        shape: {
          tag: 'circle',
          attrs: { cx: 160, cy: 144, r: 80 },
        },
        details: [
          { tag: 'circle', attrs: { cx: 136, cy: 134, r: 9, fill: '#2D2A32', stroke: 'none' } },
          { tag: 'circle', attrs: { cx: 184, cy: 134, r: 9, fill: '#2D2A32', stroke: 'none' } },
          { tag: 'path', attrs: { d: 'M134 162 Q160 186 186 162', fill: 'none' } },
        ],
        trayViewBox: '60 44 200 200',
      },
      {
        id: 'cloud',
        label: 'Fluffy Cloud',
        color: colorById('sky'),
        shape: {
          tag: 'path',
          attrs: {
            d: 'M348 212 C312 212 296 176 318 152 C320 112 368 92 406 114 C434 88 494 98 504 138 C538 146 546 190 516 212 Z',
          },
        },
        trayViewBox: '286 78 266 154',
      },
      {
        id: 'flower',
        label: 'Happy Flower',
        color: colorById('magenta'),
        shape: {
          tag: 'path',
          attrs: {
            d: 'M300 258 C326 258 344 276 346 296 C368 294 392 312 388 340 C384 362 362 374 342 374 C346 398 326 426 300 426 C274 426 254 398 258 374 C238 374 216 362 212 340 C208 312 232 294 254 296 C256 276 274 258 300 258 Z',
          },
        },
        details: [
          { tag: 'circle', attrs: { cx: 300, cy: 342, r: 28, fill: '#FFCA3A' } },
        ],
        trayViewBox: '192 240 216 206',
      },
    ],
  },

  // =========================================================================
  // 7 BUILD-A-PICTURE PUZZLES (3-4 chunky parts forming one joyful scene)
  // =========================================================================

  // 4. Rocket Ship (4 pieces)
  {
    id: 'rocket-puzzle',
    title: 'Rocket Ship',
    kind: 'picture',
    viewBox: '0 0 600 480',
    celebrationAnim: 'rocket',
    boardDecorations: [
      { tag: 'polygon', attrs: { points: '220,276 142,366 226,356', fill: '#FF4D6D' } },
      { tag: 'polygon', attrs: { points: '380,276 458,366 374,356', fill: '#FF4D6D' } },
    ],
    pieces: [
      {
        id: 'nose',
        label: 'Rocket Nose',
        color: colorById('coral'),
        shape: {
          tag: 'path',
          attrs: { d: 'M300 32 C348 76 372 118 378 162 L222 162 C228 118 252 76 300 32 Z' },
        },
        trayViewBox: '202 16 196 164',
      },
      {
        id: 'body',
        label: 'Rocket Body',
        color: colorById('royal'),
        shape: {
          tag: 'path',
          attrs: { d: 'M222 162 L378 162 C392 236 388 304 366 356 L234 356 C212 304 208 236 222 162 Z' },
        },
        trayViewBox: '196 144 208 230',
      },
      {
        id: 'window',
        label: 'Rocket Window',
        color: colorById('marigold'),
        shape: {
          tag: 'circle',
          attrs: { cx: 300, cy: 254, r: 48 },
        },
        details: [
          { tag: 'circle', attrs: { cx: 284, cy: 238, r: 10, fill: 'rgba(255,255,255,0.6)', stroke: 'none' } },
        ],
        trayViewBox: '234 188 132 132',
      },
      {
        id: 'flame',
        label: 'Rocket Flame',
        color: colorById('tangerine'),
        shape: {
          tag: 'path',
          attrs: { d: 'M252 356 C236 408 272 444 300 454 C328 444 364 408 348 356 Z' },
        },
        trayViewBox: '226 340 148 132',
      },
    ],
  },

  // 5. Cozy House (4 pieces)
  {
    id: 'house-puzzle',
    title: 'Cozy House',
    kind: 'picture',
    viewBox: '0 0 600 480',
    celebrationAnim: 'shimmer',
    pieces: [
      {
        id: 'sun',
        label: 'Golden Sun',
        color: colorById('marigold'),
        shape: {
          tag: 'circle',
          attrs: { cx: 98, cy: 96, r: 54 },
        },
        trayViewBox: '26 24 144 144',
      },
      {
        id: 'roof',
        label: 'Red Roof',
        color: colorById('coral'),
        shape: {
          tag: 'polygon',
          attrs: { points: '120,214 330,62 540,214' },
        },
        trayViewBox: '100 44 460 190',
      },
      {
        id: 'walls',
        label: 'Cozy Walls',
        color: colorById('tangerine'),
        shape: {
          tag: 'rect',
          attrs: { x: 164, y: 214, width: 332, height: 222, rx: 16 },
        },
        trayViewBox: '146 196 368 258',
      },
      {
        id: 'door',
        label: 'Blue Door',
        color: colorById('royal'),
        shape: {
          tag: 'rect',
          attrs: { x: 282, y: 304, width: 96, height: 132, rx: 24 },
        },
        details: [
          { tag: 'circle', attrs: { cx: 354, cy: 374, r: 8, fill: '#FFCA3A' } },
        ],
        trayViewBox: '264 286 132 168',
      },
    ],
  },

  // 6. Ice Cream Cone (4 pieces)
  {
    id: 'ice-cream-puzzle',
    title: 'Ice Cream Cone',
    kind: 'picture',
    viewBox: '0 0 600 480',
    celebrationAnim: 'bounce',
    pieces: [
      {
        id: 'cone',
        label: 'Waffle Cone',
        color: colorById('tangerine'),
        shape: {
          tag: 'polygon',
          attrs: { points: '204,264 396,264 300,452' },
        },
        details: [
          { tag: 'path', attrs: { d: 'M240 326 L360 326 M266 382 L334 382', fill: 'none' } },
        ],
        trayViewBox: '186 246 228 224',
      },
      {
        id: 'scoop-pink',
        label: 'Pink Scoop',
        color: colorById('magenta'),
        shape: {
          tag: 'circle',
          attrs: { cx: 242, cy: 232, r: 74 },
        },
        trayViewBox: '150 140 184 184',
      },
      {
        id: 'scoop-mint',
        label: 'Mint Scoop',
        color: colorById('emerald'),
        shape: {
          tag: 'circle',
          attrs: { cx: 358, cy: 232, r: 74 },
        },
        trayViewBox: '266 140 184 184',
      },
      {
        id: 'cherry',
        label: 'Red Cherry',
        color: colorById('coral'),
        shape: {
          tag: 'circle',
          attrs: { cx: 300, cy: 112, r: 52 },
        },
        details: [
          { tag: 'path', attrs: { d: 'M300 60 Q324 30 352 40', fill: 'none' } },
        ],
        trayViewBox: '230 22 146 160',
      },
    ],
  },

  // 7. Toy Car (4 pieces)
  {
    id: 'car-puzzle',
    title: 'Toy Car',
    kind: 'picture',
    viewBox: '0 0 600 480',
    celebrationAnim: 'bounce',
    pieces: [
      {
        id: 'roof',
        label: 'Car Roof',
        color: colorById('sky'),
        shape: {
          tag: 'path',
          attrs: { d: 'M176 226 C198 134 242 112 308 112 C376 112 412 140 432 226 Z' },
        },
        trayViewBox: '158 94 292 150',
      },
      {
        id: 'car-body',
        label: 'Red Car Body',
        color: colorById('coral'),
        shape: {
          tag: 'rect',
          attrs: { x: 76, y: 222, width: 448, height: 124, rx: 46 },
        },
        details: [
          { tag: 'ellipse', attrs: { cx: 492, cy: 274, rx: 18, ry: 24, fill: '#FFCA3A' } },
        ],
        trayViewBox: '58 204 484 160',
      },
      {
        id: 'wheel-l',
        label: 'Front Wheel',
        color: colorById('purple'),
        shape: {
          tag: 'circle',
          attrs: { cx: 178, cy: 354, r: 64 },
        },
        details: [
          { tag: 'circle', attrs: { cx: 178, cy: 354, r: 24, fill: '#FFCA3A' } },
        ],
        trayViewBox: '96 272 164 164',
      },
      {
        id: 'wheel-r',
        label: 'Turquoise Wheel',
        color: colorById('emerald'),
        shape: {
          tag: 'circle',
          attrs: { cx: 422, cy: 354, r: 64 },
        },
        details: [
          { tag: 'circle', attrs: { cx: 422, cy: 354, r: 24, fill: '#FFCA3A' } },
        ],
        trayViewBox: '340 272 164 164',
      },
    ],
  },

  // 8. Rainbow Train (4 pieces)
  {
    id: 'train-puzzle',
    title: 'Rainbow Train',
    kind: 'picture',
    viewBox: '0 0 600 480',
    celebrationAnim: 'bounce',
    boardDecorations: [
      { tag: 'path', attrs: { d: 'M36 410 L564 410', fill: 'none' } },
      { tag: 'circle', attrs: { cx: 112, cy: 382, r: 28, fill: '#2D2A32' } },
      { tag: 'circle', attrs: { cx: 244, cy: 382, r: 28, fill: '#2D2A32' } },
      { tag: 'circle', attrs: { cx: 374, cy: 382, r: 28, fill: '#2D2A32' } },
      { tag: 'circle', attrs: { cx: 498, cy: 382, r: 28, fill: '#2D2A32' } },
    ],
    pieces: [
      {
        id: 'engine',
        label: 'Purple Engine',
        color: colorById('purple'),
        shape: {
          tag: 'path',
          attrs: { d: 'M52 246 L94 246 L94 178 L142 178 L142 246 L176 246 L176 364 L52 364 Z' },
        },
        trayViewBox: '34 160 160 222',
      },
      {
        id: 'car-1',
        label: 'Red Car',
        color: colorById('coral'),
        shape: {
          tag: 'rect',
          attrs: { x: 188, y: 238, width: 112, height: 126, rx: 20 },
        },
        trayViewBox: '170 220 148 162',
      },
      {
        id: 'car-2',
        label: 'Yellow Car',
        color: colorById('marigold'),
        shape: {
          tag: 'rect',
          attrs: { x: 318, y: 238, width: 112, height: 126, rx: 20 },
        },
        trayViewBox: '300 220 148 162',
      },
      {
        id: 'caboose',
        label: 'Turquoise Caboose',
        color: colorById('emerald'),
        shape: {
          tag: 'rect',
          attrs: { x: 446, y: 212, width: 108, height: 152, rx: 22 },
        },
        trayViewBox: '428 194 144 188',
      },
    ],
  },

  // 9. Happy Caterpillar (4 pieces)
  {
    id: 'caterpillar-puzzle',
    title: 'Happy Caterpillar',
    kind: 'picture',
    viewBox: '0 0 600 480',
    celebrationAnim: 'flutter',
    pieces: [
      {
        id: 'head',
        label: 'Green Head',
        color: colorById('lime'),
        shape: {
          tag: 'circle',
          attrs: { cx: 124, cy: 228, r: 76 },
        },
        details: [
          { tag: 'path', attrs: { d: 'M98 156 Q86 112 66 116 M146 156 Q160 112 180 116', fill: 'none' } },
          { tag: 'circle', attrs: { cx: 100, cy: 216, r: 10, fill: '#2D2A32', stroke: 'none' } },
          { tag: 'circle', attrs: { cx: 148, cy: 216, r: 10, fill: '#2D2A32', stroke: 'none' } },
          { tag: 'path', attrs: { d: 'M98 248 Q124 274 150 248', fill: 'none' } },
        ],
        trayViewBox: '30 98 188 224',
      },
      {
        id: 'seg-1',
        label: 'Coral Segment',
        color: colorById('coral'),
        shape: {
          tag: 'circle',
          attrs: { cx: 256, cy: 274, r: 68 },
        },
        trayViewBox: '170 188 172 172',
      },
      {
        id: 'seg-2',
        label: 'Yellow Segment',
        color: colorById('marigold'),
        shape: {
          tag: 'circle',
          attrs: { cx: 380, cy: 250, r: 66 },
        },
        trayViewBox: '296 166 168 168',
      },
      {
        id: 'seg-3',
        label: 'Sky Segment',
        color: colorById('sky'),
        shape: {
          tag: 'circle',
          attrs: { cx: 494, cy: 288, r: 60 },
        },
        trayViewBox: '416 210 156 156',
      },
    ],
  },

  // 10. Sunny Sailboat (4 pieces)
  {
    id: 'sailboat-puzzle',
    title: 'Sunny Sailboat',
    kind: 'picture',
    viewBox: '0 0 600 480',
    celebrationAnim: 'flutter',
    boardDecorations: [
      { tag: 'path', attrs: { d: 'M300 72 L300 326', fill: 'none' } },
      { tag: 'path', attrs: { d: 'M40 426 Q170 400 300 426 Q430 452 560 426', fill: 'none' } },
    ],
    pieces: [
      {
        id: 'sun',
        label: 'Sunny Sun',
        color: colorById('tangerine'),
        shape: {
          tag: 'circle',
          attrs: { cx: 98, cy: 96, r: 52 },
        },
        trayViewBox: '28 26 140 140',
      },
      {
        id: 'sail-left',
        label: 'Yellow Sail',
        color: colorById('marigold'),
        shape: {
          tag: 'polygon',
          attrs: { points: '290,78 134,306 290,306' },
        },
        trayViewBox: '116 60 192 264',
      },
      {
        id: 'sail-right',
        label: 'Blue Sail',
        color: colorById('sky'),
        shape: {
          tag: 'polygon',
          attrs: { points: '310,108 456,306 310,306' },
        },
        trayViewBox: '292 90 182 234',
      },
      {
        id: 'hull',
        label: 'Red Hull',
        color: colorById('coral'),
        shape: {
          tag: 'path',
          attrs: { d: 'M106 322 L494 322 L442 414 L158 414 Z' },
        },
        trayViewBox: '88 304 424 128',
      },
    ],
  },
];
