import type { ReactNode } from 'react'

/** One flat drawing for each month, made from what the learner works with in that month. Colours come from [data-month]. */
const ART: Record<number, ReactNode> = {
  // The Kali terminal
  1: <><rect className="w" x="20" y="22" width="200" height="136" rx="14" /><path className="p" d="M20 50V36a14 14 0 0 1 14-14h172a14 14 0 0 1 14 14v14z" /><g className="d"><circle cx="38" cy="36" r="5" /><circle cx="54" cy="36" r="5" /><circle cx="70" cy="36" r="5" /></g><path className="ld" d="M42 72l18 16-18 16" /><rect className="d" x="74" y="98" width="38" height="10" /><rect className="m" x="42" y="122" width="96" height="10" rx="5" /><rect className="m" x="42" y="138" width="60" height="8" rx="4" /><rect className="d" x="150" y="68" width="48" height="44" rx="6" /><path className="lp" d="M160 98l10-14 9 8 10-16" /></>,
  // A scan that looks into the ports of one machine
  2: <><path className="lp" d="M46 46h60M46 134h60M46 46v88" /><rect className="p" x="18" y="24" width="56" height="40" rx="8" /><rect className="p" x="18" y="114" width="56" height="40" rx="8" /><path className="lw" style={{ strokeWidth: 20 }} d="M186 128l32 32" /><circle className="d" cx="146" cy="86" r="58" /><circle className="lw" cx="146" cy="86" r="58" /><rect className="p" x="114" y="60" width="64" height="13" rx="4" /><rect className="m" x="114" y="80" width="64" height="13" rx="4" /><rect className="w" x="114" y="100" width="64" height="13" rx="4" /></>,
  // A web form with a lock
  3: <><rect className="w" x="18" y="20" width="180" height="134" rx="14" /><path className="d" d="M18 50V34a14 14 0 0 1 14-14h152a14 14 0 0 1 14 14v16z" /><rect className="p" x="62" y="29" width="120" height="12" rx="6" /><circle className="p" cx="38" cy="35" r="6" /><rect className="t" x="38" y="68" width="92" height="20" rx="5" /><rect className="t" x="38" y="98" width="72" height="20" rx="5" /><path className="ld" style={{ strokeWidth: 13 }} d="M152 110V92a23 23 0 0 1 46 0v18" /><rect className="p" x="134" y="106" width="82" height="60" rx="12" /><circle className="d" cx="175" cy="131" r="9" /><path className="d" d="M170 134h10l4 18h-18z" /></>,
  // A model that separates normal traffic from attacks
  4: <><rect className="d" x="18" y="18" width="204" height="144" rx="14" /><path className="lw" style={{ strokeWidth: 8 }} d="M44 146C96 138 82 78 128 74s50-22 62-46" /><g className="p"><circle cx="50" cy="48" r="11" /><circle cx="84" cy="38" r="11" /><circle cx="116" cy="50" r="11" /><circle cx="60" cy="82" r="11" /><circle cx="46" cy="114" r="11" /><circle cx="152" cy="36" r="11" /></g><g className="w"><rect x="122" y="96" width="20" height="20" rx="3" /><rect x="162" y="78" width="20" height="20" rx="3" /><rect x="154" y="122" width="20" height="20" rx="3" /><rect x="190" y="104" width="20" height="20" rx="3" /><rect x="112" y="130" width="20" height="20" rx="3" /></g></>,
  // A chatbot behind a shield
  5: <><path className="w" d="M34 20h148a16 16 0 0 1 16 16v74a16 16 0 0 1-16 16H84l-34 30v-30H34a16 16 0 0 1-16-16V36a16 16 0 0 1 16-16z" /><rect className="t" x="40" y="44" width="76" height="12" rx="6" /><rect className="t" x="40" y="68" width="56" height="12" rx="6" /><rect className="t" x="40" y="92" width="66" height="12" rx="6" /><path className="p" d="M172 52l46 16v36c0 30-20 48-46 58-26-10-46-28-46-58V68z" /><path className="ld" d="M150 106l16 16 28-32" /></>,
  // A test question aimed at the target
  6: <><circle className="w" cx="154" cy="92" r="70" /><circle className="m" cx="154" cy="92" r="50" /><circle className="w" cx="154" cy="92" r="30" /><circle className="m" cx="154" cy="92" r="12" /><path className="p" d="M28 24h84a12 12 0 0 1 12 12v40a12 12 0 0 1-12 12h-6l26 26-54-26H28a12 12 0 0 1-12-12V36a12 12 0 0 1 12-12z" /><path className="ld" d="M42 44l14 12-14 12M70 69h26" /></>,
  // Three finished projects
  7: <><rect className="p" x="18" y="112" width="66" height="50" rx="6" /><rect className="w" x="87" y="82" width="66" height="80" rx="6" /><rect className="p" x="156" y="52" width="66" height="110" rx="6" /><path className="ld" d="M34 140h8l7-14 9 22 6-8h6" /><path className="ld" d="M104 108l12 11-12 11M124 131h13" /><path className="ld" d="M172 84h34M172 104h34M172 124h20" /><path className="lw" d="M189 52V14" /><path className="w" d="M189 10l34 12-34 14z" /></>,
  // The badge of the first job
  8: <><path className="lp" style={{ strokeWidth: 14 }} d="M84 8l36 44 36-44" /><rect className="w" x="50" y="46" width="140" height="120" rx="14" /><rect className="d" x="104" y="56" width="32" height="9" rx="4" /><circle className="m" cx="88" cy="98" r="15" /><path className="m" d="M64 142c0-18 10-26 24-26s24 8 24 26z" /><rect className="t" x="124" y="86" width="50" height="11" rx="5" /><rect className="t" x="124" y="106" width="36" height="11" rx="5" /><circle className="p" cx="182" cy="150" r="24" /><path className="ld" d="M171 150l8 8 14-16" /></>,
}
export const Art = ({ month }: { month: number }) => <svg className="art" viewBox="0 0 240 180" aria-hidden="true">{ART[month]}</svg>
/** The drawing on its own coloured field. */
export const Tile = ({ month }: { month: number }) => <span className="tile" data-month={month}><Art month={month} /></span>

const ICONS: Record<string, string> = {
  Home: 'M3.5 10.5L12 3.5l8.5 7V20h-6v-6h-5v6h-6z', Roadmap: 'M9 5L3.5 7.5V19L9 16.5l6 2.5 5.5-2.5V5L15 7.5zM9 5v11.5M15 7.5V19',
  Lesson: 'M12 6.5C10 5 7 4.5 3.5 4.5v13C7 17.5 10 18 12 19.5c2-1.5 5-2 8.5-2v-13C17 4.5 14 5 12 6.5zM12 6.5v13', Projects: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',
  Notes: 'M5 4h14v11l-5 5H5zM14 20v-5h5M9 9h6', Resources: 'M5 7l4 4-4 4M12 17h7', Jobs: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
  Settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5', Help: 'M9 9a3 3 0 1 1 4 2.8c-.7.3-1 .8-1 1.7M12 17h.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', More: 'M5 7h14M5 12h14M5 17h14',
}
export const Icon = ({ name }: { name: string }) => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[name]} /></svg>
