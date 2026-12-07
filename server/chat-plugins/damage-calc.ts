// Damage Calculator backend: rebuilds both Pokemon in throwaway battles and reads damage from the real sim.
import { Battle } from '../../sim/battle';
import type { Pokemon } from '../../sim/pokemon';
import type { PokemonSet } from '../../sim/teams';

const FORMAT = 'indigostarstormsingles';
const DOUBLES_FORMAT = 'indigostarstormdoubles';
const STAT_IDS = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'] as const;
const BOOST_IDS = ['atk', 'def', 'spa', 'spd', 'spe', 'accuracy', 'evasion'] as const;
const STAT_LABELS: { [k: string]: string } = { hp: 'HP', atk: 'Atk', def: 'Def', spa: 'SpA', spd: 'SpD', spe: 'Spe' };
const CRIT_MULT = [96, 64, 48, 24, 16, 12, 8, 6, 4, 3, 2, 1.5, 1.333, 1.2, 1];
const MAX_TURNS = 9;
// A fixed seed keeps anything random at switch-in (Moody, Trace targets) stable between requests.
const SEED = '1,2,3,4' as const;
// Side conditions that only matter for KO chances through entry damage.
const HAZARD_IDS = ['stealthrock', 'spikes', 'caltrops', 'fluxscraps'];
// Hazards whose entry effect changes the Pokemon (Speed drops, poison) rather than just its HP.
const ENTRY_EFFECT_IDS = ['stickyweb', 'toxicspikes', 'toxicthread'];
// Weather conditions use internal names ("SunnyDay"), so descriptions use Smogon-style labels instead.
const WEATHER_LABELS: { [id: string]: string } = {
	raindance: 'Rain', primordialsea: 'Heavy Rain', sandstorm: 'Sand', sunnyday: 'Sun', desolateland: 'Harsh Sunshine',
	hail: 'Hail', snowscape: 'Snow', deltastream: 'Strong Winds', turbulentwinds: 'Turbulent Winds', eclipse: 'Eclipse',
};
const conditionName = (id: string) => {
	const name = WEATHER_LABELS[toID(id)] || Dex.conditions.get(id).name || id;
	return name.charAt(0).toUpperCase() + name.slice(1);
};

interface CalcMove { name: string; crit?: boolean; hits?: number }
interface CalcMon {
	species: string; level?: number; nature?: string; gender?: string; size?: string; guardAction?: string; guardCrit?: boolean;
	ability?: string; ability2?: string; item?: string;
	teraType?: string; tera?: boolean;
	jvs?: Partial<Record<string, number>>; boosts?: Partial<Record<string, number>>;
	hp?: number; status?: string; fearStacks?: number; auraAbility?: string;
	volatiles?: string[]; moves?: CalcMove[];
	// Battle Calculator inputs: exact stats from a battle request, HP known only as a percentage, and battle counters.
	stats?: Partial<Record<string, number>>; hpPercent?: number; dragonCheer?: number; stockpile?: number;
}
// A doubles partner only needs what can affect its ally or be hit: species, abilities, item and the move it's using.
interface CalcPartner {
	species: string; level?: number; ability?: string; ability2?: string; item?: string; move?: string; guardAction?: string;
	nature?: string; jvs?: { [stat: string]: number }; boosts?: { [stat: string]: number };
}
interface CalcSide {
	pokemon: CalcMon; partner?: CalcPartner | null; conditions?: { [id: string]: number | boolean };
	partnerEffects?: { [id: string]: boolean } | null;
}
// Ally abilities that work from an untargetable stand-in, and ones that need a real ally to draw moves in.
const ALLY_ABILITY_IDS = [
	'aromaveil', 'aurabreak', 'battery', 'beadsofruin', 'damp', 'darkaura', 'fairyaura', 'flowergift', 'flowerveil', 'friendguard', 'infernalheat',
	'minus', 'powerspot', 'spiritguide', 'steelyspirit', 'supersteelyspirit', 'sweetveil', 'swordofruin', 'tabletsofruin', 'vesselofruin',
];
const REDIRECT_ABILITY_IDS = ['fluxconduit', 'lightningrod', 'magnetpull', 'plus', 'stormdrain', 'stormseye'];
const allyAbilities = (req: CalcRequest, side: number, ids = ALLY_ABILITY_IDS) =>
	isDoubles(req) ? ids.filter(id => req.sides[side].partnerEffects?.[id]) : [];

/** Gives a Pokemon extra abilities without their switch-in effects, and makes hasAbility see them. */
function lendAbilities(battle: Battle, pokemon: Pokemon, ids: string[]) {
	if (!ids.length) return;
	for (const id of ids) {
		const key = `ability:${id}`;
		pokemon.volatiles[key] = battle.initEffectState({ id: key, name: battle.dex.abilities.get(id).name, target: pokemon });
	}
	const hasAbility = pokemon.hasAbility.bind(pokemon);
	(pokemon as any).hasAbility = (ability: string | string[]) =>
		hasAbility(ability) || (Array.isArray(ability) ? ability : [ability]).some(a => ids.includes(toID(a)));
}
interface CalcRequest {
	id?: number; gameType?: string;
	// Doubles with no partner on a side: false keeps spread moves single-target, true assumes a second target is there.
	assumeSecondTarget?: boolean;
	sides: [CalcSide, CalcSide];
	field?: { weather?: string; terrain?: string; pseudoWeather?: string[] };
	selected?: { side: number; move: number };
	// The move each side is using this turn, which decides turn order along with Speed.
	chosen?: [number, number];
	// Damage ranges only: skips KO chances, hazards, end-of-turn effects and descriptions.
	lite?: boolean;
}
// A switch that drops one effect, used to test whether that effect changed the damage.
type Drop = { kind: 'item' | 'ability1' | 'ability2' | 'tera' | 'volatile' | 'status', side: number, id?: string } |
	{ kind: 'weather' | 'terrain' | 'pseudo' | 'sidecond', side?: number, id?: string };

