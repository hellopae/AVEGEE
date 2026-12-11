// Regional courtroom spirits share semantic portrait keys with the cases.
// Each region owns its artwork; changing Yama's outfit never changes the souls.
export const SPIRIT_ARCHETYPES = ['worker', 'executive', 'officer', 'cleric', 'woman', 'clerk', 'boy', 'girl', 'business', 'elder-woman'];
export const DEDICATED_SPIRIT_ART = Object.freeze({
  'soul-nurse': 'img/soul-nurse-v2.webp',
  'soul-deva': 'img/soul-deva-v2.webp',
  spirit7: 'img/spirit7-v2.webp',
});
const numbered = ['worker', 'business', 'officer', 'clerk', 'executive', 'clerk', 'woman', 'worker', 'elder-woman', 'girl'];
const named = {
  pol: 'officer', gen: 'officer', nun: 'woman', recruit: 'officer',
  star: 'worker', lord: 'business', girl: 'girl', boy: 'boy',
  deva: 'worker', nurse: 'woman', monk: 'cleric',
};
export function regionalSpiritAliases(zone) {
  const folder = { th: 'Thai', asia: 'Asia', west: 'West', cyberhell: 'CyberHell' }[zone];
  if (!folder) return {};
  const path = type => `${folder}/spirit-${type}-${zone}-v2.webp`;
  const alias = (key, type) => [`${key}-${zone}`, DEDICATED_SPIRIT_ART[key]?.slice(4) || path(type)];
  return Object.fromEntries([
    ...SPIRIT_ARCHETYPES.map(type => alias(`spirit-${type}`, type)),
    ...numbered.map((type, i) => alias(`spirit${i + 1}`, type)),
    ...Object.entries(named).map(([key, type]) => alias(`soul-${key}`, type)),
  ]);
}
