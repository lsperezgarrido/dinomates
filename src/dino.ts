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
];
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

export function dino(i: number, mode: Mode = false): string {
  const art = SPECIES[i % SPECIES.length].art;
  const style = mode === true ? 'filter:brightness(0);opacity:.18' : mode ? FILTER[mode] : '';
  return `<svg viewBox="0 0 200 150" aria-hidden="true"${style ? ` style="${style}"` : ''}>${art}</svg>`;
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
