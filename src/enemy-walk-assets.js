// ART-MOB-WALK: all approved zone strips; other keys retain their standing fallback.
// Four equal square frames, transparent background, bottom-center pivot, facing RIGHT.
export const ENEMY_WALK_ART = new Set([
  'mob-pret',
  'mob-pret2',
  'mob-werewolf',
  'mob-krahang',
  'mob-pop',
  'mob-tanee',
  'mob-gaki',
  'mob-kasha',
  'mob-nukekubi',
  'mob-hitodama',
  'mob-skeleton',
  'mob-bot',
  'mob-bug',
  'mob-worm',
  'mob-cyber-guard',
  'mob-cyber-lancer',
  'mob-cyber-brute',
]);
export const enemyWalkReady = key => ENEMY_WALK_ART.has(key);

// Four columns of walking poses: front in row 0, back in row 1.
export const ENEMY_VERTICAL_ART = new Set([
  'mob-pret', 'mob-pret2', 'mob-werewolf', 'mob-krahang', 'mob-pop', 'mob-tanee',
  'mob-gaki', 'mob-kasha', 'mob-nukekubi', 'mob-hitodama',
  'mob-skeleton',
  'mob-bot', 'mob-bug', 'mob-worm', 'mob-cyber-guard', 'mob-cyber-lancer', 'mob-cyber-brute',
]);
export const enemyVerticalReady = key => ENEMY_VERTICAL_ART.has(key);
