/**
 * Simulator Pokemon
 * Pokemon Showdown - http://pokemonshowdown.com/
 * @license MIT license
 */
import { State } from './state';
import { toID } from './dex';
import { getDefaultTeraType } from './dex-data';
import { moveDisplayCategory } from './dex-moves';
import type { PokemonMoveRequestData, PokemonSwitchRequestData } from './side';
type BoostID = import('./dex').Dex.BoostID;
type BoostsTable = import('./dex').Dex.BoostsTable;
type SparseBoostsTable = import('./dex').Dex.SparseBoostsTable;
/** Abilities a held Spell Tag shuts off on its holder. */
const SPELL_TAG_NULLIFIED_ABILITIES: ID[] = ['magicbounce', 'magicguard', 'magician'] as ID[];
/** Abilities Stench completely shuts off on its foes, mirroring Neutralizing Gas but scoped to just these. */
const STENCH_NULLIFIED_ABILITIES: ID[] = ['aromaveil', 'lingeringaroma', 'sweetveil', 'supersweetsyrup'] as ID[];
/** Abilities Aura Break completely shuts off on every other active Pokemon (any side), mirroring Neutralizing Gas but scoped to just these. */
const AURA_BREAK_NULLIFIED_ABILITIES: ID[] = [
	'armortail', 'battery', 'beadsofruin', 'damp', 'electricsurge', 'friendguard', 'grassysurge', 'hadronengine', 'justified', 'klutz', 'levitate', 'magicbounce', 'magicguard', 'mistysurge',
	'moody', 'moxie', 'pressure', 'psychicsurge', 'orichalcumpulse', 'queenlymajesty', 'steelyspirit', 'swordofruin', 'tabletsofruin', 'teravolt', 'turboblaze', 'vesselofruin', 'victorystar',
	// auramaster excluded - Aura Break inverts/backfires it instead (needs hasAbility to still see it)
	'blazingvortex', 'drowsypower', 'forestscurse', 'hivemind', 'infernalheat', 'lingeringspirit', 'lunamancy', 'toxicsurge',
] as ID[];
/** A Pokemon's move slot. */
interface MoveSlot {
	id: ID;
	move: string;
	pp: number;
	maxpp: number;
	target?: string;
	disabled: boolean | 'hidden';
	disabledSource?: string;
	used: boolean;
	virtual?: boolean;
}
export interface AbilitySlot {
	slot: 1 | 2;
	id: ID;
	effect: Ability;
	state: EffectState;
}
/** A frozen copy of a Pokemon's kit at the moment Dreamer "dreamed" it, for a later Shadow Clone. */
export interface DreamSnapshot {
	species: Species;
	storedStats: StatsExceptHPTable;
	moveSlots: MoveSlot[];
	boosts: BoostsTable;
	ability1: ID;
	ability2: ID;
	types: string[];
	weighthg: number;
	heightcm: number;
	shiny: boolean;
	gender: GenderName;
	level: number;
}
interface Attacker {
	source: Pokemon;
	damage: number;
	thisTurn: boolean;
	move?: ID;
	slot: PokemonSlot;
	damageValue?: (number | boolean | undefined);
}
export interface EffectState {
	id: string;
	effectOrder: number;
	duration?: number;
	[k: string]: any;
}
// Berries which restore PP/HP and thus inflict external staleness when given to an opponent as there are very few non-malicious competitive reasons to do so
export const RESTORATIVE_BERRIES = new Set(['leppaberry', 'aguavberry', 'enigmaberry', 'figyberry', 'iapapaberry', 'magoberry', 'sitrusberry', 'wikiberry', 'oranberry',] as ID[]);
// Volatiles that mean a Pokemon is protecting itself this turn.
export const PROTECT_EFFECTS = [
	'banefulbunker', 'burningbulwark', 'defendorder', 'detect', 'guard', 'guardlv2', 'kingsshield', 'mirrorshield', 'obstruct', 'protect', 'silktrap', 'spikyshield',
] as ID[];
// Side conditions that protect a whole side this turn.
export const PROTECT_SIDE_CONDITIONS = ['craftyshield', 'matblock', 'quickguard', 'wideguard'] as ID[];
// One step of a move's effectiveness calculation, sent to the client for the effectiveness tooltip.
export interface EffectivenessChainEntry {
	kind: 'type' | 'flag' | 'special';
	label: string;
	defendingType: string;
	mod: number;
	effectLabel?: string;
	immune?: boolean;
	rawMod?: number;
}
export class Pokemon {
	readonly side: Side;
	readonly battle: Battle;
	readonly set: PokemonSet;
	readonly name: string;
	/** `` `${sideid}: ${name}` `` - used to refer to pokemon in the protocol */
	readonly fullname: string;
	readonly level: number;
	readonly gender: GenderName;
	readonly happiness: number;
	readonly pokeball: ID;
	readonly baseMoveSlots: MoveSlot[];
	moveSlots: MoveSlot[];
	/**
	 * Index of `pokemon.side.pokemon` and `pokemon.side.active`, which are
	 * guaranteed to be the same for active pokemon. Note that this isn't
	 * its field position in multi battles - use `getSlot()` for that.
	 */
	position: number;
	/**
	 * Information about this pokemon visible to opponents when in battle
	 * (species, gender, level, shininess, tera state).
	 * @see https://github.com/smogon/pokemon-showdown/blob/master/sim/SIM-PROTOCOL.md#identifying-pok%C3%A9mon
	 */
	details: string;
	baseSpecies: Species;
	species: Species;
	speciesState: EffectState;
	status: ID;
	statusState: EffectState;
	volatiles: { [id: string]: EffectState };
	showCure?: boolean;
	/**
	 * These are the basic stats that appear on the in-game stats screen:
	 * calculated purely from the species base stats, level, IVs, EVs,
	 * and Nature, before modifications from item, ability, etc.
	 * Forme changes affect these, but Transform doesn't.
	 */
	baseStoredStats: StatsTable;
	/**
	 * These are pre-modification stored stats in-battle. At switch-in,
	 * they're identical to `baseStoredStats`, but can be temporarily changed
	 * until switch-out by effects such as Power Trick and Transform.
	 * Stat multipliers from abilities, items, and volatiles, such as
	 * Solar Power, Choice Band, or Swords Dance, are not stored in
	 * `storedStats`, but applied on top and accessed by `pokemon.getStat`.
	 */
	storedStats: StatsExceptHPTable;
	boosts: BoostsTable;
	baseAbility1: ID;
	baseAbility2: ID;
	ability1: ID;
	ability2: ID;
	abilityState1: EffectState;
	abilityState2: EffectState;
	abilityChargeSent = '';
	usedAuraAbilities: Set<string>;
	starterDoughBaked?: 'baked' | 'burnt';
	item: ID;
	itemState: EffectState;
	lastItem: ID;
	usedItemThisTurn: boolean;
	itemChargeSent = '';
	ateBerry: boolean;
	/** The last berry this Pokemon ate, however it ate it. Belch draws its effect from this. */
	lastEatenItem: ID;
	// Gens 3-4 only
	itemKnockedOff: boolean;
	trapped: boolean | "hidden";
	maybeTrapped: boolean;
	maybeDisabled: boolean;
	/** true = locked,  */
	maybeLocked: boolean | null;
	illusion: Pokemon | null;
	transformed: boolean;
	maxhp: number;
	baseMaxhp: number;
	hp: number;
	fainted: boolean;
	faintQueued: boolean;
	subFainted: boolean | null;
	/** If this Pokemon should revert to its set species when it faints */
	formeRegression: boolean;
	types: string[];
	addedType: string;
	knownType: boolean;
	/** Keeps track of what type the client sees for this Pokemon. */
	apparentType: string;
	// If the switch is called by an effect with a special switch message, like U-turn or Baton Pass, this will be the ID of the calling effect.
	switchFlag: ID | boolean;
	forceSwitchFlag: boolean;
	skipBeforeSwitchOutEventFlag: boolean;
	draggedIn: number | null;
	newlySwitched: boolean;
	beingCalledBack: boolean;
	lastMove: ActiveMove | null;
	lastMoveUsed: ActiveMove | null;
	lastMoveTargetLoc?: number;
	moveThisTurn: string | boolean;
	statsRaisedThisTurn: boolean;
	statsLoweredThisTurn: boolean;
	/**
	 * The result of the last move used on the previous turn by this Pokemon. Stomping Tantrum checks this property for a value of false
	 * when determine whether to double its power, but it has four possible values:
	 * undefined indicates this Pokemon was not active last turn. It should not be used to indicate that a move was attempted and failed, either in a way that boosts Stomping Tantrum or not.
	 * null indicates that the Pokemon's move was skipped in such a way that does not boost Stomping Tantrum, either from having to recharge or spending a turn trapped by another Pokemon's Sky Drop.
	 * false indicates that the move completely failed to execute for any reason not mentioned above, including missing, the target being immune, the user being immobilized by an effect such as paralysis, etc.
	 * true indicates that the move successfully executed one or more of its effects on one or more targets, including hitting with an attack
	 * but dealing 0 damage to the target in cases such as Disguise, or that the move was blocked by one or more moves such as Protect.
	 */
	moveLastTurnResult: boolean | null | undefined;
	/**
	 * The result of the most recent move used this turn by this Pokemon.
	 * At the start of each turn, the value stored here is moved to its counterpart, moveLastTurnResult, and this property is reinitialized to undefined. This property can have one of four possible values:
	 * undefined indicates that this Pokemon has not yet finished an attempt to use a move this turn. As this value is only overwritten after a move finishes execution, it is not sufficient for an event
	 * to examine only this property when checking if a Pokemon has not moved yet this turn if the event could take place during that Pokemon's move.
	 * null indicates that the Pokemon's move was skipped in such a way that does not boost Stomping Tantrum, either from having to recharge or spending a turn trapped by another Pokemon's Sky Drop.
	 * false indicates that the move completely failed to execute for any reason not mentioned above, including missing, the target being immune, the user being immobilized by an effect such as paralysis, etc.
	 * true indicates that the move successfully executed one or more of its effects on one or more targets, including hitting with an attack but dealing 0 damage to the target in cases such as Disguise. It can
	 * also mean that the move was blocked by one or more moves such as Protect. Uniquely, this value can also be true if this Pokemon mega
	 * evolved or ultra bursted this turn, but in that case the value should always be overwritten by a move action before the end of that turn.
	 */
	moveThisTurnResult: boolean | null | undefined;
	hurtThisTurn: number | null;
	lastDamage: number;
	attackedBy: Attacker[];
	timesAttacked: number;
	/**
	 * Necrozma only light-charge counter. Increments every time this Pokemon is hit by a light move
	 * At 3, transforms into Ultra Necrozma
	 */
	lightCharge: number;
	isActive: boolean;
	activeTurns: number;
	/**
	 * This is for Fake-Out-likes specifically - it mostly counts how many move actions you've had since the last time you switched in, so 1/turn normally,
	 * +1 for Dancer/Instruct, -1 for shifting/Sky Drop.
	 * Incremented before the move is used, so the first move use has
	 * `activeMoveActions === 1`.
	 * Unfortunately, Truant counts Mega Evolution as an action and Fake Out doesn't, meaning that Truant can't use this number.
	 */
	activeMoveActions: number;
	previouslySwitchedIn: number;
	truantTurn: boolean;
	bondTriggered: boolean;
	// Gen 9 only
	heroMessageDisplayed: boolean;
	swordBoost: boolean;
	shieldBoost: boolean;
	syrupTriggered: boolean;
	stellarBoostedTypes: string[];
	/** Have this pokemon's Start events run yet? (Start events run every switch-in) */
	isStarted: boolean;
	duringMove: boolean;
	//IS PP depletion effects
	featherDanceSpent: boolean;
	// end of pp effects
	weaponDurability: number;
	maxWeaponDurability: number;
	weaponRecovery: number;
	weaponRecoveryLeft: number;
	weighthg: number;
	heightcm: number;
	shapeMemoryHeightScale?: number;
	shapeMemoryWeightScale?: number;
	/** Seed Gift's remaining-charges counter (starts at 6, counts down) - stored here instead of abilityState since Mega Evolving resets that. */
	seedGiftCharges?: number;
	/** Toxic Terrain poison buildup; persists through switches and drains 1 per 2 turns spent off the terrain. */
	toxicTerrainCounter?: number;
	/** Turns spent off Toxic Terrain since buildup last drained a point. */
	toxicTerrainDrain?: number;
	mossArmorBroken?: boolean;
	mudArmorBroken?: boolean;
	webArmorBroken?: boolean;
	/** Actions (not turns) until Web Armor regenerates, like Guard Action's cooldown. */
	webArmorRecoveryLeft?: number;
	speed: number;
	canMegaEvoX: string | false | null | undefined;
	canMegaEvoY: string | false | null | undefined;
	canMegaEvoZ: string | false | null | undefined;
	canMegaEvoA: string | false | null | undefined;
	canMegaEvoQ: string | false | null | undefined;
	// A Pokemon's Tera type if it can Terastallize, false if it is temporarily unable to tera and should have its ability restored upon switching out, or null if its inability to tera is permanent.
	canTerastallize: string | false | null;
	teraType: string;
	baseTypes: string[];
	terastallized?: string;
	/** Track which types have been used by Tera Shell ability */
	teraShellUsedTypes?: string[];
	/**
	 * A secondary type Tera Shell has granted while this Pokemon is Terastallized. getTypes()'s
	 * Terastallized short-circuit normally collapses a Pokemon down to exactly its Tera type,
	 * ignoring `types`/`addedType` entirely - this is the one deliberate exception, letting Tera
	 * Shell actually add a defensive type on top of the Tera type instead of being a no-op.
	 */
	teraShellAddedType?: string;
	/**
	 * The move ID this Pokemon currently uses as its Guard Action.
	 * Can be changed mid-battle by abilities/items (see `getGuardActionMove()`).
	 */
	guardAction: ID;
	/**
	 * Cooldown counter for the Guard Action, in "actions taken" (not turns).
	 * Decrements only when this Pokemon successfully uses a move — switching, flinching, full paralysis, etc. do not decrement it.
	 */
	guardActionCooldown?: number;
	usingGuardAction?: boolean;
	/**
	 * Dreamer's dream tracking - stored on the Pokemon itself (not ability effectState,
	 * which resets on switch-in) so it survives this Pokemon switching out and back in, and
	 * doesn't care whether the dreamed-from species is still around when the clone triggers.
	 */
	dreamerLog?: ID[];
	dreamerSnapshots?: { [speciesId: string]: DreamSnapshot };
	/** A Pokemon's currently 'staleness' with respect to the Endless Battle Clause. */
	staleness?: 'internal' | 'external';
	/** Staleness that will be set once a future action occurs (eg. eating a berry). */
	pendingStaleness?: 'internal' | 'external';
	/** Temporary staleness that lasts only until the Pokemon switches. */
	volatileStaleness?: 'external';
	modifiedStats?: StatsExceptHPTable;
	modifyStat?: (this: Pokemon, statName: StatIDExceptHP, modifier: number) => void;
	// Stadium only
	recalculateStats?: (this: Pokemon) => void;
	// An object for storing untyped data, for mods to use.
	m: {
		innate?: string, // Partners in Crime
		originalSpecies?: string, // Mix and Mega
		[key: string]: any,
	};
	constructor(set: string | AnyObject, side: Side) {
		this.side = side;
		this.battle = side.battle;
		this.m = {};
		const pokemonScripts = this.battle.format.pokemon || this.battle.dex.data.Scripts.pokemon;
		if (pokemonScripts) Object.assign(this, pokemonScripts);
		if (typeof set === 'string') set = { name: set };
		this.baseSpecies = this.battle.dex.species.get(set.species || set.name);
		if (!this.baseSpecies.exists) { throw new Error(`Unidentified species: ${this.baseSpecies.name}`); }
		this.set = set as PokemonSet;
		this.species = this.baseSpecies;
		if (set.name === set.species || !set.name) { set.name = this.baseSpecies.baseSpecies; }
		this.speciesState = this.battle.initEffectState({ id: this.species.id });
		this.name = set.name.substr(0, 20);
		this.fullname = `${this.side.id}: ${this.name}`;
		set.level = this.battle.clampIntRange(set.adjustLevel || set.level || 100, 1, 9999);
		this.level = set.level;
		const genders: { [key: string]: GenderName | null } = { __proto__: null, M: 'M', F: 'F', N: 'N' };
		this.gender = genders[set.gender] || this.species.gender || this.battle.sample(['M', 'F']);
		if (this.gender === 'N') this.gender = '';
		this.happiness = typeof set.happiness === 'number' ? this.battle.clampIntRange(set.happiness, 0, 255) : 255;
		this.pokeball = toID(this.set.pokeball) || 'pokeball' as ID;
		this.baseMoveSlots = [];
		this.moveSlots = [];
		if (!this.set.moves?.length) { throw new Error(`Set ${this.name} has no moves`); }
		for (const moveid of this.set.moves) {
			let move = this.battle.dex.moves.get(moveid);
			if (!move.id) continue;
			let basepp = move.pp;
			this.baseMoveSlots.push({
				move: move.name,
				id: move.id,
				pp: basepp,
				maxpp: basepp,
				target: move.target,
				disabled: false,
				disabledSource: '',
				used: false,
			});
		}
		this.position = 0;
		this.details = this.getUpdatedDetails();
		this.status = '';
		this.statusState = this.battle.initEffectState({});
		this.volatiles = {};
		this.showCure = undefined;
		if (!this.set.evs) { this.set.evs = { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 }; }
		if (!this.set.ivs) { this.set.ivs = { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 }; }
		const stats: StatsTable = { hp: 31, atk: 31, def: 31, spe: 31, spa: 31, spd: 31 };
		let stat: StatID;
		for (stat in stats) {
			if (!this.set.evs[stat]) this.set.evs[stat] = 0;
			if (!this.set.ivs[stat] && this.set.ivs[stat] !== 0) this.set.ivs[stat] = 31;
		}
		for (stat in this.set.evs) { this.set.evs[stat] = this.battle.clampIntRange(this.set.evs[stat], 0, 255); }
		for (stat in this.set.ivs) { this.set.ivs[stat] = this.battle.clampIntRange(this.set.ivs[stat], 0, 31); }
		// initialized in this.setSpecies(this.baseSpecies)
		this.baseStoredStats = null!;
		this.storedStats = { atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
		this.boosts = { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, accuracy: 0, evasion: 0, crit: 0, };
		this.baseAbility1 = toID(set.ability);
		this.baseAbility2 = toID(set.ability2);
		this.ability1 = this.baseAbility1;
		this.ability2 = this.baseAbility2;
		this.abilityState1 = this.battle.initEffectState({ id: this.ability1, target: this });
		this.abilityState2 = this.battle.initEffectState({ id: this.ability2, target: this });
		this.usedAuraAbilities = new Set();
		this.item = toID(set.item);
		this.itemState = this.battle.initEffectState({ id: this.item, target: this });
		this.lastItem = '';
		this.usedItemThisTurn = false;
		this.itemKnockedOff = false;
		this.ateBerry = false;
		this.lastEatenItem = '';
		this.trapped = false;
		this.maybeTrapped = false;
		this.maybeDisabled = false;
		this.maybeLocked = false;
		this.illusion = null;
		this.transformed = false;
		this.fainted = false;
		this.faintQueued = false;
		this.subFainted = null;
		this.formeRegression = false;
		this.types = this.baseSpecies.types;
		this.baseTypes = this.types;
		this.addedType = '';
		this.knownType = true;
		this.apparentType = this.baseSpecies.types.join('/');
		// Every Pokemon has a Terastal type - see getDefaultTeraType for the fallback cascade.
		this.teraType = this.set.teraType ||
			getDefaultTeraType(this.types, this.battle.dex.types.names(), pool => this.battle.prng.sample(pool));
		this.switchFlag = false;
		this.forceSwitchFlag = false;
		this.skipBeforeSwitchOutEventFlag = false;
		this.draggedIn = null;
		this.newlySwitched = false;
		this.beingCalledBack = false;
		this.lastMove = null;
		this.lastMoveUsed = null;
		this.moveThisTurn = '';
		this.statsRaisedThisTurn = false;
		this.statsLoweredThisTurn = false;
		this.hurtThisTurn = null;
		this.lastDamage = 0;
		this.attackedBy = [];
		this.timesAttacked = 0;
		this.lightCharge = 0;
		this.isActive = false;
		this.activeTurns = 0;
		this.activeMoveActions = 0;
		this.previouslySwitchedIn = 0;
		this.truantTurn = false;
		this.bondTriggered = false;
		this.heroMessageDisplayed = false;
		this.swordBoost = false;
		this.shieldBoost = false;
		this.syrupTriggered = false;
		this.stellarBoostedTypes = [];
		this.isStarted = false;
		this.duringMove = false;
		//IS PP Depletion effects
		this.featherDanceSpent = false;
		//end 
		this.maxWeaponDurability = this.species.weapondurability || 0;
		this.weaponDurability = this.maxWeaponDurability;
		this.weaponRecovery = this.species.weaponrecovery || 0;
		this.weaponRecoveryLeft = 0;
		this.weighthg = 1;
		this.heightcm = 1;
		this.speed = 0;
		this.canMegaEvoX = this.battle.actions.canMegaEvoX?.(this);
		this.canMegaEvoY = this.battle.actions.canMegaEvoY?.(this);
		this.canMegaEvoZ = this.battle.actions.canMegaEvoZ?.(this);
		this.canMegaEvoA = this.battle.actions.canMegaEvoA?.(this);
		this.canMegaEvoQ = this.battle.actions.canMegaEvoQ?.(this);
		this.canTerastallize = this.battle.actions.canTerastallize(this);
		const guardActionPool = (this.species.guardAction || []).map(toID);
		let chosenGuardAction = toID((this.set as any).guardAction);
		if (guardActionPool.length) {
			if (!chosenGuardAction || !guardActionPool.includes(chosenGuardAction)) { chosenGuardAction = guardActionPool[0]; }
		} else { chosenGuardAction = '' as ID; }
		this.guardAction = chosenGuardAction;
		this.guardActionCooldown = 0;
		this.maxhp = 0;
		this.baseMaxhp = 0;
		this.hp = 0;
		this.clearVolatile();
		this.hp = this.maxhp;
	}
	toJSON(): AnyObject { return State.serializePokemon(this); }
	get moves(): readonly string[] { return this.moveSlots.map(moveSlot => moveSlot.id); }
	get baseMoves(): readonly string[] { return this.baseMoveSlots.map(moveSlot => moveSlot.id); }
	getSlot(): PokemonSlot {
		const positionOffset = Math.floor(this.side.n / 2) * this.side.active.length;
		const positionLetter = 'abcdef'.charAt(this.position + positionOffset);
		return (this.side.id + positionLetter) as PokemonSlot;
	}
	toString() {
		const fullname = (this.illusion) ? this.illusion.fullname : this.fullname;
		return this.isActive ? this.getSlot() + fullname.slice(2) : fullname;
	}
	getUpdatedDetails(level?: number) {
		let name = this.species.name;
		if (['Greninja-Bond', 'Rockruff-Dusk'].includes(name)) name = this.species.baseSpecies;
		if (!level) level = this.level;
		const appearance = this.set.appearance || (this.set.shiny ? 'shiny' : 'regular');
		const appearanceToken = appearance === 'dull' ? ', dull' : appearance === 'shiny' ? ', shiny' : '';
		return name + (level === 100 ? '' : `, L${level}`) + (this.gender === '' ? '' : `, ${this.gender}`) + appearanceToken;
	}
	getFullDetails = () => {
		const health = this.getHealth();
		let details = this.details;
		if (this.illusion) { details = this.illusion.getUpdatedDetails(this.battle.ruleTable.has('illusionlevelmod') ? this.illusion.level : this.level); }
		if (this.terastallized) details += `, tera:${this.terastallized}`;
		return { side: health.side, secret: `${details}|${health.secret}`, shared: `${details}|${health.shared}` };
	};
	updateSpeed() { this.speed = this.getActionSpeed(); }
	calculateStat(statName: StatIDExceptHP, boost: number, modifier?: number, statUser?: Pokemon) {
		statName = toID(statName) as StatIDExceptHP;
		// @ts-expect-error type checking prevents 'hp' from being passed, but we're paranoid
		if (statName === 'hp') throw new Error("Please read `maxhp` directly");
		// base stat
		let stat = this.storedStats[statName];
		// Wonder Room swaps defenses before calculating anything else
		if ('wonderroom' in this.battle.field.pseudoWeather) {
			if (statName === 'def') { stat = this.storedStats['spd']; } 
			else if (statName === 'spd') { stat = this.storedStats['def']; }
		}
		// stat boosts
		let boosts: SparseBoostsTable = {};
		const boostName = statName as BoostID;
		boosts[boostName] = boost;
		boosts = this.battle.runEvent('ModifyBoost', statUser || this, null, null, boosts);
		boost = boosts[boostName]!;
		const boostTable = [1, 1.5, 2, 2.5, 3, 3.5, 4];
		if (boost > 6) boost = 6;
		if (boost < -6) boost = -6;
		if (boost >= 0) { stat = Math.floor(stat * boostTable[boost]); } 
		else { stat = Math.floor(stat / boostTable[-boost]); }
		// stat modifier
		return this.battle.modify(stat, (modifier || 1));
	}
	getStat(statName: StatIDExceptHP, unboosted?: boolean, unmodified?: boolean) {
		statName = toID(statName) as StatIDExceptHP;
		// @ts-expect-error type checking prevents 'hp' from being passed, but we're paranoid
		if (statName === 'hp') throw new Error("Please read `maxhp` directly");
		// base stat
		let stat = this.storedStats[statName];
		// Download ignores Wonder Room's effect, but this results in
		// stat stages being calculated on the opposite defensive stat
		if (unmodified && 'wonderroom' in this.battle.field.pseudoWeather) {
			if (statName === 'def') { statName = 'spd'; } 
			else if (statName === 'spd') { statName = 'def'; }
		}
		// stat boosts
		if (!unboosted) {
			let boosts = this.boosts;
			if (!unmodified) { boosts = this.battle.runEvent('ModifyBoost', this, null, null, { ...boosts }); }
			let boost = boosts[statName];
			const boostTable = [1, 1.5, 2, 2.5, 3, 3.5, 4];
			if (boost > 6) boost = 6;
			if (boost < -6) boost = -6;
			if (boost >= 0) { stat = Math.floor(stat * boostTable[boost]); } 
			else { stat = Math.floor(stat / boostTable[-boost]); }
		}
		// stat modifier effects
		if (!unmodified) {
			const statTable: { [s in StatIDExceptHP]: string } = { atk: 'Atk', def: 'Def', spa: 'SpA', spd: 'SpD', spe: 'Spe' };
			stat = this.battle.runEvent('Modify' + statTable[statName], this, null, null, stat);
		}
		if (statName === 'spe' && stat > 10000 && !this.battle.format.battle?.trunc) stat = 10000;
		return stat;
	}
	getActionSpeed() {
		let speed = this.getStat('spe', false, false);
		const trickRoomCheck = this.battle.ruleTable.has('twisteddimensionmod') ?
			!this.battle.field.getPseudoWeather('trickroom') : this.battle.field.getPseudoWeather('trickroom');
		if (trickRoomCheck) { speed = 10000 - speed; }
		return this.battle.trunc(speed, 13);
	}
	/**
	 * Gets the Pokemon's best stat.
	 * Moved to its own method due to frequent use of the same code.
	 * Used by Beast Boost, Quark Drive, and Protosynthesis.
	 */
	getBestStat(unboosted?: boolean, unmodified?: boolean): StatIDExceptHP {
		let statName: StatIDExceptHP = 'atk';
		let bestStat = 0;
		const stats: StatIDExceptHP[] = ['atk', 'def', 'spa', 'spd', 'spe'];
		for (const i of stats) {
			if (this.getStat(i, unboosted, unmodified) > bestStat) {
				statName = i;
				bestStat = this.getStat(i, unboosted, unmodified);
			}
		}
		return statName;
	}
	getWeight(): number { // canonical current weight is stored in hg; held items and abilities modify it (ModifyWeight)
		let hg = this.battle.runEvent('ModifyWeight', this, null, null, this.weighthg);
		if (hg < 1) hg = 1; // 0.1kg minimum (1 hg = 0.1 kg)
		return hg / 10;
	}
	getHeightm(): number { // canonical current height is stored in cm
		let cm = this.heightcm;
		if (cm < 1) cm = 1; // 0.01m minimum
		return cm / 100;
	}
	//region Weapons
	hasWeapon() { return this.weaponDurability > 0; }
	sendWeaponState() {
		if (this.maxWeaponDurability <= 0) return;
		let message = `${this.weaponDurability}/${this.maxWeaponDurability}`;
		if (this.weaponDurability === 0 && this.weaponRecoveryLeft > 0) { message += `|[recover]${this.weaponRecoveryLeft}`; }
		this.battle.add('-weapon', this, message);
	}
	tickWeaponRecovery() {
		if (this.maxWeaponDurability <= 0) return false;
		if (this.weaponDurability > 0) return false;
		if (this.weaponRecoveryLeft <= 0) return false;
		this.weaponRecoveryLeft--;
		if (this.weaponRecoveryLeft <= 0) {
			this.weaponDurability = this.maxWeaponDurability;
			this.weaponRecoveryLeft = 0;
			const crownedForme: { [k: string]: [string, string] } = {
				zacian: ['Zacian-Crowned', 'rustedsword'],
				zamazenta: ['Zamazenta-Crowned', 'rustedshield'],
			};
			const target = crownedForme[this.species.id];
			if (target && !this.item) {
				this.setItem(target[1]);
				this.formeChange(target[0], null, true);
			}
			this.sendWeaponState();
			this.battle.add('-message', `${this.name}'s weapon recovered!`);
			return true;
		}
		this.sendWeaponState();
		return false;
	}
	damageWeapon(amount: number) {
		if (this.maxWeaponDurability <= 0 || amount <= 0) return 0;
		const oldDurability = this.weaponDurability;
		this.weaponDurability = Math.max(0, this.weaponDurability - amount);
		if (oldDurability > 0 && this.weaponDurability === 0) {
			if (this.weaponRecovery > 0) { this.weaponRecoveryLeft = this.weaponRecovery; }
			this.breakWeapon();
		}
		if (oldDurability !== this.weaponDurability) { this.sendWeaponState(); }
		return oldDurability - this.weaponDurability;
	}
	breakWeapon() {
		if (this.weaponDurability > 0) return;
		const item = this.getItem();
		if (!item || !item.id || !item.onWeaponBreak) return;
		this.battle.singleEvent('WeaponBreak', item, this.itemState, this);
	}
	restoreWeapon(amount: number) {
		if (this.maxWeaponDurability <= 0 || amount <= 0) return 0;
		const oldDurability = this.weaponDurability;
		this.weaponDurability = Math.min(this.maxWeaponDurability, this.weaponDurability + amount);
		if (this.weaponDurability > 0) this.weaponRecoveryLeft = 0;
		if (oldDurability !== this.weaponDurability) { this.sendWeaponState(); }
		return this.weaponDurability - oldDurability;
	}
	
	getMoveData(move: string | Move) {
		move = this.battle.dex.moves.get(move);
		for (const moveSlot of this.moveSlots) { if (moveSlot.id === move.id) { return moveSlot; } }
		// When Bax/Glimm Mega-Stellar, it renames certain moves. This hack is to make sure that the move data is still accessible after the rename.
		const renamed = (this as any).justRenamedMove;
		if (renamed && renamed.from === move.id) {
			for (const moveSlot of this.moveSlots) { if (moveSlot.id === renamed.to) { return moveSlot; } }
		}
		return null;
	}
	getMoveHitData(move: ActiveMove) {
		if (!move.moveHitData) move.moveHitData = {};
		const slot = this.getSlot();
		return move.moveHitData[slot] || (move.moveHitData[slot] = {
			crit: false,
			typeMod: 0,
		});
	}
	alliesAndSelf(): Pokemon[] { return this.side.allies(); }
	allies(): Pokemon[] { return this.side.allies().filter(ally => ally !== this); }
	foes(all?: boolean): Pokemon[] { return this.side.foes(all); }
	isAlly(pokemon: Pokemon | null) { return !!pokemon && (this.side === pokemon.side || this.side.allySide === pokemon.side); }
	isAdjacent(pokemon2: Pokemon) {
		if (this.fainted || pokemon2.fainted) return false;
		return this !== pokemon2;
	}
	getUndynamaxedHP(amount?: number) { return amount || this.hp; }
	/** Get targets for Dragon Darts */
	getSmartTargets(target: Pokemon, move: ActiveMove) {
		const target2 = target.allies()[0];
		if (!target2 || target2 === this || !target2.hp) {
			move.smartTarget = false;
			return [target];
		}
		if (!target.hp) {
			move.smartTarget = false;
			return [target2];
		}
		return [target, target2];
	}
	getAtLoc(targetLoc: number) {
		let side = this.battle.sides[targetLoc < 0 ? this.side.n % 2 : (this.side.n + 1) % 2];
		targetLoc = Math.abs(targetLoc);
		if (targetLoc > side.active.length) {
			targetLoc -= side.active.length;
			side = this.battle.sides[side.n + 2];
		}
		return side.active[targetLoc - 1];
	}
	// Returns a relative location: 1-3, positive for foe, and negative for ally. Use `getAtLoc` to reverse.
	getLocOf(target: Pokemon) {
		const positionOffset = Math.floor(target.side.n / 2) * target.side.active.length;
		const position = target.position + positionOffset + 1;
		const sameHalf = (this.side.n % 2) === (target.side.n % 2);
		return sameHalf ? -position : position;
	}
	getMoveTargets(move: ActiveMove, target: Pokemon): { targets: Pokemon[] } {
		let targets: Pokemon[] = [];
		switch (move.target) {
		case 'all':
		case 'foeSide':
		case 'allySide':
		case 'allyTeam':
			if (!move.target.startsWith('foe')) { targets.push(...this.alliesAndSelf()); }
			if (!move.target.startsWith('ally')) { targets.push(...this.foes(true)); }
			if (targets.length && !targets.includes(target)) { this.battle.retargetLastMove(targets[targets.length - 1]); }
			break;
		case 'allAdjacent':
			targets.push(...this.allies());
			// falls through
		case 'allAdjacentFoes':
			targets.push(...this.foes());
			if (targets.length && !targets.includes(target)) { this.battle.retargetLastMove(targets[targets.length - 1]); }
			break;
		case 'allies':
			targets = this.alliesAndSelf();
			break;
		default:
			const selectedTarget = target;
			if (!target || (target.fainted && !target.isAlly(this)) && this.battle.gameType !== 'freeforall') {
				// If a targeted foe faints, the move is retargeted
				const possibleTarget = this.battle.getRandomTarget(this, move);
				if (!possibleTarget) return { targets: [] };
				target = possibleTarget;
			}
			if (this.battle.activePerHalf > 1 && !move.tracksTarget) {
				const isCharging = move.flags['charge'] && !this.volatiles['twoturnmove'] &&
					!(move.id.startsWith('solarb') && ['sunnyday', 'desolateland'].includes(this.effectiveWeather())) &&
					!(move.id === 'electroshot' && ['raindance', 'primordialsea'].includes(this.effectiveWeather())) &&
					!(this.hasItem('powerherb') && move.id !== 'skydrop');
				if (!isCharging && !(move.id === 'pursuit' && (target.beingCalledBack || target.switchFlag))) { target = this.battle.priorityEvent('RedirectTarget', this, this, move, target); }
			}
			if (move.smartTarget) {
				targets = this.getSmartTargets(target, move);
				target = targets[0];
			} else { targets.push(target); }
			if (target.fainted && !move.flags['futuremove']) { return { targets: [] }; }
			if (selectedTarget !== target) { this.battle.retargetLastMove(target); }
		}
		return { targets };
	}
	ignoringAbility(effect?: Effect | null) {
		if (!this.isActive) return true;
		if (this.battle.abilityShieldTarget && this.side !== this.battle.abilityShieldTarget.side) return true;
		const abilitySlots = this.getAbilitySlots();
		// Certain Abilities won't activate while Transformed, even if they ordinarily
		// couldn't be suppressed (e.g. Disguise).
		if (this.transformed && abilitySlots.some((slot: any) => slot.effect.flags['notransform'])) { return true; }
		// Cantsuppress only exempts its own ability slot, not the Pokemon's other slot.
		if (effect) {
			if (abilitySlots.some((slot: any) => slot.effect.id === effect.id && slot.effect.flags['cantsuppress'])) { return false; }
		} else if (abilitySlots.some((slot: any) => slot.effect.flags['cantsuppress'])) { return false; }
		if (this.volatiles['gastroacid']) return true;
		if (this.hasItem('Ability Shield')) { return false; }
		// Teravolt/Turboblaze Overdrive: whenever both are active anywhere on the field (either side),
		// every other ability is suppressed, same as Neutralizing Gas - including a Neutralizing Gas
		// holder's own Gas. Teravolt/Turboblaze themselves are fully exempt while Overdrive is up,
		// including from an active Neutralizing Gas (which would otherwise suppress them too, same as
		// any other ability) - so this is checked, and returns, before the Neutralizing Gas logic below.
		{
			const activeMons = this.battle.getAllActive();
			const hasTeravolt = activeMons.some(p => (p.ability1 === 'teravolt' || p.ability2 === 'teravolt') && !p.volatiles['gastroacid'] && !p.transformed);
			const hasTurboblaze = activeMons.some(p => (p.ability1 === 'turboblaze' || p.ability2 === 'turboblaze') && !p.volatiles['gastroacid'] && !p.transformed);
			if (hasTeravolt && hasTurboblaze) {
				if (this.ability1 === 'teravolt' || this.ability2 === 'teravolt' || this.ability1 === 'turboblaze' || this.ability2 === 'turboblaze') return false;
				return true;
			}
		}
		if (this.ability1 === 'neutralizinggas' || this.ability2 === 'neutralizinggas') { return false; }
		for (const pokemon of this.battle.getAllActive()) { if ((pokemon.ability1 === 'neutralizinggas' || pokemon.ability2 === 'neutralizinggas') && !pokemon.volatiles['gastroacid'] && !pokemon.transformed && pokemon !== this) { return true; } }
		if (effect && SPELL_TAG_NULLIFIED_ABILITIES.includes(effect.id) && this.hasItem('spelltag')) return true;
		// Stench completely shuts off these specific foe abilities, the same way Neutralizing Gas shuts off everyone's.
		if (effect && STENCH_NULLIFIED_ABILITIES.includes(effect.id) &&
			this.foes().some(foe => foe.hp && !foe.fainted && foe.hasAbility('stench') && !foe.volatiles['gastroacid'])) { return true; }
		// Aura Break completely shuts off these specific abilities on every other active Pokemon
		// (own side included, matching its own aura-curing onStart), the same way Neutralizing Gas
		// shuts off everyone's.
		if (effect && AURA_BREAK_NULLIFIED_ABILITIES.includes(effect.id) &&
			this.battle.getAllActive().some(mon => mon !== this && mon.hp && !mon.fainted && mon.hasAbility('aurabreak') && !mon.volatiles['gastroacid'])) { return true; }
		return false;
	}
	ignoringItem(isFling = false) {
		if (this.getItem().isPrimalOrb) return false;
		if (!this.isActive) return true;
		if (this.volatiles['embargo'] || this.battle.field.pseudoWeather['magicroom']) return true;
		// check Fling first to avoid infinite recursion
		if (isFling) return this.hasAbility('klutz');
		return !this.getItem().ignoreKlutz && this.hasAbility('klutz');
	}
	deductPP(move: string | Move, amount?: number | null, target?: Pokemon | null | false) {
		const gen = this.battle.gen;
		move = this.battle.dex.moves.get(move);
		const ppData = this.getMoveData(move);
		if (!ppData) return 0;
		ppData.used = true;
		if (!ppData.pp) return 0;
		const oldPP = ppData.pp;
		if (!amount) amount = 1;
		ppData.pp -= amount;
		if (ppData.pp < 0) {
			amount += ppData.pp;
			ppData.pp = 0;
		}
		if (move.id === 'featherdance' && oldPP > 0 && ppData.pp === 0) {
			this.featherDanceSpent = true;
			this.addVolatile('defeathered');
		}
		return amount;
	}
	moveUsed(move: ActiveMove, targetLoc?: number) {
		this.lastMove = move;
		this.lastMoveTargetLoc = targetLoc;
		this.moveThisTurn = move.id;
	}
	gotAttacked(move: string | Move, damage: number | false | undefined, source: Pokemon) {
		const damageNumber = (typeof damage === 'number') ? damage : 0;
		move = this.battle.dex.moves.get(move);
		this.attackedBy.push({
			source,
			damage: damageNumber,
			move: move.id,
			thisTurn: true,
			slot: source.getSlot(),
			damageValue: damage,
		});
	}
	getLastAttackedBy() {
		if (this.attackedBy.length === 0) return undefined;
		return this.attackedBy[this.attackedBy.length - 1];
	}
	getLastDamagedBy(filterOutSameSide: boolean) {
		const damagedBy: Attacker[] = this.attackedBy.filter(attacker => (typeof attacker.damageValue === 'number' && (filterOutSameSide === undefined || !this.isAlly(attacker.source))));
		if (damagedBy.length === 0) return undefined;
		return damagedBy[damagedBy.length - 1];
	}
	// This refers to multi-turn moves like SolarBeam and Outrage and Sky Drop, which remove all choice (no switching, etc). Don't use it for "soft locks" like Choice Band.
	getLockedMove(): ID | null {
		const lockedMove = this.battle.runEvent('LockMove', this);
		return (lockedMove === true) ? null : lockedMove;
	}
	getMoves(lockedMove?: ID | null, restrictData?: boolean): { move: string, id: ID, disabled?: string | boolean, disabledSource?: string, target?: string, pp?: number, maxpp?: number, }[] {
		if (lockedMove) {
			lockedMove = toID(lockedMove);
			this.trapped = true;
			if (lockedMove === 'recharge') { return [{ move: 'Recharge', id: 'recharge' as ID, }]; }
			for (const moveSlot of this.moveSlots) {
				if (moveSlot.id !== lockedMove) continue;
				return [{ move: moveSlot.move, id: moveSlot.id, }];
			}
			// does this happen?
			return [{ move: this.battle.dex.moves.get(lockedMove).name, id: lockedMove, }];
		}
		const moves = [];
		let hasValidMove = false;
		for (const moveSlot of this.moveSlots) {
			let moveName = moveSlot.move;
			if (moveSlot.id === 'return' || moveSlot.id === 'frustration') {
				const basePowerCallback = this.battle.dex.moves.get(moveSlot.id).basePowerCallback as (pokemon: Pokemon) => number;
				moveName += ` ${basePowerCallback(this)}`;
			}
			let target = moveSlot.target;
			switch (moveSlot.id) {
			case 'curse':
				if (!this.hasType('Ghost')) { target = this.battle.dex.moves.get('curse').nonGhostTarget; }
				break;
			case 'pollenpuff':
				// Heal Block only prevents Pollen Puff from targeting an ally when the user has Heal Block
				if (this.volatiles['healblock']) { target = 'adjacentFoe'; }
				break;
			case 'terastarstorm':
				if (this.species.name === 'Terapagos-Stellar') { target = 'allAdjacentFoes'; }
				break;
			}
			let disabled = moveSlot.disabled;
			if (moveSlot.pp <= 0 && !this.volatiles['partialtrappinglock']) { disabled = true; }
			const move = this.battle.dex.moves.get(moveSlot.id);
			if (move.weaponmove) { if (this.maxWeaponDurability > 0 && this.weaponDurability <= 0) { disabled = true; } }
			if (disabled === 'hidden') { disabled = !restrictData; }
			if (!disabled) { hasValidMove = true; }
			moves.push({ move: moveName, id: moveSlot.id, pp: moveSlot.pp, maxpp: moveSlot.maxpp, target, disabled, });
		}
		return hasValidMove ? moves : [];
	}
	getMoveRequestData() {
		let lockedMove = this.maybeLocked ? null : this.getLockedMove();
		// Information should be restricted for the last active Pokémon
		const isLastActive = this.isLastActive();
		const canSwitchIn = this.battle.canSwitch(this.side) > 0;
		let moves = this.getMoves(lockedMove, isLastActive);
		if (!moves.length) {
			moves = [{ move: 'Struggle', id: 'struggle' as ID, target: 'randomNormal', disabled: false }];
			lockedMove = 'struggle' as ID;
		}
		const data: PokemonMoveRequestData = { moves, };
		if (isLastActive) {
			this.maybeDisabled = this.maybeDisabled && !lockedMove;
			this.maybeLocked = this.maybeLocked || this.maybeDisabled;
			if (this.maybeDisabled) { data.maybeDisabled = this.maybeDisabled; }
			if (this.maybeLocked) { data.maybeLocked = this.maybeLocked; }
			if (canSwitchIn) {
				if (this.trapped === true) { data.trapped = true; } 
				else if (this.maybeTrapped) { data.maybeTrapped = true; }
			}
		} else {
			this.maybeDisabled = false;
			this.maybeLocked = false;
			if (canSwitchIn) { if (this.trapped) data.trapped = true; } // Discovered by selecting a valid Pokémon as a switch target and cancelling.
			this.maybeTrapped = false;
		}
		if (!lockedMove) {
			if (this.canMegaEvoX) data.canMegaEvoX = true;
			if (this.canMegaEvoY) data.canMegaEvoY = true;
			if (this.canMegaEvoZ) data.canMegaEvoZ = true;
			if (this.canMegaEvoA) data.canMegaEvoA = true;
			if (this.canMegaEvoQ) data.canMegaEvoQ = true;
			if (this.canTerastallize) data.canTerastallize = this.canTerastallize;
		}
		return data;
	}
	getSwitchRequestData(forAlly?: boolean): PokemonSwitchRequestData {
		const entry: PokemonSwitchRequestData = {
			ident: this.fullname,
			details: this.details,
			condition: this.getHealth().secret,
			active: (this.position < this.side.active.length),
			stats: {
				atk: this.baseStoredStats['atk'],
				def: this.baseStoredStats['def'],
				spa: this.baseStoredStats['spa'],
				spd: this.baseStoredStats['spd'],
				spe: this.baseStoredStats['spe'],
			},
			moves: this[forAlly ? 'baseMoves' : 'moves'].map(move => {
				if (move === 'frustration' || move === 'return') {
					const basePowerCallback = this.battle.dex.moves.get(move).basePowerCallback as (pokemon: Pokemon) => number;
					return `${move}${basePowerCallback(this)}` as ID;
				}
				return move as ID;
			}),
			baseAbility: this.baseAbility1,
			baseAbility2: this.baseAbility2,
			item: this.item,
			pokeball: this.pokeball,
		};
		entry.ability = this.ability1;
		entry.ability2 = this.ability2;
		entry.commanding = !!this.volatiles['commanding'] && !this.fainted;
		const activeSlot = this.side.active.indexOf(this);
		entry.reviving = activeSlot >= 0 && !!this.side.slotConditions[activeSlot]?.['revivalblessing'];
		entry.teraType = this.teraType;
		entry.terastallized = this.terastallized || '';
		entry.heightcm = this.heightcm;
		entry.weighthg = this.weighthg;
		entry.size = this.set.size || 'M';
		entry.guardAction = this.getGuardActionMove()?.name || '';
		return entry;
	}
	/** The item/ability that blocks or forces this Pokemon's Guard Action, if any. */
	getGuardActionOpinionSource(): AnyObject | null {
		// 5-tier source priority: Item -> Debuffs -> Buffs -> Ability1 -> Ability2.
		// Debuff/buff volatile tagging isn't implemented yet
		const item = this.ignoringItem() ? null : this.getItem();
		const ability1 = this.getAbility(1);
		const ability2 = this.getAbility(2);
		const hasOpinion = (source: AnyObject | null) => !!source && ((source as any).blocksGuardAction || (source as any).forcedGuardAction);
		if (hasOpinion(item)) return item;
		if (hasOpinion(ability1)) return ability1;
		if (hasOpinion(ability2)) return ability2;
		return null;
	}
	getGuardActionMove(): Move | null {
		const source = this.getGuardActionOpinionSource();
		if (source && (source as any).blocksGuardAction) return null;
		let guardActionId: ID = source && (source as any).forcedGuardAction ? toID((source as any).forcedGuardAction) : this.guardAction;
		if (!guardActionId) return null;
		const modified = this.battle.runEvent('ModifyGuardAction', this, null, null, guardActionId);
		if (modified && typeof modified === 'string') guardActionId = toID(modified);
		const move = this.battle.dex.moves.get(guardActionId);
		return move.exists ? move : null;
	}
	isLastActive() {
		if (!this.isActive) return false;
		const allyActive = this.side.active;
		for (let i = this.position + 1; i < allyActive.length; i++) { if (allyActive[i] && !allyActive[i].fainted) return false; }
		return true;
	}
	positiveBoosts() {
		let boosts = 0;
		let boost: BoostID;
		for (boost in this.boosts) { if (this.boosts[boost] > 0) boosts += this.boosts[boost]; }
		return boosts;
	}
	getCappedBoost(boosts: SparseBoostsTable) {
		const cappedBoost: SparseBoostsTable = {};
		let boostName: BoostID;
		for (boostName in boosts) {
			const boost = boosts[boostName];
			if (!boost) continue;
			const min = boostName === 'crit' ? -4 : -6;
			const max = boostName === 'crit' ? 11 : 6;
			cappedBoost[boostName] = this.battle.clampIntRange(this.boosts[boostName] + boost, min, max) - this.boosts[boostName];
		}
		return cappedBoost;
	}
	boostBy(boosts: SparseBoostsTable) {
		boosts = this.getCappedBoost(boosts);
		let delta = 0;
		let boostName: BoostID;
		for (boostName in boosts) {
			delta = boosts[boostName]!;
			this.boosts[boostName] += delta;
		}
		return delta;
	}
	clearBoosts() {
		let boostName: BoostID;
		for (boostName in this.boosts) { this.boosts[boostName] = 0; }
	}
	setBoost(boosts: SparseBoostsTable) {
		let boostName: BoostID;
		for (boostName in boosts) { this.boosts[boostName] = boosts[boostName]!; }
	}
	copyVolatileFrom(pokemon: Pokemon, switchCause?: string | boolean) {
		this.clearVolatile();
		if (switchCause !== 'shedtail') this.boosts = pokemon.boosts;
		for (const i in pokemon.volatiles) {
			if (switchCause === 'shedtail' && i !== 'substitute') continue;
			if (this.battle.dex.conditions.getByID(i as ID).noCopy) continue;
			// shallow clones
			this.volatiles[i] = this.battle.initEffectState({ ...pokemon.volatiles[i], target: this });
			if (this.volatiles[i].linkedPokemon) {
				delete pokemon.volatiles[i].linkedPokemon;
				delete pokemon.volatiles[i].linkedStatus;
				for (const linkedPoke of this.volatiles[i].linkedPokemon) {
					const linkedPokeLinks = linkedPoke.volatiles[this.volatiles[i].linkedStatus].linkedPokemon;
					linkedPokeLinks[linkedPokeLinks.indexOf(pokemon)] = this;
				}
			}
		}
		pokemon.clearVolatile();
		pokemon.announceSize();
		for (const i in this.volatiles) {
			const volatile = this.getVolatile(i) as Condition;
			this.battle.singleEvent('Copy', volatile, this.volatiles[i], this);
		}
	}
	transformInto(pokemon: Pokemon, effect?: Effect) {
		// Bellibolt-Charged / Tadbulb-Charged are cosmetic forms that should not be copied by Transform, so we use the base species instead.
		const species = pokemon.species.forme === 'Charged' && ['Bellibolt', 'Tadbulb'].includes(pokemon.species.baseSpecies) ? this.battle.dex.species.get(pokemon.species.baseSpecies) : pokemon.species.forme.endsWith('Overdrive') && pokemon.species.battleOnly ? this.battle.dex.species.get(pokemon.species.battleOnly as string) : pokemon.species;
		if (pokemon.fainted || this.illusion || pokemon.illusion || pokemon.volatiles['substitute'] || (pokemon.transformed) || (this.transformed) || species.name === 'Eternatus-Eternamax' || (['Ogerpon', 'Terapagos'].includes(species.baseSpecies) && (this.terastallized || pokemon.terastallized)) || this.terastallized === 'Stellar') { return false; }
		// Shape Memory: preserve relative height/weight scaling across Transform
		let heightScale = 1;
		let weightScale = 1;
		const getBaselinesFor = (sp: Species) => {
			const size = (this.set as any).size || 'M';
			let tiers = 0;
			if (size === 'XS') tiers = -2;
			else if (size === 'S') tiers = -1;
			else if (size === 'L') tiers = 1;
			else if (size === 'XL') tiers = 2;
			const wMod = (sp as any).sizeWeightModifier ?? 0.1;
			const hMod = (sp as any).sizeHeightModifier ?? 0.1;
			const baseWeighthg = Math.max(1, Math.round(sp.weighthg * (1 + (tiers * wMod))));
			const baseHeightcm = Math.max(1, Math.round((((sp as any).heightm || 0) * 100) * (1 + (tiers * hMod))));
			return {baseWeighthg, baseHeightcm};
		};
		if (this.volatiles['shapememory']) {
  			// Prefer persisted memory (survives switching)
  			weightScale = this.shapeMemoryWeightScale ?? 1;
  			heightScale = this.shapeMemoryHeightScale ?? 1;
  			// But if we currently have non-baseline size (e.g. boosted while active),
  			// update the memory from CURRENT form before transforming again.
  			const {baseWeighthg, baseHeightcm} = getBaselinesFor(this.species);
  			if (baseWeighthg) weightScale = this.weighthg / baseWeighthg;
  			if (baseHeightcm) heightScale = this.heightcm / baseHeightcm;
  			// Fold in whatever boost the TARGET itself currently carries too, so copying an
  			// already-grown foe (e.g. via Imposter) isn't silently discarded.
  			const targetBaseWeighthg = Math.max(1, Math.round(species.weighthg));
  			const targetBaseHeightcm = Math.max(1, Math.round((species.heightm || 0) * 100));
  			weightScale *= pokemon.weighthg / targetBaseWeighthg;
  			heightScale *= pokemon.heightcm / targetBaseHeightcm;
  			this.shapeMemoryWeightScale = weightScale;
  			this.shapeMemoryHeightScale = heightScale;
		}
		if (!this.setSpecies(species, effect, true)) return false;
		this.transformed = true;
		if (this.volatiles['shapememory']) { // apply scaling to the new form's baseline
			const {baseWeighthg, baseHeightcm} = getBaselinesFor(this.species);
			this.weighthg = Math.max(1, Math.round(baseWeighthg * weightScale));
			this.heightcm = Math.max(1, Math.round(baseHeightcm * heightScale));
		} else {
			this.weighthg = pokemon.weighthg;
			this.heightcm = pokemon.heightcm;
		}
		const types = pokemon.getTypes(true, true);
		this.setType(pokemon.volatiles['roost'] ? pokemon.volatiles['roost'].typeWas : types, true);
		this.addedType = pokemon.addedType;
		this.knownType = this.isAlly(pokemon) && pokemon.knownType;
		this.apparentType = pokemon.apparentType;
		let statName: StatIDExceptHP;
		for (statName in this.storedStats) {
			this.storedStats[statName] = pokemon.storedStats[statName];
			if (this.modifiedStats) this.modifiedStats[statName] = pokemon.modifiedStats![statName]; 
		}
		this.moveSlots = [];
		this.timesAttacked = pokemon.timesAttacked;
		for (const moveSlot of pokemon.moveSlots) {
			let moveName = moveSlot.move;
			this.moveSlots.push({ move: moveName, id: moveSlot.id, pp: moveSlot.maxpp === 1 ? 1 : 5, maxpp: moveSlot.maxpp === 1 ? 1 : 5, target: moveSlot.target, disabled: false, used: false, virtual: true, });
		}
		let boostName: BoostID;
		for (boostName in pokemon.boosts) { this.boosts[boostName] = pokemon.boosts[boostName]; }
		// we need to remove all of the overlapping crit volatiles before adding any of them
		const volatilesToCopy = ['focusenergy', 'laserfocus'];
		for (const volatile of volatilesToCopy) this.removeVolatile(volatile);
		for (const volatile of volatilesToCopy) { if (pokemon.volatiles[volatile]) { this.addVolatile(volatile); } }
		this.m.dragoncheer = pokemon.m.dragoncheer || 0;
		if (effect) { this.battle.add('-transform', this, pokemon, '[from] ' + effect.fullname); } 
		else { this.battle.add('-transform', this, pokemon); }
		if (this.terastallized) {
			this.knownType = true;
			this.apparentType = this.terastallized;
		}
		this.setAbility(pokemon.ability1, this, null, true, true, 1);
		if (pokemon.ability2) { this.setAbility(pokemon.ability2, this, null, true, true, 2); } 
		else { this.ability2 = '' as ID; }
		// Pokemon transformed into Ogerpon cannot Terastallize
		// Restoring their ability to tera after they untransform is handled ELSEWHERE
		if (['Ogerpon', 'Terapagos'].includes(this.species.baseSpecies) && this.canTerastallize) this.canTerastallize = false;
		this.announceSize();
		return true;
	}
	/** Captures this Pokemon's current kit for Dreamer's later memory-based Shadow Clone. */
	snapshotForDream(): DreamSnapshot { return { species: this.species, storedStats: { ...this.storedStats }, moveSlots: this.moveSlots.map(slot => ({ ...slot })), boosts: { ...this.boosts }, ability1: this.ability1, ability2: this.ability2, types: this.getTypes(true, true), weighthg: this.weighthg, heightcm: this.heightcm, shiny: !!this.set.shiny, gender: this.gender, level: this.level, }; }
	// Transform into the most commonly appearing dream, or a random one if tied. Returns true if a clone actually formed.
	becomeShadowClone(snapshot: DreamSnapshot, effect?: Effect) {
		if (this.illusion || this.volatiles['substitute'] || this.transformed) return false;
		if (!this.setSpecies(snapshot.species, effect, true)) return false;
		this.transformed = true;
		this.weighthg = snapshot.weighthg;
		this.heightcm = snapshot.heightcm;
		this.setType(snapshot.types, true);
		this.knownType = true;
		this.apparentType = snapshot.types.join('/');
		let statName: StatIDExceptHP;
		for (statName in this.storedStats) {
			this.storedStats[statName] = snapshot.storedStats[statName];
			if (this.modifiedStats) this.modifiedStats[statName] = snapshot.storedStats[statName];
		}
		this.moveSlots = snapshot.moveSlots.map(slot => ({
			move: slot.move, id: slot.id,
			pp: slot.maxpp === 1 ? 1 : 5, maxpp: slot.maxpp === 1 ? 1 : 5,
			target: slot.target, disabled: false, used: false, virtual: true,
		}));
		let boostName: BoostID;
		for (boostName in snapshot.boosts) { this.boosts[boostName] = snapshot.boosts[boostName]; }
		// No -formechange here - the clone's own sprite is shown by the shadowclone condition's
		// Substitute-like effect (see its onStart in data/moves.ts), not by changing this
		// It does genuinely change for gameplay purposes (everything above/below this), just not its sprite.
		for (boostName in this.boosts) { if (this.boosts[boostName]) { this.battle.add('-setboost', this, boostName, this.boosts[boostName]); } }
		this.setAbility(snapshot.ability1, this, null, true, true, 1);
		if (snapshot.ability2) { this.setAbility(snapshot.ability2, this, null, true, true, 2); }
		else { this.ability2 = '' as ID; }
		this.battle.add('-ability', this, this.battle.dex.abilities.get(this.ability1).name);
		return true;
	}
	/**
	 * Shared by Dreamer (ability) and Dream Eater (move) - both "eat" a dream from a target the
	 * same way, sharing the same log/snapshot storage on this Pokemon, so a mix of the two still
	 * only takes 3 total dreams to form a clone. Returns true if a clone actually formed.
	 */
	collectDream(target: Pokemon, effect?: Effect): boolean {
		if (!this.dreamerLog) this.dreamerLog = [];
		if (!this.dreamerSnapshots) this.dreamerSnapshots = {};
		this.dreamerSnapshots[target.species.id] = target.snapshotForDream();
		this.dreamerLog.push(target.species.id);
		if (this.dreamerLog.length < 3) {
			this.battle.add('-dreamerdream', this, this.dreamerLog.join(','));
			return false;
		}
		const counts: { [id: string]: number } = {};
		for (const speciesId of this.dreamerLog) { counts[speciesId] = (counts[speciesId] || 0) + 1; }
		const maxCount = Math.max(...Object.values(counts));
		const candidates = Object.keys(counts).filter(speciesId => counts[speciesId] === maxCount);
		const cloneSpeciesId = candidates.length === 1 ? candidates[0] : this.battle.sample(candidates);
		this.dreamerLog = [];
		this.battle.add('-dreamerdream', this, '');
		const snapshot = this.dreamerSnapshots[cloneSpeciesId];
		if (!snapshot || !this.becomeShadowClone(snapshot, effect)) return false;
		this.battle.add('-message', `${this.name} formed a Shadow Clone from its dreams!`);
		this.addVolatile('shadowclone', this);
		this.battle.directDamage(this.maxhp / 4, this);
		return true;
	}
	/**
	 * Changes this Pokemon's species to the given speciesId (or species).
	 * This function only handles changes to stats and type.
	 * Use formeChange to handle changes to ability and sending client messages.
	 */
	setSpecies(rawSpecies: Species, source: Effect | null = this.battle.effect, isTransform = false) {
		const species = this.battle.runEvent('ModifySpecies', this, null, source, rawSpecies);
		if (!species) return null;
		this.species = species;
		this.setType(species.types, true);
		this.apparentType = rawSpecies.types.join('/');
		this.addedType = species.addedType || '';
		this.knownType = true;
		// Apply size modifier to weight
		const sizeWeightModifier = species.sizeWeightModifier || 0.1;
		let sizeTiers = 0;
		const size = this.set.size || 'M';
		if (size === 'XS') sizeTiers = -2;
		else if (size === 'S') sizeTiers = -1;
		else if (size === 'L') sizeTiers = 1;
		else if (size === 'XL') sizeTiers = 2;
		this.weighthg = Math.round(species.weighthg * (1 + (sizeTiers * sizeWeightModifier)));
		// Apply size modifier to height
		const sizeHeightModifier = (species as any).sizeHeightModifier ?? 0.1;
		let sizeTiersHeight = 0;
		const sizeH = this.set.size || 'M';
		if (sizeH === 'XS') sizeTiersHeight = -2;
		else if (sizeH === 'S') sizeTiersHeight = -1;
		else if (sizeH === 'L') sizeTiersHeight = 1;
		else if (sizeH === 'XL') sizeTiersHeight = 2;
		const baseHeightm = (species as any).heightm || 0;
		this.heightcm = Math.max(1, Math.round((baseHeightm * 100) * (1 + (sizeTiersHeight * sizeHeightModifier))));
		const stats = this.battle.spreadModify(this.species.baseStats, this.set);
		if (this.species.maxHP) stats.hp = this.species.maxHP;
		if (!this.maxhp) {
			this.baseMaxhp = stats.hp;
			this.maxhp = stats.hp;
			this.hp = stats.hp;
		}
		if (!isTransform) this.baseStoredStats = stats;
		let statName: StatIDExceptHP;
		for (statName in this.storedStats) {
			this.storedStats[statName] = stats[statName];
			if (this.modifiedStats) this.modifiedStats[statName] = stats[statName];
		}
		this.speed = this.storedStats.spe;
		return species;
	}
	announceSize() { this.battle.add('-heightweight', this, this.heightcm, this.weighthg, this.set.size || 'M', '[silent]'); }
	/**
	 * Changes this Pokemon's forme to match the given speciesId (or species).
	 * This function handles all changes to stats, ability, type, species, etc.
	 * as well as sending all relevant messages sent to the client.
	 */
	formeChange(speciesId: string | Species, source: Effect | null = this.battle.effect, isPermanent?: boolean, abilitySlot = '0', message?: string, keepAbilities = false) {
		const rawSpecies = this.battle.dex.species.get(speciesId);
		const species = this.setSpecies(rawSpecies, source);
		if (!species) return false;
		const newMaxWeaponDurability = species.weapondurability || this.maxWeaponDurability;
		if (newMaxWeaponDurability !== this.maxWeaponDurability) {
			this.weaponDurability = this.maxWeaponDurability > 0 ? Math.round(this.weaponDurability * newMaxWeaponDurability / this.maxWeaponDurability) : newMaxWeaponDurability;
			this.maxWeaponDurability = newMaxWeaponDurability;
			this.sendWeaponState();
		}
		this.weaponRecovery = species.weaponrecovery || this.weaponRecovery;
		// Zacian/Zamazenta swap Iron Head <-> Behemoth Blade/Bash as they enter or leave their Crowned forme.
		if (species.baseSpecies === 'Zacian' || species.baseSpecies === 'Zamazenta') {
			const weaponMoveOf: { [k: string]: ID } = { 'Zacian-Crowned': 'behemothblade' as ID, 'Zamazenta-Crowned': 'behemothbash' as ID };
			const targetMoveId = weaponMoveOf[species.name] || ('ironhead' as ID);
			const weaponMoveIds: ID[] = ['behemothblade' as ID, 'behemothbash' as ID, 'ironhead' as ID];
			const weaponSlot = this.baseMoveSlots.findIndex(slot => weaponMoveIds.includes(slot.id));
			if (weaponSlot >= 0 && this.baseMoveSlots[weaponSlot].id !== targetMoveId) {
				const newMove = this.battle.dex.moves.get(targetMoveId);
				this.baseMoveSlots[weaponSlot] = {
					move: newMove.name, id: newMove.id, pp: newMove.pp, maxpp: newMove.pp,
					target: newMove.target, disabled: false, disabledSource: '', used: false,
				};
				this.moveSlots = this.baseMoveSlots.slice();
			}
		}
		// Species that swap a signature move for its Mega+Stellar-Tera combo-forme exclusive
		// version as they enter or leave that forme - letter-agnostic (Mega-<any letter>-Stellar,
		// or plain Mega-Stellar) so this doesn't need updating if more lettered Megas are added later.
		const stellarComboMoves: { [k: string]: [ID, ID] } = {
			Glimmora: ['teracannon' as ID, 'meteorbeam' as ID],
			Baxcalibur: ['terasever' as ID, 'glaiverush' as ID],
		};
		const comboMoves = stellarComboMoves[species.baseSpecies];
		if (comboMoves) {
			const [comboMoveId, baseMoveId] = comboMoves;
			const isStellarCombo = /^Mega(-[A-Z])?-Stellar$/.test(species.forme);
			const targetMoveId = isStellarCombo ? comboMoveId : baseMoveId;
			const moveSlot = this.baseMoveSlots.findIndex(slot => slot.id === comboMoveId || slot.id === baseMoveId);
			if (moveSlot >= 0 && this.baseMoveSlots[moveSlot].id !== targetMoveId) {
				const oldSlot = this.baseMoveSlots[moveSlot];
				const newMove = this.battle.dex.moves.get(targetMoveId);
				(this as any).justRenamedMove = { from: oldSlot.id, to: newMove.id };
				this.baseMoveSlots[moveSlot] = {
					move: newMove.name, id: newMove.id, pp: oldSlot.pp, maxpp: newMove.pp,
					target: newMove.target, disabled: false, disabledSource: '', used: oldSlot.used,
				};
				this.moveSlots = this.baseMoveSlots.slice();
				for (const queuedAction of this.battle.queue.list) {
					if (queuedAction.choice === 'move' && queuedAction.pokemon === this && queuedAction.move.id === oldSlot.id) {
						queuedAction.move = this.battle.dex.getActiveMove(newMove.id);
						queuedAction.moveid = newMove.id;
					}
				}
			}
		}
		const guardActionPool = (species.guardAction || []).map(toID);
		if (guardActionPool.length) { if (!guardActionPool.includes(this.guardAction)) { this.guardAction = guardActionPool[0]; } } 
		else { this.guardAction = '' as ID; }
		// The species the opponent sees
		const apparentSpecies = this.illusion ? this.illusion.species.name : species.baseSpecies;
		if (isPermanent) {
			this.baseSpecies = rawSpecies;
			this.details = this.getUpdatedDetails();
			let details = (this.illusion || this).details;
			if (this.terastallized) details += `, tera:${this.terastallized}`;
			this.battle.add('detailschange', this, details, '[silent]');
			this.updateMaxHp();
			if (!source) { this.formeRegression = true; } // Tera forme text goes here
			else if (source.effectType === 'Item' && species.requiredItem) {
				this.battle.add('-mega', this, apparentSpecies, species.requiredItem);
				this.moveThisTurnResult = true; // Mega Evolution counts as an action for Truant
				this.formeRegression = true;
			} else if (source.effectType === 'Status') { this.battle.add('-formechange', this, species.name, message); }
			else if (source.effectType === 'Item') { this.battle.add('-formechange', this, species.name, message, `[from] item: ${source.name}`); }
		} else {
			if (source?.effectType === 'Ability') { this.battle.add('-formechange', this, species.name, message, `[from] ability: ${source.name}`); } 
			else { this.battle.add('-formechange', this, this.illusion ? this.illusion.species.name : species.name, message); }
		}
		// keepAbilities: the new forme shares the old one's abilities (Koraidon <-> Koraidon-Ride), so a permanent shift must not reset the
		// chosen / swapped abilities or re-run their switch-in effects.
		if (isPermanent && !keepAbilities && (!source || !['disguise', 'iceface'].includes(source.id))) {
			if (this.illusion && source) { // Tera forme breaks the Illusion
				this.ability1 = '' as ID; // Don't allow Illusion to wear off
				this.ability2 = '' as ID;
			}
			const ability = species.abilities[abilitySlot] || species.abilities['0'];
			const ability2 = species.abilities[abilitySlot + 1] || species.abilities['1'] || '';
			// Ogerpon's forme change doesn't override permanent abilities
			const abilitySlots = (this as any).getAbilitySlots?.() || [];
			if (source || !abilitySlots.some((slot: any) => slot.effect.flags['cantsuppress'])) {
				this.setAbility(ability, null, null, true, false, 1);
				if (ability2) { this.setAbility(ability2, null, null, true, false, 2); }
			}
			// However, its ability does reset upon switching out
			this.baseAbility1 = toID(ability);
			this.baseAbility2 = toID(ability2);
		}
		if (this.terastallized) {
			this.knownType = true;
			this.apparentType = this.terastallized;
		}
		return true;
	}
	updateMaxHp() {
		const newBaseMaxHp = this.battle.statModify(this.species.baseStats, this.set, 'hp');
		if (newBaseMaxHp === this.baseMaxhp) return;
		this.baseMaxhp = newBaseMaxHp;
		this.hp = this.hp <= 0 ? 0 : Math.max(1, newBaseMaxHp - (this.maxhp - this.hp));
		this.maxhp = newBaseMaxHp;
		if (this.hp) this.battle.add('-heal', this, this.getHealth, '[silent]');
	}
	clearVolatile(includeSwitchFlags = true) {
		this.boosts = { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, accuracy: 0, evasion: 0, crit: 0, };
		if (this.volatiles['shapememory']) { // Shape Memory: persist size scaling across switching/untransform
			const size = (this.set as any).size || 'M';
			let tiers = 0;
			if (size === 'XS') tiers = -2;
			else if (size === 'S') tiers = -1;
			else if (size === 'L') tiers = 1;
			else if (size === 'XL') tiers = 2;
			const sp = this.species;
			const wMod = (sp as any).sizeWeightModifier ?? 0.1;
			const hMod = (sp as any).sizeHeightModifier ?? 0.1;
			const baseWeighthg = Math.max(1, Math.round(sp.weighthg * (1 + (tiers * wMod))));
			const baseHeightcm = Math.max(1, Math.round((((sp as any).heightm || 0) * 100) * (1 + (tiers * hMod))));
			this.shapeMemoryWeightScale = baseWeighthg ? (this.weighthg / baseWeighthg) : 1;
			this.shapeMemoryHeightScale = baseHeightcm ? (this.heightcm / baseHeightcm) : 1;
		}
		this.moveSlots = this.baseMoveSlots.slice();
		this.transformed = false;
		this.ability1 = this.baseAbility1;
		this.ability2 = this.baseAbility2;
		if (this.canTerastallize === false) this.canTerastallize = this.teraType;
		for (const i in this.volatiles) { if (this.volatiles[i].linkedStatus) { this.removeLinkedVolatiles(this.volatiles[i].linkedStatus, this.volatiles[i].linkedPokemon); } }
		this.volatiles = {};
		if (includeSwitchFlags) {
			this.switchFlag = false;
			this.forceSwitchFlag = false;
		}
		this.lastMove = null;
		this.lastMoveUsed = null;
		this.moveThisTurn = '';
		this.moveLastTurnResult = undefined;
		this.moveThisTurnResult = undefined;
		this.lastDamage = 0;
		this.attackedBy = [];
		this.hurtThisTurn = null;
		this.newlySwitched = true;
		this.beingCalledBack = false;
		this.volatileStaleness = undefined;
		delete this.abilityState1.started;
		delete this.abilityState2.started;
		delete this.itemState.started;
		this.setSpecies(this.baseSpecies);
	}
	hasType(type: string | string[]) {
		const thisTypes = this.getTypes();
		if (typeof type === 'string') { return thisTypes.includes(type); }
		for (const typeName of type) { if (thisTypes.includes(typeName)) return true; }
		return false;
	}
	/**
	 * This function only puts the pokemon in the faint queue;
	 * actually setting of this.fainted comes later when the
	 * faint queue is resolved.
	 * Returns the amount of damage actually dealt
	 */
	faint(source: Pokemon | null = null, effect: Effect | null = null) {
		if (this.fainted || this.faintQueued) return 0;
		const d = this.hp;
		this.hp = 0;
		this.switchFlag = false;
		this.faintQueued = true;
		this.battle.faintQueue.push({ target: this, source, effect, });
		return d;
	}
	damage(d: number, source: Pokemon | null = null, effect: Effect | null = null) {
		if (!this.hp || isNaN(d) || d <= 0) return 0;
		if (d < 1 && d > 0) d = 1;
		d = this.battle.trunc(d);
		this.hp -= d;
		if (this.hp <= 0) {
			d += this.hp;
			this.faint(source, effect);
		}
		return d;
	}
	tryTrap(isHidden = false) {
		if (!this.runStatusImmunity('trapped')) return false;
		if (this.trapped && isHidden) return true;
		this.trapped = isHidden ? 'hidden' : true;
		return true;
	}
	/** For a counter-ability (Shadow Walker, Flux Conduit, etc.) deciding whether to clear its one named trapping ability - true if some OTHER trapping source would still apply, so the counter shouldn't blindly undo it too. */
	isTrappedByOtherThan(excludedAbility: ID) {
		if (this.volatiles['trapped'] || this.volatiles['partiallytrapped']) return true;
		if (this.side.getSideCondition('fairylock') && !this.volatiles['fairylockfree']) return true;
		for (const foe of this.foes()) {
			if (excludedAbility !== 'shadowtag' as ID && foe.hasAbility('shadowtag') && !this.hasAbility('shadowtag')) return true;
			if (foe.hasAbility('arenatrap') && this.isGrounded()) return true;
			if (excludedAbility !== 'magnetpull' as ID && foe.hasAbility('magnetpull') && this.hasType('Steel')) return true;
		}
		return false;
	}
	/** Undoes Shadow Tag's move-lock on this Pokemon - call this whenever something clears a Shadow-Tag-caused trap. */
	clearShadowTagMoveLock() {
		for (const moveSlot of this.moveSlots) {
			if (moveSlot.disabledSource === 'shadowtag') {
				moveSlot.disabled = false;
				moveSlot.disabledSource = '';
			}
		}
	}
	hasMove(moveid: string) {
		moveid = toID(moveid);
		for (const moveSlot of this.moveSlots) { if (moveid === moveSlot.id) { return moveid; } }
		return false;
	}
	disableMove(moveid: string, isHidden?: boolean, sourceEffect?: Effect) {
		if (!sourceEffect && this.battle.event) { sourceEffect = this.battle.effect; }
		moveid = toID(moveid);
		for (const moveSlot of this.moveSlots) {
			if (moveSlot.id === moveid && moveSlot.disabled !== true) {
				moveSlot.disabled = isHidden ? 'hidden' : true;
				moveSlot.disabledSource = (sourceEffect?.name || moveSlot.move);
			}
		}
	}
	/** Returns the amount of damage actually healed */
	heal(d: number, source: Pokemon | null = null, effect: Effect | null = null) {
		if (!this.hp) return false;
		d = this.battle.trunc(d);
		if (isNaN(d)) return false;
		if (d <= 0) return false;
		if (this.hp >= this.maxhp) return false;
		this.hp += d;
		if (this.hp > this.maxhp) {
			d -= this.hp - this.maxhp;
			this.hp = this.maxhp;
		}
		return d;
	}
	/** Sets HP, returns delta */
	sethp(d: number) {
		if (!this.hp) return 0;
		d = this.battle.trunc(d);
		if (isNaN(d)) return;
		if (d < 1) d = 1;
		d -= this.hp;
		this.hp += d;
		if (this.hp > this.maxhp) {
			d -= this.hp - this.maxhp;
			this.hp = this.maxhp;
		}
		return d;
	}
	trySetStatus(status: string | Condition, source: Pokemon | null = null, sourceEffect: Effect | null = null) { return this.setStatus(this.status || status, source, sourceEffect); }
	/** Unlike clearStatus, gives cure message */
	cureStatus(silent = false, bypassAura = false) {
		if (!this.hp || !this.status) return false;
		// Aura is immune to curing/removal unless the removal is coming from another aura effect.
		// This makes Aura persist through switch-outs without being cleared by generic cures.
		if (this.status === 'aura' && !bypassAura) {
			const eff = this.battle.effect;
			if (!eff || (eff.id !== 'aura' && eff.id !== 'aurabreak' && !(eff as Move).flags?.aura)) { return false; }
		}
		this.battle.add('-curestatus', this, this.status, silent ? '[silent]' : '[msg]');
		// Clear status before removing Nightmare, not after - its onEnd decides whether to apply
		// fear by checking pokemon.status !== 'slp', so it needs to already see the wake-up.
		const wasAsleep = this.status === 'slp';
		this.setStatus('');
		if (wasAsleep && this.removeVolatile('nightmare')) { this.battle.add('-end', this, 'Nightmare', '[silent]'); }
		return true;
	}
	setStatus(status: string | Condition, source: Pokemon | null = null, sourceEffect: Effect | null = null, ignoreImmunities = false) {
		if (!this.hp) return false;
		status = this.battle.dex.conditions.get(status);
		if (status.id === 'aura' && this.status && this.status !== 'aura') { this.clearStatus(); }
		if (this.battle.event) {
			if (!source) source = this.battle.event.source;
			if (!sourceEffect) sourceEffect = this.battle.effect;
		}
		if (!source) source = this;
		if (this.status === status.id) {
			if ((sourceEffect as Move)?.status === this.status) { this.battle.add('-fail', this, this.status); } 
			else if ((sourceEffect as Move)?.status) {
				this.battle.add('-fail', source);
				this.battle.attrLastMove('[still]');
			}
			return false;
		}
		if ( !ignoreImmunities && status.id && !(source?.hasAbility('corrosion') && ['tox', 'psn'].includes(status.id)) ) {
			if (!this.runStatusImmunity(status.id === 'tox' ? 'psn' : status.id)) {
				this.battle.debug('immune to status');
				if ((sourceEffect as Move)?.status) { this.battle.add('-immune', this); }
				return false;
			}
		}
		const prevStatus = this.status;
		const prevStatusState = this.statusState;
		if (status.id) {
			const result: boolean = this.battle.runEvent('SetStatus', this, source, sourceEffect, status);
			if (!result) {
				this.battle.debug('set status [' + status.id + '] interrupted');
				return result;
			}
		}
		if (prevStatus) { this.battle.singleEvent('End', this.battle.dex.conditions.getByID(prevStatus), prevStatusState, this); }
		this.status = status.id;
		this.statusState = this.battle.initEffectState({ id: status.id, target: this });
		if (source) this.statusState.source = source;
		if (status.duration) this.statusState.duration = status.duration;
		if (status.durationCallback) { this.statusState.duration = status.durationCallback.call(this.battle, this, source, sourceEffect); }
		if (status.id && !this.battle.singleEvent('Start', status, this.statusState, this, source, sourceEffect)) {
			this.battle.debug('status start [' + status.id + '] interrupted');
			// cancel the setstatus
			this.status = prevStatus;
			this.statusState = prevStatusState;
			return false;
		}
		if (status.id && !this.battle.runEvent('AfterSetStatus', this, source, sourceEffect, status)) { return false; }
		return true;
	}
	clearStatus() { // Unlike cureStatus, does not give cure message
		if (!this.hp || !this.status) return false;
		if (this.status === 'aura') {
			const eff = this.battle.effect;
			if (!eff || (eff.id !== 'aura' && eff.id !== 'aurabreak' && !(eff as Move).flags?.aura)) return false;
		}
		const wasAsleep = this.status === 'slp';
		this.setStatus('');
		if (wasAsleep && this.removeVolatile('nightmare')) { this.battle.add('-end', this, 'Nightmare', '[silent]'); }
		return true;
	}
	getStatus() { return this.battle.dex.conditions.getByID(this.status); }
	//region Item related
	eatItem(force?: boolean, source?: Pokemon, sourceEffect?: Effect) {
		if (!this.item) return false;
		if ((!this.hp && this.item !== 'jabocaberry' && this.item !== 'rowapberry') || !this.isActive) return false;
		if (!sourceEffect && this.battle.effect) sourceEffect = this.battle.effect;
		if (!source && this.battle.event?.target) source = this.battle.event.target;
		const item = this.getItem();
		if (sourceEffect?.effectType === 'Item' && this.item !== sourceEffect.id && source === this) { return false; } // if an item is telling us to eat it but we aren't holding it, we probably shouldn't eat what we aren't holding
		if (this.battle.runEvent('UseItem', this, null, null, item) && (force || this.battle.runEvent('TryEatItem', this, null, null, item))) {
			this.battle.add('-enditem', this, item, '[eat]');
			this.battle.singleEvent('Eat', item, this.itemState, this, source, sourceEffect);
			this.battle.runEvent('EatItem', this, source, sourceEffect, item);
			if (RESTORATIVE_BERRIES.has(item.id)) {
				switch (this.pendingStaleness) {
				case 'internal':
					if (this.staleness !== 'external') this.staleness = 'internal';
					break;
				case 'external':
					this.staleness = 'external';
					break;
				}
				this.pendingStaleness = undefined;
			}
			this.lastItem = this.item;
			this.item = '';
			this.battle.clearEffectState(this.itemState);
			this.usedItemThisTurn = true;
			this.markBerryEaten(item);
			this.battle.runEvent('AfterUseItem', this, null, null, item);
			return true;
		}
		return false;
	}
	/** Unlocks Belch and records which berry it now draws from (the client tracks this from the -belchitem message). */
	markBerryEaten(item: Item) {
		this.ateBerry = true;
		if (!item.isBerry) return;
		this.lastEatenItem = item.id;
		this.battle.add('-belchitem', this, item.name);
	}
	useItem(source?: Pokemon, sourceEffect?: Effect) {
		if ((!this.hp && !this.getItem().isGem) || !this.isActive) return false;
		if (!this.item) return false;
		if (!sourceEffect && this.battle.effect) sourceEffect = this.battle.effect;
		if (!source && this.battle.event?.target) source = this.battle.event.target;
		const item = this.getItem();
		if (sourceEffect?.effectType === 'Item' && this.item !== sourceEffect.id && source === this) { return false; } // if an item is telling us to eat it but we aren't holding it, we probably shouldn't eat what we aren't holding
		if (this.battle.runEvent('UseItem', this, null, null, item)) {
			switch (item.id) {
			case 'redcard':
				this.battle.add('-enditem', this, item, `[of] ${source}`);
				break;
			default:
				if (item.isGem) { this.battle.add('-enditem', this, item, '[from] gem'); } 
				else { this.battle.add('-enditem', this, item); }
				break;
			}
			if (item.boosts) { this.battle.boost(item.boosts, this, source, item); }
			this.battle.singleEvent('Use', item, this.itemState, this, source, sourceEffect);
			this.lastItem = this.item;
			this.item = '';
			this.battle.clearEffectState(this.itemState);
			this.usedItemThisTurn = true;
			this.battle.runEvent('AfterUseItem', this, null, null, item);
			return true;
		}
		return false;
	}
	takeItem(source?: Pokemon) {
		if (!this.item) return false;
		if (!source) source = this;
		const item = this.getItem();
		if (this.battle.runEvent('TakeItem', this, source, null, item)) {
			this.item = '';
			const oldItemState = this.itemState;
			this.battle.clearEffectState(this.itemState);
			this.pendingStaleness = undefined;
			this.battle.singleEvent('End', item, oldItemState, this);
			this.battle.runEvent('AfterTakeItem', this, null, null, item);
			return item;
		}
		return false;
	}
	setItem(item: string | Item, source?: Pokemon, effect?: Effect) {
		if (!this.hp || !this.isActive) return false;
		if (typeof item === 'string') item = this.battle.dex.items.get(item);
		const effectid = this.battle.effect ? this.battle.effect.id : '';
		if (RESTORATIVE_BERRIES.has('leppaberry' as ID)) {
			const inflicted = ['trick', 'switcheroo'].includes(effectid);
			const external = inflicted && source && !source.isAlly(this);
			this.pendingStaleness = external ? 'external' : 'internal';
		} 
		else { this.pendingStaleness = undefined; }
		const oldItem = this.getItem();
		const oldItemState = this.itemState;
		this.item = item.id;
		this.itemState = this.battle.initEffectState({ id: item.id, target: this });
		if (oldItem.exists) this.battle.singleEvent('End', oldItem, oldItemState, this);
		if (item.id) { this.battle.singleEvent('Start', item, this.itemState, this, source, effect); }
		return true;
	}
	getItem() { return this.battle.dex.items.getByID(this.item); }
	/** true = full/active, false = empty/dulled, null = the held item has no charge state (see ItemData#chargeState) */
	getItemChargeState(): boolean | null {
		const chargeState = this.getItem().chargeState;
		if (!chargeState) return null;
		const state = (this.itemState || {}) as AnyObject;
		if (chargeState === 'counter') return state.count > 0;
		return chargeState === 'dulled' ? !(state.charge > 0) : !!state[chargeState];
	}
	/** For a dulled stone: `env:<cause>` and/or `hit:<turns left>`; for a counter item: `count:<n>/<max>`; empty otherwise. */
	getItemChargeInfo(): string {
		const state = (this.itemState || {}) as AnyObject;
		if (this.getItem().chargeState === 'counter') return `count:${state.count || 0}/${this.getItem().chargeMax}`;
		if (this.getItem().chargeState !== 'dulled' || !(state.charge > 0)) return '';
		const parts: string[] = [];
		if (state.envDull && state.envCause) parts.push(`env:${state.envCause}`);
		if (state.hitDull > 0) parts.push(`hit:${state.hitDull}`);
		return parts.join(',');
	}
	/** Which ability slot (1 or 2) is currently tracking an initialized charge counter, if any (see AbilityData#chargeState). */
	getAbilityChargeSlot(): 1 | 2 | null {
		if (this.getAbility(1).chargeState && (this.abilityState1 as AnyObject)?.counter !== undefined) return 1;
		if (this.getAbility(2).chargeState && (this.abilityState2 as AnyObject)?.counter !== undefined) return 2;
		return null;
	}
	/** For a counter ability like Slow Start: `count:<n>/<max>`; empty otherwise. */
	getAbilityChargeInfo(): string {
		const slot = this.getAbilityChargeSlot();
		if (!slot) return '';
		const ability = this.getAbility(slot);
		const state = (slot === 1 ? this.abilityState1 : this.abilityState2) as AnyObject;
		if (ability.chargeState === 'counter') return `count:${state.counter || 0}/${ability.chargeMax}`;
		return '';
	}
	hasItem(item: string | string[]) {
		if (Array.isArray(item)) { if (!item.map(toID).includes(this.item)) return false; } 
		else { if (toID(item) !== this.item) return false; }
		return !this.ignoringItem();
	}
	clearItem() { return this.setItem(''); }
	// Fragile items fire their break hook and are removed; volatile items fire theirs and stay. Returns true if the item was removed.
	breakItem(source?: Pokemon, effect?: Effect) {
		const item = this.getItem();
		if (!this.hp || !item.id || (!item.isFragile && !item.isVolatile)) return false;
		if (typeof source === 'undefined' && this.battle.event?.target) source = this.battle.event.target;
		if (typeof effect === 'undefined' && this.battle.effect) effect = this.battle.effect;
		if (item.isVolatile) {
			if (item.onVolatileBreak) { this.battle.singleEvent('VolatileBreak', item, this.itemState, this, source, effect); }
			return false;
		}
		if (!item.silentBreak) this.battle.add('-enditem', this, item, '[broken]');
		if (item.onFragileBreak) { this.battle.singleEvent('FragileBreak', item, this.itemState, this, source, effect); }
		if (this.item !== item.id) return true;
		this.lastItem = this.item;
		if (!this.setItem('')) {
			this.item = '';
			this.battle.clearEffectState(this.itemState);
		}
		this.usedItemThisTurn = true;
		return true;
	}
	//region Ability Related
	setAbility(ability: string | Ability, source?: Pokemon | null, sourceEffect?: Effect | null, isFromFormeChange = false, isTransform = false, slot: 1 | 2 = 1,) {
		if (!this.hp) return false;
		if (typeof ability === 'string') ability = this.battle.dex.abilities.get(ability);
		if (!sourceEffect && this.battle.effect) sourceEffect = this.battle.effect;
		const abilityKey = slot === 1 ? 'ability1' : 'ability2';
		const abilityStateKey = slot === 1 ? 'abilityState1' : 'abilityState2';
		const oldAbility = this.battle.dex.abilities.get(this[abilityKey]);
		if (!isFromFormeChange) { if (oldAbility.flags['cantsuppress'] && sourceEffect?.id !== 'aura') return false; }
		if (!isFromFormeChange && !isTransform) {
			const setAbilityEvent: boolean | null = this.battle.runEvent('SetAbility', this, source, sourceEffect, ability);
			if (!setAbilityEvent) return setAbilityEvent;
		}
		this.battle.singleEvent('End', oldAbility, this[abilityStateKey], this, source);
		this[abilityKey] = ability.id;
		this[abilityStateKey] = this.battle.initEffectState({ id: ability.id, target: this });
		if (sourceEffect && !isFromFormeChange && !isTransform) {
			// Tell the client which ability slot changed (needed for ISL ability sets)
			const slotTag = slot === 2 ? '[slot]2' : null;
			if (source) {
				if (slotTag) { this.battle.add('-ability', this, ability.name, oldAbility.name, slotTag, `[from] ${sourceEffect.fullname}`, `[of] ${source}`); } 
				else { this.battle.add('-ability', this, ability.name, oldAbility.name, `[from] ${sourceEffect.fullname}`, `[of] ${source}`); }
			} else {
				if (slotTag) { this.battle.add('-ability', this, ability.name, oldAbility.name, slotTag, `[from] ${sourceEffect.fullname}`); } 
				else { this.battle.add('-ability', this, ability.name, oldAbility.name, `[from] ${sourceEffect.fullname}`); }
			}
		}
		if (ability.id && (!isTransform || oldAbility.id !== ability.id)) { this.battle.singleEvent('Start', ability, this[abilityStateKey], this, source); }
		return oldAbility.id;
	}
	getAbility(slot: 1 | 2 = 1) {
		const abilityKey = slot === 1 ? 'ability1' : 'ability2';
		return this.battle.dex.abilities.getByID(this[abilityKey]);
	}
	getAbilities(): Ability[] {
		const abilities: Ability[] = [];
		if (this.ability1) abilities.push(this.battle.dex.abilities.getByID(this.ability1));
		if (this.ability2) abilities.push(this.battle.dex.abilities.getByID(this.ability2));
		return abilities;
	}
	getAbilitySlots(): AbilitySlot[] {
		const slots: AbilitySlot[] = [];
		if (this.ability1) { slots.push({ slot: 1, id: this.ability1, effect: this.battle.dex.abilities.getByID(this.ability1), state: this.abilityState1 }); }
		if (this.ability2) { slots.push({ slot: 2, id: this.ability2, effect: this.battle.dex.abilities.getByID(this.ability2), state: this.abilityState2 }); }
		return slots;
	}
	getActiveAbilitySlots(): AbilitySlot[] {
		if (this.fainted) return [];
		return this.getAbilitySlots().filter(slot => slot.effect.id && !this.ignoringAbility(slot.effect));
	}
	hasAbility(ability: string | string[]) {
		let matchedId: ID;
		if (Array.isArray(ability)) {
			const abilityIDs = ability.map(toID);
			if (abilityIDs.includes(this.ability1)) { matchedId = this.ability1; }
			else if (abilityIDs.includes(this.ability2)) { matchedId = this.ability2; }
			else return false;
		} else {
			const abilityID = toID(ability);
			if (abilityID !== this.ability1 && abilityID !== this.ability2) return false;
			matchedId = abilityID;
		}
		// Pass the specific ability being checked so per-ability suppression (Stench, Aura Break)
		// applies here too, not just to abilities checked through the normal event-dispatch path.
		return !this.ignoringAbility(this.battle.dex.abilities.get(matchedId));
	}
	clearAbility(slot?: 1 | 2) {
		if (slot === 1) { return this.setAbility('', undefined, undefined, false, false, 1); } 
		else if (slot === 2) { return this.setAbility('', undefined, undefined, false, false, 2); } 
		else { // Clear both
			this.setAbility('', undefined, undefined, false, false, 1);
			return this.setAbility('', undefined, undefined, false, false, 2);
		}
	}
	getNature() { return this.battle.dex.natures.get(this.set.nature); }
	//region Volatile Related
	addVolatile(
		status: string | Condition, source: Pokemon | null = null, sourceEffect: Effect | null = null,
		linkedStatus: string | Condition | null = null, ignoreImmunities = false
	): boolean | any {
		let result;
		status = this.battle.dex.conditions.get(status);
		// Prevent clearing Aura unless the current effect is Aura itself
		if (!status.id && this.status === 'aura') {
			const eff = this.battle.effect;
			if (!eff || eff.id !== 'aura') return false;
		}
		if (!this.hp && !status.affectsFainted) return false;
		if (linkedStatus && source && !source.hp) return false;
		if (this.battle.event) {
			if (!source) source = this.battle.event.source;
			if (!sourceEffect) sourceEffect = this.battle.effect;
		}
		if (!source) source = this;
		if (this.volatiles[status.id]) {
			if (!status.onRestart) return false;
			return this.battle.singleEvent('Restart', status, this.volatiles[status.id], this, source, sourceEffect);
		}
		if (!ignoreImmunities && !this.runStatusImmunity(status.id)) {
			this.battle.debug('immune to volatile status');
			if ((sourceEffect as Move)?.status) { this.battle.add('-immune', this); }
			return false;
		}
		result = this.battle.runEvent('TryAddVolatile', this, source, sourceEffect, status);
		if (!result) {
			this.battle.debug('add volatile [' + status.id + '] interrupted');
			return result;
		}
		this.volatiles[status.id] = this.battle.initEffectState({ id: status.id, name: status.name, target: this });
		if (source) {
			this.volatiles[status.id].source = source;
			this.volatiles[status.id].sourceSlot = source.getSlot();
		}
		if (sourceEffect) this.volatiles[status.id].sourceEffect = sourceEffect;
		if (status.duration) this.volatiles[status.id].duration = status.duration;
		if (status.durationCallback) { this.volatiles[status.id].duration = status.durationCallback.call(this.battle, this, source, sourceEffect); }
		result = this.battle.singleEvent('Start', status, this.volatiles[status.id], this, source, sourceEffect);
		if (!result) { // cancel
			delete this.volatiles[status.id];
			return result;
		}
		if (linkedStatus && source) {
			if (!source.volatiles[linkedStatus.toString()]) {
				source.addVolatile(linkedStatus, this, sourceEffect);
				source.volatiles[linkedStatus.toString()].linkedPokemon = [this];
				source.volatiles[linkedStatus.toString()].linkedStatus = status;
			} else { source.volatiles[linkedStatus.toString()].linkedPokemon.push(this); }
			this.volatiles[status.toString()].linkedPokemon = [source];
			this.volatiles[status.toString()].linkedStatus = linkedStatus;
		}
		return true;
	}
	getVolatile(status: string | Effect) {
		status = this.battle.dex.conditions.get(status) as Effect;
		if (!this.volatiles[status.id]) return null;
		return status;
	}
	removeVolatile(status: string | Effect) {
		if (!this.hp) return false;
		status = this.battle.dex.conditions.get(status) as Effect;
		if (!this.volatiles[status.id]) return false;
		const { linkedPokemon, linkedStatus } = this.volatiles[status.id];
		this.battle.singleEvent('End', status, this.volatiles[status.id], this);
		delete this.volatiles[status.id];
		if (linkedPokemon) { this.removeLinkedVolatiles(linkedStatus, linkedPokemon); }
		return true;
	}
	removeLinkedVolatiles(linkedStatus: string | Effect, linkedPokemon: Pokemon[]) {
		linkedStatus = linkedStatus.toString();
		for (const linkedPoke of linkedPokemon) {
			const volatileData = linkedPoke.volatiles[linkedStatus];
			if (!volatileData) continue;
			volatileData.linkedPokemon.splice(volatileData.linkedPokemon.indexOf(this), 1);
			if (volatileData.linkedPokemon.length === 0) { linkedPoke.removeVolatile(linkedStatus); }
		}
	}
	getHealth = () => {
		if (!this.hp) return { side: this.side.id, secret: '0 fnt', shared: '0 fnt' };
		let secret = `${this.hp}/${this.maxhp}`;
		let shared;
		if (this.battle.reportExactHP) { shared = secret; } 
		else if (this.battle.reportPercentages) {
			// HP Percentage Mod mechanics
			let percentage = Math.ceil(100 * this.hp / this.maxhp);
			if (percentage === 100 && this.hp < this.maxhp) { percentage = 99; }
			shared = `${percentage}/100`;
		} else {
			const pixels = Math.floor(48 * this.hp / this.maxhp) || 1;
			shared = `${pixels}/48`;
			if (pixels === 9) { shared += this.hp * 5 > this.maxhp ? 'y' : 'r'; } 
			else if (pixels === 24) { shared += this.hp * 2 > this.maxhp ? 'g' : 'y'; }
		}
		if (this.status) {
			secret += ` ${this.status}`;
			shared += ` ${this.status}`;
		}
		return { side: this.side.id, secret, shared };
	};
	// Type related
	// Sets a type (except on Arceus, who resists type changes)
	setType(newType: string | string[], enforce = false) {
		if (!enforce) {
			// No Pokemon should be able to have Stellar as a base type
			if (typeof newType === 'string' ? newType === 'Stellar' : newType.includes('Stellar')) return false;
			// First type of Arceus, Silvally cannot be normally changed
			if (((this.species.num === 493 || this.species.num === 773))) { return false; }
			// Terastallized Pokemon cannot have their base type changed except via forme change
			if (this.terastallized) return false;
		}
		if (!newType) throw new Error("Must pass type to setType");
		this.types = (typeof newType === 'string' ? [newType] : newType);
		this.addedType = '';
		this.knownType = true;
		this.apparentType = this.types.join('/');
		if (this.m.dragoncheer) this.syncDragonCheerCrit();
		return true;
	}
	/** Removes any types added previously and adds another one. */
	addType(newType: string) {
		if (this.terastallized) return false;
		this.addedType = newType;
		if (this.m.dragoncheer) this.syncDragonCheerCrit();
		return true;
	}
	getTypes(excludeAdded?: boolean, preterastallized?: boolean): string[] {
		if (!preterastallized && this.terastallized) {
			if (!excludeAdded && this.teraShellAddedType) return [this.terastallized, this.teraShellAddedType];
			return [this.terastallized];
		}
		const types = this.battle.runEvent('Type', this, null, null, this.types);
		if (!types.length) types.push('Banal');
		if (!excludeAdded && this.addedType) return types.concat(this.addedType);
		return types;
	}
	// Dragon Cheer's persistent stack count
	syncDragonCheerCrit() {
		const stacks = this.m.dragoncheer || 0;
		const target = stacks * (this.hasType('Dragon') ? 5 : 2);
		const delta = target - (this.boosts.crit || 0);
		if (delta) this.battle.boost({ crit: delta }, this, this);
	}
	restoreStockpile() {
		const layers = this.m.stockpile;
		if (!layers || this.volatiles['stockpile']) return;
		this.volatiles['stockpile'] = this.battle.initEffectState({ id: 'stockpile' as ID, name: 'Stockpile', target: this });
		this.volatiles['stockpile'].layers = layers;
		this.battle.add('-start', this, 'stockpile' + layers, '[silent]');
	}
	// Like Field.effectiveWeather(), but ignores sun, rain, hail and snow if the Utility Umbrella is active for the Pokemon.
	effectiveWeather(message?: string | boolean) {
		const weather = this.battle.field.effectiveWeather();
		switch (weather) {
		case 'sunnyday':
		case 'raindance':
		case 'desolateland':
		case 'primordialsea':
		case 'hail':
		case 'snowscape':
			if (this.hasItem('utilityumbrella')) return '';
		}
		// TODO: check interactions of Mega Sol with Utility Umbrella and Desolate Land
		if (this.hasAbility('megasol') && weather !== 'sunnyday') {
			if (message) this.battle.add('-activate', this, 'ability: Mega Sol');
			return 'sunnyday' as ID;
		}
		if (this.hasAbility('hellfire') && weather !== 'sunnyday') {
			if (message) this.battle.add('-activate', this, 'ability: Hellfire');
			return 'sunnyday' as ID;
		}
		if (this.hasAbility('megablizzard') && weather !== 'snowscape') {
			if (message) this.battle.add('-activate', this, 'ability: Mega Blizzard');
			return 'snowscape' as ID;
		}
		if (this.hasAbility('megaluna') && weather !== 'eclipse') {
			if (message) this.battle.add('-activate', this, 'ability: Mega Luna');
			return 'eclipse' as ID;
		}
		return weather;
	}
	getGroundingSourceName(): string {
		if ('gravity' in this.battle.field.pseudoWeather) return 'Gravity';
		if ('ingrain' in this.volatiles) return 'Ingrain';
		if ('smackdown' in this.volatiles) return 'Smack Down';
		if (!this.ignoringItem() && this.item === 'ironball') return 'Iron Ball';
		return '';
	}
	getGroundingImmuneAbilityName(): string {
		if (this.battle.suppressingAbility(this)) return '';
		const id = this.hasAbility('antigravitysystem') ? 'antigravitysystem' :
			this.hasAbility('cargoflier') && !('roost' in this.volatiles) ? 'cargoflier' :
			this.hasAbility('icestilts') ? 'icestilts' :
			this.hasAbility('lunamancy') ? 'lunamancy' : '';
		return id ? this.battle.dex.abilities.get(id).name : '';
	}
	getAirborneSourceName(): string {
		if (!this.battle.suppressingAbility(this)) {
			const ability = this.hasAbility('levitate') ? 'levitate' :
				this.hasAbility('eelevate') ? 'eelevate' :
				this.hasAbility('aerodynamic') ? 'aerodynamic' :
				this.hasAbility('stormswrath') ? 'stormswrath' :
				(this.hasAbility('surgesurfer') && this.battle.field.isTerrain(
					['electricterrain', 'grassyterrain', 'mistyterrain', 'psychicterrain', 'toxicterrain']
				)) ? 'surgesurfer' : '';
			if (ability) return this.battle.dex.abilities.get(ability).name;
		}
		if ('magnetriseairborne' in this.volatiles) return 'Magnet Rise';
		if ('umbrellaairborne' in this.volatiles) return 'Utility Umbrella';
		if ('balloonphysics' in this.volatiles) return 'Balloon Physics';
		if ('discombobulated' in this.volatiles) return 'Discombobulate';
		if ('superconductorairborne' in this.volatiles) return this.battle.dex.abilities.get('superconductor').name;
		if (!this.ignoringItem() && this.item === 'airballoon') return this.battle.dex.items.get('airballoon').name;
		return '';
	}
	isNaturallyAirborne(): boolean {
		return this.hasType('Flying') || this.hasAbility(['levitate', 'eelevate', 'aerodynamic', 'stormswrath']) ||
			'magnetriseairborne' in this.volatiles || 'discombobulated' in this.volatiles || 'umbrellaairborne' in this.volatiles || 'balloonphysics' in this.volatiles ||
			(!this.ignoringItem() && this.item === 'airballoon');
	}
	getEffectivenessSourceLabel(defendingType: string, move: ActiveMove, rawTypeMod: number, afterMove: number): string {
		if (move.id === 'belch' && afterMove !== rawTypeMod) return 'ITEM:' + ((move as any).belchItemName || 'Roseli Berry');
		if (afterMove !== rawTypeMod) return `MOVE_QUIRK:${move.name}`;
		if (this.battle.field.isWeather(['sunnyday', 'desolateland']) && move.flags?.slicing &&
			(defendingType === 'Steel' || defendingType === 'Ice')) return 'FIELD:Sunny Day';
		if (this.battle.field.isWeather('deltastream') && defendingType === 'Flying' && afterMove > 0) return 'FIELD:Delta Stream';
		if (this.battle.field.getPseudoWeather('inverseroom')) return 'FIELD:Inverse Room';
		if (this.side.getSideCondition('fairylock') && afterMove < 0 &&
			['Dark', 'Dragon', 'Ghost'].includes(defendingType)) return 'FIELD:Fairy Lock';
		if ('tarshot' in this.volatiles && move.type === 'Fire' && defendingType === this.getTypes()[0]) return 'FIELD:Tar Shot';
		return 'ABILITY_OR_ITEM';
	}
	runEffectivenessEvent(type: string, move: ActiveMove, relayVar: number, attackingType = '') {
		this.battle.effectivenessTrace = [];
		this.battle.effectivenessAttackType = attackingType;
		const result = this.battle.runEvent('Effectiveness', this, type, move, relayVar) as number;
		return { result, trace: this.battle.effectivenessTrace };
	}
	getEffectivenessQuirkLabel(effect: Effect, label: string, delta: number): string {
		const tag = effect.effectType === 'Ability' ? 'ABILITY_QUIRK' : effect.effectType === 'Item' ? 'ITEM_QUIRK' : 'EFFECT_QUIRK';
		return `${tag}:${effect.name}:${label}:${delta > 0 ? 'weak' : 'resist'}`;
	}
	getFieldEffectivenessLabel(defendingType: string): string {
		if (this.side.getSideCondition('fairylock') && !this.volatiles['fairylockfree'] && ['Dark', 'Dragon', 'Ghost'].includes(defendingType)) return 'FIELD:Fairy Lock';
		return '';
	}
	getAdeptFighterFlagLabel(flag: string): string {
		if (this.battle.activePokemon?.hasAbility('adeptfighter') && ['aura', 'kick', 'punch', 'sweep'].includes(flag) && this.hasType(['Ice', 'Rock', 'Steel'])) return `Adept Fighter:${flag}:weak`;
		return '';
	}
	//region Effectiveness
	runEffectiveness(move: ActiveMove, chain?: EffectivenessChainEntry[], assumeGrounded?: boolean) {
		let totalTypeMod = 0;
		// "Ignores Tera" (Teraform Blade's Slicing moves, or the existing Magic flag) means this whole
		// computation should see the target as if it weren't Terastallized at all - both the Stellar
		// auto-effective rule below and the normal type/immunity lookups further down.
		const ignoresTera = !!(move as any).ignoresTera || !!move.flags?.magic;
		if (this.terastallized && ignoresTera && chain) {
			const tagSource = (move as any).ignoresTeraSource || 'Magic Move';
			if (move.type === 'Stellar') {
				// This hit would have gotten the automatic "Stellar move vs. Terastallized target"
				// bonus (mod 1, i.e. x2) below, but ignoresTera suppresses it - render that as a
				// struck-through would-be next to the (neutral, mod 0) actual contribution of this
				// row specifically, the same way an ability quirk's rawMod/mod pair renders elsewhere.
				chain.push({
					kind: 'type', label: move.type, defendingType: this.terastallized, mod: 0, rawMod: 1,
					effectLabel: `TERA_IGNORED:${tagSource}`,
				});
			} else {
				chain.push({
					kind: 'special', label: 'Tera Ignored', defendingType: '', mod: 0,
					effectLabel: `TERA_IGNORED:${tagSource}`,
				});
			}
		}
		// Tera Shell having granted a real defensive type (see getTypes()) means this Pokemon is no
		// longer purely its Tera type - the automatic "Stellar move vs. Terastallized target" bonus
		// is specifically about facing a pure single type, so it stops applying once that's no longer
		// true, letting the added type's real resistance/immunity actually matter against Stellar hits.
		if (this.terastallized && move.type === 'Stellar' && !ignoresTera && !this.teraShellAddedType) {
			totalTypeMod = 1;
			if (chain) chain.push({ kind: 'special', label: 'Stellar Tera', defendingType: '', mod: 1 });
		} else {
			if (this.terastallized && move.type === 'Stellar' && !ignoresTera && this.teraShellAddedType && chain) {
				chain.push({
					kind: 'type', label: move.type, defendingType: this.terastallized, mod: 0, rawMod: 1,
					effectLabel: 'TERA_IGNORED:Tera Shell',
				});
			}
			const moveTypes = [move.type];
			if (move.type2 && move.type2 !== move.type) moveTypes.push(move.type2);
			const immunityCheckTypes = this.immunityTypes(ignoresTera);
			const fullyImmuneType = moveTypes.find(t => {
				if (t === 'Ground') return assumeGrounded ? false : this.isGrounded() !== true;
				return !this.battle.dex.getImmunity(t, immunityCheckTypes);
			});
			if (fullyImmuneType) {
				const blockingDefType = immunityCheckTypes.find(dt => this.battle.dex.types.get(dt)?.damageTaken[fullyImmuneType] === 3) || '';
				const rawTypeMod = -99;
				const afterMove = this.battle.singleEvent('Effectiveness', move, null, this, fullyImmuneType, move, rawTypeMod);
				const afterAbility = this.battle.runEvent('Effectiveness', this, fullyImmuneType, move, afterMove);
				const hasPowderImmunity = this.hasAbility(['filter', 'overcoat']) || this.hasItem('safetygoggles');
				const moveIsMagic = !!move.flags?.magic;
				const hasMagicDust = !!this.side.getSideCondition('magicdust');
				// A move's own onEffectiveness hook (e.g. Bitter Extract) can change this independent of Magic.
				const moveChangedIt = afterMove !== rawTypeMod;
				if (!moveChangedIt && (hasPowderImmunity || (afterAbility <= -99 && !moveIsMagic && !hasMagicDust))) {
					if (chain) {
						let effectLabel: string | undefined;
						if (fullyImmuneType === 'Ground') {
							const groundingSource = this.getGroundingSourceName();
							const protectingAbility = groundingSource ? this.getGroundingImmuneAbilityName() : '';
							if (protectingAbility) effectLabel = `GROUND_PROTECTED:${protectingAbility}:${groundingSource}`;
							else if (!blockingDefType) {
								const airborneSource = this.getAirborneSourceName();
								if (airborneSource) effectLabel = `LEVITATE_STYLE:${airborneSource}`;
							}
						}
						chain.push({ kind: 'type', label: fullyImmuneType, defendingType: blockingDefType, mod: 0, immune: true, effectLabel });
					}
					return -99;
				}
				let finalMod: number;
				let effectLabel: string | undefined;
				let rawMod: number | undefined;
				if (moveChangedIt) {
					finalMod = afterAbility;
					effectLabel = this.getEffectivenessSourceLabel(fullyImmuneType, move, rawTypeMod, afterMove);
					rawMod = rawTypeMod;
				} else {
					const bothBypass = moveIsMagic && hasMagicDust;
					// Bypassed immunity reads as a real resist (-1), not the untouched -99 sentinel.
					finalMod = bothBypass ? 0 : (afterAbility <= -99 ? -1 : afterAbility);
					if (bothBypass) { effectLabel = 'Magic Move + Magic Dust'; }
					else if (moveIsMagic || hasMagicDust) { effectLabel = moveIsMagic ? 'Magic Move' : 'Magic Dust'; }
					else if (afterAbility !== rawTypeMod) {
						effectLabel = this.getFieldEffectivenessLabel(blockingDefType) || 'ABILITY_OR_ITEM';
						rawMod = rawTypeMod;
					}
				}
				totalTypeMod = finalMod;
				if (chain) { chain.push({ kind: 'type', label: fullyImmuneType, defendingType: blockingDefType, mod: finalMod, effectLabel, rawMod: effectLabel ? rawMod : undefined, }); }
			} else {
				if (chain && this.volatiles['revealed'] && (ignoresTera ? this.getTypes(false, true) : this.getTypes()).includes('Ghost')) {
					for (const t of moveTypes) {
						if (t !== 'Ground' && !this.battle.dex.getImmunity(t, 'Ghost')) { chain.push({ kind: 'type', label: t, defendingType: 'Ghost', mod: 0, rawMod: -99, effectLabel: 'REVEALED:Revealed:immunity' }); }
					}
				}
				if (chain && moveTypes.includes('Ground') && this.isGrounded() === true && this.isNaturallyAirborne()) {
					const groundingSource = this.getGroundingSourceName();
					if (groundingSource) { chain.push({ kind: 'special', label: 'Ground', defendingType: '', mod: 0, effectLabel: `GROUND_FORCED:${groundingSource}` }); }
				}
				const defendingTypes = ignoresTera ? this.getTypes(false, true) : this.getTypes();
				for (const attackingType of moveTypes) {
					for (const defendingType of defendingTypes) {
						let rawTypeMod = this.battle.dex.getEffectiveness(attackingType, defendingType);
						const afterMove = this.battle.singleEvent('Effectiveness', move, null, this, defendingType, move, rawTypeMod);
						const { result: afterAbility, trace } = this.runEffectivenessEvent(defendingType, move, afterMove, attackingType);
						totalTypeMod += afterAbility;
						if (chain) {
							if (afterMove !== rawTypeMod) {
								if (afterAbility !== 0 || rawTypeMod !== 0) {
									const effectLabel = this.getEffectivenessSourceLabel(defendingType, move, rawTypeMod, afterMove);
									chain.push({ kind: 'type', label: attackingType, defendingType, mod: afterAbility, effectLabel, rawMod: effectLabel ? rawTypeMod : undefined, });
								}
							} else if (afterAbility !== afterMove) {
								if (afterMove !== 0 || rawTypeMod !== 0) { chain.push({ kind: 'type', label: attackingType, defendingType, mod: afterMove }); }
								const fieldLabel = this.getFieldEffectivenessLabel(defendingType);
								if (!trace.length) { chain.push({ kind: 'type', label: attackingType, defendingType: fieldLabel ? defendingType : '', mod: afterAbility - afterMove, effectLabel: fieldLabel || undefined }); }
								for (const source of trace) {
									const isField = !!fieldLabel && source.effect.effectType !== 'Ability' && source.effect.effectType !== 'Item';
									chain.push({
										kind: 'type', label: attackingType, defendingType: isField ? defendingType : source.effect.name, mod: source.delta,
										effectLabel: isField ? fieldLabel : this.getEffectivenessQuirkLabel(source.effect, attackingType, source.delta),
									});
								}
							} else if (afterAbility !== 0 || rawTypeMod !== 0) { chain.push({ kind: 'type', label: attackingType, defendingType, mod: afterAbility }); }
						}
					}
				}
				if (chain && (move as any).abilityImmunityBypasses) {
					for (const bypass of (move as any).abilityImmunityBypasses as { type: string, abilityName: string }[]) {
						if (!moveTypes.includes(bypass.type)) continue;
						chain.push({ kind: 'type', label: bypass.type, defendingType: bypass.abilityName, mod: 0, effectLabel: `MOVE_QUIRK:${move.name}`, rawMod: -99, });
					}
				}
				if (chain && (move as any).effectivenessNotes) {
					for (const note of (move as any).effectivenessNotes as { type: string, sourceName: string, mod: number }[]) {
						if (!moveTypes.includes(note.type)) continue;
						chain.push({ kind: 'type', label: note.type, defendingType: note.sourceName, mod: note.mod, effectLabel: `EFFECT_QUIRK:${note.sourceName}:${note.type}:${note.mod > 0 ? 'weak' : 'resist'}`, });
					}
				}
			}
		}
		for (const defendingType of this.getTypes(false, true)) {
			const typeData = this.battle.dex.types.get(defendingType);
			if (!typeData || !typeData.damageTaken) continue;
			for (const flag in move.flags) {
				if (!(move.flags as any)[flag]) continue;
				let flagMod = typeData.damageTaken[flag];
				let effectLabel: string | undefined;
				let flagRawMod: number | undefined;
				if (flag === 'contact' && defendingType === 'Ghost' && flagMod === 2 && this.volatiles['revealed']) {
					this.battle.debug('Revealed flips Ghost contact resist to weak');
					flagMod = 1;
					flagRawMod = -0.585;
					effectLabel = 'REVEALED:Revealed:contact';
				}
				if (flagMod === 2 && this.battle.activePokemon?.hasAbility('adeptfighter')) {
					const quirkInfo = this.getAdeptFighterFlagLabel(flag);
					if (quirkInfo) {
						flagRawMod = -0.585;
						flagMod = 1;
						effectLabel = `ABILITY_QUIRK:${quirkInfo}`;
					}
				}
				if (flagMod === 1) {
					this.battle.debug(`${defendingType} is weak to ${flag} flag (1.5x)`);
					totalTypeMod += 0.585;
					if (chain) chain.push({ kind: 'flag', label: flag, defendingType, mod: 0.585, effectLabel, rawMod: flagRawMod });
				}
				if (flagMod === 2) {
					this.battle.debug(`${defendingType} resists ${flag} flag (0.67x)`);
					totalTypeMod -= 0.585;
					if (chain) chain.push({ kind: 'flag', label: flag, defendingType, mod: -0.585, effectLabel });
				}
				const flagMoveIsMagic = !!move.flags?.magic;
				const flagHasMagicDust = !!this.side.getSideCondition('magicdust');
				if (flagMod === 3 && (flagMoveIsMagic || flagHasMagicDust)) {
					const bothFlagBypass = flagMoveIsMagic && flagHasMagicDust;
					const flagBypassMod = bothFlagBypass ? 0 : -0.585;
					this.battle.debug(`Magic bypasses ${defendingType}'s flag immunity to ${flag} (${bothFlagBypass ? 'neutral' : '0.67x'})`);
					totalTypeMod += flagBypassMod;
					if (chain) { chain.push({ kind: 'flag', label: flag, defendingType, mod: flagBypassMod, effectLabel: bothFlagBypass ? 'Magic Move + Magic Dust' : (flagMoveIsMagic ? 'Magic Move' : 'Magic Dust'), }); }
				}
			}
		}
		for (const flag in move.flags) {
			if (!(move.flags as any)[flag]) continue;
			const { result: afterFlagAbility, trace } = this.runEffectivenessEvent(flag, move, 0);
			if (afterFlagAbility) {
				totalTypeMod += afterFlagAbility;
				if (chain) {
					for (const source of trace) {
						chain.push({ kind: 'flag', label: flag, defendingType: source.effect.name, mod: source.delta, effectLabel: this.getEffectivenessQuirkLabel(source.effect, flag, source.delta), });
					}
				}
			}
		}
		return totalTypeMod;
	}
	//region Immunity
	/** Types whose natural immunities apply; a Revealed Ghost has lost its own. */
	immunityTypes(preTera = false): string[] {
		const types = this.getTypes(false, preTera);
		return this.volatiles['revealed'] ? types.filter(t => t !== 'Ghost') : types;
	}
	/** false = immune, true = not immune */
	runImmunity(source: ActiveMove | string, message?: string | boolean) {
		if (!source) return true;
		const move = typeof source !== 'string' ? source : undefined;
		const type: string = typeof source !== 'string' ? source.type : source;
		if (move && move.ignoreImmunity && type !== 'Ground' && move.type2 !== 'Ground' && (move.ignoreImmunity === true || move.ignoreImmunity[type])) return true;
		if (!type || type === '???') return true;
		if (!this.battle.dex.types.isName(type)) throw new Error("Use runStatusImmunity for " + type);
		if (move) { // flag based immunity
			for (const defendingType of this.immunityTypes(true)) {
				const typeData = this.battle.dex.types.get(defendingType);
				if (!typeData?.damageTaken) continue;
				for (const flag in move.flags) {
					if (!(move.flags as any)[flag]) continue;
					if (typeData.damageTaken[flag] === 3) {
						if ((move.flags?.magic || this.side.getSideCondition('magicdust')) && !(move.flags?.magic && (this.hasAbility('magicguard') || this.item === 'mysticwater'))) { continue; }
						if (!message) return false;
						const moveFlags = Object.keys(move.flags || {}).filter(f => (move.flags as any)[f]);
						const targetTypes = this.getTypes(false, true);
						const header = [move.name, move.type, move.type2 || '', moveDisplayCategory(move), moveFlags.join(','), this.name, this.species.name, targetTypes[0] || '', targetTypes[1] || '', -99, this.terastallized ? '1' : '0',].join('~');
						const entry = ['flag', flag, defendingType, 0, '', '1'].join('~');
						this.battle.add('-resisted', this, "It doesn't affect [POKEMON]...", '[chain] ' + header + '##' + entry);
						return false;
					}
				}
			}
		}
		//type immunity
		const types = move?.type2 && move.type2 !== type ? [type, move.type2] : [type];
		let notImmune: boolean | null = true;
		let blockedType = type;
		for (const t of types) {
			const negateImmunity = !this.battle.runEvent('NegateImmunity', this, t);
			const result = t === 'Ground'? this.isGrounded(negateImmunity): negateImmunity || this.battle.dex.getImmunity(t, this.immunityTypes());
			if (!result) {
				notImmune = result;
				blockedType = t;
				break;
			}
		}
		if (notImmune) return true;
		//magic moves ignore type immunities
		if ((move?.flags?.magic || this.side.getSideCondition('magicdust')) && notImmune === false) { if (!(move?.flags?.magic && (this.hasAbility('magicguard') || this.item === 'mysticwater'))) return true; }
		if (notImmune === false && this.side.getSideCondition('fairylock') && !this.volatiles['fairylockfree'] && this.hasType(['Dark', 'Dragon', 'Ghost'])) return true;
		if (!message) return false;
		if (notImmune === null) {
			const groundAbility = ['levitate', 'eelevate', 'aerodynamic', 'stormswrath'].find(a => this.hasAbility(a));
			if (groundAbility && move) {
				const abilityName = this.battle.dex.abilities.get(groundAbility).name;
				const wouldBeMod = this.runEffectiveness(move, undefined, true);
				const moveFlags = Object.keys(move.flags || {}).filter(f => (move.flags as any)[f]);
				const targetTypes = this.getTypes();
				const header = [move.name, move.type, move.type2 || '', moveDisplayCategory(move), moveFlags.join(','), this.name, this.species.name, targetTypes[0] || '', targetTypes[1] || '', -99, this.terastallized ? '1' : '0'].join('~');
				const entry = ['type', 'Ground', '', 0, `LEVITATE_STYLE:${abilityName}:${wouldBeMod}`, '1'].join('~');
				this.battle.add('-resisted', this, "It doesn't affect [POKEMON]...", '[chain] ' + header + '##' + entry);
			} 
			else { this.battle.add('-immune', this, '[from] ability: Levitate'); }
			return false;
		}
		if (!move) { this.battle.add('-immune', this); return false; }
		if (blockedType === 'Ground' && !this.hasType('Flying')) {
			const airborneLabel = this.volatiles['windswept'] ? 'Windswept' : this.getAirborneSourceName();
			if (airborneLabel) {
				const wouldBeMod = this.runEffectiveness(move, undefined, true);
				const moveFlags = Object.keys(move.flags || {}).filter(f => (move.flags as any)[f]);
				const targetTypes = this.getTypes();
				const header = [move.name, move.type, move.type2 || '', moveDisplayCategory(move), moveFlags.join(','), this.name, this.species.name, targetTypes[0] || '', targetTypes[1] || '', -99, this.terastallized ? '1' : '0'].join('~');
				const entry = ['type', 'Ground', '', 0, `LEVITATE_STYLE:${airborneLabel}:${wouldBeMod}`, '1'].join('~');
				this.battle.add('-resisted', this, "It doesn't affect [POKEMON]...", '[chain] ' + header + '##' + entry);
				return false;
			}
		}
		const moveFlags = Object.keys(move.flags || {}).filter(f => (move.flags as any)[f]);
		const targetTypes = this.getTypes();
		const header = [move.name, move.type, move.type2 || '', moveDisplayCategory(move), moveFlags.join(','), this.name, this.species.name, targetTypes[0] || '', targetTypes[1] || '', -99, this.terastallized ? '1' : '0',].join('~');
		const blockingDefType = blockedType === 'Ground' ? (this.hasType('Flying') ? 'Flying' : '') : this.getTypes().find(dt => this.battle.dex.types.get(dt)?.damageTaken[blockedType] === 3) || '';
		const entry = ['type', blockedType, blockingDefType, 0, '', '1'].join('~');
		this.battle.add('-resisted', this, "It doesn't affect [POKEMON]...", '[chain] ' + header + '##' + entry);
		return false;
	}
	runStatusImmunity(type: string, message?: string) {
		if (this.fainted) return false;
		if (!type) return true;
		if (type === 'aura') return true;
		const negateImmunity = !this.battle.runEvent('NegateImmunity', this, type);
		if (!negateImmunity && !this.battle.dex.getImmunity(type, this.immunityTypes())) {
			this.battle.debug('natural status immunity');
			if (message) { this.battle.add('-immune', this); }
			return false;
		}
		const immunity = this.battle.runEvent('Immunity', this, null, null, type);
		if (!immunity) {
			this.battle.debug('artificial status immunity');
			if (message && immunity !== null) { this.battle.add('-immune', this); }
			return false;
		}
		return true;
	}
	isGrounded(negateImmunity = false): boolean | null {
		if (!this.battle.suppressingAbility(this)) {
			// these abilities are immune to grounding effects
			const groundingImmunity = this.hasAbility('antigravitysystem') ? 'antigravitysystem' : this.hasAbility('cargoflier') && !('roost' in this.volatiles) ? 'cargoflier' : this.hasAbility('icestilts') ? 'icestilts' : this.hasAbility('lunamancy') ? 'lunamancy' : '';
			if (groundingImmunity) {
				this.battle.add('-activate', this, `ability: ${this.battle.dex.abilities.get(groundingImmunity).name}`);
				return false;
			}
			// Lunamancy forces opposing Pokemon to the ground under sun/eclipse
			if (this.foes().some(pokemon => pokemon.hp && pokemon.hasAbility('lunamancy') && !this.battle.suppressingAbility(pokemon)) && this.battle.field.isWeather(['sunnyday', 'desolateland', 'eclipse'])) { return true; }
			// Lunamancy protects an ally that is naturally airborne
			if (this.side.pokemon.some(pokemon => pokemon !== this && pokemon.hp && pokemon.hasAbility('lunamancy') && !this.battle.suppressingAbility(pokemon))) { 
				if (
					this.hasType('Flying') || this.hasAbility('levitate') || this.hasAbility('eelevate') || this.hasAbility('aerodynamic') || this.hasAbility('stormswrath') || this.hasAbility('surgesurfer') ||
					'discombobulated' in this.volatiles || 'magnetriseairborne' in this.volatiles || 'superconductorairborne' in this.volatiles ||
					'umbrellaairborne' in this.volatiles || 'balloonphysics' in this.volatiles ||
					(!this.ignoringItem() && this.item === 'airballoon')
				) { return false; }
			}
		}
		let result: boolean | null = true;
		if (!negateImmunity && this.hasType('Flying') && this.battle.field.isWeather(['turbulentwinds', 'deltastream'])) { result = false; }
		else if ('gravity' in this.battle.field.pseudoWeather) { result = true; }
		else if ('ingrain' in this.volatiles) { result = true; }
		else if ('smackdown' in this.volatiles) { result = true; }
		else {
			const item = (this.ignoringItem() ? '' : this.item);
			if (item === 'ironball') { result = true; }
			else if (!negateImmunity && this.hasType('Flying') && !(this.hasType('Banal') && 'roost' in this.volatiles)) { result = false; }
			else if (this.hasAbility('aerodynamic') && !this.battle.suppressingAbility(this)) { result = null; }
			else if (this.hasAbility('eelevate') && !this.battle.suppressingAbility(this)) { result = null; }
			else if (this.hasAbility('levitate') && !this.battle.suppressingAbility(this)) { result = null; }
			else if (this.hasAbility('stormswrath') && !this.battle.suppressingAbility(this)) { result = null; }
			else if (this.hasAbility('surgesurfer') && !this.battle.suppressingAbility(this) && this.battle.field.isTerrain(['electricterrain', 'grassyterrain', 'mistyterrain', 'psychicterrain', 'toxicterrain'])) { result = false; }
			else if (this.hasType('Bug') && this.battle.field.isWeather(['turbulentwinds', 'deltastream'])) { result = false; }
			else if (this.hasAbility('galeforce') && !this.battle.suppressingAbility(this) && this.battle.field.isWeather(['turbulentwinds', 'deltastream'])) { result = false; }
			else if ('discombobulated' in this.volatiles) { result = false; }
			else if ('magnetriseairborne' in this.volatiles) { result = false; }
			else if ('umbrellaairborne' in this.volatiles || 'balloonphysics' in this.volatiles) { result = false; }
			else if ('superconductorairborne' in this.volatiles && this.battle.field.isWeather(['hail', 'snowscape'])) { result = false; }
			else if (item === 'airballoon') { result = false; }
		}
		return result;
	}
	/**
	 * Like isGrounded(), but Surge Surfer's own terrain-conditional airborne-ness is a deliberate
	 * exception here - unlike every other source of airborne-ness, it shouldn't exempt the user
	 * from the very terrain that granted it, so terrain effects should use this instead.
	 */
	isGroundedForTerrain(): boolean | null {
		const grounded = this.isGrounded();
		if (grounded !== false) return grounded;
		if (
			!this.battle.suppressingAbility(this) && this.hasAbility('surgesurfer') && !this.hasType('Flying') &&
			!this.hasAbility(['aerodynamic', 'eelevate', 'levitate', 'stormswrath']) &&
			this.battle.field.isTerrain(['electricterrain', 'grassyterrain', 'mistyterrain', 'psychicterrain', 'toxicterrain'])
		) { return true; }
		return grounded;
	}
	isChargeProtected() { return !!this.volatiles['focusenergy'] || this.hasAbility('indomitablespirit'); }
	isSemiInvulnerable() { return (this.volatiles['fly'] || this.volatiles['bounce'] || this.volatiles['dive'] || this.volatiles['dig'] || this.volatiles['phantomforce'] || this.volatiles['shadowforce'] || this.isSkyDropped()); }
	isSkyDropped() {
		if (this.volatiles['skydrop']) return true;
		for (const foeActive of this.side.foe.active) { if (foeActive.volatiles['skydrop'] && foeActive.volatiles['skydrop'].source === this) { return true; } }
		return false;
	}
	// Abduct/Fly/Leap/Sky Drop immunity effect, for pokemon that can fly or jump extremely high
	isSkyHigh(): boolean {
		if (this.isSkyDropped()) return true;
		for (const id in this.volatiles) {
			const move = this.battle.dex.moves.get(id);
			if (move.exists && move.flags?.airborne) return true;
		}
		return false;
	}
	hasSkyHighBypassAbility(source: Pokemon | null): boolean { return this.isSkyHigh() && !!(source?.hasAbility('thunderhead') || source?.hasAbility('highdrop')); }
	// Burrow/Dig immunity effect, for pokemon that can dig quickly 
	isBurrowed(): boolean {
		for (const id in this.volatiles) {
			const move = this.battle.dex.moves.get(id);
			if (move.exists && move.flags?.burrow) return true;
		}
		return false;
	}
	// Disperse immunity effect, for gaseous pokemon
	isDispersed(): boolean {
		for (const id in this.volatiles) {
			const move = this.battle.dex.moves.get(id);
			if (move.exists && move.flags?.disperse) return true;
		}
		return false;
	}
	// Specifically: is protected against a single-target damaging move 
	isProtected() { return !!this.volatiles['maxguard'] || PROTECT_EFFECTS.some(id => this.volatiles[id]); }
	tryGrassLightHeal(move: ActiveMove) {
		if (!move.flags['light'] || !this.hasType('Grass') || !this.hp) return;
		this.battle.heal(this.baseMaxhp / 16, this, this, this.battle.dex.conditions.get('grasstype'));
	}
	tryLightCharge(source: Pokemon, move: ActiveMove) {
		if (!move.flags['light']) return;
		if (this.fainted) return;
		if (!['Necrozma', 'Necrozma-Dawn-Wings', 'Necrozma-Dusk-Mane'].includes(this.species.name)) return;
		this.lightCharge++;
		this.battle.add('-lightcharge', this, `${this.lightCharge}/3`);
		if (this.lightCharge < 3) return;
		const ultraForme = this.battle.actions.canUltraBurst(this);
		if (!ultraForme) return; // not holding Ultranecrozium Z, or wrong forme
		this.lightCharge = 0;
		this.battle.actions.runUltraBurst(this);
	}
	destroy() {
		// deallocate ourself
		// get rid of some possibly-circular references
		(this as any).battle = null!;
		(this as any).side = null!;
	}
}