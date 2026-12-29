import Link from "next/link";

// Las cuatro paradas corresponden a los puntos de paso del sendero en el dibujo.
const points = [[222, 726], [543, 575], [334, 436], [495, 260]];

export function Cordillera({ stops, prefetch }: { prefetch?: boolean; stops: { title: string; href: string; suggested: boolean }[] }) {
  return <div className="atlas-map">
    <svg viewBox="0 0 800 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <path id="fir" d="M0 0 -8 23 -4 21 -13 39 -7 36 -17 57 -2 54 -2 62 2 62 2 54 17 57 7 36 13 39 4 21 8 23Z" />
        <pattern id="atlas-grain" width="150" height="150" patternUnits="userSpaceOnUse">
          <rect width="150" height="150" filter="url(#ink)" opacity=".24" />
        </pattern>
        <filter id="ink"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3" stitchTiles="stitch"/></filter>
      </defs>
      <rect width="800" height="900" fill="var(--sky)" />
      <circle cx="223" cy="178" r="101" fill="var(--sun)" />
      <path fill="#fff4d1" opacity=".78" d="M0 126h196l-94-9-48-12-54 1ZM74 201h314l-125-10-64 2-33-9ZM563 100h237V73l-96 8-24 8Z"/>
      <path stroke="#222c52" fill="none" strokeWidth="3" d="M315 116q12-3 19 6 3-9 15-10m-2-21q9-2 15 5 6-9 14-9m10 47q8-2 13 4 5-8 13-8"/>
      <path fill="#dc936e" d="M0 260l78-54 126 102 91-58 96 35 209-100 65 32 135-61v460H0Z"/>
      <path fill="#935875" d="M0 371l94-92 56 11 49-39 53 50 21-9 70-58 40 5 91-106 56 76 17-5 34 46 29-12 91 101 99-62v308H0Z"/>
      <path fill="#f8efd7" d="M266 299l77-65 40 5 91-106 56 76 17-5 34 46 29-12 91 101-85-66-25 27-54-64-9 18-38-50-16 20-13-37-41 95 4-37-74 76 13-39-19-15ZM169 275l30-24 53 50-49-26-5 13Z"/>
      <path fill="#50426c" d="M474 133l-91 106-40-5-70 58-73 82 131-66-28 35 76-47-21 53 70-83-18 13 36-72-24 20ZM605 310l58 40 137-73v260l-227-63Z"/>
      <path fill="#a47483" d="M0 418Q180 320 366 375T800 302V701H0Z"/>
      <path fill="#edac69" d="M0 358q85-8 227 42t405 25L800 579v150H0Z"/>
      <path fill="#67507b" d="M800 333Q679 452 453 480T0 561V713h800Z"/>
      <path fill="#8c80ae" d="M0 511q140-32 324 20l-97 28 184 33L0 706Z"/>
      <path fill="none" stroke="#f0eac6" strokeWidth="2" d="M0 557h125m25 0h52M78 583h178m-100 18h133M0 630h93"/>
      <path fill="#ba6554" d="M800 408Q685 480 623 496T404 595Q317 646 0 693v207h800Z"/>
      <path fill="#ffbf78" d="M800 581Q553 600 384 643T0 767v133h800Z"/>
      <path fill="#744967" d="M800 592Q572 689 507 678T245 801L0 900h800Z"/>
      <path fill="#363557" d="M0 628Q99 722 227 797T538 900H0ZM800 658Q676 739 563 790T397 900h403Z"/>
      {[[20,370,8,9],[617,386,13,-4],[19,624,9,10],[675,530,9,-7],[467,814,24,-5],[0,735,15,8]].map(([x,y,n,slope], j) =>
        <g key={j} fill={j < 2 ? "#45395d" : "#242745"}>
          {Array.from({length:n}, (_,i) => <use key={i} href="#fir" transform={`translate(${x+i*16} ${y+i*slope-(i*73%43)}) scale(${.48+(i*37%9)/11})`}/>)}
        </g>)}
      <g transform="translate(426 534)">
        <path fill="#ffe8b8" d="M0 0l23-27L46 0v28H0Z"/><path fill="#343054" d="M46 0h40v28H46ZM15 8h12v20H15Z"/>
        <path fill="#bd4429" d="M-6 1l28-34h44L93 1H42L22-24 4 1Z"/>
      </g>
      <path fill="none" stroke="#fff3c9" strokeWidth="7" strokeLinecap="round" strokeDasharray="3 13"
        d="M380 900Q414 798 222 726C148 678 585 675 543 575S182 502 334 436 458 409 495 260"/>
      <g fill="#1c213e">{[[-2,516,4],[63,614,3],[137,765,2.5],[740,572,4],[798,485,5],[633,692,3],[555,796,2.6]].map(([x,y,s]) =>
        <use key={x} href="#fir" transform={`translate(${x} ${y}) scale(${s})`}/>)}</g>
      <rect width="800" height="900" fill="url(#atlas-grain)" />
    </svg>
    <div className="atlas-stops">
      {stops.slice(0, points.length).map((stop, i) =>
        <Link key={stop.href} prefetch={prefetch} href={stop.href} tabIndex={-1} aria-label={stop.title} data-suggested={stop.suggested || undefined}
          style={{ left: `${points[i][0]/8}%`, top: `${points[i][1]/9}%` }}>
          {i+1}<span>{stop.title}</span>
        </Link>)}
    </div>
  </div>;
}