const clamp = (n: any, lo: number, hi: number, def: number) => {
	const v = Math.trunc(Number(n));
	return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : def;
};

function buildSet(mon: CalcMon, drop?: Drop, side?: number): PokemonSet {
	const jvs: any = {};
	for (const s of STAT_IDS) jvs[s] = clamp(mon.jvs?.[s], 0, 64, 0);
	const dropHere = drop && 'side' in drop && drop.side === side;
	// Slot 5 is the Guard Action the calc appends, not part of the real moveset.
	const moves = (mon.moves || []).slice(0, 4).map(m => m?.name).filter(n => n && Dex.moves.get(n).exists) as string[];
	return {
		name: Dex.species.get(mon.species).name,
		species: mon.species,
		item: dropHere && drop.kind === 'item' ? '' : (mon.item || ''),
		ability: dropHere && drop.kind === 'ability1' ? 'noability' : (mon.ability || 'noability'),
		ability2: dropHere && drop.kind === 'ability2' ? '' : (mon.ability2 || ''),
		moves: moves.length ? moves : ['Splash'],
		nature: mon.nature || 'Hardy',
		gender: mon.gender || '',
		ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
		jvs, level: clamp(mon.level, 1, 100, 50),
		teraType: mon.teraType || undefined,
		size: ['XS', 'S', 'M', 'L', 'XL'].includes(mon.size || '') ? mon.size : 'M',
		guardAction: mon.guardAction || undefined,
	};
}

const isDoubles = (req: CalcRequest) => req.gameType === 'doubles';
const hasPartner = (req: CalcRequest, side: number) => !!req.sides[side].partner?.species && Dex.species.get(req.sides[side].partner!.species).exists;
const STAND_IN: CalcMon = { species: 'Magikarp', level: 1, moves: [{ name: 'Splash' }] };

function buildPartnerSet(partner: CalcPartner): PokemonSet {
	return buildSet({
		species: partner.species, level: partner.level, ability: partner.ability, ability2: partner.ability2, item: partner.item,
		guardAction: partner.guardAction, moves: partner.move ? [{ name: partner.move }] : [],
		nature: partner.nature, jvs: partner.jvs,
	});
}

function newBattle(req: CalcRequest, drop?: Drop, preStart?: (battle: Battle) => void) {
	const doubles = isDoubles(req);
	const battle = new Battle({ formatid: (doubles ? DOUBLES_FORMAT : FORMAT) as ID, seed: SEED });
	for (let i = 0; i < 2; i++) {
		const team = [buildSet(req.sides[i].pokemon, drop, i)];
		// Flower Gift only helps allies from a Cherrim, so the stand-in becomes one when it's toggled.
		const standIn = allyAbilities(req, i).includes('flowergift') ? { ...STAND_IN, species: 'Cherrim' } : STAND_IN;
		if (doubles) team.push(hasPartner(req, i) ? buildPartnerSet(req.sides[i].partner!) : buildSet(standIn));
		battle.setPlayer(i === 0 ? 'p1' : 'p2', { name: `Calc ${i + 1}`, team });
	}
	if (preStart) preStart(battle);
	if (battle.requestState === 'teampreview') {
		battle.choose('p1', doubles ? 'team 12' : 'team 1');
		battle.choose('p2', doubles ? 'team 12' : 'team 1');
	}
	if (doubles) {
		for (let i = 0; i < 2; i++) {
			if (hasPartner(req, i) || req.assumeSecondTarget) continue;
			// No partner and no assumed second target: take the stand-in out so spread moves stay single-target.
			const standIn = battle.sides[i].active[1];
			if (!standIn) continue;
			if (allyAbilities(req, i).length) {
				// It still has to be on the field to lend its ally abilities, so it just can't be targeted.
				(standIn as any).calcPhantom = true;
			} else {
				standIn.hp = 0;
				standIn.fainted = true;
			}
		}
	}
	return battle;
}

/** Swaps in exact stats (a battle request's own numbers) in place of ones rebuilt from nature and JVs. */
function applyStatOverrides(pokemon: Pokemon, mon: CalcMon) {
	if (!mon.stats) return;
	for (const s of STAT_IDS) {
		const value = clamp(mon.stats[s], 0, 9999, 0);
		if (!value) continue;
		if (s === 'hp') {
			pokemon.maxhp = pokemon.baseMaxhp = value;
			pokemon.hp = value;
		} else {
			pokemon.baseStoredStats[s] = pokemon.storedStats[s] = value;
		}
	}
}

