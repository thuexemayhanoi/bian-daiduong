import {buildPilotSupplement} from './draft-pilot-supplements.js';
import {buildSetDraft} from './draft-sets.js';
import {buildFossilsMythDraft} from './draft-fossils-myth.js';
import {buildMiscSVDraft} from './draft-misc-sv.js';
import {buildLivingDraft} from './draft-living.js';
import {buildShipDraft} from './draft-ships.js';
import {buildHumanDraft} from './draft-humans.js';
const map=Object.freeze({'living-draft':buildLivingDraft,'pt-draft':buildShipDraft,'human-draft':buildHumanDraft,'draft-fossils-myth':buildFossilsMythDraft,'misc-sv-draft':buildMiscSVDraft,'set-draft':buildSetDraft,'fossil-tooth':buildPilotSupplement,'temperate-rock-reef':buildPilotSupplement,'rov-optics':buildPilotSupplement,'water-samples':buildPilotSupplement});
export function draftRig(def){return Object.hasOwn(map,def.builder)?map[def.builder](def):null;}
