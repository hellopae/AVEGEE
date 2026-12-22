import {junction} from './th-asia.js';
import {gate} from './gate.js';
import {west} from './west.js';
import {pool} from './pool.js';
import {north} from './north.js';
import {east} from './east.js';
import {middle} from './return.js';
import {cave} from './cave.js';
import {dock} from './dock.js';
import {jade} from './jade.js';

// Bounds are mask patches, not scissors for buildings or rails. The baker
// evaluates the union first, including neighbouring bases at shared edges.
export const regions={bp1:junction,gate,west,pool,north,east,middle,cave,dock,jade};
