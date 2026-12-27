import { useId } from "react";

// Dos horizontes de fondo. Los detalles más contrastados quedan en los márgenes.
export function Foothills({ coast }: { coast: boolean }) {
  if (coast) return <svg aria-hidden="true" viewBox="0 0 1600 360" preserveAspectRatio="none" width="100%" height="100%" fill="currentColor">
    <path opacity=".065" d="M0 82 115 117 231 197 337 159 478 211 548 218 662 259 939 289 1103 211 1264 191 1412 83 1478 109 1600 66V360H0Z" />
    <path opacity=".08" d="M0 152Q61 152 180 239L521 263Q802 232 1043 267L1356 234 1510 133 1600 158V360H0Z" />
    <g opacity=".22">
      <path d="M0 238 116 268 206 316 331 360H0ZM1350 360 1422 308 1500 288 1600 207V360Z" />
      <path d="m59 266 15-140h30l14 152Zm10-144v-7h40v7Zm0-37 20-19 19 19Zm7 3h5v24h-5Zm22 0h5v24h-5Z" />
      <path opacity=".4" d="m112 94 322-64v107Z" />
    </g>
    <path fill="none" stroke="currentColor" strokeWidth="3" opacity=".15" d="M261 289h144m37 0h44m604 29h106m-828 13h241m670-67h63m-148 65h93" />
  </svg>;
  return <svg aria-hidden="true" viewBox="0 0 1600 360" preserveAspectRatio="none" width="100%" height="100%" fill="currentColor">
    <path opacity=".045" d="M0 36 168 130 239 105 435 204 591 180 739 240 815 217 968 237 1190 145 1242 170 1450 58 1600 124V360H0Z" />
    <path opacity=".065" d="M0 134Q130 127 325 232T800 290Q1140 238 1280 214T1600 90V360H0Z" />
    <path opacity=".08" d="M0 178Q238 266 396 280T825 333Q1108 271 1330 288L1600 182V360H0Z" />
    {[0, 1600].map(x => <g key={x} transform={`translate(${x} 0) scale(${x ? -1 : 1} 1)`} opacity=".21">
      <path d="M0 234Q137 253 256 318L475 360H0Z" />
      {[[25, 76, 1.3], [77, 140, 1], [135, 212, .7], [172, 176, 1], [202, 236, .65], [272, 277, .48]].map(([left, top, scale]) =>
        <path key={left} transform={`translate(${left} ${top}) scale(${scale})`} d="M0 0-20 46-9 42-34 86-20 81-45 130-3 121-3 158H3V121L46 130 19 81 33 86 10 42 20 46Z" />)}
    </g>)}
  </svg>;
}

// Viñetas del cuaderno: el globo del recorrido, una travesía y una constelación.
export function Skyline({ scene }: { scene: "progreso" | "historial" | "favoritos" }) {
  const sea = scene === "historial";
  return <svg aria-hidden="true" viewBox="0 0 420 142" width="210" height="71" fill="var(--syntax-number)">
    <circle cx="328" cy="101" r="38" fill="#ffae65" opacity=".72" />
    <g fill="var(--primary)" opacity=".28">
      <path d="M66 85h90q-3-8-19-7-7-21-27-10-10-2-16 10-22-1-28 7ZM274 39h77q-3-8-17-6-8-22-29-5-13-1-16 6-10-1-15 5Z" />
    </g>
    <path opacity=".27" d="m34 142 89-41 21 8 47-24 67 30 40-20 27 10 24-13 71 41v9Z" />
    <path opacity=".48" d="m94 142 68-24 66 9 84-18 19 5 48-16 41 25v19Z" />
    <path fill="var(--primary)" opacity=".76" d="M0 142q85-27 159-9t178-8q40-14 83-11v28Z" />
    {sea ? <>
      <path fill="var(--background)" d="M74 142h346v-19l-275 1Z" />
      <path fill="var(--ink)" d="M166 113h114l-21 12h-75ZM221 31h3v80h-3Z" />
      <path fill="#e96b3c" d="M215 37q-10 38-56 69h56Zm11-5 28 7-28 6Z" />
      <path fill="#ffbc68" d="m229 50 45 56h-45Z" />
      <path stroke="currentColor" opacity=".6" strokeWidth="2" d="M124 137h61m18-5h34m67 4h80m-60-7h26" />
    </> : scene === "progreso" ? <g transform="translate(207 5)">
      <path fill="#d9552d" d="M-10 77C-80 8-7-19 26 14Q52 41 10 77Z" />
      <path fill="#ffb762" d="M-6 77C-45 34-18 1 0 3 22 4 39 43 6 77Z" />
      <path fill="#ffe4b0" d="M-2 77Q-14 28 0 3 12 28 2 77Z" />
      <path stroke="var(--ink)" fill="var(--ink)" d="m-10 78 4 9h12l4-9ZM-6 91H6l-2 8h-8Z" />
    </g> : <>
      <path d="m82 47 98-16 29 36 61-9 38 26" fill="none" stroke="var(--primary)" strokeWidth="2" strokeDasharray="4 5" />
      {[[82, 47, .65], [180, 31, 1.3], [209, 67, .55], [270, 58, .9], [308, 84, .5]].map(([x, y, scale]) =>
        <path key={x} transform={`translate(${x} ${y}) scale(${scale})`} fill="var(--primary)" d="M0-20 6-6 21-5 10 5 13 20 0 12-13 20-10 5-21-5-6-6Z" />)}
    </>}
    <path d="M354 66q6-1 9 6 1-8 10-9m-47-10q7-1 10 5 3-8 10-7" fill="none" stroke="var(--ink)" strokeLinecap="round" strokeWidth="2.5" />
  </svg>;
}

