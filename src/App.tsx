import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { Pine3D } from './Pine3D'
import { playJingle, stopJingle } from './jingle'
import { playSanta, stopSanta } from './santaSound'

const random = (n: number) => {
  const value = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return value - Math.floor(value)
}

function Symbol({ name, size = 22 }: { name: 'snow' | 'pause' | 'play' | 'sparkle'; size?: number }) {
  const paths = {
    snow: 'M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7M9 4l3 3 3-3M9 20l3-3 3 3M3.5 10.6l4.1-1.1-1.1-4.1m11 13.2-1.1-4.1 4.1-1.1m-17 0 4.1 1.1-1.1 4.1m11-13.2-1.1 4.1 4.1 1.1',
    pause: 'M9 5v14m6-14v14',
    play: 'M8 5l11 7-11 7z',
    sparkle: 'M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z',
  }
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}

const gifts = [
  { x: 99, y: 522, w: 52, h: 39, color: '#e6003a', edge: '#99002a', bow: '#ffffff' },
  { x: 201, y: 535, w: 65, h: 31, color: '#fff5f7', edge: '#f0b8c2', bow: '#ff1744' },
  { x: 323, y: 530, w: 54, h: 38, color: '#c8002f', edge: '#80001f', bow: '#ffffff' },
  { x: 437, y: 535, w: 50, h: 32, color: '#ffffff', edge: '#e8aab6', bow: '#d50032' },
  { x: 545, y: 522, w: 56, h: 35, color: '#ff2d55', edge: '#a80030', bow: '#ffffff' },
]

function Gift({ x, y, w, h, color, edge, bow, opened, active }: (typeof gifts)[number] & { opened: boolean; active: boolean }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d={`M0 0l15-11h${w}L${w} 0v${h}H0Z`} fill={color} />
    <path d={`M${w} 0l15-11v${h}l-15 11Z`} fill={edge} />
    <path d={`M0 0l15-11h${w}L${w} 0Z`} fill="#14020a" />
    <path d={`M${w * .44} 0h8v${h}h-8Z`} fill={bow} />
    <g className={`origin-bottom-right [transform-box:fill-box] transition-transform duration-500 ${opened ? 'translate-x-2 -translate-y-5 rotate-[14deg]' : ''}`}>
      <path d={`M-2 0l15-11h${w + 4}L${w + 2} 0v7H-2Z`} fill={color} stroke={edge} strokeWidth=".7" />
      <path d={`M-2 0l15-11h${w + 4}L${w + 2} 0Z`} fill="#fff" opacity=".15" />
      <path d={`M${w * .44} 0l15-11h8l-15 11v7h-8Z`} fill={bow} />
      <path d={`M${w * .5 + 6} -5c-25-2-22-22-9-12l9 12c22-3 24-20 12-14l-12 14Z`} fill="none" stroke={bow} strokeWidth="2.5" />
    </g>
    {active && <g transform={`translate(${w / 2} -13)`}>
      {[[-24, -24, 5], [-7, -38, 8], [14, -47, 4], [29, -25, 6], [33, -6, 3]].map(([sx, sy, r], i) =>
        <g key={sx} transform={`translate(${sx} ${sy})`}>
          <path className="origin-center [transform-box:fill-box] [animation:gift-sparkle_650ms_ease-out_both] motion-reduce:animate-none" style={{ animationDelay: `${i * 55}ms` }} d={`M0 ${-r}Q1 -1 ${r} 0Q1 1 0 ${r}Q-1 1 ${-r} 0Q-1 -1 0 ${-r}Z`} fill="#ffffff" />
        </g>
      )}
    </g>}
  </g>
}

