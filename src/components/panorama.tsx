// Lámina decorativa: el mapa navegable vive en Rutas.
export function Panorama() {
  return <svg className="panorama" viewBox="0 0 600 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="600" height="340" fill="var(--sky)" />
    <circle cx="388" cy="103" r="68" fill="var(--sun)" />
    <path fill="#fff4d1" opacity=".8" d="M0 58h239l-106-9-32-10-49 9H0Zm314 52h286V84l-95 6-52 13ZM53 91h203l-79-7-24-6-33 7Z"/>
    <path fill="#74968b" d="M0 143 67 99l47 39L238 42l129 132 100-41 92-59 41 38v155H0Z"/>
    <path fill="#fff4d1" d="m141 117 97-75 73 75-59-33 6 21-33-32-16 34-5-16-33 29 7-18Zm349 2 69-45 41 38v15l-38-32-23 21 5-13Z"/>
    <path fill="#416d66" d="m0 82 110 67 55-13 70 50 94-29 38 17 80-34 54 8 99-51v140H0Z"/>
    <path fill="#224f4b" d="M0 134q91 20 187 63l131-12 95 11 187-59v107H0Z"/>
    <path fill="#77aca0" d="M0 208h600v132H0z"/>
    <path fill="#ffe8b4" d="M104 213h338l-128 4 65 6-190-1 94-5Zm242 17h128l-78 4Zm-145 8h130l-48 4Z"/>
    <path fill="#bd733e" d="m0 201 191 31 64 29 204 11 141-61v129H0Z"/>
    <path fill="#f9d9a1" d="M391 340q-146-48-25-67l-29-2q-134 12-33 69Z"/>
    <path fill="#133c37" d="M0 225q132 9 269 115H0Zm600-28q-42 53-117 74l-96 24 85 45h128Z"/>
    {[8,43,69,106,128,157,183,484,513,530,566,594].map((x,i) =>
      <path key={x} fill="#133c37" transform={`translate(${x} ${244 + Math.min(x,600-x)*.32}) scale(${1.6-Math.min(x,600-x)/170+(i%3)*.22})`}
        d="M0-97-11-61-6-64-17-39-9-42-23-13-2-17-2 4H2v-21l21 4-14-29 8 3L6-64l5 3Z"/>)}
    <path stroke="#153e38" strokeWidth="2.4" fill="none" d="M275 27q9-2 14 5 4-10 15-11m-3 23q6-2 11 3 3-8 11-9"/>
  </svg>;
}
