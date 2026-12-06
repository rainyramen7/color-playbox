export function HomeButton({ onHome }: { onHome: () => void }) {
  return (
    <button
      type="button"
      className="home-btn"
      aria-label="Home"
      onClick={onHome}
    >
      <svg width="38" height="38" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path
          d="M8 22L24 8L40 22"
          stroke="#FF4D6D"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M13 20V38C13 39.6569 14.3431 41 16 41H32C33.6569 41 35 39.6569 35 38V20"
          fill="#FFCA3A"
          stroke="#FF9F1C"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <rect x="20" y="28" width="8" height="13" rx="3" fill="#3A86FF" />
      </svg>
    </button>
  );
}
