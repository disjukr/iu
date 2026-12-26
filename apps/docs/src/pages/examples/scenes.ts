// Original illustrations for the documentation. They render locally, including offline.
function print(title: string, alt: string, sky: string, light: string, ink: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="600" viewBox="0 0 960 600">
    <defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${light}"/></linearGradient>
      <filter id="texture"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" stitchTiles="stitch"/></filter>
    </defs>
    <path fill="url(#sky)" d="M0 0h960v600H0z"/>
    ${ink}
    <path filter="url(#texture)" opacity=".13" d="M0 0h960v600H0z"/>
  </svg>`;
  return { title, alt, src: 'data:image/svg+xml,' + encodeURIComponent(svg), width: 960, height: 600 };
}
const sea = print(
  'Crossing',
  'A white sailboat crosses a blue bay below orange cliffs.',
  '#9bcada',
  '#fff0d0',
  `
  <circle fill="#ffedb7" cx="626" cy="157" r="82"/>
  <path fill="#fff4d9" d="M0 131h215l-139 6h190l-62 5H0zm485 61h230l60-6h185v18H567l74-6z"/>
  <path fill="#6d8e93" d="M268 299l157-34 74 8 154-38 72 15 89-82 146-22v192H268z"/>
  <path fill="#176488" d="M0 302h960v298H0z"/>
  <path fill="#53a2b3" d="M0 302h960v63l-271-16 181-8-531-10 235-6L0 312zM0 458l240-30 51 11 167-13-98 39-360 50z"/>
  <path fill="#ffe2a9" d="M515 307h210l-116 7 70 9-124 4 77-10zm47 32 115 5-83 8 32-4zm-24 23h175l-130 10zm-14 39 102-13 111 8zm39 26 130-3-45 7z"/>
  <path fill="#dc7147" d="M0 50l83 31 45 69 89 31 44 62 81 16 31 50 50 11-48 55H0z"/>
  <path fill="#974641" d="M0 55l88 24 37 82-38 52 85-13 49 28-59 110 129-66-34 98 62-50 75 41-215 31H0z"/>
  <path fill="#f1a35f" d="m124 147 91 30 39 64 90 21 21 45-38-24-62-16-24-26-112-39z"/>
  <path fill="#183e48" d="M0 306l112-41 119 89 222 27-60 16-208-2-185 42zM610 600l105-48 24-59 82-14 51-38 88-18v177z"/>
  <path stroke="#102e40" stroke-width="3" d="M478 301v166"/>
  <path fill="#fff6dc" d="m470 325-83 113h83zm18 33v79h50z"/>
  <path fill="#17314a" d="M376 447h174l-28 23H407z"/>
  <path fill="#e8e1c0" d="m354 470 136 3 147-1-225 7zm-56 16 134-5 54 3z"/>
`,
);
const pass = print(
  'Before dawn',
  'A sliver of moon above a forest of firs and layered mountain peaks.',
  '#243762',
  '#fead98',
  `
  <path fill="#f9e9b1" d="M383 64a61 61 0 1 0 79 88 55 55 0 1 1-79-88"/>
  ${Array.from({ length: 52 }, (_, i) => `<circle cx="${(i * 127) % 960}" cy="${(i * i * 11) % 240}" r="${1 + (i % 3) * 0.4}" fill="#fff6d5"/>`).join('')}
  <path fill="#9b8395" d="M0 242 120 133 282 338 430 291 488 339 664 166 744 223 802 193 960 320v280H0z"/>
  <path fill="#f1c2bd" d="m541 291 121-125 86 61-68-16-4 37-18-40zm-471-96 53-63 74 101-62-46-11 25-1-44z"/>
  <path fill="#665781" d="M0 170 180 238 296 363 546 420 819 264 960 195V600H0z"/>
  <path fill="#403d64" d="m0 257 255 92 102 43 161 60 109-55 285-64 48-14v281H0z"/>
  <path fill="#212b49" d="M0 326Q326 458 543 487T960 371v229H0z"/>
  <g fill="#121f37">
    <path d="M0 420Q545 670 960 404v196H0z"/>
    ${Array.from({ length: 60 }, (_, i) => `<path transform="translate(${i * 17} ${566 - Math.pow((i - 28) / 28, 2) * 139}) scale(${0.42 + ((i * 13) % 31) / 24})" d="M-4 47v-50H-35l22-35H-27l19-33h-11L0-115l19 44H8l19 33H13L35-3H4v50Z"/>`).join('')}
  </g>`,
);
const arcade = print(
  'The courtyard',
  'Sunlight falls through a terracotta arch onto pale stone steps.',
  '#638fac',
  '#ebeed3',
  `
  <path fill="#bb503d" d="M0 0h298v600H0zM786 0h174v600H786z"/>
  <path fill="#eb8758" fill-rule="evenodd" d="M105 0h720v600H105z M282 600V314a191 191 0 0 1 382 0v286z"/>
  <path fill="#733237" d="M282 600V314a191 191 0 0 1 382 0v286h-62V328a164 166 0 0 0-320 0z"/>
  <path fill="#ffe3b2" d="M0 449h497v151H0z"/>
  <circle cx="448" cy="303" r="58" fill="#fff0c5"/>
  <path fill="#265e67" d="m282 378 96-40 81 23 143-34v166H282z"/>
  <path fill="#fad59f" d="M282 410h322v190H282z"/>
  ${Array.from({ length: 7 }, (_, i) => `<path fill="#c45a38" d="M${282 - i * 23} ${419 + i * 29}h${322 + i * 23}v15H${282 - i * 23}z"/>`).join('')}
  <path fill="#7b2c38" opacity=".53" d="M960 0v600H343z"/>
  <path fill="#f4b675" d="M0 0h103v600H0zM823 0h28v600h-28z"/>
  <path fill="#8e3530" d="M0 41h394L105 107v366L0 530z"/>
  <path fill="#f6bd80" d="M0 0h545v38H0z"/>
`,
);
const hills = print(
  'South fields',
  'A winding path leads to a cottage and three tall trees among green fields.',
  '#b7d6cd',
  '#fff2bc',
  `
  <circle cx="318" cy="123" r="63" fill="#ffdd8b"/>
  <path fill="#8fad85" d="M0 198q126-108 416 38T960 156v444H0z"/>
  <path fill="#47796b" d="M0 230Q84 330 421 202T960 284v316H0z"/>
  <path fill="#dac668" d="M0 263Q550 149 960 378v222H0z"/>
  <path fill="#8daa59" d="M0 249q352 7 861 232L0 520z"/>
  <path fill="#fff1b4" d="M290 600Q116 462 426 391t131-110q224 45-75 131t-20 188z"/>
  <path fill="#fff5d5" d="M468 282v-70l50-38 40 33h72v75z"/>
  <path fill="#af5243" d="M455 216l61-47h100l33 51h-99l-36-37z"/>
  <path fill="#193e3b" d="M501 282v-36h19v36zm67-46h13v18h-13zm24 0h13v18h-13z"/>
  <g fill="#1b4840"><ellipse cx="393" cy="203" rx="18" ry="92"/><ellipse cx="435" cy="193" rx="16" ry="75"/><ellipse cx="679" cy="207" rx="19" ry="104"/></g>
  <path fill="#28604e" d="M0 306q146 41 259 294H0zM960 367Q679 373 483 600h477z"/>
  <path fill="#0c403b" d="M0 415l178 185H0zm960 50L659 600h301z"/>
`,
);
const bridge = print(
  'Last train',
  'A red train crosses a high bridge against a pink evening sky.',
  '#a48faf',
  '#ffc29c',
  `
  <circle cx="379" cy="257" r="130" fill="#ffdbad"/>
  <path fill="#936787" d="M0 381h105v-43h38v29h45v-75h43v58h84v-24h73v54h58v-98h33v82h21v-43h37v23h54v-58h101v56h53v-98h42v73h48v-63h21v78h104v268H0z"/>
  <path fill="#583957" d="M0 420l320-21 90-53h91l43 44 139-68 116-4 79-119 82-11v412H0z"/>
  <path stroke="#372f51" stroke-width="4" d="M0 198h960M155 169v122m208-122v122m208-122v122m208-122v122"/>
  <path fill="#302a49" fill-rule="evenodd" d="M0 280h960v320H0z M-20 590V422a126 126 0 0 1 252 0v168z M249 610V422a126 126 0 0 1 252 0v188z M518 610V422a126 126 0 0 1 252 0v188z M787 610V422a126 126 0 0 1 252 0v188z"/>
  ${Array.from(
    { length: 4 },
    (_, i) => `<g transform="translate(${150 + 178 * i},225)">
    <rect width="172" height="50" rx="8" fill="#b43936"/>
    <path stroke="#ffcb89" stroke-width="4" d="M0 35h172"/>
    <path stroke="#ffe7ab" stroke-width="17" stroke-dasharray="19 9" d="M12 19h156"/></g>`,
  ).join('')}
  <path fill="#24233a" d="M0 282l75 72 120 11 37 49 135 46 113 110 221-65 142-95 117-9v199H0z"/>
`,
);
export const scenes = [sea, arcade, pass, hills, bridge];