function Tree({ label, opened, active, starLit, angle }: { label: string; opened: number[]; active: number | null; starLit: boolean; angle: number }) {
  return <svg className="block h-auto w-full overflow-visible" viewBox="0 0 700 630" role="img" aria-label={label}>
    <defs>
      <radialGradient id="halo"><stop stopColor="#ff1744" stopOpacity=".43" /><stop offset=".62" stopColor="#8a0f2c" stopOpacity=".28" /><stop offset="1" stopColor="#3a0412" stopOpacity="0" /></radialGradient>
      <radialGradient id="ground"><stop stopColor="#ffffff" stopOpacity=".76" /><stop offset=".55" stopColor="#ffb3c1" stopOpacity=".42" /><stop offset="1" stopColor="#ffb3c1" stopOpacity="0" /></radialGradient>
      <radialGradient id="star-glow"><stop stopColor="#ff5c77" stopOpacity=".65" /><stop offset="1" stopColor="#ff5c77" stopOpacity="0" /></radialGradient>
      <linearGradient id="starlight" x2=".85" y2="1"><stop stopColor="#ffffff" /><stop offset=".53" stopColor="#ffc2cd" /><stop offset="1" stopColor="#ff1744" /></linearGradient>
      <linearGradient id="trunk"><stop stopColor="#3b2526" /><stop offset=".49" stopColor="#966046" /><stop offset="1" stopColor="#442b25" /></linearGradient>
      {[['#ffd0d8', '#ff1744', '#7a0019'], ['#ffffff', '#ffe3e8', '#ff6b86'], ['#ff8fa3', '#d50032', '#4d0011']].map(([light, mid, dark], i) =>
        <radialGradient key={i} id={`ball-${i}`} cx=".32" cy=".25" r=".78"><stop stopColor={light} /><stop offset=".34" stopColor={mid} /><stop offset="1" stopColor={dark} /></radialGradient>
      )}
    </defs>
    <ellipse cx="354" cy="300" rx="349" ry="305" fill="url(#halo)" />
    <circle cx="354" cy="295" r="250" fill="none" stroke="#ff8fa3" strokeOpacity=".17" strokeDasharray="2 8" />
    <circle cx="354" cy="295" r="265" fill="none" stroke="#ff8fa3" strokeOpacity=".12" />
    <ellipse cx="360" cy="542" rx="322" ry="65" fill="url(#ground)" />
    <ellipse cx="354" cy="541" rx="166" ry="18" fill="#2c0612" opacity=".5" />
    <path d="M336 476h38l-3 64q-18 7-36-1Z" fill="url(#trunk)" />
    <Pine3D angle={angle} />
    <path d="M354 39l7.2 20.5 21.8.5-17.4 13.2 6.1 21-17.7-12.7-17.8 12.7 6.2-21L325 60l21.8-.5Z" fill="#676050" stroke="#a09478" strokeWidth="1" />
    <g className={`transition-opacity duration-500 motion-reduce:transition-none ${starLit ? 'opacity-100' : 'opacity-0'}`}>
      <circle cx="354" cy="69" r="81" fill="url(#star-glow)" />
      <path d="M354 39l7.2 20.5 21.8.5-17.4 13.2 6.1 21-17.7-12.7-17.8 12.7 6.2-21L325 60l21.8-.5Z" fill="url(#starlight)" stroke="#ffffff" strokeWidth="1" />
      <path d="M354 39v30l29-9-17.4 13.2 6.1 21L354 69v12.5l-17.8 12.7L354 69l-29-9 21.8-.5Z" fill="#ffffff" opacity=".47" />
    </g>
    {gifts.map((gift, i) => <Gift key={gift.x} {...gift} opened={opened.includes(i)} active={active === i} />)}
    {[[133, 167, 7], [553, 198, 8], [505, 105, 6], [165, 342, 6], [591, 365, 7], [231, 122, 4], [575, 289, 3], [115, 257, 4], [453, 64, 4]].map(([x, y, r]) =>
      <path key={x} d={`M${x} ${y - r}l${r * .24} ${r * .76} ${r * .76} ${r * .24}-${r * .76} ${r * .24}-${r * .24} ${r * .76}-${r * .24}-${r * .76}-${r * .76}-${r * .24} ${r * .76}-${r * .24}Z`} fill="#ffffff" opacity=".85" />
    )}
  </svg>
}