function applyMonState(battle: Battle, pokemon: Pokemon, mon: CalcMon, foe: Pokemon, drop?: Drop, side?: number) {
	const dropHere = drop && 'side' in drop && drop.side === side;
	applyStatOverrides(pokemon, mon);
	const species = Dex.species.get(mon.species);
	if (species.forme.startsWith('Mega')) {
		(pokemon as any).megaEvoOriginalSpecies = species.baseSpecies;
		(pokemon as any).megaEvoLetter = species.forme.match(/^Mega-([A-Z])$/)?.[1] || 'X';
	}
	const wantItem = dropHere && drop.kind === 'item' ? '' : toID(mon.item);
	if (pokemon.item !== wantItem) pokemon.setItem(wantItem);
	pokemon.clearStatus();
	const status = dropHere && drop.kind === 'status' ? '' : toID(mon.status);
	if (status === 'aura' && mon.auraAbility) {
		const auraSource = { effectType: 'Move', id: 'calcaura', name: 'Aura', auraAbility: mon.auraAbility, auraName: mon.auraAbility, auraDuration: 5 };
		pokemon.setStatus('aura', foe, auraSource as any, true);
	} else if (status && status !== 'aura') {
		pokemon.setStatus(status, foe, null, true);
		if (status === 'fear') pokemon.statusState.fearStacks = clamp(mon.fearStacks, 0, 9, 0);
	}
	const boosts: any = {};
	for (const b of BOOST_IDS) boosts[b] = clamp(mon.boosts?.[b], -6, 6, 0);
	Object.assign(pokemon.boosts, boosts);
	if (mon.tera && mon.teraType && !(dropHere && drop.kind === 'tera')) {
		pokemon.teraType = mon.teraType;
		battle.actions.terastallize(pokemon);
	}
	for (const v of mon.volatiles || []) {
		if (dropHere && drop.kind === 'volatile' && drop.id === toID(v)) continue;
		if (battle.dex.conditions.get(v).exists) pokemon.addVolatile(v, foe);
	}
	if (mon.dragonCheer) {
		pokemon.m.dragoncheer = clamp(mon.dragonCheer, 0, 3, 0);
		pokemon.syncDragonCheerCrit();
	}
	if (mon.stockpile) {
		pokemon.m.stockpile = clamp(mon.stockpile, 0, 6, 0);
		pokemon.restoreStockpile();
	}
	if (mon.hp !== undefined && mon.hp !== null) {
		pokemon.hp = clamp(mon.hp, 1, pokemon.maxhp, pokemon.maxhp);
	} else if (typeof mon.hpPercent === 'number') {
		pokemon.hp = clamp(Math.round(pokemon.maxhp * mon.hpPercent / 100), 1, pokemon.maxhp, pokemon.maxhp);
	}
}

/** Applies the whole request (field, sides, Pokemon state) on top of a freshly started battle. */
function applyState(battle: Battle, req: CalcRequest, drop?: Drop, skipHazards = false) {
	const field = req.field || {};
	battle.field.clearWeather();
	battle.field.clearTerrain();
	for (const id of Object.keys(battle.field.pseudoWeather)) battle.field.removePseudoWeather(id);
	const p1 = battle.sides[0].active[0];
	if (field.weather && !(drop?.kind === 'weather')) battle.field.setWeather(field.weather, p1);
	if (field.terrain && !(drop?.kind === 'terrain')) battle.field.setTerrain(field.terrain, p1);
	for (const id of field.pseudoWeather || []) {
		if (drop?.kind === 'pseudo' && drop.id === toID(id)) continue;
		if (battle.dex.conditions.get(id).exists) battle.field.addPseudoWeather(id, p1);
	}
	for (let i = 0; i < 2; i++) {
		const side = battle.sides[i];
		for (const id in req.sides[i].conditions || {}) {
			const value = req.sides[i].conditions![id];
			if (!value) continue;
			if (skipHazards && HAZARD_IDS.includes(toID(id))) continue;
			if (drop?.kind === 'sidecond' && drop.side === i && drop.id === toID(id)) continue;
			if (!battle.dex.conditions.get(id).exists) continue;
			const layers = typeof value === 'number' ? clamp(value, 1, 3, 1) : 1;
			for (let l = 0; l < layers; l++) side.addSideCondition(id, side.foe.active[0]);
		}
	}
	for (let i = 0; i < 2; i++) {
		applyMonState(battle, battle.sides[i].active[0], req.sides[i].pokemon, battle.sides[1 - i].active[0], drop, i);
		// Partners start clean: their held item back, no status, and only the boosts set in the calc.
		const partner = battle.sides[i].active[1];
		if (partner && hasPartner(req, i)) {
			const wantItem = toID(req.sides[i].partner!.item);
			if (partner.item !== wantItem) partner.setItem(wantItem);
			partner.clearStatus();
			partner.clearBoosts();
			for (const b of BOOST_IDS) partner.boosts[b] = clamp(req.sides[i].partner!.boosts?.[b], -6, 6, 0);
		}
		const effects = isDoubles(req) ? req.sides[i].partnerEffects : null;
		if (partner && !partner.fainted && effects) {
			const phantom = !!(partner as any).calcPhantom;
			if (effects.followme && !phantom) partner.addVolatile('followme');
			if (effects.ragepowder && !phantom) partner.addVolatile('ragepowder');
			lendAbilities(battle, partner, [...allyAbilities(req, i), ...(phantom ? [] : allyAbilities(req, i, REDIRECT_ABILITY_IDS))]);
		}
	}
	// Everyone on the field counts as having just switched in over their side's Sticky Web, Toxic Spikes and Toxic Thread.
	for (let i = 0; i < 2; i++) {
		const side = battle.sides[i];
		for (const id of ENTRY_EFFECT_IDS) {
			if (!side.sideConditions[id]) continue;
			for (const pokemon of side.active) {
				if (pokemon && !pokemon.fainted) battle.singleEvent('SwitchIn', battle.dex.conditions.get(id), side.sideConditions[id], pokemon);
			}
		}
	}
}

interface MoveResult {
	name: string; type: string; category: string; bp: number; hits: number;
	perHit: number[][]; immune: boolean; status: boolean; typeMod: number; critChance: number;
	atkStat: string; defStat: string;
	movesFirst?: boolean; foeMove?: string;
	// Doubles: whether the move reaches this target at all, who it went to instead, and how many hits landed here.
	notTargeted?: boolean; redirectedTo?: string; hitsOnTarget?: number; blocked?: boolean;
	targetHp?: number; targetMaxHp?: number; targetName?: string;
	// The effectiveness tooltip payload ("HEADER##ENTRIES") for this hit.
	chain?: string;
}

