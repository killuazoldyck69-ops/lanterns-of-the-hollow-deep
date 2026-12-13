// Enemy roster: hit points, move patterns (intents) and hand-drawn SVG art.
// A move is { kind, dmg?, block?, str?, weak?, vuln?, hits? } and the intent
// shown to the player always matches the move the enemy will make.

export const ENEMIES = {
  gloomMoth:  { name: 'Gloom Moth', hp: [24, 30], art: 'moth', hue: '#8e7cc3',
    moves: [{ kind: 'attack', dmg: 5 }, { kind: 'debuff', weak: 1 }, { kind: 'attack', dmg: 7 }] },
  cinderImp:  { name: 'Cinder Imp', hp: [26, 34], art: 'imp', hue: '#ff7b3f',
    moves: [{ kind: 'attack', dmg: 6 }, { kind: 'attack', dmg: 4, hits: 2 }, { kind: 'buff', str: 2 }] },
  thornSprite:{ name: 'Thorn Sprite', hp: [22, 28], art: 'sprite', hue: '#5fbf77',
    moves: [{ kind: 'attack', dmg: 5 }, { kind: 'defend', block: 8 }, { kind: 'attack', dmg: 9 }] },
  mireHound:  { name: 'Mire Hound', hp: [34, 42], art: 'hound', hue: '#4f9d8f',
    moves: [{ kind: 'attack', dmg: 8 }, { kind: 'attack', dmg: 5, hits: 2 }, { kind: 'debuff', vuln: 1 }] },
  stoneWarden:{ name: 'Stone Warden', hp: [44, 54], art: 'golem', hue: '#9aa7bd',
    moves: [{ kind: 'defend', block: 12 }, { kind: 'attack', dmg: 10 }, { kind: 'attack', dmg: 8 }, { kind: 'buff', str: 2 }] },
  sentry:     { name: 'Clockwork Sentry', hp: [38, 46], art: 'sentry', hue: '#d9a441',
    moves: [{ kind: 'attack', dmg: 8 }, { kind: 'attack', dmg: 8 }, { kind: 'defend', block: 10 }, { kind: 'attack', dmg: 11 }] },
  veilWraith: { name: 'Veil Wraith', hp: [36, 44], art: 'wraith', hue: '#7fd4e6',
    moves: [{ kind: 'debuff', weak: 1, vuln: 1 }, { kind: 'attack', dmg: 9 }, { kind: 'attack', dmg: 6, hits: 2 }] },
  magmaBrute: { name: 'Magma Brute', hp: [52, 62], art: 'brute', hue: '#e5484d',
    moves: [{ kind: 'attack', dmg: 11 }, { kind: 'buff', str: 3 }, { kind: 'attack', dmg: 10 }] },
  obsidianKnight: { name: 'Obsidian Knight', hp: [84, 96], art: 'knight', hue: '#5b6f9c', elite: true,
    moves: [{ kind: 'attack', dmg: 11 }, { kind: 'defend', block: 14 }, { kind: 'attack', dmg: 6, hits: 3 }, { kind: 'buff', str: 2 }] },
  stormRevenant: { name: 'Storm Revenant', hp: [78, 90], art: 'revenant', hue: '#39d0c4', elite: true,
    moves: [{ kind: 'attack', dmg: 8, hits: 2 }, { kind: 'debuff', weak: 2 }, { kind: 'attack', dmg: 14 }, { kind: 'defend', block: 12 }] },
  ninthKeeper: { name: 'Keeper of the Ninth Lantern', hp: [150, 150], art: 'boss', hue: '#ffc857', boss: true,
    moves: [{ kind: 'attack', dmg: 12 }, { kind: 'debuff', weak: 1, vuln: 1 }, { kind: 'attack', dmg: 7, hits: 3 },
            { kind: 'defend', block: 18 }, { kind: 'buff', str: 3 }, { kind: 'attack', dmg: 17 }] },
};

export const NORMAL_POOL = ['gloomMoth', 'cinderImp', 'thornSprite', 'mireHound', 'stoneWarden', 'sentry', 'veilWraith', 'magmaBrute'];
export const ELITE_POOL = ['obsidianKnight', 'stormRevenant'];

