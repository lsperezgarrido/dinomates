import type { CustomDino } from './store';

// Animales prehistóricos dibujados en SVG, todos mirando a la derecha
export type Habitat = 'sea' | 'land' | 'sky';
export interface Species {
  name: string; habitat: Habitat; meat: boolean; art: string;
  size: number; fact: string; eye: [number, number]; color: string; hex: string;
  omni: boolean; wing: boolean;
}

const eye = (x: number, y: number) =>
  `<circle cx="${x}" cy="${y}" r="6" fill="#fff"/><circle cx="${x + 1.5}" cy="${y + .5}" r="3.5" fill="#213744"/><circle cx="${x + 3}" cy="${y - 1}" r="1.2" fill="#fff"/>`;
const leg = (x: number, y: number, h: number, c: string, w = 16) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2.4}" fill="${c}"/>`;
const body = (x: number, y: number, rx: number, ry: number, c: string) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
const path = (d: string, c: string) => `<path d="${d}" fill="${c}"/>`;
const line = (d: string, c = '#213744', w = 3) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const teeth = (x: number, y: number, n: number) =>
  path(`M${x} ${y}` + 'l4 7 4-7'.repeat(n) + 'z', '#fff');

type Base = Pick<Species, 'name' | 'habitat' | 'meat' | 'art'>;
const BASE: Base[] = [
  { name: 'Mosasaurus', habitat: 'sea', meat: true, art:
    path('M62 66Q36 62 22 34Q16 62 30 76Q14 92 16 120Q38 100 62 90z', '#256d9e') +
    path('M50 68Q80 40 128 50L190 68Q196 74 186 77L140 80L182 90Q184 99 170 100Q130 110 96 100Q66 94 50 86z', '#2f86bd') +
    path('M62 87Q96 106 140 98L178 94Q150 108 112 106Q80 104 62 87z', '#d7f0f7') +
    path('M100 96Q96 126 74 134Q80 112 82 94z', '#256d9e') + path('M140 96Q142 120 126 130Q124 112 122 98z', '#256d9e') +
    line('M70 60l6-8 5 7 7-9 5 8 8-8 4 8', '#256d9e', 4) +
    teeth(148, 79, 4) + teeth(146, 83, 4).replace(/l4 7 4-7/g, 'l4-6 4 6') + eye(138, 64) },
  { name: 'Tiranosaurio', habitat: 'land', meat: true, art:
    path('M72 70Q36 74 6 54Q30 104 82 104z', '#5a9e48') + leg(70, 96, 46, '#4b873b', 20) +
    body(90, 84, 36, 30, '#5a9e48') + path('M96 66Q104 30 126 20L178 22Q192 30 188 52L142 56L182 62Q180 76 160 76L126 72L118 96z', '#5a9e48') +
    leg(94, 98, 46, '#5a9e48', 22) + body(111, 135, 17, 7, '#5a9e48') + line('M116 78l14 8 6-4', '#4b873b', 6) +
    teeth(146, 54, 5) + eye(142, 35) },
  { name: 'Triceratops', habitat: 'land', meat: false, art:
    path('M55 78Q26 84 8 108Q40 112 62 102z', '#e08a3c') + leg(54, 100, 38, '#c9752c') + leg(114, 100, 38, '#c9752c') +
    body(88, 90, 48, 32, '#e08a3c') + leg(72, 104, 36, '#e08a3c', 18) + leg(100, 104, 36, '#e08a3c', 18) +
    body(138, 68, 25, 38, '#c9752c') + path('M136 66Q150 50 168 66L190 92Q184 106 168 100L140 96z', '#e08a3c') +
    path('M146 60Q158 28 184 22Q168 42 160 68z', '#fff1cf') + path('M158 66Q176 46 196 46Q178 58 168 76z', '#fff1cf') +
    path('M174 80l8-16 6 22z', '#fff1cf') + eye(155, 76) + line('M170 97l14-4') },
  { name: 'Estegosaurio', habitat: 'land', meat: false, art:
    path('M42 80l2-26 18 18 8-36 20 28 14-40 16 38 18-28 6 36z', '#e8643c') +
    path('M52 82Q24 84 8 100Q36 112 62 108z', '#8aa83e') + line('M14 100l-8-16M26 98l-4-18', '#fff1cf', 6) +
    leg(56, 106, 34, '#728e2e') + leg(118, 108, 32, '#728e2e') + body(92, 92, 50, 32, '#8aa83e') +
    leg(74, 108, 32, '#8aa83e', 18) + leg(104, 108, 32, '#8aa83e', 18) +
    path('M128 80Q152 82 162 96Q182 94 188 108Q186 122 168 120Q148 120 126 108z', '#8aa83e') + eye(173, 105) + line('M175 115h10') },
  { name: 'Braquiosaurio', habitat: 'land', meat: false, art:
    path('M52 88Q22 92 6 126Q36 114 66 110z', '#7b78c9') + leg(52, 104, 38, '#6562ad') + leg(108, 90, 52, '#6562ad') +
    body(84, 98, 42, 27, '#7b78c9') + path('M94 82Q128 66 142 18Q150 4 170 8Q190 12 188 26Q184 34 164 32Q158 80 118 112z', '#7b78c9') +
    leg(68, 108, 34, '#7b78c9', 18) + leg(96, 102, 40, '#7b78c9', 18) + eye(166, 18) + line('M172 27q8 2 13-3') },
  { name: 'Pteranodon', habitat: 'sky', meat: true, art:
    path('M88 80Q60 20 6 18Q36 40 30 62Q52 60 54 82Q72 78 86 98z', '#b4543f') +
    path('M112 80Q126 36 172 6Q160 34 172 48Q150 54 154 74Q134 72 122 96z', '#9c4534') +
    body(100, 90, 28, 17, '#d66a4f') + line('M86 102l-8 24M100 106l-2 22', '#9c4534', 5) +
    path('M118 84Q126 62 144 60L112 36L154 54Q162 56 164 64L198 82L156 80Q142 90 122 96z', '#d66a4f') + eye(148, 66) + line('M162 74l30 8', '#213744', 2) },
  { name: 'Velociraptor', habitat: 'land', meat: true, art:
    path('M74 74Q40 72 4 46l6 16L2 60Q34 98 78 96z', '#c99a2e') + line('M80 94l-12 22 12 22h12', '#a77f1f', 9) +
    body(94, 84, 30, 20, '#c99a2e') + path('M108 72Q122 38 142 34Q160 30 168 42L196 52Q196 60 184 62L156 62Q142 64 132 92z', '#c99a2e') +
    line('M102 94l-4 22 18 22h12', '#c99a2e', 11) + line('M116 136l6-10', '#fff1cf', 4) +
    line('M120 86l20 10 10-6', '#a77f1f', 6) + line('M62 74l10 14M80 66l8 18M96 66l4 16', '#7d5a12', 5) +
    teeth(164, 61, 3) + eye(150, 44) },
  { name: 'Anquilosaurio', habitat: 'land', meat: false, art:
    path('M48 94Q30 96 18 104L52 112z', '#a9825a') + body(18, 102, 15, 12, '#7d5c3b') +
    leg(52, 110, 30, '#8d6a46') + leg(122, 110, 30, '#8d6a46') + leg(70, 114, 26, '#a9825a', 18) + leg(104, 114, 26, '#a9825a', 18) +
    path('M40 112Q40 62 96 62Q148 62 150 112Q100 128 40 112z', '#a9825a') +
    path('M52 80l-4-18 16 8zM74 66l4-20 12 18zM104 63l12-18 4 22zM130 74l18-12-6 22z', '#fff1cf') +
    body(76, 86, 8, 6, '#7d5c3b') + body(104, 82, 8, 6, '#7d5c3b') + body(92, 102, 8, 6, '#7d5c3b') + body(124, 98, 8, 6, '#7d5c3b') +
    path('M142 92Q158 80 178 94Q196 102 190 116Q180 126 144 118z', '#c39b6f') + path('M152 88l2-16 12 18z', '#fff1cf') + eye(168, 100) + line('M176 115h11') },
  { name: 'Espinosaurio', habitat: 'land', meat: true, art:
    path('M44 82Q52 8 94 12Q134 14 134 82z', '#e4574d') + line('M62 74l-4-40M82 70l-1-52M101 70l3-50M118 74l9-36', '#a83830') +
    path('M60 82Q30 88 4 74Q26 114 70 110z', '#3f9e8c') + leg(66, 102, 38, '#328273') + body(90, 92, 42, 24, '#3f9e8c') +
    path('M112 82Q130 56 148 58L196 74Q200 84 188 85L152 84Q144 90 132 108z', '#3f9e8c') +
    leg(92, 104, 38, '#3f9e8c', 20) + body(106, 135, 16, 7, '#3f9e8c') + line('M122 98l14 12 8-3', '#328273', 6) +
    teeth(160, 84, 4) + eye(148, 68) },
  { name: 'Parasaurolofus', habitat: 'land', meat: false, art:
    path('M60 76Q30 76 4 100Q38 108 68 104z', '#d9709a') + leg(66, 102, 38, '#bd5a82') + leg(112, 100, 40, '#bd5a82', 12) +
    body(90, 88, 40, 27, '#d9709a') + line('M156 44Q132 12 96 20', '#f0a13a', 12) +
    path('M110 76Q124 38 150 34Q168 32 174 46L194 58Q194 70 178 70L156 66Q148 90 126 102z', '#d9709a') +
    leg(84, 104, 36, '#d9709a', 20) + eye(160, 47) + line('M176 63h14') },
  { name: 'Plesiosaurio', habitat: 'sea', meat: true, art:
    path('M50 90Q28 88 8 70Q20 104 56 110z', '#4fae9a') + path('M70 108Q60 134 34 140Q46 120 52 102z', '#3c8f7e') +
    path('M114 108Q120 136 100 146Q98 124 94 108z', '#3c8f7e') + body(86, 96, 44, 25, '#4fae9a') +
    path('M110 82Q138 74 138 44Q138 16 164 16Q190 16 192 32Q188 42 162 40Q164 98 122 114z', '#4fae9a') +
    body(86, 108, 30, 9, '#d7f4ec') + eye(168, 26) + line('M174 36q9 1 14-4') },
  { name: 'Diplodocus', habitat: 'land', meat: false, art:
    line('M60 98Q28 96 4 132', '#5c9bd1', 9) + leg(58, 106, 34, '#4681b5') + leg(108, 106, 34, '#4681b5') +
    body(88, 100, 38, 22, '#5c9bd1') + line('M112 94Q146 82 176 44', '#5c9bd1', 17) + body(180, 42, 16, 10, '#5c9bd1') +
    leg(72, 108, 32, '#5c9bd1') + leg(94, 108, 32, '#5c9bd1') + eye(182, 39) },
  { name: 'Paquicefalosaurio', habitat: 'land', meat: false, art:
    path('M70 78Q38 78 8 62Q32 104 76 104z', '#9a7bb8') + leg(72, 100, 40, '#7f6299') + body(92, 88, 32, 25, '#9a7bb8') +
    path('M106 76Q116 54 134 50L184 70Q186 84 170 86L144 82Q136 90 124 106z', '#9a7bb8') +
    path('M130 56Q132 20 160 28Q178 36 172 62Q150 68 130 56z', '#f2c14e') +
    path('M130 56l-10-2 8-8zM132 44l-9-7 12-2z', '#fff1cf') + leg(94, 100, 42, '#9a7bb8', 18) + body(108, 137, 15, 6, '#9a7bb8') +
    line('M118 88l12 10 7-3', '#7f6299', 6) + eye(156, 68) + line('M170 80h11') },
  { name: 'Giganotosaurio', habitat: 'land', meat: true, art:
    path('M72 70Q36 74 6 54Q30 104 82 104z', '#6f8fb0') + leg(70, 96, 46, '#5c7a99', 20) +
    body(90, 84, 36, 30, '#6f8fb0') + path('M96 66Q104 38 126 30L192 36Q200 46 192 58L142 60L186 66Q184 78 160 78L126 74L118 96z', '#6f8fb0') +
    leg(94, 98, 46, '#6f8fb0', 22) + body(111, 135, 17, 7, '#6f8fb0') + line('M116 80l16 6 6-4', '#5c7a99', 6) +
    line('M58 66l6 16M76 60l5 18M94 58l4 16', '#3f5870', 5) + teeth(150, 59, 5) + eye(142, 42) },
  { name: 'Carnotauro', habitat: 'land', meat: true, art:
    path('M72 70Q36 74 6 58Q30 104 82 104z', '#d0583a') + leg(70, 96, 46, '#b04528', 20) +
    body(90, 84, 36, 30, '#d0583a') + path('M96 66Q102 32 124 26L172 30Q188 36 186 58L144 62Q150 74 130 76L118 96z', '#d0583a') +
    path('M126 28l-6-20 14 14zM146 28l4-20 8 18z', '#fff1cf') + leg(94, 98, 46, '#d0583a', 22) + body(111, 135, 17, 7, '#d0583a') +
    line('M118 82l8 4', '#b04528', 5) + path('M150 60q4 8 8 0 4 8 8 0 4 8 8 0z', '#fff') + eye(140, 40) },
  { name: 'Megalodón', habitat: 'sea', meat: true, art:
    path('M8 28Q40 50 64 80L86 90L64 100Q40 130 8 134Q24 82 8 28z', '#5f7a8f') +
    path('M46 82Q80 40 140 52Q178 58 198 84Q152 80 122 100Q80 110 46 82z', '#7b93a8') +
    path('M70 98Q120 114 194 88Q152 102 120 102Q94 106 70 98z', '#eef6fa') +
    path('M96 58L114 14L134 54z', '#5f7a8f') + path('M108 100L88 132L132 106z', '#5f7a8f') +
    line('M128 70q4 8 0 16M138 70q4 8 0 16M148 71q4 8 0 16', '#5f7a8f', 3) +
    teeth(158, 88, 5) + eye(164, 70) },
  { name: 'Dunkleosteus', habitat: 'sea', meat: true, art:
    path('M40 80L6 52Q12 80 6 108z', '#5c7a4f') + body(76, 80, 54, 28, '#6c8a5b') +
    path('M62 54L80 28L100 54z', '#5c7a4f') + path('M70 106L58 130L100 108z', '#5c7a4f') +
    path('M98 56Q132 36 178 58Q198 80 178 104Q132 118 98 104z', '#b9774a') +
    line('M112 62Q150 50 176 66M110 98Q150 108 174 98', '#8a5430', 4) +
    path('M150 84l6 12 6-12 6 12 6-12', '#fff') + line('M148 84Q172 88 190 82', '#213744', 3) + eye(148, 72) },
  { name: 'Mamut', habitat: 'land', meat: false, art:
    leg(42, 100, 38, '#5e3a25', 22) + leg(112, 100, 38, '#5e3a25', 22) + body(84, 78, 52, 40, '#7b4d33') +
    leg(64, 104, 34, '#7b4d33', 22) + leg(92, 104, 34, '#7b4d33', 22) +
    path('M36 70Q26 78 30 96Q22 80 34 66z', '#5e3a25') + body(140, 68, 30, 36, '#7b4d33') +
    path('M112 40Q140 14 164 40L168 50Q140 36 114 52z', '#5e3a25') + body(124, 70, 10, 15, '#5e3a25') +
    path('M158 82Q198 86 190 128Q184 136 178 128Q184 104 154 98z', '#7b4d33') +
    path('M150 98Q184 122 156 132Q170 116 148 104z', '#fff1cf') + eye(152, 62) },
];

