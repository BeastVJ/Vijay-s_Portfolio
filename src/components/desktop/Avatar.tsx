export default function Avatar() {
  return (
    <svg className="avatar" aria-hidden="true" viewBox="0 0 160 160">
      <defs>
        <linearGradient id="halo" x2=".35" y2="1">
          <stop stopColor="#f1fbff" />
          <stop offset="1" stopColor="#91c4ff" />
        </linearGradient>
        <radialGradient id="skin" cx=".4" cy=".4" r=".62">
          <stop stopColor="#ffcca0" />
          <stop offset=".66" stopColor="#e8a16d" />
          <stop offset="1" stopColor="#bc6946" />
        </radialGradient>
        <linearGradient id="hoodie" x2=".2" y2="1">
          <stop stopColor="#639fff" />
          <stop offset=".52" stopColor="#2863f4" />
          <stop offset="1" stopColor="#143495" />
        </linearGradient>
        <linearGradient id="hair" x2=".28" y2=".88">
          <stop stopColor="#514141" />
          <stop offset=".5" stopColor="#251d25" />
          <stop offset="1" stopColor="#151722" />
        </linearGradient>
        <clipPath id="round">
          <circle cx="80" cy="80" r="78" />
        </clipPath>
      </defs>
      <g clipPath="url(#round)">
        <path fill="url(#halo)" d="M0 0H160V160H0z" />
        <path
          fill="url(#hoodie)"
          d="M18 167Q21 139 42 133Q28 108 61 108H99Q132 108 118 133Q139 139 142 167Z"
        />
        <path fill="#1031a2" d="M43 119Q80 101 117 119L80 147Z" />
        <path fill="#bd7050" d="M63 103H97V129Q81 146 63 129Z" />
        <path
          fill="url(#hoodie)"
          d="M39 120Q57 126 80 144Q101 130 121 120Q120 139 80 155Q39 140 39 120"
        />
        {[1, -1].map((s) => (
          <g key={s} transform={s === 1 ? "" : "translate(160) scale(-1 1)"}>
            <ellipse fill="#db895d" cx="39" cy="83" rx="10" ry="14" />
            <ellipse fill="#a9593e" cx="39" cy="84" rx="5" ry="7" />
            <path
              stroke="white"
              strokeWidth="3.5"
              strokeLinecap="round"
              d="M61 145l-2 16"
            />
          </g>
        ))}
        <path
          fill="url(#skin)"
          d="M39 61Q39 22 81 21Q124 22 121 66L119 91Q117 113 95 124Q80 131 65 124Q43 113 41 91Z"
        />
        <path
          fill="url(#hair)"
          d="M39 82Q24 47 40 36Q38 19 64 19Q66 11 63 9Q80 15 92 11Q117 7 119 33Q135 42 121 83L116 65Q115 50 106 45Q91 57 63 53L71 47Q40 53 44 78Z"
        />
        <path
          d="M46 37Q51 25 70 25M67 35Q98 33 103 22"
          fill="none"
          stroke="#725750"
          strokeOpacity=".42"
          strokeLinecap="round"
          strokeWidth="4"
        />
        {[1, -1].map((s) => (
          <g key={s} transform={s === 1 ? "" : "translate(160) scale(-1 1)"}>
            <path
              d="M51 67Q60 61 69 66"
              stroke="#422528"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
            />
            <ellipse cx="61" cy="81" rx="6" ry="8" fill="#30212a" />
            <circle cx="59" cy="78" r="2" fill="white" />
            <rect
              x="42"
              y="71"
              width="34"
              height="23"
              rx="10"
              fill="#fff"
              fillOpacity=".07"
              stroke="#192030"
              strokeWidth="3.4"
            />
          </g>
        ))}
        <path
          d="M76 78Q80 76 84 78"
          stroke="#192030"
          strokeWidth="3.4"
          fill="none"
        />
        <path
          d="M76 94Q80 98 84 94"
          stroke="#ba6949"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        <path fill="#712f2f" d="M65 102Q80 106 95 102Q81 126 65 102" />
        <path fill="white" d="M68 103Q80 106 92 103Q82 114 68 103" />
      </g>
      <circle
        cx="80"
        cy="80"
        r="78"
        fill="none"
        stroke="#fff"
        strokeOpacity=".9"
        strokeWidth="4"
      />
    </svg>
  );
}
