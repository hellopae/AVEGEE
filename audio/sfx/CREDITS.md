# audio/sfx - monster attack / hurt sounds (FB5-SF2)

Every file here was cut from a **CC0** recording (Creative Commons Zero, public domain dedication - https://creativecommons.org/publicdomain/zero/1.0/).
The licence of each source page was read on the page itself on 21 Dec 2026 (opengameart.org shows `License(s): CC0`); Kenney's zip also carries its own License.txt saying CC0.
Nothing here is AI-generated, and no source that is CC-BY / NonCommercial was used.

Cut by `scripts/sf1-cut-foe-sfx.py`: mono 44.1 kHz mp3 96 kbit/s, <= 0.75 s, 8 ms fade in / 80 ms fade out, RMS -24 dBFS, peak <= -3 dBFS. Cache id `?v=sf2` (src/sfx.js `FOE_SFX_VER`).

## Which file is which

| family | file | source file | source page (licence shown on the page: CC0) | author | part used |
|---|---|---|---|---|---|
| ghost | foe-ghost-attack-A.mp3 | Ghostmonster sounds_0.mp3 | https://opengameart.org/content/ghostmonster-sounds | (author not shown on the page) | 0.17-1.84 s, loudest 0.75 s |
| ghost | foe-ghost-attack-B.mp3 | Ghostmonster sounds_0.mp3 | https://opengameart.org/content/ghostmonster-sounds | (author not shown on the page) | 3.35-5.54 s, loudest 0.75 s |
| ghost | foe-ghost-hurt-A.mp3 | Ghostmonster sounds_0.mp3 | https://opengameart.org/content/ghostmonster-sounds | (author not shown on the page) | 6.19-8.39 s, loudest 0.75 s |
| ghost | foe-ghost-hurt-B.mp3 | Ghostmonster sounds_0.mp3 | https://opengameart.org/content/ghostmonster-sounds | (author not shown on the page) | 9.90-12.41 s, loudest 0.75 s |
| demon | foe-demon-attack-A.mp3 | monster-sounds-volume-2.zip: Monster-1.wav | https://opengameart.org/content/monster-sound-pack-volume-1 | LFA (made for the FOSS RPG Summoning Wars) | whole clip, 0.75 s |
| demon | foe-demon-attack-B.mp3 | monster-sounds-volume-2.zip: Monster-3.wav | https://opengameart.org/content/monster-sound-pack-volume-1 | LFA | whole clip, 0.69 s |
| demon | foe-demon-hurt-A.mp3 | monster-sounds-volume-2.zip: Monster-4.wav | https://opengameart.org/content/monster-sound-pack-volume-1 | LFA | whole clip, 0.38 s |
| demon | foe-demon-hurt-B.mp3 | monster-sounds-volume-2.zip: Monster-7.wav | https://opengameart.org/content/monster-sound-pack-volume-1 | LFA | whole clip, 0.38 s |
| beast | foe-beast-attack-A.mp3 | monster-snarl-attack.ogg | https://opengameart.org/content/monster-snarls | Snabisch | 0.00-1.22 s |
| beast | foe-beast-attack-B.mp3 | monster-snarls_0.ogg | https://opengameart.org/content/monster-snarls | Snabisch | 0.16-3.53 s, loudest 0.75 s |
| beast | foe-beast-hurt-A.mp3 | dog-frieda-grunt-96khz-01.flac | https://opengameart.org/content/dog-grunt | proteinbeer | whole clip, 0.58 s |
| beast | foe-beast-hurt-B.mp3 | wolf_monster_6.mp3 | https://opengameart.org/content/wolf-monster-sound | (author not shown on the page) | first 0.75 s |
| cyber | foe-cyber-attack-A.mp3 | sci-fi_sounds.zip: Audio/laserSmall_000.ogg | https://opengameart.org/content/sci-fi-sounds | Kenney (www.kenney.nl), Sci-Fi Sounds 1.0 (uploaded by FiveBrosStopMosYT; the zip's License.txt says CC0) | whole clip |
| cyber | foe-cyber-attack-B.mp3 | sci-fi_sounds.zip: Audio/laserSmall_002.ogg | https://opengameart.org/content/sci-fi-sounds | Kenney | whole clip |
| cyber | foe-cyber-hurt-A.mp3 | sci-fi_sounds.zip: Audio/impactMetal_000.ogg | https://opengameart.org/content/sci-fi-sounds | Kenney | whole clip |
| cyber | foe-cyber-hurt-B.mp3 | sci-fi_sounds.zip: Audio/impactMetal_002.ogg | https://opengameart.org/content/sci-fi-sounds | Kenney | whole clip |
| boss | foe-boss-attack-A.mp3 | troll-roars_0.ogg | https://opengameart.org/content/big-scary-troll-sounds | System G6 (made for the Hexen mod Mortila) | 0.00-1.17 s, loudest 0.75 s |
| boss | foe-boss-attack-B.mp3 | troll-roars_0.ogg | https://opengameart.org/content/big-scary-troll-sounds | System G6 | 3.60-4.78 s, loudest 0.75 s |
| boss | foe-boss-hurt-A.mp3 | scrapped-troll-sounds.ogg | https://opengameart.org/content/big-scary-troll-sounds | System G6 | 0.00-1.27 s, loudest 0.75 s |
| boss | foe-boss-hurt-B.mp3 | scrapped-troll-sounds.ogg | https://opengameart.org/content/big-scary-troll-sounds | System G6 | 4.10-5.39 s, loudest 0.75 s |

Exact output names (20 files): `foe-{ghost,demon,beast,cyber,boss}-{attack,hurt}-{A,B}.mp3`.

Families by foe sprite (src/sfx.js `foeSoundGroup`): ghost = spirits / ghosts / souls / skeleton (mob-pret ... mob-skeleton, soul-*, mob-q-*) · beast = mob-werewolf · demon = mob-cyber-guard / lancer / brute and anything unknown · cyber = mob-bot / bug / worm · boss = any boss / zone boss.

## Direct download URLs used

- https://opengameart.org/sites/default/files/Ghostmonster%20sounds_0.mp3
- https://opengameart.org/sites/default/files/monster-sounds-volume-2.zip
- https://opengameart.org/sites/default/files/monster-snarl-attack.ogg
- https://opengameart.org/sites/default/files/monster-snarls_0.ogg
- https://opengameart.org/sites/default/files/dog-frieda-grunt-96khz-01.flac
- https://opengameart.org/sites/default/files/wolf_monster_6.mp3
- https://opengameart.org/sites/default/files/sci-fi_sounds.zip
- https://opengameart.org/sites/default/files/troll-roars_0.ogg
- https://opengameart.org/sites/default/files/scrapped-troll-sounds.ogg

Note: the OpenGameArt page titled "Monster Sound Pack, Volume 1" links a zip named `monster-sounds-volume-2.zip`; that zip is the one used.
The clips were picked by source description and waveform measurements (length, loudness, spectrum), not by ear - a human should listen once and swap any take that does not fit its family (change the line in the SRC table of the cut script and re-run).

## Battle effects `fx-*.mp3` (SFX2 B1, 25 Dec 2569)

The takes the owner listened to in the SFX1 sample clip (sword cuts, blasts, beams, lightning, metal). Synthesised takes are this project's own work (studio repo, `Output/Toby/2026-12-25-sfx1/effects.py`);
recorded parts are **CC0** only (licence read on each OpenGameArt page on 25 Dec 2569). No CC-BY / NonCommercial source, nothing AI-generated as audio.
Cut by `scripts/sfx2-cut-battle-fx.py`: mono 44.1 kHz mp3 96 kbit/s, momentary -17 LUFS. Cache id `?v=sfx2` (src/sfx.js `BATTLE_FX_VER`). About 129 KB in all.

| file | what it is | made from | source (CC0) | author |
|---|---|---|---|---|
| fx-s1.mp3 | sword cut 1 | synthesised | - | AVEGEE |
| fx-s2.mp3 | heavy cut | synthesised + swish-9.wav | https://opengameart.org/content/swishes-sound-pack | artisticdude |
| fx-s3.mp3 | two cuts, clang | swish-7.wav; sword.6.ogg, sword_clash.2.ogg | https://opengameart.org/content/swishes-sound-pack · https://opengameart.org/content/20-sword-sound-effects-attacks-and-clashes | artisticdude · StarNinjas |
| fx-b1.mp3 | deep boom | synthesised | - | AVEGEE |
| fx-b2.mp3 | crack and debris | explosion.wav; sfx100v2_stones_02.ogg + synthesised low | https://opengameart.org/content/explosion-0 · https://opengameart.org/content/100-cc0-sfx-2 | TinyWorlds · rubberduck |
| fx-b3.mp3 | suck-in, double blast | synthesised + explosionCrunch_003, lowFrequency_explosion_000 | https://opengameart.org/content/sci-fi-sounds | Kenney |
| fx-l1.mp3 | charged beam | synthesised | - | AVEGEE |
| fx-l3.mp3 | light beam | synthesised | - | AVEGEE |
| fx-t1.mp3 | lightning strike | synthesised | - | AVEGEE |
| fx-t2.mp3 | electric arc | synthesised | - | AVEGEE |
| fx-metal.mp3 | metal impact | impactMetal_000.ogg | https://opengameart.org/content/sci-fi-sounds | Kenney |