// Dos láminas del mismo litoral: el camino de día y las islas de noche.
export function Landscape({ night = false }: { night?: boolean }) {
  const id = useId();
  return <svg aria-hidden="true" viewBox="0 0 600 220" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">
    <defs>
      <linearGradient id={id} x2="0" y2="1">
        <stop stopColor={night ? "#24274f" : "#ffda96"} />
        <stop offset="1" stopColor={night ? "#9b81a8" : "#ffeed1"} />
      </linearGradient>
      <pattern id={`${id}grain`} width="5" height="6" patternUnits="userSpaceOnUse">
        <circle cx="1" cy="1" r=".75" fill="#311e47" opacity=".16" />
      </pattern>
    </defs>
    <path fill={`url(#${id})`} d="M0 0h600v220H0z" />
    {night ? <>
      <path d="M173 23a38 38 0 1 0 32 58 42 42 0 0 1-32-58" fill="#ffe4ac" />
      <path d="M15 136L106 108 187 145 249 126 339 146 438 124 490 137 560 112 600 117V220H0V131" fill="#47436f" />
      <path d="M0 136h600v84H0z" fill="#726b9f" />
      <path d="M0 149q92-16 166 4t161 0 169-4 104-4v75H0" fill="#494e83" />
      <path d="M0 175q90-26 181 0t178 0 165 5 76-5v45H0" fill="#303968" />
      <path d="M391 69 72 80 88 123 391 75z" fill="#ffdda2" opacity=".33" />
      <path d="M377 134l7-53h16l7 53z" fill="#ffdcaf" />
      <path d="M383 93h19l2 10h-23zm-4 22h26l2 10h-29z" fill="#de6747" />
      <path d="M379 83h26v-6h-26zm0-16 13-12 13 12z" fill="#20294d" />
      <path d="M385 67h14v10h-14z" fill="#ffeab5" />
      <path d="M340 146l26-21 39 2 28-10 48 29zM0 164l55-47 39 15 29 38z" fill="#20294d" />
      <path d="M193 145h-57l57-6m-30 15h46l-17 4m-68 13h55l-41 3m37 20h72l-51 4" fill="#ffcf9b" opacity=".85" />
      <path d="M273 167v-53l-38 53z" fill="#ffe3bd" /><path d="M278 166v-38l25 38z" fill="#f58057" />
      <path d="M230 170h79l-18 12h-47zM600 145l-67 4-66 30-67-1-67 42h267z" fill="#1b2347" />
      {[[58, 62], [243, 35], [308, 71], [474, 48], [538, 74]].map(([x, y]) => <path key={x} transform={`translate(${x} ${y})`} fill="#ffedc4" d="M0-7 1-1 6 0 1 1 0 7-1 1-6 0-1-1Z" />)}
      <path stroke="#ffedc4" strokeLinecap="round" d="M327 21l-44 21m-49 42h1m-119-55h1m319 65h1m6-68h1m-108 89h1m-70-55h1m-53-41h1" />
    </> : <>
      <circle cx="392" cy="84" r="55" fill="#f58051" />
      <path fill="#fff1cd" d="M0 61h73q17-32 47-9 23-39 53 2h36l22 9H0zm331 18h96q14-19 33-11 27-29 48 3h65l27 8z" />
      <path fill="#d88a6a" d="M0 136 50 93 99 115 200 79 279 110 316 105 355 121 426 87 488 115 574 81 600 94V220H0z" />
      <path fill="#9a5661" d="M0 95 106 132 159 100 202 126 313 61 419 130 504 92 600 111V220H0z" />
      <path fill="#ffdeae" d="M250 98 313 61 357 90 309 77 293 92 295 81z" />
      <path fill="#655176" d="M0 111 71 94 190 149 313 105 407 147 600 106V220H0z" />
      <path fill="#e99357" d="M0 144q109-18 203 6t154-12q55-29 147-14l96 54v42H0z" />
      <path fill="#ffe7b3" d="M450 125c-135 18 29 22-100 39s-43 22 4 56h-90c-49-52-58-48 68-62s-16-22 118-33" />
      <path d="M447 126V85m-4 42h8" fill="none" stroke="#302949" strokeWidth="3" />
      <path fill="#b53923" d="M449 85q14-4 34 3l-13 6 13 9-34-2z" />
      <path fill="#363557" d="M0 120q118 7 221 100H0zm600 11q-84-8-196 89h196z" />
      <path fill="#242745" d="M0 165q111-11 180 55H0zm600-4q-59 1-132 59h132z" />
      {[[56, 91, 1], [90, 59, 1.5], [122, 100, 1.1], [160, 135, .8], [533, 98, 1], [561, 73, 1.3], [483, 130, .72]].map(([x, y, k]) => <path key={x} transform={`translate(${x} ${y}) scale(${k})`} fill="#242745" d="M0 0l-13 30 6-2-13 24 9-3-15 26 24-5v21h5V70l22 5-14-26 9 3L7 28l6 2z" />)}
      <path stroke="#46334e" strokeWidth="2.5" fill="none" strokeLinecap="round" d="M215 43q9-1 13 6 2-8 11-9m9-11q6-1 9 3 3-6 9-6m9 21q5 0 8 4 2-5 8-6" />
    </>}
    <path d="M0 0h600v220H0z" fill={`url(#${id}grain)`} />
  </svg>;
}
