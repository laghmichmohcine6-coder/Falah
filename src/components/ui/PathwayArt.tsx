// An original symbolic landscape, never a depiction of the unseen.
export function PathwayArt() {
  return (
    <svg
      className="pathway-art"
      viewBox="0 0 600 700"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="wall"
          x1="40"
          y1="120"
          x2="570"
          y2="640"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#172640" />
          <stop offset=".55" stopColor="#294561" />
          <stop offset="1" stopColor="#45617A" />
        </linearGradient>
        <linearGradient
          id="reveal"
          x1="100"
          y1="180"
          x2="500"
          y2="450"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#879EB2" />
          <stop offset=".22" stopColor="#57738F" />
          <stop offset=".7" stopColor="#263F5B" />
          <stop offset="1" stopColor="#7590A7" />
        </linearGradient>
        <linearGradient
          id="sky"
          x1="300"
          y1="125"
          x2="300"
          y2="535"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#203A5B" />
          <stop offset=".48" stopColor="#668DB8" />
          <stop offset=".82" stopColor="#B9CCDA" />
          <stop offset="1" stopColor="#E4DDCC" />
        </linearGradient>
        <radialGradient id="horizon" cx=".55" cy=".52" r=".5">
          <stop stopColor="#F7E8CC" stopOpacity=".65" />
          <stop offset="1" stopColor="#F7E8CC" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id="path"
          x1="300"
          y1="470"
          x2="300"
          y2="700"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#ECE5D5" />
          <stop offset=".6" stopColor="#C3CFD1" />
          <stop offset="1" stopColor="#8EA5B8" />
        </linearGradient>
        <linearGradient
          id="floor"
          x1="300"
          y1="620"
          x2="300"
          y2="700"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#2D455F" />
          <stop offset="1" stopColor="#172640" />
        </linearGradient>
        <clipPath id="frame">
          <path d="M0 700V300C0 134 134 0 300 0s300 134 300 300v400Z" />
        </clipPath>
        <clipPath id="opening">
          <path d="M130 700V310c0-105 76-181 170-181s170 76 170 181v390Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#frame)">
        <path fill="url(#wall)" d="M0 0h600v700H0z" />
        <path
          d="M22 700V300C22 146 146 22 300 22s278 124 278 278v400M48 700V301C48 161 161 48 300 48s252 113 252 253v399"
          stroke="#A6BDD0"
          strokeOpacity=".19"
        />
        <path
          d="M76 700V304C76 175 174 78 300 78s224 97 224 226v396"
          stroke="#0B1324"
          strokeOpacity=".32"
          strokeWidth="8"
        />
        <path
          d="M92 700V306C92 188 184 96 300 96s208 92 208 210v394"
          stroke="#7F9AB1"
          strokeOpacity=".65"
          strokeWidth="5"
        />
        <path
          d="M112 700V308c0-111 84-197 188-197s188 86 188 197v392"
          stroke="url(#reveal)"
          strokeWidth="32"
        />
        <path
          d="M130 700V310c0-105 76-181 170-181s170 76 170 181v390Z"
          fill="url(#sky)"
        />
        <g clipPath="url(#opening)">
          <ellipse cx="315" cy="462" rx="230" ry="150" fill="url(#horizon)" />
          <path
            d="M125 472c47-22 75-45 109-35 26 8 32 22 65 18 45-5 67-41 106-27 28 10 50 27 74 26v246H125Z"
            fill="#A3B9C6"
          />
          <path
            d="M125 484c69-19 113-2 167-6 71-6 109-31 188-7v229H125Z"
            fill="#809DAF"
          />
          <path
            d="M125 523c67-37 124-27 180-16 58 10 122 2 175-18v211H125Z"
            fill="#53768F"
          />
          <path
            d="M125 576c70-37 122-29 175-4 48 23 105 4 180-14v142H125Z"
            fill="#355871"
          />
          <path
            d="M297 476h9c-19 40-19 58-1 85 27 38 100 68 135 139H165c104-89 136-107 125-144-11-31-13-43 7-80Z"
            fill="url(#path)"
          />
          <path
            d="M306 478c-20 40-18 59 0 84 27 38 100 68 134 138"
            stroke="#F7F5EF"
            strokeOpacity=".35"
          />
          <g stroke="#E1E8E8" strokeOpacity=".7">
            <circle cx="360" cy="282" r="23" />
            <path d="M360 246v-7m0 86v-7m36-36h7m-86 0h7" />
          </g>
          <g fill="#E8EAE5" opacity=".65">
            <circle cx="246" cy="224" r="1.6" />
            <circle cx="327" cy="194" r="1.2" />
            <circle cx="399" cy="238" r="1" />
            <circle cx="219" cy="310" r="1.1" />
          </g>
          <path
            d="M235 360c48-6 105-4 147-8M201 386c50-5 90-5 119-4"
            stroke="#F7F5EF"
            strokeOpacity=".12"
            strokeLinecap="round"
          />
        </g>
        <path
          d="M130 700V310c0-105 76-181 170-181s170 76 170 181v390"
          stroke="#C7D6DF"
          strokeOpacity=".65"
          strokeWidth="2"
        />
        <path d="M0 626h130v74H0zm470 0h130v74H470Z" fill="url(#floor)" />
        <path
          d="M0 626h130m340 0h130M0 648h130m340 0h130M0 682h130m340 0h130M30 700l36-74m39 74 12-74m378 74-12-74m87 74-36-74"
          stroke="#9DB3C5"
          strokeOpacity=".2"
        />
        <path d="M130 624H0m470 0h130" stroke="#D5BD91" strokeOpacity=".4" />
      </g>
    </svg>
  );
}