// One distinct silhouette per creature kind, drawn with plain SVG shapes.
export function enemyArt(kind, hue) {
  const eye = '<circle cx="86" cy="86" r="7" fill="#ffe9a8"/><circle cx="114" cy="86" r="7" fill="#ffe9a8"/>';
  const shapes = {
    moth: `<ellipse cx="38" cy="86" rx="40" ry="58" fill="${hue}" opacity=".75" transform="rotate(-24 38 86)"/>
           <ellipse cx="162" cy="86" rx="40" ry="58" fill="${hue}" opacity=".75" transform="rotate(24 162 86)"/>
           <ellipse cx="100" cy="104" rx="30" ry="58" fill="#241b3a"/><circle cx="100" cy="52" r="24" fill="#31254f"/>
           <path d="M88 34 Q70 8 52 10 M112 34 Q130 8 148 10" stroke="${hue}" stroke-width="5" fill="none"/>${eye}`,
    imp: `<path d="M58 44 L40 6 L78 30 Z M142 44 L160 6 L122 30 Z" fill="#7a2c04"/>
          <ellipse cx="100" cy="106" rx="52" ry="62" fill="${hue}"/><circle cx="100" cy="58" r="38" fill="${hue}"/>
          <path d="M78 122 Q100 140 122 122 L114 134 L104 124 L96 136 L86 124 Z" fill="#fff3d6"/>${eye}
          <path d="M48 120 Q14 132 22 164 M152 120 Q186 132 178 164" stroke="${hue}" stroke-width="13" fill="none" stroke-linecap="round"/>`,
    sprite: `<ellipse cx="34" cy="70" rx="34" ry="16" fill="#bff0c8" opacity=".8" transform="rotate(-32 34 70)"/>
             <ellipse cx="166" cy="70" rx="34" ry="16" fill="#bff0c8" opacity=".8" transform="rotate(32 166 70)"/>
             <path d="M100 30 L122 92 L146 150 L112 132 L100 176 L88 132 L54 150 L78 92 Z" fill="${hue}"/>
             <circle cx="100" cy="66" r="27" fill="#2e6b3e"/>${eye}`,
    hound: `<ellipse cx="100" cy="118" rx="66" ry="44" fill="${hue}"/>
            <path d="M128 84 L188 104 L132 128 Z" fill="${hue}"/><circle cx="128" cy="84" r="30" fill="${hue}"/>
            <path d="M112 60 L104 24 L132 48 Z" fill="#2c5f55"/><circle cx="182" cy="104" r="6" fill="#122"/>
            <circle cx="136" cy="80" r="7" fill="#ffe9a8"/>
            <path d="M52 148 L46 182 M84 156 L82 184 M128 156 L132 184" stroke="${hue}" stroke-width="13" stroke-linecap="round"/>
            <path d="M40 104 Q8 92 14 60" stroke="${hue}" stroke-width="11" fill="none" stroke-linecap="round"/>`,
    golem: `<rect x="48" y="66" width="104" height="104" rx="16" fill="${hue}"/>
            <rect x="66" y="18" width="68" height="58" rx="12" fill="#7c8aa5"/>
            <rect x="20" y="78" width="34" height="82" rx="14" fill="#7c8aa5"/><rect x="146" y="78" width="34" height="82" rx="14" fill="#7c8aa5"/>
            <circle cx="86" cy="46" r="7" fill="#7df0ff"/><circle cx="114" cy="46" r="7" fill="#7df0ff"/>
            <path d="M70 104 L96 126 L82 150 M124 96 L108 128 L132 148" stroke="#54627e" stroke-width="5" fill="none"/>
            <rect x="88" y="118" width="24" height="24" rx="5" fill="#ffc857"/>`,
    sentry: `<circle cx="100" cy="96" r="62" fill="${hue}"/>
             ${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; const x = 100 + 74 * Math.cos(a), y = 96 + 74 * Math.sin(a); return `<rect x="${x - 9}" y="${y - 9}" width="18" height="18" rx="4" fill="#a8761f" transform="rotate(${i * 45} ${x} ${y})"/>`; }).join('')}
             <circle cx="100" cy="96" r="40" fill="#3a2c10"/><circle cx="100" cy="96" r="17" fill="#ff5a4e"/>
             <circle cx="100" cy="96" r="7" fill="#ffe9a8"/>
             <path d="M100 62 L100 82 M100 96 L122 108" stroke="#ffc857" stroke-width="6" stroke-linecap="round"/>`,
    wraith: `<path d="M100 14 Q158 44 152 118 L138 178 L118 142 L100 182 L82 142 L62 178 L48 118 Q42 44 100 14 Z" fill="${hue}" opacity=".88"/>
             <ellipse cx="100" cy="72" rx="30" ry="36" fill="#0e2a33"/>
             <circle cx="88" cy="68" r="6" fill="#bffcff"/><circle cx="112" cy="68" r="6" fill="#bffcff"/>
             <ellipse cx="100" cy="94" rx="8" ry="13" fill="#bffcff" opacity=".85"/>`,
    brute: `<ellipse cx="100" cy="112" rx="68" ry="64" fill="#57181d"/>
            <path d="M44 84 Q100 30 156 84 L146 140 Q100 168 54 140 Z" fill="${hue}"/>
            <circle cx="100" cy="62" r="34" fill="#8e2430"/>
            <path d="M66 40 L50 10 L84 28 Z M134 40 L150 10 L116 28 Z" fill="#2b2b33"/>
            <path d="M74 116 L92 138 L104 112 L120 140 L132 112" stroke="#ffb347" stroke-width="6" fill="none"/>${eye}`,
    knight: `<path d="M52 176 L62 92 L138 92 L148 176 Z" fill="#232f4a"/>
             <path d="M62 92 L100 66 L138 92 L128 176 L72 176 Z" fill="${hue}"/>
             <path d="M64 66 Q100 14 136 66 L136 96 L64 96 Z" fill="#39496e"/>
             <rect x="72" y="66" width="56" height="10" rx="5" fill="#0a0f1e"/>
             <circle cx="88" cy="71" r="4" fill="#ff5a4e"/><circle cx="112" cy="71" r="4" fill="#ff5a4e"/>
             <path d="M100 14 Q128 34 122 62 Q108 40 100 38 Q92 40 78 62 Q72 34 100 14Z" fill="#e5484d"/>
             <path d="M148 92 L186 40 L196 48 L164 118 Z" fill="#c8d4ea"/>`,
    revenant: `<path d="M100 10 Q160 40 154 112 L140 182 L118 140 L100 186 L82 140 L60 182 L46 112 Q40 40 100 10Z" fill="#123c40"/>
               <path d="M100 10 Q160 40 154 112 L146 150 Q120 96 100 92 Q80 96 54 150 L46 112 Q40 40 100 10Z" fill="${hue}" opacity=".55"/>
               <ellipse cx="100" cy="66" rx="28" ry="34" fill="#082226"/>
               <path d="M84 60 L94 66 L84 74 M116 60 L106 66 L116 74" stroke="#bffcff" stroke-width="5" fill="none"/>
               <path d="M40 128 L14 104 M160 128 L186 104" stroke="${hue}" stroke-width="9" stroke-linecap="round"/>`,
    boss: `<path d="M46 188 L58 96 L142 96 L154 188 Z" fill="#1d1830"/>
           <path d="M58 96 L100 64 L142 96 L132 188 L68 188 Z" fill="#332a52"/>
           <circle cx="100" cy="54" r="34" fill="#241d3d"/>
           <path d="M68 36 L76 8 L94 28 L100 2 L106 28 L124 8 L132 36 Z" fill="${hue}"/>
           <circle cx="87" cy="52" r="6" fill="#ffd76b"/><circle cx="113" cy="52" r="6" fill="#ffd76b"/>
           <path d="M84 74 Q100 84 116 74" stroke="#ffd76b" stroke-width="4" fill="none"/>
           <g><rect x="150" y="104" width="34" height="46" rx="8" fill="#3a2c10" stroke="${hue}" stroke-width="4"/>
           <circle cx="167" cy="127" r="12" fill="#ffdf8a"/><path d="M158 104 Q167 84 176 104" stroke="${hue}" stroke-width="4" fill="none"/></g>
           <circle cx="100" cy="128" r="15" fill="#ffdf8a" opacity=".9"/>`,
  };
  return `<svg viewBox="0 0 200 196" role="img" aria-label="${kind}">${shapes[kind] || shapes.imp}</svg>`;
}