// ---- Segunda tanda de animales ----
const recolor = (art: string, map: Record<string, string>) =>
  Object.entries(map).reduce((s, [from, to]) => s.split(from).join(to), art);
const TAIL = 'M72 70Q36 74 6 54Q30 104 82 104z';
const biped = (c: string, d: string, head: string, deco = '', tail = TAIL) =>
  path(tail, c) + leg(70, 96, 46, d, 20) + body(90, 84, 36, 30, c) + path(head, c) +
  leg(94, 98, 46, c, 22) + body(111, 135, 17, 7, c) + deco;
const dot = (x: number, y: number, c: string, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const TRI_TAIL = (c: string) => path('M55 86Q30 92 12 112Q42 116 62 104z', c);

const EXTRA: Base[] = [
  { name: 'Alosaurio', habitat: 'land', meat: true, art: biped('#c4873a', '#a56d28',
    'M96 66Q104 34 126 28L184 32Q196 42 188 58L142 60L182 66Q180 78 158 78L126 74L118 96z',
    path('M122 30l6-12 8 10zM138 28l8-12 6 12z', '#7a4a14') + line('M116 80l16 6 6-4', '#a56d28', 6) +
    line('M58 66l6 16M76 60l5 18M94 58l4 16', '#7a4a14', 5) + teeth(148, 59, 5) + eye(142, 40)) },
  { name: 'Dilofosaurio', habitat: 'land', meat: true, art: biped('#4fb37a', '#3c9262',
    'M98 70Q104 38 126 32L178 38Q192 48 184 60L142 62L176 68Q174 78 156 78L126 74L116 96z',
    path('M124 32Q130 6 150 14L152 34z', '#e0555e') + path('M142 34Q150 10 166 22L162 40z', '#c93e48') +
    line('M116 82l14 8 6-4', '#3c9262', 6) + dot(70, 80, '#2e7a4f') + dot(86, 96, '#2e7a4f') + dot(104, 82, '#2e7a4f') +
    teeth(148, 61, 4) + eye(144, 44)) },
  { name: 'Compsognathus', habitat: 'land', meat: true, art:
    path('M76 82Q38 70 4 84Q40 100 84 94z', '#b9a14a') + leg(82, 92, 44, '#9a8438', 12) + body(92, 82, 28, 18, '#b9a14a') +
    leg(98, 92, 44, '#b9a14a', 12) + path('M106 76Q112 50 126 42Q136 30 156 36L182 46Q184 54 166 56L142 58Q130 66 120 90z', '#b9a14a') +
    line('M112 86l14 8 6-4', '#9a8438', 5) + line('M60 82l2 8M72 84l2 8', '#7a6a28', 3) + teeth(152, 56, 4) + eye(146, 44) },
  { name: 'Gallimimus', habitat: 'land', meat: false, art:
    path('M72 72Q34 56 4 74Q40 86 80 84z', '#e08a6c') + line('M92 92l-4 22-6 24', '#c26f52', 12) + line('M106 92l8 22-4 24', '#e08a6c', 12) +
    line('M82 138h-14M110 138h16', '#c26f52', 5) + body(96, 76, 32, 22, '#e08a6c') +
    path('M112 66Q130 40 142 24Q146 14 156 18L160 30Q150 36 140 62L128 88z', '#e08a6c') +
    body(158, 22, 11, 8, '#e08a6c') + path('M164 20L190 26L166 31z', '#f4c242') + eye(156, 20) },
  { name: 'Oviraptor', habitat: 'land', meat: false, art: biped('#6e9bd6', '#4f7cb8',
    'M110 72Q116 44 134 40L170 38Q184 44 180 58Q184 64 168 66L140 66Q128 72 124 92z',
    path('M130 42Q140 10 166 22Q162 34 150 40z', '#f26d5a') + path('M172 52l14 6-16 6z', '#f4c242') +
    path('M98 80Q76 96 66 122L98 106z', '#3f6fb0') + eye(152, 52)) },
  { name: 'Deinonychus', habitat: 'land', meat: true, art:
    recolor(BASE[6].art, { '#c99a2e': '#b4523c', '#a77f1f': '#8c3d2b', '#7d5a12': '#3d1a10' }) +
    path('M134 40l-8-16 12 8 2-14 8 14z', '#2f7fc0') + path('M62 72l-16-10 -2 14z', '#2f7fc0') },
  { name: 'Terizinosaurio', habitat: 'land', meat: false, art:
    leg(70, 100, 40, '#4a7a48', 22) + path('M56 88Q34 92 18 112Q48 116 70 102z', '#5d8f5a') + leg(98, 102, 38, '#5d8f5a', 22) +
    body(88, 82, 44, 34, '#5d8f5a') + body(94, 92, 28, 20, '#a8cf9f') +
    path('M108 68Q128 50 138 30Q144 18 158 22L162 34Q154 42 146 66L130 94z', '#5d8f5a') +
    path('M146 28Q160 14 180 24L192 34Q188 44 176 42L154 40z', '#5d8f5a') +
    line('M112 84Q148 98 164 126', '#4a7a48', 10) + line('M164 126l10 18M168 122l16 12M160 128l4 20', '#fff1cf', 4) + eye(166, 28) },
  { name: 'Iguanodón', habitat: 'land', meat: false, art: biped('#8aa84a', '#6f8a38',
    'M108 74Q118 44 140 40L178 44Q198 50 194 66Q188 78 168 76L146 74Q140 86 126 98z',
    line('M116 84l12 12', '#6f8a38', 8) + path('M118 90l24 4-20 12z', '#fff1cf') + line('M176 68h14', '#213744', 3) + eye(160, 54),
    'M72 72Q36 74 4 56Q30 106 82 106z') },
  { name: 'Protoceratops', habitat: 'land', meat: false, art:
    TRI_TAIL('#c9a15a') + leg(54, 100, 36, '#a9803a') + leg(114, 100, 36, '#a9803a') + body(88, 94, 46, 28, '#c9a15a') +
    leg(72, 106, 32, '#c9a15a', 18) + leg(100, 106, 32, '#c9a15a', 18) + body(136, 70, 26, 32, '#a9803a') +
    path('M134 70Q150 56 168 70L188 94Q182 106 166 100L140 98z', '#c9a15a') + path('M170 90l16 4-8 8z', '#fff1cf') +
    eye(155, 78) + line('M168 100l14-4') },
  { name: 'Estiracosaurio', habitat: 'land', meat: false, art:
    TRI_TAIL('#d9a441') + leg(54, 100, 38, '#b88a2e') + leg(114, 100, 38, '#b88a2e') + body(88, 92, 48, 32, '#d9a441') +
    leg(72, 104, 36, '#d9a441', 18) + leg(100, 104, 36, '#d9a441', 18) + body(138, 68, 26, 36, '#c0552f') +
    path('M120 54l-14-20 18 8zM126 42l-8-26 14 18zM138 36l0-28 10 24zM152 38l10-24 4 26zM162 48l20-16-6 24z', '#fff1cf') +
    path('M136 66Q150 52 168 68L190 94Q184 106 168 100L140 96z', '#d9a441') + path('M174 82l14-28 4 30z', '#fff1cf') +
    eye(155, 76) + line('M170 97l14-4') },
  { name: 'Kentrosaurio', habitat: 'land', meat: false, art:
    path('M46 82l-4-26 14 20zM64 72l-2-34 14 28zM84 66l0-34 14 30zM104 70l6-30 10 30z', '#c0552f') +
    path('M52 82Q24 84 8 100Q36 112 62 108z', '#c4a35a') + path('M30 100l-24-14 24 8zM20 108l-18 0 20 10z', '#fff1cf') +
    leg(56, 106, 34, '#a8873f') + leg(118, 108, 32, '#a8873f') + body(92, 92, 50, 32, '#c4a35a') +
    leg(74, 108, 32, '#c4a35a', 18) + leg(104, 108, 32, '#c4a35a', 18) + path('M124 82l22-20-4 26z', '#fff1cf') +
    path('M128 80Q152 82 162 96Q182 94 188 108Q186 122 168 120Q148 120 126 108z', '#c4a35a') + eye(173, 105) + line('M175 115h10') },
  { name: 'Apatosaurio', habitat: 'land', meat: false, art:
    line('M60 100Q30 100 4 134', '#a58a62', 9) + leg(56, 106, 34, '#8a7048', 22) + leg(104, 106, 34, '#8a7048', 22) +
    body(86, 100, 40, 24, '#a58a62') + line('M114 92Q148 82 170 48', '#a58a62', 22) + body(178, 40, 15, 10, '#a58a62') +
    leg(70, 108, 32, '#a58a62', 22) + leg(92, 108, 32, '#a58a62', 22) + eye(181, 37) },
  { name: 'Argentinosaurio', habitat: 'land', meat: false, art:
    path('M44 96Q22 104 6 132Q40 126 62 112z', '#cfae6e') + leg(40, 104, 36, '#b0904f', 26) + leg(122, 104, 36, '#b0904f', 26) +
    body(84, 92, 52, 34, '#cfae6e') + leg(64, 108, 32, '#cfae6e', 26) + leg(100, 108, 32, '#cfae6e', 26) +
    line('M120 80Q154 70 172 36', '#cfae6e', 24) + body(177, 29, 15, 10, '#cfae6e') +
    dot(70, 84, '#b0904f', 5) + dot(92, 76, '#b0904f', 5) + dot(104, 98, '#b0904f', 5) + eye(179, 27) },
  { name: 'Baryonyx', habitat: 'land', meat: true, art: biped('#4d8e86', '#3a7068',
    'M96 68Q106 42 128 40L198 56Q200 66 188 66L148 64Q138 74 124 78L116 98z',
    path('M126 42l8-14 8 12z', '#d65a4a') + line('M116 84l14 10 8-4', '#3a7068', 6) + path('M122 94l16 8-14 6z', '#fff1cf') +
    teeth(160, 65, 5) + eye(140, 52)) },
  { name: 'Ictiosaurio', habitat: 'sea', meat: true, art:
    path('M18 36Q44 62 62 80Q44 98 18 124Q30 80 18 36z', '#4a6da8') + path('M50 80Q80 44 132 54Q176 60 198 80Q150 84 124 100Q82 108 50 80z', '#5b7fb5') +
    path('M72 98Q120 112 190 84Q150 100 120 100Q94 104 72 98z', '#e8f1fa') + path('M96 56L112 22L128 56z', '#4a6da8') +
    path('M108 100L90 128L130 106z', '#4a6da8') + eye(166, 70) },
  { name: 'Liopleurodon', habitat: 'sea', meat: true, art:
    path('M50 92Q28 90 10 104Q30 116 56 108z', '#5a7a90') + path('M64 108Q54 134 30 142Q42 120 50 104z', '#4a6a80') +
    path('M118 108Q124 134 106 146Q102 124 98 108z', '#4a6a80') + body(84, 92, 44, 26, '#6a8aa0') +
    path('M110 82Q124 70 140 68L160 60Q196 64 198 84Q194 96 160 94Q136 100 116 100z', '#6a8aa0') +
    path('M72 108Q110 118 150 98Q120 112 72 108z', '#dcebf2') + teeth(168, 93, 5) + eye(150, 76) },
  { name: 'Elasmosaurio', habitat: 'sea', meat: true, art:
    path('M42 102Q24 100 6 88Q20 114 48 114z', '#6aa591') + path('M60 114Q50 136 26 142Q38 124 44 108z', '#5a9380') +
    path('M104 114Q112 138 94 146Q90 126 88 112z', '#5a9380') + body(74, 100, 40, 22, '#7bb6a0') +
    line('M96 92Q134 92 140 54Q146 22 168 24', '#7bb6a0', 12) + body(176, 24, 12, 8, '#7bb6a0') + body(72, 110, 26, 8, '#d9efe6') + eye(178, 22) },
  { name: 'Archelon', habitat: 'sea', meat: true, art:
    path('M26 96Q16 106 12 118Q30 112 40 98z', '#5c9a5c') + path('M130 90Q160 96 184 126Q150 122 120 100z', '#5c9a5c') +
    path('M50 100Q38 128 14 134Q42 140 64 112z', '#5c9a5c') + body(86, 78, 52, 32, '#4b7c44') + body(86, 78, 38, 22, '#6aa06a') +
    line('M60 78h52M86 58v40', '#4b7c44', 3) + body(148, 86, 16, 13, '#7fb07a') + path('M158 88l20 6-18 6z', '#f4c242') + eye(150, 82) },
  { name: 'Quetzalcoatlus', habitat: 'sky', meat: true, art:
    path('M92 76Q62 18 4 20Q34 40 30 62Q50 60 54 80Q72 76 88 98z', '#aeb4be') +
    path('M114 76Q128 34 176 8Q166 34 176 46Q154 52 156 74Q136 72 124 96z', '#8e95a2') + body(104, 86, 26, 16, '#cfd3da') +
    line('M82 98l-6 26', '#8e95a2', 4) + path('M118 82Q134 62 152 58L112 40L160 54Q166 54 170 62L198 74L162 76Q142 88 124 94z', '#cfd3da') +
    path('M112 42l-14-10 22 4z', '#e8664a') + eye(152, 64) },
  { name: 'Dimorfodonte', habitat: 'sky', meat: true, art:
    path('M88 78Q60 40 14 44Q40 58 38 76Q56 72 60 90Q76 82 90 98z', '#6e52b8') +
    path('M112 78Q124 50 160 38Q152 58 162 70Q142 70 134 88Q122 84 114 96z', '#8a6ccf') + body(100, 88, 24, 14, '#8a6ccf') +
    path('M78 92Q50 104 22 128L18 138L32 126L40 134L44 120Q66 106 82 98z', '#6e52b8') +
    path('M114 84Q124 60 146 60L196 66Q198 78 184 80L146 80Q132 90 122 94z', '#8a6ccf') + teeth(166, 79, 4) + eye(144, 68) },
  { name: 'Dimetrodon', habitat: 'land', meat: true, art:
    path('M44 92Q18 100 4 128Q32 116 54 108z', '#d4784a') + path('M50 80Q56 20 74 40Q90 14 104 40Q120 22 130 80z', '#f0a44a') +
    line('M72 40L72 84M90 28L90 80M106 40L108 82', '#c4602e', 3) + body(92, 92, 46, 22, '#d4784a') +
    line('M60 104l-10 12h-8M118 104l12 12h8', '#b8612f', 10) +
    path('M126 84Q148 74 170 84L194 96Q194 108 176 108L140 106Q130 104 124 100z', '#d4784a') + teeth(170, 107, 4) + eye(160, 90) },
  { name: 'Smilodon', habitat: 'land', meat: true, art:
    path('M46 80Q30 70 22 84Q34 88 48 94z', '#c79a5c') + leg(52, 96, 36, '#a97d44', 12) + leg(70, 100, 34, '#c79a5c', 12) +
    body(86, 84, 44, 24, '#c79a5c') + leg(100, 98, 38, '#a97d44', 13) + leg(118, 100, 36, '#c79a5c', 13) +
    line('M62 74l6 12M78 70l6 12M94 70l6 12', '#7a5430', 4) + body(142, 64, 24, 22, '#c79a5c') +
    path('M130 46l4-14 10 10zM152 44l10-12 2 18z', '#a97d44') + body(160, 72, 10, 7, '#e2bd88') + path('M152 76l-2 22 8-18z', '#fff') + eye(148, 60) },
  { name: 'Megaterio', habitat: 'land', meat: false, art:
    path('M44 86Q24 96 20 126Q44 120 62 104z', '#7a6a56') + leg(60, 100, 36, '#5e5040', 24) + leg(92, 100, 36, '#7a6a56', 24) +
    body(82, 80, 40, 36, '#7a6a56') + line('M110 70Q140 60 156 34', '#7a6a56', 20) + body(150, 26, 17, 14, '#8e7d66') +
    path('M160 28l18 6-18 6z', '#4a3c2e') + line('M122 78Q150 86 168 70', '#5e5040', 12) +
    line('M166 66l10-14M170 72l14-8M164 76l12 0', '#fff1cf', 4) + eye(148, 22) },
  { name: 'Gliptodonte', habitat: 'land', meat: false, art:
    path('M44 98Q22 100 8 112Q10 122 24 116L46 108z', '#7d6044') + body(16, 118, 12, 10, '#6a5036') +
    leg(52, 100, 34, '#7d6044', 20) + leg(112, 100, 34, '#7d6044', 20) + path('M38 96Q40 38 96 36Q152 38 154 96Q96 114 38 96z', '#9a7a5a') +
    line('M56 60Q96 48 138 60M52 78Q96 66 142 78M66 46L72 96M96 38L96 100M126 46L120 96', '#6f533a', 3) +
    path('M144 84Q160 74 178 86Q190 96 182 108Q168 114 148 106z', '#b5946f') + eye(168, 92) },
  { name: 'Sarcosuchus', habitat: 'land', meat: true, art:
    path('M70 84Q40 96 4 108Q36 114 76 108z', '#5c7a3a') + path('M60 88Q80 70 124 72L198 84Q200 96 190 98L128 100Q86 108 60 100z', '#6f8a4a') +
    line('M70 78l6-10M84 72l6-10M98 70l6-10M112 70l6-10', '#4d6a2e', 6) + leg(78, 100, 24, '#4d6a2e', 14) + leg(112, 100, 24, '#4d6a2e', 14) +
    dot(184, 82, '#4d6a2e', 6) + teeth(158, 98, 6) + eye(138, 78) },
];

// ---- Tercera tanda: hasta 100 animales ----
const quad = (c: string, d: string, head: string, deco = '') =>
  TRI_TAIL(c) + leg(54, 100, 38, d, 20) + leg(114, 100, 38, d, 20) + body(88, 92, 48, 32, c) +
  leg(72, 104, 36, c, 18) + leg(100, 104, 36, c, 18) + head + deco;
const quadHead = (c: string, d: string, eyeX = 155, eyeY = 76, extra = '') =>
  body(138, 68, 25, 38, d) + path('M136 66Q150 50 168 66L190 92Q184 106 168 100L140 96z', c) +
  extra + eye(eyeX, eyeY);
const seaBody = (c: string, d: string, head: string, deco = '') =>
  path('M50 90Q28 88 8 70Q20 104 56 110z', d) + path('M70 108Q60 134 34 140Q46 120 52 102z', d) +
  path('M114 108Q120 136 100 146Q98 124 94 108z', d) + body(86, 96, 44, 25, c) + head +
  body(86, 108, 30, 9, '#d7f4ec') + deco;
const seaHead = (c: string, eyeX = 168, eyeY = 26, extra = '') =>
  path('M110 82Q138 74 138 44Q138 16 164 16Q190 16 192 32Q188 42 162 40Q164 98 122 114z', c) +
  extra + eye(eyeX, eyeY);
const flyBody = (c: string, d: string, head: string, deco = '') =>
  path('M88 80Q60 20 6 18Q36 40 30 62Q52 60 54 82Q72 78 86 98z', d) +
  path('M112 80Q126 36 172 6Q160 34 172 48Q150 54 154 74Q134 72 122 96z', d) +
  body(100, 90, 28, 17, c) + line('M86 102l-8 24M100 106l-2 22', d, 5) + head + deco;
const flyHead = (c: string, eyeX = 148, eyeY = 66, extra = '') =>
  path('M118 84Q126 62 144 60L112 36L154 54Q162 56 164 64L198 82L156 80Q142 90 122 96z', c) + extra + eye(eyeX, eyeY);
const fin = (c: string) => path('M96 58L114 14L134 54z', c);
const spikes = (c: string) => path('M52 80l-4-18 16 8zM74 66l4-20 12 18zM104 63l12-18 4 22z', c);

const MORE: Base[] = [
  { name: 'Ceratosaurio', habitat: 'land', meat: true, art: biped('#a86a4a', '#8a5238',
    'M96 66Q104 34 126 28L184 32Q196 42 188 58L142 60L182 66Q180 78 158 78L126 74L118 96z',
    path('M132 30l-4-16 14 12z', '#f2c14e') + line('M116 80l16 6 6-4', '#8a5238', 6) + teeth(148, 59, 5) + eye(142, 40)) },
  { name: 'Utahraptor', habitat: 'land', meat: true, art: biped('#8a6a3a', '#6a4e26',
    'M100 66Q108 34 128 28L178 34Q192 44 184 58L142 60L176 66Q174 78 156 78L126 74L116 96z',
    line('M96 94l-10 20 16 22', '#6a4e26', 10) + line('M102 136l8-10', '#fff1cf', 4) + line('M62 68l8 16M80 62l6 18', '#4a3416', 5) + teeth(148, 59, 4) + eye(142, 40)) },
  { name: 'Microraptor', habitat: 'land', meat: true, art: biped('#4a4a6a', '#343450',
    'M110 64Q120 38 138 34L170 40Q182 48 176 58Q170 64 156 64L136 64Q128 70 124 90z',
    path('M96 70Q70 48 44 54Q62 76 90 84z', '#6a6a9a') + path('M96 88Q70 96 52 114Q78 108 98 100z', '#6a6a9a') +
    line('M120 88l12 10 6-4', '#343450', 5) + teeth(150, 58, 3) + eye(146, 46)) },
  { name: 'Plateosaurio', habitat: 'land', meat: false, art: quad('#9aa85a', '#7a8a3e',
    quadHead('#9aa85a', '#7a8a3e', 158, 74, line('M176 64h12', '#213744', 3)), body(60, 120, 12, 8, '#7a8a3e')) },
  { name: 'Massospondylus', habitat: 'land', meat: false, art: quad('#7aa86a', '#5a8a4a',
    quadHead('#7aa86a', '#5a8a4a', 158, 74, path('M170 96l16 2-12 8z', '#fff1cf')), line('M40 96h14', '#5a8a4a', 6)) },
  { name: 'Coelophysis', habitat: 'land', meat: true, art: biped('#d08a5a', '#b06e42',
    'M104 70Q112 38 132 32L176 38Q190 48 182 60L142 62L172 68Q170 78 154 78L128 74L120 94z',
    line('M64 68l8 16M82 62l6 18M100 60l4 16', '#8a5230', 4) + teeth(150, 60, 4) + eye(144, 42)) },
  { name: 'Herrerasaurio', habitat: 'land', meat: true, art: biped('#b87a4a', '#96603a',
    'M98 68Q106 38 128 32L180 38Q194 48 186 60L144 62L178 68Q176 80 156 80L128 76L120 96z',
    path('M126 32l6-12 8 10z', '#7a4a28') + teeth(150, 61, 5) + eye(144, 42)) },
  { name: 'Eoraptor', habitat: 'land', meat: true, art: biped('#c9a14a', '#a88230',
    'M108 68Q118 40 136 36L172 42Q184 50 178 60Q172 66 154 64L138 66Q130 72 126 90z',
    line('M120 86l12 10 6-4', '#a88230', 5) + teeth(152, 60, 3) + eye(148, 48)) },
  { name: 'Sauropelta', habitat: 'land', meat: false, art: quad('#8a9a5a', '#6a7a3e',
    quadHead('#8a9a5a', '#6a7a3e', 158, 76, line('M174 96h10', '#213744', 3)),
    path('M60 80l-4-16 14 8zM80 68l2-18 12 16zM100 66l12-16 4 20z', '#fff1cf') + path('M42 100l-12 8 14 4z', '#fff1cf')) },
  { name: 'Edmontonia', habitat: 'land', meat: false, art: quad('#9a7a5a', '#7a5c3e',
    quadHead('#9a7a5a', '#7a5c3e', 158, 76, line('M174 96h10', '#213744', 3)),
    path('M50 74l-8-14 16 4zM70 66l0-18 12 14zM90 64l10-18 6 18z', '#fff1cf')) },
  { name: 'Nodosaurio', habitat: 'land', meat: false, art: quad('#a88a5a', '#8a6c3e',
    quadHead('#a88a5a', '#8a6c3e', 158, 76, line('M174 96h10', '#213744', 3)),
    dot(70, 84, '#6a4c26') + dot(92, 80, '#6a4c26') + dot(108, 92, '#6a4c26') + dot(82, 100, '#6a4c26')) },
  { name: 'Camptosaurio', habitat: 'land', meat: false, art: quad('#b0a060', '#8e8042',
    quadHead('#b0a060', '#8e8042', 158, 76, path('M170 94l18 2-14 8z', '#fff1cf')), '') },
  { name: 'Ouranosaurio', habitat: 'land', meat: false, art:
    path('M44 90Q50 20 90 24Q130 28 134 88z', '#e08a4a') + quad('#8aa85a', '#6a8a3e',
      quadHead('#8aa85a', '#6a8a3e', 158, 76, line('M176 64h12', '#213744', 3)),
      line('M62 72l-4-30M82 70l0-36M102 70l6-32', '#c0703a', 3)) },
  { name: 'Muttaburrasaurio', habitat: 'land', meat: false, art: quad('#7ab0a8', '#5a8e86',
    quadHead('#7ab0a8', '#5a8e86', 158, 76, body(176, 66, 12, 9, '#d06a5a') + path('M180 92l16 0-12 8z', '#fff1cf'))) },
  { name: 'Coritosaurio', habitat: 'land', meat: false, art: quad('#8a9ad0', '#6a7ab0',
    quadHead('#8a9ad0', '#6a7ab0', 158, 76, path('M158 34Q150 12 168 8Q182 14 176 36z', '#d06a8a') + line('M178 66h12', '#213744', 3))) },
  { name: 'Maiasaura', habitat: 'land', meat: false, art: quad('#b09a6a', '#8e7a4a',
    quadHead('#b09a6a', '#8e7a4a', 158, 76, path('M160 36Q154 16 170 14Q180 22 174 38z', '#7a5c3e') + path('M178 92l16 0-12 8z', '#fff1cf'))) },
  { name: 'Ornithomimus', habitat: 'land', meat: false, art: biped('#c9b08a', '#a8926a',
    'M112 66Q126 36 140 26L174 34Q186 40 180 52Q172 58 156 56L138 60Q128 68 122 84z',
    line('M92 92l-6 24-8 22M108 92l6 24-4 22', '#a8926a', 12) + line('M78 138h-14M110 138h16', '#8e7a4a', 5) + eye(154, 36)) },
  { name: 'Deinocheirus', habitat: 'land', meat: false, art:
    path('M46 88Q52 30 90 34Q128 38 132 86z', '#7a6a9a') + biped('#9a8aba', '#7a6a9a',
      'M112 70Q126 44 138 38L172 44Q184 50 178 60Q170 66 156 64L136 66Q128 72 122 90z',
      line('M120 84l10 12 8-4', '#7a6a9a', 7) + path('M126 96l22 0-16 12z', '#fff1cf') + eye(152, 48)) },
  { name: 'Citipati', habitat: 'land', meat: false, art: biped('#c07a5a', '#9a5c42',
    'M110 66Q122 38 138 34L174 40Q186 48 180 58Q172 64 156 62L138 64Q130 70 124 90z',
    path('M136 38Q146 10 168 22Q164 34 154 40z', '#e0b52e') + eye(150, 50)) },
  { name: 'Gigantoraptor', habitat: 'land', meat: false, art: biped('#a08a5a', '#7e6a3e',
    'M104 66Q116 34 136 28L180 36Q194 46 186 58Q178 66 158 62L140 64Q132 72 124 94z',
    path('M128 34Q140 4 168 16Q166 30 152 36z', '#d06a5a') + line('M120 84l14 10 8-4', '#7e6a3e', 7) + eye(150, 48)) },
  { name: 'Yutiranus', habitat: 'land', meat: true, art: biped('#6a5a5a', '#4e4242',
    'M98 64Q106 32 128 26L184 30Q196 40 188 56L142 58L180 64Q178 76 158 76L128 72L120 94z',
    path('M124 28l6-14 8 12zM140 26l8-14 6 14z', '#3e3434') + line('M92 76q10 8 0 16M110 72q10 8 0 16', '#3e3434', 3) + teeth(148, 57, 5) + eye(142, 38)) },
  { name: 'Sinosauropterix', habitat: 'land', meat: true, art: biped('#c98a4a', '#a86c36',
    'M108 66Q118 38 134 34L168 40Q180 48 174 58Q168 64 154 62L136 64Q128 70 124 88z',
    line('M60 72q14 10 2 20M78 66q14 10 2 20M96 64q14 10 2 20', '#e0b06a', 4) + teeth(150, 58, 3) + eye(146, 46)) },
  { name: 'Suchomimus', habitat: 'land', meat: true, art: biped('#6a9a8a', '#4e7a6a',
    'M104 68Q112 44 132 42L198 56Q200 66 188 66L148 62Q136 72 124 78L116 98z',
    path('M128 44l8-14 8 12z', '#d65a4a') + line('M116 84l14 10 8-4', '#4e7a6a', 6) + teeth(160, 63, 5) + eye(140, 52)) },
  { name: 'Irritator', habitat: 'land', meat: true, art: biped('#7a8a9a', '#5a6a7a',
    'M104 68Q114 46 134 44L196 58Q198 68 186 68L148 64Q136 74 124 80L116 98z',
    path('M130 46l8-14 8 12z', '#e0b52e') + teeth(158, 65, 5) + eye(142, 54)) },
  { name: 'Carcharodontosaurio', habitat: 'land', meat: true, art: biped('#8a7a6a', '#6a5a4a',
    'M96 64Q104 30 128 24L188 30Q200 40 192 56L142 58L184 64Q182 78 158 78L128 74L118 96z',
    line('M58 64l6 18M76 58l5 20M94 56l4 18', '#4a3c30', 5) + teeth(150, 57, 6) + eye(142, 36)) },
  { name: 'Mapusaurio', habitat: 'land', meat: true, art: biped('#b07a5a', '#8e5c3e',
    'M98 64Q106 32 128 26L184 32Q196 42 188 58L142 60L180 66Q178 78 158 78L128 74L120 96z',
    line('M60 66l6 16M78 60l5 18M96 58l4 16', '#7a4a2e', 5) + teeth(148, 59, 5) + eye(142, 38)) },
  { name: 'Acrocanthosaurio', habitat: 'land', meat: true, art: biped('#9a8a4a', '#7a6a30',
    'M98 64Q106 32 128 26L184 32Q196 42 188 58L142 60L180 66Q178 78 158 78L128 74L120 96z',
    path('M60 70Q80 40 100 46Q84 60 78 84z', '#6a5a20') + teeth(148, 59, 5) + eye(142, 38)) },
  { name: 'Majungasaurio', habitat: 'land', meat: true, art: biped('#b05a4a', '#8e4236',
    'M104 66Q112 36 132 30L176 36Q190 44 184 56Q176 64 156 60L136 64Q128 70 122 90z',
    path('M140 32l4-12 8 10zM154 30l8-10 4 14z', '#7a2e24') + teeth(150, 58, 4) + eye(146, 44)) },
  { name: 'Abelisaurio', habitat: 'land', meat: true, art: biped('#8a5a6a', '#6a3e4e',
    'M104 66Q112 38 132 32L178 38Q192 46 186 58Q178 66 158 62L138 66Q130 72 124 92z',
    path('M140 34l4-12 8 10z', '#5a2e3e') + teeth(152, 60, 4) + eye(146, 46)) },
  { name: 'Rajasaurio', habitat: 'land', meat: true, art: biped('#a08a5a', '#7e6a3e',
    'M104 66Q112 38 132 32L178 38Q192 46 186 58Q178 66 158 62L138 66Q130 72 124 92z',
    path('M142 34l6-16 8 14z', '#d0a03a') + teeth(152, 60, 4) + eye(146, 46)) },
  { name: 'Elafrosaurio', habitat: 'land', meat: true, art: biped('#c9b06a', '#a8904a',
    'M112 66Q124 38 140 34L176 40Q188 48 182 58Q174 64 156 62L138 64Q130 70 124 88z',
    line('M94 92l-6 22-6 22M108 92l6 22-4 22', '#a8904a', 10) + eye(152, 46)) },
  { name: 'Ornitholestes', habitat: 'land', meat: true, art: biped('#7a9a6a', '#5a7a4a',
    'M110 68Q120 40 136 36L172 42Q184 50 178 60Q170 66 154 64L136 66Q128 72 124 90z',
    line('M120 86l12 10 6-4', '#5a7a4a', 4) + teeth(152, 60, 3) + eye(148, 48)) },
  { name: 'Heterodontosaurio', habitat: 'land', meat: false, art: biped('#b0a05a', '#8e7e3e',
    'M108 68Q118 42 136 38L172 44Q184 52 178 62Q170 68 154 66L136 68Q128 74 124 90z',
    line('M120 86l10 10 6-4', '#8e7e3e', 4) + path('M160 62l4 8 4-8 4 8 4-8z', '#fff') + eye(146, 50)) },
  { name: 'Scelidosaurio', habitat: 'land', meat: false, art: quad('#9a8a5a', '#7a6a3e',
    quadHead('#9a8a5a', '#7a6a3e', 158, 76, line('M174 96h10', '#213744', 3)),
    dot(64, 82, '#5a4a26') + dot(84, 76, '#5a4a26') + dot(104, 82, '#5a4a26') + path('M56 70l-4-14 12 6zM76 62l2-16 10 14z', '#fff1cf')) },
  { name: 'Tuojiangosaurio', habitat: 'land', meat: false, art: quad('#b09a5a', '#8e7a3e',
    quadHead('#b09a5a', '#8e7a3e', 158, 76, line('M174 96h10', '#213744', 3)),
    path('M60 66l-2-18 14 10zM80 58l4-20 12 16zM104 60l12-18 4 20z', '#fff1cf') + path('M40 96l-14 6 14 8z', '#fff1cf')) },
  { name: 'Shunosaurio', habitat: 'land', meat: false, art: quad('#8ab0c0', '#6a8e9c',
    quadHead('#8ab0c0', '#6a8e9c', 158, 74, line('M176 64h12', '#213744', 3)),
    body(26, 92, 14, 14, '#6a8e9c') + dot(22, 88, '#fff1cf', 4) + dot(30, 96, '#fff1cf', 3)) },
  { name: 'Edafosaurio', habitat: 'land', meat: false, art:
    path('M44 92Q20 100 6 126Q32 116 54 106z', '#7a8a4a') + path('M50 82Q58 24 74 44Q90 18 104 44Q120 26 130 82z', '#a0b05a') +
    line('M72 44L72 86M90 30L90 82M106 44L108 84', '#7a8a3a', 3) + body(92, 92, 46, 22, '#7a8a4a') +
    line('M60 104l-10 12h-8M118 104l12 12h8', '#5a6a2e', 10) + path('M126 84Q148 74 170 84L194 96Q194 108 176 108L140 106Q130 104 124 100z', '#7a8a4a') + teeth(170, 107, 4) + eye(160, 90) },
  { name: 'Moschops', habitat: 'land', meat: false, art: quad('#8a7a6a', '#6a5c4e',
    quadHead('#8a7a6a', '#6a5c4e', 156, 74, body(176, 64, 10, 12, '#6a5c4e')), dot(70, 86, '#5a4c3e') + dot(96, 80, '#5a4c3e')) },
  { name: 'Lystrosaurio', habitat: 'land', meat: false, art: quad('#7a9a7a', '#5a7a5a',
    quadHead('#7a9a7a', '#5a7a5a', 156, 74, path('M168 62l6-12 6 12z', '#fff1cf')), '') },
  { name: 'Inostrancevia', habitat: 'land', meat: true, art:
    path('M46 88Q40 60 62 60Q84 60 82 88z', '#8a5a6a') + quad('#9a6a7a', '#7a4a5a',
      quadHead('#9a6a7a', '#7a4a5a', 158, 74, path('M170 96l-2 22 8-18z', '#fff') + path('M180 96l-2 20 8-16z', '#fff')), '') },
  { name: 'Scutosaurio', habitat: 'land', meat: false, art: quad('#6a8a6a', '#4a6a4a',
    quadHead('#6a8a6a', '#4a6a4a', 156, 74, line('M176 64h12', '#213744', 3)), dot(66, 82, '#3a5a3a') + dot(88, 76, '#3a5a3a') + dot(108, 90, '#3a5a3a')) },
  { name: 'Paraceraterio', habitat: 'land', meat: false, art:
    line('M56 100Q28 100 4 132', '#a58a72', 9) + body(84, 96, 46, 30, '#a58a72') + leg(60, 110, 34, '#8a7058', 26) + leg(102, 110, 34, '#8a7058', 26) +
    path('M112 74Q142 66 150 40Q156 20 174 18Q190 18 192 32Q188 44 168 44Q164 74 124 96z', '#a58a72') +
    path('M172 18l8-12 6 12z', '#fff1cf') + eye(174, 30) },
  { name: 'Rinoceronte lanudo', habitat: 'land', meat: false, art:
    leg(44, 100, 36, '#6a5a4a', 24) + leg(112, 100, 36, '#6a5a4a', 24) + body(84, 82, 50, 34, '#8a7660') +
    leg(68, 104, 32, '#8a7660', 22) + body(136, 72, 30, 28, '#8a7660') +
    path('M154 60l4-24 12 22z', '#e8dcc8') + path('M138 54l10-18 6 20z', '#e8dcc8') + eye(150, 66) },
  { name: 'Andrewsarchus', habitat: 'land', meat: true, art:
    path('M50 88Q28 96 10 120Q34 112 56 104z', '#7a6a5a') + leg(52, 98, 34, '#6a5a4a', 16) + leg(112, 98, 34, '#6a5a4a', 16) +
    body(86, 86, 46, 26, '#8a7a6a') + leg(70, 102, 32, '#8a7a6a', 16) +
    path('M124 70Q140 56 168 62L198 76Q200 88 188 90L150 88Q136 92 124 100z', '#8a7a6a') +
    path('M160 86l4 12 4-12 4 12 4-12z', '#fff') + eye(150, 74) },
  { name: 'Tilosaurio', habitat: 'sea', meat: true, art:
    path('M40 80L6 52Q12 80 6 108z', '#4a7a6a') + body(80, 84, 54, 26, '#5a8a7a') +
    path('M100 66Q140 50 196 70Q200 84 188 90L130 92Q108 94 98 102z', '#5a8a7a') +
    path('M60 54L86 30L110 56z', '#4a7a6a') + path('M92 104L72 128L120 108z', '#4a7a6a') +
    path('M56 92Q86 104 120 94Q92 108 56 92z', '#e0f0ea') + teeth(156, 88, 6) + eye(150, 76) },
  { name: 'Prognatodón', habitat: 'sea', meat: true, art:
    path('M40 80L6 52Q12 80 6 108z', '#4a6a7a') + body(80, 84, 54, 27, '#5a7a8a') +
    path('M100 66Q140 54 192 72Q198 86 186 92L130 94Q108 96 98 104z', '#5a7a8a') +
    path('M62 56L88 30L112 58z', '#4a6a7a') + path('M92 104L72 130L120 110z', '#4a6a7a') +
    path('M56 92Q86 104 120 96Q92 110 56 92z', '#e0f0ea') + path('M156 92l4 8 4-8 4 8 4-8z', '#fff') + eye(150, 78) },
  { name: 'Shonisaurio', habitat: 'sea', meat: true, art:
    path('M18 40Q40 66 58 82Q40 98 18 124Q30 82 18 40z', '#4a5a8a') + body(90, 82, 62, 30, '#5a6a9a') +
    path('M100 62Q140 44 196 66Q200 80 188 86L130 88Q108 92 96 100z', '#5a6a9a') +
    path('M60 50L90 24L116 56z', '#4a5a8a') + path('M100 104L80 132L132 110z', '#4a5a8a') +
    path('M60 94Q96 106 136 92Q100 112 60 94z', '#e0e8f4') + teeth(150, 84, 5) + eye(150, 72) },
  { name: 'Ofthalmosaurio', habitat: 'sea', meat: true, art:
    path('M18 36Q44 62 62 80Q44 98 18 124Q30 80 18 36z', '#4a7a8a') + path('M50 80Q80 44 132 54Q176 60 198 80Q150 84 124 100Q82 108 50 80z', '#5a8a9a') +
    path('M72 98Q120 112 190 84Q150 100 120 100Q94 104 72 98z', '#e8f4f8') + path('M96 56L112 22L128 56z', '#4a7a8a') +
    path('M108 100L90 128L130 106z', '#4a7a8a') + `<circle cx="160" cy="72" r="12" fill="#fff"/><circle cx="162" cy="73" r="6" fill="#213744"/>` },
  { name: 'Temnodontosaurio', habitat: 'sea', meat: true, art:
    path('M18 36Q44 62 62 80Q44 98 18 124Q30 80 18 36z', '#3a5a7a') + path('M50 80Q80 44 132 54Q176 60 198 80Q150 84 124 100Q82 108 50 80z', '#4a6a8a') +
    path('M72 98Q120 112 190 84Q150 100 120 100Q94 104 72 98z', '#e8f1fa') + path('M96 56L112 22L128 56z', '#3a5a7a') +
    path('M108 100L90 128L130 106z', '#3a5a7a') + teeth(160, 86, 5) + eye(164, 70) },
  { name: 'Nothosaurio', habitat: 'sea', meat: true, art: seaBody('#6a9a8a', '#4e7a6a',
    seaHead('#6a9a8a', 170, 26, path('M150 30l-6-12 10 6z', '#fff1cf')), line('M64 84l-6 10M78 78l-6 10', '#4e7a6a', 3)) },
  { name: 'Kronosaurio', habitat: 'sea', meat: true, art: seaBody('#5a7a8a', '#42606e',
    seaHead('#5a7a8a', 168, 28, teeth(176, 34, 4)), dot(60, 96, '#42606e', 6)) },
  { name: 'Xiphactinus', habitat: 'sea', meat: true, art:
    path('M8 40Q40 60 62 84Q40 108 8 128Q24 84 8 40z', '#7a8a9a') + body(86, 84, 54, 26, '#8a9aaa') +
    path('M120 70Q150 58 196 76Q200 88 186 92L132 92Q112 96 100 104z', '#8a9aaa') +
    path('M58 60L80 36L96 62z', '#7a8a9a') + path('M96 104L78 130L118 108z', '#7a8a9a') +
    path('M60 94Q100 106 140 92Q104 110 60 94z', '#eef4f8') + teeth(160, 90, 6) + eye(156, 78) },
  { name: 'Leedsichthys', habitat: 'sea', meat: false, art:
    path('M8 40Q40 60 62 84Q40 108 8 128Q24 84 8 40z', '#5a7a8a') + body(90, 84, 58, 32, '#6a8a9a') +
    path('M120 64Q154 54 196 74Q200 88 184 92L132 94Q110 100 98 108z', '#6a8a9a') +
    path('M62 58L84 32L100 60z', '#5a7a8a') + path('M96 108L76 134L120 112z', '#5a7a8a') +
    path('M60 94Q104 108 144 92Q104 112 60 94z', '#dfeef4') + line('M120 84l12 2M132 92l12 2M144 82l12 2', '#4a6a7a', 2) + eye(154, 80) },
  { name: 'Pterodáctilo', habitat: 'sky', meat: true, art: flyBody('#c9a06a', '#a87e4a', flyHead('#c9a06a', 148, 66, path('M150 58l14-8-4 14z', '#e0b52e'))) },
  { name: 'Rhamphorhynchus', habitat: 'sky', meat: true, art: flyBody('#8a9a6a', '#6a7a4a', flyHead('#8a9a6a', 148, 66, path('M160 80l24 4-22 8z', '#6a7a4a') + teeth(158, 78, 4))) },
  { name: 'Dsungaripterus', habitat: 'sky', meat: true, art: flyBody('#b0a08a', '#8e7e68', flyHead('#b0a08a', 146, 64, path('M150 64Q170 52 190 70Q176 72 160 76z', '#d0a03a') + path('M146 60l-4-14 12 8z', '#8e7e68'))) },
  { name: 'Tapejara', habitat: 'sky', meat: true, art: flyBody('#6a8a9a', '#4a6a7a', flyHead('#6a8a9a', 148, 66, path('M140 54Q134 18 160 20Q176 28 160 58z', '#d05a5a') + path('M166 62l16-4-8 12z', '#e0b52e'))) },
];
// ---- Cuarta tanda: tiburones reales que aparecen en Hungry Shark ----
// Tiburones con silueta de tiburón (cola bifurcada, aleta dorsal y hocico),
// no con el cuerpo de cuello largo de los reptiles marinos.
const shark = (c: string, d: string, deco = '', mouth: 'teeth' | 'smile' | 'open' = 'teeth',
  head: 'normal' | 'hammer' | 'goblin' = 'normal') =>
  path('M56 78Q30 58 10 26Q20 72 8 120Q36 98 58 92z', d) +
  path('M92 58L114 20L132 54z', d) +
  path('M42 82Q76 44 132 50Q176 54 198 78Q178 104 130 108Q76 114 42 92z', c) +
  path('M64 100Q118 118 190 84Q150 110 102 106Q76 106 64 100z', '#eef6fa') +
  path('M104 102L82 134L130 108z', d) + deco +
  line('M136 64q5 14 0 28M147 63q5 14 0 28', d, 3) +
  (head === 'hammer'
    ? path('M140 56Q172 40 198 54Q204 76 188 86L200 98Q172 114 144 102Q130 78 140 56z', c) + eye(184, 72)
    : head === 'goblin'
      ? path('M132 58Q168 48 198 62Q200 70 184 72L198 84Q176 100 146 98Q130 80 132 58z', c) +
        teeth(168, 86, 4) + eye(156, 70)
      : (mouth === 'teeth' ? teeth(162, 88, 4)
        : mouth === 'open' ? path('M156 84Q178 76 194 86Q188 104 164 102Q152 96 156 84z', '#3a4a3a')
        : line('M160 92q16 8 30-2', '#2f4858', 3)) + eye(166, 72));
const SHARKS: Base[] = [
  { name: 'Tiburón blanco', habitat: 'sea', meat: true, art: shark('#7f97a6', '#5f7786') },
  { name: 'Tiburón martillo', habitat: 'sea', meat: true, art: shark('#7d8d99', '#5f6f7b', '', 'teeth', 'hammer') },
  { name: 'Tiburón tigre', habitat: 'sea', meat: true, art: shark('#8a7a5a', '#6a5c3e',
    line('M62 72l6 18M80 66l6 20M98 64l6 20M116 64l6 18', '#5a4c2e', 5)) },
  { name: 'Mako', habitat: 'sea', meat: true, art: shark('#5a8ab0', '#3f6a8a') },
  { name: 'Tiburón de arrecife', habitat: 'sea', meat: true, art: shark('#b0a080', '#8e7e60',
    path('M82 104L66 126L104 110z', '#3a3a3a')) },
  { name: 'Tiburón ballena', habitat: 'sea', meat: false, art: shark('#6a7a8a', '#4e5e6e',
    dot(62, 78, '#e8eef2', 4) + dot(80, 68, '#e8eef2', 3) + dot(96, 80, '#e8eef2', 4) +
    dot(112, 70, '#e8eef2', 3) + dot(74, 94, '#e8eef2', 3) + dot(102, 94, '#e8eef2', 3), 'smile') },
  { name: 'Tiburón peregrino', habitat: 'sea', meat: false, art: shark('#6a7a6a', '#4e5e4e', '', 'open') },
  { name: 'Tiburón duende', habitat: 'sea', meat: true, art: shark('#d09aa2', '#b07a82', '', 'teeth', 'goblin') },
  { name: 'Tiburón toro', habitat: 'sea', meat: true, art: shark('#8a8a7a', '#6a6a5a',
    body(92, 62, 34, 12, '#9a9a8a')) },
  { name: 'Tiburón de Groenlandia', habitat: 'sea', meat: true, art: shark('#5a5a4a', '#424236',
    dot(66, 78, '#424236', 5) + dot(88, 70, '#424236', 4), 'smile') },
];
EXTRA.push(...MORE, ...SHARKS);
BASE.push(...EXTRA);

const META: [number, string, [number, number], string, string][] = [
  [12, 'Era el rey de los mares y tenía dientes hasta en el paladar.', [138, 64], 'azul', '#2f86bd'],
  [12, 'Tenía los brazos cortitos pero muy fuertes.', [142, 35], 'verde', '#5a9e48'],
  [8, 'Su nombre significa cara de tres cuernos.', [155, 76], 'naranja', '#e08a3c'],
  [8, 'Tenía púas en la cola para defenderse.', [173, 105], '', '#8aa83e'],
  [24, 'Con su cuello larguísimo llegaba a las copas de los árboles.', [166, 18], 'morado', '#7b78c9'],
  [6, 'No tenía dientes y planeaba como una gaviota gigante.', [148, 66], '', '#d66a4f'],
  [2, 'Era del tamaño de un pavo y tenía plumas.', [150, 44], 'amarillo', '#c99a2e'],
  [6, 'Tenía una gran maza en la cola.', [168, 100], 'marrón', '#a9825a'],
  [14, 'Tenía una vela enorme en la espalda y le gustaba pescar.', [148, 68], '', '#3f9e8c'],
  [10, 'Su cresta hueca podía sonar como una trompeta.', [160, 47], 'rosa', '#d9709a'],
  [4, 'Nadaba con cuatro aletas, como una tortuga gigante.', [168, 26], '', '#4fae9a'],
  [24, 'Tenía una cola larguísima y muy fina.', [182, 39], 'azul', '#5c9bd1'],
  [4, 'Su cabeza era dura como un casco.', [156, 68], 'morado', '#9a7bb8'],
  [12, 'Fue uno de los dinosaurios carnívoros más grandes.', [142, 42], '', '#6f8fb0'],
  [8, 'Su nombre significa toro carnívoro, por sus cuernos.', [140, 40], 'rojo', '#d0583a'],
  [16, 'Fue un tiburón gigante, mucho más grande que los de hoy.', [164, 70], '', '#7b93a8'],
  [6, 'Era un pez con armadura y placas muy afiladas en la boca.', [148, 72], '', '#b9774a'],
  [4, 'Tenía pelo largo y colmillos enormes para el frío.', [152, 62], 'marrón', '#7b4d33'],
  [10, 'Tenía dos pequeñas crestas sobre los ojos y muchos dientes afilados.', [142, 40], '', '#c4873a'],
  [6, 'Tenía dos crestas en la cabeza, como una corona.', [144, 44], 'verde', '#4fb37a'],
  [1, 'Era pequeño, del tamaño de un pollo, y corría muy rápido.', [146, 44], 'amarillo', '#b9a14a'],
  [6, 'Corría muy rápido, como un avestruz.', [156, 20], '', '#e08a6c'],
  [2, 'Tenía un pico sin dientes y una cresta en la cabeza.', [152, 52], 'azul', '#6e9bd6'],
  [3, 'Tenía una gran garra curva en cada pie.', [150, 44], 'rojo', '#b4523c'],
  [10, 'Tenía las garras más largas de todos los dinosaurios.', [166, 28], 'verde', '#5d8f5a'],
  [10, 'Tenía un pincho en cada pulgar para defenderse.', [160, 54], 'verde', '#8aa84a'],
  [2, 'Era pequeño y tenía una gran gorguera, pero ningún cuerno.', [155, 78], '', '#c9a15a'],
  [5, 'Su gorguera tenía muchos pinchos, como una corona.', [155, 76], '', '#d9a441'],
  [5, 'Tenía pinchos largos en la cola y en la espalda.', [173, 105], '', '#c4a35a'],
  [22, 'Era enorme y tenía una cola larguísima.', [181, 37], '', '#a58a62'],
  [30, 'Fue uno de los animales más grandes que han pisado la Tierra.', [179, 27], '', '#cfae6e'],
  [8, 'Tenía el hocico largo, como un cocodrilo, y le gustaba pescar.', [140, 52], '', '#4d8e86'],
  [2, 'Parecía un delfín, pero era un reptil.', [166, 70], 'azul', '#5b7fb5'],
  [6, 'Era un cazador del mar con una cabeza enorme.', [150, 76], '', '#6a8aa0'],
  [10, 'Tenía un cuello larguísimo, con muchísimos huesos.', [178, 22], '', '#7bb6a0'],
  [4, 'Fue una tortuga marina gigante.', [150, 82], 'verde', '#4b7c44'],
  [10, 'Era un reptil volador gigante, tan alto como una jirafa.', [152, 64], '', '#cfd3da'],
  [1, 'Tenía una cabeza grande y dos tipos de dientes.', [144, 68], 'morado', '#8a6ccf'],
  [3, 'Tenía una gran vela en la espalda. ¡Y no era un dinosaurio!', [160, 90], 'naranja', '#d4784a'],
  [2, 'Tenía colmillos enormes, como sables.', [148, 60], 'marrón', '#c79a5c'],
  [6, 'Era un perezoso gigante que podía ponerse de pie.', [148, 22], 'marrón', '#7a6a56'],
  [3, 'Era como un armadillo gigante con un caparazón enorme.', [168, 92], 'marrón', '#9a7a5a'],
  [12, 'Fue un cocodrilo gigante.', [138, 78], 'verde', '#6f8a4a'],
  [6, 'Tenía un cuerno en la nariz y una cola fuerte.', [142, 40], 'rojo', '#a86a4a'],
  [6, 'Era un raptor muy grande, con garras de hoz.', [142, 40], 'marrón', '#8a6a3a'],
  [1, 'Tenía cuatro alas y planeaba entre los árboles.', [146, 46], 'gris', '#4a4a6a'],
  [8, 'Fue de los primeros dinosaurios gigantes.', [158, 74], 'verde', '#9aa85a'],
  [5, 'Tenía el cuello largo y comía plantas.', [158, 74], 'verde', '#7aa86a'],
  [3, 'Era ligero y cazaba en grupo.', [144, 42], 'naranja', '#d08a5a'],
  [4, 'Uno de los dinosaurios carnívoros más antiguos.', [144, 42], 'marrón', '#b87a4a'],
  [1, 'Era pequeñito y muy rápido.', [148, 48], 'amarillo', '#c9a14a'],
  [5, 'Tenía púas en la espalda y una cola con maza.', [158, 76], 'verde', '#8a9a5a'],
  [6, 'Llevaba una armadura de placas y hombros con púas.', [158, 76], 'marrón', '#9a7a5a'],
  [5, 'Su espalda estaba cubierta de placas duras.', [158, 76], 'marrón', '#a88a5a'],
  [6, 'Podía andar a dos o a cuatro patas.', [158, 76], 'amarillo', '#b0a060'],
  [7, 'Tenía una vela en la espalda y un pico de pato.', [158, 76], 'naranja', '#8aa85a'],
  [7, 'Tenía una nariz abultada que tal vez sonaba.', [158, 76], 'turquesa', '#7ab0a8'],
  [9, 'Tenía una cresta hueca en forma de casco.', [158, 76], 'azul', '#8a9ad0'],
  [9, 'Cuidaba de sus crías en el nido.', [158, 76], 'amarillo', '#b09a6a'],
  [4, 'Corría como un avestruz.', [154, 36], 'beige', '#c9b08a'],
  [11, 'Tenía brazos enormes y una joroba.', [152, 48], 'morado', '#9a8aba'],
  [2, 'Protegía sus huevos como un ave.', [150, 50], 'rojo', '#c07a5a'],
  [8, 'Era un Oviraptor gigante con pico.', [150, 48], 'marrón', '#a08a5a'],
  [9, 'Un carnívoro enorme cubierto de plumas.', [142, 38], 'gris', '#6a5a5a'],
  [1, 'Tenía el cuerpo cubierto de plumas sencillas.', [146, 46], 'naranja', '#c98a4a'],
  [11, 'Tenía el hocico largo de cocodrilo para pescar.', [140, 52], 'verde', '#6a9a8a'],
  [8, 'Su hocico largo y delgado estaba hecho para pescar.', [142, 54], 'azul', '#7a8a9a'],
  [13, 'Tenía dientes tan afilados como un tiburón.', [142, 36], 'marrón', '#8a7a6a'],
  [12, 'Cazaba en grupo con otros de su especie.', [142, 38], 'marrón', '#b07a5a'],
  [11, 'Tenía una cresta alta en la espalda.', [142, 38], 'verde', '#9a8a4a'],
  [6, 'Tenía cuernos cortos y una cabeza robusta.', [146, 44], 'rojo', '#b05a4a'],
  [7, 'Era un gran cazador de Sudamérica.', [146, 46], 'morado', '#8a5a6a'],
  [9, 'Tenía un cuerno en la frente, como una corona.', [146, 46], 'marrón', '#a08a5a'],
  [6, 'Era ligero, con patas largas y sin dientes fuertes.', [152, 46], 'amarillo', '#c9b06a'],
  [2, 'Era pequeño y muy ágil.', [148, 48], 'verde', '#7a9a6a'],
  [2, 'Tenía dientes de varios tipos, algo raro.', [146, 50], 'amarillo', '#b0a05a'],
  [4, 'Fue uno de los primeros con armadura.', [158, 76], 'verde', '#9a8a5a'],
  [7, 'Tenía placas en la espalda y púas en la cola.', [158, 76], 'amarillo', '#b09a5a'],
  [10, 'Tenía una maza en la cola para defenderse.', [158, 74], 'azul', '#8ab0c0'],
  [3, 'Tenía una vela en la espalda. ¡No era un dinosaurio!', [160, 90], 'verde', '#7a8a4a'],
  [3, 'Era un pariente prehistórico de los mamíferos.', [156, 74], 'marrón', '#8a7a6a'],
  [2, 'Sobrevivió a la mayor extinción de la Tierra.', [156, 74], 'verde', '#7a9a7a'],
  [3, 'Tenía colmillos como sables.', [158, 74], 'morado', '#9a6a7a'],
  [3, 'Parecía un lagarto enorme con placas.', [156, 74], 'verde', '#6a8a6a'],
  [8, 'Era un pariente gigante del rinoceronte.', [174, 30], 'marrón', '#a58a72'],
  [4, 'Tenía pelo y un gran cuerno en la nariz.', [150, 66], 'marrón', '#8a7660'],
  [5, 'Era un mamífero carnívoro de dientes enormes.', [150, 74], 'marrón', '#8a7a6a'],
  [15, 'Era un lagarto marino con dientes afilados.', [150, 76], 'verde', '#5a8a7a'],
  [12, 'Tenía una mandíbula fuerte para romper conchas.', [150, 78], 'azul', '#5a7a8a'],
  [21, 'Fue uno de los reptiles marinos más grandes.', [150, 72], 'azul', '#5a6a9a'],
  [5, 'Tenía ojos enormes para ver en el mar oscuro.', [162, 73], 'azul', '#5a8a9a'],
  [12, 'Era un ictiosaurio gigante con dientes.', [164, 70], 'azul', '#4a6a8a'],
  [3, 'Nadaba y también podía salir a la orilla.', [170, 26], 'verde', '#6a9a8a'],
  [10, 'Era como un cocodrilo gigante de mar.', [168, 28], 'azul', '#5a7a8a'],
  [6, 'Era un pez enorme con dientes peligrosos.', [156, 78], 'azul', '#8a9aaa'],
  [16, 'Fue un pez gigante que comía plancton.', [154, 80], 'azul', '#6a8a9a'],
  [2, 'Fue uno de los primeros reptiles voladores.', [148, 66], 'marrón', '#c9a06a'],
  [2, 'Tenía una cola larga y dientes afilados.', [148, 66], 'verde', '#8a9a6a'],
  [3, 'Tenía un pico curvado para romper conchas.', [146, 64], 'marrón', '#b0a08a'],
  [3, 'Tenía una cresta enorme en la cabeza.', [148, 66], 'azul', '#6a8a9a'],
  [6, 'Tenía varias filas de dientes que se van cambiando.', [166, 72], 'gris', '#7f97a6'],
  [6, 'Su cabeza con forma de martillo le ayuda a ver a los lados.', [184, 72], 'gris', '#7d8d99'],
  [5, 'Tenía rayas oscuras en la piel, como un tigre.', [166, 72], 'marrón', '#8a7a5a'],
  [4, 'Es uno de los tiburones más rápidos del mar.', [166, 72], 'azul', '#5a8ab0'],
  [2, 'Vive entre los corales y es pequeño.', [166, 72], 'beige', '#b0a080'],
  [18, 'Es el pez más grande del mundo y come plancton.', [166, 72], 'gris', '#6a7a8a'],
  [10, 'Nada con la boca abierta filtrando plancton.', [166, 72], 'verde', '#6a7a6a'],
  [4, 'Tenía un hocico larguísimo y vivía en el mar profundo.', [156, 70], 'rosa', '#d09aa2'],
  [3, 'Puede nadar en agua dulce y en el mar.', [166, 72], 'gris', '#8a8a7a'],
  [6, 'Puede vivir más de 400 años.', [166, 72], 'marrón', '#5a5a4a'],];
// Dieta variada o medida con las alas abiertas
const OMNI = new Set(['Gallimimus', 'Oviraptor', 'Archelon']);
const WING = new Set(['Pteranodon', 'Quetzalcoatlus', 'Dimorfodonte']);
export const SPECIES: Species[] = BASE.map((b, i) => ({
  ...b, omni: OMNI.has(b.name), wing: WING.has(b.name), size: META[i][0], fact: META[i][1], eye: META[i][2], color: META[i][3], hex: META[i][4],
}));

// Complementos que se colocan junto al ojo: [emoji, desplazamiento x, desplazamiento y]
// Los 6 primeros existen desde el principio; el resto son el premio de la segunda colección.
export const ACCESSORIES: [string, number, number][] = [
  ['🎩', 0, -26], ['👑', 0, -26], ['🕶️', 0, 0], ['🎀', -12, -20], ['🧢', -4, -24], ['🎓', 0, -26],
  ['🎈', 10, -34], ['🌈', 0, -34], ['🍦', 6, -28], ['🧸', -14, -26], ['🚀', 8, -32], ['🎸', -10, -24],
  ['🏅', -6, -30], ['🦴', 12, -22],
];
export const BASE_ACC = 6;

type Mode = boolean | 'shadow' | 'fossil';
const FILTER = { shadow: 'filter:brightness(0);opacity:.85', fossil: 'filter:grayscale(1) sepia(.5) brightness(1.45) contrast(.8)' };

// Fondo suave según el hábitat y mejilla rosada: el mismo acabado de
// ilustración infantil para los 110 animales sin redibujarlos uno a uno.
// En sombra/fósil no va fondo, para no cambiar la silueta que hay que adivinar.
const backdrop = (habitat: Habitat) => habitat === 'sea'
  ? '<circle cx="100" cy="74" r="64" fill="#dff5ff" opacity=".72"/>'
    + '<circle cx="38" cy="42" r="5" fill="#fff" opacity=".75"/><circle cx="52" cy="28" r="3.5" fill="#fff" opacity=".7"/>'
    + '<circle cx="164" cy="38" r="4" fill="#fff" opacity=".7"/>'
    + '<path d="M28 128q12-10 24 0t24 0 24 0 24 0 24 0 24 0" fill="none" stroke="#8fd8ec" stroke-width="5" stroke-linecap="round" opacity=".8"/>'
  : habitat === 'sky'
    ? '<ellipse cx="48" cy="36" rx="30" ry="13" fill="#fff" opacity=".82"/><ellipse cx="72" cy="30" rx="24" ry="12" fill="#fff" opacity=".82"/>'
      + '<ellipse cx="142" cy="122" rx="38" ry="14" fill="#fff" opacity=".65"/><ellipse cx="58" cy="132" rx="34" ry="12" fill="#fff" opacity=".55"/>'
    : '<ellipse cx="100" cy="146" rx="92" ry="26" fill="#dff3c8" opacity=".85"/>'
      + '<path d="M30 140q3-12 8-16M42 141q-1-11 4-17M158 141q3-12 8-16M170 142q-1-11 4-17" fill="none" stroke="#8fca6d" stroke-width="4" stroke-linecap="round"/>';
const cheek = (x: number, y: number) =>
  `<ellipse cx="${x - 9}" cy="${y + 11}" rx="7.5" ry="4.5" fill="#ffb3b3" opacity=".55"/>`;
const outlined = (art: string) =>
  `<g stroke="rgba(31,58,72,.17)" stroke-width="2.4" stroke-linejoin="round">${art}</g>`;

export function dino(i: number, mode: Mode = false): string {
  const sp = SPECIES[i % SPECIES.length];
  const style = mode === true ? 'filter:brightness(0);opacity:.18' : mode ? FILTER[mode] : '';
  const scene = mode ? '' : `<g class="animal-scene">${backdrop(sp.habitat)}`
    + '<ellipse cx="100" cy="140" rx="68" ry="6" fill="rgba(31,58,72,.13)"/></g>';
  const face = mode ? '' : cheek(sp.eye[0], sp.eye[1]);
  return `<svg class="animal-art" viewBox="0 0 200 150" aria-hidden="true"${style ? ` style="${style}"` : ''}>${scene}${outlined(sp.art)}${face}</svg>`;
}

export const customSvg = (c: CustomDino) => {
  const col = c.color || '#5a9e48';
  const heads: [string, number, number][] = [
    [`<circle cx="152" cy="54" r="26" fill="${col}"/>`, 168, 48],
    [`<path d="M130 70Q146 32 178 34L196 56Q186 76 152 76z" fill="${col}"/>`, 176, 50],
    [`<ellipse cx="158" cy="52" rx="38" ry="20" fill="${col}"/><path d="M188 52l10 6-10 4z" fill="${col}"/>`, 174, 48],
    [`<circle cx="152" cy="54" r="25" fill="${col}"/><path d="M140 34l6-18 10 16zM160 32l8-18 8 18z" fill="#fff1cf"/>`, 168, 50],
    [`<path d="M128 66Q140 28 168 32Q192 36 190 58Q184 76 152 76Q134 74 128 66z" fill="${col}"/><path d="M136 34l-4-16 12 10zM154 30l2-16 10 14z" fill="${col}"/>`, 172, 50],
    [`<ellipse cx="150" cy="56" rx="26" ry="22" fill="${col}"/><path d="M172 54l24 8-24 8z" fill="#f4c242"/>`, 160, 50],
  ];
  const bodies = [
    `<ellipse cx="90" cy="88" rx="52" ry="32" fill="${col}"/>`,
    `<ellipse cx="90" cy="88" rx="38" ry="40" fill="${col}"/>`,
    `<path d="M40 88Q70 50 130 58Q160 64 156 104Q120 126 60 112z" fill="${col}"/>`,
    `<circle cx="92" cy="88" r="38" fill="${col}"/>`,
    `<ellipse cx="90" cy="90" rx="50" ry="24" fill="${col}"/>`,
    `<path d="M38 92Q40 54 90 50Q140 46 150 88Q146 118 96 116Q50 116 38 92z" fill="${col}"/>`,
  ];
  const tails = [
    `<path d="M52 86Q20 84 6 108Q38 112 62 104z" fill="${col}"/>`,
    `<path d="M54 88Q22 70 4 52Q26 96 62 106z" fill="${col}"/>`,
    `<path d="M54 90Q28 96 8 128Q42 118 66 104z" fill="${col}"/>`,
    `<path d="M54 88Q22 70 4 52Q26 96 62 106z" fill="${col}"/><path d="M22 66l-14-14 12 2zM34 58l-8-18 12 8z" fill="${col}"/>`,
    `<path d="M54 90Q24 98 8 122" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round"/><circle cx="8" cy="124" r="13" fill="${col}"/>`,
    `<path d="M58 88Q34 92 14 116L10 128 24 124 30 134 38 118Q48 104 66 102z" fill="${col}"/>`,
  ];
  const [headArt, ex, ey] = heads[(c.head ?? 0) % heads.length];
  const bodyArt = bodies[(c.body ?? 0) % bodies.length];
  const tailArt = tails[(c.tail ?? 0) % tails.length];
  const legs = `<rect x="68" y="104" width="16" height="38" rx="8" fill="${col}"/><rect x="104" y="104" width="16" height="38" rx="8" fill="${col}"/>`;
  const patterns = [
    '',
    `<circle cx="72" cy="82" r="5" fill="rgba(0,0,0,.18)"/><circle cx="92" cy="96" r="6" fill="rgba(0,0,0,.18)"/><circle cx="112" cy="80" r="4" fill="rgba(0,0,0,.18)"/>`,
    `<path d="M62 70v30M78 64v38M94 62v40M110 68v30" stroke="rgba(0,0,0,.18)" stroke-width="5" stroke-linecap="round"/>`,
    `<ellipse cx="92" cy="99" rx="30" ry="14" fill="rgba(255,255,255,.4)"/>`,
  ];
  const pattern = patterns[(c.pattern ?? 0) % patterns.length];
  const extra = (c.extra ?? 0) % 5;
  const wings = extra === 2
    ? `<path d="M70 72Q36 36 8 46Q30 76 62 88z" fill="rgba(255,255,255,.55)"/><path d="M112 72Q146 36 176 46Q154 76 120 88z" fill="rgba(255,255,255,.55)"/>`
    : '';
  const front = extra === 1
    ? `<path d="M${ex - 18} ${ey - 24}l4-14 10 10zM${ex + 8} ${ey - 26}l10-12 4 16z" fill="#fff1cf"/>`
    : extra === 3
      ? `<path d="M58 66l8-18 8 18zM78 58l8-20 8 20zM98 56l8-20 8 20z" fill="rgba(0,0,0,.25)"/>`
      : extra === 4
        ? `<path d="M${ex - 16} ${ey - 30}l4-12 8 8 8-14 8 14 8-8 4 12z" fill="#ffd23f"/>`
        : '';
  const eyeMode = (c.eyes ?? 0) % 3;
  const eyeArt = eyeMode === 1
    ? `<path d="M${ex - 7} ${ey + 1}q7-8 14 0" fill="none" stroke="#213744" stroke-width="3" stroke-linecap="round"/>`
    : eyeMode === 2
      ? `<circle cx="${ex}" cy="${ey}" r="9" fill="#fff"/><circle cx="${ex + 2}" cy="${ey + 1}" r="5" fill="#213744"/><circle cx="${ex + 4}" cy="${ey - 2}" r="1.5" fill="#fff"/>`
      : `<circle cx="${ex}" cy="${ey}" r="6" fill="#fff"/><circle cx="${ex + 1.5}" cy="${ey + .5}" r="3.5" fill="#213744"/><circle cx="${ex + 3}" cy="${ey - 1}" r="1.2" fill="#fff"/>`;
  return `<svg class="animal-art" viewBox="0 0 200 150" aria-hidden="true"><g class="animal-scene">${backdrop('land')}`
    + `<ellipse cx="100" cy="140" rx="68" ry="6" fill="rgba(31,58,72,.13)"/></g>`
    + outlined(`${tailArt}${wings}${bodyArt}${pattern}${legs}${headArt}${front}${eyeArt}`)
    + `${cheek(ex, ey)}</svg>`;
};

// Complementos sobre un dino creado (el ojo está hacia 168,48)
export function wearCustom(c: CustomDino, list: string[] = []): string {
  const [ex, ey] = [168, 48];
  const items = list.map(e => {
    const a = ACCESSORIES.find(x => x[0] === e);
    return a ? `<span class="acc" style="left:${(ex + a[1]) / 2}%;top:${(ey + a[2]) / 1.5}%">${e}</span>` : '';
  }).join('');
  return `<div class="wrap">${customSvg(c)}${items}</div>`;
}

// El dino con sus complementos puestos
export function wear(i: number, list: string[] = []): string {
  const [ex, ey] = SPECIES[i % SPECIES.length].eye;
  const items = list.map(e => {
    const a = ACCESSORIES.find(x => x[0] === e);
    return a ? `<span class="acc" style="left:${(ex + a[1]) / 2}%;top:${(ey + a[2]) / 1.5}%">${e}</span>` : '';
  }).join('');
  return `<div class="wrap">${dino(i)}${items}</div>`;
}