/** The move a Pokemon is using this turn: its chosen move for a main Pokemon, its one listed move for a partner. */
function chosenMoveOf(req: CalcRequest, side: number, slot: number) {
	if (slot === 1) return req.sides[side].partner?.move || '';
	const moves = req.sides[side].pokemon.moves || [];
	const idx = req.chosen?.[side] ?? 0;
	return moves[idx]?.name || moves.find(m => m?.name)?.name || '';
}

/** Runs the move through the same ModifyType/ModifyMove/PrepareHit/TryHit steps a real move takes, then pins each roll. */
function computeMove(req: CalcRequest, atkSide: number, moveIdx: number, crit: boolean, drop?: Drop, maxOnly = false, targetSlot = 0): MoveResult | null {
	const calcMove = req.sides[atkSide].pokemon.moves?.[moveIdx];
	if (!calcMove?.name || !Dex.moves.get(calcMove.name).exists) return null;
	const battle = newBattle(req, drop);
	applyState(battle, req, drop, true);
	const attacker = battle.sides[atkSide].active[0];
	const defender = battle.sides[1 - atkSide].active[0];
	const target = battle.sides[1 - atkSide].active[targetSlot];
	if (!target || target.fainted) return null;
	const dexMove = battle.dex.moves.get(calcMove.name);
	let move = battle.dex.getActiveMove(dexMove.id);
	battle.setActiveMove(move, attacker, defender);
	battle.singleEvent('ModifyType', move, null, attacker, defender, move, move);
	battle.singleEvent('ModifyMove', move, null, attacker, defender, move, move);
	move = battle.runEvent('ModifyType', attacker, defender, move, move);
	move = battle.runEvent('ModifyMove', attacker, defender, move, move);
	const base: MoveResult = {
		name: dexMove.name, type: move?.type || dexMove.type, category: move?.category || dexMove.category,
		bp: move?.basePower || 0, hits: 0, perHit: [], immune: false, status: false, typeMod: 0, critChance: 0,
		atkStat: '', defStat: '', targetHp: target.hp, targetMaxHp: target.maxhp, targetName: target.species.name,
	};
	if (!move) return { ...base, immune: true };
	if (move.category === 'Status') return { ...base, status: true };
	base.atkStat = move.overrideOffensiveStat || (move.category === 'Physical' ? 'atk' : 'spa');
	base.defStat = move.overrideDefensiveStat || (move.category === 'Physical' ? 'def' : 'spd');

	// Real targeting: redirection, smart targets and the spread modifier all come from the sim's own target selection.
	let targets = attacker.getMoveTargets(move, defender).targets.filter(t => !(t as any).calcPhantom);
	if (targets.length > 1 && !move.smartTarget) move.spreadHit = true;
	const singleTarget = targets.length === 1 && !['allAdjacent', 'allAdjacentFoes', 'all', 'foeSide'].includes(move.target);
	if (singleTarget && targets[0] !== defender && !targets[0].isAlly(attacker)) base.redirectedTo = targets[0].species.name;

	// Payback, Fishious Rend, Analytic and the like ask the queue whether a target still has to move this turn.
	const priority = battle.runEvent('ModifyPriority', attacker, defender, move, move.priority);
	const others = [
		{ pokemon: defender, move: chosenMoveOf(req, 1 - atkSide, 0) },
		{ pokemon: battle.sides[1 - atkSide].active[1], move: chosenMoveOf(req, 1 - atkSide, 1) },
		{ pokemon: battle.sides[atkSide].active[1], move: chosenMoveOf(req, atkSide, 1) },
	];
	for (const [i, other] of others.entries()) {
		if (!other.pokemon || other.pokemon.fainted || (i > 0 && !other.move)) continue;
		let otherMove = other.move && battle.dex.moves.get(other.move).exists ? battle.dex.getActiveMove(other.move) : null;
		const otherPriority = otherMove ? battle.runEvent('ModifyPriority', other.pokemon, attacker, otherMove, otherMove.priority) : 0;
		const first = priority > otherPriority || (priority === otherPriority && attacker.getActionSpeed() >= other.pokemon.getActionSpeed());
		if (i === 0) {
			base.movesFirst = first;
			base.foeMove = otherMove?.name || '';
		}
		if (first) {
			if (!otherMove) otherMove = battle.dex.getActiveMove('splash');
			battle.queue.list.push({ choice: 'move', pokemon: other.pokemon, order: 200, priority: otherPriority, speed: other.pokemon.getActionSpeed(), move: otherMove } as any);
		} else if (otherMove && otherMove.category === 'Status' && other.pokemon.side !== attacker.side) {
			// The foe moves first, so run its status move (Guard Action, Protect, Wide Guard, Reflect...) through the real engine
			// and let its effects stand when this move arrives. Protect checks the queue for a pending action first.
			const pending = { choice: 'move', pokemon: attacker, order: 200, priority, speed: attacker.getActionSpeed(), move } as any;
			battle.queue.list.push(pending);
			battle.actions.useMove(otherMove, other.pokemon, { target: attacker });
			battle.queue.list.splice(battle.queue.list.indexOf(pending), 1);
			battle.setActiveMove(move, attacker, defender);
		}
	}

	battle.singleEvent('PrepareHit', move, {}, defender, attacker, move);
	battle.runEvent('PrepareHit', attacker, defender, move);
	// Better Than One and Three Minded reach for the other foe when aimed at just one.
	if ((move.multihitType === 'betterthanone' || move.multihitType === 'threeminded') && targets.length === 1) {
		const other = attacker.side.foe.active.find(foe => foe && foe.hp && foe !== targets[0] && !(foe as any).calcPhantom);
		if (other) targets = [targets[0], other];
	}
	if (!targets.includes(target)) return { ...base, notTargeted: true };
	const tryHit = battle.runEvent('TryHit', [target], attacker, move)[0];
	if (tryHit === false || tryHit === null) return { ...base, immune: true };
	// Protection effects like Wide Guard stop the move with NOT_FAIL rather than a failure.
	if (tryHit === battle.NOT_FAIL) return { ...base, immune: true, blocked: true };
	let critRatio = (move.critRatio || 0) + (attacker.boosts.crit || 0);
	critRatio = battle.runEvent('ModifyCritRatio', attacker, target, move, critRatio);
	base.critChance = dexMove.willCrit ? 1 : critRatio > 0 ? 1 / CRIT_MULT[Math.min(critRatio, CRIT_MULT.length - 1)] : 0;
	move.willCrit = crit || !!dexMove.willCrit;
	let hits = 1;
	if (Array.isArray(move.multihit)) {
		const [lo, hi] = move.multihit;
		const fallback = lo === 2 && hi === 5 ? (attacker.hasItem('loadeddice') ? 4 : 3) : Math.round((lo + hi) / 2);
		hits = clamp(calcMove.hits, lo, hi, fallback);
	} else if (move.multihit) {
		hits = move.multihit;
	}
	base.hits = hits;
	base.bp = move.basePower;
	// Same per-hit targeting as the sim's hit loop: smart targets rotate, Better Than One sends hit N to target N.
	const landsOn = (hit: number) => {
		if (targets.length < 2) return true;
		if (move.multihitType === 'betterthanone') return targets[hit - 1] === target;
		if (move.smartTarget) return targets[(hit - 1) % targets.length] === target;
		return true;
	};
	const tr = battle.trunc;
	for (let hit = 1; hit <= hits; hit++) {
		if (!landsOn(hit)) continue;
		move.hit = hit;
		const rolls: number[] = [];
		for (let roll = maxOnly ? 0 : 15; roll >= 0; roll--) {
			battle.randomizer = (dmg: number) => tr(tr(dmg * (100 - roll)) / 100);
			const damage = battle.actions.getDamage(attacker, target, move, true);
			rolls.push(typeof damage === 'number' ? damage : 0);
		}
		base.perHit.push(rolls);
	}
	base.hitsOnTarget = base.perHit.length;
	base.typeMod = target.getMoveHitData(move).typeMod || 0;
	base.chain = battle.actions.getEffectivenessPayload(target, move);
	if (!base.perHit.length || base.perHit.every(r => r.every(d => !d))) base.immune = true;
	return base;
}

