import { useState } from 'react';
import { HomeButton } from './components/HomeButton';
import { TraceMode } from './modes/TraceMode';
import { ColoringMode } from './modes/ColoringMode';

export type AppMode = 'home' | 'trace' | 'coloring' | 'count';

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
          </div>
        </main>
      )}

      {mode === 'trace' && <TraceMode />}
      {mode === 'coloring' && <ColoringMode />}
      {mode === 'count' && <div className="mode-shell" data-testid="count-placeholder" />}
    </div>
  );
}

export default App;
