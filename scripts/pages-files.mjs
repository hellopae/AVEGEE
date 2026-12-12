import { execFileSync } from 'node:child_process';

// Ask rsync to apply the same path rules as the Pages copy, including anchored globs.
export function pagesFiles({ exclude = 'scripts/deploy-exclude.txt', extra = [] } = {}) {
  const listing = execFileSync('rsync', [
    '-rn', '--list-only', `--exclude-from=${exclude}`,
    ...extra.map(pattern => `--exclude=${pattern}`),
    'index.html', '.nojekyll', 'src', 'img', 'audio', '_site/',
  ], { encoding: 'utf8' });
  return new Set(Array.from(listing.matchAll(/^-\S+\s+[\d,]+\s+\d{4}\/\d{2}\/\d{2}\s+\d{2}:\d{2}:\d{2}\s+(.+)$/gm), match => match[1]));
}