interface Residual { deltas: number[]; names: string[] }
// The classic statuses are named by their bare ids in the condition data.
const STATUS_NAMES: { [id: string]: string } = { brn: 'burn', par: 'paralysis', slp: 'sleep', frz: 'freeze', psn: 'poison', tox: 'poison' };
const STATUS_ADJECTIVES: { [id: string]: string } = { brn: 'Burned', par: 'Paralyzed', slp: 'Asleep', frz: 'Frozen', psn: 'Poisoned', tox: 'Badly Poisoned' };
const fromTag = (line: string) => {
	const m = /\[from\] (?:item: |ability: |move: )?([^|]+)/.exec(line);
	if (!m) return '';
	const raw = m[1].trim();
	if (STATUS_NAMES[toID(raw)]) return STATUS_NAMES[toID(raw)];
	const condition = Dex.conditions.get(raw);
	return condition.exists && condition.name ? condition.name : raw;
};

/** Measures the defender's real end-of-turn HP change for each of the next turns, at a partly damaged HP. */
function measureResidual(req: CalcRequest, defSide: number): Residual {
	const battle = newBattle(req);
	applyState(battle, req, undefined, true);
	const defender = battle.sides[defSide].active[0];
	const testHp = Math.max(1, Math.ceil(defender.maxhp * 0.6));
	const deltas: number[] = [];
	const names = new Set<string>();
	for (let t = 0; t < MAX_TURNS; t++) {
		if (!defender.hp || battle.ended) { deltas.push(-defender.maxhp); continue; }
		defender.hp = testHp;
		const logStart = battle.log.length;
		battle.fieldEvent('Residual');
		deltas.push(defender.hp - testHp);
		for (const line of battle.log.slice(logStart)) {
			const kind = /^\|-(damage|heal)\|/.exec(line)?.[1];
			if (!kind || !line.includes(`${defender.side.id}a:`)) continue;
			const name = fromTag(line);
			if (name) names.add(`${name} ${kind === 'heal' ? 'recovery' : 'damage'}`);
		}
	}
	return { deltas, names: [...names] };
}

/** Measures entry hazard damage with a real switch-in: the defender starts behind a stand-in, then is dragged in over the hazards. */
function measureHazards(req: CalcRequest, defSide: number) {
	const conds = req.sides[defSide].conditions || {};
	const hazards = Object.keys(conds).filter(id => conds[id] && HAZARD_IDS.includes(toID(id)));
	if (!hazards.length) return { damage: 0, names: [] as string[] };
	const battle = new Battle({ formatid: FORMAT as ID, seed: SEED });
	const standIn = buildSet({ species: 'Magikarp', moves: [{ name: 'Splash' }] });
	for (let i = 0; i < 2; i++) {
		const set = buildSet(req.sides[i].pokemon);
		battle.setPlayer(i === 0 ? 'p1' : 'p2', { name: `Calc ${i + 1}`, team: i === defSide ? [standIn, set] : [set] });
	}
	if (battle.requestState === 'teampreview') {
		battle.choose('p1', defSide === 0 ? 'team 12' : 'team 1');
		battle.choose('p2', defSide === 1 ? 'team 12' : 'team 1');
	}
	applyStatOverrides(battle.sides[1 - defSide].active[0], req.sides[1 - defSide].pokemon);
	const side = battle.sides[defSide];
	applyStatOverrides(side.pokemon[1], req.sides[defSide].pokemon);
	for (const id of hazards) {
		const value = conds[id];
		const layers = typeof value === 'number' ? clamp(value, 1, 3, 1) : 1;
		for (let l = 0; l < layers; l++) side.addSideCondition(id, side.foe.active[0]);
	}
	const defender = side.pokemon.find(p => !p.isActive)!;
	battle.actions.switchIn(defender, 0, null, true);
	const names = hazards.filter(id => battle.log.some(l => l.startsWith('|-damage|') && l.includes(`${defender.side.id}a:`) && fromTag(l) === battle.dex.conditions.get(id).name));
	return { damage: defender.maxhp - defender.hp, names: names.map(id => battle.dex.conditions.get(id).name) };
}