function Snow({ moving, front }: { moving: boolean; front?: boolean }) {
  const count = front ? 21 : 64
  return <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden [perspective:700px] ${front ? 'z-20' : 'z-0'}`}>
    {Array.from({ length: count }, (_, i) => {
      const seed = i + (front ? 163 : 0)
      const size = front ? 2.8 + random(seed + 30) * 4.5 : 1 + random(seed + 21) * 2.8
      const duration = (front ? 9 : 16) + random(seed + 2) * 14
      const style = {
        left: `${random(seed + 1) * 100}%`, width: size, height: size,
        opacity: (front ? .3 : .22) + random(seed + 15) * .4,
        filter: `blur(${front ? random(seed + 27) * 1.6 : random(seed + 27) * .7}px)`,
        '--depth': `${front ? 20 + random(seed + 7) * 140 : -65 - random(seed + 7) * 290}px`,
        '--drift': `${(random(seed + 6) - .5) * 180}px`,
        animationDuration: `${duration}s`,
        animationDelay: `${-random(seed + 3) * duration}s`,
        animationPlayState: moving ? 'running' : 'paused',
      } as CSSProperties
      return <span key={i} className="absolute -top-4 rounded-full bg-[#edf7ff] shadow-[0_0_7px_#b6d9f5] [animation-name:snowfall] [animation-timing-function:linear] [animation-iteration-count:infinite] motion-reduce:top-(--rest) motion-reduce:animate-none" style={{ ...style, '--rest': `${random(seed + 3) * 100}%` } as CSSProperties} />
    })}
  </div>
}

const translations = {
  fr: {
    name: 'Français', language: 'Langue', eyebrow: 'De tout cœur', heading: 'Joyeux Noël', exclamation: '\u00a0!',
    welcome: 'Une carte de Noël pour toi', prompt: 'Indique ton nom pour découvrir ton message de Noël.', field: 'Ton nom', open: 'Ouvrir ma carte', invalid: 'Saisis ton nom pour continuer.',
    message: 'Que ces fêtes t’apportent de la douceur, des rires et de beaux moments avec ceux que tu aimes.',
    footer: 'Joyeuses fêtes de Noël', snow: 'Chute de neige', pause: 'Mettre la neige en pause', play: 'Relancer la neige', reduced: 'Animation réduite',
    tree: 'Sapin de Noël vert, décoré de boules rouges, ivoire et dorées, de guirlandes lumineuses et de cadeaux',
  },
  en: {
    name: 'English', language: 'Language', eyebrow: 'From the heart', heading: 'Merry Christmas', exclamation: '!',
    welcome: 'A Christmas card for you', prompt: 'Enter your name to reveal your Christmas greeting.', field: 'Your name', open: 'Open my card', invalid: 'Enter your name to continue.',
    message: 'May the holidays bring you warmth, laughter, and wonderful moments with the people you love.',
    footer: 'Happy Christmas holidays', snow: 'Falling snow', pause: 'Pause the snow', play: 'Resume the snow', reduced: 'Reduced motion',
    tree: 'Green Christmas tree with red, ivory and gold ornaments, twinkling lights and presents',
  },
  de: {
    name: 'Deutsch', language: 'Sprache', eyebrow: 'Von Herzen', heading: 'Frohe Weihnachten', exclamation: '!',
    welcome: 'Eine Weihnachtskarte für dich', prompt: 'Gib deinen Namen ein, um deinen Weihnachtsgruß zu lesen.', field: 'Dein Name', open: 'Meine Karte öffnen', invalid: 'Gib deinen Namen ein, um fortzufahren.',
    message: 'Mögen die Feiertage euch Wärme, Freude und schöne Momente mit euren Liebsten schenken.',
    footer: 'Schöne Weihnachtsfeiertage', snow: 'Schneefall', pause: 'Schneefall anhalten', play: 'Schneefall fortsetzen', reduced: 'Reduzierte Bewegung',
    tree: 'Grüner Weihnachtsbaum mit roten, elfenbeinfarbenen und goldenen Kugeln, Lichterketten und Geschenken',
  },
  es: {
    name: 'Español', language: 'Idioma', eyebrow: 'De todo corazón', heading: '¡Feliz Navidad', exclamation: '!',
    welcome: 'Una tarjeta de Navidad para ti', prompt: 'Escribe tu nombre para descubrir tu felicitación navideña.', field: 'Tu nombre', open: 'Abrir mi tarjeta', invalid: 'Escribe tu nombre para continuar.',
    message: 'Que estas fiestas os traigan calidez, risas y momentos inolvidables con vuestros seres queridos.',
    footer: 'Felices fiestas de Navidad', snow: 'Caída de nieve', pause: 'Pausar la nieve', play: 'Reanudar la nieve', reduced: 'Movimiento reducido',
    tree: 'Árbol de Navidad verde con bolas rojas, marfil y doradas, guirnaldas luminosas y regalos',
  },
}

type Language = keyof typeof translations
const languages = Object.keys(translations) as Language[]

const starLabels = {
  fr: { label: 'Étoile du sapin', on: 'Allumée', off: 'Éteinte' },
  en: { label: 'Tree star', on: 'On', off: 'Off' },
  de: { label: 'Baumstern', on: 'An', off: 'Aus' },
  es: { label: 'Estrella del árbol', on: 'Encendida', off: 'Apagada' },
}

function StarSwitch({ language, lit, onToggle }: { language: Language; lit: boolean; onToggle: () => void }) {
  const text = starLabels[language]
  return <button type="button" role="switch" aria-checked={lit} aria-label={text.label} title={`${text.label} : ${lit ? text.on : text.off}`} onClick={onToggle}
    className="neon-btn inline-grid size-14 place-items-center rounded-full bg-[#2c0612] text-[#fff5f7] aria-checked:bg-[#c8002f]">
    <svg aria-hidden="true" width="27" height="27" viewBox="0 0 24 24" fill={lit ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
      <path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.2-5.9 3.2 1.2-6.5-4.8-4.6 6.6-.9z" />
    </svg>
  </button>
}

const surprises = {
  fr: {
    title: 'Les cadeaux sous le sapin', hint: 'Choisis un cadeau : tu peux en ouvrir un seul par session.', gift: 'Cadeau',
    notes: ['Un chocolat chaud pour les soirées les plus froides.', 'Une étoile filante pour ton prochain vœu.', 'Un fou rire à partager avec quelqu’un que tu aimes.', 'Un instant de calme, rien que pour toi.', 'Une poignée de flocons pour faire durer la magie.'],
  },
  en: {
    title: 'Presents under the tree', hint: 'Choose a present: you can open only one per session.', gift: 'Present',
    notes: ['A hot chocolate for the coldest evenings.', 'A shooting star for your next wish.', 'A fit of laughter to share with someone you love.', 'A quiet moment, just for you.', 'A handful of snowflakes to make the magic last.'],
  },
  de: {
    title: 'Geschenke unter dem Baum', hint: 'Such dir ein Geschenk aus: Du kannst pro Sitzung nur eins öffnen.', gift: 'Geschenk',
    notes: ['Eine heiße Schokolade für die kältesten Abende.', 'Eine Sternschnuppe für deinen nächsten Wunsch.', 'Ein gemeinsamer Lachanfall mit einem lieben Menschen.', 'Ein stiller Moment, nur für dich.', 'Eine Handvoll Schneeflocken, damit der Zauber bleibt.'],
  },
  es: {
    title: 'Regalos bajo el árbol', hint: 'Elige un regalo: solo puedes abrir uno por sesión.', gift: 'Regalo',
    notes: ['Un chocolate caliente para las noches más frías.', 'Una estrella fugaz para tu próximo deseo.', 'Un ataque de risa para compartir con alguien querido.', 'Un momento de calma, solo para ti.', 'Un puñado de copos para que dure la magia.'],
  },
}

const rotationLabels = {
  fr: { hint: 'Glisse pour faire tourner le sapin', left: 'Tourner le sapin à gauche', right: 'Tourner le sapin à droite' },
  en: { hint: 'Drag to rotate the tree', left: 'Rotate the tree left', right: 'Rotate the tree right' },
  de: { hint: 'Zum Drehen am Baum ziehen', left: 'Baum nach links drehen', right: 'Baum nach rechts drehen' },
  es: { hint: 'Arrastra para girar el árbol', left: 'Girar el árbol a la izquierda', right: 'Girar el árbol a la derecha' },
}

const sessionGiftKey = 'atelier-hiver:opened-gift'

function readSessionGift(): number | null {
  try {
    const stored = sessionStorage.getItem(sessionGiftKey)
    const index = stored === null ? -1 : Number(stored)
    return Number.isInteger(index) && index >= 0 && index < gifts.length ? index : null
  } catch {
    return null
  }
}

const hohoho: Record<Language, string> = { fr: 'Ho Ho Ho, Joyeux Noël', en: 'Ho Ho Ho, Merry Christmas', de: 'Ho Ho Ho, Frohe Weihnachten', es: 'Ho Ho Ho, Feliz Navidad' }

function Santa({ language }: { language: Language }) {
  return <div className="pointer-events-none absolute top-0 left-0 z-10 flex w-[25%] max-w-40 flex-col items-center">
    <p className="relative rounded-2xl bg-white px-2.5 py-1.5 text-center text-xs font-bold leading-tight text-[#a80030] sm:text-sm">
      {hohoho[language]}
      <span aria-hidden="true" className="absolute -bottom-1 left-1/2 size-2.5 -translate-x-1/2 rotate-45 bg-white" />
    </p>
    <button type="button" onClick={playSanta} aria-label={hohoho[language]} className="pointer-events-auto w-full cursor-pointer rounded-2xl focus-visible:outline-2 focus-visible:outline-white active:scale-95">
    <svg aria-hidden="true" viewBox="0 0 140 270" className="mt-1 w-full"><defs><radialGradient id="s-red" cx=".4" cy=".3" r=".75"><stop offset="0" stopColor="#ff3b4e"/><stop offset=".6" stopColor="#c80a2c"/><stop offset="1" stopColor="#650012"/></radialGradient><radialGradient id="s-skin" cx=".5" cy=".4" r=".75"><stop offset="0" stopColor="#ffdcc4"/><stop offset=".6" stopColor="#eeaa8a"/><stop offset="1" stopColor="#b96a55"/></radialGradient><radialGradient id="s-fur" cx=".4" cy=".3" r=".75"><stop offset="0" stopColor="#ffffff"/><stop offset=".6" stopColor="#f4f1f2"/><stop offset="1" stopColor="#c3bbc2"/></radialGradient><radialGradient id="s-beard" cx=".5" cy=".2" r=".75"><stop offset="0" stopColor="#ffffff"/><stop offset=".6" stopColor="#f1eef1"/><stop offset="1" stopColor="#bdb6c0"/></radialGradient></defs><ellipse cx="70" cy="263" rx="56" ry="6" fill="#000" opacity=".3"/><path d="M38 190h29l-3 50H40zM73 190h29l-2 50H76z" fill="url(#s-red)"/><path d="M39 232h27v24q0 8-8 8H26q-6-10 6-14l8-3z" fill="#1d1a20"/><path d="M74 232h27l-1 15 8 3q12 4 6 14H82q-8 0-8-8z" fill="#1d1a20"/><circle cx="41" cy="233" r="6" fill="url(#s-fur)"/><circle cx="49" cy="235" r="6" fill="url(#s-fur)"/><circle cx="57" cy="235" r="6" fill="url(#s-fur)"/><circle cx="64" cy="233" r="6" fill="url(#s-fur)"/><circle cx="76" cy="233" r="6" fill="url(#s-fur)"/><circle cx="83" cy="235" r="6" fill="url(#s-fur)"/><circle cx="91" cy="235" r="6" fill="url(#s-fur)"/><circle cx="99" cy="233" r="6" fill="url(#s-fur)"/><path d="M104 112c34 2 40 50 24 76-16 12-32 0-34-20z" fill="#7a4a24"/><path d="M104 112q10 16 26 14" fill="none" stroke="#e8b64c" strokeWidth="3"/><path d="M28 202C20 150 34 96 70 96s50 54 42 106q-42 14-84 0z" fill="url(#s-red)"/><path d="M40 110C20 120 8 148 14 176l19-1c-1-18 5-30 17-40zM100 110c20 10 32 38 26 66l-19-1c1-18-5-30-17-40z" fill="url(#s-red)"/><ellipse cx="23" cy="186" rx="10" ry="12" fill="#1d1a20"/><ellipse cx="117" cy="186" rx="10" ry="12" fill="#1d1a20"/><circle cx="16" cy="175" r="5.5" fill="url(#s-fur)"/><circle cx="24" cy="177" r="5.5" fill="url(#s-fur)"/><circle cx="32" cy="175" r="5.5" fill="url(#s-fur)"/><circle cx="108" cy="175" r="5.5" fill="url(#s-fur)"/><circle cx="116" cy="177" r="5.5" fill="url(#s-fur)"/><circle cx="124" cy="175" r="5.5" fill="url(#s-fur)"/><path d="M70 120v82" stroke="url(#s-fur)" strokeWidth="12"/><circle cx="30" cy="202" r="6.5" fill="url(#s-fur)"/><circle cx="39" cy="205" r="6.5" fill="url(#s-fur)"/><circle cx="48" cy="207" r="6.5" fill="url(#s-fur)"/><circle cx="57" cy="208" r="6.5" fill="url(#s-fur)"/><circle cx="66" cy="209" r="6.5" fill="url(#s-fur)"/><circle cx="74" cy="209" r="6.5" fill="url(#s-fur)"/><circle cx="83" cy="208" r="6.5" fill="url(#s-fur)"/><circle cx="92" cy="207" r="6.5" fill="url(#s-fur)"/><circle cx="101" cy="205" r="6.5" fill="url(#s-fur)"/><circle cx="110" cy="202" r="6.5" fill="url(#s-fur)"/><path d="M30 164q40 12 80 0l1 15q-41 12-82 0z" fill="#17131a"/><rect x="59" y="166" width="22" height="19" rx="3" fill="none" stroke="#e8b64c" strokeWidth="4"/><ellipse cx="70" cy="66" rx="30" ry="32" fill="url(#s-skin)"/><circle cx="40" cy="62" r="8" fill="url(#s-fur)"/><circle cx="38" cy="72" r="8" fill="url(#s-fur)"/><circle cx="40" cy="82" r="8" fill="url(#s-fur)"/><circle cx="100" cy="62" r="8" fill="url(#s-fur)"/><circle cx="102" cy="72" r="8" fill="url(#s-fur)"/><circle cx="100" cy="82" r="8" fill="url(#s-fur)"/><path d="M40 72C34 94 40 104 46 108q-1 12 11 16 3 14 13 17 10-3 13-17 12-4 11-16c6-4 12-14 6-36-6 14-16 12-30 8-14 4-24 6-30-8z" fill="url(#s-beard)"/><path d="M50 96q2 16 10 24M70 98v32M90 96q-2 16-10 24M45 88q0 10 8 18M95 88q0 10-8 18" fill="none" stroke="#c9c2cc" strokeWidth="1.2" strokeLinecap="round"/><circle cx="51" cy="70" r="7" fill="#e8636b" opacity=".35"/><circle cx="89" cy="70" r="7" fill="#e8636b" opacity=".35"/><ellipse cx="58" cy="61" rx="4.6" ry="3" fill="#fff"/><circle cx="58" cy="61" r="2.4" fill="#2f6690"/><circle cx="58" cy="61" r="1.1" fill="#111"/><circle cx="59" cy="60" r=".7" fill="#fff"/><ellipse cx="82" cy="61" rx="4.6" ry="3" fill="#fff"/><circle cx="82" cy="61" r="2.4" fill="#2f6690"/><circle cx="82" cy="61" r="1.1" fill="#111"/><circle cx="83" cy="60" r=".7" fill="#fff"/><path d="M49 55q8-7 17-1M74 54q9-6 17 1" fill="none" stroke="#f7f5f7" strokeWidth="4" strokeLinecap="round"/><path d="M60 84q10 14 20 0z" fill="#7a1220"/><path d="M70 79C62 72 52 78 45 90c10 3 19 1 25-6 6 7 15 9 25 6-7-12-17-18-25-11z" fill="url(#s-fur)" stroke="#cfc8d1" strokeWidth=".8"/><ellipse cx="70" cy="73" rx="7.5" ry="7" fill="url(#s-skin)"/><circle cx="68" cy="71" r="2" fill="#fff" opacity=".45"/><path d="M39 44C40 14 62 2 86 8c24 7 34 30 34 52l-11 2c-3-16-7-24-15-28l8 12z" fill="url(#s-red)"/><circle cx="40" cy="45" r="6.5" fill="url(#s-fur)"/><circle cx="47" cy="41" r="6.5" fill="url(#s-fur)"/><circle cx="55" cy="39" r="6.5" fill="url(#s-fur)"/><circle cx="63" cy="38" r="6.5" fill="url(#s-fur)"/><circle cx="71" cy="38" r="6.5" fill="url(#s-fur)"/><circle cx="79" cy="39" r="6.5" fill="url(#s-fur)"/><circle cx="87" cy="40" r="6.5" fill="url(#s-fur)"/><circle cx="94" cy="43" r="6.5" fill="url(#s-fur)"/><circle cx="101" cy="46" r="6.5" fill="url(#s-fur)"/><circle cx="115" cy="62" r="6" fill="url(#s-fur)"/><circle cx="111" cy="68" r="6" fill="url(#s-fur)"/><circle cx="119" cy="68" r="6" fill="url(#s-fur)"/><circle cx="115" cy="71" r="6" fill="url(#s-fur)"/><circle cx="115" cy="66" r="8" fill="url(#s-fur)"/></svg>
    </button>
  </div>
}

function GiftScene({ language, label, starLit }: { language: Language; label: string; starLit: boolean }) {
  const [active, setActive] = useState(readSessionGift)
  const [angle, setAngle] = useState(.16)
  const drag = useRef<{ id: number; x: number; angle: number } | null>(null)
  const frame = useRef(0)
  const text = surprises[language]
  const rotation = rotationLabels[language]

  return <div className="relative mx-auto -mt-1 w-full max-w-[720px] lg:mt-0 lg:max-w-none">
    <div className="relative">
      <Tree label={label} opened={active === null ? [] : [active]} active={active} starLit={starLit} angle={angle} />
      <div aria-hidden="true" title={rotation.hint} className="absolute inset-x-[17%] top-[8%] bottom-[20%] touch-pan-y cursor-grab select-none active:cursor-grabbing"
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return
          drag.current = { id: event.pointerId, x: event.clientX, angle }
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={event => {
          const start = drag.current
          if (start?.id !== event.pointerId) return
          const next = start.angle + (event.clientX - start.x) * .012
          cancelAnimationFrame(frame.current)
          frame.current = requestAnimationFrame(() => setAngle(next))
        }}
        onLostPointerCapture={() => { drag.current = null }}
      />
      <Santa language={language} />
      {gifts.map(({ x, y, w, h }, i) => <button
        key={x}
        type="button"
        aria-label={`${text.gift} ${i + 1}`}
        disabled={active !== null && active !== i}
        aria-disabled={active === i || undefined}
        aria-controls="gift-surprise"
        title={`${text.gift} ${i + 1}`}
        onClick={() => {
          if (active !== null) return
          const stored = readSessionGift()
          if (stored !== null) {
            setActive(stored)
            return
          }
          setActive(i)
          try {
            sessionStorage.setItem(sessionGiftKey, String(i))
          } catch {
            // The current page still keeps the choice when browser storage is unavailable.
          }
        }}
        style={{ left: `${(x + w / 2) / 7}%`, top: `${(y + h / 3) / 6.3}%` }}
        className="absolute grid min-h-11 w-[12%] min-w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-xl text-[#ffffff] transition-shadow enabled:hover:shadow-[0_0_20px_#ffffff65] focus-visible:shadow-[0_0_20px_#ffffff65] disabled:cursor-not-allowed aria-disabled:cursor-default sm:aspect-square"
      />)}
    </div>
    <div className={`${active === null ? 'invisible' : ''} relative z-10 mx-auto -mt-1 mb-5 flex w-full max-w-md items-start gap-3 rounded-2xl border border-[#ff8fa3]/35 bg-[#23040f] px-3 py-3 text-[#ff8fa3] sm:-mt-3 sm:gap-4 sm:px-4 lg:mb-0`}>
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#4a0a1c]"><Symbol name="sparkle" size={18} /></span>
      <div id="gift-surprise" role="status" aria-atomic="true" className="min-w-0 flex-1">
        <p className="text-sm font-bold">{active === null ? text.title : `${text.gift} ${active + 1}`}</p>
        <p className="mt-0.5 text-sm leading-5 text-[#ffe3e8]">{active === null ? text.hint : text.notes[active]}</p>
      </div>
      <span aria-hidden="true" className="mt-0.5 shrink-0 rounded-full border border-[#ff8fa3]/30 px-2 py-1 text-xs font-semibold tabular-nums">{active === null ? '0/1' : '1/1'}</span>
    </div>
  </div>
}

function LanguageSelect({ value, onChange }: { value: Language; onChange: (value: Language) => void }) {
  return <label className="relative inline-flex w-fit items-center text-[#ff8fa3]">
    <svg aria-hidden="true" className="pointer-events-none absolute left-3.5 size-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18" />
    </svg>
    <select aria-label={translations[value].language} value={value} onChange={event => onChange(event.currentTarget.value as Language)} className="min-h-11 cursor-pointer appearance-none rounded-full border border-[#ff8fa3]/45 bg-[#2c0612] pr-9 pl-10 text-sm font-semibold text-[#ff8fa3] transition-colors hover:border-[#ff8fa3] hover:bg-[#4a0a1c]">
      {languages.map(code => <option key={code} value={code} lang={code}>{translations[code].name}</option>)}
    </select>
    <svg aria-hidden="true" className="pointer-events-none absolute right-3.5 size-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="m4 6 4 4 4-4" /></svg>
  </label>
}

function WelcomeForm({ text, onOpen }: { text: (typeof translations)[Language]; onOpen: (name: string) => void }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const input = event.currentTarget.elements.namedItem('visitorName') as HTMLInputElement
    const name = input.value.trim().replace(/\s+/g, ' ')
    if (!name) {
      input.setCustomValidity(text.invalid)
      input.reportValidity()
      return
    }
    onOpen(name)
  }

  return <section aria-labelledby="welcome-title" className="relative z-30 mx-auto grid w-[min(100%-2.5rem,35rem)] flex-1 place-items-center py-10 sm:py-14">
    <div className="w-full rounded-[2rem] border border-[#ff8fa3]/30 bg-[#23040f] px-6 py-8 text-center shadow-[0_24px_90px_#05000299] sm:px-12 sm:py-12">
      <div className="mx-auto mb-5 grid size-16 place-items-center rounded-full border border-[#ff2d55]/55 bg-[#243b50] text-[#ff2d55] ring-4 ring-[#ff2d55]/10">
        <Symbol name="snow" size={30} />
      </div>
      <h1 id="welcome-title" className="font-display text-[clamp(2.65rem,8vw,4rem)] leading-[.94] font-medium text-[#fff] neon-text">{text.welcome}</h1>
      <p className="mx-auto mt-4 max-w-[22rem] text-base leading-6 text-[#ffe3e8]">{text.prompt}</p>
      <form className="mx-auto mt-7 grid max-w-xs gap-3 text-left" onSubmit={submit}>
        <label htmlFor="visitor-name" className="text-sm font-semibold text-[#fff5f7]">{text.field}</label>
        <input id="visitor-name" name="visitorName" type="text" autoComplete="name" required maxLength={60} onChange={event => event.currentTarget.setCustomValidity('')} className="min-h-12 w-full rounded-xl border border-[#ff8fa3]/60 bg-[#14020a] px-4 text-base text-[#fff5f7] focus-visible:outline-[#ff2d55]" />
        <button type="submit" className="neon-btn mt-2 flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-[#c8002f] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#e0083a] focus-visible:outline-[#ff2d55]">
          {text.open}
          <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h15m-6-6 6 6-6 6" /></svg>
        </button>
      </form>
    </div>
  </section>
}

