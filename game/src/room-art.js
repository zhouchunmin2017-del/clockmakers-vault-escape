// The Clockmaker's Vault — the room itself, drawn as one inline SVG.
// A moonlit workshop in deep blue and brass: window, harbour painting,
// grandfather clock, bookshelf, desk, keypad safe and a three-bolt door.
// State classes on the root (is-drawer-open, is-safe-open, ...) move the
// furniture; style.css owns those transforms.

function starsInPainting() {
  // Exactly seven stars — the first digit of the safe code, in plain sight.
  const pts = [[338, 138], [382, 122], [428, 146], [472, 124], [516, 142], [404, 168], [492, 172]];
  return pts.map(([x, y], i) =>
    `<path class="paint-star" style="animation-delay:${i * 0.35}s" transform="translate(${x} ${y})"
      d="M0 -9 L2.4 -2.8 L9 -2.8 L3.8 1.6 L5.6 8 L0 4.2 L-5.6 8 L-3.8 1.6 L-9 -2.8 L-2.4 -2.8 Z"/>`
  ).join('');
}

function booksOnShelf() {
  const colors = ['#7a2e35', '#274b63', '#8a6d2f', '#3c5a3a', '#5b3a6e', '#93502c', '#2e5f5d', '#6e2f4f'];
  let out = '';
  const rows = [132, 212, 292];
  rows.forEach((y, r) => {
    let x = 786;
    for (let i = 0; i < 9; i++) {
      const w = 13 + ((i * 7 + r * 5) % 9);
      const h = 52 + ((i * 11 + r * 7) % 16);
      if (!(r === 1 && i === 6)) {
        out += `<rect x="${x}" y="${y + 68 - h}" width="${w}" height="${h}" rx="2"
          fill="${colors[(i + r * 3) % colors.length]}" stroke="#0a1220" stroke-width="1"/>
          <rect x="${x + 2}" y="${y + 74 - h}" width="${w - 4}" height="3" fill="#d4a94e" opacity="0.75"/>`;
      }
      x += w + 3;
    }
  });
  return out;
}

function sealRivets() {
  // Nine rivets around the brass seal — the last digit of the safe code.
  let out = '';
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 - Math.PI / 2;
    const x = 862 + Math.cos(a) * 27;
    const y = 414 + Math.sin(a) * 27;
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="#f3d488" stroke="#7a5518" stroke-width="1"/>`;
  }
  return out;
}

function gear(cx, cy, r, teeth, fill) {
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    d += `<rect x="${(x - r * 0.16).toFixed(1)}" y="${(y - r * 0.16).toFixed(1)}"
      width="${(r * 0.32).toFixed(1)}" height="${(r * 0.32).toFixed(1)}" rx="2"
      fill="${fill}" transform="rotate(${(a * 180 / Math.PI).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  }
  return d + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.42}" fill="#16263f"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.18}" fill="#d4a94e"/>`;
}