/** Folds per-hit roll lists into one per-turn damage distribution. */
function turnDistribution(perHit: number[][]) {
	let dist = new Map<number, number>([[0, 1]]);
	for (const rolls of perHit) {
		const next = new Map<number, number>();
		for (const [total, p] of dist) {
			for (const d of rolls) next.set(total + d, (next.get(total + d) || 0) + p / rolls.length);
		}
		dist = next;
	}
	return dist;
}

/** Exact KO chances per turn, tracking HP between hits so healing caps and end-of-turn KOs are handled. */
function koChances(perHit: number[][], curHp: number, maxHp: number, hazardDamage: number, residual: Residual) {
	const dist = turnDistribution(perHit);
	const chances: number[] = [];
	let state = new Map<number, number>();
	let ko = 0;
	const startHp = curHp - hazardDamage;
	if (startHp <= 0) return { chances: [1], residualUsed: false };
	state.set(startHp, 1);
	let residualUsed = false;
	for (let turn = 0; turn < MAX_TURNS; turn++) {
		const next = new Map<number, number>();
		for (const [hp, p] of state) {
			for (const [dmg, q] of dist) {
				const afterHit = hp - dmg;
				if (afterHit <= 0) { ko += p * q; continue; }
				const delta = residual.deltas[turn] || 0;
				if (delta) residualUsed = true;
				const afterTurn = Math.min(maxHp, afterHit + delta);
				if (afterTurn <= 0) { ko += p * q; continue; }
				next.set(afterTurn, (next.get(afterTurn) || 0) + p * q);
			}
		}
		chances.push(ko);
		state = next;
		if (!state.size) break;
	}
	return { chances, residualUsed };
}

function koText(chances: number[], afterText: string) {
	// Skip turns whose chance would round to 0.0%.
	const n = chances.findIndex(c => c >= 0.0005);
	if (n < 0) return '';
	const hko = n === 0 ? 'OHKO' : `${n + 1}HKO`;
	const c = chances[n];
	const text = c >= 1 - 1e-9 ? `guaranteed ${hko}` : `${Math.round(c * 1000) / 10}% chance to ${hko}`;
	return text + afterText;
}

function statInvestText(mon: CalcMon, stat: string) {
	const nature = Dex.natures.get(mon.nature || 'Hardy');
	const sign = nature.plus === stat ? '+' : nature.minus === stat ? '-' : '';
	return `${clamp(mon.jvs?.[stat], 0, 64, 0)}${sign} ${STAT_LABELS[stat]}`;
}

function boostText(n: number) {
	return n > 0 ? `+${n} ` : n < 0 ? `${n} ` : '';
}

/** Builds the Smogon-style description, listing only the effects that actually changed the damage. */
function describe(req: CalcRequest, atkSide: number, moveIdx: number, result: MoveResult, rangeText: string, ko: string) {
	const defSide = 1 - atkSide;
	const crit = !!req.sides[atkSide].pokemon.moves?.[moveIdx]?.crit;
	const baseMax = () => {
		const r = computeMove(req, atkSide, moveIdx, crit, undefined, true);
		return r ? r.perHit.reduce((s, h) => s + h[0], 0) : 0;
	};
	const reference = baseMax();
	const matters = (drop: Drop) => {
		const r = computeMove(req, atkSide, moveIdx, crit, drop, true);
		return (r ? r.perHit.reduce((s, h) => s + h[0], 0) : 0) !== reference;
	};
	const atk = req.sides[atkSide].pokemon;
	const def = req.sides[defSide].pokemon;
	const monPart = (mon: CalcMon, side: number, stats: string[]) => {
		const parts: string[] = [];
		const boost = stats.length === 1 ? clamp(mon.boosts?.[stats[0]], -6, 6, 0) : clamp(mon.boosts?.[stats[1]], -6, 6, 0);
		const b = boostText(boost);
		if (b) parts.push(b.trim());
		parts.push(stats.map(s => statInvestText(mon, s)).join(' / '));
		if (mon.item && matters({ kind: 'item', side })) parts.push(Dex.items.get(mon.item).name);
		if (mon.ability && matters({ kind: 'ability1', side })) parts.push(Dex.abilities.get(mon.ability).name);
		if (mon.ability2 && matters({ kind: 'ability2', side })) parts.push(Dex.abilities.get(mon.ability2).name);
		if (mon.tera && mon.teraType && matters({ kind: 'tera', side })) parts.push(`Tera ${mon.teraType}`);
		if (mon.status && matters({ kind: 'status', side })) {
			const status = toID(mon.status);
			parts.push(status === 'aura' ? `${mon.auraAbility} Aura` : status === 'fear' ? `Fear x${clamp(mon.fearStacks, 0, 9, 0)}` : STATUS_ADJECTIVES[status] || Dex.conditions.get(status).name);
		}
		parts.push(Dex.species.get(mon.species).name);
		return parts.join(' ');
	};
	let text = monPart(atk, atkSide, [result.atkStat]);
	for (const v of atk.volatiles || []) {
		if (matters({ kind: 'volatile', side: atkSide, id: toID(v) })) text += ` ${conditionName(v)}`;
	}
	text += ` ${result.name}`;
	if (result.hits > 1) text += ` (${result.hits} hits)`;
	text += ` vs. ${monPart(def, defSide, ['hp', result.defStat])}`;
	const field = req.field || {};
	if (field.weather && matters({ kind: 'weather' })) text += ` in ${conditionName(field.weather)}`;
	if (field.terrain && matters({ kind: 'terrain' })) text += ` on ${conditionName(field.terrain)}`;
	for (const id of field.pseudoWeather || []) {
		if (matters({ kind: 'pseudo', id: toID(id) })) text += ` under ${conditionName(id)}`;
	}
	for (let i = 0; i < 2; i++) {
		for (const id in req.sides[i].conditions || {}) {
			if (!req.sides[i].conditions![id] || HAZARD_IDS.includes(toID(id)) || ENTRY_EFFECT_IDS.includes(toID(id))) continue;
			if (matters({ kind: 'sidecond', side: i, id: toID(id) })) text += ` ${i === defSide ? 'through' : 'with'} ${conditionName(id)}`;
		}
	}
	if (crit) text += ' on a critical hit';
	return `${text}: ${rangeText}${ko ? ' -- ' + ko : ''}`;
}

