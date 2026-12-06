import { useState } from 'react';
import { HomeButton } from './components/HomeButton';
import { TraceMode } from './modes/TraceMode';
import { ColoringMode } from './modes/ColoringMode';
import { CountMode } from './modes/CountMode';
import { PuzzleMode } from './modes/PuzzleMode';

export type AppMode = 'home' | 'trace' | 'coloring' | 'count' | 'puzzle';

export function App() {
  const [mode, setMode] = useState<AppMode>('home');

  return (
    <div className="playbox-root">
      {mode !== 'home' && <HomeButton onHome={() => setMode('home')} />}

      {mode === 'home' && (
        <main className="home-screen" aria-label="Color Playbox Home">
          <div className="home-tiles">
            <button
              type="button"
              className="home-tile home-tile--trace"
              aria-label="Rainbow Trace"
              onClick={() => setMode('trace')}
            >
              <svg className="home-tile-art" viewBox="0 0 220 200" fill="none" aria-hidden="true">
                <path
                  d="M36 164 L78 42 L120 164 M50 124 H106"
                  stroke="#EFE6D8"
                  strokeWidth="26"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M36 164 L78 42 L106 124"
                  stroke="#FF4D6D"
                  strokeWidth="20"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="106" cy="124" r="14" fill="#FFCA3A" stroke="#FFFFFF" strokeWidth="4" />
                <path
                  d="M158 58 L176 42 V162"
                  stroke="#3A86FF"
                  strokeWidth="22"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <polygon
                  points="132,34 137,46 150,47 140,56 143,69 132,62 121,69 124,56 114,47 127,46"
                  fill="#FFCA3A"
                />
              </svg>
            </button>

            <button
              type="button"
              className="home-tile home-tile--coloring"
              aria-label="Coloring Pictures"
              onClick={() => setMode('coloring')}
            >
              <svg className="home-tile-art" viewBox="0 0 220 200" fill="none" aria-hidden="true">
                <path
                  d="M30 144 A80 80 0 0 1 190 144"
                  stroke="#FF4D6D"
                  strokeWidth="20"
                  strokeLinecap="round"
                />
                <path
                  d="M50 144 A60 60 0 0 1 170 144"
                  stroke="#FFCA3A"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <path
                  d="M70 144 A40 40 0 0 1 150 144"
                  stroke="#2EC4B6"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <path
                  d="M90 144 A20 20 0 0 1 130 144"
                  stroke="#9B5DE5"
                  strokeWidth="16"
                  strokeLinecap="round"
                />
                <circle cx="42" cy="150" r="22" fill="#FFFFFF" stroke="#2D2A32" strokeWidth="5" />
                <circle cx="64" cy="154" r="18" fill="#FFFFFF" stroke="#2D2A32" strokeWidth="5" />
                <circle cx="178" cy="150" r="22" fill="#FFFFFF" stroke="#2D2A32" strokeWidth="5" />
                <circle cx="156" cy="154" r="18" fill="#FFFFFF" stroke="#2D2A32" strokeWidth="5" />
                <g transform="translate(142 36) rotate(28)">
                  <rect x="0" y="0" width="22" height="54" rx="8" fill="#F15BB5" stroke="#2D2A32" strokeWidth="4" />
                  <polygon points="0,54 22,54 11,74" fill="#FFCA3A" stroke="#2D2A32" strokeWidth="4" strokeLinejoin="round" />
                </g>
              </svg>
            </button>

            <button
              type="button"
              className="home-tile home-tile--count"
              aria-label="Count and Color"
              onClick={() => setMode('count')}
            >
              <svg className="home-tile-art" viewBox="0 0 220 200" fill="none" aria-hidden="true">
                <path d="M58 122 Q54 152 64 176" stroke="#2D2A32" strokeWidth="4" strokeLinecap="round" />
                <ellipse cx="58" cy="86" rx="34" ry="42" fill="#FF4D6D" stroke="#2D2A32" strokeWidth="5" />
                <text x="58" y="98" textAnchor="middle" fill="#FFFFFF" fontSize="34" fontWeight="900">1</text>

                <path d="M114 108 Q112 146 118 176" stroke="#2D2A32" strokeWidth="4" strokeLinecap="round" />
                <ellipse cx="114" cy="68" rx="34" ry="42" fill="#FFCA3A" stroke="#2D2A32" strokeWidth="5" />
                <text x="114" y="80" textAnchor="middle" fill="#2D2A32" fontSize="34" fontWeight="900">2</text>

                <path d="M168 124 Q170 152 162 176" stroke="#2D2A32" strokeWidth="4" strokeLinecap="round" />
                <ellipse cx="168" cy="88" rx="34" ry="42" fill="#2EC4B6" stroke="#2D2A32" strokeWidth="5" />
                <text x="168" y="100" textAnchor="middle" fill="#FFFFFF" fontSize="34" fontWeight="900">3</text>
              </svg>
            </button>

            <button
              type="button"
              className="home-tile home-tile--puzzle"
              aria-label="Peg Puzzles"
              onClick={() => setMode('puzzle')}
            >
              <svg className="home-tile-art" viewBox="0 0 220 200" fill="none" aria-hidden="true">
                {/* Wooden puzzle board preview with 3 snapped shapes + 1 glowing slot */}
                <rect x="22" y="22" width="176" height="156" rx="28" fill="#FFFDF8" stroke="#E5DCCB" strokeWidth="6" />
                <polygon
                  points="74,44 84,68 110,70 90,86 96,112 74,98 52,112 58,86 38,70 64,68"
                  fill="#FFCA3A"
                  stroke="#2D2A32"
                  strokeWidth="5"
                  strokeLinejoin="round"
                />
                <circle cx="148" cy="78" r="28" fill="#3A86FF" stroke="#2D2A32" strokeWidth="5" />
                <rect x="46" y="114" width="56" height="46" rx="12" fill="#8AC926" stroke="#2D2A32" strokeWidth="5" />
                <path
                  d="M148 162 C148 162 118 143 118 125 C118 114 127 107 136 107 C142 107 146 111 148 115 C150 111 154 107 160 107 C169 107 178 114 178 125 C178 143 148 162 148 162 Z"
                  fill="#FFD6DF"
                  stroke="#FF4D6D"
                  strokeWidth="5"
                  strokeDasharray="8 6"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </main>
      )}

      {mode === 'trace' && <TraceMode />}
      {mode === 'coloring' && <ColoringMode />}
      {mode === 'count' && <CountMode />}
      {mode === 'puzzle' && <PuzzleMode />}
    </div>
  );
}

export default App;