function roomSvg() {
  return `
<svg id="room" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" role="img"
  aria-label="A moonlit clockmaker workshop with a painting, grandfather clock, desk, safe and a bolted door">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1b2c47"/><stop offset="0.55" stop-color="#142238"/>
      <stop offset="1" stop-color="#0d1828"/>
    </linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4a3220"/><stop offset="0.4" stop-color="#3a2718"/>
      <stop offset="1" stop-color="#241608"/>
    </linearGradient>
    <linearGradient id="wood" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#5a3a22"/><stop offset="0.5" stop-color="#6f482a"/>
      <stop offset="1" stop-color="#4a2d18"/>
    </linearGradient>
    <linearGradient id="woodDark" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#3d2716"/><stop offset="0.5" stop-color="#50331c"/>
      <stop offset="1" stop-color="#331f10"/>
    </linearGradient>
    <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f3d488"/><stop offset="0.5" stop-color="#d4a94e"/>
      <stop offset="1" stop-color="#9a7124"/>
    </linearGradient>
    <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#5d7186"/><stop offset="0.5" stop-color="#3c4c5e"/>
      <stop offset="1" stop-color="#26333f"/>
    </linearGradient>
    <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0a1830"/><stop offset="0.7" stop-color="#16305a"/>
      <stop offset="1" stop-color="#1e4470"/>
    </linearGradient>
    <linearGradient id="paintSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#10264a"/><stop offset="0.62" stop-color="#1d4066"/>
      <stop offset="1" stop-color="#2b5a72"/>
    </linearGradient>
    <radialGradient id="lampGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#ffd98a" stop-opacity="0.85"/>
      <stop offset="0.45" stop-color="#ffb84e" stop-opacity="0.28"/>
      <stop offset="1" stop-color="#ffb84e" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="moonGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#dcecff" stop-opacity="0.9"/>
      <stop offset="1" stop-color="#dcecff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="doorLight" cx="0.5" cy="0.42" r="0.75">
      <stop offset="0" stop-color="#fff3cf"/><stop offset="0.55" stop-color="#ffd98a"/>
      <stop offset="1" stop-color="#c47f2a"/>
    </radialGradient>
    <pattern id="wallpaper" width="46" height="46" patternUnits="userSpaceOnUse">
      <path d="M23 6 L40 23 L23 40 L6 23 Z" fill="none" stroke="#ffffff" stroke-opacity="0.05"/>
      <circle cx="23" cy="23" r="2" fill="#d4a94e" fill-opacity="0.10"/>
    </pattern>
    <pattern id="rugPattern" width="34" height="22" patternUnits="userSpaceOnUse">
      <path d="M17 3 L31 11 L17 19 L3 11 Z" fill="none" stroke="#d4a94e" stroke-opacity="0.4"/>
      <circle cx="17" cy="11" r="2.2" fill="#d4a94e" fill-opacity="0.5"/>
    </pattern>
  </defs>

  <rect x="0" y="0" width="1280" height="800" fill="url(#wall)"/>
  <rect x="0" y="0" width="1280" height="560" fill="url(#wallpaper)"/>
  <rect x="0" y="0" width="1280" height="86" fill="#0a1424"/>
  <rect x="0" y="82" width="1280" height="6" fill="#d4a94e" opacity="0.35"/>
  <rect x="0" y="512" width="1280" height="48" fill="#101d30"/>
  <rect x="0" y="512" width="1280" height="4" fill="#d4a94e" opacity="0.28"/>
  <polygon points="0,560 1280,560 1280,800 0,800" fill="url(#floor)"/>
  <g stroke="#180d04" stroke-width="2" opacity="0.55">
    <path d="M120 560 L-60 800"/><path d="M330 560 L230 800"/><path d="M540 560 L520 800"/>
    <path d="M750 560 L810 800"/><path d="M960 560 L1100 800"/><path d="M1160 560 L1370 800"/>
    <path d="M0 596 L1280 596"/><path d="M0 642 L1280 642"/><path d="M0 700 L1280 700"/>
  </g>
  <ellipse cx="640" cy="668" rx="560" ry="46" fill="#000000" opacity="0.28"/>

  <!-- moon shaft from the window -->
  <polygon points="92,400 238,400 520,672 250,672" fill="#bcd8ff" opacity="0.10"/>
  <polygon points="120,400 205,400 430,672 300,672" fill="#dcecff" opacity="0.08"/>

  <!-- window -->
  <g id="windowArt">
    <rect x="48" y="98" width="214" height="306" rx="8" fill="#2a1a0e"/>
    <rect x="60" y="110" width="190" height="282" fill="url(#nightSky)"/>
    <circle cx="205" cy="168" r="52" fill="url(#moonGlow)"/>
    <circle cx="205" cy="168" r="27" fill="#f4ecd2"/>
    <circle cx="196" cy="160" r="6" fill="#ddd2ae"/><circle cx="214" cy="180" r="4.5" fill="#ddd2ae"/>
    <g fill="#eaf2ff">
      <circle cx="92" cy="140" r="2"/><circle cx="130" cy="196" r="1.7"/><circle cx="86" cy="250" r="1.6"/>
      <circle cx="150" cy="132" r="1.5"/><circle cx="232" cy="250" r="1.8"/><circle cx="118" cy="310" r="1.5"/>
      <circle cx="226" cy="318" r="1.6"/><circle cx="172" cy="282" r="1.4"/>
    </g>
    <path d="M60 352 Q120 318 168 344 T250 338 L250 392 L60 392 Z" fill="#0a1a2e"/>
    <g stroke="#2a1a0e" stroke-width="9"><path d="M155 110 L155 392"/><path d="M60 251 L250 251"/></g>
    <path d="M48 98 L96 98 Q82 250 96 404 L48 404 Z" fill="#5e2430"/>
    <path d="M262 98 L214 98 Q228 250 214 404 L262 404 Z" fill="#5e2430"/>
    <path d="M48 98 L262 98 L262 122 Q155 100 48 122 Z" fill="#6e2a38"/>
    <rect x="40" y="400" width="230" height="14" rx="4" fill="url(#wood)"/>
    <g><rect x="196" y="376" width="30" height="26" rx="3" fill="#8a4a2c"/>
      <path d="M211 376 Q196 352 182 358 Q200 344 211 362 Q222 342 240 356 Q224 352 211 376" fill="#3c6e46"/></g>
  </g>

  <!-- harbour painting: seven stars in plain sight -->
  <g id="paintingArt">
    <rect x="298" y="94" width="274" height="194" rx="6" fill="url(#brass)"/>
    <rect x="308" y="104" width="254" height="174" fill="#2a1a0e"/>
    <rect x="316" y="112" width="238" height="158" fill="url(#paintSky)"/>
    ${starsInPainting()}
    <path d="M540 128 a17 17 0 1 0 10 30 a13.5 13.5 0 1 1 -10 -30" fill="#f4ecd2"/>
    <path d="M316 226 Q370 208 424 222 T554 218 L554 270 L316 270 Z" fill="#123a52"/>
    <g stroke="#9fd4e8" stroke-width="2.4" fill="none" opacity="0.8" stroke-linecap="round">
      <path d="M336 240 q12 -7 24 0"/><path d="M404 252 q12 -7 24 0"/>
      <path d="M472 240 q12 -7 24 0"/><path d="M368 226 q10 -6 20 0"/>
    </g>
    <g><path d="M348 226 L352 196 L364 196 L368 226 Z" fill="#e8e0cc"/>
      <path d="M350 210 L366 210 L365 200 L351 200 Z" fill="#a63a3a"/>
      <circle cx="358" cy="192" r="5" fill="#ffd98a"/>
      <polygon points="363,192 414,204 363,214" fill="#ffd98a" opacity="0.30"/></g>
    <g fill="#0c1c30"><path d="M452 238 l52 0 l-9 13 l-34 0 Z"/>
      <rect x="474" y="206" width="4" height="32"/><path d="M478 208 L500 234 L478 234 Z" fill="#d8cfb4"/>
      <path d="M474 212 L456 234 L474 234 Z" fill="#b8ac8c"/></g>
    <rect x="386" y="288" width="98" height="15" rx="3" fill="url(#brass)"/>
    <text x="435" y="299.5" text-anchor="middle" font-family="Georgia, serif" font-size="10.5"
      letter-spacing="1.2" fill="#3a2a08">SEVEN STARS</text>
  </g>

  <!-- gear cluster on the wall -->
  <g class="slow-spin" style="transform-origin:588px 330px">${gear(588, 330, 24, 10, '#8a6d2f')}</g>
  <g class="slow-spin-rev" style="transform-origin:556px 376px">${gear(556, 376, 16, 8, '#6e5626')}</g>
`;
}

