// Regional courtroom spirits share semantic portrait keys with the cases.
// Each region owns its artwork; changing Yama's outfit never changes the souls.
export const SPIRIT_ARCHETYPES = ['worker', 'executive', 'officer', 'cleric', 'woman', 'clerk', 'boy', 'girl', 'business', 'elder-woman'];
const recruit = 'img/Thai/spirit-recruit-th-v3.webp';
export const DEDICATED_SPIRIT_ART = Object.freeze({
  'soul-nurse': 'img/soul-nurse-v2.webp',
  'soul-deva': 'img/soul-deva-v2.webp',
  'soul-pol': 'img/souls-named/soul-pol-v2.webp',
  'soul-gen': 'img/souls-named/soul-gen-v2.webp',
  'soul-lord': 'img/souls-named/soul-lord-v2.webp',
  'soul-star': 'img/souls-named/soul-star-v2.webp',
  'soul-monk': 'img/souls-named/soul-monk-v2.webp',
  'soul-nun': 'img/souls-named/soul-nun-v2.webp',
  'soul-recruit': recruit,
  'spirit-recruit': recruit,
  spirit7: 'img/spirit7-v2.webp',
});
const numbered = ['worker', 'business', 'officer', 'clerk', 'executive', 'clerk', 'woman', 'worker', 'elder-woman', 'girl'];
const refreshed = {
  th: ['worker', 'officer', 'clerk'],
  asia: ['worker', 'officer', 'cleric', 'clerk'],
  west: ['worker', 'officer', 'cleric', 'clerk'],
  cyberhell: ['worker', 'officer', 'cleric', 'clerk'],
};
export function regionalSpiritAliases(zone) {
  const folder = { th: 'Thai', asia: 'Asia', west: 'West', cyberhell: 'CyberHell' }[zone];
  if (!folder) return {};
  const path = type => {
    const version = refreshed[zone].includes(type) ? 3 : 2;
    return `${folder}/spirit-${type}-${zone}-v${version}.webp`;
  };
  const alias = (key, type) => [`${key}-${zone}`, DEDICATED_SPIRIT_ART[key]?.slice(4) || path(type)];
  return Object.fromEntries([
    ...SPIRIT_ARCHETYPES.map(type => alias(`spirit-${type}`, type)),
    ...numbered.map((type, i) => alias(`spirit${i + 1}`, type)),
    alias('soul-girl', 'girl'),
    alias('soul-boy', 'boy'),
    ...Object.entries(DEDICATED_SPIRIT_ART).filter(([key]) => key !== 'spirit7')
      .map(([key, src]) => [`${key}-${zone}`, src.slice(4)]),
  ]);
}