/** Weather and terrain the chosen Pokemon set on their own at switch-in, so the page can auto-select them. */
function probeAutoField(req: CalcRequest) {
	const battle = newBattle(req);
	return { weather: battle.field.weather || '', terrain: battle.field.terrain || '' };
}

/** The same move against the defender's partner: spread moves, redirects and split multi-hits can all land there. */
function partnerHit(req: CalcRequest, atkSide: number, moveIdx: number, crit: boolean) {
	const r = computeMove(req, atkSide, moveIdx, crit, undefined, false, 1);
	if (!r || r.status || r.notTargeted) return undefined;
	const hit: any = { name: r.targetName, immune: r.immune, blocked: !!r.blocked, hits: r.hits, hitsOnTarget: r.hitsOnTarget };
	if (r.immune) return hit;
	const totals = [...turnDistribution(r.perHit).keys()].sort((a, b) => a - b);
	hit.min = totals[0];
	hit.max = totals[totals.length - 1];
	hit.minPct = Math.round(hit.min / r.targetMaxHp! * 1000) / 10;
	hit.maxPct = Math.round(hit.max / r.targetMaxHp! * 1000) / 10;
	hit.ko = koText(koChances(r.perHit, r.targetHp!, r.targetMaxHp!, 0, { deltas: [], names: [] }).chances, '');
	return hit;
}

// Ruin abilities assume a move is in progress, so fall back to boosts-only when there isn't one.
function displayStat(pokemon: Pokemon, stat: StatIDExceptHP) {
	try {
		return pokemon.getStat(stat, false, false);
	} catch {
		return pokemon.getStat(stat, false, true);
	}
}

