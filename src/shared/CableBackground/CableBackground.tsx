import "./CableBackground.css";

export function CableBackground({ className = "" }: { className?: string }) {
  return (
    <div className={`cables ${className}`} aria-hidden="true">
      <svg className="cables__svg" viewBox="0 0 1200 700" preserveAspectRatio="none">
        <defs>
          <linearGradient id="cableCopper" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#e0a878" stopOpacity="0.15" />
            <stop offset="50%" stopColor="#c4895a" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#8f5c38" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        <path
          className="cables__wire cables__wire--a"
          d="M-40 120 C 180 40, 320 220, 520 160 S 820 40, 1040 180 S 1240 280, 1300 220"
          fill="none"
          stroke="url(#cableCopper)"
          strokeWidth="2.2"
        />
        <path
          className="cables__wire cables__wire--b"
          d="M-60 320 C 160 260, 300 420, 500 360 S 780 240, 980 380 S 1180 460, 1320 400"
          fill="none"
          stroke="url(#cableCopper)"
          strokeWidth="1.8"
        />
        <path
          className="cables__wire cables__wire--c"
          d="M-20 520 C 200 460, 360 600, 560 540 S 860 420, 1060 560 S 1240 620, 1300 580"
          fill="none"
          stroke="url(#cableCopper)"
          strokeWidth="2"
        />
        <path
          className="cables__wire cables__wire--d"
          d="M100 -20 C 180 120, 120 280, 260 360 S 420 520, 580 480 S 780 360, 920 520 S 1100 680, 1220 640"
          fill="none"
          stroke="url(#cableCopper)"
          strokeWidth="1.5"
        />

        <circle className="cables__pulse cables__pulse--1" r="4" fill="#c4895a">
          <animateMotion dur="7s" repeatCount="indefinite" path="M-40 120 C 180 40, 320 220, 520 160 S 820 40, 1040 180 S 1240 280, 1300 220" />
        </circle>
        <circle className="cables__pulse cables__pulse--2" r="3.5" fill="#b8753d">
          <animateMotion dur="9s" repeatCount="indefinite" path="M-60 320 C 160 260, 300 420, 500 360 S 780 240, 980 380 S 1180 460, 1320 400" />
        </circle>
        <circle className="cables__pulse cables__pulse--3" r="3.5" fill="#8f5c38">
          <animateMotion dur="8s" repeatCount="indefinite" begin="1.2s" path="M-20 520 C 200 460, 360 600, 560 540 S 860 420, 1060 560 S 1240 620, 1300 580" />
        </circle>
      </svg>
    </div>
  );
}