export default function App() {
  const [language, setLanguage] = useState<Language>('fr')
  const [visitor, setVisitor] = useState(() => (new URLSearchParams(window.location.search).get('nom') ?? '').trim().slice(0, 60))
  const moving = true
  const [starLit, setStarLit] = useState(false)
  const [reduced, setReduced] = useState(false)
  useEffect(() => () => { stopJingle(); stopSanta() }, [])
  const greeting = useRef<HTMLHeadingElement>(null)
  const text = translations[language]
  useEffect(() => {
    document.documentElement.lang = language
    document.title = `${visitor ? `${text.heading}${text.exclamation}` : text.welcome} — L’Atelier d’Hiver`
  }, [language, text, visitor])
  useEffect(() => {
    if (visitor) greeting.current?.focus()
  }, [visitor])
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(preference.matches)
    sync()
    preference.addEventListener('change', sync)
    return () => preference.removeEventListener('change', sync)
  }, [])

  return <main className="relative isolate flex min-h-svh flex-col overflow-hidden bg-[#14020a] text-[#fff5f7]">
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_71%_50%,#5c0b22_0%,#350614_36%,#22030d_63%,#0f0107_100%)]" />
    <Snow moving={moving} />
    {!visitor ? <WelcomeForm text={text} onOpen={setVisitor} /> : <section className="relative z-10 mx-auto grid w-[min(100%-2.5rem,1240px)] flex-1 items-center lg:w-[min(100%-8rem,1240px)] lg:grid-cols-[minmax(0,.86fr)_minmax(0,1.14fr)]">
      <div className="relative z-10 pt-12 text-center sm:pt-14 lg:pt-0 lg:text-left">
        <div className="mb-5 flex items-center justify-center gap-3 text-sm font-semibold tracking-[.22em] text-[#ff2d55] uppercase lg:mb-7 lg:justify-start"><span className="h-px w-8 bg-[#ff2d55]" /> {text.eyebrow}</div>
        <h1 ref={greeting} tabIndex={-1} className={`font-display leading-[.9] font-medium tracking-[-.035em] ${language === 'fr' ? 'text-[clamp(3.5rem,10vw,6.2rem)] lg:text-[clamp(4.6rem,7.2vw,6.8rem)]' : 'text-[clamp(2.85rem,8vw,6rem)] lg:text-[clamp(3.6rem,5.5vw,5.6rem)]'}`}>{text.heading},<br />{' '}<em className="font-normal wrap-anywhere text-[#fff] neon-text"><bdi>{visitor}</bdi>{text.exclamation}</em></h1>
        <p className="mx-auto mt-6 max-w-[23rem] text-base leading-7 text-[#ffe3e8] lg:mx-0 lg:mt-8 lg:text-[17px]">{text.message}</p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:mt-9 lg:justify-start">
          <StarSwitch language={language} lit={starLit} onToggle={() => {
            if (starLit) stopJingle()
            else playJingle()
            setStarLit(!starLit)
          }} />
        </div>
      </div>
      <GiftScene label={text.tree} language={language} starLit={starLit} />
    </section>}
    <Snow moving={moving} front />
    <footer className="relative z-30 mx-auto flex w-[min(100%-2.5rem,1320px)] flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-[#ff8fa3]/25 py-5 text-sm text-[#ffd0d9] sm:w-[min(100%-6rem,1320px)] sm:py-6">
      <LanguageSelect value={language} onChange={setLanguage} />
      <span className="font-display text-lg italic text-[#ff8fa3]">{text.footer}</span>
    </footer>
  </main>
}