function roomSvgPartTwo() {
  return `
  <!-- grandfather clock: stopped at eleven, tea-time still to come -->
  <g id="clockArt">
    <ellipse cx="670" cy="600" rx="86" ry="14" fill="#000" opacity="0.4"/>
    <rect x="602" y="88" width="136" height="508" rx="14" fill="url(#woodDark)" stroke="#1d1107" stroke-width="3"/>
    <rect x="614" y="100" width="112" height="484" rx="10" fill="none" stroke="#d4a94e" stroke-opacity="0.35" stroke-width="2"/>
    <path d="M602 118 Q670 66 738 118 L738 132 L602 132 Z" fill="url(#wood)"/>
    <circle cx="670" cy="88" r="10" fill="url(#brass)"/>
    <circle cx="670" cy="178" r="54" fill="url(#brass)"/>
    <circle cx="670" cy="178" r="47" fill="#f2e7cb"/>
    <circle cx="670" cy="178" r="47" fill="none" stroke="#8a6d2f" stroke-width="2"/>
    <g font-family="Georgia, serif" font-size="15" fill="#3a2a12" text-anchor="middle" font-weight="bold">
      <text x="670" y="145">XII</text><text x="706" y="184">III</text>
      <text x="670" y="222">VI</text><text x="634" y="184">IX</text>
    </g>
    <g stroke="#8a6d2f" stroke-width="2">
      <path d="M688 140 l3 -6"/><path d="M706 160 l6 -3"/><path d="M706 196 l6 3"/><path d="M688 216 l3 6"/>
      <path d="M652 216 l-3 6"/><path d="M634 196 l-6 3"/><path d="M634 160 l-6 -3"/><path d="M652 140 l-3 -6"/>
    </g>
    <line id="hourHand" x1="670" y1="178" x2="670" y2="150" stroke="#2a1c08" stroke-width="6" stroke-linecap="round"/>
    <line id="minuteHand" x1="670" y1="178" x2="670" y2="140" stroke="#2a1c08" stroke-width="4" stroke-linecap="round"/>
    <circle cx="670" cy="178" r="5.5" fill="url(#brass)" stroke="#7a5518"/>
    <rect x="628" y="246" width="84" height="196" rx="8" fill="#0e1a2a" stroke="#d4a94e" stroke-opacity="0.4"/>
    <g class="pendulum" style="transform-origin:670px 258px">
      <line x1="670" y1="258" x2="670" y2="398" stroke="#c9a44e" stroke-width="4"/>
      <circle cx="670" cy="412" r="19" fill="url(#brass)" stroke="#7a5518" stroke-width="2"/>
      <circle cx="670" cy="412" r="9" fill="none" stroke="#7a5518" stroke-width="2"/>
    </g>
    <rect x="640" y="282" width="11" height="86" rx="5" fill="url(#steel)"/>
    <rect x="689" y="282" width="11" height="86" rx="5" fill="url(#steel)"/>
    <path d="M628 246 L712 246 L712 442 L628 442 Z" fill="#cfe4ff" opacity="0.07"/>
    <circle id="crankSocket" cx="670" cy="466" r="11" fill="#1d1107" stroke="url(#brass)" stroke-width="3"/>
    <g id="crankFitted" class="hidden-until">
      <path d="M670 466 L700 466 L700 492" fill="none" stroke="url(#brass)" stroke-width="8" stroke-linecap="round"/>
      <rect x="688" y="486" width="24" height="13" rx="6" fill="url(#wood)"/>
    </g>
    <rect x="624" y="492" width="92" height="76" rx="6" fill="#170d05"/>
    <g id="ironKeyInClock" class="hidden-until">
      <circle cx="648" cy="530" r="11" fill="none" stroke="#c8d4e2" stroke-width="6"/>
      <path d="M657 530 L700 530 M688 530 L688 544 M700 530 L700 548" stroke="#c8d4e2" stroke-width="6" stroke-linecap="round"/>
    </g>
    <g id="compartmentDoor">
      <rect x="624" y="492" width="92" height="76" rx="6" fill="url(#wood)" stroke="#1d1107" stroke-width="2"/>
      <rect x="634" y="502" width="72" height="56" rx="4" fill="none" stroke="#d4a94e" stroke-opacity="0.45" stroke-width="2"/>
      <circle cx="670" cy="530" r="7" fill="url(#brass)"/>
      <text x="670" y="518" text-anchor="middle" font-family="Georgia, serif" font-size="10"
        letter-spacing="2" fill="#e8cf92">SECRET</text>
    </g>
    <rect x="594" y="588" width="152" height="16" rx="5" fill="url(#woodDark)"/>
  </g>

  <!-- bookshelf -->
  <g id="shelfArt">
    <rect x="766" y="94" width="198" height="292" rx="8" fill="url(#woodDark)" stroke="#1d1107" stroke-width="3"/>
    <rect x="778" y="106" width="174" height="268" fill="#241608"/>
    ${booksOnShelf()}
    <g fill="url(#wood)"><rect x="778" y="200" width="174" height="9"/><rect x="778" y="280" width="174" height="9"/>
      <rect x="778" y="360" width="174" height="9"/></g>
    <g><circle cx="920" cy="172" r="17" fill="url(#brass)"/><circle cx="920" cy="172" r="12" fill="#f2e7cb"/>
      <path d="M920 172 L920 162 M920 172 L928 176" stroke="#2a1c08" stroke-width="2.6" stroke-linecap="round"/></g>
    <g><path d="M806 352 q14 -20 30 0 l-4 8 l-22 0 Z" fill="#7a2e35"/>
      <circle cx="821" cy="334" r="6" fill="url(#brass)"/></g>
  </g>

  <!-- brass seal: nine rivets -->
  <g id="sealArt">
    <circle cx="862" cy="414" r="40" fill="url(#brass)" stroke="#7a5518" stroke-width="2"/>
    <circle cx="862" cy="414" r="33" fill="#8a6d2f"/>
    ${sealRivets()}
    <text x="862" y="424" text-anchor="middle" font-family="Georgia, serif" font-size="21"
      font-weight="bold" fill="#f7e3ac">IX</text>
  </g>

  <!-- keypad safe -->
  <g id="safeArt">
    <ellipse cx="862" cy="642" rx="104" ry="13" fill="#000" opacity="0.4"/>
    <rect x="772" y="452" width="180" height="186" rx="12" fill="url(#steel)" stroke="#141e28" stroke-width="3"/>
    <rect x="786" y="466" width="152" height="158" rx="9" fill="#101a24"/>
    <rect x="798" y="478" width="128" height="134" rx="7" fill="#1a2a3c"/>
    <rect x="798" y="540" width="128" height="6" fill="#33496a"/>
    <g id="pageInSafe" class="hidden-until">
      <rect x="806" y="492" width="112" height="34" rx="3" fill="#e8dcbc" transform="rotate(-3 862 509)"/>
      <text x="862" y="507" text-anchor="middle" font-family="Georgia, serif" font-size="13.5"
        font-style="italic" fill="#4a3418">tea-time — 3:25</text>
      <text x="862" y="521" text-anchor="middle" font-family="Georgia, serif" font-size="10.5"
        font-style="italic" fill="#6e5626">when the vault sighs</text>
    </g>
    <g id="crankInSafe" class="hidden-until">
      <path d="M838 600 L838 566 L884 566 L884 592" fill="none" stroke="url(#brass)" stroke-width="10" stroke-linecap="round"/>
      <rect x="868" y="584" width="34" height="16" rx="8" fill="url(#wood)"/>
      <circle cx="838" cy="600" r="13" fill="url(#brass)"/>
    </g>
    <g id="safeDoor">
      <rect x="786" y="466" width="152" height="158" rx="9" fill="url(#steel)" stroke="#141e28" stroke-width="2"/>
      <rect x="798" y="478" width="128" height="134" rx="7" fill="none" stroke="#d4a94e" stroke-opacity="0.35" stroke-width="2"/>
      <circle cx="838" cy="522" r="27" fill="#22303f" stroke="url(#brass)" stroke-width="3"/>
      <g stroke="#d4a94e" stroke-width="3" stroke-linecap="round">
        <path d="M838 502 L838 512"/><path d="M858 522 L848 522"/><path d="M838 542 L838 532"/><path d="M818 522 L828 522"/>
      </g>
      <circle cx="838" cy="522" r="7" fill="url(#brass)"/>
      <g id="safeKeypadMini">
        <rect x="884" y="486" width="42" height="74" rx="6" fill="#141e28" stroke="#d4a94e" stroke-opacity="0.6"/>
        <g fill="#f3d488">
          <circle cx="895" cy="502" r="3.4"/><circle cx="905" cy="502" r="3.4"/><circle cx="915" cy="502" r="3.4"/>
          <circle cx="895" cy="516" r="3.4"/><circle cx="905" cy="516" r="3.4"/><circle cx="915" cy="516" r="3.4"/>
          <circle cx="895" cy="530" r="3.4"/><circle cx="905" cy="530" r="3.4"/><circle cx="915" cy="530" r="3.4"/>
          <circle cx="905" cy="544" r="3.4"/>
        </g>
      </g>
      <rect x="812" y="564" width="100" height="16" rx="4" fill="#141e28"/>
      <text x="862" y="576" text-anchor="middle" font-family="Georgia, serif" font-size="11"
        letter-spacing="3" fill="#d4a94e">VAULT No. 9</text>
      <circle id="safeLamp" cx="810" cy="486" r="5" fill="#c0392b"/>
    </g>
  </g>

  <!-- desk with the locked drawer -->
  <g id="deskArt">
    <ellipse cx="445" cy="622" rx="190" ry="15" fill="#000" opacity="0.4"/>
    <rect x="278" y="438" width="334" height="20" rx="6" fill="url(#wood)" stroke="#1d1107" stroke-width="2"/>
    <rect x="292" y="458" width="306" height="118" fill="url(#woodDark)"/>
    <rect x="306" y="472" width="104" height="90" rx="5" fill="none" stroke="#d4a94e" stroke-opacity="0.3" stroke-width="2"/>
    <rect x="306" y="576" width="18" height="40" fill="url(#woodDark)"/>
    <rect x="566" y="576" width="18" height="40" fill="url(#woodDark)"/>
    <rect x="428" y="468" width="156" height="62" rx="6" fill="#0a0502"/>
    <rect x="434" y="474" width="144" height="50" rx="4" fill="none" stroke="#d4a94e" stroke-opacity="0.35" stroke-width="2"/>
    <g id="noteInDrawer" class="hidden-until">
      <rect x="458" y="478" width="96" height="42" rx="3" fill="#e8dcbc" transform="rotate(-2 506 499)"/>
      <g stroke="#8a6d2f" stroke-width="2" opacity="0.75">
        <path d="M468 490 L544 486"/><path d="M468 500 L536 497"/><path d="M468 510 L522 507"/>
      </g>
      <circle cx="536" cy="512" r="6" fill="#a63a3a"/>
    </g>
    <g id="drawerFront">
      <rect x="428" y="468" width="156" height="62" rx="6" fill="url(#wood)" stroke="#1d1107" stroke-width="2"/>
      <rect x="440" y="478" width="132" height="42" rx="4" fill="none" stroke="#d4a94e" stroke-opacity="0.45" stroke-width="2"/>
      <circle cx="506" cy="492" r="8" fill="url(#brass)" stroke="#7a5518" stroke-width="2"/>
      <circle cx="506" cy="490" r="3" fill="#2a1c08"/>
      <path d="M503 492 L509 492 L507.5 501 L504.5 501 Z" fill="#2a1c08"/>
      <path d="M478 514 Q506 526 534 514" fill="none" stroke="url(#brass)" stroke-width="5" stroke-linecap="round"/>
    </g>
    <g id="deskLamp">
      <circle cx="336" cy="392" r="86" fill="url(#lampGlow)" class="lamp-flicker"/>
      <path d="M322 438 L336 392 L350 438 Z" fill="#22303f"/>
      <ellipse cx="336" cy="440" rx="26" ry="6" fill="url(#brass)"/>
      <path d="M306 394 L366 394 L352 356 L320 356 Z" fill="#2e5f4f" stroke="#173a2e" stroke-width="2"/>
      <ellipse cx="336" cy="394" rx="30" ry="6" fill="#ffd98a"/>
    </g>
    <g>
      <rect x="392" y="420" width="86" height="18" rx="3" fill="#e8dcbc" transform="rotate(-4 435 429)"/>
      <g stroke="#8a6d2f" stroke-width="1.8" opacity="0.7"><path d="M402 426 L466 420"/><path d="M404 432 L458 427"/></g>
      <rect x="540" y="414" width="15" height="24" rx="3" fill="#141e28"/>
      <path d="M548 414 L566 388" stroke="#d4a94e" stroke-width="3" stroke-linecap="round"/>
      <path d="M566 388 q12 4 4 14 q-12 -2 -4 -14" fill="#e8e0cc"/>
    </g>
    <g class="slow-spin" style="transform-origin:505px 424px">${gear(505, 424, 15, 9, '#a87f34')}</g>
  </g>

  <!-- armchair -->
  <g id="chairArt">
    <ellipse cx="152" cy="618" rx="98" ry="13" fill="#000" opacity="0.4"/>
    <path d="M76 612 L76 500 Q76 446 128 446 L176 446 Q228 446 228 500 L228 612 L196 612 L196 548 L108 548 L108 612 Z"
      fill="#5e2430" stroke="#38141d" stroke-width="3"/>
    <path d="M96 536 L96 498 Q96 466 128 466 L176 466 Q208 466 208 498 L208 536 Z" fill="#6e2a38"/>
    <rect x="100" y="532" width="104" height="26" rx="10" fill="#7d3444"/>
    <g fill="#d4a94e" opacity="0.8"><circle cx="128" cy="492" r="3"/><circle cx="152" cy="486" r="3"/>
      <circle cx="176" cy="492" r="3"/><circle cx="140" cy="512" r="3"/><circle cx="164" cy="512" r="3"/></g>
    <rect x="118" y="500" width="66" height="40" rx="8" fill="#274b63" transform="rotate(-6 151 520)"/>
    <path d="M126 512 L176 506 M128 526 L172 521" stroke="#d4a94e" stroke-width="2" opacity="0.7"/>
  </g>

  <!-- rug, brass key and the cat who saw everything -->
  <g id="rugArt">
    <polygon points="352,678 918,678 838,582 432,582" fill="#5e2430"/>
    <polygon points="352,678 918,678 838,582 432,582" fill="url(#rugPattern)"/>
    <polygon points="384,664 886,664 820,594 450,594" fill="none" stroke="#d4a94e" stroke-width="3" opacity="0.65"/>
    <g id="brassKeyOnFloor" class="hidden-until">
      <circle cx="448" cy="646" r="17" fill="url(#lampGlow)"/>
      <circle cx="436" cy="646" r="10" fill="none" stroke="url(#brass)" stroke-width="6"/>
      <path d="M445 646 L492 646 M478 646 L478 660 M492 646 L492 664" stroke="url(#brass)" stroke-width="6" stroke-linecap="round"/>
    </g>
    <polygon id="rugCorner" points="352,678 452,678 410,622" fill="#7d3444" stroke="#d4a94e" stroke-width="2"/>
    <g id="catArt">
      <ellipse cx="706" cy="642" rx="58" ry="20" fill="#1c2735"/>
      <circle cx="654" cy="632" r="19" fill="#243242"/>
      <path d="M642 618 L638 602 L652 612 Z" fill="#243242"/>
      <path d="M662 616 L664 600 L674 612 Z" fill="#243242"/>
      <path d="M644 632 q5 4 10 0 M660 632 q5 4 10 0" stroke="#9fd4e8" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M760 640 q34 -4 30 -26" fill="none" stroke="#243242" stroke-width="10" stroke-linecap="round"/>
      <path d="M676 652 q30 8 58 0" stroke="#31435a" stroke-width="5" fill="none" stroke-linecap="round"/>
      <text x="622" y="596" font-family="Georgia, serif" font-size="19" font-style="italic" fill="#9fd4e8" opacity="0.85">z</text>
      <text x="608" y="578" font-family="Georgia, serif" font-size="14" font-style="italic" fill="#9fd4e8" opacity="0.6">z</text>
    </g>
  </g>

  <!-- the three-bolt door -->
  <g id="doorArt">
    <ellipse cx="1112" cy="600" rx="126" ry="14" fill="#000" opacity="0.45"/>
    <rect x="998" y="84" width="228" height="512" rx="10" fill="#2a1a0e"/>
    <rect id="doorwayLight" x="1012" y="98" width="200" height="484" fill="url(#doorLight)" opacity="0"/>
    <g id="doorLeaf">
      <rect x="1012" y="98" width="200" height="484" rx="6" fill="url(#woodDark)" stroke="#170d05" stroke-width="3"/>
      <g fill="none" stroke="#d4a94e" stroke-opacity="0.32" stroke-width="2.5">
        <rect x="1032" y="122" width="72" height="150" rx="5"/><rect x="1120" y="122" width="72" height="150" rx="5"/>
        <rect x="1032" y="392" width="72" height="160" rx="5"/><rect x="1120" y="392" width="72" height="160" rx="5"/>
      </g>
      <path d="M1112 98 L1112 582" stroke="#170d05" stroke-width="3"/>
      <circle cx="1112" cy="330" r="34" fill="none" stroke="url(#brass)" stroke-width="4"/>
      <circle cx="1112" cy="330" r="26" fill="#101d30"/>
      <path d="M1096 330 a16 16 0 1 0 8 14 a12.5 12.5 0 1 1 -8 -14" fill="#f4ecd2"/>
      <g fill="url(#brass)"><circle cx="1030" cy="116" r="4"/><circle cx="1194" cy="116" r="4"/>
        <circle cx="1030" cy="564" r="4"/><circle cx="1194" cy="564" r="4"/></g>
      <circle cx="1176" cy="352" r="13" fill="url(#brass)" stroke="#7a5518" stroke-width="2"/>
      <circle cx="1176" cy="348" r="4.5" fill="#2a1c08"/>
      <path d="M1172 352 L1180 352 L1178 364 L1174 364 Z" fill="#2a1c08"/>
    </g>
    <g id="bolts">
      <g class="bolt" id="bolt1"><rect x="1002" y="176" width="220" height="20" rx="6" fill="url(#steel)" stroke="#141e28" stroke-width="2"/>
        <circle cx="1040" cy="186" r="12" fill="url(#brass)" stroke="#7a5518" stroke-width="2"/>
        <text x="1040" y="191" text-anchor="middle" font-family="Georgia, serif" font-size="12" font-weight="bold" fill="#3a2a08">I</text></g>
      <g class="bolt" id="bolt2"><rect x="1002" y="300" width="220" height="20" rx="6" fill="url(#steel)" stroke="#141e28" stroke-width="2"/>
        <circle cx="1040" cy="310" r="12" fill="url(#brass)" stroke="#7a5518" stroke-width="2"/>
        <text x="1040" y="315" text-anchor="middle" font-family="Georgia, serif" font-size="12" font-weight="bold" fill="#3a2a08">II</text></g>
      <g class="bolt" id="bolt3"><rect x="1002" y="424" width="220" height="20" rx="6" fill="url(#steel)" stroke="#141e28" stroke-width="2"/>
        <circle cx="1040" cy="434" r="12" fill="url(#brass)" stroke="#7a5518" stroke-width="2"/>
        <text x="1040" y="439" text-anchor="middle" font-family="Georgia, serif" font-size="12" font-weight="bold" fill="#3a2a08">III</text></g>
    </g>
    <rect x="1044" y="102" width="136" height="24" rx="5" fill="url(#brass)"/>
    <text x="1112" y="118.5" text-anchor="middle" font-family="Georgia, serif" font-size="13"
      letter-spacing="4" fill="#3a2a08">THE WAY OUT</text>
  </g>

  <rect x="0" y="0" width="1280" height="800" fill="none" stroke="#000" stroke-width="2"/>
  <polygon points="0,0 1280,0 1280,800 0,800" fill="none"/>
  <ellipse cx="640" cy="400" rx="760" ry="470" fill="none" stroke="#000" stroke-width="120" opacity="0.22"/>
</svg>`;
}

