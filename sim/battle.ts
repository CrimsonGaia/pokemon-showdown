/**
 * Simulator Battle
 * Pokemon Showdown - http://pokemonshowdown.com/
 * This file is where the battle simulation itself happens.
 * The most important part of the simulation is the event system:
 * see the `runEvent` function definition for details.
 * General battle mechanics are in `battle-actions`; move-specific,
 * item-specific, etc mechanics are in the corresponding file in
 * `data`.
 * @license MIT
 */
import { Dex, toID } from './dex';
import { moveDisplayCategory } from './dex-moves';
import { Teams } from './teams';
import { Field } from './field';
import { Pokemon, type EffectState, RESTORATIVE_BERRIES } from './pokemon';
import { PRNG, type PRNGSeed } from './prng';
import { type MoveRequest, type ChoiceRequest, Side } from './side';
import { State } from './state';
import { BattleQueue, type Action } from './battle-queue';
import { BattleActions } from './battle-actions';
import { Utils } from '../lib/utils';
type BoostID = import('./dex').Dex.BoostID;
type SparseBoostsTable = import('./dex').Dex.SparseBoostsTable;
declare const __version: any;
export type ChannelID = 0 | 1 | 2 | 3 | 4;
export type ChannelMessages<T extends ChannelID | -1> = Record<T, string[]>;
const splitRegex = /^\|split\|p([1234])\n(.*)\n(.*)|.+/gm;
export function extractChannelMessages<T extends ChannelID | -1>(message: string, channelIds: T[]): ChannelMessages<T> {
	const channelIdSet = new Set(channelIds);
	const channelMessages: ChannelMessages<ChannelID | -1> = { [-1]: [], 0: [], 1: [], 2: [], 3: [], 4: [], };
	for (const [lineMatch, playerMatch, secretMessage, sharedMessage] of message.matchAll(splitRegex)) {
		const player = playerMatch ? parseInt(playerMatch) : 0;
		for (const channelId of channelIdSet) {
			let line = lineMatch;
			if (player) {
				line = channelId === -1 || player === channelId ? secretMessage : sharedMessage;
				if (!line) continue;
			}
			channelMessages[channelId].push(line);
		}
	}
	return channelMessages;
}
interface BattleOptions {
	format?: Format;
	formatid: ID;
	/** Output callback */
	send?: (type: string, data: string | string[]) => void;
	prng?: PRNG; // PRNG override (you usually don't need this, just pass a seed)
	seed?: PRNGSeed; // PRNG seed
	rated?: boolean | string; // Rated string
	p1?: PlayerOptions; // Player 1 data
	p2?: PlayerOptions; // Player 2 data
	p3?: PlayerOptions; // Player 3 data
	p4?: PlayerOptions; // Player 4 data
	debug?: boolean; // show debug mode option
	forceRandomChance?: boolean; // force Battle#randomChance to always return true or false (used in some tests)
	deserialized?: boolean;
	strictChoices?: boolean; // whether invalid choices should throw
	/** Which game of a Best-of set this is (1 for a battle that's never used startNextGame). */
	gameNumber?: number;
	/** Games won so far in this set, going into this game (0 for game 1). */
	p1wins?: number;
	p2wins?: number;
}
interface EventListenerWithoutPriority {
	effect: Effect;
	target?: Pokemon;
	index?: number;
	callback?: Function;
	state: EffectState | null;
	end: Function | null;
	endCallArgs?: any[];
	effectHolder: Pokemon | Side | Field | Battle;
}
interface EventListener extends EventListenerWithoutPriority {
	order: number | false;
	priority: number;
	subOrder: number;
	effectOrder?: number;
	speed?: number;
}
type Part = string | number | boolean | Pokemon | Side | Effect | Move | null | undefined;
// The current request state of the Battle:
//   - 'teampreview': beginning of BW/XY/SM battle (Team Preview)
//   - 'move': beginning of each turn
//   - 'switch': end of turn if fainted (or mid turn with switching effects)
//   - '': no request. Used between turns, or when the battle is over.
// An individual Side's request state is encapsulated in its `activeRequest` field.
export type RequestState = 'teampreview' | 'move' | 'switch' | '';
export class Battle {
	readonly id: ID;
	readonly debugMode: boolean;
	readonly forceRandomChance: boolean | null;
	readonly deserialized: boolean;
	readonly strictChoices: boolean;
	readonly format: Format;
	readonly formatData: EffectState;
	readonly gameType: GameType;
	// The number of active pokemon per half-field. See header comment in side.ts for details.
	readonly activePerHalf: 1 | 2 | 3;
	readonly field: Field;
	readonly sides: [Side, Side] | [Side, Side, Side, Side];
	readonly prngSeed: PRNGSeed;
	dex: ModdedDex;
	gen: number;
	ruleTable: Dex.RuleTable;
	prng: PRNG;
	rated: boolean | string;
	reportExactHP: boolean;
	reportPercentages: boolean;
	supportCancel: boolean;
	actions: BattleActions;
	queue: BattleQueue;
	readonly faintQueue: { target: Pokemon, source: Pokemon | null, effect: Effect | null, }[];
	/** Residual heals that were a no-op because the target was already at max HP - retried once, after everything else in the Residual phase. */
	readonly residualHealRetries: { effect: Effect, state: EffectState, target: Pokemon }[];
	readonly log: string[];
	readonly inputLog: string[];
	readonly messageLog: string[];
	sentLogPos: number;
	sentEnd: boolean;
	sentRequests = true;
	requestState: RequestState;
	turn: number;
	midTurn: boolean;
	started: boolean;
	ended: boolean;
	/** Which game of a Best-of set this is (1 for a battle that's never used startNextGame). */
	gameNumber: number;
	/** Games won so far in this set, going into this game (0 for game 1). */
	p1wins: number;
	p2wins: number;
	winner?: string;
	/** The winning side's id - unambiguous even when both sides share a display name (Test Battle). */
	winnerSlot?: SideID | null;
	effect: Effect;
	effectState: EffectState;
	event: AnyObject;
	events: AnyObject | null;
	eventDepth: number;
	effectivenessTrace: { effect: Effect, delta: number }[] = [];
	effectivenessAttackType = '';
	/** While set, every ability on the other side of this Pokemon is ignored (Ability Shield's defensive calculations). */
	abilityShieldTarget: Pokemon | null = null;
	activeMove: ActiveMove | null;
	activePokemon: Pokemon | null;
	activeTarget: Pokemon | null;
	lastMove: ActiveMove | null;
	lastSuccessfulMoveThisTurn: ID | null;
	lastMoveLine: number;
	/** The last damage dealt by a move in the battle - only used by Gen 1 Counter. */
	lastDamage: number;
	effectOrder: number;
	quickClawRoll: boolean;
	speedOrder: number[];
	teamGenerator: ReturnType<typeof Teams.getGenerator> | null;
	readonly hints: Set<string>;
	readonly NOT_FAIL: '';
	readonly HIT_SUBSTITUTE: 0;
	readonly FAIL: false;
	readonly SILENT_FAIL: null;
	readonly send: (type: string, data: string | string[]) => void;
	trunc: (num: number, bits?: number) => number;
	clampIntRange: (num: any, min?: number, max?: number) => number;
	toID = toID;
	constructor(options: BattleOptions) {
		this.log = [];
		this.add('t:', Math.floor(Date.now() / 1000));
		const format = options.format || Dex.formats.get(options.formatid, true);
		this.format = format;
		this.dex = Dex.forFormat(format);
		this.gen = this.dex.gen;
		this.ruleTable = this.dex.formats.getRuleTable(format);
		this.trunc = this.dex.trunc;
		this.clampIntRange = Utils.clampIntRange;
		// Object.assign(this, this.dex.data.Scripts);
		for (const i in this.dex.data.Scripts) {
			const entry = this.dex.data.Scripts[i];
			if (typeof entry === 'function') (this as any)[i] = entry;
		}
		if (format.battle) Object.assign(this, format.battle);
		this.id = '';
		this.debugMode = format.debug || !!options.debug;
		// Require debug mode and explicitly passed true/false
		this.forceRandomChance = (this.debugMode && typeof options.forceRandomChance === 'boolean') ? options.forceRandomChance : null;
		this.deserialized = !!options.deserialized;
		this.strictChoices = !!options.strictChoices;
		this.formatData = this.initEffectState({ id: format.id });
		this.gameType = (format.gameType || 'singles');
		this.field = new Field(this);
		this.sides = Array(format.playerCount).fill(null) as any;
		this.activePerHalf = this.gameType === 'triples' ? 3 : (format.playerCount > 2 || this.gameType === 'doubles') ? 2 : 1;
		this.prng = options.prng || new PRNG(options.seed || undefined);
		this.prngSeed = this.prng.startingSeed;
		this.rated = options.rated || !!options.rated;
		this.reportExactHP = !!format.debug;
		this.reportPercentages = false;
		this.supportCancel = false;
		this.queue = new BattleQueue(this);
		this.actions = new BattleActions(this);
		this.faintQueue = [];
		this.residualHealRetries = [];
		this.inputLog = [];
		this.messageLog = [];
		this.sentLogPos = 0;
		this.sentEnd = false;
		this.requestState = '';
		this.turn = 0;
		this.midTurn = false;
		this.started = false;
		this.ended = false;
		this.gameNumber = options.gameNumber || 1;
		this.p1wins = options.p1wins || 0;
		this.p2wins = options.p2wins || 0;
		this.effect = { id: '' } as Effect;
		this.effectState = this.initEffectState({ id: '' });
		this.event = { id: '' };
		this.events = null;
		this.eventDepth = 0;
		this.activeMove = null;
		this.activePokemon = null;
		this.activeTarget = null;
		this.lastMove = null;
		this.lastMoveLine = -1;
		this.lastSuccessfulMoveThisTurn = null;
		this.lastDamage = 0;
		this.effectOrder = 0;
		this.quickClawRoll = false;
		this.speedOrder = [];
		for (let i = 0; i < this.activePerHalf * 2; i++) { this.speedOrder.push(i); }
		this.teamGenerator = null;
		this.hints = new Set();
		this.NOT_FAIL = '';
		this.HIT_SUBSTITUTE = 0;
		this.FAIL = false;
		this.SILENT_FAIL = null;
		this.send = options.send || (() => {});
		const inputOptions: { formatid: ID, seed: PRNGSeed, rated?: string | true } = { formatid: options.formatid, seed: this.prngSeed, };
		if (this.rated) inputOptions.rated = this.rated;
		if (typeof __version !== 'undefined') {
			if (__version.head) { this.inputLog.push(`>version ${__version.head}`); }
			if (__version.origin) { this.inputLog.push(`>version-origin ${__version.origin}`); }
		}
		this.inputLog.push(`>start ` + JSON.stringify(inputOptions));
		this.add('gametype', this.gameType);
		// timing is early enough to hook into ModifySpecies event
		for (const rule of this.ruleTable.keys()) {
			if ('+*-!'.includes(rule.charAt(0))) continue;
			const subFormat = this.dex.formats.get(rule);
			if (subFormat.exists) {
				const hasEventHandler = Object.keys(subFormat).some( val => val.startsWith('on') && !['onBegin', 'onTeamPreview', 'onBattleStart', 'onValidateRule', 'onValidateTeam', 'onChangeSet', 'onValidateSet',].includes(val) );
				if (hasEventHandler) this.field.addPseudoWeather(rule);
			}
		}
		const sides: SideID[] = ['p1', 'p2', 'p3', 'p4'];
		for (const side of sides) { if (options[side]) { this.setPlayer(side, options[side]); } }
	}
	toJSON(): AnyObject { return State.serializeBattle(this); }
	static fromJSON(serialized: string | AnyObject): Battle { return State.deserializeBattle(serialized); }
	get p1() { return this.sides[0]; }
	get p2() { return this.sides[1]; }
	get p3() { return this.sides[2]; }
	get p4() { return this.sides[3]; }
	toString() { return `Battle: ${this.format}`;}
	random(m?: number, n?: number) { return this.prng.random(m, n); }
	randomChance(numerator: number, denominator: number) {
		if (this.forceRandomChance !== null) return this.forceRandomChance;
		return this.prng.randomChance(numerator, denominator);
	}
	sample<T>(items: readonly T[]): T { return this.prng.sample(items); }
	/** Note that passing `undefined` resets to the starting seed, but `null` will roll a new seed */
	resetRNG(seed: PRNGSeed | null = this.prngSeed) {
		this.prng = new PRNG(seed);
		this.add('message', "The battle's RNG was reset.");
	}
	suppressingAbility(target?: Pokemon) { return this.activePokemon && this.activePokemon.isActive && this.activePokemon !== target && this.activeMove && this.activeMove.ignoreAbility && !target?.hasItem('Ability Shield'); }
	setActiveMove(move?: ActiveMove | null, pokemon?: Pokemon | null, target?: Pokemon | null) {
		this.activeMove = move || null;
		this.activePokemon = pokemon || null;
		this.activeTarget = target || pokemon || null;
	}
	clearActiveMove(failed?: boolean) {
		if (this.activeMove) {
			if (!failed) { this.lastMove = this.activeMove; }
			this.activeMove = null;
			this.activePokemon = null;
			this.activeTarget = null;
		}
	}
	updateSpeed() { for (const pokemon of this.getAllActive()) { pokemon.updateSpeed(); } }
	/**
	 * The default sort order for actions, but also event listeners.
	 * 1. Order, low to high (default last)
	 * 2. Priority, high to low (default 0)
	 * 3. Speed, high to low (default 0)
	 * 4. SubOrder, low to high (default 0)
	 * 5. EffectOrder, low to high (default 0)
	 * Doesn't reference `this` so doesn't need to be bound.
	 */
	comparePriority(this: void, a: AnyObject, b: AnyObject) { return -((b.order || 4294967296) - (a.order || 4294967296)) || ((b.priority || 0) - (a.priority || 0)) || ((b.speed || 0) - (a.speed || 0)) || -((b.subOrder || 0) - (a.subOrder || 0)) || -((b.effectOrder || 0) - (a.effectOrder || 0)) || 0; }
	static compareRedirectOrder(this: void, a: AnyObject, b: AnyObject) { return ((b.priority || 0) - (a.priority || 0)) || ((b.speed || 0) - (a.speed || 0)) || -(((b.effectOrder ?? b.state?.effectOrder ?? 0) - (a.effectOrder ?? a.state?.effectOrder ?? 0))) || 0; }
	static compareLeftToRightOrder(this: void, a: AnyObject, b: AnyObject) { return -((b.order || 4294967296) - (a.order || 4294967296)) || ((b.priority || 0) - (a.priority || 0)) || -((b.index || 0) - (a.index || 0)) || 0; }
	/** Sort a list, resolving speed ties the way the games do. */
	speedSort<T extends AnyObject>(list: T[], comparator: (a: T, b: T) => number = this.comparePriority) {
		if (list.length < 2) return;
		let sorted = 0;
		// This is a Selection Sort - not the fastest sort in general, but actually faster than QuickSort for small arrays like the ones `speedSort` is used for.
		// More importantly, it makes it easiest to resolve speed ties properly.
		while (sorted + 1 < list.length) {
			let nextIndexes = [sorted];
			// grab list of next indexes
			for (let i = sorted + 1; i < list.length; i++) {
				const delta = comparator(list[nextIndexes[0]], list[i]);
				if (delta < 0) continue;
				if (delta > 0) nextIndexes = [i];
				if (delta === 0) nextIndexes.push(i);
			}
			// put list of next indexes where they belong
			for (let i = 0; i < nextIndexes.length; i++) {
				const index = nextIndexes[i];
				if (index !== sorted + i) {[list[sorted + i], list[index]] = [list[index], list[sorted + i]];}
			}
			if (nextIndexes.length > 1) { this.prng.shuffle(list, sorted, sorted + nextIndexes.length); }
			sorted += nextIndexes.length;
		}
	}
	//region events
	// Runs an event with no source on each Pokémon on the field, in Speed order.
	eachEvent(eventid: string, effect?: Effect | null, relayVar?: boolean) {
		const actives = this.getAllActive();
		if (!effect && this.effect) effect = this.effect;
		this.speedSort(actives, (a, b) => b.speed - a.speed);
		for (const pokemon of actives) { this.runEvent(eventid, pokemon, null, effect, relayVar); }
		if (eventid === 'Weather') { this.eachEvent('Update'); }
	}
	/**
	 * Runs an event with no source on each effect on the field, in Speed order.
	 * Unlike `eachEvent`, this contains a lot of other handling and is only intended for the 'Residual' and 'SwitchIn' events.
	 */
	fieldEvent(eventid: string, targets?: Pokemon[]) {
		const callbackName = `on${eventid}`;
		let getKey: undefined | 'duration';
		if (eventid === 'Residual') { getKey = 'duration'; this.residualHealRetries.splice(0); }
		let handlers = this.findFieldEventHandlers(this.field, `onField${eventid}`, getKey);
		for (const side of this.sides) {
			if (side.n < 2 || !side.allySide) { handlers = handlers.concat(this.findSideEventHandlers(side, `onSide${eventid}`, getKey)); }
			for (const active of side.active) {
				if (!active) continue;
				if (eventid === 'SwitchIn') {
					if ((active as any).featherDanceSpent && !active.volatiles['defeathered']) { active.addVolatile('defeathered'); }
					handlers = handlers.concat(this.findPokemonEventHandlers(active, `onAny${eventid}`));
				}
				if (targets && !targets.includes(active)) continue;
				handlers = handlers.concat(this.findPokemonEventHandlers(active, callbackName, getKey));
				handlers = handlers.concat(this.findSideEventHandlers(side, callbackName, undefined, active));
				handlers = handlers.concat(this.findFieldEventHandlers(this.field, callbackName, undefined, active));
				handlers = handlers.concat(this.findBattleEventHandlers(callbackName, getKey, active));
			}
		}
		this.speedSort(handlers);
		while (handlers.length) {
			const handler = handlers[0];
			handlers.shift();
			const effect = handler.effect;
			if ((handler.effectHolder as Pokemon).fainted) { if (!(handler.state?.isSlotCondition)) continue; }
			// Time Break: pause anything with its own per-turn Residual effect, or a genuine multi-turn duration counter, while it's active
			// except Timebreak's own field handler. Single-tick bookkeeping volatiles 
			// (duration: 1, no onResidual of their own — flinch, tripped, slip) are exempt
			// those always resolve at the end of the turn they were granted regardless of "narrative" time passing, 
			// so pausing them would strand a Pokemon mid-flinch for the rest of the battle.
			const isSingleTickExpiry = handler.state?.duration === 1 && !handler.callback;
			if (eventid === 'Residual' && effect.id !== 'timebreak' && !isSingleTickExpiry && this.field.getPseudoWeather('timebreak')) { continue; }
			if (eventid === 'Residual' && handler.end && handler.state?.duration) {
				handler.state.duration--;
				if (!handler.state.duration) {
					const endCallArgs = handler.endCallArgs || [handler.effectHolder, effect.id];
					handler.end.call(...endCallArgs as [any, ...any[]]);
					if (this.ended) return;
					continue;
				}
			}
			// effect may have been removed by a prior handler, i.e. Toxic Spikes being absorbed during a double switch
			if (handler.state?.target instanceof Pokemon) {
				if (effect.effectType === 'Ability' && !handler.state.id.startsWith('ability:')) {
					const target = handler.state.target;
					if (target.abilityState1 !== handler.state && target.abilityState2 !== handler.state) { continue; }
				} else {
					let expectedStateLocation;
					if (effect.effectType === 'Item' && !handler.state.id.startsWith('item:')) { expectedStateLocation = handler.state.target.itemState; } 
					else if (effect.effectType === 'Status') { expectedStateLocation = handler.state.target.statusState; } 
					else { expectedStateLocation = handler.state.target.volatiles[effect.id]; }
					if (expectedStateLocation !== handler.state) continue;
				}
			} else if (handler.state?.target instanceof Side && !handler.state.isSlotCondition) { if ((handler.state.target.sideConditions[effect.id] !== handler.state)) { continue; } } 
			else if (handler.state?.target instanceof Field) {
				let expectedStateLocation;
				if (effect.effectType === 'Weather') { expectedStateLocation = handler.state.target.weatherState; } 
				else if (effect.effectType === 'Terrain') { expectedStateLocation = handler.state.target.terrainState; } 
				else { expectedStateLocation = handler.state.target.pseudoWeather[effect.id]; }
				if (expectedStateLocation !== handler.state) { continue; }
			}
			let handlerEventid = eventid;
			if ((handler.effectHolder as Side).sideConditions) handlerEventid = `Side${eventid}`;
			if ((handler.effectHolder as Field).pseudoWeather) handlerEventid = `Field${eventid}`;
			if (handler.callback) { this.singleEvent(handlerEventid, effect, handler.state, handler.effectHolder, null, null, undefined, handler.callback); }
			this.faintMessages();
			if (this.ended) return;
		}
		if (eventid === 'Residual' && this.residualHealRetries.length && !this.field.getPseudoWeather('timebreak')) {
			const retries = this.residualHealRetries.splice(0);
			for (const { effect, state, target } of retries) {
				if (!target.hp || target.fainted) continue;
				this.singleEvent('Residual', effect, state, target);
				this.faintMessages();
				if (this.ended) return;
			}
		}
	}
	/** The entire event system revolves around this function and runEvent. */
	singleEvent(eventid: string, effect: Effect, state: EffectState | Record<string, never> | null, target: string | Pokemon | Side | Field | Battle | null, source?: string | Pokemon | Effect | false | null, sourceEffect?: Effect | string | null, relayVar?: any, customCallback?: unknown) {
		if (this.eventDepth >= 8) { // oh fuck
			this.add('message', 'STACK LIMIT EXCEEDED');
			this.add('message', 'PLEASE REPORT IN BUG THREAD');
			this.add('message', 'Event: ' + eventid);
			this.add('message', 'Parent event: ' + this.event.id);
			throw new Error("Stack overflow");
		}
		if (this.log.length - this.sentLogPos > 1000) {
			this.add('message', 'LINE LIMIT EXCEEDED');
			this.add('message', 'PLEASE REPORT IN BUG THREAD');
			this.add('message', 'Event: ' + eventid);
			this.add('message', 'Parent event: ' + this.event.id);
			throw new Error("Infinite loop");
		}
		// this.add('Event: ' + eventid + ' (depth ' + this.eventDepth + ')');
		let hasRelayVar = true;
		if (relayVar === undefined) {
			relayVar = true;
			hasRelayVar = false;
		}
		if (effect.effectType === 'Status' && (target instanceof Pokemon) && target.status !== effect.id) { return relayVar; } // it's changed; call it off
		if (eventid === 'SwitchIn' && effect.effectType === 'Ability' && effect.flags['breakable'] && this.suppressingAbility(target as Pokemon)) {
			this.debug(eventid + ' handler suppressed by Mold Breaker');
			return relayVar;
		}
		if (eventid !== 'Start' && eventid !== 'TakeItem' && effect.effectType === 'Item' && (target instanceof Pokemon) && target.ignoringItem()) {
			this.debug(eventid + ' handler suppressed by Embargo, Klutz or Magic Room');
			return relayVar;
		}
		if (eventid !== 'End' && effect.effectType === 'Ability' && (target instanceof Pokemon) && target.ignoringAbility(effect)) {
			this.debug(eventid + ' handler suppressed by Gastro Acid or Neutralizing Gas');
			return relayVar;
		}
		if (effect.effectType === 'Weather' && eventid !== 'FieldStart' && eventid !== 'FieldResidual' && eventid !== 'FieldEnd' && this.field.suppressingWeather()) {
			this.debug(eventid + ' handler suppressed by Air Lock');
			return relayVar;
		}
		const callback = customCallback || (effect as any)[`on${eventid}`];
		if (callback === undefined) return relayVar;
		const parentEffect = this.effect;
		const parentEffectState = this.effectState;
		const parentEvent = this.event;
		this.effect = effect;
		this.effectState = state as EffectState || this.initEffectState({});
		this.event = { id: eventid, target, source, effect: sourceEffect };
		this.eventDepth++;
		const args = [target, source, sourceEffect];
		if (hasRelayVar) args.unshift(relayVar);
		let returnVal;
		if (typeof callback === 'function') { returnVal = callback.apply(this, args); } 
		else { returnVal = callback; }
		this.eventDepth--;
		this.effect = parentEffect;
		this.effectState = parentEffectState;
		this.event = parentEvent;
		return returnVal === undefined ? relayVar : returnVal;
	}
	getAbilityEffectOrder(pokemon: Pokemon, abilityIds?: string[]) {
		const wanted = abilityIds?.map(id => toID(id));
		const slots = pokemon.getAbilitySlots();
		for (const slot of slots) {
			if (!slot.state) continue;
			if (!wanted || wanted.includes(slot.id)) { return slot.state.effectOrder ?? 0; }
		}
		return 0;
	}
	runAbilityEventNotify(eventid: string, holder: Pokemon, target?: Pokemon | null, source?: Pokemon | null, effect?: Effect | null, ...args: any[]) {
		const callbackName = `on${eventid}`;
		const handlers = [ ...this.findPokemonEventHandlers(holder, callbackName), ...this.findFieldEventHandlers(this.field, callbackName, undefined, holder), ...this.findSideEventHandlers(holder.side, callbackName, undefined, holder), ...this.findBattleEventHandlers(callbackName, undefined, holder),];
		for (const handler of handlers) {
			if (!handler.state) continue;
			this.singleEvent(eventid, handler.effect, handler.state, target ?? holder, source, effect, ...args);
		}
	}
	runEvent(eventid: string, target?: Pokemon | Pokemon[] | Side | Battle | null, source?: string | Pokemon | false | null, sourceEffect?: Effect | null, relayVar?: any, onEffect?: boolean, fastExit?: boolean) {
		if (this.eventDepth >= 8) { // oh fuck
			this.add('message', 'STACK LIMIT EXCEEDED');
			this.add('message', 'PLEASE REPORT IN BUG THREAD');
			this.add('message', 'Event: ' + eventid);
			this.add('message', 'Parent event: ' + this.event.id);
			throw new Error("Stack overflow");
		}
		if (!target) target = this;
		let effectSource = null;
		if (source instanceof Pokemon) effectSource = source;
		const handlers = this.findEventHandlers(target, eventid, effectSource);
		if (onEffect) {
			if (!sourceEffect) throw new Error("onEffect passed without an effect");
			const callback = (sourceEffect as any)[`on${eventid}`];
			if (callback !== undefined) {
				if (Array.isArray(target)) throw new Error("");
				handlers.unshift(this.resolvePriority({ effect: sourceEffect, callback, state: this.initEffectState({}), end: null, effectHolder: target, }, `on${eventid}`));
			}
		}
		if (['Invulnerability', 'TryHit', 'DamagingHit', 'EntryHazard'].includes(eventid)) { handlers.sort(Battle.compareLeftToRightOrder); } 
		else if (fastExit) { handlers.sort(Battle.compareRedirectOrder); } 
		else { this.speedSort(handlers); }
		let hasRelayVar = 1;
		const args = [target, source, sourceEffect];
		// console.log('Event: ' + eventid + ' (depth ' + this.eventDepth + ') t:' + target.id + ' s:' + (!source || source.id) + ' e:' + effect.id);
		if (relayVar === undefined || relayVar === null) {
			relayVar = true;
			hasRelayVar = 0;
		} else { args.unshift(relayVar); }
		const parentEvent = this.event;
		this.event = { id: eventid, target, source, effect: sourceEffect, modifier: 1 };
		this.eventDepth++;
		let targetRelayVars = [];
		if (Array.isArray(target)) {
			if (Array.isArray(relayVar)) { targetRelayVars = relayVar; } 
			else { for (let i = 0; i < target.length; i++) targetRelayVars[i] = true; }
		}
		for (const handler of handlers) {
			if (handler.index !== undefined) { // TODO: find a better way to do this
				if (!targetRelayVars[handler.index] && !(targetRelayVars[handler.index] === 0 && eventid === 'DamagingHit')) continue;
				if (handler.target) {
					args[hasRelayVar] = handler.target;
					this.event.target = handler.target;
				}
				if (hasRelayVar) args[0] = targetRelayVars[handler.index];
			}
			const effect = handler.effect;
			const effectHolder = handler.effectHolder;
			// this.debug('match ' + eventid + ': ' + status.id + ' ' + status.effectType);
			if (effect.effectType === 'Status' && (effectHolder as Pokemon).status !== effect.id) { continue; }
			if (effect.effectType === 'Ability' && effect.flags['breakable'] && this.suppressingAbility(effectHolder as Pokemon)) {
				if (effect.flags['breakable']) {
					this.debug(eventid + ' handler suppressed by Mold Breaker');
					continue;
				}
				if (!effect.num) {
					// ignore attacking events for custom abilities
					const AttackingEvents = {
						BeforeMove: 1,
						BasePower: 1,
						Immunity: 1,
						RedirectTarget: 1,
						Heal: 1,
						SetStatus: 1,
						CriticalHit: 1,
						ModifyAtk: 1, ModifyDef: 1, ModifySpA: 1, ModifySpD: 1, ModifySpe: 1, ModifyAccuracy: 1,
						ModifyBoost: 1,
						ModifyDamage: 1,
						ModifySecondaries: 1,
						ModifyWeight: 1,
						TryAddVolatile: 1,
						TryHit: 1,
						TryHitSide: 1,
						TryMove: 1,
						Boost: 1,
						DragOut: 1,
						Effectiveness: 1,
					};
					if (eventid in AttackingEvents) {
						this.debug(eventid + ' handler suppressed by Mold Breaker');
						continue;
					} else if (eventid === 'Damage' && sourceEffect && sourceEffect.effectType === 'Move') {
						this.debug(eventid + ' handler suppressed by Mold Breaker');
						continue;
					}
				}
			}
			if (eventid !== 'Start' && eventid !== 'SwitchIn' && eventid !== 'TakeItem' &&
			effect.effectType === 'Item' && (effectHolder instanceof Pokemon) && effectHolder.ignoringItem()) {
				if (eventid !== 'Update') { this.debug(eventid + ' handler suppressed by Embargo, Klutz or Magic Room'); }
				continue;
			} else if (eventid !== 'End' && effect.effectType === 'Ability' && (effectHolder instanceof Pokemon) && effectHolder.ignoringAbility(effect)) {
				if (eventid !== 'Update') { this.debug(eventid + ' handler suppressed by Gastro Acid or Neutralizing Gas'); }
				continue;
			}
			if ((effect.effectType === 'Weather' || eventid === 'Weather') && eventid !== 'Residual' && eventid !== 'End' && this.field.suppressingWeather()) {
				this.debug(eventid + ' handler suppressed by Air Lock');
				continue;
			}
			let returnVal;
			if (typeof handler.callback === 'function') {
				const parentEffect = this.effect;
				const parentEffectState = this.effectState;
				this.effect = handler.effect;
				this.effectState = handler.state || this.initEffectState({});
				this.effectState.target = effectHolder;
				returnVal = handler.callback.apply(this, args);
				this.effect = parentEffect;
				this.effectState = parentEffectState;
			} else { returnVal = handler.callback; }
			if (eventid === 'Effectiveness' && typeof returnVal === 'number' && returnVal !== relayVar) { this.effectivenessTrace.push({ effect: handler.effect, delta: returnVal - relayVar }); }
			if (returnVal !== undefined) {
				relayVar = returnVal;
				if (!relayVar || fastExit) {
					if (handler.index !== undefined) {
						targetRelayVars[handler.index] = relayVar;
						if (targetRelayVars.every(val => !val)) break;
					} else { break; }
				}
				if (hasRelayVar) { args[0] = relayVar; }
			}
		}
		this.eventDepth--;
		if (typeof relayVar === 'number' && relayVar === Math.abs(Math.floor(relayVar))) { relayVar = this.modify(relayVar, this.event.modifier); } // this.debug(eventid + ' modifier: 0x' + ('0000' + (this.event.modifier * 4096).toString(16)).slice(-4).toUpperCase());
		this.event = parentEvent;
		return Array.isArray(target) ? targetRelayVars : relayVar;
	}
	// priorityEvent works just like runEvent, except it exits and returns on the first non-undefined value instead of only on null/false.
	priorityEvent(
		eventid: string, target: Pokemon | Side | Battle, source?: Pokemon | null,
		effect?: Effect, relayVar?: any, onEffect?: boolean
	): any { return this.runEvent(eventid, target, source, effect, relayVar, onEffect, true); }
	resolvePriority(h: EventListenerWithoutPriority, callbackName: string) {
		const handler = h as EventListener;
		handler.order = (handler.effect as any)[`${callbackName}Order`] || false;
		handler.priority = (handler.effect as any)[`${callbackName}Priority`] || 0;
		handler.subOrder = (handler.effect as any)[`${callbackName}SubOrder`] || 0;
		if (!handler.subOrder) {
			// https://www.smogon.com/forums/threads/sword-shield-battle-mechanics-research.3655528/page-59#post-8685465
			const effectTypeOrder: { [k in EffectType]?: number } = {
				Condition: 2,
				// Slot Condition: 3,
				// Side Condition: 4,
				// Field Condition: 5, (includes weather but also terrains and pseudoweathers)
				Weather: 5,
				Format: 5,
				Rule: 5,
				Ruleset: 5,
				// Poison Touch: 6, (also includes Perish Body)
				Ability: 7,
				Item: 8,
				// Stall: 9,
			};
			handler.subOrder = effectTypeOrder[handler.effect.effectType] || 0;
			if (handler.effect.effectType === 'Condition') {
				if (handler.state?.target instanceof Side) {
					if (handler.state.isSlotCondition) { handler.subOrder = 3; } 
					else { handler.subOrder = 4; } // side condition
				} else if (handler.state?.target instanceof Field) { handler.subOrder = 5; } // field condition
			} else if (handler.effect.effectType === 'Ability') {
				if (handler.effect.name === 'Poison Touch' || handler.effect.name === 'Perish Body') { handler.subOrder = 6; } 
				else if (handler.effect.name === 'Stall') { handler.subOrder = 9; }
			}
		}
		if (callbackName.endsWith('SwitchIn') || callbackName.endsWith('RedirectTarget')) {
			handler.effectOrder = handler.state?.effectOrder;
		}
		if (handler.effectHolder && (handler.effectHolder as Pokemon).getStat) {
			const pokemon = handler.effectHolder as Pokemon;
			handler.speed = pokemon.speed;
			if (handler.effect.effectType === 'Ability' && handler.effect.name === 'Magic Bounce' &&
			callbackName === 'onAllyTryHitSide') { handler.speed = pokemon.getStat('spe', true, true); }
			if (callbackName.endsWith('SwitchIn')) {
				const fieldPositionValue = pokemon.side.n * this.sides.length + pokemon.position;
				handler.speed -= this.speedOrder.indexOf(fieldPositionValue) / (this.activePerHalf * 2);
			}
		}
		return handler;
	}
	getCallback(target: Pokemon | Side | Field | Battle, effect: Effect, callbackName: string) {
		let callback: Function | undefined = (effect as any)[callbackName];
		if (callback === undefined && target instanceof Pokemon && this.gen >= 5 && callbackName === 'onSwitchIn' && !(effect as any).onAnySwitchIn && (['Ability', 'Item'].includes(effect.effectType) || ( effect.effectType === 'Status' && ['ability', 'item'].includes(effect.id.split(':')[0]) ))) { callback = (effect as any).onStart; }
		return callback;
	}
	findEventHandlers(target: Pokemon | Pokemon[] | Side | Battle, eventName: string, source?: Pokemon | null) {
		let handlers: EventListener[] = [];
		if (Array.isArray(target)) {
			for (const [i, pokemon] of target.entries()) { // console.log(`Event: ${eventName}, Target: ${pokemon}, ${i}`);
				const curHandlers = this.findEventHandlers(pokemon, eventName, source);
				for (const handler of curHandlers) {
					handler.target = pokemon; // Original "effectHolder"
					handler.index = i;
				}
				handlers = handlers.concat(curHandlers);
			}
			return handlers;
		}
		// events that target a Pokemon normally bubble up to the Side
		const shouldBubbleDown = target instanceof Side;
		// events usually run through EachEvent should never have any handlers besides `on${eventName}` so don't check for them
		const prefixedHandlers = !['BeforeTurn', 'Update', 'Weather', 'WeatherChange', 'TerrainChange'].includes(eventName);
		if (target instanceof Pokemon && (target.isActive || source?.isActive)) {
			handlers = this.findPokemonEventHandlers(target, `on${eventName}`);
			if (prefixedHandlers) {
				for (const allyActive of target.alliesAndSelf()) {
					handlers.push(...this.findPokemonEventHandlers(allyActive, `onAlly${eventName}`));
					handlers.push(...this.findPokemonEventHandlers(allyActive, `onAny${eventName}`));
				}
				for (const foeActive of target.foes()) {
					handlers.push(...this.findPokemonEventHandlers(foeActive, `onFoe${eventName}`));
					handlers.push(...this.findPokemonEventHandlers(foeActive, `onAny${eventName}`));
				}
			}
			target = target.side;
		}
		if (source && prefixedHandlers) { handlers.push(...this.findPokemonEventHandlers(source, `onSource${eventName}`)); }
		if (target instanceof Side) {
			for (const side of this.sides) {
				if (shouldBubbleDown) {
					for (const active of side.active) {
						if (side === target || side === target.allySide) { handlers = handlers.concat(this.findPokemonEventHandlers(active, `on${eventName}`)); } 
						else if (prefixedHandlers) { handlers = handlers.concat(this.findPokemonEventHandlers(active, `onFoe${eventName}`)); }
						if (prefixedHandlers) handlers = handlers.concat(this.findPokemonEventHandlers(active, `onAny${eventName}`));
					}
				}
				if (side.n < 2 || !side.allySide) {
					if (side === target || side === target.allySide) { handlers.push(...this.findSideEventHandlers(side, `on${eventName}`)); } 
					else if (prefixedHandlers) { handlers.push(...this.findSideEventHandlers(side, `onFoe${eventName}`)); }
					if (prefixedHandlers) handlers.push(...this.findSideEventHandlers(side, `onAny${eventName}`));
				}
			}
		}
		handlers.push(...this.findFieldEventHandlers(this.field, `on${eventName}`));
		handlers.push(...this.findBattleEventHandlers(`on${eventName}`));
		return handlers;
	}
	findPokemonEventHandlers(pokemon: Pokemon, callbackName: string, getKey?: 'duration') {
		const handlers: EventListener[] = [];
		const status = pokemon.getStatus();
		let callback = this.getCallback(pokemon, status, callbackName);
		if (callback !== undefined || (getKey && pokemon.statusState[getKey])) { handlers.push(this.resolvePriority({ effect: status, callback, state: pokemon.statusState, end: pokemon.clearStatus, effectHolder: pokemon, }, callbackName)); }
		for (const id in pokemon.volatiles) {
			const volatileState = pokemon.volatiles[id];
			const volatile = this.dex.conditions.getByID(id as ID);
			callback = this.getCallback(pokemon, volatile, callbackName);
			if (callback !== undefined || (getKey && volatileState[getKey])) { handlers.push(this.resolvePriority({ effect: volatile, callback, state: volatileState, end: pokemon.removeVolatile, effectHolder: pokemon, }, callbackName)); }
		}
		// Handle both abilities
		const ability1 = pokemon.getAbility(1);
		callback = this.getCallback(pokemon, ability1, callbackName);
		if (callback !== undefined || (getKey && pokemon.abilityState1[getKey])) { handlers.push(this.resolvePriority({ effect: ability1, callback, state: pokemon.abilityState1, end: () => pokemon.clearAbility(1), effectHolder: pokemon, }, callbackName)); }
		const ability2 = pokemon.getAbility(2);
		callback = this.getCallback(pokemon, ability2, callbackName);
		if (callback !== undefined || (getKey && pokemon.abilityState2[getKey])) { handlers.push(this.resolvePriority({ effect: ability2, callback, state: pokemon.abilityState2, end: () => pokemon.clearAbility(2), effectHolder: pokemon, }, callbackName)); }
		const item = pokemon.getItem();
		callback = this.getCallback(pokemon, item, callbackName);
		if (callback !== undefined || (getKey && pokemon.itemState[getKey])) { handlers.push(this.resolvePriority({ effect: item, callback, state: pokemon.itemState, end: pokemon.clearItem, effectHolder: pokemon, }, callbackName)); }
		const species = pokemon.baseSpecies;
		callback = this.getCallback(pokemon, species, callbackName);
		if (callback !== undefined) { handlers.push(this.resolvePriority({ effect: species, callback, state: pokemon.speciesState, end() {}, effectHolder: pokemon, }, callbackName)); }
		const side = pokemon.side;
		for (const conditionid in side.slotConditions[pokemon.position]) {
			const slotConditionState = side.slotConditions[pokemon.position][conditionid];
			const slotCondition = this.dex.conditions.getByID(conditionid as ID);
			callback = this.getCallback(pokemon, slotCondition, callbackName);
			if (callback !== undefined || (getKey && slotConditionState[getKey])) { handlers.push(this.resolvePriority({ effect: slotCondition, callback, state: slotConditionState, end: side.removeSlotCondition, endCallArgs: [side, pokemon, slotCondition.id], effectHolder: pokemon, }, callbackName)); }
		}
		return handlers;
	}
	findBattleEventHandlers(callbackName: string, getKey?: 'duration', customHolder?: Pokemon) {
		const handlers: EventListener[] = [];
		let callback;
		const format = this.format;
		callback = this.getCallback(this, format, callbackName);
		if (callback !== undefined || (getKey && this.formatData[getKey])) { handlers.push(this.resolvePriority({ effect: format, callback, state: this.formatData, end: null, effectHolder: customHolder || this, }, callbackName)); }
		if (this.events && (callback = this.events[callbackName]) !== undefined) {
			for (const handler of callback) {
				const state = (handler.target.effectType === 'Format') ? this.formatData : null;
				handlers.push({ effect: handler.target, callback: handler.callback, state, end: null, effectHolder: customHolder || this, priority: handler.priority, order: handler.order, subOrder: handler.subOrder, });
			}
		}
		return handlers;
	}
	findFieldEventHandlers(field: Field, callbackName: string, getKey?: 'duration', customHolder?: Pokemon) {
		const handlers: EventListener[] = [];
		let callback;
		for (const id in field.pseudoWeather) {
			const pseudoWeatherState = field.pseudoWeather[id];
			const pseudoWeather = this.dex.conditions.getByID(id as ID);
			callback = this.getCallback(field, pseudoWeather, callbackName);
			if (callback !== undefined || (getKey && pseudoWeatherState[getKey])) { handlers.push(this.resolvePriority({ effect: pseudoWeather, callback, state: pseudoWeatherState, end: customHolder ? null : field.removePseudoWeather, effectHolder: customHolder || field, }, callbackName)); }
		}
		const weather = field.getWeather();
		callback = this.getCallback(field, weather, callbackName);
		if (callback !== undefined || (getKey && this.field.weatherState[getKey])) {
			handlers.push(this.resolvePriority({
				effect: weather, callback, state: this.field.weatherState,
				end: customHolder ? null : field.clearWeather, effectHolder: customHolder || field,
			}, callbackName));
		}
		const terrain = field.getTerrain();
		callback = this.getCallback(field, terrain, callbackName);
		if (callback !== undefined || (getKey && field.terrainState[getKey])) {
			handlers.push(this.resolvePriority({
				effect: terrain, callback, state: field.terrainState,
				end: customHolder ? null : field.clearTerrain, effectHolder: customHolder || field,
			}, callbackName));
		}
		return handlers;
	}
	findSideEventHandlers(side: Side, callbackName: string, getKey?: 'duration', customHolder?: Pokemon) {
		const handlers: EventListener[] = [];
		for (const id in side.sideConditions) {
			const sideConditionData = side.sideConditions[id];
			const sideCondition = this.dex.conditions.getByID(id as ID);
			const callback = this.getCallback(side, sideCondition, callbackName);
			if (callback !== undefined || (getKey && sideConditionData[getKey])) {
				handlers.push(this.resolvePriority({
					effect: sideCondition, callback, state: sideConditionData,
					end: customHolder ? null : side.removeSideCondition, effectHolder: customHolder || side,
				}, callbackName));
			}
		}
		return handlers;
	}
	/**
	 * Use this function to attach custom event handlers to a battle. See Battle#runEvent for
	 * more information on how to write callbacks for event handlers.
	 * Try to use this sparingly. Most event handlers can be simply placed in a format instead.
	 *     this.onEvent(eventid, target, callback)
	 * will set the callback as an event handler for the target when eventid is called with the
	 * default priority. Currently only valid formats are supported as targets but this will
	 * eventually be expanded to support other target types.
	 *     this.onEvent(eventid, target, priority, callback)
	 * will set the callback as an event handler for the target when eventid is called with the
	 * provided priority. Priority can either be a number or an object that contains the priority,
	 * order, and subOrder for the event handler as needed (undefined keys will use default values)
	 */
	onEvent(eventid: string, target: Format, ...rest: AnyObject[]) { // rest = [priority, callback]
		if (!eventid) throw new TypeError("Event handlers must have an event to listen to");
		if (!target) throw new TypeError("Event handlers must have a target");
		if (!rest.length) throw new TypeError("Event handlers must have a callback");
		if (target.effectType !== 'Format') { throw new TypeError(`${target.name} is a ${target.effectType} but only Format targets are supported right now`); }
		let callback, priority, order, subOrder, data;
		if (rest.length === 1) {
			[callback] = rest;
			priority = 0;
			order = false;
			subOrder = 0;
		} else {
			[data, callback] = rest;
			if (typeof data === 'object') {
				priority = data['priority'] || 0;
				order = data['order'] || false;
				subOrder = data['subOrder'] || 0;
			} else {
				priority = data || 0;
				order = false;
				subOrder = 0;
			}
		}
		const eventHandler = { callback, target, priority, order, subOrder };
		if (!this.events) this.events = {};
		const callbackName = `on${eventid}`;
		const eventHandlers = this.events[callbackName];
		if (eventHandlers === undefined) { this.events[callbackName] = [eventHandler]; } 
		else { eventHandlers.push(eventHandler); }
	}
	//region Check Contact
	checkMoveMakesContact(move: ActiveMove, attacker: Pokemon, defender: Pokemon, announcePads = false) {
		if (move.flags['contact'] && attacker.hasItem('protectivepads')) {
			if (announcePads) {
				this.add('-activate', defender, this.effect.fullname);
				this.add('-activate', attacker, 'item: Protective Pads');
			}
			return false;
		}
		return !!move.flags['contact'];
	}
	getPokemon(fullname: string | Pokemon) {
		if (typeof fullname !== 'string') fullname = fullname.fullname;
		for (const side of this.sides) { for (const pokemon of side.pokemon) { if (pokemon.fullname === fullname) return pokemon; } }
		return null;
	}
	getAllPokemon() {
		const pokemonList: Pokemon[] = [];
		for (const side of this.sides) { pokemonList.push(...side.pokemon); }
		return pokemonList;
	}
	getAllActive(includeFainted?: boolean) {
		const pokemonList: Pokemon[] = [];
		for (const side of this.sides) { for (const pokemon of side.active) { if (pokemon && (includeFainted || !pokemon.fainted)) { pokemonList.push(pokemon); } } }
		return pokemonList;
	}
	makeRequest(type?: RequestState, immediateOnly?: boolean) {
		if (type) {
			this.requestState = type;
			for (const side of this.sides) side.clearChoice();
		} else { type = this.requestState; }
		for (const side of this.sides) side.activeRequest = null;
		if (type === 'move') {
			for (const side of this.sides) {
				const s: any = side as any;
				if (s.teraCharge === undefined) s.teraCharge = 25;
				if (s.teraChargeMax === undefined) s.teraChargeMax = 100;
				const charge = Number(s.teraCharge) || 0;
				const max = Number(s.teraChargeMax) || 100;
				const COST = 10;
				(side as any).teraCharge = charge;
				(side as any).teraChargeMax = max;
				for (const p of side.active) {
					if (!p) continue;
					const moveSlots = (p as any).moveSlots || [];
					const hasEmpowerableMove = moveSlots.some((m: any) => {
						const id = toID(m?.id || m?.move || m?.name);
						return id === 'terablast' || id === 'terastarstorm';
					});
					(p as any).canTeraEmpower =
						!!hasEmpowerableMove &&
						!(p as any).terastallized &&
						charge >= COST &&
						charge < max;
				}
			}
		}
		if (type === 'teampreview') {
			const pickedTeamSize = this.ruleTable.pickedTeamSize;
			this.add(`teampreview${pickedTeamSize ? `|${pickedTeamSize}` : ''}`);
		}
		const requests = this.getRequests(type, immediateOnly);
		for (let i = 0; i < this.sides.length; i++) this.sides[i].activeRequest = requests[i];
		this.sentRequests = false;
		if (this.sides.every(side => side.isChoiceDone())) { throw new Error(`Choices are done immediately after a request`); }
	}
	clearRequest() {
		this.requestState = '';
		for (const side of this.sides) {
			side.activeRequest = null;
			side.clearChoice();
		}
	}
	getRequests(type: RequestState, immediateOnly?: boolean) { // default to no request
		const requests: ChoiceRequest[] = Array(this.sides.length).fill(null);
		switch (type) {
		case 'switch':
			for (let i = 0; i < this.sides.length; i++) {
				const side = this.sides[i];
				if (!side.pokemonLeft) continue;
				const switchTable = side.active.map(pokemon => {
					if (!pokemon?.switchFlag) return false;
					if (immediateOnly && pokemon.fainted) return false;
					return true;
				});
				if (switchTable.some(Boolean)) { requests[i] = { forceSwitch: switchTable, side: side.getRequestData() }; }
			}
			break;
		case 'teampreview':
			for (let i = 0; i < this.sides.length; i++) {
				const side = this.sides[i];
				const maxChosenTeamSize = this.ruleTable.pickedTeamSize || undefined;
				requests[i] = { teamPreview: true, maxChosenTeamSize, side: side.getRequestData() };
			}
			break;
		default:
			for (let i = 0; i < this.sides.length; i++) {
				const side = this.sides[i];
				if (!side.pokemonLeft) continue;
				const activeData = side.active.map(pokemon => {
					const data = pokemon?.getMoveRequestData();
					if (!pokemon || !data) return data;
					(data as any).canTeraEmpower = !!(pokemon as any).canTeraEmpower;
					// send Guard Action data
					const guardMove = pokemon.getGuardActionMove();
					const guardActionMax = guardMove ? (guardMove.guardActionCD ?? 2) : 0;
					const guardActionCooldown = (pokemon as any).guardActionCooldown || 0;
					(data as any).guardAction = guardMove ? {
						id: guardMove.id,
						name: guardMove.name,
						cur: Math.max(0, guardActionMax - guardActionCooldown),
						max: guardActionMax,
					} : null;
					(data as any).canGuardAction = this.actions.canGuardAction(pokemon) !== null;
					// Mega Bar: which lettered Mega this Pokemon's held item makes available.
					const p = pokemon as any;
					p.canMegaEvoX = !!this.actions.canMegaEvoX?.(pokemon);
					p.canMegaEvoY = !!this.actions.canMegaEvoY?.(pokemon);
					p.canMegaEvoZ = !!this.actions.canMegaEvoZ?.(pokemon);
					p.canMegaEvoA = !!this.actions.canMegaEvoA?.(pokemon);
					p.canMegaEvoQ = !!this.actions.canMegaEvoQ?.(pokemon);
					(data as any).canMegaEvoX = p.canMegaEvoX;
					(data as any).canMegaEvoY = p.canMegaEvoY;
					(data as any).canMegaEvoZ = p.canMegaEvoZ;
					(data as any).canMegaEvoA = p.canMegaEvoA;
					(data as any).canMegaEvoQ = p.canMegaEvoQ;
					return data;
				});
				requests[i] = { active: activeData, side: side.getRequestData() };
				if (side.allySide) { (requests[i] as MoveRequest).ally = side.allySide.getRequestData(true); }
			}
			break;
		}
		const multipleRequestsExist = requests.filter(Boolean).length >= 2;
		for (let i = 0; i < this.sides.length; i++) {
			if (requests[i]) { if (!this.supportCancel || !multipleRequestsExist) requests[i].noCancel = true; } 
			else { requests[i] = { wait: true, side: this.sides[i].getRequestData() }; }
		}
		return requests;
	}
	tiebreak() {
		if (this.ended) return false;
		this.inputLog.push(`>tiebreak`);
		this.add('message', "Time's up! Going to tiebreaker...");
		const notFainted = this.sides.map(side => (side.pokemon.filter(pokemon => !pokemon.fainted).length));
		this.add('-message', this.sides.map((side, i) => (`${side.name}: ${notFainted[i]} Pokemon left`)).join('; '));
		const maxNotFainted = Math.max(...notFainted);
		let tiedSides = this.sides.filter((side, i) => notFainted[i] === maxNotFainted);
		if (tiedSides.length <= 1) { return this.win(tiedSides[0]); }
		const hpPercentage = tiedSides.map(side => (side.pokemon.map(pokemon => pokemon.hp / pokemon.maxhp).reduce((a, b) => a + b) * 100 / 6));
		this.add('-message', tiedSides.map((side, i) => (`${side.name}: ${Math.round(hpPercentage[i])}% total HP left`)).join('; '));
		const maxPercentage = Math.max(...hpPercentage);
		tiedSides = tiedSides.filter((side, i) => hpPercentage[i] === maxPercentage);
		if (tiedSides.length <= 1) { return this.win(tiedSides[0]); }
		const hpTotal = tiedSides.map(side => (side.pokemon.map(pokemon => pokemon.hp).reduce((a, b) => a + b)));
		this.add('-message', tiedSides.map((side, i) => (`${side.name}: ${Math.round(hpTotal[i])} total HP left`)).join('; '));
		const maxTotal = Math.max(...hpTotal);
		tiedSides = tiedSides.filter((side, i) => hpTotal[i] === maxTotal);
		if (tiedSides.length <= 1) { return this.win(tiedSides[0]); }
		return this.tie();
	}
	forceWin(side: SideID | null = null) {
		if (this.ended) return false;
		this.inputLog.push(side ? `>forcewin ${side}` : `>forcetie`);
		return this.win(side);
	}
	tie() { return this.win(); }
	win(side?: SideID | '' | Side | null) {
		if (this.ended) return false;
		if (side && typeof side === 'string') { side = this.getSide(side); }
		else if (!side || !this.sides.includes(side)) { side = null; }
		this.winner = side ? side.name : '';
		this.winnerSlot = side ? side.id : null;
		this.add('');
		if (side?.allySide) { this.add('win', side.name + ' & ' + side.allySide.name); } 
		else if (side) { this.add('win', side.name); } 
		else { this.add('tie'); }
		this.ended = true;
		this.requestState = '';
		for (const s of this.sides) { if (s) s.activeRequest = null; }
		return true;
	}
	lose(side: SideID | Side) {
		if (typeof side === 'string') { side = this.getSide(side); }
		if (!side) return; // can happen if a battle crashes
		if (this.gameType !== 'freeforall') { return this.win(side.foe); }
		if (!side.pokemonLeft) return;
		side.pokemonLeft = 0;
		side.active[0]?.faint();
		this.faintMessages(false, true);
		if (!this.ended && side.requestState) {
			side.emitRequest({ wait: true, side: side.getRequestData() });
			side.clearChoice();
			if (this.allChoicesDone()) this.commitChoices();
		}
		return true;
	}
	canSwitch(side: Side) { return this.possibleSwitches(side).length; }
	getRandomSwitchable(side: Side) {
		const canSwitchIn = this.possibleSwitches(side);
		return canSwitchIn.length ? this.sample(canSwitchIn) : null;
	}
	private possibleSwitches(side: Side) {
		if (!side.pokemonLeft) return [];
		const canSwitchIn = [];
		for (let i = side.active.length; i < side.pokemon.length; i++) {
			const pokemon = side.pokemon[i];
			if (!pokemon.fainted) { canSwitchIn.push(pokemon); }
		}
		return canSwitchIn;
	}
	swapPosition(pokemon: Pokemon, newPosition: number, attributes?: string) {
		if (newPosition >= pokemon.side.active.length) { throw new Error("Invalid swap position"); }
		const target = pokemon.side.active[newPosition];
		if (newPosition !== 1 && (!target || target.fainted)) return false;
		this.add('swap', pokemon, newPosition, attributes || '');
		const side = pokemon.side;
		side.pokemon[pokemon.position] = target;
		side.pokemon[newPosition] = pokemon;
		side.active[pokemon.position] = side.pokemon[pokemon.position];
		side.active[newPosition] = side.pokemon[newPosition];
		if (target) target.position = pokemon.position;
		pokemon.position = newPosition;
		this.runEvent('Swap', target, pokemon);
		this.runEvent('Swap', pokemon, target);
		return true;
	}
	getAtSlot(slot: PokemonSlot): Pokemon;
	getAtSlot(slot: PokemonSlot | null): Pokemon | null;
	getAtSlot(slot: PokemonSlot | null) {
		if (!slot) return null;
		const side = this.sides[slot.charCodeAt(1) - 49]; // 49 is '1'
		const position = slot.charCodeAt(2) - 97; // 97 is 'a'
		const positionOffset = Math.floor(side.n / 2) * side.active.length;
		return side.active[position - positionOffset];
	}
	faint(pokemon: Pokemon, source?: Pokemon, effect?: Effect) { pokemon.faint(source, effect); }
	endTurn() {
		this.turn++;
		this.lastSuccessfulMoveThisTurn = null;
		const trappedBySide: boolean[] = [];
		const stalenessBySide: ('internal' | 'external' | undefined)[] = [];
		for (const side of this.sides) {
			let sideTrapped = true;
			let sideStaleness: 'internal' | 'external' | undefined;
			for (const pokemon of side.active) {
				if (!pokemon) continue;
				pokemon.moveThisTurn = '';
				pokemon.newlySwitched = false;
				pokemon.moveLastTurnResult = pokemon.moveThisTurnResult;
				pokemon.moveThisTurnResult = undefined;
				if (this.turn !== 1) {
					pokemon.usedItemThisTurn = false;
					pokemon.statsRaisedThisTurn = false;
					pokemon.statsLoweredThisTurn = false;
					// It shouldn't be possible in a normal battle for a Pokemon to be damaged before turn 1's move selection
					// However, this could be potentially relevant in certain OMs
					pokemon.hurtThisTurn = null;
				}
				pokemon.maybeDisabled = false;
				pokemon.maybeLocked = false;
				for (const moveSlot of pokemon.moveSlots) {
					moveSlot.disabled = false;
					moveSlot.disabledSource = '';
				}
				this.runEvent('DisableMove', pokemon);
				for (const moveSlot of pokemon.moveSlots) {
					const activeMove = this.dex.getActiveMove(moveSlot.id);
					this.singleEvent('DisableMove', activeMove, null, pokemon);
					if (activeMove.flags['cantusetwice'] && pokemon.lastMove?.id === moveSlot.id) { pokemon.disableMove(pokemon.lastMove.id); }
				}
				// If it was an illusion, it's not any more
				if (pokemon.getLastAttackedBy()) pokemon.knownType = true;
				for (let i = pokemon.attackedBy.length - 1; i >= 0; i--) {
					const attack = pokemon.attackedBy[i];
					if (attack.source.isActive) { attack.thisTurn = false; } 
					else { pokemon.attackedBy.splice(pokemon.attackedBy.indexOf(attack), 1); }
				}
				if (!pokemon.terastallized) {
					// The real type of every Pokemon is visible to all players via the bottom screen while making choices
					const seenPokemon = pokemon.illusion || pokemon;
					const realTypeString = seenPokemon.getTypes(true).join('/');
					if (realTypeString !== seenPokemon.apparentType) {
						this.add('-start', pokemon, 'typechange', realTypeString, '[silent]');
						seenPokemon.apparentType = realTypeString;
						if (pokemon.addedType) { this.add('-start', pokemon, 'typeadd', pokemon.addedType, '[silent]'); } // The typechange message removes the added type, so put it back
					}
				}
				pokemon.trapped = pokemon.maybeTrapped = false;
				// foe-side trapping first
				for (const source of pokemon.foes()) { this.runAbilityEventNotify('FoeTrapPokemon', source, pokemon, source); }
				if (!pokemon.knownType || this.dex.getImmunity('trapped', pokemon)) { for (const source of pokemon.foes()) { this.runAbilityEventNotify('FoeMaybeTrapPokemon', source, pokemon, source); } }
				// self-side trap immunity / clearing last
				this.runEvent('TrapPokemon', pokemon, pokemon);
				if (!pokemon.knownType || this.dex.getImmunity('trapped', pokemon)) { this.runAbilityEventNotify('MaybeTrapPokemon', pokemon, pokemon); }
				// canceling switches would leak information if a foe might have a trapping ability
				for (const source of pokemon.foes()) {
					const species = (source.illusion || source).species;
					if (!species.abilities) continue;
					for (const abilitySlot in species.abilities) {
						const abilityName = species.abilities[abilitySlot as keyof Species['abilities']];
						if (toID(abilityName) === source.ability1 || toID(abilityName) === source.ability2) { continue; } // pokemon event was already run above so we don't need to run it again.
						const ruleTable = this.ruleTable;
						if ((ruleTable.has('+hackmons') || !ruleTable.has('obtainableabilities')) && !this.format.team) { continue; } // hackmons format
						else if (abilitySlot === 'H' && species.unreleasedHidden) { continue; } // unreleased hidden ability
						const ability = this.dex.abilities.get(abilityName);
						if (ruleTable.has('-ability:' + ability.id)) continue;
						if (pokemon.knownType && !this.dex.getImmunity('trapped', pokemon)) continue;
						this.singleEvent('FoeMaybeTrapPokemon', ability, {}, pokemon, source);
					}
				}
				if (pokemon.fainted) continue;
				sideTrapped = sideTrapped && pokemon.trapped;
				const staleness = pokemon.volatileStaleness || pokemon.staleness;
				if (staleness) sideStaleness = sideStaleness === 'external' ? sideStaleness : staleness;
				pokemon.activeTurns++;
			}
			trappedBySide.push(sideTrapped);
			stalenessBySide.push(sideStaleness);
			side.faintedLastTurn = side.faintedThisTurn;
			side.faintedThisTurn = null;
		}
		if (this.maybeTriggerEndlessBattleClause(trappedBySide, stalenessBySide)) return;
		if (this.gameType === 'triples' && this.sides.every(side => side.pokemonLeft === 1)) {
			// If both sides have one Pokemon left in triples and they are not adjacent, they are both moved to the center.
			const actives = this.getAllActive();
			if (actives.length > 1 && !actives[0].isAdjacent(actives[1])) {
				this.swapPosition(actives[0], 1, '[silent]');
				this.swapPosition(actives[1], 1, '[silent]');
				this.add('-center');
			}
		}
		this.add('turn', this.turn);
		if (!this.ended) {
			if (!this.field.getPseudoWeather('timebreak')) {
				for (const pokemon of this.getAllPokemon()) {
					if (!pokemon || pokemon.fainted) continue;
					pokemon.tickWeaponRecovery();
				}
			}
		}
		if (!this.ended && !this.requestState) {
			const timeStopped = this.field.getPseudoWeather('timebreak');
			for (const side of this.sides) {
				const s = side as any;
				if (s.teraCharge === undefined) s.teraCharge = 30;
				if (s.teraChargeMax === undefined) s.teraChargeMax = 100;
				const max = Number(s.teraChargeMax) || 100;
				if (!timeStopped) {
					const hasAnyTera = side.pokemon.some(p => !!(p as any).terastallized);
					const teraOnFieldMon = side.active.find(p => p && !!(p as any).terastallized);
					let delta = 0;
					if (teraOnFieldMon) {
						const isTerapagos =
							teraOnFieldMon.species.id === 'terapagosstellar' ||
							teraOnFieldMon.species.name === 'Terapagos-Stellar';
						const isGlimmmegastellar =
							teraOnFieldMon.species.id === 'glimmoramegastellar' ||
							teraOnFieldMon.species.name === 'Glimmora-Mega-Stellar';
						const isBaxmegastellarQ =
							teraOnFieldMon.species.id === 'baxcaliburmegastellarq' ||
							teraOnFieldMon.species.name === 'Baxcalibur-Mega-Q-Stellar';
						const isBaxmegastellarY =
							teraOnFieldMon.species.id === 'baxcaliburmegastellary' ||
							teraOnFieldMon.species.name === 'Baxcalibur-Mega-Y-Stellar';
						if (isTerapagos) { delta = -50; }
						else if (isGlimmmegastellar) { delta = -25; }
						else if (isBaxmegastellarQ) { delta = -25; }
						else if (isBaxmegastellarY) { delta = -50; }
						else { delta = -40; }
					} else { delta = hasAnyTera ? 10 : 25; } 
					let next = Number(s.teraCharge) + delta;
					if (next < 0) next = 0;
					if (next > max) next = max;					
					s.teraCharge = next;
					if (next === 0) { for (const p of side.active) { if (p?.terastallized) { this.actions.unterastallize(p); } } }
				}
				if (s.megaCharge === undefined) s.megaCharge = 60;
				if (s.megaChargeMax === undefined) s.megaChargeMax = 100;
				const megaMax = Number(s.megaChargeMax) || 100;
				if (!timeStopped) {
					const megaMonOnField = side.active.find(p => p && !!(p as any).megaEvoOriginalSpecies);
					const megaMonAnywhere = side.pokemon.find(p => !!(p as any).megaEvoOriginalSpecies);
					if (megaMonOnField?.terastallized) {
						// Mega Charge is paused (not drained) while its Mega'd Pokemon is also
						// Terastallized - only Tera Charge drains during that time.
					} else if (megaMonOnField) {
						const turnsByLetter: { [k: string]: number } = { X: 5, Y: 5, A: 5, Q: 4, Z: 3 };
						const letter = ((megaMonOnField as any).megaEvoLetter || 'X') as string;
						const turns = turnsByLetter[letter] || 5;
						const drainRate = Math.ceil(megaMax / turns);
						let nextMega = Number(s.megaCharge) - drainRate;
						if (nextMega < 0) nextMega = 0;
						s.megaCharge = nextMega;
						if (nextMega === 0) { this.actions.revertMegaLetter?.(megaMonOnField); }
					} else if (megaMonAnywhere) {} //do nothing if mega is in the back
					else {
						let nextMega = Number(s.megaCharge) + 20;
						if (nextMega > megaMax) nextMega = megaMax;
						s.megaCharge = nextMega;
					}
				}
			}
			this.makeRequest('move');
		}
	}
	maybeTriggerEndlessBattleClause(trappedBySide: boolean[], stalenessBySide: ('internal' | 'external' | undefined)[]) {
		if (this.turn <= 100) return;
		if (this.turn >= 1000) {
			this.add('message', `It is turn 1000. You have hit the turn limit!`);
			this.tie();
			return true;
		}
		if (
			(this.turn >= 500 && this.turn % 100 === 0) || // every 100 turns past turn 500,
			(this.turn >= 900 && this.turn % 10 === 0) || // every 10 turns past turn 900,
			this.turn >= 990 // every turn past turn 990
		) {
			const turnsLeft = 1000 - this.turn;
			const turnsLeftText = (turnsLeft === 1 ? `1 turn` : `${turnsLeft} turns`);
			this.add('bigerror', `You will auto-tie if the battle doesn't end in ${turnsLeftText} (on turn 1000).`);
		}
		if (!this.ruleTable.has('endlessbattleclause')) return;
		// for now, FFA doesn't support Endless Battle Clause
		if (this.format.gameType === 'freeforall') return;
		// Are all Pokemon on every side stale, with at least one side containing an externally stale Pokemon?
		if (!stalenessBySide.every(s => !!s) || !stalenessBySide.some(s => s === 'external')) return;
		// Can both sides switch to a non-stale Pokemon?
		const canSwitch = [];
		for (const [i, trapped] of trappedBySide.entries()) {
			canSwitch[i] = false;
			if (trapped) break;
			const side = this.sides[i];
			for (const pokemon of side.pokemon) {
				if (!pokemon.fainted && !(pokemon.volatileStaleness || pokemon.staleness)) {
					canSwitch[i] = true;
					break;
				}
			}
		}
		if (canSwitch.every(s => s)) return;
		// Endless Battle Clause activates - we determine the winner by looking at each side's sets.
		const losers: Side[] = [];
		for (const side of this.sides) {
			let berry = false; // Restorative Berry
			let cycle = false; // Harvest or Recycle
			for (const pokemon of side.pokemon) {
				berry = RESTORATIVE_BERRIES.has(toID(pokemon.set.item));
				if (['harvest', 'pickup'].includes(toID(pokemon.set.ability)) ||
					pokemon.set.moves.map(toID).includes('recycle' as ID)) {
					cycle = true;
				}
				if (berry && cycle) break;
			}
			if (berry && cycle) losers.push(side);
		}
		if (losers.length === 1) {
			const loser = losers[0];
			this.add('-message', `${loser.name}'s team started with the rudimentary means to perform restorative berry-cycling and thus loses.`);
			return this.win(loser.foe);
		}
		if (losers.length === this.sides.length) { this.add('-message', `Each side's team started with the rudimentary means to perform restorative berry-cycling.`); }
		return this.tie();
	}
	start() {
		// Deserialized games should use restart()
		if (this.deserialized) return;
		// need all players to start
		if (!this.sides.every(side => !!side)) throw new Error(`Missing sides: ${this.sides}`);
		if (this.started) throw new Error(`Battle already started`);
		const format = this.format;
		this.started = true;
		if (this.gameType === 'multi') {
			this.sides[1].foe = this.sides[2]!;
			this.sides[0].foe = this.sides[3]!;
			this.sides[2]!.foe = this.sides[1];
			this.sides[3]!.foe = this.sides[0];
			this.sides[1].allySide = this.sides[3]!;
			this.sides[0].allySide = this.sides[2]!;
			this.sides[2]!.allySide = this.sides[0];
			this.sides[3]!.allySide = this.sides[1];
			// sync side conditions
			this.sides[2]!.sideConditions = this.sides[0].sideConditions;
			this.sides[3]!.sideConditions = this.sides[1].sideConditions;
		} else {
			this.sides[1].foe = this.sides[0];
			this.sides[0].foe = this.sides[1];
			if (this.sides.length > 2) { // ffa
				this.sides[2]!.foe = this.sides[3]!;
				this.sides[3]!.foe = this.sides[2]!;
			}
		}
		this.add('gen', this.gen);
		this.add('tier', format.name);
		if (this.rated) {
			if (this.rated === 'Rated battle') this.rated = true;
			this.add('rated', typeof this.rated === 'string' ? this.rated : '');
		}
		// Emitted unconditionally (not tucked inside a specific ruleset's onBegin) so it
		// fires the same way regardless of which rules are active - only gated on the
		// 'bestof' value-rule actually being present, so ordinary non-set battles stay silent.
		const bestOf = this.ruleTable.valueRules?.get('bestof');
		if (bestOf) this.add('gamenum', this.gameNumber, bestOf, this.p1wins, this.p2wins);
		format.onBegin?.call(this);
		for (const rule of this.ruleTable.keys()) {
			if ('+*-!'.includes(rule.charAt(0))) continue;
			const subFormat = this.dex.formats.get(rule);
			subFormat.onBegin?.call(this);
		}
		if (this.sides.some(side => !side.pokemon[0])) { throw new Error('Battle not started: A player has an empty team.'); }
		if (this.debugMode) { this.checkEVBalance(); }
		if (format.customRules) {
			const plural = format.customRules.length === 1 ? '' : 's';
			const open = format.customRules.length <= 5 ? ' open' : '';
			this.add(`raw|<div class="infobox"><details class="readmore"${open}><summary><strong>${format.customRules.length} custom rule${plural}:</strong></summary> ${format.customRules.join(', ')}</details></div>`);
		}
		this.runPickTeam();
		this.queue.addChoice({ choice: 'start' });
		this.midTurn = true;
		if (!this.requestState) this.turnLoop();
	}
	restart(send?: (type: string, data: string | string[]) => void) {
		if (!this.deserialized) throw new Error('Attempt to restart a battle which has not been deserialized');
		(this as any).send = send;
	}
	runPickTeam() {
		// onTeamPreview handlers are expected to show full teams to all active sides,
		// and send a 'teampreview' request for players to pick their leads / team order.
		this.format.onTeamPreview?.call(this);
		for (const rule of this.ruleTable.keys()) {
			if ('+*-!'.includes(rule.charAt(0))) continue;
			const subFormat = this.dex.formats.get(rule);
			subFormat.onTeamPreview?.call(this);
		}
		if (this.requestState === 'teampreview') { return; }
		if (this.ruleTable.pickedTeamSize) {
			// There was no onTeamPreview handler (e.g. Team Preview rule missing).
			// Players must still pick their own Pokémon, so we show them privately.
			this.add('clearpoke');
			for (const pokemon of this.getAllPokemon()) {
				// Still need to hide these formes since they change on battle start
				const details = pokemon.details.replace(', shiny', '')
					.replace(/(Zacian|Zamazenta)(?!-Crowned)/g, '$1-*')
					.replace(/(Xerneas)(-[a-zA-Z?-]+)?/g, '$1-*');
				const itemName = pokemon.item ? this.dex.items.get(pokemon.item).name : '';
				this.addSplit(pokemon.side.id, ['poke', pokemon.side.id, details, itemName], ['poke', pokemon.side.id, details, itemName]);
			}
			this.makeRequest('teampreview');
		}
	}
	checkEVBalance() {
		let limitedJVs: boolean | null = null;
		for (const side of this.sides) {
			const sideLimitedJVs = !side.pokemon.some(pokemon => {
				const set: any = pokemon.set as any;
				const jvs = (set && set.jvs) ? set.jvs : {};
				let total = 0;
				for (const s of ['hp','atk','def','spa','spd','spe']) total += (jvs[s] || 0);
				return total > 130;
			});
			if (limitedJVs === null) { limitedJVs = sideLimitedJVs; } 
			else if (limitedJVs !== sideLimitedJVs) { this.add('bigerror', "Warning: One player isn't adhering to a 130 JV limit, and the other player is."); }
		}
	}
	boost(boost: SparseBoostsTable, target: Pokemon | null = null, source: Pokemon | null = null, effect: Effect | null = null, isSecondary = false, isSelf = false) {
		if (this.event) {
			target ||= this.event.target;
			source ||= this.event.source;
			effect ||= this.effect;
		}
		if (!target?.hp) return 0;
		if (!target.isActive) return false;
		if (!target.side.foePokemonLeft()) return false;
		boost = this.runEvent('ChangeBoost', target, source, effect, { ...boost });
		boost = target.getCappedBoost(boost);
		boost = this.runEvent('TryBoost', target, source, effect, { ...boost });
		let success = null;
		let boosted = isSecondary;
		let boostName: BoostID;
		for (boostName in boost) {
			const currentBoost: SparseBoostsTable = { [boostName]: boost[boostName], };
			let boostBy = target.boostBy(currentBoost);
			let msg = '-boost';
			const min = boostName === 'crit' ? -4 : -6;
			if (boost[boostName]! < 0 || target.boosts[boostName] === min) {
				msg = '-unboost';
				boostBy = -boostBy;
			}
			if (boostBy) {
				success = true;
				switch (effect?.id) {
				case 'bellydrum':
					this.add('-setboost', target, 'atk', target.boosts['atk'], '[from] ' + effect.fullname);
					break;
				case 'zpower':
					this.add(msg, target, boostName, boostBy, '[zeffect]');
					break;
				default:
					if (!effect) break;
					if (effect.effectType === 'Move') { this.add(msg, target, boostName, boostBy); } 
					else if (effect.effectType === 'Item') { this.add(msg, target, boostName, boostBy, '[from] item: ' + effect.name); } 
					else {
						if (effect.effectType === 'Ability' && !boosted) {
							this.add('-ability', target, effect.name, 'boost');
							boosted = true;
						}
						this.add(msg, target, boostName, boostBy);
					}
					break;
				}
				this.runEvent('AfterEachBoost', target, source, effect, currentBoost);
			} else if (effect?.effectType === 'Ability') { if (isSecondary || isSelf) this.add(msg, target, boostName, boostBy); } 
			else if (!isSecondary && !isSelf) { this.add(msg, target, boostName, boostBy); }
		}
		this.runEvent('AfterBoost', target, source, effect, boost);
		if (success) {
			if (Object.values(boost).some(x => x > 0)) target.statsRaisedThisTurn = true;
			if (Object.values(boost).some(x => x < 0)) target.statsLoweredThisTurn = true;
		}
		return success;
	}
	spreadDamage(
		damage: SpreadMoveDamage, targetArray: (false | Pokemon | null)[] | null = null,
		source: Pokemon | null = null, effect: 'drain' | 'recoil' | Effect | null = null, instafaint = false
	) {
		if (!targetArray) return [0];
		const retVals: (number | false | undefined)[] = [];
		if (typeof effect === 'string' || !effect) effect = this.dex.conditions.getByID((effect || '') as ID);
		for (const [i, curDamage] of damage.entries()) {
			const target = targetArray[i];
			let targetDamage = curDamage;
			if (!(targetDamage || targetDamage === 0)) {
				retVals[i] = targetDamage;
				continue;
			}
			if (!target || !target.hp) {
				retVals[i] = 0;
				continue;
			}
			if (!target.isActive) {
				retVals[i] = false;
				continue;
			}
			if (targetDamage !== 0) targetDamage = this.clampIntRange(targetDamage, 1);
			if (effect.id !== 'struggle-recoil') { // Struggle recoil is not affected by effects
				if (effect.effectType === 'Weather' && !target.runStatusImmunity(effect.id)) {
					this.debug('weather immunity');
					retVals[i] = 0;
					continue;
				}
				targetDamage = this.runEvent('Damage', target, source, effect, targetDamage, true);
				if (!(targetDamage || targetDamage === 0)) {
					this.debug('damage event failed');
					retVals[i] = curDamage === true ? undefined : targetDamage;
					continue;
				}
			}
			if (targetDamage !== 0) targetDamage = this.clampIntRange(targetDamage, 1);
			retVals[i] = targetDamage = target.damage(targetDamage, source, effect);
			if (targetDamage !== 0) target.hurtThisTurn = target.hp;
			if (source && effect.effectType === 'Move') source.lastDamage = targetDamage;
			const name = effect.fullname === 'tox' ? 'psn' : effect.fullname;
			switch (effect.id) {
			case 'partiallytrapped':
				this.add('-damage', target, target.getHealth, '[from] ' + target.volatiles['partiallytrapped'].sourceEffect.fullname, '[partiallytrapped]');
				break;
			case 'powder':
				this.add('-damage', target, target.getHealth, '[silent]');
				break;
			case 'confused':
				this.add('-damage', target, target.getHealth, '[from] confusion');
				break;
			default:
				if (effect.effectType === 'Move' || !name) { this.add('-damage', target, target.getHealth); } 
				else if (source && (source !== target || effect.effectType === 'Ability')) { this.add('-damage', target, target.getHealth, `[from] ${name}`, `[of] ${source}`); } 
				else { this.add('-damage', target, target.getHealth, `[from] ${name}`); }
				break;
			}
			if (targetDamage && effect.effectType === 'Move') {
				if (effect.drain && source) {
					const amount = Math.round(targetDamage * effect.drain[0] / effect.drain[1]);
					this.heal(amount, source, target, 'drain');
				}
			}
		}
		if (instafaint) {
			for (const [i, target] of targetArray.entries()) {
				if (!retVals[i] || !target) continue;
				if (target.hp <= 0) {
					this.debug(`instafaint: ${this.faintQueue.map(entry => entry.target.name)}`);
					this.faintMessages(true);
				}
			}
		}
		return retVals;
	}
	damage(
		damage: number, target: Pokemon | null = null, source: Pokemon | null = null,
		effect: 'drain' | 'recoil' | Effect | null = null, instafaint = false
	) {
		if (this.event) {
			target ||= this.event.target;
			source ||= this.event.source;
			effect ||= this.effect;
		}
		return this.spreadDamage([damage], [target], source, effect, instafaint)[0];
	}
	directDamage(damage: number, target?: Pokemon, source: Pokemon | null = null, effect: Effect | null = null) {
		if (this.event) {
			target ||= this.event.target;
			source ||= this.event.source;
			effect ||= this.effect;
		}
		if (!target?.hp) return 0;
		if (!damage) return 0;
		damage = this.clampIntRange(damage, 1);
		if (typeof effect === 'string' || !effect) effect = this.dex.conditions.getByID((effect || '') as ID);
		// In Gen 1 BUT NOT STADIUM, Substitute also takes confusion and HJK recoil damage
		damage = target.damage(damage, source, effect);
		switch (effect.id) {
		case 'strugglerecoil':
			this.add('-damage', target, target.getHealth, '[from] recoil');
			break;
		case 'confusion':
			this.add('-damage', target, target.getHealth, '[from] confusion');
			break;
		default:
			this.add('-damage', target, target.getHealth);
			break;
		}
		if (target.fainted) this.faint(target);
		return damage;
	}
	//region Healing
	heal(damage: number, target?: Pokemon, source: Pokemon | null = null, effect: 'drain' | Effect | null = null) {
		if (this.event) {
			target ||= this.event.target;
			source ||= this.event.source;
			effect ||= this.effect;
		}
		if (effect === 'drain') effect = this.dex.conditions.getByID(effect as ID);
		// Affinity/Aversion also affects healing, not just damage
		if (source && effect && effect.effectType === 'Move' && (effect as Move).flags) {
			const flagAffinityModifier = this.actions.getFlagAffinityModifier(source, (effect as Move).flags);
			if (flagAffinityModifier !== 1) { damage = this.modify(damage, flagAffinityModifier); }
		}
		if (damage && damage <= 1) damage = 1;
		damage = this.trunc(damage);
		// for things like Liquid Ooze, the Heal event still happens when nothing is healed.
		damage = this.runEvent('TryHeal', target, source, effect, damage);
		if (!damage) return damage;
		if (!target?.hp) return false;
		if (!target.isActive) return false;
		if (target.hp >= target.maxhp) return false;
		const finalDamage = target.heal(damage, source, effect);
		switch (effect?.id) {
		case 'leechseed':
		case 'rest':
		case 'roomservice':
			this.add('-heal', target, target.getHealth, '[silent]');
			break;
		case 'drain':
			this.add('-heal', target, target.getHealth, '[from] drain', `[of] ${source}`);
			break;
		case 'wish':
			break;
		case 'zpower':
			this.add('-heal', target, target.getHealth, '[zeffect]');
			break;
		case 'healer': // announced once by the ability itself
			this.add('-heal', target, target.getHealth);
			break;
		default:
			if (!effect) break;
			if (effect.effectType === 'Move') { this.add('-heal', target, target.getHealth); } 
			else if (source && source !== target) { this.add('-heal', target, target.getHealth, `[from] ${effect.fullname}`, `[of] ${source}`); } 
			else { this.add('-heal', target, target.getHealth, `[from] ${effect.fullname}`); }
			break;
		}
		this.runEvent('Heal', target, source, effect, finalDamage);
		return finalDamage;
	}
	healOrDefer(damage: number, target?: Pokemon, source: Pokemon | null = null, effect: 'drain' | Effect | null = null) {
		if (this.event) {
			target ||= this.event.target;
			source ||= this.event.source;
			effect ||= this.effect;
		}
		const wasFull = !!target?.hp && target.hp >= target.maxhp;
		const result = this.heal(damage, target, source, effect);
		if (!result && wasFull && target) this.deferHeal(target);
		return result;
	}
	deferHeal(target: Pokemon) {
		if (!this.effect || !this.effectState) return;
		this.residualHealRetries.push({ effect: this.effect, state: this.effectState, target });
	}
	abilityImmuneMessage(target: Pokemon, move: ActiveMove, abilityName: string, trigger: { kind: 'type' | 'flag', label: string }) {
		const moveFlags = Object.keys(move.flags || {}).filter(f => (move.flags as any)[f]);
		const targetTypes = target.getTypes();
		const header = [
			move.name, move.type, move.type2 || '', moveDisplayCategory(move), moveFlags.join(','),
			target.name, target.species.name, targetTypes[0] || '', targetTypes[1] || '', -99,
		].join('~');
		const entry = [
			trigger.kind, trigger.label, abilityName, 0,
			`ABILITY_IMMUNE:${abilityName}:${trigger.label}:${trigger.kind}`, '1', '',
		].join('~');
		this.add(
			'-resisted', target, "It doesn't affect [POKEMON]...",
			`[from] ability:${abilityName}`, '[chain] ' + header + '##' + entry
		);
	}
	itemImmuneMessage(target: Pokemon, move: ActiveMove, itemName: string, trigger: { kind: 'type' | 'flag', label: string }) {
		const moveFlags = Object.keys(move.flags || {}).filter(f => (move.flags as any)[f]);
		const targetTypes = target.getTypes();
		const header = [
			move.name, move.type, move.type2 || '', moveDisplayCategory(move), moveFlags.join(','),
			target.name, target.species.name, targetTypes[0] || '', targetTypes[1] || '', -99,
		].join('~');
		const entry = [trigger.kind, trigger.label, itemName, 0, `ITEM_IMMUNE:${itemName}:${trigger.label}:${trigger.kind}`, '1', ''].join('~');
		this.add('-resisted', target, "It doesn't affect [POKEMON]...", `[from] item: ${itemName}`, '[chain] ' + header + '##' + entry);
	}
	flagImmuneMessage(target: Pokemon, move: ActiveMove, flag: string, defendingType: string) {
		const moveFlags = Object.keys(move.flags || {}).filter(f => (move.flags as any)[f]);
		const targetTypes = target.getTypes();
		const header = [
			move.name, move.type, move.type2 || '', moveDisplayCategory(move), moveFlags.join(','),
			target.name, target.species.name, targetTypes[0] || '', targetTypes[1] || '', -99,
		].join('~');
		const entry = ['flag', flag, defendingType, 0, '', '1'].join('~');
		this.add('-resisted', target, "It doesn't affect [POKEMON]...", '[chain] ' + header + '##' + entry);
	}
	registerAbilityImmunityBypass(move: ActiveMove, type: string, abilityName: string) {
		const bypasses = ((move as any).abilityImmunityBypasses ??= []) as { type: string, abilityName: string }[];
		if (!bypasses.some(b => b.type === type && b.abilityName === abilityName)) bypasses.push({ type, abilityName });
	}
	// Companion-proc helpers: a Pokemon's other ability still fires its own reaction when this
	// one's immunity blocks the move that would have triggered it.
	triggerGaleforce(pokemon: Pokemon) { this.field.setWeather('turbulentwinds'); }
	triggerWindPower(pokemon: Pokemon) {
		pokemon.addVolatile('charge');
		this.boost({ spa: 1 }, pokemon, pokemon, this.dex.abilities.get('windpower'));
	}
	triggerRattled(pokemon: Pokemon) { this.boost({ spe: 1 }, pokemon); }
	triggerPressurizedCell(pokemon: Pokemon) {
		this.add('-activate', pokemon, 'ability: Pressurized Cell');
		this.actions.useMove('pressurizedcell', pokemon, { sourceEffect: this.dex.abilities.get('pressurizedcell') });
	}
	triggerFlareBoost(pokemon: Pokemon) { this.boost({ spa: 1, spe: 1 }, pokemon, pokemon); }
	triggerThermalExchange(pokemon: Pokemon) { this.boost({ atk: 1 }, pokemon); }
	triggerSteamEngine(pokemon: Pokemon) { this.boost({ spe: 6 }, pokemon); }
	// Reapplies grounded entry hazards to a Pokemon that just became grounded mid-battle (losing
	// airborne-ness), as if it had just switched in.
	applyGroundedHazards(pokemon: Pokemon) {
		const side = pokemon.side;
		if (side.sideConditions['stickyweb']) {
			if (!pokemon.hasItem('heavydutyboots')) {
				this.add('-activate', pokemon, 'move: Sticky Web');
				this.boost({ spe: -1 }, pokemon, side.foe.active[0], this.dex.getActiveMove('stickyweb'));
			}
		}
		if (side.sideConditions['spikes']) {
			if (!pokemon.hasItem('heavydutyboots') && !pokemon.hasType('Bug')) {
				const layers = side.sideConditions['spikes'].layers;
				const damageAmounts = [0, 3, 4, 6]; // 1/8, 1/6, 1/4
				this.damage(damageAmounts[layers] * pokemon.maxhp / 24, pokemon, pokemon, this.dex.conditions.get('spikes'));
			}
		}
		if (side.sideConditions['toxicspikes']) {
			if (pokemon.hasType('Poison')) {
				this.add('-sideend', side, 'move: Toxic Spikes', `[of] ${pokemon}`);
				side.removeSideCondition('toxicspikes');
			} else if (!pokemon.hasType('Steel') && !pokemon.hasItem('heavydutyboots') && !pokemon.hasType('Bug')) {
				const layers = side.sideConditions['toxicspikes'].layers;
				if (layers >= 2) { pokemon.trySetStatus('tox', side.foe.active[0]); }
				else { pokemon.trySetStatus('psn', side.foe.active[0]); }
			}
		}
		if (side.sideConditions['caltrops']) {
			if (!pokemon.hasItem('heavydutyboots')) {
				const layers = side.sideConditions['caltrops'].layers || 1;
				const damageAmounts = [0, 3, 4, 6]; // 1/8, 1/6, 1/4
				this.damage(damageAmounts[layers] * pokemon.maxhp / 24, pokemon, pokemon, this.dex.conditions.get('caltrops'));
			}
		}
	}
	// Tells clients when a holder's item charge changes (state only, never the item) so the hover tooltip can show a pip.
	syncItemCharges() {
		for (const side of this.sides) {
			for (const pokemon of side.active) {
				if (!pokemon || pokemon.fainted) continue;
				const state = pokemon.getItemChargeState();
				const info = state === null ? '' : pokemon.getItemChargeInfo();
				const signature = state === null ? '' : `${pokemon.item}:${state ? 1 : 0}:${info}`;
				if (signature === pokemon.itemChargeSent) continue;
				pokemon.itemChargeSent = signature;
				if (info) { this.add('-itemcharge', pokemon, '0', info); }
				else { this.add('-itemcharge', pokemon, state === null ? '-' : state ? '1' : '0'); }
			}
		}
	}
	// Tells clients when a holder's tracked ability charge (e.g. Slow Start's counter) changes, so the hover tooltip can show a pip.
	syncAbilityCharges() {
		for (const side of this.sides) {
			for (const pokemon of side.active) {
				if (!pokemon || pokemon.fainted) continue;
				const slot = pokemon.getAbilityChargeSlot();
				const info = slot === null ? '' : pokemon.getAbilityChargeInfo();
				const signature = slot === null ? '' : `${pokemon.getAbility(slot).id}:${info}`;
				if (signature === pokemon.abilityChargeSent) continue;
				pokemon.abilityChargeSent = signature;
				if (info) { this.add('-abilitycharge', pokemon, pokemon.getAbility(slot!).id, info); }
				else { this.add('-abilitycharge', pokemon, '-'); }
			}
		}
	}
	registerEffectivenessNote(move: ActiveMove, type: string, sourceName: string, mod: number) {
		const notes = ((move as any).effectivenessNotes ??= []) as { type: string, sourceName: string, mod: number }[];
		if (!notes.some(n => n.type === type && n.sourceName === sourceName)) notes.push({ type, sourceName, mod });
	}
	chain(previousMod: number | number[], nextMod: number | number[]) {
		// previousMod or nextMod can be either a number or an array [numerator, denominator]
		if (Array.isArray(previousMod)) { previousMod = this.trunc(previousMod[0] * 4096 / previousMod[1]); } 
		else { previousMod = this.trunc(previousMod * 4096); }
		if (Array.isArray(nextMod)) { nextMod = this.trunc(nextMod[0] * 4096 / nextMod[1]); } 
		else { nextMod = this.trunc(nextMod * 4096); }
		return ((previousMod * nextMod + 2048) >> 12) / 4096; // M'' = ((M * M') + 0x800) >> 12
	}
	chainModify(numerator: number | number[], denominator = 1) {
		const previousMod = this.trunc(this.event.modifier * 4096);
		if (Array.isArray(numerator)) {
			denominator = numerator[1];
			numerator = numerator[0];
		}
		const nextMod = this.trunc(numerator * 4096 / denominator);
		this.event.modifier = ((previousMod * nextMod + 2048) >> 12) / 4096;
	}
	modify(value: number, numerator: number | number[], denominator = 1) {
		// You can also use:
		// modify(value, [numerator, denominator])
		// modify(value, fraction) - assuming you trust JavaScript's floating-point handler
		if (Array.isArray(numerator)) {
			denominator = numerator[1];
			numerator = numerator[0];
		}
		const tr = this.trunc;
		const modifier = tr(numerator * 4096 / denominator);
		return tr((tr(value * modifier) + 2048 - 1) / 4096);
	}
	normalizeJVs(set: PokemonSet) {
		const anySet = set as any;
		if (!anySet.jvs) anySet.jvs = {};
		const jvs = anySet.jvs as Partial<StatsTable>;
		// If someone sends EVs but not JVs, try to interpret them safely:
		// - If EV values look like JVs (<=64 per stat and <=130 total), treat as JVs
		// - Otherwise convert EVs -> JVs using floor(EV/4)
		if (Object.keys(jvs).length === 0 && anySet.evs) {
			const evs = anySet.evs as Partial<StatsTable>;
			let evTotal = 0;
			let evLooksLikeJV = true;
			for (const s of ['hp', 'atk', 'def', 'spa', 'spd', 'spe'] as const) {
				const v = (evs[s] ?? 0) | 0;
				evTotal += v;
				if (v > 64) evLooksLikeJV = false;
			}
			if (evTotal > 130) evLooksLikeJV = false;
			for (const s of ['hp', 'atk', 'def', 'spa', 'spd', 'spe'] as const) {
				const ev = (evs[s] ?? 0) | 0;
				jvs[s] = evLooksLikeJV ? ev : Math.floor(ev / 4);
			}
		}
		for (const s of ['hp', 'atk', 'def', 'spa', 'spd', 'spe'] as const) { if (jvs[s] === undefined) jvs[s] = 0; }
		for (const s of ['hp', 'atk', 'def', 'spa', 'spd', 'spe'] as const) {
			let v = (jvs[s] ?? 0) | 0;
			if (v < 0) v = 0;
			if (v > 64) v = 64;
			jvs[s] = v;
		}
		let total = 0;
		for (const s of ['hp', 'atk', 'def', 'spa', 'spd', 'spe'] as const) { total += jvs[s]!; }
		while (total > 130) {
			let reduced = false;
			for (const s of ['hp', 'atk', 'def', 'spa', 'spd', 'spe'] as const) {
				if (total <= 130) break;
				if (jvs[s]! > 0) {
					jvs[s]!--;
					total--;
					reduced = true;
				}
			}
			if (!reduced) break;
		}
	}
	//region AbilitySet + Size 
	normalizeAbilitySetAndSize(set: PokemonSet) {
		const anySet = set as any;
		//   abilitySet 1 = abilities 0/1
		//   abilitySet 2 = abilities H/S
		const abilitySet = (anySet.abilitySet === 2 || anySet.abilitySet === '2') ? 2 : 1;
		const species = this.dex.species.get(anySet.species || anySet.name);
		const abilTable: any = (species && species.abilities) ? species.abilities : {};
		function clean(x: any) {
			if (!x) return '';
			if (typeof x !== 'string') return '';
			if (x === 'None') return '';
			return x;
		}
		const set1 = [clean(abilTable['0']), clean(abilTable['1'])].filter(Boolean);
		const set2 = [clean(abilTable['H']), clean(abilTable['S'])].filter(Boolean);
		const hasSet2 = set2.length > 0;
		const chosenSet = (abilitySet === 2 && hasSet2) ? set2 : set1;
		if ('abilitySet' in anySet) {
			anySet.abilitySet = (abilitySet === 2 && hasSet2) ? 2 : 1;
			anySet.ability = chosenSet[0] || '';
			anySet.ability2 = chosenSet[1] || '';
		} else { if (anySet.ability2 === undefined) anySet.ability2 = ''; } // Even without abilitySet, ensure ability2 exists so dual-ability code never sees undefined
		const sz = anySet.size;
		if (sz === undefined || sz === null || sz === '') { anySet.size = 'M'; } 
		else if (!['XS', 'S', 'M', 'L', 'XL'].includes(sz)) { anySet.size = 'M'; }
	}
	spreadModify(baseStats: StatsTable, set: PokemonSet): StatsTable {
		const modStats: StatsTable = { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
		for (const statName in baseStats) { modStats[statName as StatID] = this.statModify(baseStats, set, statName as StatID); }
		return modStats;
	}
	statModify(baseStats: StatsTable, set: PokemonSet, statName: StatID): number {
		const tr = this.trunc;
		this.normalizeJVs(set);
		const jvs = ((set as any).jvs || {}) as Partial<StatsTable>;
		let jv = (jvs as any)[statName] || 0;
		jv = this.clampIntRange(jv | 0, 0, 64);
		// No IVs system: treat IVs as maxed for stat calculation
		let iv = 31;
		let stat = baseStats[statName];
		if (statName === 'hp') {
			const hp = tr(tr(2 * stat + iv + 100) * set.level / 100 + 10);
			return hp + jv;
		}
		stat = tr(tr(2 * stat + iv) * set.level / 100 + 5);
		const nature = this.dex.natures.get(set.nature);
		if (nature.plus === statName) {
			stat = this.ruleTable.has('overflowstatmod') ? Math.min(stat, 595) : stat;
			stat = tr(tr(stat * 110, 16) / 100);
		} else if (nature.minus === statName) {
			stat = this.ruleTable.has('overflowstatmod') ? Math.min(stat, 728) : stat;
			stat = tr(tr(stat * 90, 16) / 100);
		}
		return stat + jv;
	}
	finalModify(relayVar: number) {
		relayVar = this.modify(relayVar, this.event.modifier);
		this.event.modifier = 1;
		return relayVar;
	}
	getCategory(move: string | Move) { return this.dex.moves.get(move).category || 'Physical'; }
	randomizer(baseDamage: number) {
		const tr = this.trunc;
		return tr(tr(baseDamage * (100 - this.random(16))) / 100);
	}
	// Returns whether a proposed target for a move is valid.
	validTargetLoc(targetLoc: number, source: Pokemon, targetType: string) {
		if (targetLoc === 0) return true;
		const numSlots = this.activePerHalf;
		const sourceLoc = source.getLocOf(source);
		if (Math.abs(targetLoc) > numSlots) return false;
		const isSelf = (sourceLoc === targetLoc);
		const isFoe = (this.gameType === 'freeforall' ? !isSelf : targetLoc > 0);
		const acrossFromTargetLoc = -(numSlots + 1 - targetLoc);
		const isAdjacent = (targetLoc > 0 ?
			Math.abs(acrossFromTargetLoc - sourceLoc) <= 1 :
			Math.abs(targetLoc - sourceLoc) === 1);
		if (this.gameType === 'freeforall' && targetType === 'adjacentAlly') {
			// moves targeting one ally can instead target foes in Battle Royal
			return isAdjacent;
		}
		switch (targetType) {
		case 'randomNormal':
		case 'scripted':
		case 'normal':
			return isAdjacent;
		case 'adjacentAlly':
			return isAdjacent && !isFoe;
		case 'adjacentAllyOrSelf':
			return isAdjacent && !isFoe || isSelf;
		case 'adjacentFoe':
			return isAdjacent && isFoe;
		case 'any':
			return !isSelf;
		}
		return false;
	}
	validTarget(target: Pokemon, source: Pokemon, targetType: string) { return this.validTargetLoc(source.getLocOf(target), source, targetType); }
	getTarget(pokemon: Pokemon, move: string | Move, targetLoc: number, originalTarget?: Pokemon) {
		move = this.dex.moves.get(move);
		let tracksTarget = move.tracksTarget;
		if (pokemon.hasAbility(['stalwart', 'propellertail', 'aromaveil'])) { tracksTarget = true; }
		if (tracksTarget && originalTarget?.isActive) { return originalTarget; } 
		// banning Dragon Darts from directly targeting itself is done in side.ts, but Dragon Darts can target itself if Ally Switch is used afterwards
		if (move.smartTarget) {
			const curTarget = pokemon.getAtLoc(targetLoc);
			return curTarget && !curTarget.fainted ? curTarget : this.getRandomTarget(pokemon, move);
		}
		const selfLoc = pokemon.getLocOf(pokemon);
		if (['adjacentAlly', 'any', 'normal'].includes(move.target) && targetLoc === selfLoc && !pokemon.volatiles['twoturnmove'] && !pokemon.volatiles['iceball'] && !pokemon.volatiles['rollout']) { return move.flags['futuremove'] ? pokemon : null; }
		if (move.target !== 'randomNormal' && this.validTargetLoc(targetLoc, pokemon, move.target)) {
			const target = pokemon.getAtLoc(targetLoc);
			if (target?.fainted) {
				if (this.gameType === 'freeforall') { return target; } // Target is a fainted opponent in a free-for-all battle; attack shouldn't retarget
				if (target.isAlly(pokemon)) {
					if (move.target === 'adjacentAllyOrSelf') { return pokemon; }
					// Target is a fainted ally: attack shouldn't retarget
					return target;
				}
			}
			if (target && !target.fainted) { return target; } // Target is unfainted: use selected target location
			// Chosen target not valid, retarget randomly with getRandomTarget
		}
		return this.getRandomTarget(pokemon, move);
	}
	getRandomTarget(pokemon: Pokemon, move: string | Move) {
		// A move was used without a chosen target
		// For instance: Metronome chooses Ice Beam. Since the user didn't choose a target when choosing Metronome, Ice Beam's target must be chosen randomly.
		// The target is chosen randomly from possible targets, EXCEPT that moves that can target either allies or foes will only target foes when used without an explicit target.
		move = this.dex.moves.get(move);
		if (['self', 'all', 'allySide', 'allyTeam', 'adjacentAllyOrSelf'].includes(move.target)) { return pokemon; } 
		else if (move.target === 'adjacentAlly') {
			if (this.gameType === 'singles') return null;
			const adjacentAllies = pokemon.adjacentAllies();
			return adjacentAllies.length ? this.sample(adjacentAllies) : null;
		}
		if (this.gameType === 'singles') return pokemon.side.foe.active[0];
		if (this.activePerHalf > 2) {
			if (move.target === 'adjacentFoe' || move.target === 'normal' || move.target === 'randomNormal') {
				// even if a move can target an ally, auto-resolution will never make it target an ally
				// i.e. if both your opponents faint before you use Flamethrower, it will fail instead of targeting your ally
				const adjacentFoes = pokemon.adjacentFoes();
				if (adjacentFoes.length) return this.sample(adjacentFoes);
				// no valid target at all, return slot directly across for any possible redirection
				return pokemon.side.foe.active[pokemon.side.foe.active.length - 1 - pokemon.position];
			}
		}
		return pokemon.side.randomFoe() || pokemon.side.foe.active[0];
	}
	checkFainted() {
		for (const side of this.sides) {
			for (const pokemon of side.active) {
				if (pokemon && pokemon.fainted) {
					pokemon.status = 'fnt' as ID;
					pokemon.switchFlag = true;
				}
			}
		}
	}
	faintMessages(lastFirst = false, forceCheck = false, checkWin = true) {
		if (this.ended) return;
		const length = this.faintQueue.length;
		if (!length) {
			if (forceCheck && this.checkWin()) return true;
			return false;
		}
		if (lastFirst) {
			this.faintQueue.unshift(this.faintQueue[this.faintQueue.length - 1]);
			this.faintQueue.pop();
		}
		let faintQueueLeft, faintData;
		while (this.faintQueue.length) {
			faintQueueLeft = this.faintQueue.length;
			faintData = this.faintQueue.shift()!;
			const pokemon: Pokemon = faintData.target;
			if (!pokemon.fainted && this.runEvent('BeforeFaint', pokemon, faintData.source, faintData.effect)) {
				if (!pokemon.isActive) { this.add('message', `${pokemon.name} was killed by ${pokemon.side.name}!`); } 
				else { this.add('faint', pokemon); }
				if (pokemon.side.pokemonLeft) pokemon.side.pokemonLeft--;
				if (pokemon.side.totalFainted < 100) pokemon.side.totalFainted++;
				this.runEvent('Faint', pokemon, faintData.source, faintData.effect);
				for (const slot of (pokemon as any).getAbilitySlots()) {
					if (!slot.state) continue;
					this.singleEvent('End', slot.effect, slot.state, pokemon);
				}
				this.singleEvent('End', pokemon.getItem(), pokemon.itemState, pokemon);
				if (pokemon.formeRegression && !pokemon.transformed) { // before clearing volatiles
					pokemon.baseSpecies = this.dex.species.get(pokemon.set.species || pokemon.set.name);
					pokemon.baseAbility1 = toID(pokemon.set.ability);
					pokemon.baseAbility2 = toID(pokemon.set.ability2);
				}
				pokemon.clearVolatile(false);
				pokemon.fainted = true;
				pokemon.illusion = null;
				pokemon.isActive = false;
				pokemon.isStarted = false;
				const p = pokemon as any;
				if (p.preTeraState) {
					const s = p.preTeraState;
					if (s.types) p.types = s.types;
					p.addedType = s.addedType;
					p.knownType = s.knownType;
					p.apparentType = s.apparentType;
					delete p.preTeraState;
				}
				delete p.terastallized;
				if (pokemon.formeRegression) { // after clearing volatiles
					pokemon.details = pokemon.getUpdatedDetails();
					this.add('detailschange', pokemon, pokemon.details, '[silent]');
					pokemon.updateMaxHp();
					pokemon.formeRegression = false;
				}
				pokemon.side.faintedThisTurn = pokemon;
				if (this.faintQueue.length >= faintQueueLeft) checkWin = true;
			}
		}
		// Marks switchFlag on anything that just fainted above - without this, .fainted gets set
		// but nothing ever tells the switch-request logic in the main action loop that a
		// replacement is needed, and the empty slot just sits there for the rest of the battle.
		this.checkFainted();
		if (checkWin && this.checkWin(faintData)) return true;
		if (faintData && length) { this.runEvent('AfterFaint', faintData.target, faintData.source, faintData.effect, length); }
		return false;
	}
	checkWin(faintData?: Battle['faintQueue'][0]) {
		if (this.sides.every(side => !side.pokemonLeft)) {
			this.win(faintData ? faintData.target.side : null);
			return true;
		}
		for (const side of this.sides) {
			if (!side.foePokemonLeft()) {
				this.win(side);
				return true;
			}
		}
	}
	getActionSpeed(action: AnyObject) {
		if (action.choice === 'guard') {
			const guardMove = action.pokemon.getGuardActionMove();
			let priority = guardMove ? guardMove.priority : 0;
			if (guardMove) {
				// Separate from 'ModifyPriority' (which is for real move choices) so an ability like
				// this can't also accidentally boost the user's regular moves.
				priority = this.singleEvent('ModifyGuardActionPriority', guardMove, null, action.pokemon, null, null, priority);
				priority = this.runEvent('ModifyGuardActionPriority', action.pokemon, null, guardMove, priority);
			}
			action.priority = priority;
			if (guardMove) {
				action.moveid = guardMove.id;
				action.move = guardMove;
			}
		}
		if (action.choice === 'move') {
			let move = action.move;
			// take priority from the base move, so abilities like Prankster only apply once (instead of compounding every time `getActionSpeed` is called)
			let priority = this.dex.moves.get(move.id).priority;
			// Grassy Glide priority
			priority = this.singleEvent('ModifyPriority', move, null, action.pokemon, null, null, priority);
			priority = this.runEvent('ModifyPriority', action.pokemon, null, move, priority);
			action.priority = priority + action.fractionalPriority;
			// Quick Guard blocks moves with artificially enhanced priority.
			action.move.priority = priority;
		}
		if (!action.pokemon) { action.speed = 1; } 
		else { action.speed = action.pokemon.getActionSpeed(); }
	}
	runAction(action: Action) {
		const pokemonOriginalHP = action.pokemon?.hp;
		let residualPokemon: (readonly [Pokemon, number])[] = [];
		// returns whether or not we ended in a callback
		switch (action.choice) {
		case 'start': {
			for (const side of this.sides) {
					const fullTeam = side.pokemon.slice();
					const selected = ((side as any).selectedPokemon || fullTeam).slice();
					(side as any).fullTeam = fullTeam;
					side.pokemon = selected;
					for (let i = 0; i < side.pokemon.length; i++) { side.pokemon[i].position = i; }
					side.pokemonLeft = side.pokemon.length;
					this.add('teamsize', side.id, fullTeam.length);
				}
			this.add('start');
			// Change Zacian/Zamazenta into their Crowned formes
			for (const pokemon of this.getAllPokemon()) {
				let rawSpecies: Species | null = null;
				if (pokemon.species.id === 'zacian' && pokemon.item === 'rustedsword') { rawSpecies = this.dex.species.get('Zacian-Crowned'); } 
				else if (pokemon.species.id === 'zamazenta' && pokemon.item === 'rustedshield') { rawSpecies = this.dex.species.get('Zamazenta-Crowned'); }
				if (!rawSpecies) continue;
				const species = pokemon.setSpecies(rawSpecies);
				if (!species) continue;
				pokemon.baseSpecies = rawSpecies;
				pokemon.details = pokemon.getUpdatedDetails();
				pokemon.maxWeaponDurability = species.weapondurability || 0;
				pokemon.weaponDurability = pokemon.maxWeaponDurability;
				pokemon.weaponRecovery = species.weaponrecovery || 0;
				const guardActionPool = (species.guardAction || []).map(toID);
				if (guardActionPool.length) { if (!guardActionPool.includes(pokemon.guardAction)) { pokemon.guardAction = guardActionPool[0]; } } 
				else { pokemon.guardAction = '' as ID; }
				pokemon.setAbility(species.abilities['0'], null, null, true, false, 1);
				if (species.abilities['1']) { pokemon.setAbility(species.abilities['1'], null, null, true, false, 2); }
				pokemon.baseAbility1 = pokemon.ability1;
				pokemon.baseAbility2 = pokemon.ability2;
				const behemothMove: { [k: string]: string } = { 'Zacian-Crowned': 'behemothblade', 'Zamazenta-Crowned': 'behemothbash', };
				const ironHead = pokemon.baseMoves.indexOf('ironhead');
				if (ironHead >= 0) {
					const move = this.dex.moves.get(behemothMove[rawSpecies.name]);
					pokemon.baseMoveSlots[ironHead] = {
						move: move.name,
						id: move.id,
						pp: move.pp,
						maxpp: move.pp,
						target: move.target,
						disabled: false,
						disabledSource: '',
						used: false,
					};
					pokemon.moveSlots = pokemon.baseMoveSlots.slice();
				}
			}
			this.format.onBattleStart?.call(this);
			for (const rule of this.ruleTable.keys()) {
				if ('+*-!'.includes(rule.charAt(0))) continue;
				const subFormat = this.dex.formats.get(rule);
				subFormat.onBattleStart?.call(this);
			}
			for (const side of this.sides) {
				for (let i = 0; i < side.active.length; i++) {
					if (!side.pokemonLeft) {
						side.active[i] = side.pokemon[i];
						if (side.active[i]) {
							side.active[i].fainted = true;
							side.active[i].hp = 0;
						}
					} else if (side.pokemon[i]) { this.actions.switchIn(side.pokemon[i], i); }
				}
				delete (side as any).selectedPokemon;
			}
			for (const pokemon of this.getAllPokemon()) { this.singleEvent('Start', this.dex.conditions.getByID(pokemon.species.id), pokemon.speciesState, pokemon); }
			this.midTurn = true;
			break;
		}
		case 'move':
			if (!action.pokemon.isActive) return false;
			if (action.pokemon.fainted) return false;
			this.actions.runMove(action.move, action.pokemon, action.targetLoc, { sourceEffect: action.sourceEffect, originalTarget: action.originalTarget, });
			break;
		case 'megaEvoX':
			this.actions.runMegaEvoX?.(action.pokemon);
			break;
		case 'megaEvoY':
			this.actions.runMegaEvoY?.(action.pokemon);
			break;
		case 'megaEvoZ':
			this.actions.runMegaEvoZ?.(action.pokemon);
			break;
		case 'megaEvoA':
			this.actions.runMegaEvoA?.(action.pokemon);
			break;
		case 'megaEvoQ':
			this.actions.runMegaEvoQ?.(action.pokemon);
			break;
		case 'terastallize': {
			const p = action.pokemon as any;
			// Snapshot original typing so we can un-tera later
			if (!p.preTeraState) {
				p.preTeraState = {
					types: Array.isArray(p.types) ? [...p.types] : undefined,
					addedType: p.addedType,
					knownType: p.knownType,
				};
			}
			this.actions.terastallize(action.pokemon);
			break;
		}
		case 'teraEmpower': {
			const pokemon = action.pokemon;
			if (!pokemon.isActive) return false;
			if (pokemon.fainted) return false;
			if (pokemon.terastallized) return false;
			const move = action.move || this.dex.getActiveMove((action as any).moveid);
			const moveid = move.id;
			if (moveid !== 'terablast' && moveid !== 'terastarstorm') return false;
			const sideAny = pokemon.side as any;
			const charge = Number(sideAny.teraCharge ?? 0);
			const max = Number(sideAny.teraChargeMax ?? 100);
			const COST = 10;
			if (charge < COST || charge >= max) return false;
			sideAny.teraCharge = Math.max(0, charge - COST);
			this.add('-message', `${pokemon.side.name} charged ${pokemon.name} with Tera energy!`);
			pokemon.addVolatile('teraempowered');
			break;
		}
		case 'guard': {
			const pokemon = action.pokemon;
			if (!pokemon.isActive) return false;
			if (pokemon.fainted) return false;
			if (!this.actions.canGuardAction(pokemon)) return false;
			this.actions.useGuardAction(pokemon);
			break;
		}
		case 'beforeTurnMove':
			if (!action.pokemon.isActive) return false;
			if (action.pokemon.fainted) return false;
			this.debug('before turn callback: ' + action.move.id);
			const target = this.getTarget(action.pokemon, action.move, action.targetLoc);
			if (!target) return false;
			if (!action.move.beforeTurnCallback) throw new Error(`beforeTurnMove has no beforeTurnCallback`);
			action.move.beforeTurnCallback.call(this, action.pokemon, target);
			break;
		case 'priorityChargeMove':
			if (!action.pokemon.isActive) return false;
			if (action.pokemon.fainted) return false;
			this.debug('priority charge callback: ' + action.move.id);
			if (!action.move.priorityChargeCallback) throw new Error(`priorityChargeMove has no priorityChargeCallback`);
			action.move.priorityChargeCallback.call(this, action.pokemon);
			break;
		case 'event':
			this.runEvent(action.event!, action.pokemon);
			break;
		case 'team':
			if (action.index === 0) { action.pokemon.side.pokemon = []; }
			action.pokemon.side.pokemon.push(action.pokemon);
			action.pokemon.position = action.index;
			// we return here because the update event would crash since there are no active pokemon yet
			return;
		case 'pass':
			return;
		case 'instaswitch':
		case 'switch':
			if (action.choice === 'switch' && action.pokemon.status) { this.singleEvent('CheckShow', this.dex.abilities.getByID('naturalcure' as ID), null, action.pokemon); }
			if (this.actions.switchIn(action.target, action.pokemon.position, action.sourceEffect) === 'pursuitfaint') { // when a pokemon faints from pursuit, the switch is cancelled
				this.hint("A Pokemon can't switch between when it runs out of HP and when it faints");
				break;
			}
			break;
		case 'revivalblessing':
			action.pokemon.side.pokemonLeft++;
			if (action.target.position < action.pokemon.side.active.length) {
				this.queue.addChoice({
					choice: 'instaswitch',
					pokemon: action.target,
					target: action.target,
				});
			}
			action.target.fainted = false;
			action.target.faintQueued = false;
			action.target.subFainted = false;
			action.target.status = '';
			action.target.hp = 1; // Needed so hp functions works
			action.target.sethp(action.target.maxhp / 2);
			this.add('-heal', action.target, action.target.getHealth, '[from] move: Revival Blessing');
			action.pokemon.side.removeSlotCondition(action.pokemon, 'revivalblessing');
			break;
		case 'runSwitch':
			this.actions.runSwitch(action.pokemon);
			break;
		case 'shift':
			if (!action.pokemon.isActive) return false;
			if (action.pokemon.fainted) return false;
			this.swapPosition(action.pokemon, 1);
			break;
		case 'beforeTurn':
			this.eachEvent('BeforeTurn');
			break;
		case 'residual':
			this.add('');
			this.clearActiveMove(true);
			this.updateSpeed();
			residualPokemon = this.getAllActive().map(pokemon => [pokemon, pokemon.getUndynamaxedHP()] as const);
			this.fieldEvent('Residual');
			this.add('upkeep');
			break;
		}
		// phazing (Roar, etc)
		for (const side of this.sides) {
			for (const pokemon of side.active) {
				if (pokemon.forceSwitchFlag) {
					if (pokemon.hp) this.actions.dragIn(pokemon.side, pokemon.position);
					pokemon.forceSwitchFlag = false;
				}
			}
		}
		this.clearActiveMove();
		// fainting
		this.faintMessages();
		if (this.ended) return true;
		// switching (fainted pokemon, U-turn, Baton Pass, etc)
		if (['megaEvo', 'megaEvoX', 'megaEvoY', 'megaEvoZ', 'megaEvoA', 'megaEvoQ'].includes(action.choice)) {
			this.eachEvent('Update');
			for (const [i, queuedAction] of this.queue.list.entries()) {
				if (queuedAction.pokemon === action.pokemon && queuedAction.choice === 'move') {
					this.queue.list.splice(i, 1);
					queuedAction.mega = 'done';
					this.queue.insertChoice(queuedAction, true);
					break;
				}
			}
			return false;
		} else if (this.queue.peek()?.choice === 'instaswitch') { return false; }
		if (action.choice !== 'start') {
			this.eachEvent('Update');
			for (const [pokemon, originalHP] of residualPokemon) {
				const maxhp = pokemon.getUndynamaxedHP(pokemon.maxhp);
				if (pokemon.hp && pokemon.getUndynamaxedHP() <= maxhp / 2 && originalHP > maxhp / 2) { this.runEvent('EmergencyExit', pokemon); }
			}
		}
		if (action.choice === 'runSwitch') {
			const pokemon = action.pokemon;
			if (pokemon.hp && pokemon.hp <= pokemon.maxhp / 2 && pokemonOriginalHP! > pokemon.maxhp / 2) { this.runEvent('EmergencyExit', pokemon); }
		}
		const switches = this.sides.map( side => side.active.some(pokemon => pokemon && !!pokemon.switchFlag) );
		for (let i = 0; i < this.sides.length; i++) {
			let reviveSwitch = false; // Used to ignore the fake switch for Revival Blessing
			if (switches[i] && !this.canSwitch(this.sides[i])) {
				for (const pokemon of this.sides[i].active) {
					if (this.sides[i].slotConditions[pokemon.position]['revivalblessing']) {
						reviveSwitch = true;
						continue;
					}
					pokemon.switchFlag = false;
				}
				if (!reviveSwitch) switches[i] = false;
			} else if (switches[i]) {
				for (const pokemon of this.sides[i].active) {
					if (pokemon.hp && pokemon.switchFlag && pokemon.switchFlag !== 'revivalblessing' && !pokemon.skipBeforeSwitchOutEventFlag) {
						this.runEvent('BeforeSwitchOut', pokemon);
						pokemon.skipBeforeSwitchOutEventFlag = true;
						this.faintMessages(); // Pokemon may have fainted in BeforeSwitchOut
						if (this.ended) return true;
						if (pokemon.fainted) { switches[i] = this.sides[i].active.some(sidePokemon => sidePokemon && !!sidePokemon.switchFlag); }
					}
				}
			}
		}
		for (let i = 0; i < this.sides.length; i++) {
			if (!switches[i]) continue;
			const hasLivingSwitch = this.sides[i].active.some(pokemon => pokemon && pokemon.switchFlag && !pokemon.fainted);
			if (hasLivingSwitch) {
				this.makeRequest('switch', true);
				return true;
			}
		}
		if (this.queue.peek()?.choice === 'move') { // In gen 8, speed is updated dynamically so update the queue's speed properties and sort it.
			this.updateSpeed();
			for (const queueAction of this.queue.list) { if (queueAction.pokemon) this.getActionSpeed(queueAction); }
			this.queue.sort();
		}
		return false;
	}
	/**
	 * Generally called at the beginning of a turn, to go through the turn one action at a time.
	 * If there is a mid-turn decision (like U-Turn), this will return and be called again later to resume the turn.
	 */
	turnLoop() {
		this.add('');
		this.add('t:', Math.floor(Date.now() / 1000));
		if (this.requestState) this.requestState = '';
		if (!this.midTurn) {
			this.queue.insertChoice({ choice: 'beforeTurn' });
			this.queue.addChoice({ choice: 'residual' });
			this.midTurn = true;
		}
		let action;
		while ((action = this.queue.shift())) {
			this.runAction(action);
			this.syncItemCharges();
			this.syncAbilityCharges();
			if (this.requestState || this.ended) return;
		}
		if (this.sides.some(side => side.active.some(pokemon => pokemon && pokemon.switchFlag))) {
			this.makeRequest('switch');
			return;
		}
		this.endTurn();
		this.midTurn = false;
		this.queue.clear();
	}
	// Takes a choice string passed from the client. Starts the next turn if all required choices have been made.
	choose(sideid: SideID, input: string) {
		const side = this.getSide(sideid);
		if (!side.choose(input)) {
			if (!side.choice.error) { side.emitChoiceError(`Unknown error for choice: ${input}. If you're not using a custom client, please report this as a bug.`); }
			return false;
		}
		if (!side.isChoiceDone()) {
			side.emitChoiceError(`Incomplete choice: ${input} - missing other pokemon`);
			return false;
		}
		if (this.allChoicesDone()) this.commitChoices();
		return true;
	}
	// Convenience method for easily making choices.
	makeChoices(...inputs: string[]) {
		if (inputs.length) { for (const [i, input] of inputs.entries()) { if (input) this.sides[i].choose(input); } } 
		else  { for (const side of this.sides) { side.autoChoose(); } }
		this.commitChoices();
	}
	commitChoices() {
		this.updateSpeed();
		// Sometimes you need to make switch choices mid-turn (e.g. U-turn, fainting). When this happens, the rest of the turn is saved (and not re-sorted), but the new switch choices are sorted and inserted before the rest of the turn.
		const oldQueue = this.queue.list;
		this.queue.clear();
		if (!this.allChoicesDone()) throw new Error("Not all choices done");
		for (const side of this.sides) {
			const choice = side.getChoice();
			if (choice) this.inputLog.push(`>${side.id} ${choice}`);
		}
		for (const side of this.sides) { this.queue.addChoice(side.choice.actions); }
		this.clearRequest();
		this.queue.sort();
		this.queue.list.push(...oldQueue);
		this.requestState = '';
		for (const side of this.sides) { side.activeRequest = null; }
		this.turnLoop();
		// workaround for tests
		if (this.log.length - this.sentLogPos > 500) this.sendUpdates();
	}
	undoChoice(sideid: SideID) {
		const side = this.getSide(sideid);
		if (!side.requestState) return;
		if (side.choice.cantUndo) {
			side.emitChoiceError(`Can't undo: A trapping/disabling effect would cause undo to leak information`);
			return;
		}
		let updated = false;
		if (side.requestState === 'move') {
			for (const action of side.choice.actions) {
				const pokemon = action.pokemon;
				if (action.choice !== 'move' || !pokemon) continue;
				if (side.updateRequestForPokemon(pokemon, req => side.updateDisabledRequest(pokemon, req))) { updated = true; }
			}
		}
		side.clearChoice();
		if (updated) side.emitRequest(side.activeRequest!, true);
	}
	// returns true if both decisions are complete
	allChoicesDone() {
		let totalActions = 0;
		for (const side of this.sides) {
			if (side.isChoiceDone()) {
				if (!this.supportCancel) side.choice.cantUndo = true;
				totalActions++;
			}
		}
		return totalActions >= this.sides.length;
	}
	hint(hint: string, once?: boolean, side?: Side) {
		if (this.hints.has(side ? `${side.id}|${hint}` : hint)) return;
		if (side) { this.addSplit(side.id, ['-hint', hint]); } 
		else { this.add('-hint', hint); }
		if (once) this.hints.add(side ? `${side.id}|${hint}` : hint);
	}
	addSplit(side: SideID, secret: Part[], shared?: Part[]) {
		this.log.push(`|split|${side}`);
		this.add(...secret);
		if (shared) { this.add(...shared); } 
		else { this.log.push(''); }
	}
	add(...parts: (Part | (() => { side: SideID, secret: string, shared: string }))[]) {
		if (!parts.some(part => typeof part === 'function')) {
			this.log.push(`|${parts.join('|')}`);
			return;
		}
		let side: SideID | null = null;
		const secret = [];
		const shared = [];
		for (const part of parts) {
			if (typeof part === 'function') {
				const split = part();
				if (side && side !== split.side) throw new Error("Multiple sides passed to add");
				side = split.side;
				secret.push(split.secret);
				shared.push(split.shared);
			} else {
				secret.push(part);
				shared.push(part);
			}
		}
		this.addSplit(side!, secret, shared);
	}
	addMove(...args: (string | number | Function | AnyObject)[]) {
		this.lastMoveLine = this.log.length;
		// eslint-disable-next-line @typescript-eslint/no-base-to-string
		this.log.push(`|${args.join('|')}`);
	}
	attrLastMove(...args: (string | number | Function | AnyObject)[]) {
		if (this.lastMoveLine < 0) return;
		if (this.log[this.lastMoveLine].startsWith('|-anim|')) {
			if (args.includes('[still]')) {
				this.log.splice(this.lastMoveLine, 1);
				this.lastMoveLine = -1;
				return;
			}
		} else if (args.includes('[still]')) {
			// If no animation plays, the target should never be known
			const parts = this.log[this.lastMoveLine].split('|');
			parts[4] = '';
			this.log[this.lastMoveLine] = parts.join('|');
		}
		// eslint-disable-next-line @typescript-eslint/no-base-to-string
		this.log[this.lastMoveLine] += `|${args.join('|')}`;
	}
	retargetLastMove(newTarget: Pokemon) {
		if (this.lastMoveLine < 0) return;
		const parts = this.log[this.lastMoveLine].split('|');
		parts[4] = newTarget.toString();
		this.log[this.lastMoveLine] = parts.join('|');
	}
	debug(activity: string) { if (this.debugMode) { this.add('debug', activity); } }
	getDebugLog() {
		const channelMessages = extractChannelMessages(this.log.join('\n'), [-1]);
		return channelMessages[-1].join('\n');
	}
	debugError(activity: string) { this.add('debug', activity); }
	// players
	getTeam(options: PlayerOptions): PokemonSet[] {
		let team = options.team;
				if (typeof team === 'string') team = Teams.unpack(team);
		if (team) {
			for (const set of team as PokemonSet[]) {
				this.normalizeJVs(set);
				this.normalizeAbilitySetAndSize(set);
			}
			return team as PokemonSet[];
		}
		if (!options.seed) { options.seed = PRNG.generateSeed(); }
		if (!this.teamGenerator) { this.teamGenerator = Teams.getGenerator(this.format, options.seed); } 
		else { this.teamGenerator.setSeed(options.seed); }
				team = this.teamGenerator.getTeam(options);
		for (const set of team as PokemonSet[]) {
			this.normalizeJVs(set);
			this.normalizeAbilitySetAndSize(set);
		}
		return team as PokemonSet[];
	}
	showOpenTeamSheets() {
		if (this.turn !== 0) return;
		for (const side of this.sides) {
			const team = side.pokemon.map(pokemon => {
				const set = pokemon.set;
				const newSet: PokemonSet = {
					name: '',
					species: set.species,
					item: set.item,
					ability: set.ability,
					moves: set.moves,
					nature: '',
					gender: pokemon.gender,
					evs: null!,
					ivs: null!,
					level: set.level,
				};
				newSet.teraType = set.teraType;
				// This is done so the client doesn't flag Zacian/Zamazenta as illusions
				// when they use their signature move
				if ((toID(set.species) === 'zacian' && toID(set.item) === 'rustedsword') ||
					(toID(set.species) === 'zamazenta' && toID(set.item) === 'rustedshield')) {
					newSet.species = Dex.species.get(set.species + 'crowned').name;
					const crowned: { [k: string]: string } = { 'Zacian-Crowned': 'behemothblade', 'Zamazenta-Crowned': 'behemothbash', };
					const ironHeadIndex = set.moves.map(toID).indexOf('ironhead' as ID);
					if (ironHeadIndex >= 0) { newSet.moves[ironHeadIndex] = crowned[newSet.species]; }
				}
				return newSet;
			});
			this.add('showteam', side.id, Teams.pack(team));
		}
	}
	setPlayer(slot: SideID, options: PlayerOptions) {
		let side;
		let didSomething = true;
		const slotNum = parseInt(slot[1]) - 1;
		if (!this.sides[slotNum]) {
			// create player
			const team = this.getTeam(options);
			side = new Side(options.name || `Player ${slotNum + 1}`, this, slotNum, team);
			if (options.avatar) side.avatar = `${options.avatar}`;
			this.sides[slotNum] = side;
			// mega and tera charge carry over between sets
			const carry = (options as any).carryOverCharge;
			(side as any).teraCharge = carry?.tera ?? 25;
			(side as any).teraChargeMax = carry?.teraMax ?? 100;
			(side as any).megaCharge = carry?.mega ?? 60;
			(side as any).megaChargeMax = carry?.megaMax ?? 100;
		} else {
			// edit player
			side = this.sides[slotNum];
			didSomething = false;
			if (options.name && side.name !== options.name) {
				side.name = options.name;
				didSomething = true;
			}
			if (options.avatar && side.avatar !== `${options.avatar}`) {
				side.avatar = `${options.avatar}`;
				didSomething = true;
			}
			if (options.team) throw new Error(`Player ${slot} already has a team!`);
		}
		if (options.team && typeof options.team !== 'string') { options.team = Teams.pack(options.team); }
		if (!didSomething) return;
		this.inputLog.push(`>player ${slot} ` + JSON.stringify(options));
		this.add('player', side.id, side.name, side.avatar, options.rating || '');
		// Start the battle if it's ready to start
		if (this.sides.every(playerSide => !!playerSide) && !this.started) this.start();
	}
	/** @deprecated */
	join(slot: SideID, name: string, avatar: string, team: PokemonSet[] | string | null) {
		this.setPlayer(slot, { name, avatar, team });
		return this.getSide(slot);
	}
	sendUpdates() {
		const hasNewLog = this.sentLogPos < this.log.length;
		// Send battle log updates if any
		if (hasNewLog) {
			this.send('update', this.log.slice(this.sentLogPos));
			this.sentLogPos = this.log.length;
		}
		// ALWAYS send requests when needed
		if (!this.sentRequests) {
			for (const side of this.sides) { if (side.activeRequest) side.emitRequest(); } // Only emit if this side still has a pending request
			this.sentRequests = true;
		}
		// ALWAYS send end packet when battle ended
		if (!this.sentEnd && this.ended) {
			const log = {
				winner: this.winner,
				winnerSlot: this.winnerSlot,
				seed: this.prngSeed,
				turns: this.turn,
				p1: this.sides[0].name,
				p2: this.sides[1].name,
				p3: this.sides[2]?.name,
				p4: this.sides[3]?.name,
				p1team: this.sides[0].team,
				p2team: this.sides[1].team,
				p3team: this.sides[2]?.team,
				p4team: this.sides[3]?.team,
				score: [this.sides[0].pokemonLeft, this.sides[1].pokemonLeft],
				inputLog: this.inputLog,
			};
			this.send('end', JSON.stringify(log));
			this.sentEnd = true;
		}
	}
	getSide(sideid: SideID): Side { return this.sides[parseInt(sideid[1]) - 1]; }
	/**
	 * Currently, we treat Team Preview as turn 0, but the games start counting their turns at turn 0
	 * There is also overflow that occurs in Gen 8+ that affects moves like Wish / Future Sight
	 * https://www.smogon.com/forums/threads/10352797
	 */
	getOverflowedTurnCount(): number { return (this.turn - 1) % 256; }
	initEffectState(obj: Partial<EffectState>, effectOrder?: number): EffectState {
		if (!obj.id) obj.id = '';
		if (effectOrder !== undefined) { obj.effectOrder = effectOrder; } 
		else if (obj.id && obj.target && (!(obj.target instanceof Pokemon) || obj.target.isActive)) { obj.effectOrder = this.effectOrder++; } 
		else { obj.effectOrder = 0; }
		return obj as EffectState;
	}
	clearEffectState(state: EffectState) {
		state.id = '';
		for (const k in state) {
			if (k === 'id' || k === 'target') { continue; } 
			else if (k === 'effectOrder') { state.effectOrder = 0; } 
			else { delete state[k]; }
		}
	}
	destroy() {
		// deallocate ourself
		// deallocate children and get rid of references to them
		this.field.destroy();
		(this as any).field = null!;
		for (let i = 0; i < this.sides.length; i++) {
			if (this.sides[i]) {
				this.sides[i].destroy();
				this.sides[i] = null!;
			}
		}
		for (const action of this.queue.list) { delete (action as any).pokemon; }
		this.queue.battle = null!;
		this.queue = null!;
		// in case the garbage collector really sucks, at least deallocate the log
		(this as any).log = [];
	}
}