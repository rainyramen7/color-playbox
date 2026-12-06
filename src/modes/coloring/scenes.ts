export interface ColoringRegion {
  id: string;
  tag: 'path' | 'circle' | 'ellipse' | 'rect' | 'polygon';
  attrs: Record<string, string | number>;
}

export interface ColoringScene {
  id: string;
  title: string;
  viewBox: string;
  regions: ColoringRegion[];
  decorations?: ColoringRegion[];
  celebrationAnim: 'bounce' | 'flutter' | 'shimmer' | 'rocket';
}

export const COLORING_SCENES: readonly ColoringScene[] = [
  // 1. Rainbow & Clouds
  {
    id: 'rainbow',
    title: 'Rainbow & Clouds',
    viewBox: '0 0 600 480',
    celebrationAnim: 'shimmer',
    regions: [
      {
        id: 'band-1',
        tag: 'path',
        attrs: { d: 'M80 330 A220 220 0 0 1 520 330 L476 330 A176 176 0 0 0 124 330 Z' },
      },
      {
        id: 'band-2',
        tag: 'path',
        attrs: { d: 'M124 330 A176 176 0 0 1 476 330 L432 330 A132 132 0 0 0 168 330 Z' },
      },
      {
        id: 'band-3',
        tag: 'path',
        attrs: { d: 'M168 330 A132 132 0 0 1 432 330 L388 330 A88 88 0 0 0 212 330 Z' },
      },
      {
        id: 'band-4',
        tag: 'path',
        attrs: { d: 'M212 330 A88 88 0 0 1 388 330 L344 330 A44 44 0 0 0 256 330 Z' },
      },
      {
        id: 'cloud-left',
        tag: 'path',
        attrs: {
          d: 'M72 385 C46 385 34 358 50 338 C52 310 86 296 112 312 C132 292 174 300 182 328 C206 334 214 366 192 385 Z',
        },
      },
      {
        id: 'cloud-right',
        tag: 'path',
        attrs: {
          d: 'M408 385 C386 366 394 334 418 328 C426 300 468 292 488 312 C514 296 548 310 550 338 C566 358 554 385 528 385 Z',
        },
      },
      {
        id: 'star-top',
        tag: 'polygon',
        attrs: { points: '300,34 316,74 358,76 324,102 336,142 300,118 264,142 276,102 242,76 284,74' },
      },
    ],
  },

  // 2. Friendly Panda
  {
    id: 'panda',
    title: 'Friendly Panda',
    viewBox: '0 0 600 480',
    celebrationAnim: 'bounce',
    regions: [
      { id: 'ear-l', tag: 'circle', attrs: { cx: 190, cy: 92, r: 48 } },
      { id: 'ear-r', tag: 'circle', attrs: { cx: 410, cy: 92, r: 48 } },
      { id: 'body', tag: 'ellipse', attrs: { cx: 300, cy: 344, rx: 132, ry: 106 } },
      { id: 'paw-l', tag: 'ellipse', attrs: { cx: 194, cy: 408, rx: 56, ry: 42 } },
      { id: 'paw-r', tag: 'ellipse', attrs: { cx: 406, cy: 408, rx: 56, ry: 42 } },
      { id: 'head', tag: 'ellipse', attrs: { cx: 300, cy: 178, rx: 132, ry: 104 } },
      { id: 'patch-l', tag: 'ellipse', attrs: { cx: 244, cy: 170, rx: 36, ry: 44 } },
      { id: 'patch-r', tag: 'ellipse', attrs: { cx: 356, cy: 170, rx: 36, ry: 44 } },
    ],
    decorations: [
      { id: 'eye-l', tag: 'circle', attrs: { cx: 248, cy: 168, r: 12, fill: '#2D2A32' } },
      { id: 'eye-l-dot', tag: 'circle', attrs: { cx: 252, cy: 164, r: 4, fill: '#FFFFFF' } },
      { id: 'eye-r', tag: 'circle', attrs: { cx: 352, cy: 168, r: 12, fill: '#2D2A32' } },
      { id: 'eye-r-dot', tag: 'circle', attrs: { cx: 356, cy: 164, r: 4, fill: '#FFFFFF' } },
      { id: 'nose', tag: 'ellipse', attrs: { cx: 300, cy: 206, rx: 18, ry: 12, fill: '#2D2A32' } },
      { id: 'mouth', tag: 'path', attrs: { d: 'M274 230 Q287 244 300 228 Q313 244 326 230', fill: 'none' } },
    ],
  },

  // 3. Happy Lion
  {
    id: 'lion',
    title: 'Happy Lion',
    viewBox: '0 0 600 480',
    celebrationAnim: 'shimmer',
    regions: [
      {
        id: 'tail-tuft',
        tag: 'path',
        attrs: { d: 'M468 338 C496 292 548 294 548 340 C548 380 498 394 466 364 Z' },
      },
      { id: 'body', tag: 'ellipse', attrs: { cx: 300, cy: 364, rx: 114, ry: 88 } },
      { id: 'belly', tag: 'ellipse', attrs: { cx: 300, cy: 374, rx: 66, ry: 54 } },
      {
        id: 'mane',
        tag: 'path',
        attrs: {
          d: 'M300 24 C336 24 358 46 376 58 C412 52 442 82 436 118 C466 138 466 184 440 208 C458 242 432 284 394 282 C378 316 332 326 300 308 C268 326 222 316 206 282 C168 284 142 242 160 208 C134 184 134 138 164 118 C158 82 188 52 224 58 C242 46 264 24 300 24 Z',
        },
      },
      { id: 'ear-l', tag: 'circle', attrs: { cx: 204, cy: 102, r: 38 } },
      { id: 'ear-r', tag: 'circle', attrs: { cx: 396, cy: 102, r: 38 } },
      { id: 'face', tag: 'circle', attrs: { cx: 300, cy: 184, r: 96 } },
    ],
    decorations: [
      { id: 'tail-line', tag: 'path', attrs: { d: 'M408 382 Q448 388 474 356', fill: 'none' } },
      { id: 'eye-l', tag: 'circle', attrs: { cx: 262, cy: 168, r: 11, fill: '#2D2A32' } },
      { id: 'eye-r', tag: 'circle', attrs: { cx: 338, cy: 168, r: 11, fill: '#2D2A32' } },
      { id: 'nose', tag: 'polygon', attrs: { points: '282,192 318,192 300,214', fill: '#2D2A32' } },
      { id: 'mouth', tag: 'path', attrs: { d: 'M270 228 Q285 244 300 226 Q315 244 330 228', fill: 'none' } },
      { id: 'whiskers-l', tag: 'path', attrs: { d: 'M222 204 L182 198 M222 222 L184 228', fill: 'none' } },
      { id: 'whiskers-r', tag: 'path', attrs: { d: 'M378 204 L418 198 M378 222 L416 228', fill: 'none' } },
    ],
  },

  // 4. Red Cardinal
  {
    id: 'cardinal',
    title: 'Red Cardinal',
    viewBox: '0 0 600 480',
    celebrationAnim: 'flutter',
    regions: [
      {
        id: 'tail',
        tag: 'polygon',
        attrs: { points: '210,294 64,378 112,424 252,336' },
      },
      {
        id: 'crest',
        tag: 'path',
        attrs: { d: 'M242 134 L274 28 C322 50 356 82 362 122 Z' },
      },
      {
        id: 'beak',
        tag: 'polygon',
        attrs: { points: '410,142 504,174 410,208' },
      },
      {
        id: 'body',
        tag: 'path',
        attrs: {
          d: 'M184 264 C184 150 264 96 346 106 C416 114 440 168 432 232 C424 316 354 366 268 362 C210 360 184 318 184 264 Z',
        },
      },
      {
        id: 'wing',
        tag: 'path',
        attrs: {
          d: 'M208 248 C230 194 332 194 366 248 C384 278 348 326 280 324 C222 322 192 284 208 248 Z',
        },
      },
      {
        id: 'leaf',
        tag: 'path',
        attrs: { d: 'M436 392 C458 332 528 328 556 376 C530 426 466 432 436 392 Z' },
      },
    ],
    decorations: [
      { id: 'branch', tag: 'path', attrs: { d: 'M140 412 Q320 398 520 416', fill: 'none' } },
      { id: 'leg-l', tag: 'path', attrs: { d: 'M286 362 L276 404 M332 356 L326 404', fill: 'none' } },
      { id: 'eye', tag: 'circle', attrs: { cx: 368, cy: 162, r: 13, fill: '#2D2A32' } },
      { id: 'eye-dot', tag: 'circle', attrs: { cx: 372, cy: 158, r: 4, fill: '#FFFFFF' } },
      { id: 'leaf-vein', tag: 'path', attrs: { d: 'M456 390 Q498 380 534 376', fill: 'none' } },
    ],
  },

  // 5. Playful Seal
  {
    id: 'seal',
    title: 'Playful Seal',
    viewBox: '0 0 600 480',
    celebrationAnim: 'bounce',
    regions: [
      {
        id: 'ball-l',
        tag: 'path',
        attrs: { d: 'M216 26 C182 26 158 52 158 84 C158 116 182 142 216 142 C202 106 202 62 216 26 Z' },
      },
      {
        id: 'ball-r',
        tag: 'path',
        attrs: { d: 'M216 26 C250 26 274 52 274 84 C274 116 250 142 216 142 C202 106 202 62 216 26 Z' },
      },
      {
        id: 'tail',
        tag: 'path',
        attrs: {
          d: 'M420 338 C462 284 520 260 544 292 C558 312 534 346 496 360 C534 374 544 408 518 422 C482 438 436 404 410 376 Z',
        },
      },
      {
        id: 'body',
        tag: 'path',
        attrs: {
          d: 'M148 294 C144 210 246 208 322 256 C384 294 434 324 446 368 C428 420 338 434 246 428 C166 422 150 364 148 294 Z',
        },
      },
      { id: 'belly', tag: 'ellipse', attrs: { cx: 288, cy: 356, rx: 74, ry: 52 } },
      {
        id: 'flipper',
        tag: 'path',
        attrs: {
          d: 'M200 356 C234 378 264 416 244 444 C220 468 160 444 152 392 C148 368 176 346 200 356 Z',
        },
      },
      { id: 'head', tag: 'circle', attrs: { cx: 216, cy: 222, r: 78 } },
    ],
    decorations: [
      { id: 'eye-l', tag: 'circle', attrs: { cx: 184, cy: 208, r: 11, fill: '#2D2A32' } },
      { id: 'eye-r', tag: 'circle', attrs: { cx: 248, cy: 208, r: 11, fill: '#2D2A32' } },
      { id: 'nose', tag: 'ellipse', attrs: { cx: 216, cy: 234, rx: 15, ry: 10, fill: '#2D2A32' } },
      { id: 'smile', tag: 'path', attrs: { d: 'M186 254 Q216 276 246 254', fill: 'none' } },
      { id: 'whiskers-l', tag: 'path', attrs: { d: 'M168 236 L124 228 M168 248 L126 256', fill: 'none' } },
      { id: 'whiskers-r', tag: 'path', attrs: { d: 'M264 236 L304 228 M264 248 L302 256', fill: 'none' } },
    ],
  },

  // 6. Baby Elephant
  {
    id: 'elephant',
    title: 'Baby Elephant',
    viewBox: '0 0 600 480',
    celebrationAnim: 'bounce',
    regions: [
      { id: 'ear-l', tag: 'ellipse', attrs: { cx: 146, cy: 202, rx: 100, ry: 112 } },
      { id: 'ear-r', tag: 'ellipse', attrs: { cx: 454, cy: 202, rx: 100, ry: 112 } },
      { id: 'body', tag: 'ellipse', attrs: { cx: 300, cy: 358, rx: 126, ry: 96 } },
      { id: 'belly', tag: 'ellipse', attrs: { cx: 300, cy: 374, rx: 72, ry: 56 } },
      { id: 'head', tag: 'circle', attrs: { cx: 300, cy: 190, r: 104 } },
      {
        id: 'trunk',
        tag: 'path',
        attrs: {
          d: 'M268 218 L332 218 C336 270 358 292 392 278 C420 266 438 292 422 322 C400 358 332 362 294 326 C268 300 264 260 268 218 Z',
        },
      },
      {
        id: 'heart',
        tag: 'path',
        attrs: {
          d: 'M494 94 C494 94 452 66 452 42 C452 26 466 18 480 18 C488 18 492 23 494 30 C496 23 500 18 508 18 C522 18 536 26 536 42 C536 66 494 94 494 94 Z',
        },
      },
    ],
    decorations: [
      { id: 'eye-l', tag: 'circle', attrs: { cx: 258, cy: 170, r: 11, fill: '#2D2A32' } },
      { id: 'eye-r', tag: 'circle', attrs: { cx: 342, cy: 170, r: 11, fill: '#2D2A32' } },
      { id: 'smile', tag: 'path', attrs: { d: 'M240 212 Q256 226 270 218', fill: 'none' } },
    ],
  },

  // 7. Cute Penguin
  {
    id: 'penguin',
    title: 'Cute Penguin',
    viewBox: '0 0 600 480',
    celebrationAnim: 'flutter',
    regions: [
      {
        id: 'wing-l',
        tag: 'path',
        attrs: { d: 'M184 226 C110 226 76 276 102 326 C122 362 178 348 204 304 Z' },
      },
      {
        id: 'wing-r',
        tag: 'path',
        attrs: { d: 'M416 226 C490 226 524 276 498 326 C478 362 422 348 396 304 Z' },
      },
      { id: 'foot-l', tag: 'ellipse', attrs: { cx: 226, cy: 422, rx: 56, ry: 32 } },
      { id: 'foot-r', tag: 'ellipse', attrs: { cx: 374, cy: 422, rx: 56, ry: 32 } },
      { id: 'body', tag: 'ellipse', attrs: { cx: 300, cy: 248, rx: 132, ry: 176 } },
      { id: 'belly', tag: 'ellipse', attrs: { cx: 300, cy: 308, rx: 88, ry: 98 } },
      { id: 'scarf', tag: 'rect', attrs: { x: 186, y: 182, width: 228, height: 46, rx: 22 } },
      { id: 'beak', tag: 'polygon', attrs: { points: '256,136 344,136 300,184' } },
    ],
    decorations: [
      { id: 'eye-l', tag: 'circle', attrs: { cx: 244, cy: 112, r: 12, fill: '#2D2A32' } },
      { id: 'eye-r', tag: 'circle', attrs: { cx: 356, cy: 112, r: 12, fill: '#2D2A32' } },
      { id: 'cheek-l', tag: 'path', attrs: { d: 'M210 144 Q224 156 238 144', fill: 'none' } },
      { id: 'cheek-r', tag: 'path', attrs: { d: 'M362 144 Q376 156 390 144', fill: 'none' } },
    ],
  },

  // 8. Butterfly
  {
    id: 'butterfly',
    title: 'Butterfly',
    viewBox: '0 0 600 480',
    celebrationAnim: 'flutter',
    regions: [
      {
        id: 'wing-tl',
        tag: 'path',
        attrs: { d: 'M278 215 C230 95 75 75 82 195 C88 265 182 268 272 248 Z' },
      },
      {
        id: 'wing-tr',
        tag: 'path',
        attrs: { d: 'M322 215 C370 95 525 75 518 195 C512 265 418 268 328 248 Z' },
      },
      {
        id: 'wing-bl',
        tag: 'path',
        attrs: { d: 'M274 260 C188 258 106 304 134 374 C162 432 252 382 280 318 Z' },
      },
      {
        id: 'wing-br',
        tag: 'path',
        attrs: { d: 'M326 260 C412 258 494 304 466 374 C438 432 348 382 320 318 Z' },
      },
      { id: 'spot-l', tag: 'circle', attrs: { cx: 175, cy: 184, r: 38 } },
      { id: 'spot-r', tag: 'circle', attrs: { cx: 425, cy: 184, r: 38 } },
      { id: 'body', tag: 'ellipse', attrs: { cx: 300, cy: 274, rx: 32, ry: 108 } },
      { id: 'head', tag: 'circle', attrs: { cx: 300, cy: 144, r: 42 } },
    ],
    decorations: [
      { id: 'ant-l', tag: 'path', attrs: { d: 'M280 108 Q254 62 232 72', fill: 'none' } },
      { id: 'ant-r', tag: 'path', attrs: { d: 'M320 108 Q346 62 368 72', fill: 'none' } },
      { id: 'eye-l', tag: 'circle', attrs: { cx: 286, cy: 138, r: 6, fill: '#2D2A32' } },
      { id: 'eye-r', tag: 'circle', attrs: { cx: 314, cy: 138, r: 6, fill: '#2D2A32' } },
      { id: 'smile', tag: 'path', attrs: { d: 'M286 156 Q300 170 314 156', fill: 'none' } },
    ],
  },

  // 9. Friendly Cat
  {
    id: 'cat',
    title: 'Friendly Cat',
    viewBox: '0 0 600 480',
    celebrationAnim: 'bounce',
    regions: [
      { id: 'ear-l', tag: 'polygon', attrs: { points: '170,192 186,74 268,144' } },
      { id: 'ear-r', tag: 'polygon', attrs: { points: '430,192 414,74 332,144' } },
      {
        id: 'tail',
        tag: 'path',
        attrs: { d: 'M402 384 C478 394 522 330 494 272 C474 236 436 258 456 290 C468 312 446 346 404 344 Z' },
      },
      { id: 'body', tag: 'ellipse', attrs: { cx: 300, cy: 356, rx: 118, ry: 92 } },
      { id: 'belly', tag: 'ellipse', attrs: { cx: 300, cy: 368, rx: 66, ry: 54 } },
      { id: 'head', tag: 'ellipse', attrs: { cx: 300, cy: 204, rx: 126, ry: 98 } },
      { id: 'collar', tag: 'rect', attrs: { x: 222, y: 278, width: 156, height: 30, rx: 15 } },
      { id: 'bell', tag: 'circle', attrs: { cx: 300, cy: 314, r: 22 } },
    ],
    decorations: [
      { id: 'eye-l', tag: 'circle', attrs: { cx: 256, cy: 196, r: 10, fill: '#2D2A32' } },
      { id: 'eye-r', tag: 'circle', attrs: { cx: 344, cy: 196, r: 10, fill: '#2D2A32' } },
      { id: 'nose', tag: 'polygon', attrs: { points: '288,218 312,218 300,232', fill: '#2D2A32' } },
      { id: 'mouth', tag: 'path', attrs: { d: 'M276 244 Q288 258 300 242 Q312 258 324 244', fill: 'none' } },
      { id: 'w1', tag: 'path', attrs: { d: 'M152 210 L214 218 M152 238 L214 234', fill: 'none' } },
      { id: 'w2', tag: 'path', attrs: { d: 'M448 210 L386 218 M448 238 L386 234', fill: 'none' } },
    ],
  },

  // 10. Rocket Ship
  {
    id: 'rocket',
    title: 'Rocket Ship',
    viewBox: '0 0 600 480',
    celebrationAnim: 'rocket',
    regions: [
      { id: 'fin-l', tag: 'polygon', attrs: { points: '216,250 132,354 224,344' } },
      { id: 'fin-r', tag: 'polygon', attrs: { points: '384,250 468,354 376,344' } },
      {
        id: 'flame',
        tag: 'path',
        attrs: { d: 'M252 356 C236 408 272 448 300 456 C328 448 364 408 348 356 Z' },
      },
      {
        id: 'body',
        tag: 'path',
        attrs: { d: 'M222 154 L378 154 C394 230 390 302 366 356 L234 356 C210 302 206 230 222 154 Z' },
      },
      {
        id: 'nose',
        tag: 'path',
        attrs: { d: 'M300 36 C348 76 372 114 378 154 L222 154 C228 114 252 76 300 36 Z' },
      },
      { id: 'window', tag: 'circle', attrs: { cx: 300, cy: 234, r: 48 } },
      { id: 'star-l', tag: 'polygon', attrs: { points: '112,92 122,118 150,120 128,136 136,162 112,146 88,162 96,136 74,120 102,118' } },
      { id: 'star-r', tag: 'polygon', attrs: { points: '492,102 502,128 530,130 508,146 516,172 492,156 468,172 476,146 454,130 482,128' } },
    ],
  },

  // 11. Smiling Sun & Flowers
  {
    id: 'sun-flowers',
    title: 'Smiling Sun & Flowers',
    viewBox: '0 0 600 480',
    celebrationAnim: 'shimmer',
    regions: [
      { id: 'hill', tag: 'path', attrs: { d: 'M24 456 Q300 340 576 456 Z' } },
      { id: 'sun', tag: 'circle', attrs: { cx: 300, cy: 152, r: 82 } },
      { id: 'ray-1', tag: 'polygon', attrs: { points: '278,56 300,12 322,56' } },
      { id: 'ray-2', tag: 'polygon', attrs: { points: '390,126 436,148 390,170' } },
      { id: 'ray-3', tag: 'polygon', attrs: { points: '210,126 164,148 210,170' } },
      { id: 'flower-l', tag: 'circle', attrs: { cx: 148, cy: 326, r: 58 } },
      { id: 'flower-l-center', tag: 'circle', attrs: { cx: 148, cy: 326, r: 24 } },
      { id: 'flower-r', tag: 'circle', attrs: { cx: 452, cy: 326, r: 58 } },
      { id: 'flower-r-center', tag: 'circle', attrs: { cx: 452, cy: 326, r: 24 } },
    ],
    decorations: [
      { id: 'stem-l', tag: 'path', attrs: { d: 'M148 384 V438', fill: 'none' } },
      { id: 'stem-r', tag: 'path', attrs: { d: 'M452 384 V438', fill: 'none' } },
      { id: 'eye-l', tag: 'circle', attrs: { cx: 274, cy: 140, r: 8, fill: '#2D2A32' } },
      { id: 'eye-r', tag: 'circle', attrs: { cx: 326, cy: 140, r: 8, fill: '#2D2A32' } },
      { id: 'smile', tag: 'path', attrs: { d: 'M268 172 Q300 202 332 172', fill: 'none' } },
    ],
  },

  // 12. Toy Car
  {
    id: 'car',
    title: 'Toy Car',
    viewBox: '0 0 600 480',
    celebrationAnim: 'bounce',
    regions: [
      {
        id: 'roof',
        tag: 'path',
        attrs: { d: 'M174 228 C196 132 238 110 308 110 C378 110 412 138 434 228 Z' },
      },
      { id: 'window-l', tag: 'rect', attrs: { x: 212, y: 140, width: 76, height: 74, rx: 18 } },
      { id: 'window-r', tag: 'rect', attrs: { x: 306, y: 140, width: 88, height: 74, rx: 18 } },
      {
        id: 'car-body',
        tag: 'rect',
        attrs: { x: 74, y: 224, width: 452, height: 122, rx: 46 },
      },
      { id: 'headlight', tag: 'ellipse', attrs: { cx: 498, cy: 274, rx: 22, ry: 28 } },
      { id: 'wheel-l', tag: 'circle', attrs: { cx: 176, cy: 356, r: 62 } },
      { id: 'hub-l', tag: 'circle', attrs: { cx: 176, cy: 356, r: 26 } },
      { id: 'wheel-r', tag: 'circle', attrs: { cx: 424, cy: 356, r: 62 } },
      { id: 'hub-r', tag: 'circle', attrs: { cx: 424, cy: 356, r: 26 } },
    ],
  },

  // 13. Ice Cream Cone
  {
    id: 'ice-cream',
    title: 'Ice Cream Cone',
    viewBox: '0 0 600 480',
    celebrationAnim: 'bounce',
    regions: [
      { id: 'cone', tag: 'polygon', attrs: { points: '198,256 402,256 300,454' } },
      { id: 'scoop-bl', tag: 'circle', attrs: { cx: 234, cy: 234, r: 72 } },
      { id: 'scoop-br', tag: 'circle', attrs: { cx: 366, cy: 234, r: 72 } },
      { id: 'scoop-mid', tag: 'circle', attrs: { cx: 300, cy: 170, r: 80 } },
      { id: 'cherry', tag: 'circle', attrs: { cx: 300, cy: 76, r: 34 } },
    ],
    decorations: [
      { id: 'stem', tag: 'path', attrs: { d: 'M300 42 Q324 14 352 24', fill: 'none' } },
      { id: 'cone-grid', tag: 'path', attrs: { d: 'M234 316 L366 316 M262 374 L338 374', fill: 'none' } },
    ],
  },

  // 14. Happy Fish & Bubbles
  {
    id: 'fish',
    title: 'Happy Fish & Bubbles',
    viewBox: '0 0 600 480',
    celebrationAnim: 'flutter',
    regions: [
      { id: 'tail', tag: 'polygon', attrs: { points: '154,256 54,158 54,354' } },
      { id: 'top-fin', tag: 'path', attrs: { d: 'M244 156 C272 78 364 84 374 162 Z' } },
      { id: 'fish-body', tag: 'ellipse', attrs: { cx: 308, cy: 256, rx: 168, ry: 112 } },
      {
        id: 'stripe-1',
        tag: 'path',
        attrs: { d: 'M236 154 Q266 256 236 358 L282 366 Q312 256 282 146 Z' },
      },
      { id: 'side-fin', tag: 'ellipse', attrs: { cx: 316, cy: 294, rx: 46, ry: 28 } },
      { id: 'bubble-1', tag: 'circle', attrs: { cx: 514, cy: 162, r: 34 } },
      { id: 'bubble-2', tag: 'circle', attrs: { cx: 534, cy: 86, r: 24 } },
    ],
    decorations: [
      { id: 'eye', tag: 'circle', attrs: { cx: 406, cy: 228, r: 12, fill: '#2D2A32' } },
      { id: 'smile', tag: 'path', attrs: { d: 'M412 276 Q442 296 462 274', fill: 'none' } },
    ],
  },

  // 15. Cute Dinosaur
  {
    id: 'dinosaur',
    title: 'Cute Dinosaur',
    viewBox: '0 0 600 480',
    celebrationAnim: 'bounce',
    regions: [
      { id: 'plate-1', tag: 'polygon', attrs: { points: '248,220 278,154 308,220' } },
      { id: 'plate-2', tag: 'polygon', attrs: { points: '306,226 340,162 368,236' } },
      { id: 'plate-3', tag: 'polygon', attrs: { points: '362,250 400,196 416,274' } },
      {
        id: 'dino-body',
        tag: 'path',
        attrs: {
          d: 'M136 376 C122 272 178 214 274 214 C350 214 398 250 414 316 L494 316 C524 316 534 352 496 368 L402 384 L402 436 L342 436 L342 384 L244 384 L244 436 L184 436 L184 384 Z',
        },
      },
      { id: 'dino-head', tag: 'ellipse', attrs: { cx: 168, cy: 164, rx: 84, ry: 68 } },
      { id: 'dino-belly', tag: 'ellipse', attrs: { cx: 282, cy: 318, rx: 68, ry: 48 } },
      { id: 'dino-spot', tag: 'circle', attrs: { cx: 364, cy: 284, r: 28 } },
    ],
    decorations: [
      { id: 'eye', tag: 'circle', attrs: { cx: 136, cy: 148, r: 10, fill: '#2D2A32' } },
      { id: 'smile', tag: 'path', attrs: { d: 'M98 182 Q132 204 166 184', fill: 'none' } },
    ],
  },

  // 16. Hot Air Balloon
  {
    id: 'hot-air-balloon',
    title: 'Hot Air Balloon',
    viewBox: '0 0 600 480',
    celebrationAnim: 'rocket',
    regions: [
      { id: 'balloon-outer', tag: 'path', attrs: { d: 'M144 198 C144 82 216 32 300 32 C384 32 456 82 456 198 C456 276 382 326 352 354 L248 354 C218 326 144 276 144 198 Z' } },
      { id: 'stripe-center', tag: 'path', attrs: { d: 'M252 36 C284 30 316 30 348 36 C378 134 374 268 334 354 L266 354 C226 268 222 134 252 36 Z' } },
      { id: 'band-mid', tag: 'rect', attrs: { x: 152, y: 174, width: 296, height: 52, rx: 20 } },
      { id: 'basket', tag: 'rect', attrs: { x: 244, y: 382, width: 112, height: 70, rx: 16 } },
      { id: 'cloud-l', tag: 'ellipse', attrs: { cx: 88, cy: 130, rx: 52, ry: 34 } },
      { id: 'cloud-r', tag: 'ellipse', attrs: { cx: 512, cy: 248, rx: 56, ry: 36 } },
    ],
    decorations: [
      { id: 'rope-l', tag: 'path', attrs: { d: 'M264 354 L264 382', fill: 'none' } },
      { id: 'rope-r', tag: 'path', attrs: { d: 'M336 354 L336 382', fill: 'none' } },
    ],
  },

  // 17. Cozy House
  {
    id: 'house',
    title: 'Cozy House',
    viewBox: '0 0 600 480',
    celebrationAnim: 'shimmer',
    regions: [
      { id: 'chimney', tag: 'rect', attrs: { x: 392, y: 68, width: 56, height: 108, rx: 10 } },
      { id: 'roof', tag: 'polygon', attrs: { points: '96,216 300,58 504,216' } },
      { id: 'walls', tag: 'rect', attrs: { x: 138, y: 216, width: 324, height: 224, rx: 16 } },
      { id: 'door', tag: 'rect', attrs: { x: 256, y: 308, width: 88, height: 132, rx: 22 } },
      { id: 'win-l', tag: 'rect', attrs: { x: 166, y: 252, width: 66, height: 66, rx: 14 } },
      { id: 'win-r', tag: 'rect', attrs: { x: 368, y: 252, width: 66, height: 66, rx: 14 } },
      { id: 'sun', tag: 'circle', attrs: { cx: 92, cy: 92, r: 46 } },
    ],
    decorations: [
      { id: 'knob', tag: 'circle', attrs: { cx: 322, cy: 378, r: 7, fill: '#2D2A32' } },
    ],
  },

  // 18. Cupcake
  {
    id: 'cupcake',
    title: 'Cupcake',
    viewBox: '0 0 600 480',
    celebrationAnim: 'bounce',
    regions: [
      { id: 'wrapper', tag: 'polygon', attrs: { points: '164,264 436,264 396,442 204,442' } },
      { id: 'frosting-bot', tag: 'ellipse', attrs: { cx: 300, cy: 236, rx: 158, ry: 66 } },
      { id: 'frosting-mid', tag: 'ellipse', attrs: { cx: 300, cy: 174, rx: 118, ry: 56 } },
      { id: 'frosting-top', tag: 'ellipse', attrs: { cx: 300, cy: 120, rx: 72, ry: 44 } },
      { id: 'cherry', tag: 'circle', attrs: { cx: 300, cy: 62, r: 32 } },
      { id: 'sprinkle-l', tag: 'circle', attrs: { cx: 214, cy: 228, r: 22 } },
      { id: 'sprinkle-r', tag: 'circle', attrs: { cx: 386, cy: 228, r: 22 } },
    ],
    decorations: [
      { id: 'pleat-1', tag: 'path', attrs: { d: 'M242 272 L258 434 M300 272 L300 434 M358 272 L342 434', fill: 'none' } },
    ],
  },
];