export function heroArt() {
  return `<svg viewBox="0 0 200 196" role="img" aria-label="The Lantern Keeper">
    <path d="M52 188 L64 98 L136 98 L148 188 Z" fill="#274b5c"/>
    <path d="M64 98 L100 70 L136 98 L128 188 L72 188 Z" fill="#2f6f7e"/>
    <circle cx="100" cy="58" r="30" fill="#f0c8a0"/>
    <path d="M66 52 Q100 12 134 52 L142 40 Q100 0 58 40 Z" fill="#17303e"/>
    <circle cx="89" cy="56" r="4" fill="#223"/><circle cx="111" cy="56" r="4" fill="#223"/>
    <path d="M90 72 Q100 78 110 72" stroke="#8a5a34" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M132 112 Q162 104 166 128" stroke="#f0c8a0" stroke-width="11" fill="none" stroke-linecap="round"/>
    <g><rect x="148" y="126" width="38" height="52" rx="9" fill="#3a2c10" stroke="#ffc857" stroke-width="4"/>
    <circle cx="167" cy="152" r="14" fill="#ffdf8a"/><circle cx="167" cy="152" r="24" fill="#ffc857" opacity=".28"/></g>
    <path d="M84 108 L100 128 L116 108 L108 150 L92 150 Z" fill="#ffc857" opacity=".85"/>
  </svg>`;
}