function runCalc(req: CalcRequest) {
	// Helping Hand lands on the main Pokemon as a volatile, so it shares the volatile relevance checks.
	for (const side of req.sides) {
		const vols = side.pokemon.volatiles || (side.pokemon.volatiles = []);
		if (isDoubles(req) && side.partnerEffects?.helpinghand && !vols.includes('helpinghand')) vols.push('helpinghand');
	}
	const lite = !!req.lite;
	const out: any = { id: req.id, sides: [], autoField: lite ? null : probeAutoField(req) };
	const statBattle = newBattle(req);
	applyState(statBattle, req, undefined, true);
	for (let side = 0; side < 2; side++) {
		const pokemon = statBattle.sides[side].active[0];
		const stats: any = { hp: pokemon.maxhp };
		const boosted: any = { hp: pokemon.maxhp };
		for (const s of STAT_IDS) {
			if (s === 'hp') continue;
			stats[s] = pokemon.getStat(s, true, true);
			boosted[s] = displayStat(pokemon, s);
		}
		// The Guard Action the sim would really use, after item and ability overrides/upgrades.
		const guardMove = pokemon.getGuardActionMove();
		out.sides.push({
			species: pokemon.species.name, types: pokemon.getTypes(), maxhp: pokemon.maxhp, hp: pokemon.hp,
			stats, boosted, weightkg: pokemon.getWeight(), heightm: pokemon.heightcm / 100, moves: [],
			guardAction: guardMove?.name || '',
			// What each slot really holds once status (e.g. Aura) and other effects have run.
			abilities: [pokemon.getAbility(1).name || '', pokemon.getAbility(2).name || ''],
			setAbilities: [req.sides[side].pokemon.ability || '', req.sides[side].pokemon.ability2 || ''],
		});
		const partnerMon = statBattle.sides[side].active[1];
		if (partnerMon && hasPartner(req, side)) {
			const partnerBoosted: any = { hp: partnerMon.maxhp };
			for (const s of STAT_IDS) if (s !== 'hp') partnerBoosted[s] = displayStat(partnerMon, s);
			out.sides[side].partnerBoosted = partnerBoosted;
		}
		const calcMoves = req.sides[side].pokemon.moves;
		if (guardMove && calcMoves?.length) {
			while (calcMoves.length < 4) calcMoves.push({ name: '' });
			calcMoves.length = 4;
			calcMoves.push({ name: guardMove.name, crit: !!req.sides[side].pokemon.guardCrit });
		}
	}
	for (let side = 0; side < 2; side++) {
		const defSide = 1 - side;
		const defender = out.sides[defSide];
		const residual = lite ? { deltas: [], names: [] } : measureResidual(req, defSide);
		const hazards = lite ? { damage: 0, names: [] } : measureHazards(req, defSide);
		const moves = req.sides[side].pokemon.moves || [];
		for (let i = 0; i < moves.length; i++) {
			const result = computeMove(req, side, i, !!moves[i]?.crit);
			if (!result) { out.sides[side].moves.push(null); continue; }
			const entry: any = {
				name: result.name, type: result.type, category: result.category, bp: result.bp, hits: result.hits,
				immune: result.immune, status: result.status, typeMod: result.typeMod,
				critChance: Math.round(result.critChance * 10000) / 100, crit: !!moves[i]?.crit, guardAction: i === 4,
				movesFirst: result.movesFirst, foeMove: result.foeMove,
				redirectedTo: result.redirectedTo, notTargeted: !!result.notTargeted, blocked: !!result.blocked, chain: result.chain,
				hitsOnTarget: result.hitsOnTarget !== undefined && result.hitsOnTarget < result.hits ? result.hitsOnTarget : undefined,
			};
			if (!lite && isDoubles(req) && hasPartner(req, defSide) && !result.status) {
				entry.partnerHit = partnerHit(req, side, i, !!moves[i]?.crit);
			}
			if (!result.status && !result.immune && !result.notTargeted) {
				const totals = [...turnDistribution(result.perHit).keys()].sort((a, b) => a - b);
				const min = totals[0], max = totals[totals.length - 1];
				entry.rolls = result.perHit.length === 1 ? result.perHit[0] : totals;
				entry.perHit = result.perHit.length > 1 ? result.perHit : undefined;
				entry.min = min;
				entry.max = max;
				entry.minPct = Math.round(min / defender.maxhp * 1000) / 10;
				entry.maxPct = Math.round(max / defender.maxhp * 1000) / 10;
				if (lite) { out.sides[side].moves.push(entry); continue; }
				const { chances, residualUsed } = koChances(result.perHit, defender.hp, defender.maxhp, hazards.damage, residual);
				const plain = koChances(result.perHit, defender.hp, defender.maxhp, 0, { deltas: [], names: [] }).chances;
				// Only credit hazards and end-of-turn effects when they actually change the KO result.
				const changed = koText(plain, '') !== koText(chances, '');
				const after = changed ? [...hazards.names, ...(residualUsed ? residual.names : [])] : [];
				const afterText = after.length ? ` after ${after.length > 1 ? after.slice(0, -1).join(', ') + ' and ' + after[after.length - 1] : after[0]}` : '';
				entry.ko = koText(chances, afterText);
				if (req.selected && req.selected.side === side && req.selected.move === i) {
					const range = `${min}-${max} (${entry.minPct} - ${entry.maxPct}%)`;
					entry.desc = describe(req, side, i, result, range, entry.ko);
				}
			}
			out.sides[side].moves.push(entry);
		}
	}
	return out;
}

function validRequest(req: CalcRequest) {
	if (!req?.sides || req.sides.length !== 2) return 'Invalid calc request.';
	for (const side of req.sides) {
		if (!side?.pokemon || !Dex.species.get(side.pokemon.species).exists) return 'Pick a Pokémon for both sides.';
	}
	return '';
}

// Battle Calculator: identical matchups repeat constantly (tab switches, replayed turns), so results are cached.
const RESULT_CACHE = new Map<string, any>();
const RESULT_CACHE_MAX = 300;
const MAX_BATCH = 4;
const RATE_WINDOW_MS = 10 * 1000;
const RATE_MAX_BATCHES = 20;
const recentBatches = new Map<ID, number[]>();

function cachedCalc(req: CalcRequest) {
	const { id, ...rest } = req;
	const key = JSON.stringify(rest);
	let result = RESULT_CACHE.get(key);
	if (!result) {
		result = runCalc(req);
		RESULT_CACHE.set(key, result);
		if (RESULT_CACHE.size > RESULT_CACHE_MAX) RESULT_CACHE.delete(RESULT_CACHE.keys().next().value!);
	}
	return { ...result, id };
}

export const crqHandlers: { [k: string]: Chat.CRQHandler } = {
	damagecalc(target) {
		let req: CalcRequest;
		try {
			req = JSON.parse(target);
		} catch {
			return { error: 'Invalid calc request.' };
		}
		const invalid = validRequest(req);
		if (invalid) return { id: req?.id, error: invalid };
		try {
			return runCalc(req);
		} catch (e: any) {
			Monitor.crashlog(e, 'The damage calculator', { request: target.slice(0, 2000) });
			return { id: req.id, error: 'The calculator hit an error on this matchup.' };
		}
	},
	// Only ever takes what the client sends; it never looks up a running battle, so it can't reveal hidden sets.
	battlecalc(target, user) {
		let batch: { id?: number, requests?: CalcRequest[] };
		try {
			batch = JSON.parse(target);
		} catch {
			return { error: 'Invalid calc request.' };
		}
		if (!Array.isArray(batch?.requests) || !batch.requests.length || batch.requests.length > MAX_BATCH) {
			return { id: batch?.id, error: 'Invalid calc request.' };
		}
		const now = Date.now();
		const recent = (recentBatches.get(user.id) || []).filter(t => now - t < RATE_WINDOW_MS);
		if (recent.length >= RATE_MAX_BATCHES) return { id: batch.id, error: 'Too many calculations at once. Try again in a few seconds.' };
		recent.push(now);
		recentBatches.set(user.id, recent);
		const results = batch.requests.map(req => {
			const invalid = validRequest(req);
			if (invalid) return { error: invalid };
			try {
				return cachedCalc(req);
			} catch (e: any) {
				Monitor.crashlog(e, 'The battle calculator', { request: target.slice(0, 2000) });
				return { error: 'The calculator hit an error on this matchup.' };
			}
		});
		return { id: batch.id, results };
	},
};