function itemIcon(name) {
  const icons = {
    brassKey: `<svg viewBox="0 0 64 64"><circle cx="20" cy="32" r="11" fill="none" stroke="#f3d488" stroke-width="6"/>
      <path d="M30 32 L56 32 M46 32 L46 44 M56 32 L56 48" stroke="#f3d488" stroke-width="6" stroke-linecap="round"/></svg>`,
    ironKey: `<svg viewBox="0 0 64 64"><circle cx="19" cy="32" r="12" fill="none" stroke="#c8d4e2" stroke-width="7"/>
      <path d="M30 32 L57 32 M46 32 L46 46 M57 32 L57 50" stroke="#c8d4e2" stroke-width="7" stroke-linecap="round"/></svg>`,
    note: `<svg viewBox="0 0 64 64"><rect x="14" y="8" width="36" height="48" rx="3" fill="#e8dcbc" transform="rotate(-4 32 32)"/>
      <path d="M21 22 L43 20 M21 31 L43 29 M21 40 L36 38" stroke="#8a6d2f" stroke-width="3" stroke-linecap="round"/>
      <circle cx="42" cy="46" r="6" fill="#a63a3a"/></svg>`,
    crank: `<svg viewBox="0 0 64 64"><circle cx="17" cy="17" r="11" fill="none" stroke="#d4a94e" stroke-width="5"/>
      <rect x="13" y="13" width="8" height="8" fill="#f3d488"/>
      <path d="M17 24 L17 46 L42 46" fill="none" stroke="#f3d488" stroke-width="7" stroke-linecap="round"/>
      <rect x="38" y="39" width="21" height="14" rx="7" fill="#8a5a34" stroke="#5a3a22" stroke-width="2"/></svg>`,
  };
  return icons[name] || '';
}

function padlockIcon(open) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M7 11 V8 a5 5 0 0 1 10 0 ${open ? '' : 'v3'}" fill="none"
      stroke="currentColor" stroke-width="2.4" stroke-linecap="round"
      ${open ? 'transform="rotate(28 17 8)"' : ''}/>
    <rect x="5" y="11" width="14" height="10" rx="2.5" fill="currentColor"/>
    <circle cx="12" cy="15.5" r="2" fill="#101d30"/></svg>`;
}
