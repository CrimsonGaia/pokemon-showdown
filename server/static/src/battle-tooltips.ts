/**
 * Pokemon Showdown Tooltips
 * A file for generating tooltips for battles. This should be IE7+ and
 * use the DOM directly.
 * @author Guangcong Luo <guangcongluo@gmail.com>
 * @license MIT
 */
import { Pokemon, type Battle, type ServerPokemon } from "./battle";
import { Dex, type ModdedDex, toID, type ID } from "./battle-dex";
import type { BattleScene } from "./battle-animations";
import { BattleLog } from "./battle-log";
import { Move, BattleNatures } from "./battle-dex-data";
import { BattleTextParser } from "./battle-text-parser";
export class ModifiableValue {
	value = 0;
	maxValue = 0;
	comment: string[];
	battle: Battle;
	pokemon: Pokemon;
	serverPokemon: ServerPokemon;
	itemName: string;
	abilityName: string;
	abilityName2: string;
	weatherName: string;
	isAccuracy = false;
	constructor(battle: Battle, pokemon: Pokemon, serverPokemon: ServerPokemon) {
		this.comment = [];
		this.battle = battle;
		this.pokemon = pokemon;
		this.serverPokemon = serverPokemon;
		this.itemName = this.battle.dex.items.get(serverPokemon.item).name;
		const ability = serverPokemon.ability || pokemon?.ability || serverPokemon.baseAbility;
		const ability2 = serverPokemon.ability2 || pokemon?.ability2 || serverPokemon.baseAbility2;
		this.abilityName = this.battle.dex.abilities.get(ability).name;
		this.abilityName2 = ability2 ? this.battle.dex.abilities.get(ability2).name : '';
		this.weatherName = this.battle.dex.moves.get(battle.weather).exists ?
		this.battle.dex.moves.get(battle.weather).name : this.battle.dex.abilities.get(battle.weather).name;
	}
	reset(value = 0, isAccuracy?: boolean) {
		this.value = value;
		this.maxValue = 0;
		this.isAccuracy = !!isAccuracy;
		this.comment = [];
	}
	tryItem(itemName: string) {
		if (itemName !== this.itemName) return false;
		if (this.battle.hasPseudoWeather('Magic Room')) {
			this.comment.push(` (${itemName} suppressed by Magic Room)`);
			return false;
		}
		if (this.pokemon?.volatiles['embargo']) {
			this.comment.push(` (${itemName} suppressed by Embargo)`);
			return false;
		}
		const ignoreKlutz = ["Macho Brace", "Power Anklet", "Power Band", "Power Belt", "Power Bracer", "Power Lens", "Power Weight",];
		if (this.tryAbility('Klutz') && !ignoreKlutz.includes(itemName)) {
			this.comment.push(` (${itemName} suppressed by Klutz)`);
			return false;
		}
		return true;
	}
	tryAbility(abilityName: string) {
		const slot = abilityName === this.abilityName ? 1 : abilityName === this.abilityName2 ? 2 : 0;
		if (!slot) return false;
		if (this.pokemon?.volatiles['gastroacid']) {
			this.comment.push(` (${abilityName} suppressed by Gastro Acid)`);
			return false;
		}
		if (slot === 1) { if (!this.pokemon?.effectiveAbility(this.serverPokemon)) return false; } 
		else { if (!this.pokemon?.effectiveAbility2(this.serverPokemon)) return false; }
		return true;
	}
	tryWeather(weatherName?: string) {
		if (!this.weatherName) return false;
		if (!weatherName) weatherName = this.weatherName;
		else if (weatherName !== this.weatherName) return false;
		for (const side of this.battle.sides) {
			for (const active of side.active) {
				if (active && ['Air Lock', 'Cloud Nine'].includes(active.ability)) {
					this.comment.push(` (${weatherName} suppressed by ${active.ability})`);
					return false;
				}
			}
		}
		return true;
	}
	itemModify(factor: number, itemName?: string) {
		if (!itemName) itemName = this.itemName;
		if (!itemName) return false;
		if (!this.tryItem(itemName)) return false;
		return this.modify(factor, itemName);
	}
	abilityModify(factor: number, abilityName: string) {
		if (!this.tryAbility(abilityName)) return false;
		return this.modify(factor, abilityName);
	}
	weatherModify(factor: number, weatherName?: string, name?: string) {
		if (!weatherName) weatherName = this.weatherName;
		if (!weatherName) return false;
		if (!this.tryWeather(weatherName)) return false;
		return this.modify(factor, name || weatherName);
	}
	modify(factor: number, name?: string) {
		if (factor === 0) {
			if (name) this.comment.push(` (${name})`);
			this.value = 0;
			this.maxValue = 0;
			return true;
		}
		if (name) this.comment.push(` (${this.round(factor)}&times; from ${name})`);
		this.value *= factor;
		if (!(name === 'Technician' && this.maxValue > 60)) this.maxValue *= factor;
		if (this.battle.tier.includes('Super Staff Bros') && !(name === 'Confirmed Town' && this.maxValue > 60)) this.maxValue *= factor;
		return true;
	}
	set(value: number, reason?: string) {
		if (reason) this.comment.push(` (${reason})`);
		this.value = value;
		this.maxValue = 0;
		return true;
	}
	setRange(value: number, maxValue: number, reason?: string) {
		if (reason) this.comment.push(` (${reason})`);
		this.value = value;
		this.maxValue = maxValue;
		return true;
	}
	round(value: number) { return value ? Number(value.toFixed(2)) : 0; }
	toString() {
		let valueString;
		if (this.isAccuracy) { valueString = this.value ? `${this.round(this.value)}%` : `can't miss`; } 
		else { valueString = this.value ? `${this.round(this.value)}` : ``; }
		if (this.maxValue) { valueString += ` to ${this.round(this.maxValue)}` + (this.isAccuracy ? '%' : ''); }
		return valueString + this.comment.join('');
	}
}
// Every ability whose real effect changes a type's or move flag's effectiveness against its own
// holder, beyond what the type chart alone already says (Thick Fat resisting Fire/Ice and punch,
// Sap Sipper blocking Grass entirely, ...) - hand-derived from sim/data/abilities.ts and
// sim/data/conditions.ts (this session's chainmodify-effectiveness-audit catalogued all of these),
// since the client has no way to run the sim's own ability code and has to know this by hand, same
// as Pokemon#getEffectivenessSourceLabel/getAbilityEffectivenessLabel do server-side. A full block
// (Sap Sipper's Grass immunity) is represented as mult: 0, same as a genuine type-chart immunity.
// Folded directly into the Weaknesses/Resistances/Immunities section - a type/flag whose bucket an
// ability changes gets a "(Including <Ability>)" suffix on that section's header instead of a
// separate row, and only once the ability is actually confirmed - see
// BattleTooltips#getConfirmedAbilityName - never merely guessed from a list of possibilities.
interface AbilityEffectivenessEntry { type?: Dex.TypeName; flag?: string; mult: number; }
interface EffectivenessSource { name: string; entries: AbilityEffectivenessEntry[]; }
const ABILITY_EFFECTIVENESS: Record<string, AbilityEffectivenessEntry[]> = {
	// Full immunities - type
	'Superconductor': [{ type: 'Electric' as Dex.TypeName, mult: 0 }],
	'Ore Eater': [{ type: 'Steel' as Dex.TypeName, mult: 0 }],
	'Rock Body': [{ type: 'Rock' as Dex.TypeName, mult: 0 }],
	'Flash Fire': [{ type: 'Fire' as Dex.TypeName, mult: 0 }],
	'Lightning Rod': [{ type: 'Electric' as Dex.TypeName, mult: 0 }],
	'Plus': [{ type: 'Electric' as Dex.TypeName, mult: 0 }],
	'Volt Absorb': [{ type: 'Electric' as Dex.TypeName, mult: 0 }],
	'Water Absorb': [{ type: 'Water' as Dex.TypeName, mult: 0 }],
	'Dry Skin': [{ type: 'Water' as Dex.TypeName, mult: 0 }],
	'Ice Body': [{ type: 'Ice' as Dex.TypeName, mult: 0 }],
	'Motor Drive': [{ type: 'Electric' as Dex.TypeName, mult: 0 }],
	'Storm Drain': [{ type: 'Water' as Dex.TypeName, mult: 0 }],
	'Water Compaction': [{ type: 'Water' as Dex.TypeName, mult: 0 }],
	'Teravolt': [{ type: 'Fire' as Dex.TypeName, mult: 0 }],
	'Turboblaze': [{ type: 'Electric' as Dex.TypeName, mult: 0 }],
	'Earth Eater': [{ type: 'Ground' as Dex.TypeName, mult: 0 }],
	'Well-Baked Body': [{ type: 'Fire' as Dex.TypeName, mult: 0 }],
	'Sap Sipper': [{ type: 'Grass' as Dex.TypeName, mult: 0 }],
	// Full immunities - flag
	'Hardtop Carapace': [{ flag: 'bomb', mult: 0 }, { flag: 'crush', mult: 0 }],
	'Ramparts': [{ flag: 'pierce', mult: 0 }],
	'Soundproof': [{ flag: 'sound', mult: 0 }],
	'Filter': [{ flag: 'powder', mult: 0 }],
	'Solid Rock': [{ flag: 'slicing', mult: 0 }],
	'Overcoat': [{ flag: 'powder', mult: 0 }],
	'Bulletproof': [{ flag: 'bullet', mult: 0 }],
	'Prism Armor': [{ flag: 'beam', mult: 0 }, { flag: 'light', mult: 0 }],
	'Shadow Shield': [{ flag: 'shadow', mult: 0 }],
	'Aura Master': [{ flag: 'aura', mult: 0 }],
	'Balloon Physics': [{ flag: 'launch', mult: 0 }, { flag: 'sweep', mult: 0 }],
	"Storm's Eye": [{ flag: 'wind', mult: 0 }],
	'Wind Rider': [{ flag: 'wind', mult: 0 }],
	// Mixed: full block plus a separate partial resistance/weakness on top
	'Astral Aspect': [{ flag: 'aura', mult: 0 }, { flag: 'lunar', mult: 0 }, { flag: 'solar', mult: 0 }],
	'Lunar Aspect': [{ flag: 'lunar', mult: 0 }, { flag: 'solar', mult: 2 }],
	'Nightbloom': [{ flag: 'lunar', mult: 0 }],
	'Solar Aspect': [{ flag: 'solar', mult: 0 }, { flag: 'lunar', mult: 2 }],
	'Resonance': [{ flag: 'sound', mult: 0 }, { flag: 'wind', mult: 0 }],
	'Justified': [{ type: 'Dark' as Dex.TypeName, mult: 0 }, { flag: 'binding', mult: 0.5 }, { flag: 'sweep', mult: 0.5 }, { flag: 'shadow', mult: 0.5 }],
	'Magma Armor': [{ type: 'Water' as Dex.TypeName, mult: 0 }, { type: 'Fire' as Dex.TypeName, mult: 0.5 }, { type: 'Ice' as Dex.TypeName, mult: 0.5 }],
	// Partial resistance/weakness only - type (real onEffectiveness sim-side, so this is exact)
	'Moss Armor': [{ type: 'Electric' as Dex.TypeName, mult: 0.5 }, { type: 'Ground' as Dex.TypeName, mult: 0.5 }, { type: 'Water' as Dex.TypeName, mult: 0.5 }],
	'Mud Armor': [{ type: 'Electric' as Dex.TypeName, mult: 0.5 }, { type: 'Fire' as Dex.TypeName, mult: 0.5 }, { type: 'Rock' as Dex.TypeName, mult: 0.5 }],
	'Magnetic Pulse': [{ type: 'Electric' as Dex.TypeName, mult: 0.5 }],
	'Thick Fat': [{ type: 'Ice' as Dex.TypeName, mult: 0.5 }, { type: 'Fire' as Dex.TypeName, mult: 0.5 }, { flag: 'punch', mult: 0.5 }],
	'Heatproof': [{ type: 'Fire' as Dex.TypeName, mult: 0.5 }, { type: 'Ice' as Dex.TypeName, mult: 0.5 }],
	'Flare Boost': [{ type: 'Fire' as Dex.TypeName, mult: 0.5 }],
	'Dragon Skin': [
		{ type: 'Dragon' as Dex.TypeName, mult: 0.5 }, { type: 'Electric' as Dex.TypeName, mult: 0.5 },
		{ type: 'Fire' as Dex.TypeName, mult: 0.5 }, { type: 'Grass' as Dex.TypeName, mult: 0.5 }, { type: 'Water' as Dex.TypeName, mult: 0.5 },
	],
	'Purifying Salt': [{ type: 'Ghost' as Dex.TypeName, mult: 0.5 }, { type: 'Water' as Dex.TypeName, mult: 0.5 }],
	'Water Bubble': [{ type: 'Fire' as Dex.TypeName, mult: 0.5 }, { flag: 'crush', mult: 0.5 }, { flag: 'explosive', mult: 0.5 }, { flag: 'sound', mult: 0.5 }],
	'Fluffy': [{ type: 'Fire' as Dex.TypeName, mult: 2 }, { flag: 'contact', mult: 0.5 }],
	'Illuminate': [{ type: 'Dark' as Dex.TypeName, mult: 0.5 }, { flag: 'shadow', mult: 0.5 }],
	// Flag-only - real held knowledge even though these are still a plain chainModify sim-side, not
	// yet folded into the real effectiveness math (see the audit report's deferred appendix)
	'Rampart': [{ flag: 'breath', mult: 0.5 }, { flag: 'contact', mult: 0.5 }, { flag: 'wind', mult: 0.5 }, { flag: 'bomb', mult: 2 }, { flag: 'bullet', mult: 2 }, { flag: 'explosive', mult: 2 }],
	'Marvel Scale': [{ flag: 'light', mult: 0.5 }],
	'Magic Guard': [{ flag: 'magic', mult: 0.5 }],
	'Cursed Body': [{ flag: 'magic', mult: 1.5 }],
	'Heavy Metal': [{ flag: 'sweep', mult: 2 }],
	'Light Metal': [{ flag: 'wind', mult: 2 }],
	'Fur Coat': [{ flag: 'claw', mult: 2 }, { flag: 'slicing', mult: 2 }],
	'Full Metal Body': [
		{ flag: 'bullet', mult: 0.5 }, { flag: 'kick', mult: 0.5 }, { flag: 'pierce', mult: 0.5 },
		{ flag: 'punch', mult: 0.5 }, { flag: 'slicing', mult: 0.5 },
	],
	'Power of Alchemy': [{ flag: 'magic', mult: 0.75 }],
	'Good as Gold': [{ flag: 'slicing', mult: 2 }],
	'Punk Rock': [{ flag: 'sound', mult: 0.5 }],
	'Volvation': [
		{ flag: 'bullet', mult: 0.5 }, { flag: 'bite', mult: 0.5 }, { flag: 'bomb', mult: 0.5 }, { flag: 'claw', mult: 0.5 },
		{ flag: 'explosive', mult: 0.5 }, { flag: 'kick', mult: 0.5 }, { flag: 'pierce', mult: 0.5 }, { flag: 'punch', mult: 0.5 }, { flag: 'slicing', mult: 0.5 },
	],
};
// Same idea as ABILITY_EFFECTIVENESS above, but for active volatile statuses (data/moves.ts
// condition blocks, data/conditions.ts) - these need no confirmation gate since a volatile is
// always directly visible (its own -start message/badge) once present, unlike a hidden ability.
// Ground immunity is a hard sim-side isGrounded() check (sim/pokemon.ts), not a real onEffectiveness
// hook, but reads the same as a type:'Ground',mult:0 entry for this panel's purposes.
// IMPORTANT: key this table by the id the CLIENT actually tracks the volatile under, not the sim's
// own internal condition/volatileStatus id - they aren't always the same string. The client's
// generic -start handler derives its id via toID() on whatever display-name string the condition's
// own onStart passes to `this.add('-start', pokemon, '<name>')`, independent of what the sim calls
// the volatile internally. Two real examples this bit us on: Discombobulate's condition (data/
// conditions.ts) is internally 'discombobulated' but announces itself as plain "Discombobulate"
// (no trailing d) - toID('Discombobulate') = 'discombobulate', so the client tracks it as
// clientPokemon.volatiles['discombobulate']. Magnet Rise's real per-Pokemon effect is the volatile
// 'magnetriseairborne' (data/conditions.ts's magnetrise pseudo-weather applies this to every
// qualifying Pokemon), but its own onStart announces itself as "Magnet Rise" - toID('Magnet Rise')
// = 'magnetrise', so the client tracks THAT as clientPokemon.volatiles['magnetrise']. Always verify
// the exact -start argument text (not just the volatileStatus id) before adding an entry here.
const VOLATILE_EFFECTIVENESS: Record<string, { name: string, entries: AbilityEffectivenessEntry[] }> = {
	harden: {
		name: 'Harden',
		entries: [
			{ flag: 'sweep', mult: 1.5 },
			{ flag: 'claw', mult: 0.75 }, { flag: 'crush', mult: 0.75 }, { flag: 'explosive', mult: 0.75 },
			{ flag: 'kick', mult: 0.75 }, { flag: 'punch', mult: 0.75 }, { flag: 'slicing', mult: 0.75 },
			{ flag: 'throw', mult: 0.75 }, { flag: 'weapon', mult: 0.75 },
		],
	},
	// Disperse itself only ever sends -singleturn, tracked in turnstatuses, not volatiles - see
	// getEffectivenessSources, which checks both buckets by this same table.
	disperse: {
		name: 'Disperse',
		entries: [
			{ flag: 'breath', mult: 0.75 }, { flag: 'wing', mult: 0.75 },
			{ flag: 'explosive', mult: 1.5 }, { flag: 'wind', mult: 1.5 },
		],
	},
	tarshot: { name: 'Tar Shot', entries: [{ type: 'Fire' as Dex.TypeName, mult: 2 }] },
	defensecurl: { name: 'Defense Curl', entries: [{ flag: 'spin', mult: 1.5 }] },
	// Telekinesis (data/moves.ts) applies this same volatile - keyed 'discombobulate', not
	// 'discombobulated' (the sim's internal id) - see the note above.
	discombobulate: { name: 'Discombobulate', entries: [{ type: 'Ground' as Dex.TypeName, mult: 0 }] },
	// Keyed 'magnetrise', not 'magnetriseairborne' (the sim's internal id) - see the note above.
	magnetrise: { name: 'Magnet Rise', entries: [{ type: 'Ground' as Dex.TypeName, mult: 0 }] },
};
export class BattleTooltips {
	battle: Battle;
	constructor(battle: Battle) { this.battle = battle; }
	private static STATUS_ICON_PATH = Dex.resourcePrefix + "sprites/status-is/";
	private static STATUS_ICON_FILE: Record<string, string> = {
		brn: "Burn_IS.png",
		psn: "Poison_IS.png",
		tox: "Toxic_IS.png",
		slp: "Sleep_IS.png",
		par: "Paralysis_IS.png",
		frz: "Frozen_IS.png",
		// ISL/custom statuses
		aura: "Aura_IS.png",
		bubbleblight: "Bubbleblight_IS.png",
		dragonblight: "Dragonblight_IS.png",
		drowsy: "Drowsy_IS.png",
		fear: "Fear_IS.png",
		frostbite: "Frostbite_IS.png",
	};
	private renderStatusIcon(status: string): string {
		const file = BattleTooltips.STATUS_ICON_FILE[status];
		if (!file) return '';
		return `<img class="status-icon tooltip-status-icon" src="${BattleTooltips.STATUS_ICON_PATH}${file}" alt="${status}" />`;
	}
	// tooltips
	// Touch delay, pressing finger more than that time will cause the tooltip to open.
	// Shorter time will cause the button to click
	static LONG_TAP_DELAY = 500; // ms
	static LONG_CLICK_DELAY = 700; // ms
	static longTapTimeout = 0;
	static elem: HTMLDivElement | null = null;
	static parentElem: HTMLElement | null = null;
	static isLocked = false;
	static isPressed = false;
	static hideTooltip() {
		BattleTooltips.cancelLongTap();
		if (!BattleTooltips.elem) return;
		BattleTooltips.elem.parentNode!.removeChild(BattleTooltips.elem);
		BattleTooltips.elem = null;
		BattleTooltips.parentElem = null;
		BattleTooltips.isLocked = false;
		$('#tooltipwrapper').removeClass('tooltip-locked tooltip-locking-click tooltip-locking-tap');
	}
	static cancelLongTap() {
		if (BattleTooltips.longTapTimeout) {
			clearTimeout(BattleTooltips.longTapTimeout);
			BattleTooltips.longTapTimeout = 0;
		}
		$('#tooltipwrapper').removeClass('tooltip-locking-click tooltip-locking-tap');
	}
	lockTooltip() {
		if (BattleTooltips.elem && !BattleTooltips.isLocked) {
			BattleTooltips.isLocked = true;
			if (BattleTooltips.isPressed) {
				$(BattleTooltips.parentElem!).removeClass('pressed');
				BattleTooltips.isPressed = false;
			}
			// $('#tooltipwrapper').removeClass('tooltip-locking');
			$('#tooltipwrapper').addClass('tooltip-locked');
		}
	}
	handleTouchEnd(e: TouchEvent) {
		BattleTooltips.cancelLongTap();
		if (!BattleTooltips.isLocked) BattleTooltips.hideTooltip();
	}
	listen(elem: HTMLElement | JQuery) {
		const $elem = $(elem);
		$elem.on('mouseover', '.has-tooltip', this.showTooltipEvent);
		$elem.on('click', '.has-tooltip', this.clickTooltipEvent);
		$elem.on('focus', '.has-tooltip', this.showTooltipEvent);
		$elem.on('mouseout', '.has-tooltip', BattleTooltips.unshowTooltip);
		$elem.on('mousedown', '.has-tooltip', this.holdLockTooltipEvent);
		$elem.on('blur', '.has-tooltip', BattleTooltips.unshowTooltip);
		$elem.on('mouseup', '.has-tooltip', BattleTooltips.unshowTooltip);
		$elem.on('touchstart', '.has-tooltip', e => {
			e.preventDefault();
			this.holdLockTooltipEvent(e);
			if (!BattleTooltips.parentElem) { BattleTooltips.parentElem = e.currentTarget; } // should never happen, but in case there's a bug in the tooltip handler
			$(BattleTooltips.parentElem!).addClass('pressed');
			BattleTooltips.isPressed = true;
		});
		$elem.on('touchend', '.has-tooltip', e => {
			e.preventDefault();
			if (e.currentTarget === BattleTooltips.parentElem && BattleTooltips.isPressed) { BattleTooltips.parentElem!.click(); }
			BattleTooltips.unshowTooltip();
		});
		$elem.on('touchleave', '.has-tooltip', BattleTooltips.unshowTooltip);
		$elem.on('touchcancel', '.has-tooltip', BattleTooltips.unshowTooltip);
	}
	clickTooltipEvent = (e: Event) => {
		if (BattleTooltips.isLocked) {
			e.preventDefault();
			e.stopImmediatePropagation();
		}
	};
	//* An event that will lock a tooltip if held down (Namely, a long-tap or long-click)
	holdLockTooltipEvent = (e: JQuery.TriggeredEvent) => {
		if (BattleTooltips.isLocked) BattleTooltips.hideTooltip();
		const target = e.currentTarget as HTMLElement;
		this.showTooltip(target);
		const isClick = (e.type === 'mousedown' && target.tagName === 'BUTTON');
		BattleTooltips.longTapTimeout = setTimeout(() => {
			BattleTooltips.longTapTimeout = 0;
			this.lockTooltip();
		}, isClick ? BattleTooltips.LONG_CLICK_DELAY : BattleTooltips.LONG_TAP_DELAY);
		if (isClick) { $('#tooltipwrapper').addClass('tooltip-locking-click'); } 
		else { $('#tooltipwrapper').addClass('tooltip-locking-tap'); }
	};
	showTooltipEvent = (e: Event) => {
		if (BattleTooltips.isLocked) return;
		this.showTooltip(e.currentTarget as HTMLElement);
	};
	// Only hides tooltips if they're not locked
	static unshowTooltip() {
		if (BattleTooltips.isLocked) return;
		if (BattleTooltips.isPressed) {
			$(BattleTooltips.parentElem!).removeClass('pressed');
			BattleTooltips.isPressed = false;
		}
		BattleTooltips.hideTooltip();
	}
	showTooltip(elem: HTMLElement) {
		const args = (elem.dataset.tooltip || '').split('|');
		const [type] = args;
		/**
		 * If false, we instead attach the tooltip above the parent element.
		 * This is important for the move/switch menus so the tooltip doesn't
		 * cover up buttons above the hovered button.
		 */
		let ownHeight = !!elem.dataset.ownheight;
		let buf: string;
		switch (type) {
		case 'move': { // move|MOVE|ACTIVEPOKEMON|[GMAXMOVE]|[PREVIEWTERATYPE]
			let move = this.battle.dex.moves.get(args[1]);
			let teamIndex = parseInt(args[2], 10);
			let pokemon = this.battle.nearSide.active[teamIndex + this.battle.pokemonControlled * Math.floor(this.battle.mySide.n / 2)];
			let gmaxMove = args[3] ? this.battle.dex.moves.get(args[3]) : undefined;
			if (!pokemon) return false;
			let serverPokemon = this.battle.myPokemon![teamIndex];
			// Tera Blast (etc) previewing the type it'll become once Terastallize/Empower is armed -
			// see client-battle.js's move menu, which sends this whenever it applies the same override
			// to the move button's own badge, so the two stay in sync.
			let previewTeraType = args[4] || undefined;
			buf = this.showMoveTooltip(move, type, pokemon, serverPokemon, gmaxMove, undefined, previewTeraType);
			break;
		}
		case 'guardaction': { // guardaction|MOVEID|ACTIVEPOKEMON|CUR|MAX
			let move = this.battle.dex.moves.get(args[1]);
			let teamIndex = parseInt(args[2], 10);
			let pokemon = this.battle.nearSide.active[teamIndex + this.battle.pokemonControlled * Math.floor(this.battle.mySide.n / 2)];
			if (!pokemon) return false;
			let serverPokemon = this.battle.myPokemon![teamIndex];
			let cur = parseInt(args[3], 10) || 0;
			let max = parseInt(args[4], 10) || 0;
			buf = this.showGuardActionCDTooltip(move, pokemon, serverPokemon, cur, max);
			break;
		}
		case 'megacharge': { // megacharge|CUR|MAX|[ACTIVEPOKEMON]
			let cur = parseInt(args[1], 10) || 0;
			let max = parseInt(args[2], 10) || 0;
			let teamIndex = args[3] ? parseInt(args[3], 10) : null;
			buf = this.showMegaChargeTooltip(cur, max, teamIndex);
			break;
		}
		case 'teracharge': { // teracharge|CUR|MAX|[ALREADYTERA]|[TERATYPE]|[ACTIVEPOKEMON]|[CANEMPOWER]
			let cur = parseInt(args[1], 10) || 0;
			let max = parseInt(args[2], 10) || 0;
			let alreadyTera = args[3] === '1';
			let teraType = args[4] || '';
			let teamIndex = args[5] ? parseInt(args[5], 10) : null;
			let canEmpower = args[6] === '1';
			buf = this.showTeraChargeTooltip(cur, max, alreadyTera, teraType, teamIndex, canEmpower);
			break;
		}
		case 'itemcard': { 
			let item = this.battle.dex.items.get(args[1]);
			buf = this.showItemCardTooltip(item);
			break;
		}
			case 'effectiveness': { // effectiveness|HEADER##ENTRY;ENTRY;... (see showEffectivenessTooltip)
			buf = this.showEffectivenessTooltip(args[1] || '');
			break;
		}
		case 'pokemon': { // pokemon|SIDE|POKEMON
			// mouse over sidebar pokemon
			let sideIndex = parseInt(args[1], 10);
			let side = this.battle.sides[sideIndex];
			let pokemonIndex = parseInt(args[2], 10);
			let pokemon = side.pokemon[pokemonIndex];
			let serverPokemon: ServerPokemon | null = null;
			if (side === this.battle.mySide && this.battle.myPokemon) { serverPokemon = this.battle.myPokemon[pokemonIndex]; }
			if (side === this.battle.mySide.ally && this.battle.myAllyPokemon) { serverPokemon = this.battle.myAllyPokemon[pokemonIndex]; }
			if (args[3] === 'illusion') {
				buf = '';
				const species = pokemon.getBaseSpecies().baseSpecies;
				let index = 1;
				for (const otherPokemon of side.pokemon) {
					if (otherPokemon.getBaseSpecies().baseSpecies === species) {
						buf += this.showPokemonTooltip(otherPokemon, null, false, index);
						index++;
					}
				}
			} else { buf = this.showPokemonTooltip(pokemon, serverPokemon); }
			break;
		}
		case 'teambar': { 
			let sideIndex = parseInt(args[1], 10);
			let side = this.battle.sides[sideIndex];
			let pokemonIndex = parseInt(args[2], 10);
			const s = side as any;
			const livePokemon = side.pokemon[pokemonIndex];
			const fullTeam = (s.fullTeam?.length ? s.fullTeam : null) || (s.sidebarPokemon?.length ? s.sidebarPokemon : null) || side.pokemon || [];
			let pokemon = (livePokemon?.ident ? livePokemon : null) || fullTeam[pokemonIndex];
			if (!pokemon) { buf = ''; break; }
			buf = this.showPokemonTooltip(pokemon, null, false, undefined, true);
			break;
		}
		case 'activepokemon': { // activepokemon|SIDE|ACTIVE
			// mouse over active pokemon
			// pokemon definitely exists, serverPokemon maybe
			let sideIndex = parseInt(args[1], 10);
			let side = this.battle.sides[+this.battle.viewpointSwitched ^ sideIndex];
			let activeIndex = parseInt(args[2], 10);
			let pokemonIndex = activeIndex;
			if (activeIndex >= 1 && this.battle.sides.length > 2) {
				pokemonIndex -= 1;
				side = this.battle.sides[side.n + 2];
			}
			let pokemon = side.active[activeIndex];
			let serverPokemon = null;
			if (side === this.battle.mySide && this.battle.myPokemon) { serverPokemon = this.battle.myPokemon[pokemonIndex]; }
			if (side === this.battle.mySide.ally && this.battle.myAllyPokemon) { serverPokemon = this.battle.myAllyPokemon[pokemonIndex]; }
			if (!pokemon) return false;
			buf = this.showPokemonTooltip(pokemon, serverPokemon, true);
			break;
		}
		case 'switchpokemon': { // switchpokemon|POKEMON
			// mouse over switchable pokemon
			// serverPokemon definitely exists, sidePokemon maybe
			let activeIndex = parseInt(args[1], 10);
			let serverPokemon = this.battle.myPokemon![activeIndex];
			// side.pokemon isn't guaranteed to be in team order (entries get appended as revealed),
			// so match by searchid via findCorrespondingPokemon rather than indexing it directly -
			// this is the persistent per-team-slot object carrying state like
			// dragonCheer/lightCharge/stockpile that survives switching, so benched Pokemon can
			// still show it here. Null (not yet revealed) falls back to serverPokemon below.
			let pokemon = serverPokemon ? this.battle.findCorrespondingPokemon(serverPokemon) : null;
			buf = this.showPokemonTooltip(pokemon, serverPokemon);
			break;
		}
		case 'allypokemon': { // allypokemon|POKEMON
			// mouse over ally's pokemon in multi battles
			// serverPokemon definitely exists, sidePokemon maybe
			// let side = this.battle.mySide.ally;
			let activeIndex = parseInt(args[1], 10);
			let pokemon = null;
			/* if (activeIndex < side.pokemon.length) {
				pokemon = side.pokemon[activeIndex] || side.ally ? side.ally.pokemon[activeIndex] : null;
			} */
			let serverPokemon = this.battle.myAllyPokemon ? this.battle.myAllyPokemon[activeIndex] : null;
			buf = this.showPokemonTooltip(pokemon, serverPokemon);
			break;
		}
		case 'field': {
			buf = this.showFieldTooltip();
			break;
		}
		default:
			// "throws" an error without crashing
			Promise.resolve(new Error(`unrecognized type`));
			buf = `<p class="message-error" style="white-space: pre-wrap">${new Error(`unrecognized type`).stack!}</p>`;
		}
		this.placeTooltip(buf, elem, ownHeight, type);
		return true;
	}
	placeTooltip(innerHTML: string, hoveredElem?: HTMLElement, notRelativeToParent?: boolean, type?: string) {
		let $elem;
		if (hoveredElem) { $elem = $(hoveredElem); } 
		else {
			$elem = (this.battle.scene as unknown as unknown as BattleScene).$turn;
			notRelativeToParent = true;
		}
		let hoveredX1 = $elem.offset()!.left;
		if (!notRelativeToParent) { $elem = $elem.parent(); }
		let hoveredY1 = $elem.offset()!.top;
		let hoveredY2 = hoveredY1 + $elem.outerHeight()!;
		// (x, y) are the left and top offsets of #tooltipwrapper, which mark the
		// BOTTOM LEFT CORNER of the tooltip
		let x = Math.max(hoveredX1 - 2, 0);
		let y = Math.max(hoveredY1 - 5, 0);
		let $wrapper = $('#tooltipwrapper');
		if (!$wrapper.length) {
			$wrapper = $(`<div id="tooltipwrapper" role="tooltip"></div>`);
			$(document.body).append($wrapper);
			$wrapper.on('click', e => {
				try {
					const selection = window.getSelection()!;
					if (selection.type === 'Range') return;
				} catch {}
				BattleTooltips.hideTooltip();
			});
		} else { $wrapper.removeClass('tooltip-locked'); }
		const hasPanel = innerHTML.includes('tooltip-with-panel');
		const tooltipWidth = hasPanel ? 546 : 300;
		$wrapper.css({
			left: Math.min(x, document.documentElement.clientWidth - (tooltipWidth + 100)),
			top: y,
		});
		const widthOverride = hasPanel ? ` style="width:${tooltipWidth}px;"` : '';
		innerHTML = `<div class="tooltipinner"><div class="tooltip tooltip-${type!}"${widthOverride}>${innerHTML}</div></div>`;
		$wrapper.html(innerHTML).appendTo(document.body);
		BattleTooltips.elem = $wrapper.find('.tooltip')[0] as HTMLDivElement;
		BattleTooltips.isLocked = false;
		let height = $(BattleTooltips.elem).outerHeight()!;
		if (y - height < 1) {
			// tooltip is too tall to fit above the element:
			// try to fit it below it instead
			y = hoveredY2 + height + 5;
			if (y > document.documentElement.clientHeight) { y = height + 1; }
			$wrapper.css('top', y);
		} else if (y < 75) {
			// tooltip is pretty high up, put it below the element if it fits
			y = hoveredY2 + height + 5;
			if (y < document.documentElement.clientHeight) { $wrapper.css('top', y); }
		}
		let width = $(BattleTooltips.elem).outerWidth()!;
		const availableWidth = document.documentElement.clientWidth + window.scrollX;
		if (x > availableWidth - width - 2) {
			x = availableWidth - width - 2;
			$wrapper.css('left', x);
		} else if (x > document.documentElement.clientWidth - 400) { $wrapper.css('left', x); }
		BattleTooltips.parentElem = hoveredElem || null;
		return true;
	}
	hideTooltip() { BattleTooltips.hideTooltip(); }
	static zMoveEffects: { [zEffect: string]: string } = {
		'clearnegativeboost': "Restores negative stat stages to 0",
		'crit2': "Crit ratio +2",
		'heal': "Restores HP 100%",
		'curse': "Restores HP 100% if user is Ghost type, otherwise Attack +1",
		'redirect': "Redirects opposing attacks to user",
		'healreplacement': "Restores replacement's HP 100%",
	};
	showMoveTooltip(
		move: Dex.Move, isZOrMax: string, pokemon: Pokemon, serverPokemon: ServerPokemon,
		gmaxMove?: Dex.Move, cooldownText?: string, previewTeraType?: string
	) {
		let text = '';
		let zEffect = '';
		let foeActive = pokemon.side.foe.active;
		if (this.battle.gameType === 'freeforall') { foeActive = [...foeActive, ...pokemon.side.active].filter(active => active !== pokemon); }
		// TODO: move this somewhere it makes more sense
		if (pokemon.ability === '(suppressed)') serverPokemon.ability = '(suppressed)';
		let ability = toID(serverPokemon.ability || pokemon.ability || serverPokemon.baseAbility);
		let item = this.battle.dex.items.get(serverPokemon.item);
		let value = new ModifiableValue(this.battle, pokemon, serverPokemon);
		let [moveType, category] = this.getMoveType(move, value, gmaxMove || isZOrMax === 'maxmove');
		// Tera Blast previewing the type it'll become while Terastallize/Tera Empower is armed (see
		// terablast's onModifyType in data/moves.ts) - getMoveType has no notion of the choice UI's
		// armed-but-not-yet-submitted state, so the caller (client-battle.js) supplies it directly.
		let previewFlags: AnyObject | null = null;
		if (previewTeraType && move.id === 'terablast') {
			const previewType = this.battle.dex.types.get(previewTeraType);
			if (previewType.exists) moveType = previewType.name as Dex.TypeName;
			// Tera Blast also gains extra move flags based on the Tera type once actually
			// Terastallized/Empowered (same onModifyMove) - mirror that here too, or the flag icons
			// and explanations below would still reflect the un-Tera'd move.
			const teraBlastTypeFlags: { [k: string]: string[] } = {
				Dark: ['aura'], Dragon: ['breath'], Fairy: ['explosive'], Fighting: ['punch'],
				Fire: ['breath'], Flying: ['wind'], Grass: ['beam', 'light'],
				Ground: ['explosive'], Normal: ['beam', 'light'],
			};
			const extraFlags = teraBlastTypeFlags[previewTeraType];
			if (extraFlags) {
				previewFlags = { ...move.flags };
				for (const flag of extraFlags) previewFlags[flag] = 1;
			}
		}
		let categoryDiff = move.category !== category;
		if (categoryDiff || previewFlags) {
			move = new Move(move.id, move.name, {
				...move,
				category,
				...(previewFlags ? { flags: previewFlags } : {}),
			});
		}
		// Same small icons as the effectiveness tooltip's own flag row - only flags with a known icon
		// mapping render, same as there - but laid out as a compact 2-wide grid (like the
		// teambuilder's move-grid-flags) anchored to the header's top-right corner and taken out of
		// flow, instead of a horizontal row after the category icon, to leave room for up to 4
		// without widening the card. The 2nd+ rows are also shifted horizontally from the row above
		// (see .movetooltip-flagrow in battle.css), so they can sit much closer together vertically
		// (their boxes overlapping) without the icons themselves visually colliding - keeping a full
		// 2x2 block of flags from making this section any taller.
		const headerFlagIcons = Object.keys(move.flags || {})
			.filter(f => (move.flags as AnyObject)[f])
			.map(f => this.renderSmallFlagIcon(f))
			.filter((html): html is string => html !== null);
		let flagGridHtml = '';
		if (headerFlagIcons.length) {
			const rows: string[] = [];
			for (let i = 0; i < headerFlagIcons.length; i += 2) {
				rows.push(`<span class="movetooltip-flagrow">${headerFlagIcons.slice(i, i + 2).join('')}</span>`);
			}
			flagGridHtml = `<span class="movetooltip-flaggrid">${rows.join('')}</span>`;
		}
		text += `<h2 style="position:relative;">${move.name}<br />`;
		text += Dex.getTypeIcon(moveType, false, move.type2 || null);
		text += ` ${Dex.getCategoryIcon(category)}`;
		text += flagGridHtml;
		text += `</h2>`;
		// Check if there are more than one active Pokémon to check for multiple possible BPs.
		let showingMultipleBasePowers = false;
		if (category !== 'Status' && foeActive.length > 1) {
			// We check if there is a difference in base powers to note it.
			// Otherwise, it is just shown as in singles.
			// The trick is that we need to calculate it first for each Pokémon to see if it changes.
			let prevBasePower: string | null = null;
			let basePower = '';
			let difference = false;
			let basePowers = [];
			for (const active of foeActive) {
				if (!active) continue;
				value = this.getMoveBasePower(move, moveType, value, active);
				basePower = `${value}`;
				if (prevBasePower === null) prevBasePower = basePower;
				if (prevBasePower !== basePower) difference = true;
				basePowers.push(`Base power vs ${active.name}: ${basePower}`);
			}
			if (difference) {
				text += '<p>' + basePowers.join('<br />') + '</p>';
				showingMultipleBasePowers = true;
			}
			// Falls through to not to repeat code on showing the base power.
		}
		if (!showingMultipleBasePowers && category !== 'Status') {
			let activeTarget = foeActive[0] || foeActive[1] || foeActive[2];
			value = this.getMoveBasePower(move, moveType, value, activeTarget);
			text += `<p>Base power: ${value}</p>`;
		}
		let accuracy = this.getMoveAccuracy(move, value);
		// Deal with Nature Power special case, indicating which move it calls.
		if (move.id === 'naturepower') {
			let calls;
			if (this.battle.gen > 5) {
				if (this.battle.isTerrain('Electric Terrain')) { calls = 'Thunderbolt'; }
				else if (this.battle.isTerrain('Grassy Terrain')) { calls = 'Energy Ball'; }
				else if (this.battle.isTerrain('Misty Terrain')) { calls = 'Moonblast'; }
				else if (this.battle.isTerrain('Psychic Terrain')) { calls = 'Psychic'; }
				else { calls = 'Tri Attack'; }
			} else if (this.battle.gen > 3) { calls = 'Earthquake'; } 
			else { calls = 'Swift'; }
			let calledMove = this.battle.dex.moves.get(calls);
			text += `Calls ${Dex.getTypeIcon(this.getMoveType(calledMove, value)[0])} ${calledMove.name}`;
		}
		text += `<p>Accuracy: ${accuracy}</p>`;
		if (cooldownText) text += `<p>${cooldownText}</p>`;
		if (zEffect) text += `<p>Z-Effect: ${zEffect}</p>`;
		if (this.battle.hardcoreMode) { text += `<p class="tooltip-section">${move.shortDesc}</p>`; } 
		else {
			text += '<p class="tooltip-section">';
			if (move.priority > 1) { text += `Nearly always moves first <em>(priority +${move.priority})</em>.</p><p>`; } 
			else if (move.priority <= -1) { text += `Nearly always moves last <em>(priority &minus;${-move.priority})</em>.</p><p>`; } 
			else if (move.priority === 1) { text += `Usually moves first <em>(priority +${move.priority})</em>.</p><p>`; } 
			else { if (move.id === 'grassyglide' && this.battle.isTerrain('Grassy Terrain')) {text += 'Usually moves first <em>(priority +1)</em>.</p><p>';} }
			text += '' + (move.desc || move.shortDesc || '') + '</p>';
			if (this.battle.gameType === 'doubles' || this.battle.gameType === 'multi') {
				if (move.target === 'allAdjacent') { text += '<p>&#x25ce; Hits both foes and ally.</p>'; } 
				else if (move.target === 'allAdjacentFoes') { text += '<p>&#x25ce; Hits both foes.</p>'; }
			} else if (this.battle.gameType === 'triples') {
				if (move.target === 'allAdjacent') { text += '<p>&#x25ce; Hits adjacent foes and allies.</p>'; } 
				else if (move.target === 'allAdjacentFoes') { text += '<p>&#x25ce; Hits adjacent foes.</p>'; } 
				else if (move.target === 'any') { text += '<p>&#x25ce; Can target distant Pok&eacute;mon in Triples.</p>'; }
			} else if (this.battle.gameType === 'freeforall') {
				if (move.target === 'allAdjacent' || move.target === 'allAdjacentFoes') { text += '<p>&#x25ce; Hits all foes.</p>'; } 
				else if (move.target === 'adjacentAlly') { text += '<p>&#x25ce; Can target any foe in Free-For-All.</p>'; }
			}
			if (move.flags.defrost) { text += `<p class="movetag">The user thaws out if it is frozen.</p>`; }
			if (!move.flags.protect && !['self', 'allySide'].includes(move.target)) { text += `<p class="movetag">Not blocked by Protect <small>(and Detect, King's Shield, Spiky Shield)</small></p>`; }
			if (move.flags.bypasssub) { text += `<p class="movetag">Bypasses Substitute <small>(but does not break it)</small></p>`; }
			if (!move.flags.reflectable && !['self', 'allySide'].includes(move.target) && move.category === 'Status') { text += `<p class="movetag">${this.renderSmallFlagIcon('nonreflectable')} <small>(can't be bounced by Magic Coat/Bounce)</small></p>`; }
			if (move.flags.contact) { text += `<p class="movetag">${this.renderSmallFlagIcon('contact')} <small>(triggers Iron Barbs, Spiky Shield, etc)</small></p>`; }
			if (move.flags.sound) { text += `<p class="movetag">${this.renderSmallFlagIcon('sound')} <small>(doesn't affect Soundproof pokemon)</small></p>`; }
			if (move.flags.powder && this.battle.gen > 5) { text += `<p class="movetag">${this.renderSmallFlagIcon('powder')} <small>(doesn't affect Grass, Overcoat, Safety Goggles)</small></p>`; }
			if (move.flags.punch && ability === 'ironfist') { text += `<p class="movetag">${this.renderSmallFlagIcon('punch')} <small>(boosted by Iron Fist)</small></p>`; }
			if (move.flags.pulse && ability === 'megalauncher') { text += `<p class="movetag">${this.renderSmallFlagIcon('pulse')} <small>(boosted by Mega Launcher)</small></p>`; }
			if (move.flags.bite && ability === 'strongjaw') { text += `<p class="movetag">${this.renderSmallFlagIcon('bite')} <small>(boosted by Strong Jaw)</small></p>`; }
			if ((move.recoil || move.hasCrashDamage) && ability === 'reckless') { text += `<p class="movetag">&#x2713; Recoil <small>(boosted by Reckless)</small></p>`; }
			if (move.flags.bullet) { text += `<p class="movetag">${this.renderSmallFlagIcon('bullet')} <small>(doesn't affect Bulletproof pokemon)</small></p>`; }
			if (move.flags.slicing) { text += `<p class="movetag">${this.renderSmallFlagIcon('slicing')} <small>(boosted by Sharpness)</small></p>`; }
			if (move.flags.wind) { text += `<p class="movetag">${this.renderSmallFlagIcon('wind')} <small>(activates Wind Power and Wind Rider)</small></p>`; }
			// RBY healing move glitch
			if (this.battle.gen === 1 && !toID(this.battle.tier).includes('stadium') &&
				['recover', 'softboiled', 'rest'].includes(move.id)) {
				const hpValues = [];
				// glitches at HP values equal to `maxHP + 1 % 256` unless they are `0 % 256`
				const hp = serverPokemon.maxhp - 255;
				if (hp > 0 && hp % 256 !== 0) {
					hpValues.push(hp);
					if (hp - 256 > 0) { hpValues.push(hp - 256); }
				}
				let failMessage = hpValues.length ? `Fails if current HP is ${hpValues.join(' or ')}.` : '';
				if (hpValues.includes(serverPokemon.hp)) failMessage = `<strong class="message-error">${failMessage}</strong>`;
				if (failMessage) text += `<p>${failMessage}</p>`;
			}
			if (this.battle.gen === 1 && !toID(this.battle.tier).includes('stadium') &&
				move.id === 'substitute') {
				const selfKO = serverPokemon.maxhp % 4 === 0 ? serverPokemon.maxhp / 4 : null;
				let failMessage = selfKO ? `KOs yourself if current HP is exactly ${selfKO}.` : '';
				if (selfKO === serverPokemon.hp) failMessage = `<strong class="message-error">${failMessage}</strong>`;
				if (failMessage) text += `<p>${failMessage}</p>`;
			}
		}
		return text;
	}
	showGuardActionCDTooltip(move: Dex.Move, pokemon: Pokemon, serverPokemon: ServerPokemon, cur: number, max: number) {
		const remaining = Math.max(0, max - cur);
		const cooldownText = cur >= max ?
			`Guard Action Cooldown: Ready` :
			`Guard Action Cooldown: ${remaining} more action${remaining === 1 ? '' : 's'} <small>(${cur}/${max})</small>`;
		return this.showMoveTooltip(move, '', pokemon, serverPokemon, undefined, cooldownText);
	}
	/** The Mega forme a held mega stone would turn this active Pokemon's current species into, if any. */
	getMegaTarget(teamIndex: number | null): { target: Dex.Species, base: Dex.Species } | null {
		if (teamIndex == null) return null;
		const serverPokemon = this.battle.myPokemon?.[teamIndex];
		if (!serverPokemon) return null;
		const base = this.battle.dex.species.get(serverPokemon.speciesForme);
		const item = this.battle.dex.items.get(serverPokemon.item);
		const targetName = (item.megaStone as any)?.[base.baseSpecies];
		if (!targetName) return null;
		const target = this.battle.dex.species.get(targetName);
		return target.exists ? { target, base } : null;
	}
	/** The forme this active Pokemon would change into by Terastallizing (Ogerpon masks, Terapagos, Mega+Stellar combos). */
	getTeraFormeTarget(teamIndex: number | null, teraType: string): { target: Dex.Species, compareBase: Dex.Species } | null {
		if (teamIndex == null) return null;
		const serverPokemon = this.battle.myPokemon?.[teamIndex];
		if (!serverPokemon) return null;
		const base = this.battle.dex.species.get(serverPokemon.speciesForme);
		const root = this.battle.dex.species.get(base.baseSpecies || base.name);
		if (root.name === 'Terapagos') {
			const target = this.battle.dex.species.get('Terapagos-Stellar');
			return target.exists ? { target, compareBase: base } : null;
		}
		if (root.name === 'Ogerpon') {
			for (const formeName of root.otherFormes || []) {
				const forme = this.battle.dex.species.get(formeName);
				const battleOnly = Array.isArray(forme.battleOnly) ? forme.battleOnly : (forme.battleOnly ? [forme.battleOnly] : []);
				if (forme.exists && battleOnly.some(s => toID(s) === toID(base.name)) && forme.forme.endsWith('-Tera')) {
					return { target: forme, compareBase: base };
				}
			}
			return null;
		}
		if (/^Mega(-[A-Z])?$/.test(base.forme || '') && teraType) {
			const comboForme = `${base.forme}-${teraType}`;
			for (const formeName of root.otherFormes || []) {
				const forme = this.battle.dex.species.get(formeName);
				if (forme.exists && forme.baseSpecies === base.baseSpecies && forme.forme === comboForme) {
					return { target: forme, compareBase: base };
				}
			}
		}
		return null;
	}
	renderFormeCardHeader(target: Dex.Species) {
		const iconStyle = Dex.getPokemonIcon(target.name);
		const typeHTML = target.types.map(t => Dex.getTypeIcon(t)).join('');
		return `<p style="display:flex;align-items:center;gap:4px;margin-bottom:2px;"><span class="picon" style="${iconStyle}"></span><strong>${BattleLog.escapeHTML(target.name)}</strong> ${typeHTML}</p>`;
	}
	renderFormeStatRows(target: Dex.Species, compareBase: Dex.Species) {
		const statList: ['HP' | 'Atk' | 'Def' | 'SpA' | 'SpD' | 'Spe', 'hp' | 'atk' | 'def' | 'spa' | 'spd' | 'spe'][] = [
			['HP', 'hp'], ['Atk', 'atk'], ['Def', 'def'], ['SpA', 'spa'], ['SpD', 'spd'], ['Spe', 'spe'],
		];
		let buf = '<table style="border-collapse:collapse;font-size:11px;">';
		for (const [label, key] of statList) {
			const oldValue = compareBase.baseStats[key] || 0;
			const newValue = target.baseStats[key] || 0;
			const color = newValue > oldValue ? '#3b82f6' : newValue < oldValue ? '#dc2626' : 'inherit';
			buf += `<tr><td style="font-weight:bold;padding-right:6px;">${label}</td><td style="text-align:right;">${oldValue}</td>` +
				`<td style="padding:0 4px;">&rarr;</td><td style="text-align:right;color:${color};font-weight:bold;">${newValue}</td></tr>`;
		}
		buf += '</table>';
		return buf;
	}
	showMegaChargeTooltip(cur: number, max: number, teamIndex: number | null) {
		let text = `<p><strong>Mega Charge</strong> <small>(${cur}/${max})</small></p>`;
		const info = this.getMegaTarget(teamIndex);
		if (info) {
			const { target, base } = info;
			text += this.renderFormeCardHeader(target);
			text += this.renderFormeStatRows(target, base);
			text += `<p class="tooltip-section"><b>Ability:</b> ${BattleLog.escapeHTML(target.abilities[0] || 'Unknown')}</p>`;
			if (target.guardAction?.length) {
				const guardNames = target.guardAction.map(id => this.battle.dex.moves.get(id).name).join(', ');
				text += `<p class="tooltip-section"><b>Guard Action:</b> ${BattleLog.escapeHTML(guardNames)}</p>`;
			}
			const comboForme = `${target.forme}-Stellar`;
			const hasStellarCombo = (this.battle.dex.species.get(target.baseSpecies).otherFormes || [])
				.some(f => this.battle.dex.species.get(f).forme === comboForme);
			if (hasStellarCombo) {
				text += `<p class="tooltip-section">${BattleLog.escapeHTML(base.baseSpecies || base.name)}'s Mega forme has a Stellar ` +
					`upgrade. To use, first Mega Evolve, then while in the mega forme, Terastallize into the Stellar type.</p>`;
			}
			return `<div class="tooltipinner-wrapper">${text}</div>`;
		}
		text += `<p class="tooltip-section">Mega Evolution is a powerful mid-battle transformation that can alter type, `;
		text += `abilities, and boost stats, but requires a certain Mega Stone to be held, and ${max} Mega Charge to activate. `;
		text += `20 charge is gained per turn while no Mega is on the field. Drain rates depend on the letter associated `;
		text += `with that Mega Evolution. While Terastallized, your Mega Charge does not drain. Mega stones cannot be `;
		text += `destroyed or knocked off.</p>`;
		return `<div class="tooltipinner-wrapper">${text}</div>`;
	}
	showTeraChargeTooltip(
		cur: number, max: number, alreadyTera?: boolean, teraType?: string,
		teamIndex: number | null = null, canEmpower?: boolean
	) {
		let text = `<p><strong>Tera Charge</strong> <small>(${cur}/${max})</small></p>`;
		if (alreadyTera && !canEmpower) {
			text += `<p class="tooltip-section">Only one of your Pokemon may be Terastallized at a time - this button `;
			text += `is disabled until it reverts.</p>`;
			return `<div class="tooltipinner-wrapper">${text}</div>`;
		}
		if (alreadyTera && canEmpower) {
			// Empower never actually Terastallizes its user, so it doesn't conflict with another
			// Pokemon already being Terastallized - only arming a full Terastallize does.
			text += `<p class="tooltip-section">Terastallize is unavailable - another Pokemon is already `;
			text += `Terastallized - but Tera Empower still works, since it doesn't Terastallize this Pokemon.</p>`;
		}
		const info = cur >= max ? this.getTeraFormeTarget(teamIndex, teraType || '') : null;
		if (info) {
			const { target, compareBase } = info;
			text += this.renderFormeCardHeader(target);
			text += this.renderFormeStatRows(target, compareBase);
			text += `<p class="tooltip-section"><b>Ability:</b> ${BattleLog.escapeHTML(target.abilities[0] || 'Unknown')}</p>`;
			if (target.guardAction?.length) {
				const guardNames = target.guardAction.map(id => this.battle.dex.moves.get(id).name).join(', ');
				text += `<p class="tooltip-section"><b>Guard Action:</b> ${BattleLog.escapeHTML(guardNames)}</p>`;
			}
			const stellarComboMoves: { [k: string]: [string, string] } = {
				Glimmora: ['Tera Cannon', 'Meteor Beam'], Baxcalibur: ['Tera Sever', 'Glaive Rush'],
			};
			const comboPair = target.forme.endsWith('-Stellar') ? stellarComboMoves[target.baseSpecies] : null;
			if (comboPair) {
				text += `<p class="tooltip-section"><b>Unique Move:</b> If this Pokémon knows ${comboPair[1]}, it becomes ${comboPair[0]}.</p>`;
			} else {
				text += `<p class="tooltip-section">${BattleLog.escapeHTML(compareBase.name)} changes forme when Terastallized into its required Tera type.</p>`;
			}
			return `<div class="tooltipinner-wrapper">${text}</div>`;
		}
		if (cur < max) {
			text += `<p class="tooltip-section">Tera Empower spends 10 Tera Charge to make Tera Blast or Tera Starstorm `;
			text += `strike as though you'd Terastallized into your Tera type - changing their type and possibly their `;
			text += `category or target - without actually Terastallizing, so your own type stays the same. Usable any `;
			text += `time your Tera Charge is at least 10 but not yet full; once it's full, Terastallize instead.</p>`;
			return `<div class="tooltipinner-wrapper">${text}</div>`;
		}
		text += `<p class="tooltip-section">Terastallizing changes your Pokemon's type and boosts STAB, and requires `;
		text += `${max} Tera Charge to activate. Charge builds passively each turn, more slowly if an ally has already `;
		text += `Terastallized this battle, and drains each turn your Pokemon stays Terastallized at a rate depending `;
		text += `on its form. Charge is restored to 0 once it hits empty, reverting the Terastallization.</p>`;
		return `<div class="tooltipinner-wrapper">${text}</div>`;
	}
	showItemCardTooltip(item: ReturnType<ModdedDex['items']['get']>) {
		const searchCtor = (window as any).BattleSearch;
		if (searchCtor?.prototype?.renderItemGridRow) {
			return `<div class="tooltipinner-wrapper">${searchCtor.prototype.renderItemGridRow(item, 0, 0, '', '', true)}</div>`;
		}
		let text = `<p><strong>${item.name}</strong></p><p>${BattleLog.escapeHTML(item.shortDesc || item.desc || '')}</p>`;
		return `<div class="tooltipinner-wrapper">${text}</div>`;
	}
	showEffectivenessTooltip(payload: string) {
		const esc = (s: string) => BattleLog.escapeHTML(s);
		const POS_COLOR = '#3d7dca';
		const NEG_COLOR = '#c43b3b';
		const MAGIC_COLOR = '#ff5fa9';
		const MAGIC_TEXT_COLOR = '#a3155f';
		const ABILITY_TEXT_COLOR = '#136b3a';
		const TERA_COLOR = '#0d9488';
		const TERA_TEXT_COLOR = '#0f766e';
		const styledCaption = (effectLabel: string) => BattleLog.effectivenessCaption(effectLabel, targetName);
		const TYPE_COLORS: Record<string, string> = {
			Normal: '#A8A878', Fire: '#F08030', Water: '#6890F0', Electric: '#F8D030', Grass: '#78C850',
			Ice: '#98D8D8', Fighting: '#C03028', Poison: '#A040A0', Ground: '#E0C068',
			Flying: '#A890F0', Psychic: '#F85888', Bug: '#A8B820', Rock: '#B8A038',
			Ghost: '#705898', Dragon: '#7038F8', Dark: '#705848', Steel: '#B8B8D0', Fairy: '#EE99AC',
		};
		const cardBg = (t1: string, t2?: string) => {
			const c1 = TYPE_COLORS[t1] || '#888';
			const c2 = t2 ? (TYPE_COLORS[t2] || '#888') : c1;
			return `background:linear-gradient(135deg, ${c1}55, ${c2}55);`;
		};
		const typeIcon = (type: string) => this.renderSmallTypeIcon(type);
		const flagIcon = (flag: string): string | null => this.renderSmallFlagIcon(flag);
		const badgeFor = (mod: number) => {
			const positive = mod > 0;
			const absMod = Math.abs(mod);
			let icon: string;
			if (absMod >= 2) icon = 'quatro.png';
			else if (absMod >= 1.5) icon = 'tres.png';
			else if (absMod >= 1) icon = 'dos.png';
			else icon = 'uno.png';
			const iconUrl = `https://play.pokemonshowdown.com/sprites/misc/${icon}`;
			const style = positive ?
				'filter: brightness(0) saturate(100%) invert(37%) sepia(93%) saturate(1247%) hue-rotate(199deg) brightness(97%) contrast(101%);' :
				'filter: brightness(0) saturate(100%) invert(20%) sepia(87%) saturate(3492%) hue-rotate(353deg) brightness(94%) contrast(93%); transform: scaleY(-1);';
			return `<img src="${iconUrl}" style="position:absolute;top:-4px;right:-6px;width:10px;height:10px;${style}" />`;
		};
		const multLabel = (mult: number) => '×' + (mult >= 10 ? mult.toFixed(0) : mult.toFixed(2)).replace(/\.?0+$/, '');
		const multText = (mult: number, mod: number) => {
			const color = mod > 0 ? POS_COLOR : mod < 0 ? NEG_COLOR : 'inherit';
			return `<strong style="color:${color};">${multLabel(mult)}</strong>`;
		};
		const stepMult = (mod: number) => (mod === 0 ? 1 : Math.pow(2, mod));
		const tierText = (mult: number) => {
			if (mult > 1) {
				if (mult >= Math.sqrt(4 * 5)) return 'Supremely effective!';
				if (mult >= Math.sqrt(3 * 4)) return 'Extremely effective!';
				if (mult >= Math.sqrt(2 * 3)) return 'Severely effective!';
				if (mult >= Math.sqrt(1.5 * 2)) return 'Super effective!';
				return 'Very effective!';
			}
			if (mult < 1) {
				if (mult <= Math.sqrt(0.2 * 0.25)) return 'Ineffective...';
				if (mult <= Math.sqrt(0.25 * (1 / 3))) return 'Barely effective...';
				if (mult <= Math.sqrt((1 / 3) * 0.5)) return 'Hardly effective...';
				if (mult <= Math.sqrt(0.5 * (1 / 1.5))) return 'Not very effective...';
				return 'Mostly effective...';
			}
			return 'Neutral';
		};
		const [headerStr, entriesStr] = (payload || '').split('##');
		const [moveName, moveType, moveType2, moveCategory, moveFlagsStr, targetName, targetSpecies, targetType1, targetType2, totalModStr, targetIsTeraStr] = (headerStr || '').split('~');		const totalMod = parseFloat(totalModStr) || 0;
		const targetIsTerastallized = targetIsTeraStr === '1';
		const moveFlags = (moveFlagsStr ? moveFlagsStr.split(',').filter(Boolean) : [])
			.map(f => flagIcon(f)).filter((html): html is string => html !== null);
		const cardStyle = (t1: string, t2?: string, basis = '50%') => `position:relative;border:1px solid #999;border-radius:5px;padding:4px 6px;flex:1 1 ${basis};min-width:0;${cardBg(t1, t2)}`;		const flagsWrap = 'display:flex;flex-wrap:wrap;gap:3px;max-width:132px;margin-top:2px;';
		const title = `<div style="font-weight:bold;font-size:12px;padding-bottom:4px;margin-bottom:6px;border-bottom:1px solid #ccc;">Effectiveness</div>`;
		let header = `<div style="display:flex;align-items:stretch;gap:6px;">`;
		header += `<div style="${cardStyle(moveType, moveType2, '58%')}">`;
		header += `<div style="position:absolute;top:3px;right:3px;">${Dex.getCategoryIcon(moveCategory)}</div>`;
		header += `<strong style="display:block;padding-right:34px;">${esc(moveName || (moveType ? moveType + ' Attack' : 'Attack'))}</strong>`;
		header += `<div style="display:flex;gap:3px;margin-top:2px;">${typeIcon(moveType)}${moveType2 ? typeIcon(moveType2) : ''}</div>`;
		if (moveFlags.length) header += `<div style="${flagsWrap}">${moveFlags.join('')}</div>`;
		header += `</div>`;
		header += `<div style="align-self:center;font-weight:bold;font-size:11px;">VS.</div>`;
		header += `<div style="${cardStyle(targetType1, targetType2, '38%')}text-align:center;">`;
		header += `<span class="picon" style="${Dex.getPokemonIcon(targetSpecies || targetName)}"></span>`;
		header += `<div><strong>${esc(targetName || '?')}</strong></div>`;
		header += `<div style="display:flex;gap:3px;margin-top:2px;justify-content:center;">${typeIcon(targetType1)}${targetType2 ? typeIcon(targetType2) : ''}</div>`;
		header += `</div></div>`;
				const entries = (entriesStr || '').split(';').filter(Boolean).map(entry => {
			const [kind, label, defendingType, modStr, effectLabel, immuneStr, rawModStr] = entry.split('~');
			return {
				kind, label, defendingType, mod: parseFloat(modStr) || 0, effectLabel: effectLabel || '',
				immune: immuneStr === '1',
				rawMod: (rawModStr !== undefined && rawModStr !== '') ? parseFloat(rawModStr) : undefined,
			};
		}).sort((a, b) => (b.immune ? -100 : b.mod) - (a.immune ? -100 : a.mod));
		let rows = '';
		for (const e of entries) {
			if (!e.mod && !e.immune && !e.effectLabel) continue;
			const flagHtml = e.kind === 'flag' ? flagIcon(e.label) : null;
			const sourceIcon = e.kind === 'type' ? typeIcon(e.label) : flagHtml;
			const isStackedMagic = e.effectLabel === 'Magic Move + Magic Dust';
			const isMagicBypass = isStackedMagic || e.effectLabel === 'Magic Move' || e.effectLabel === 'Magic Dust';
			const magicBadgeText = isStackedMagic ? 'MAGIC²(1x)' : `MAGIC(${e.kind === 'flag' ? '0.75' : '0.5'}x)`;
			const levitateParts = e.effectLabel?.startsWith('LEVITATE_STYLE:') ? e.effectLabel.split(':') : null;
			const levitateWouldBeMod = levitateParts ? (parseFloat(levitateParts[2]) || 0) : 0;
			// stepMult/multLabel (defined above) give the real fractional multiplier this fork's
			// effectiveness system actually uses - the old ×2/×0.5 bucketing only fit a plain
			// integer-stage system and collapsed any fractional mod (e.g. -0.415) to the wrong value.
			const levitateWouldBeText = levitateWouldBeMod <= -99 ? '0x' : multLabel(stepMult(levitateWouldBeMod));
			// levitateParts entries go through styledCaption too now (not excluded) - that's the one
			// place (battle-log.ts's effectivenessCaption) that already knows Windswept isn't an
			// ability and colors it accordingly, so the badge below can just read that color back
			// instead of duplicating the same "is this Windswept" check here.
			const quirkStyle = e.effectLabel && !isMagicBypass ? styledCaption(e.effectLabel) : null;
			const hasQuirkChange = e.kind === 'type' && e.rawMod !== undefined && e.rawMod !== e.mod && !!quirkStyle;
			const quirkName = hasQuirkChange ? (e.effectLabel.slice(e.effectLabel.indexOf(':') + 1).split(':')[0] || 'Quirk') : '';
			const iconStack = sourceIcon ?
				`<span style="position:relative;display:inline-block;">${sourceIcon}${e.immune ? '' : badgeFor(e.mod)}</span>` :
				`<small${quirkStyle ? ` style="color:${quirkStyle.color};"` : ''}>${esc(e.label)}</small>`;
			// e.defendingType is a real type name for every immune row (the fully-immune-type and
			// flag-immunity chain pushes in the sim both always supply a real type, or '' - which the
			// !e.defendingType check below already handles) - only EFFECT_QUIRK/ABILITY_QUIRK rows
			// deliberately repurpose this field to hold a source name instead of a type.
			const defendingTypeIsAbility =
				!!e.effectLabel?.startsWith('EFFECT_QUIRK:') || !!e.effectLabel?.startsWith('ABILITY_QUIRK:');
			const targetIcon = !e.defendingType ? '' :
				defendingTypeIsAbility ? `<small>${esc(e.defendingType)}</small>` : typeIcon(e.defendingType);
			const rowMult = levitateParts ?
					`<strong style="color:${quirkStyle?.color || ABILITY_TEXT_COLOR};margin-right:6px;">${esc((levitateParts[1] || 'Levitate').toUpperCase())}(0x)</strong> <s style="opacity:0.6;">${levitateWouldBeText}</s>` :
				e.immune ? multText(0, -1) :
				isMagicBypass ? `<strong style="color:${MAGIC_TEXT_COLOR};margin-right:6px;">${magicBadgeText}</strong> <s style="opacity:0.6;">0x</s>` :
				hasQuirkChange ?
					`<strong style="color:${quirkStyle!.color};margin-right:6px;">${esc(quirkName)} (${multLabel(Math.pow(2, e.mod))})</strong> <s style="opacity:0.6;">${e.rawMod! <= -99 ? '0x' : multLabel(Math.pow(2, e.rawMod!))}</s>` :
				e.kind === 'type' ? multText(Math.pow(2, e.mod), e.mod) :
				e.kind === 'flag' ? multText(e.mod > 0 ? 1.5 : 0.75, e.mod) :
				multText(Math.pow(2, e.mod), e.mod);
			rows += `<div style="display:flex;flex-direction:column;gap:1px;padding:1px 0;">`;
			rows += `<span style="display:flex;align-items:center;gap:4px;">`;
			rows += iconStack;
			if (targetIcon) { rows += ` <small>vs</small> ${targetIcon}`; }
			rows += `<span style="margin-left:auto;flex:0 0 auto;min-width:34px;font-size:11px;display:flex;align-items:center;justify-content:flex-end;">${rowMult}</span>`;
			rows += `</span></div>`;
		}
		if (!rows) rows = `<p class="tooltip-section">No individual contributions recorded.</p>`;
		// A one-line explainer for whichever magic-bypass mechanism(s) actually fired, so the
		// MAGIC(...x) rows below don't show up unexplained.
		const magicLabels = new Set(entries.map(e => e.effectLabel).filter(
			(l): l is string => l === 'Magic Move' || l === 'Magic Dust' || l === 'Magic Move + Magic Dust' ||
				l === 'Magic Dust flips this resistance into a weakness'
		));
		// The MAGIC flag icon shown in the move's own header row (above) can't be explained by the
		// per-row bypass labels above - those only exist when there was an immunity to bypass, but
		// a "MAGIC" flag icon shows up on every hit from a magic-flagged move regardless. Most moves
		// that carry it (Diamond Storm, Foul Play, Payback, ...) just always have it as part of
		// their own dex data, but a move can also gain it only for this specific hit if something
		// (currently only Metronome) added it dynamically - detected by the live flags on this hit
		// including "magic" while the move's own static definition doesn't.
		const dynamicMagicFlag = !!moveFlagsStr?.split(',').includes('magic') &&
			!this.battle.dex.moves.get(moveName || '').flags?.magic;
		let magicNote = '';
		if (magicLabels.size || dynamicMagicFlag) {
			const lines: string[] = [];
			if (dynamicMagicFlag) lines.push('Metronome adds Magic to its called move');
			if (magicLabels.has('Magic Move')) lines.push('Magic Moves ignore type based immunities');
			if (magicLabels.has('Magic Dust')) lines.push('Magic Dust removes your type based immunities');
			if (magicLabels.has('Magic Move + Magic Dust')) {
				lines.push('Magic Moves + Magic Dust together turn a type based immunity fully neutral');
			}
			if (magicLabels.has('Magic Dust flips this resistance into a weakness')) {
				lines.push("Magic Dust turns a Ghost-type's contact resistance into a weakness");
			}
			magicNote = `<div style="margin-top:4px;padding:3px 5px;border-radius:4px;font-size:10px;font-style:italic;` +
				`color:${MAGIC_TEXT_COLOR};background:${MAGIC_COLOR}22;border:1px solid ${MAGIC_COLOR}66;">` +
				lines.map(esc).join('<br />') + `</div>`;
		}
		// Move-flag weaknesses/resistances are always derived from a Pokemon's own base type (see
		// Pokemon#runEffectiveness in the sim) - only actually worth pointing out when the target is
		// currently Terastallized (only then is there a displayed Tera type to mistake this for), not
		// on every flag row in every battle regardless of whether Tera has ever come up.
		let teraFlagNote = '';
		if (targetIsTerastallized && entries.some(e => e.kind === 'flag')) {
			teraFlagNote = `<div style="margin-top:4px;padding:3px 5px;border-radius:4px;font-size:10px;font-style:italic;` +
				`color:${TERA_TEXT_COLOR};background:${TERA_COLOR}22;border:1px solid ${TERA_COLOR}66;">` +
				`Move-flag weaknesses/resistances are always based on a Pokémon's own type and are never changed by Terastallizing.` +
				`</div>`;
		}
		// One banner per distinct caption, not one per row - Bitter Extract (and similar quirks that
		// apply to more than one type in the matchup) would otherwise show the exact same caption
		// once above each affected row instead of once for the whole card, unlike every other note
		// here (magicNote above, the overall summary below).
		const quirkTexts = new Map<string, { text: string; color: string; bg: string; border: string }>();
		for (const e of entries) {
			const isBypass = e.effectLabel === 'Magic Move + Magic Dust' || e.effectLabel === 'Magic Move' ||
				e.effectLabel === 'Magic Dust' || e.effectLabel === 'Magic Dust flips this resistance into a weakness';
			if (!e.effectLabel || isBypass) continue;
			const styled = styledCaption(e.effectLabel);
			if (styled && !quirkTexts.has(styled.text)) quirkTexts.set(styled.text, styled);
		}
		let quirkNote = '';
		// forEach rather than 'for...of' over a Map iterator - this project's TS target down-levels
		// that into code that reads a nonexistent '.length' off the iterator, silently looping zero
		// times instead of throwing, so the banner would just never appear with no error anywhere.
		quirkTexts.forEach(styled => {
			quirkNote += `<div style="margin-top:4px;padding:3px 5px;border-radius:4px;font-size:10px;font-style:italic;` +
				`color:${styled.color};background:${styled.bg};border:1px solid ${styled.border};">${esc(styled.text)}</div>`;
		});
		// totalMod carries the real -99 sentinel through unclamped for a genuine (non-bypassed)
		// immunity (see battle-actions.ts's isFullyImmune branch) - stepMult(-99) is technically
		// a valid but minuscule multiplier (2^-99), which tierText then reads as merely
		// "Ineffective..." like an extreme resist, rather than as the hard block it actually is.
		const isFullyImmuneOverall = totalMod <= -99;
		const overallMult = isFullyImmuneOverall ? 0 : stepMult(totalMod);
		const overallTierText = isFullyImmuneOverall ? 'Immune' : tierText(overallMult);
		const overallMultText = isFullyImmuneOverall ? multText(0, -1) : multText(overallMult, totalMod);
		const overall = `<div style="display:flex;align-items:center;gap:8px;margin-top:6px;padding-top:6px;border-top:1px solid #ccc;">` +
			`<strong style="font-size:11px;">Overall</strong>` +
			`<div style="width:1px;align-self:stretch;background:#ccc;"></div>` +
			`<span style="font-size:11px;">${overallTierText}</span>` +
			`<span style="margin-left:auto;flex:0 0 auto;font-size:16px;display:flex;align-items:center;">${overallMultText}</span>` +
			`</div>`;
		return `<div class="tooltipinner-wrapper">${title}${header}${magicNote}${teraFlagNote}${quirkNote}${rows}${overall}</div>`;
	}
	/**
	 * Needs either a Pokemon or a ServerPokemon, but note that neither are guaranteed: If you hover over a possible switch-in that's
	 * never been switched in before, you'll only have a ServerPokemon, and if you hover over an opponent's pokemon, you'll only have a Pokemon.
	 * isActive is true if hovering over a pokemon in the battlefield, and false if hovering over a pokemon in the Switch menu.
	 */
		showPokemonTooltip(clientPokemon: Pokemon | null, serverPokemon?: ServerPokemon | null, isActive?: boolean, illusionIndex?: number, restricted?: boolean) {
			// clientPokemon without a searchid has never actually been switched in/revealed (e.g. a
			// Team Preview placeholder passed just so its persistent badges can render) - not a
			// reliable HP/status source, so serverPokemon (always accurate for your own team) wins.
			const pokemon = (clientPokemon?.searchid ? clientPokemon : null) || serverPokemon || clientPokemon!;
		let text = '';
		let genderBuf = '';
		const gender = pokemon.gender;
		if (gender === 'M' || gender === 'F') { genderBuf = ` <img src="${Dex.fxPrefix}gender-${gender.toLowerCase()}.png" alt="${gender}" width="7" height="10" class="pixelated" /> `; }
		const ignoreNicks = this.battle.ignoreNicks || this.battle.ignoreOpponent;
		const nickname = ignoreNicks ? Dex.species.get(pokemon.speciesForme).baseSpecies : pokemon.name;
		let name = BattleLog.escapeHTML(nickname);
		if (pokemon.speciesForme !== nickname) { name += ` <small>(${BattleLog.escapeHTML(pokemon.speciesForme)})</small>`; }
		let levelBuf = (pokemon.level !== 100 ? ` <small>L${pokemon.level}</small>` : ``);
		if (!illusionIndex || illusionIndex === 1) {
			text += `<h2 style="position:relative;">${this.renderSizeInfo(pokemon, clientPokemon, serverPokemon)}${name}${genderBuf}${illusionIndex ? '' : levelBuf}<br />`;
			if (clientPokemon?.volatiles.formechange) {
				if (clientPokemon.volatiles.transform) { text += `<small>(Transformed into ${clientPokemon.volatiles.formechange[1]})</small><br />`; } 
				else { text += `<small>(Changed forme: ${clientPokemon.volatiles.formechange[1]})</small><br />`; }
			}
			let types = serverPokemon?.terastallized ? [serverPokemon.teraType] : this.getPokemonTypes(pokemon);
			let knownPokemon = serverPokemon || clientPokemon!;
			if (pokemon.terastallized) { text += `<small>(Terastallized)</small><br />`; } 
			else if (clientPokemon?.volatiles.typechange || clientPokemon?.volatiles.typeadd) { text += `<small>(Type changed)</small><br />`; }
			text += `<span class="textaligned-typeicons">${types.map(type => Dex.getTypeIcon(type)).join(' ')}</span>`;
			if (pokemon.terastallized) { text += `&nbsp; &nbsp; <small>(base: <span class="textaligned-typeicons">${this.getPokemonTypes(pokemon, true).map(type => Dex.getTypeIcon(type)).join(' ')}</span>)</small>`; } 
			else if (knownPokemon.teraType && !this.battle.rules['Terastal Clause']) { text += `&nbsp; &nbsp; <small>(Tera Type: <span class="textaligned-typeicons">${Dex.getTypeIcon(knownPokemon.teraType)}</span>)</small>`; }
			text += `</h2>`;
		}
		if (illusionIndex) { text += `<p class="tooltip-section"><strong>Possible Illusion #${illusionIndex}</strong>${levelBuf}</p>`; }
		if (pokemon.fainted) { text += '<p><small>HP:</small> (fainted)</p>'; } 
		else if (this.battle.hardcoreMode) {
			if (serverPokemon) {
				const auraTurns = (pokemon.status === 'aura') ? (Number((clientPokemon as any)?.auraTime) || 0) : 0;
				const status = pokemon.status
				? ` ${this.renderStatusIcon(pokemon.status)}${auraTurns ? ` <small>- ${auraTurns} Turn${auraTurns === 1 ? '' : 's'}</small>` : ''}`
				: '';
				text += `<p><small>HP:</small> ${serverPokemon.hp}/${serverPokemon.maxhp}${status}</p>`;
			}
		} else {
			let exacthp = '';
			if (serverPokemon) { exacthp = ` (${serverPokemon.hp}/${serverPokemon.maxhp})`; } 
			else if (pokemon.maxhp === 48) { exacthp = ` <small>(${pokemon.hp}/${pokemon.maxhp} pixels)</small>`; }
			const auraTurns = (pokemon.status === 'aura') ? (Number((clientPokemon as any)?.auraTime) || 0) : 0;
			const status = pokemon.status
			? ` ${this.renderStatusIcon(pokemon.status)}${auraTurns ? ` <small>- ${auraTurns} Turn${auraTurns === 1 ? '' : 's'}</small>` : ''}`
			: '';
			text += `<p><small>HP:</small> ${Pokemon.getHPText(pokemon, this.battle.reportExactHP)}${exacthp}${status}`;
			if (clientPokemon) {
				if (pokemon.status === 'tox') {
					if (pokemon.ability === 'Poison Heal' || pokemon.ability === 'Magic Guard') { text += ` <small>Would take if ability removed: ${Math.floor(100 / 16 * Math.min(clientPokemon.statusData.toxicTurns + 1, 15))}%</small>`; } 
					else { text += ` Next damage: ${Math.floor(100 / (clientPokemon.volatiles['dynamax'] ? 32 : 16) * Math.min(clientPokemon.statusData.toxicTurns + 1, 15))}%`; }
				} else if (pokemon.status === 'slp') { text += ` Turns asleep: ${clientPokemon.statusData.sleepTurns}`; }
			}
			text += '</p>';
		}
		const supportsAbilities = this.battle.gen > 2 && !this.battle.tier.includes("Let's Go");
		let abilityText = '';
		if (supportsAbilities) { abilityText = this.getPokemonAbilityText(clientPokemon, serverPokemon, isActive, !!illusionIndex && illusionIndex > 1, restricted); }
		let itemText = '';
		let resolvedItemId = '';
		if (serverPokemon && !restricted) {
			let item = '';
			let itemEffect = '';
			if (clientPokemon?.prevItem) {
				item = 'None';
				let prevItem = this.battle.dex.items.get(clientPokemon.prevItem).name;
				itemEffect += clientPokemon.prevItemEffect ? prevItem + ' was ' + clientPokemon.prevItemEffect : 'was ' + prevItem;
			}
			if (serverPokemon.item) { item = this.battle.dex.items.get(serverPokemon.item).name; resolvedItemId = serverPokemon.item; }
			if (itemEffect) itemEffect = ' (' + itemEffect + ')';
			if (item) itemText = '<small>Item:</small> ' + item + itemEffect;
		} else if (clientPokemon) {
			let item = '';
			let itemEffect = clientPokemon.itemEffect || '';
			if (clientPokemon.prevItem) {
				item = 'None';
				if (itemEffect) itemEffect += '; ';
				let prevItem = this.battle.dex.items.get(clientPokemon.prevItem).name;
				itemEffect += clientPokemon.prevItemEffect ? prevItem + ' was ' + clientPokemon.prevItemEffect : 'was ' + prevItem;
			}
			const knownItem = restricted ? (clientPokemon as any).revealedItem : pokemon.item;
			if (knownItem) { item = this.battle.dex.items.get(knownItem).name; resolvedItemId = knownItem; }
			if (itemEffect) itemEffect = ' (' + itemEffect + ')';
			if (item) itemText = '<small>Item:</small> ' + item + itemEffect;
		}
		text += this.renderWeaponState(clientPokemon, restricted ? null : serverPokemon);
		text += this.renderStats(clientPokemon, restricted ? null : serverPokemon, !isActive);
		if (abilityText) { text += `<p>${abilityText}</p>`; }
		if (itemText) {
			const iconOf = (item: string) => `<span style="display:inline-block;width:24px;height:24px;vertical-align:middle;${Dex.getItemIcon(item, 24 / 96)}"></span> `;
			const itemIcon = resolvedItemId ? iconOf(resolvedItemId) : '';
			text += `<p>${itemIcon}${itemText}</p>`;
		}
		if (!restricted) {
			text += this.renderGuardActionBadge(clientPokemon);
			// Misc section, underneath Guard Action (not part of it) - no visual differentiation
			// needed between these, just keep them sorted alphabetically by name as they're added.
			text += this.renderDragonCheerBadge(clientPokemon);
			text += this.renderDreamerBadge(clientPokemon);
			text += this.renderLightChargeBadge(clientPokemon);
			text += this.renderStockpileBadge(clientPokemon);
		}
		if (serverPokemon && !isActive && !restricted) {
			// move list
			text += `<p class="tooltip-section">`;
			const battlePokemon = clientPokemon || this.battle.findCorrespondingPokemon(pokemon);
			const currentGuardActionId = clientPokemon?.guardActionMoveId ? toID(clientPokemon.guardActionMoveId) : null;
			for (const moveid of serverPokemon.moves) {
				if (currentGuardActionId && toID(moveid) === currentGuardActionId) continue;
				const move = this.battle.dex.moves.get(moveid);
				let moveName = `&#8226; ${move.name}`;
				if (battlePokemon?.moveTrack) {
					for (const row of battlePokemon.moveTrack) {
						if (moveName === row[0]) {
							moveName = this.getPPUseText(row, true);
							break;
						}
					}
				}
				text += `${moveName}<br />`;
			}
			text += '</p>';
		} else if (!this.battle.hardcoreMode && clientPokemon?.moveTrack.length) {
			// move list (guessed)
			text += `<p class="tooltip-section">`;
			for (const row of clientPokemon.moveTrack) { text += `${this.getPPUseText(row)}<br />`; }
			if (clientPokemon.moveTrack.filter(([moveName]) => {
				if (moveName.startsWith('*')) return false;
				const move = this.battle.dex.moves.get(moveName);
				return move.name !== 'Mimic';
			}).length > 4) { text += `(More than 4 moves is usually a sign of Illusion Zoroark/Zorua.) `; }
			if (this.battle.gen === 3) { text += `(Pressure is not visible in Gen 3, so in certain situations, more PP may have been lost than shown here.) `; }
			if (this.pokemonHasClones(clientPokemon)) { text += `(Your opponent has two indistinguishable Pokémon, making it impossible for you to tell which one has which moves/ability/item.) `; }
			text += `</p>`;
		}
		// Weaknesses/Resistances/Immunities (folding in whatever a confirmed ability or active
		// volatile changes, with each altered section's header naming the source - see
		// renderBucketLines) used to be inline paragraphs competing for space with everything else
		// in the tooltip's main body - split out into its own attached panel off the right edge
		// instead, so it reads as a distinct reference block rather than clutter mixed into the
		// Pokémon's own details. This has to stay in normal flex flow (not position:absolute
		// floating past .tooltip's own edge) - placeTooltip positions the tooltip by measuring
		// .tooltip's own outerWidth(), which position:absolute content never contributes to, so an
		// absolutely-positioned panel would silently get placed off past the edge of whatever
		// available space that (wrong, too-narrow) measurement thought it had. The 'tooltip-with-panel'
		// class is placeTooltip's own cue to widen .tooltip's actual box to match.
		const matchupsBody = this.renderTypeMatchups(clientPokemon, restricted ? null : serverPokemon);
		if (!matchupsBody) return text;
		return (
			`<div class="tooltip-with-panel" style="display:flex;">` +
				`<div style="flex:1 1 auto;min-width:0;">${text}</div>` +
				`<div style="flex:0 0 232px;width:232px;border-left:1px solid #888888;padding-left:6px;">` +
					matchupsBody +
				`</div>` +
			`</div>`
		);
	}
	showFieldTooltip() {
		const scene = this.battle.scene as unknown as BattleScene;
		let buf = `<table style="border: 0; border-collapse: collapse; vertical-align: top; padding: 0; width: 100%"><tr>`;
		let atLeastOne = false;
		for (const side of this.battle.sides) {
			const sideConditions = scene.sideConditionsLeft(side, true);
			if (sideConditions) atLeastOne = true;
			buf += `<td><p class="tooltip-section"><strong>${BattleLog.escapeHTML(side.name)}</strong>${sideConditions || "<br />(no conditions)"}</p></td>`;
		}
		buf += `</tr><table>`;
		if (!atLeastOne) buf = ``;
		let weatherbuf = scene.weatherLeft() + scene.terrainLeft();
		for (const pseudoWeather of this.battle.pseudoWeather) { weatherbuf += scene.pseudoWeatherLeft(pseudoWeather); }
		if (!weatherbuf) weatherbuf = `(no weather)`;
		if (weatherbuf.startsWith('<br />')) { weatherbuf = weatherbuf.slice(6); }
		buf = `<p>${weatherbuf}</p>` + buf;
		return `<p>${buf}</p>`;
	}
	// Does this Pokémon's trainer have two of these Pokémon that are indistinguishable? (Same nickname, species, forme, level, gender, and shininess.)
	pokemonHasClones(pokemon: Pokemon) {
		const side = pokemon.side;
		if (side.battle.speciesClause) return false;
		for (const ally of side.pokemon) { if (pokemon !== ally && pokemon.searchid === ally.searchid) { return true; } }
		return false;
	}
	calculateModifiedStats(clientPokemon: Pokemon | null, serverPokemon: ServerPokemon, statStagesOnly?: boolean) {
		let stats = { ...serverPokemon.stats };
		let pokemon = clientPokemon || serverPokemon;
		const isPowerTrick = clientPokemon?.volatiles['powertrick'];
		for (const statName of Dex.statNamesExceptHP) {
			let sourceStatName = statName;
			if (isPowerTrick) {
				if (statName === 'atk') sourceStatName = 'def';
				if (statName === 'def') sourceStatName = 'atk';
			}
			stats[statName] = serverPokemon.stats[sourceStatName];
			if (!clientPokemon) continue;
			const clientStatName = clientPokemon.boosts.spc && (statName === 'spa' || statName === 'spd') ? 'spc' : statName;
			const boostLevel = clientPokemon.boosts[clientStatName];
			if (boostLevel) {
				let boostTable = [1, 1.5, 2, 2.5, 3, 3.5, 4];
				if (boostLevel > 0) { stats[statName] *= boostTable[boostLevel]; } 
				else {
					if (this.battle.gen <= 2) boostTable = [1, 100 / 66, 2, 2.5, 100 / 33, 100 / 28, 4];
					stats[statName] /= boostTable[-boostLevel];
				}
				stats[statName] = Math.floor(stats[statName]);
			}
		}
		if (statStagesOnly) return stats;
		const ability = toID(clientPokemon?.effectiveAbility(serverPokemon) ?? (serverPokemon.ability || serverPokemon.baseAbility));
		// check for burn, paralysis, guts, quick feet
		if (pokemon.status) {
			if (this.battle.gen > 2 && ability === 'guts') { stats.atk = Math.floor(stats.atk * 1.5); } 
			else if (this.battle.gen < 2 && pokemon.status === 'brn') { stats.atk = Math.floor(stats.atk * 0.5); }
			// Paralysis is calculated later in newer generations, so we need to apply it early here
			if (this.battle.gen <= 2 && pokemon.status === 'par') { stats.spe = Math.floor(stats.spe * 0.25); }
		}
		// gen 1 doesn't support items
		if (this.battle.gen <= 1) {
			for (const statName of Dex.statNamesExceptHP) { if (stats[statName] > 999) stats[statName] = 999; }
			return stats;
		}
		let item = toID(serverPokemon.item);
		let speedHalvingEVItems = ['machobrace', 'poweranklet', 'powerband', 'powerbelt', 'powerbracer', 'powerlens', 'powerweight',];
		if (
			(ability === 'klutz' && !speedHalvingEVItems.includes(item)) ||
			this.battle.hasPseudoWeather('Magic Room') ||
			clientPokemon?.volatiles['embargo']
		) { item = '' as ID; }
		const species = this.battle.dex.species.get(serverPokemon.speciesForme).baseSpecies;
		const isTransform = clientPokemon?.volatiles.transform;
		const speciesName = isTransform && clientPokemon?.volatiles.formechange?.[1] && this.battle.gen <= 4 ? this.battle.dex.species.get(clientPokemon.volatiles.formechange[1]).baseSpecies : species;
		let attackModifiers = [];
		let defenseModifiers = [];
		let spattackModifiers = [];
		let spdefenseModifiers = [];
		let speedModifiers = [];
		// check for light ball, thick club, metal/quick powder
		// the only stat modifying items in gen 2 were light ball, thick club, metal powder
		if (item === 'lightball' && speciesName === 'Pikachu' && this.battle.gen !== 4) {
			if (this.battle.gen > 4) stats.atk *= 2;
			stats.spa *= 2;
		}
		if (item === 'thickclub') { if (speciesName === 'Marowak' || speciesName === 'Cubone') { stats.atk *= 2; } }
		if (speciesName === 'Ditto' && !(clientPokemon && 'transform' in clientPokemon.volatiles)) {
			if (item === 'quickpowder') { speedModifiers.push(2); }
			if (item === 'metalpowder') {
				if (this.battle.gen === 2) {
					stats.def = Math.floor(stats.def * 1.5);
					stats.spd = Math.floor(stats.spd * 1.5);
				} else { stats.def *= 2; }
			}
		}
		// check abilities other than Guts and Quick Feet
		// check items other than light ball, thick club, metal/quick powder
		if (this.battle.gen <= 2) { return stats; }
		let weather = this.battle.weather;
		if (this.battle.abilityActive(['Air Lock', 'Cloud Nine'])) { weather = '' as ID; }
		if (item === 'choiceband' && !clientPokemon?.volatiles['dynamax']) { stats.atk = Math.floor(stats.atk * 1.5); }
		if (ability === 'purepower' || ability === 'hugepower') { stats.atk *= 2; }
		if (ability === 'hustle' || (ability === 'gorillatactics')) { stats.atk = Math.floor(stats.atk * 1.5); }
		if (weather) {
			if (this.pokemonHasType(pokemon, 'Rock') && weather === 'sandstorm') { stats.spd = Math.floor(stats.spd * 1.5); }
			if (weather === 'sandstorm' && ability === 'sandveil') { stats.def *= 1.2, spdefenseModifiers.push(4915); }
			if (this.pokemonHasType(pokemon, 'Ice') && weather === 'snowscape') { stats.def = Math.floor(stats.def * 1.5); }
			if (ability === 'sandrush' && weather === 'sandstorm') { speedModifiers.push(2); }
			if (ability === 'slushrush' && (weather === 'hail' || weather === 'snowscape')) { speedModifiers.push(2); }
			if (item !== 'utilityumbrella') {
				if (weather === 'sunnyday' || weather === 'desolateland') {
					if (ability === 'chlorophyll') { speedModifiers.push(2); }
					if (ability === 'solarpower') { stats.spa = Math.floor(stats.spa * 1.5); }
					if (ability === 'orichalcumpulse') { stats.atk = Math.floor(stats.atk * 1.3333); }
					let allyActive = clientPokemon?.side.active;
					if (allyActive) {
						for (const ally of allyActive) {
							if (!ally || ally.fainted) continue;
							let allyAbility = this.getAllyAbility(ally);
							if (allyAbility === 'Flower Gift' && (ally.getSpecies().baseSpecies === 'Cherrim' || this.battle.gen <= 4)) {
								stats.atk = Math.floor(stats.atk * 1.5);
								stats.spd = Math.floor(stats.spd * 1.5);
							}
						}
					}
				}
				if (weather === 'raindance' || weather === 'primordialsea') { if (ability === 'swiftswim') { speedModifiers.push(2); } }
			}
		}
		if (ability === 'defeatist' && serverPokemon.hp <= serverPokemon.maxhp / 2) {
			stats.atk = Math.floor(stats.atk * 0.5);
			stats.spa = Math.floor(stats.spa * 0.5);
		}
		if (ability === 'lightmetal') { speedModifiers.push(1.2); }
		if (clientPokemon) {
			if (clientPokemon.volatiles['slowstart']) {
				stats.atk = Math.floor(stats.atk * 0.5);
				speedModifiers.push(0.5);
			}
			if (ability === 'unburden' && clientPokemon.volatiles['itemremoved'] && !item) { speedModifiers.push(2); }
			for (const statName of Dex.statNamesExceptHP) { if (clientPokemon.volatiles['protosynthesis' + statName] || clientPokemon.volatiles['quarkdrive' + statName]) { stats[statName] = Math.floor(stats[statName] * 1.3); } }
		}
		if (pokemon.status) {
			if (ability === 'marvelscale') { stats.def = Math.floor(stats.def * 1.5); }
			if (ability === 'quickfeet') { speedModifiers.push(1.5); }
		}
		if (item === 'eviolite' && this.battle.dex.species.get(serverPokemon.speciesForme).nfe) {
			stats.def = Math.floor(stats.def * 1.5);
			stats.spd = Math.floor(stats.spd * 1.5);
		}
		if (ability === 'grasspelt' && this.battle.isTerrain('Grassy Terrain')) { stats.def = Math.floor(stats.def * 1.5); }
		if (this.battle.isTerrain('Electric Terrain')) {
			if (ability === 'surgesurfer') { speedModifiers.push(2); }
			if (ability === 'hadronengine') { stats.spa = Math.floor(stats.spa * 1.3333); }
		}
		if (item === 'choicespecs' && !clientPokemon?.volatiles['dynamax']) { stats.spa = Math.floor(stats.spa * 1.5); }
		if (item === 'deepseatooth' && species === 'Clamperl') { stats.spa *= 2; }
		if (item === 'souldew' && this.battle.gen <= 6 && (species === 'Latios' || species === 'Latias')) {
			stats.spa = Math.floor(stats.spa * 1.5);
			stats.spd = Math.floor(stats.spd * 1.5);
		}
		if (clientPokemon && (ability === 'plus' || ability === 'minus')) {
			let allyActive = clientPokemon.side.active;
			if (allyActive.length > 1) {
				let abilityName = (ability === 'plus' ? 'Plus' : 'Minus');
				for (const ally of allyActive) {
					if (!ally || ally === clientPokemon || ally.fainted) continue;
					let allyAbility = this.getAllyAbility(ally);
					if (allyAbility !== 'Plus' && allyAbility !== 'Minus') continue;
					if (this.battle.gen <= 4 && allyAbility === abilityName) continue;
					stats.spa = Math.floor(stats.spa * 1.5);
					break;
				}
			}
		}
		if (item === 'assaultvest') { stats.spd = Math.floor(stats.spd * 1.5); }
		if (item === 'deepseascale' && species === 'Clamperl') { stats.spd *= 2; }
		if (item === 'choicescarf' && !clientPokemon?.volatiles['dynamax']) { speedModifiers.push(1.5); }
		if (item === 'ironball' || speedHalvingEVItems.includes(item)) { speedModifiers.push(0.5); }
		if (ability === 'furcoat') { stats.def *= 2; }
		if (this.battle.abilityActive('Vessel of Ruin')) { if (ability !== 'vesselofruin') { stats.spa = Math.floor(stats.spa * 0.75); } }
		if (this.battle.abilityActive('Sword of Ruin')) { if (ability !== 'swordofruin') { stats.def = Math.floor(stats.def * 0.75); } }
		if (this.battle.abilityActive('Tablets of Ruin')) { if (ability !== 'tabletsofruin') { stats.atk = Math.floor(stats.atk * 0.75); } }
		if (this.battle.abilityActive('Beads of Ruin')) {
		if (ability !== 'beadsofruin') { stats.spd = Math.floor(stats.spd * 0.75); } }
		const sideConditions = this.battle.mySide.sideConditions;
		if (sideConditions['tailwind']) { speedModifiers.push(2); }
		if (sideConditions['grasspledge']) { speedModifiers.push(0.25); }
		let chainedSpeedModifier = 1;
		for (const modifier of speedModifiers) { chainedSpeedModifier *= modifier; }
		// Chained modifiers round down on 0.5
		stats.spe *= chainedSpeedModifier;
		stats.spe = stats.spe % 1 > 0.5 ? Math.ceil(stats.spe) : Math.floor(stats.spe);
		if (pokemon.status === 'par' && ability !== 'quickfeet') {
			if (this.battle.gen > 6) { stats.spe = Math.floor(stats.spe * 0.5); }
			else { stats.spe = Math.floor(stats.spe * 0.25); }
		}
		return stats;
	}
	renderStats(clientPokemon: Pokemon | null, serverPokemon?: ServerPokemon | null, short?: boolean) {
		const isTransformed = clientPokemon?.volatiles.transform;
		if (!serverPokemon || isTransformed) {
  			if (!clientPokemon) throw new Error('Must pass either clientPokemon or serverPokemon');
  			let [min, max] = this.getSpeedRange(clientPokemon);
  			let buf = '';
  			buf += `<p><small>Spe</small> ${min} to ${max} <small>(before items/abilities/modifiers)</small></p>`;
  			return buf;
		}
		const stats = serverPokemon.stats;
		const modifiedStats = this.calculateModifiedStats(clientPokemon, serverPokemon);
		let buf = '';
		buf += '<p>';
		if (!short) {
			let hasModifiedStat = false;
			for (const statName of Dex.statNamesExceptHP) {
				if (this.battle.gen === 1 && statName === 'spd') continue;
				let statLabel = this.battle.gen === 1 && statName === 'spa' ? 'spc' : statName;
				buf += statName === 'atk' ? '<small>' : '<small> / ';
				const fallbackShort: Record<string, string> = { hp: 'HP', atk: 'Atk', def: 'Def', spa: 'SpA', spd: 'SpD', spe: 'Spe', spc: 'Spc' };
				const entry = (globalThis as any).BattleText?.[statLabel] || (globalThis as any).BattleText?.stats?.[statLabel];
				const shortName = entry?.statShortName ?? fallbackShort[statLabel] ?? statLabel.toUpperCase();
				buf += `${shortName}&nbsp;</small>`;
				buf += `${stats[statName]}`;
				if (modifiedStats[statName] !== stats[statName]) hasModifiedStat = true;
			}
			buf += '</p>';
			if (!hasModifiedStat) return buf;
			buf += '<p><small>(After stat modifiers:)</small></p>';
			buf += '<p>';
		}
		for (const statName of Dex.statNamesExceptHP) {
			if (this.battle.gen === 1 && statName === 'spd') continue;
			let statLabel = this.battle.gen === 1 && statName === 'spa' ? 'spc' : statName;
			buf += statName === 'atk' ? '<small>' : '<small> / ';
			const fallbackShort: Record<string, string> = { hp: 'HP', atk: 'Atk', def: 'Def', spa: 'SpA', spd: 'SpD', spe: 'Spe', spc: 'Spc' };
			const entry = (globalThis as any).BattleText?.[statLabel] || (globalThis as any).BattleText?.stats?.[statLabel];
			const shortName = entry?.statShortName ?? fallbackShort[statLabel] ?? statLabel.toUpperCase();
			buf += `${shortName}&nbsp;</small>`;
			if (modifiedStats[statName] === stats[statName]) { buf += `${modifiedStats[statName]}`; } 
			else if (modifiedStats[statName] < stats[statName]) { buf += `<strong class="stat-lowered">${modifiedStats[statName]}</strong>`; } 
			else { buf += `<strong class="stat-boosted">${modifiedStats[statName]}</strong>`; }
		}
		buf += '</p>';
		return buf;
	} 
	private renderWeaponState(clientPokemon: Pokemon | null, serverPokemon?: ServerPokemon | null) {
		const pokemon = clientPokemon || serverPokemon;
		const current = pokemon?.weaponDurability || 0;
		const max = pokemon?.maxWeaponDurability || 0;
		const recoveryLeft = pokemon?.weaponRecoveryLeft || 0;
		if (!pokemon || max <= 0) return '';
		let text = `<p><small>Weapon:</small> ${current}/${max}`;
		if (current <= 0 && recoveryLeft > 0) { text += ` <small>(recovers in ${recoveryLeft} turn${recoveryLeft === 1 ? '' : 's'})</small>`; }
		return text + '</p>';
	}
	private renderGuardActionBadge(clientPokemon: Pokemon | null): string {
		const cur = clientPokemon?.guardActionCur || 0;
		const max = clientPokemon?.guardActionMax || 0;
		if (!max) return ''; // this Pokemon has no Guard Action, or we don't currently know its state
		const remaining = Math.max(0, max - cur);
		// Used to float as a position:absolute badge over the name header - moved into normal flow,
		// below the stats and just above the move list, so it reads as its own row like every other
		// section here instead of an overlay competing with the header for space.
		return `<p style="display:flex; align-items:center; gap:4px;">` +
			`<small style="white-space:nowrap;">Guard Action cooldown</small>` +
			`<span style="position:relative; display:inline-block; width:20px; height:20px;">` +
			`<img src="${Dex.resourcePrefix}sprites/misc/GuardIcon.png" style="width:20px; height:20px; display:block;" />` +
			`<span style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; bottom:1px; font-size:12px; font-weight:bold; color:#fff; text-shadow:0 0 2px #000, 0 0 2px #000, 1px 1px 0 #000;">${remaining}</span>` +
			`</span></p>`;
	}
	//region Size Info
	// Live height/weight readout, top-right of the header - mirrored from the sim via
	// `-heightweight`. Strikes through the original (battle-start) value and colors the new one
	// when an effect (Dynamax Cannon, Bulk Up, Growth, Autotomize...) has changed it since.
	private renderSizeInfo(pokemon: Pokemon | ServerPokemon, clientPokemon: Pokemon | null, serverPokemon?: ServerPokemon | null): string {
		let curHeightm: number, curWeightkg: number;
		let origHeightm: number | null = null;
		let origWeightkg: number | null = null;
		let sizeTier = 'M';
		if (clientPokemon && clientPokemon.currentHeightm !== null && clientPokemon.currentWeightkg !== null) {
			// Actually observed in this battle (mirrored via `-heightweight`) - always the true value,
			// regardless of side, since it's no longer hidden info once revealed.
			curHeightm = clientPokemon.currentHeightm;
			curWeightkg = clientPokemon.currentWeightkg;
			origHeightm = clientPokemon.originalHeightm;
			origWeightkg = clientPokemon.originalWeightkg;
			sizeTier = clientPokemon.sizeTier || 'M';
		} else if (serverPokemon?.heightmm && serverPokemon?.weighthg) {
			// Own team, not yet sent out - it's your own set, so the true value isn't hidden info.
			curHeightm = serverPokemon.heightmm / 1000;
			curWeightkg = serverPokemon.weighthg / 10;
			sizeTier = serverPokemon.size || 'M';
		} else {
			// Opponent, never revealed - just the species' own default (Size M) as a placeholder.
			const species = this.battle.dex.species.get(pokemon.speciesForme);
			curHeightm = species.heightm || 0;
			curWeightkg = species.weightkg || 0;
		}
		if (!curHeightm && !curWeightkg) return '';
		const fmt = (cur: number, orig: number | null, unit: string, decimals: number) => {
			const curText = `${cur.toFixed(decimals)}${unit}`;
			if (orig === null || orig === cur) return curText;
			const color = cur > orig ? '#00BFFF' : '#DC3545';
			return `<s style="opacity:0.6;">${orig.toFixed(decimals)}${unit}</s> <span style="color:${color};">${curText}</span>`;
		};
		return `<div style="position:absolute;top:2px;right:4px;text-align:right;font-size:9px;line-height:1.3;white-space:nowrap;font-weight:normal;">` +
			`<div>${fmt(curHeightm, origHeightm, 'm', 2)}</div>` +
			`<div>${fmt(curWeightkg, origWeightkg, 'kg', 1)}</div>` +
			`<div>Size (${sizeTier})</div>` +
			`</div>`;
	}
	//region Light Charge
	// Necrozma/Necrozma-Dawn-Wings/Necrozma-Dusk-Mane shows a countdown of light hits until it Ultra Bursts. 
	// Starts at 3, counts down.
	private renderLightChargeBadge(clientPokemon: Pokemon | null): string {
		if (!clientPokemon) return '';
		const speciesId = toID(clientPokemon.speciesForme);
		if (!['necrozma', 'necrozmadawnwings', 'necrozmaduskmane'].includes(speciesId)) return '';
		const max = clientPokemon.maxLightCharge || 3;
		const remaining = Math.max(0, max - (clientPokemon.lightCharge || 0));
		return `<p><small>Light Charge:</small> ` + `<span class="tooltip-light-badge${remaining === 0 ? ' ready' : ''}">` +
				`<i class="fa fa-sun-o"></i>` + `<span class="tooltip-light-badge-count">${remaining}</span>` + `</span></p>`;
	}
	//region Dragon Cheer
	// Persistent, stacking (up to 3) crit-ratio buff from Dragon Cheer - tracked the same way as
	// Light Charge above (a small numeric badge mirrored from the sim via its own protocol
	// message), just counting stacks up instead of hits down. Pip styling is inline rather than
	// relying on CSS classes, since .tooltip-light-badge (Light Charge's own classes, just above)
	// turned out not to be defined anywhere in battle.css either - reusing that pattern here would
	// have carried the same invisible-styling gap forward instead of fixing it.
	private renderDragonCheerBadge(clientPokemon: Pokemon | null): string {
		if (!clientPokemon || !clientPokemon.dragonCheer) return '';
		const stacks = clientPokemon.dragonCheer;
		const max = clientPokemon.maxDragonCheer || 3;
		const pips = Array.from({ length: max }, (_, i) =>
			`<i class="fa ${i < stacks ? 'fa-star' : 'fa-star-o'}" style="color:#7038F8;font-size:11px;"></i>`
		).join('');
		return `<p style="display:flex;align-items:center;gap:4px;">` +
			`<small>Dragon Cheer:</small><span style="display:inline-flex;align-items:center;gap:2px;">${pips}</span>` +
			`<small style="opacity:0.75;">(${stacks}/${max})</small></p>`;
	}
	//region Dreamer
	// One pip per species dreamed so far this cycle (up to 3, oldest first), mirrored from the
	// sim via `-dreamerdream` (same pattern as Light Charge/Dragon Cheer/Stockpile above). Each
	// pip is a circular crop of that species' dex icon - the icon itself is 40x30 (.picon), so
	// it's centered inside a round 32x32 window with overflow:hidden rather than distorted into
	// a circle. Faded like a fainted teambar icon (.battleteambar-sprite.fainted uses full
	// grayscale), but noticeably less transparent than that treatment so the sprite stays readable.
	private renderDreamerBadge(clientPokemon: Pokemon | null): string {
		if (!clientPokemon?.dreamerSpecies.length) return '';
		const count = clientPokemon.dreamerSpecies.length;
		const pips = clientPokemon.dreamerSpecies.map(speciesId => {
			const iconStyle = Dex.getPokemonIcon(speciesId);
			return `<span style="position:relative;display:inline-block;width:32px;height:32px;border-radius:50%;overflow:hidden;background:#C060A0;">` +
				`<span class="picon" style="${iconStyle};opacity:0.6;filter:grayscale(100%);position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);"></span>` +
				`</span>`;
		}).join('');
		const explanation = 'Every 3 dreams consumed, create a Shadow Clone of the most common species consumed, or a random species if tied.';
		return `<p style="display:flex;align-items:center;gap:4px;">` +
			`<small>Dreams collected (${count}/3):</small>` +
			`<i class="fa fa-info-circle info-hover" data-tooltip-text="${explanation}" style="opacity:0.6;"></i>` +
			`<span style="display:inline-flex;align-items:center;gap:3px;">${pips}</span></p>`;
	}
	//region Stockpile
	// Stockpile's stack count, mirrored from the sim via `-stockpile` (like Light Charge/Dragon
	// Cheer above) rather than read off the stockpileN volatile, since that volatile is cleared
	// while benched but the stack count itself persists across switching.
	private renderStockpileBadge(clientPokemon: Pokemon | null): string {
		if (!clientPokemon) return '';
		const max = clientPokemon.maxStockpile || 6;
		const stacks = clientPokemon.stockpile || 0;
		if (!stacks) return '';
		const pips = Array.from({ length: max }, (_, i) =>
			`<i class="fa ${i < stacks ? 'fa-circle' : 'fa-circle-o'}" style="color:#78C850;font-size:11px;"></i>`
		).join('');
		return `<p style="display:flex;align-items:center;gap:4px;">` +
			`<small>Stockpile:</small><span style="display:inline-flex;align-items:center;gap:2px;">${pips}</span>` +
			`<small style="opacity:0.75;">(${stacks}/${max})</small></p>`;
	}
	private static readonly KNOWN_FLAG_ICONS = new Set([
		'contact', 'binding', 'bind', 'bite', 'bomb', 'bullet', 'drain',
		'explosive', 'fist', 'punch', 'powder', 'pulse', 'slicing', 'slice', 'sound', 'wind', 'airborne',
		'aura', 'beam', 'breath', 'claw', 'crash', 'crush', 'dance', 'heal', 'kick', 'launch', 'light',
		'lunar', 'magic', 'pierce', 'shadow', 'solar', 'spin', 'sweep', 'throw', 'weapon', 'wing',
		'bypassprotect', 'nonreflectable', 'nonmirror', 'nonsnatchable', 'bypasssubstitute',
	]);
	private renderSmallTypeIcon(type: string): string { return `<span class="tooltip-matchup-icon type">${Dex.getTypeIcon(type)}</span>`; }
	private renderSmallFlagIcon(flag: string): string | null {
		if (!BattleTooltips.KNOWN_FLAG_ICONS.has(flag.toLowerCase())) return null;
		return `<span class="tooltip-matchup-icon flag">${Dex.getFlagIcon(flag)}</span>`;
	}
	// A source is a confirmed ability or an active volatile that alters type/flag effectiveness -
	// each carries its own display name so a bucket header can say which one(s) touched it.
	private computeTypeFlagBuckets(types: readonly string[], sources: EffectivenessSource[] = []) {
		const attackTypes: Dex.TypeName[] = this.battle.dex.types.names().map(n => n as Dex.TypeName);
		const allFlags = new Set<string>();
		for (const move of this.battle.dex.moves.all()) {
			if (!move.flags) continue;
			for (const flagId in move.flags) { if ((move.flags as AnyObject)[flagId]) allFlags.add(flagId); }
		}
		for (const src of sources) { for (const e of src.entries) { if (e.flag) allFlags.add(e.flag); } }
		const sourceMult = (sourceEntries: AbilityEffectivenessEntry[], type?: string, flag?: string) => {
			let m = 1;
			for (const e of sourceEntries) {
				if (type && e.type === type) m *= e.mult;
				if (flag && e.flag === flag) m *= e.mult;
			}
			return m;
		};
		const damageTakenOf = (defType: string) => (this.battle.dex as any).types?.get?.(defType)?.damageTaken;
		const typeBuckets = new Map<number, Dex.TypeName[]>();
		const flagBuckets = new Map<number, string[]>();
		const typeAlteredBy = new Map<Dex.TypeName, Set<string>>();
		const flagAlteredBy = new Map<string, Set<string>>();
		for (const atkType of attackTypes) {
			let mult = 1;
			for (const defType of types) {
				const dt = damageTakenOf(defType);
				if (!dt) continue;
				// Showdown client typechart uses type IDs as keys
				const key = toID(atkType);
				const val = dt[key] ?? dt[atkType];
				// damageTaken: 0 neutral, 1 weak, 2 resist, 3 immune
				if (val === 1) mult *= 2;
				else if (val === 2) mult *= 0.5;
				else if (val === 3) { mult = 0; break; }
			}
			const altering = new Set<string>();
			for (const src of sources) {
				const m = sourceMult(src.entries, atkType, undefined);
				if (m !== 1) { mult *= m; altering.add(src.name); }
			}
			if (mult === 1) continue;
			if (!typeBuckets.has(mult)) typeBuckets.set(mult, []);
			typeBuckets.get(mult)!.push(atkType);
			if (altering.size) typeAlteredBy.set(atkType, altering);
		}
		allFlags.forEach(flag => {
			let mult = 1;
			for (const defType of types) {
				const dt = damageTakenOf(defType);
				if (!dt) continue;
				const val = dt[flag];
				if (val === 1) mult *= 1.5;
				else if (val === 2) mult *= 0.75;
				else if (val === 3) { mult = 0; break; }
			}
			const altering = new Set<string>();
			for (const src of sources) {
				const m = sourceMult(src.entries, undefined, flag);
				if (m !== 1) { mult *= m; altering.add(src.name); }
			}
			if (mult === 1) return; // only list flags that actually deviate from neutral
			if (!flagBuckets.has(mult)) flagBuckets.set(mult, []);
			flagBuckets.get(mult)!.push(flag);
			if (altering.size) flagAlteredBy.set(flag, altering);
		});
		return { typeBuckets, flagBuckets, typeAlteredBy, flagAlteredBy };
	}
	private renderBucketLines(
		typeBuckets: Map<number, Dex.TypeName[]>, flagBuckets: Map<number, string[]>,
		typeAlteredBy?: Map<Dex.TypeName, Set<string>>, flagAlteredBy?: Map<string, Set<string>>, compact?: boolean
	): string {
		const renderIcons = (types: Dex.TypeName[] = [], flags: string[] = []) =>
			`<span class="tooltip-matchup-icons">${[
				...types.map(t => this.renderSmallTypeIcon(t)),
				...flags.map(f => this.renderSmallFlagIcon(f) || `<small style="opacity:0.75;">${BattleLog.escapeHTML(f)}</small>`),
			].join('')}</span>`;
		const fmtMult = (m: number) => (
			m === 0.25 ? '¼×' : m === 0.5 ? '½×' : m === 0.75 ? '¾×' : m === 1.5 ? '1.5×' : m === 2 ? '2×' : m === 4 ? '4×' : `${m}×`
		);
		const seenMults = new Set<number>();
		const allMultsArr: number[] = [];
		typeBuckets.forEach((_list, m) => { if (!seenMults.has(m)) { seenMults.add(m); allMultsArr.push(m); } });
		flagBuckets.forEach((_list, m) => { if (!seenMults.has(m)) { seenMults.add(m); allMultsArr.push(m); } });
		const weakMults = allMultsArr.filter(m => m > 1).sort((a, b) => b - a);
		const resistMults = allMultsArr.filter(m => m > 0 && m < 1).sort((a, b) => b - a);
		const isImmune = seenMults.has(0);
		const lineFor = (mults: number[]) => mults.map(m => `<small>${fmtMult(m)}</small> ${renderIcons(typeBuckets.get(m), flagBuckets.get(m))}`);
		const weakParts = lineFor(weakMults);
		const resistParts = lineFor(resistMults);
		const immuneLine = isImmune ? renderIcons(typeBuckets.get(0), flagBuckets.get(0)) : '';
		if (compact) {
			const parts = [...weakParts, ...resistParts];
			if (isImmune) parts.push(`<small>0×</small> ${immuneLine}`);
			if (!parts.length) return '';
			return `<p>${parts.join('&nbsp; ')}</p>`;
		}
		if (!weakParts.length && !resistParts.length && !isImmune) return '';
		// A section's header names whichever confirmed ability/active volatile actually changed its
		// contents (added, removed, or moved a type/flag between tiers) - collected from every
		// type/flag landing in that section, per computeTypeFlagBuckets's typeAlteredBy/flagAlteredBy.
		const sourcesFor = (mults: number[]) => {
			const names = new Set<string>();
			for (const m of mults) {
				for (const t of typeBuckets.get(m) || []) { typeAlteredBy?.get(t)?.forEach(n => names.add(n)); }
				for (const f of flagBuckets.get(m) || []) { flagAlteredBy?.get(f)?.forEach(n => names.add(n)); }
			}
			return Array.from(names);
		};
		const sectionHeader = (label: string, mults: number[]) => {
			const srcs = sourcesFor(mults);
			const suffix = srcs.length ? ` - (Including ${srcs.map(s => BattleLog.escapeHTML(s)).join(', ')})` : '';
			return `<p class="tooltip-matchup-header"><strong style="font-size:9pt;">${label}${suffix}</strong></p>`;
		};
		const rowsFor = (mults: number[]) => mults.map(m =>
			`<p class="tooltip-matchup-row" style="display:flex;align-items:center;gap:4px;"><small style="min-width:24px;">${fmtMult(m)}</small>${renderIcons(typeBuckets.get(m), flagBuckets.get(m))}</p>`
		).join('');
		const noneRow = `<p class="tooltip-matchup-row"><small>(none)</small></p>`;
		return (
			sectionHeader('Weaknesses', weakMults) + (weakMults.length ? rowsFor(weakMults) : noneRow) +
			sectionHeader('Resistances', resistMults) + (resistMults.length ? rowsFor(resistMults) : noneRow) +
			sectionHeader('Immunities', [0]) + (isImmune ? `<p class="tooltip-matchup-row">${immuneLine}</p>` : noneRow)
		);
	}
	// Confirmed abilities (never a merely-possible one from a species' ability list) plus every
	// currently active volatile that has a matching entry - the full set of non-typechart sources
	// this Pokemon's Weaknesses/Resistances/Immunities panel should account for right now.
	private getEffectivenessSources(clientPokemon: Pokemon | null, serverPokemon?: ServerPokemon | null): EffectivenessSource[] {
		const sources: EffectivenessSource[] = [];
		for (const abilityName of this.getConfirmedAbilityNames(clientPokemon, serverPokemon)) {
			// Moss Armor/Mud Armor's resistance only lasts until the armor breaks (see
			// mossArmorBroken/mudArmorBroken on Pokemon) - once it has, this source no longer applies.
			if (abilityName === 'Moss Armor' && clientPokemon?.mossArmorBroken) continue;
			if (abilityName === 'Mud Armor' && clientPokemon?.mudArmorBroken) continue;
			const entries = ABILITY_EFFECTIVENESS[abilityName];
			if (entries?.length) sources.push({ name: abilityName, entries });
		}
		if (clientPokemon) {
			for (const id in clientPokemon.volatiles) {
				const v = VOLATILE_EFFECTIVENESS[id];
				if (v) sources.push(v);
			}
			// Single-turn effects (Protect-family, Disperse) are tracked in turnstatuses, not
			// volatiles, from the moment their -singleturn message lands - see addTurnstatus.
			for (const id in clientPokemon.turnstatuses) {
				const v = VOLATILE_EFFECTIVENESS[id];
				if (v) sources.push(v);
			}
		}
		return sources;
	}
	private renderTypeMatchups(clientPokemon: Pokemon | null, serverPokemon?: ServerPokemon | null, compact?: boolean) {
		// Defensive typing (Tera-aware).
		const pokemon = clientPokemon || serverPokemon;
		if (!pokemon) return '';
		const types = serverPokemon?.terastallized ? [serverPokemon.teraType] : this.getPokemonTypes(pokemon);
		const sources = this.getEffectivenessSources(clientPokemon, serverPokemon);
		const { typeBuckets, flagBuckets, typeAlteredBy, flagAlteredBy } = this.computeTypeFlagBuckets(types, sources);
		return this.renderBucketLines(typeBuckets, flagBuckets, typeAlteredBy, flagAlteredBy, compact);
	}
	private getConfirmedAbilityNames(clientPokemon: Pokemon | null, serverPokemon?: ServerPokemon | null): string[] {
		const names: string[] = [];
		const a1 = clientPokemon?.ability || clientPokemon?.baseAbility || serverPokemon?.ability || serverPokemon?.baseAbility || '';
		if (a1) names.push(a1);
		const cp: any = clientPokemon;
		const sp: any = serverPokemon;
		const a2 = cp?.ability2 || cp?.baseAbility2 || sp?.ability2 || sp?.baseAbility2 || '';
		if (a2 && a2 !== a1) names.push(a2);
		return names;
	}
	//region PP
	getPPUseText(moveTrackRow: [string, number], showKnown?: boolean) {
		let [moveName, ppUsed] = moveTrackRow;
		let move;
		let maxpp;
		if (moveName.startsWith('*')) {
			// Transformed move
			move = this.battle.dex.moves.get(moveName.substr(1));
			maxpp = 5;
		} else { move = this.battle.dex.moves.get(moveName); }
		const bullet = moveName.startsWith('*')? '<span style="color:#888">&#8226;</span>' : '&#8226;';
		if (ppUsed === Infinity) { return `${bullet} ${move.name} <small>(0/${move.pp})</small>`; }
		if (ppUsed || moveName.startsWith('*')) { return `${bullet} ${move.name} <small>(${move.pp - ppUsed}/${move.pp})</small>`; }
		return `${bullet} ${move.name} ${showKnown ? ' <small>(revealed)</small>' : ''}`;
	}
	ppUsed(move: Dex.Move, pokemon: Pokemon) {
		for (let [moveName, ppUsed] of pokemon.moveTrack) {
			if (moveName.startsWith('*')) moveName = moveName.substr(1);
			if (move.name === moveName) return ppUsed;
		}
		return 0;
	}
	//region Get Speed Ranges
	// Calculates possible Speed stat range of an opponent
	getSpeedRange(pokemon: Pokemon): [number, number] {
		const tr = Math.trunc || Math.floor;
		const species = pokemon.getSpecies();
		let rules = this.battle.rules;
		let baseSpe = species.baseStats.spe;
		if (rules['Scalemons Mod']) {
			const bstWithoutHp = species.bst - species.baseStats.hp;
			const scale = 600 - species.baseStats.hp;
			baseSpe = tr(baseSpe * scale / bstWithoutHp);
			if (baseSpe < 1) baseSpe = 1;
			if (baseSpe > 255) baseSpe = 255;
		}
		if (rules['Frantic Fusions Mod']) {
			const fusionSpecies = this.battle.dex.species.get(pokemon.name);
			if (fusionSpecies.exists && fusionSpecies.name !== species.name) {
				baseSpe += tr(fusionSpecies.baseStats.spe / 4);
				if (baseSpe < 1) baseSpe = 1;
				if (baseSpe > 255) baseSpe = 255;
			}
		}
		if (rules['Flipped Mod']) {
			baseSpe = species.baseStats.hp;
			if (baseSpe < 1) baseSpe = 1;
			if (baseSpe > 255) baseSpe = 255;
		}
		if (rules['350 Cup Mod'] && species.bst <= 350) {
			baseSpe *= 2;
			if (baseSpe < 1) baseSpe = 1;
			if (baseSpe > 255) baseSpe = 255;
		}
		let level = pokemon.volatiles.transform?.[4] || pokemon.level;
		let tier = this.battle.tier;
		let gen = this.battle.gen;
		let isCGT = tier.includes('Computer-Generated Teams');
		let isRandomBattle = tier.includes('Random Battle') ||
			(tier.includes('Random') && tier.includes('Battle') && gen >= 6) || isCGT;
		let minNature = (isRandomBattle || gen < 3) ? 1 : 0.9;
		let maxNature = (isRandomBattle || gen < 3) ? 1 : 1.1;
		let maxIv = (gen < 3) ? 30 : 31;
		let min;
		let max;
		if (tier.includes("Let's Go")) {
			min = tr(tr(tr(2 * baseSpe * level / 100 + 5) * minNature) * tr((70 / 255 / 10 + 1) * 100) / 100);
			max = tr(tr(tr((2 * baseSpe + maxIv) * level / 100 + 5) * maxNature) * tr((70 / 255 / 10 + 1) * 100) / 100);
			if (tier.includes('No Restrictions')) max += 200;
			else if (tier.includes('Random')) max += 20;
		} else {
			let maxIvEvOffset = maxIv + ((isRandomBattle && gen >= 3) ? 21 : 63);
			max = tr(tr((2 * baseSpe + maxIvEvOffset) * level / 100 + 5) * maxNature);
			min = isCGT ? max : tr(tr(2 * baseSpe * level / 100 + 5) * minNature);
		}
		return [min, max];
	}
	//region Get Move Type
	//Gets the proper current type for moves with a variable type.
	getMoveType(move: Dex.Move, value: ModifiableValue, forMaxMove?: boolean | Dex.Move): 
	[Dex.TypeName, 'Physical' | 'Special' | 'Status'] {
		const pokemon = value.pokemon;
		const serverPokemon = value.serverPokemon;
		let moveType = move.type;
		let category = move.category;
		if (category === 'Status' && forMaxMove) return ['Normal', 'Status']; // Max Guard
		// can happen in obscure situations
		if (!pokemon) return [moveType, category];
		let pokemonTypes = pokemon.getTypeList(serverPokemon);
		value.reset();
		if (move.id === 'revelationdance') { moveType = pokemonTypes[0]; }
		// Moves that require an item to change their type.
		let item = this.battle.dex.items.get(value.itemName);
		if (move.id === 'multiattack' && item.onMemory) { if (value.itemModify(0)) moveType = item.onMemory; }
		if (move.id === 'judgment' && item.onPlate) { if (value.itemModify(0)) moveType = item.onPlate; }
		if (move.id === 'technoblast' && item.onDrive) { if (value.itemModify(0)) moveType = item.onDrive; }
		if (move.id === 'naturalgift' && item.naturalGift) { if (value.itemModify(0)) moveType = item.naturalGift.type; }
		// Weather and pseudo-weather type changes.
		if (move.id === 'weatherball' && value.weatherModify(0)) {
			switch (this.battle.weather) {
			case 'sunnyday':
			case 'desolateland':
				if (item.id === 'utilityumbrella') break;
				moveType = 'Fire';
				break;
			case 'raindance':
			case 'primordialsea':
				if (item.id === 'utilityumbrella') break;
				moveType = 'Water';
				break;
			case 'sandstorm':
				moveType = 'Rock';
				break;
			case 'hail':
			case 'snowscape':
				moveType = 'Ice';
				break;
			case 'turbulentwinds':
			case 'deltastream':
				moveType = 'Flying';
			case 'eclipse':
				moveType = 'Dark';
			}
		}
		if (move.id === 'terrainpulse' && pokemon.isGrounded(serverPokemon)) {
			if (this.battle.isTerrain('Electric Terrain')) { moveType = 'Electric'; }
			else if (this.battle.isTerrain('Grassy Terrain')) { moveType = 'Grass'; }
			else if (this.battle.isTerrain('Misty Terrain')) { moveType = 'Fairy'; }
			else if (this.battle.isTerrain('Psychic Terrain')) { moveType = 'Psychic'; }
			else if (this.battle.isTerrain('Toxic Terrain')) { moveType = 'Poison'; }
		}
		if (move.id === 'terablast' && pokemon.terastallized) { moveType = pokemon.terastallized as Dex.TypeName; }
		if (move.id === 'terastarstorm' && pokemon.getSpeciesForme() === 'Terapagos-Stellar') { moveType = 'Stellar'; }
		// Aura Wheel as Morpeko-Hangry changes the type to Dark
		if (move.id === 'aurawheel' && pokemon.getSpeciesForme() === 'Morpeko-Hangry') { moveType = 'Dark'; category = 'Physical'; }
		// Raging Bull's type depends on the Tauros forme
		if (move.id === 'ragingbull') {
			switch (pokemon.getSpeciesForme()) {
			case 'Tauros-Paldea-Combat':
				moveType = 'Fighting';
				break;
			case 'Tauros-Paldea-Blaze':
				moveType = 'Fire';
				break;
			case 'Tauros-Paldea-Aqua':
				moveType = 'Water';
				break;
			}
		}
		// Ivy Cudgel's type depends on the Ogerpon forme
		if (move.id === 'ivycudgel') {
			switch (pokemon.getSpeciesForme()) {
			case 'Ogerpon-Wellspring': case 'Ogerpon-Wellspring-Tera':
				moveType = 'Water';
				break;
			case 'Ogerpon-Hearthflame': case 'Ogerpon-Hearthflame-Tera':
				moveType = 'Fire';
				break;
			case 'Ogerpon-Cornerstone': case 'Ogerpon-Cornerstone-Tera':
				moveType = 'Rock';
				break;
			}
		}
		// Other abilities that change the move type.
		const noTypeOverride = ['judgment', 'multiattack', 'naturalgift', 'revelationdance', 'struggle', 'technoblast', 'terrainpulse', 'weatherball',];
		const allowTypeOverride = !noTypeOverride.includes(move.id) && (move.id !== 'terablast' || !pokemon.terastallized);
		if (allowTypeOverride) {
			if (this.battle.rules['Revelationmons Mod']) {
				const [types] = pokemon.getTypes(serverPokemon);
				for (let i = 0; i < types.length; i++) { if (serverPokemon.moves[i] && move.id === toID(serverPokemon.moves[i])) { moveType = types[i]; } }
			}
			if (category !== 'Status') {
				if (moveType === 'Normal') {
					if (value.abilityModify(0, 'Aerilate')) moveType = 'Flying';
					if (value.abilityModify(0, 'Galvanize')) moveType = 'Electric';
					if (value.abilityModify(0, 'Pixilate')) moveType = 'Fairy';
					if (value.abilityModify(0, 'Refrigerate')) moveType = 'Ice';
				}
				if (value.abilityModify(0, 'Normalize')) moveType = 'Normal';
			}
			if (move.flags['sound']) {
				if (value.abilityModify(0, 'Blazing Bell')) { moveType = 'Fire'; }
				if (value.abilityModify(0, 'Enchanting Voice')) { moveType = 'Fairy'; }
				if (value.abilityModify(0, 'Hoarfrost Rimes')) { moveType = 'Ice'; }
				if (value.abilityModify(0, 'Liquid Voice')) { moveType = 'Water'; }
				if (value.abilityModify(0, 'Soothing Voice')) { moveType = 'Poison'; }
			} 
		}
		if (move.id === 'photongeyser' || move.id === 'lightthatburnsthesky' ||
			(move.id === 'terablast' && pokemon.terastallized) ||
			(move.id === 'terastarstorm' && pokemon.getSpeciesForme() === 'Terapagos-Stellar')) {
			const stats = this.calculateModifiedStats(pokemon, serverPokemon, true);
			if (stats.atk > stats.spa) category = 'Physical';
		}
		return [moveType, category];
	}
	//region Accuracy
	getMoveAccuracy(move: Dex.Move, value: ModifiableValue, target?: Pokemon) {
		value.reset(move.accuracy === true ? 0 : move.accuracy, true);
		let pokemon = value.pokemon;
		// Sure-hit accuracy
		if (move.id === 'toxic' && this.battle.gen >= 6 && this.pokemonHasType(pokemon, 'Poison')) {
			value.set(0, "Poison type");
			return value;
		}
		if (move.id === 'blizzard' && this.battle.gen >= 4) {
			value.weatherModify(0, 'Hail');
			value.weatherModify(0, 'Snowscape');
		}
		if (['hurricane', 'thunder', 'bleakwindstorm', 'wildboltstorm', 'sandsearstorm'].includes(move.id)) {
			value.weatherModify(0, 'Rain Dance');
			value.weatherModify(0, 'Primordial Sea');
		}
		value.abilityModify(0, 'No Guard');
		if (!value.value) return value;
		// OHKO moves don't use standard accuracy / evasion modifiers
		if (move.ohko) {
			if (this.battle.gen === 1) {
				value.set(value.value, `fails if target's Speed is higher`);
				return value;
			}
			if (move.id === 'sheercold' && this.battle.gen >= 7 && !this.pokemonHasType(pokemon, 'Ice')) { value.set(20, 'not Ice-type'); }
			if (target) {
				if (pokemon.level < target.level) {
					value.reset(0);
					value.set(0, "FAILS: target's level is higher");
				} else if (pokemon.level > target.level) { value.set(value.value + pokemon.level - target.level, "+1% per level above target"); }
			} else {
				if (pokemon.level < 100) value.set(value.value, "fails if target's level is higher");
				if (pokemon.level > 1) value.set(value.value, "+1% per level above target");
			}
			return value;
		}
		// Accuracy modifiers start
		let accuracyModifiers = [];
		if (this.battle.hasPseudoWeather('Gravity')) {
			accuracyModifiers.push(6840);
			value.modify(5 / 3, "Gravity");
		}
		for (const active of pokemon.side.active) {
			if (!active || active.fainted) continue;
			const ability = this.getAllyAbility(active);
			if (ability === 'Victory Star') {
				accuracyModifiers.push(4506);
				value.modify(1.1, "Victory Star");
			}
		}
		for (const active of [...pokemon.side.active, ...pokemon.side.foe.active]) {
			if (!active || active.fainted) continue;
			if (active.ability === 'Illuminate') {
				accuracyModifiers.push(4506);
				value.modify(1.1, "Illuminate");
			}
		}
		if (value.tryAbility('Hustle') && move.category === 'Physical') {
			accuracyModifiers.push(2048);
			value.abilityModify(0.5, "Hustle");
		} 
		else if (value.tryAbility('Compound Eyes')) {
			accuracyModifiers.push(5325);
			value.abilityModify(1.3, "Compound Eyes");
		}
		else if (value.tryAbility('Keen Eye')) {
			accuracyModifiers.push(4915);
			value.abilityModify(1.2, "Keen Eye");
		}
		if (value.tryItem('Wide Lens')) {
			accuracyModifiers.push(4505);
			value.itemModify(1.1, "Wide Lens");
		}
		// Chaining modifiers
		let chain = 4096;
		for (const mod of accuracyModifiers) { if (mod !== 4096) { chain = (chain * mod + 2048) >> 12; } }
		// Applying modifiers
		value.set(move.accuracy as number);
		if (move.id === 'hurricane' || move.id === 'thunder') {
			if (value.tryWeather('Sunny Day')) value.set(50, 'Sunny Day');
			if (value.tryWeather('Desolate Land')) value.set(50, 'Desolate Land');
		}
		// Chained modifiers round down on 0.5
		let accuracyAfterChain = (value.value * chain) / 4096;
		accuracyAfterChain = accuracyAfterChain % 1 > 0.5 ? Math.ceil(accuracyAfterChain) : Math.floor(accuracyAfterChain);
		value.set(accuracyAfterChain);
		// Unlike for Atk, Def, etc. accuracy and evasion boosts are applied after modifiers
		if (pokemon?.boosts.accuracy) {
			if (pokemon.boosts.accuracy > 0) { value.set(Math.floor(value.value * (pokemon.boosts.accuracy + 3) / 3)); } 
			else { value.set(Math.floor(value.value * 3 / (3 - pokemon.boosts.accuracy))); }
		}
		// 1/256 glitch
		if (this.battle.gen === 1 && !toID(this.battle.tier).includes('stadium')) { value.set((Math.floor(value.value * 255 / 100) / 256) * 100); }
		return value;
	}
	//region Move BasePower
	// Gets the proper current base power for moves which have a variable base power.
	// Takes into account the target for some moves.
	// If it is unsure of the actual base power, it gives an estimate.
	getMoveBasePower(move: Dex.Move, moveType: Dex.TypeName, value: ModifiableValue, target: Pokemon | null = null) {
		const pokemon = value.pokemon;
		const serverPokemon = value.serverPokemon;
		// apply modifiers for moves that depend on the actual stats
		const modifiedStats = this.calculateModifiedStats(pokemon, serverPokemon);
		value.reset(move.basePower);
		if (move.id === 'acrobatics') { if (!serverPokemon.item) { value.modify(2, "Acrobatics + no item"); } }
		let variableBPCap = ['crushgrip', 'wringout'].includes(move.id) ? 120 : move.id === 'hardpress' ? 100 : undefined;
		if (variableBPCap && target) {
			value.set(
				Math.floor(Math.floor((variableBPCap * (100 * Math.floor(target.hp * 4096 / target.maxhp)) + 2048 - 1) / 4096) / 100) || 1,
				'approximate'
			);
		}
		if (move.id === 'terablast' && pokemon.terastallized === 'Stellar') { value.set(100, 'Tera Stellar boost'); }
		if (move.id === 'brine' && target && target.hp * 2 <= target.maxhp) { value.modify(2, 'Brine + target below half HP'); }
		if (move.id === 'eruption' || move.id === 'waterspout' || move.id === 'dragonenergy') { value.set(Math.floor(150 * pokemon.hp / pokemon.maxhp) || 1); }
		if (move.id === 'facade' && !['', 'slp', 'frz'].includes(pokemon.status)) { value.modify(2, 'Facade + status'); }
		if (move.id === 'flail' || move.id === 'reversal') {
			let multiplier;
			let ratios;
			if (this.battle.gen > 4) {
				multiplier = 48;
				ratios = [2, 5, 10, 17, 33];
			} else {
				multiplier = 64;
				ratios = [2, 6, 13, 22, 43];
			}
			let ratio = pokemon.hp * multiplier / pokemon.maxhp;
			let basePower;
			if (ratio < ratios[0]) basePower = 200;
			else if (ratio < ratios[1]) basePower = 150;
			else if (ratio < ratios[2]) basePower = 100;
			else if (ratio < ratios[3]) basePower = 80;
			else if (ratio < ratios[4]) basePower = 40;
			else basePower = 20;
			value.set(basePower);
		}
		if (['hex', 'infernalparade'].includes(move.id) && target?.status) { value.modify(2, move.name + ' + status'); }
		if (move.id === 'lastrespects') { value.set(Math.min(50 + 50 * pokemon.side.faintCounter)); }
		if (move.id === 'punishment' && target) {
			let boostCount = 0;
			for (const boost of Object.values(target.boosts)) { if (boost > 0) boostCount += boost; }
			value.set(Math.min(60 + 20 * boostCount, 200));
		}
		if (move.id === 'smellingsalts' && target) { if (target.status === 'par') { value.modify(2, 'Smelling Salts + Paralysis'); } }
		if (['storedpower', 'powertrip'].includes(move.id) && target) {
			let boostCount = 0;
			for (const boost of Object.values(pokemon.boosts)) { if (boost > 0) boostCount += boost; }
			value.set(20 + 20 * boostCount);
		}
		if (move.id === 'trumpcard') {
			const ppLeft = 5 - this.ppUsed(move, pokemon);
			let basePower = 40;
			if (ppLeft === 1) basePower = 200;
			else if (ppLeft === 2) basePower = 80;
			else if (ppLeft === 3) basePower = 60;
			else if (ppLeft === 4) basePower = 50;
			value.set(basePower);
		}
		if (move.id === 'magnitude') { value.setRange(10, 150); }
		if (['venoshock', 'barbbarrage'].includes(move.id) && target) { if (['psn', 'tox'].includes(target.status)) { value.modify(2, move.name + ' + Poison'); } }
		if (move.id === 'wakeupslap' && target) { if (target.status === 'slp') { value.modify(2, 'Wake-Up Slap + Sleep'); } }
		if (move.id === 'weatherball') { if (this.battle.weather !== 'deltastream') { value.weatherModify(2); } }
		if (move.id === 'hydrosteam') { value.weatherModify(1.5, 'Sunny Day'); }
		if (move.id === 'psyblade' && this.battle.isTerrain('Electric Terrain')) { value.modify(1.5, 'Electric Terrain'); }
		if (move.id === 'terrainpulse' && pokemon.isGrounded(serverPokemon)) {
			if (
				this.battle.isTerrain('Electric Terrain') ||
				this.battle.isTerrain('Grassy Terrain') ||
				this.battle.isTerrain('Misty Terrain') ||
				this.battle.isTerrain('Psychic Terrain')
			) { value.modify(2, 'Terrain Pulse boost'); }
		}
		if (move.id === 'watershuriken' && pokemon.getSpeciesForme() === 'Greninja-Ash' && pokemon.ability === 'Battle Bond') { value.set(20, 'Battle Bond'); }
		// Moves that check opponent speed
		if (move.id === 'electroball' && target) {
			let [minSpe, maxSpe] = this.getSpeedRange(target);
			let minRatio = (modifiedStats.spe / maxSpe);
			let maxRatio = (modifiedStats.spe / minSpe);
			let min;
			let max;
			if (minRatio >= 4) min = 150;
			else if (minRatio >= 3) min = 120;
			else if (minRatio >= 2) min = 80;
			else if (minRatio >= 1) min = 60;
			else min = 40;
			if (maxRatio >= 4) max = 150;
			else if (maxRatio >= 3) max = 120;
			else if (maxRatio >= 2) max = 80;
			else if (maxRatio >= 1) max = 60;
			else max = 40;
			value.setRange(min, max);
		}
		if (move.id === 'gyroball' && target) {
			let [minSpe, maxSpe] = this.getSpeedRange(target);
			let min = (Math.floor(25 * minSpe / modifiedStats.spe) || 1);
			if (min > 150) min = 150;
			let max = (Math.floor(25 * maxSpe / modifiedStats.spe) || 1);
			if (max > 150) max = 150;
			value.setRange(min, max);
		}
		// Moves which have base power changed due to items
		if (serverPokemon.item) {
			let item = this.battle.dex.items.get(serverPokemon.item);
			if (move.id === 'fling' && item.fling) { value.itemModify(item.fling.basePower); }
			if (move.id === 'naturalgift') { value.itemModify(item.naturalGift.basePower); }
		}
		// Moves which have base power changed according to weight
		if (['lowkick', 'grassknot', 'heavyslam', 'heatcrash'].includes(move.id) && this.battle.gen > 2) {
			let isGKLK = ['lowkick', 'grassknot'].includes(move.id);
			if (target) {
				let targetWeight = target.getWeightKg();
				let pokemonWeight = pokemon.getWeightKg(serverPokemon);
				let basePower;
				if (isGKLK) {
					basePower = 20;
					if (targetWeight >= 200) basePower = 120;
					else if (targetWeight >= 100) basePower = 100;
					else if (targetWeight >= 50) basePower = 80;
					else if (targetWeight >= 25) basePower = 60;
					else if (targetWeight >= 10) basePower = 40;
				} else {
					basePower = 40;
					if (pokemonWeight >= targetWeight * 5) basePower = 120;
					else if (pokemonWeight >= targetWeight * 4) basePower = 100;
					else if (pokemonWeight >= targetWeight * 3) basePower = 80;
					else if (pokemonWeight >= targetWeight * 2) basePower = 60;
				}
				if (target.volatiles['dynamax']) { value.set(0, 'blocked by target\'s Dynamax'); } 
				else { value.set(basePower); }
			} else { value.setRange(isGKLK ? 20 : 40, 120); }
		}
		// Base power based on times hit
		if (move.id === 'ragefist') {
			value.set(Math.min(350, 50 + 50 * pokemon.timesAttacked),
				pokemon.timesAttacked > 0 ?
					`Hit ${pokemon.timesAttacked} time${pokemon.timesAttacked > 1 ? 's' : ''}` :
					undefined);
		}
		if (!value.value) return value;
		// Other ability boosts
		if (move.flags?.light) { value.abilityModify(1.5, "Illuminate"); }
		if (pokemon.status === 'brn' && move.category === 'Special') { value.abilityModify(1.5, "Flare Boost"); }
		if (move.flags['punch']) { value.abilityModify(1.2, 'Iron Fist'); }
		if (move.flags['pulse']) { value.abilityModify(1.5, "Mega Launcher"); }
		if (move.flags['bite']) { value.abilityModify(1.5, "Strong Jaw"); }
		if (value.value <= 60) { value.abilityModify(1.5, "Technician"); }
		if (['psn', 'tox'].includes(pokemon.status) && move.category === 'Physical') { value.abilityModify(1.5, "Toxic Boost"); }
		if (['Rock', 'Ground', 'Steel'].includes(moveType) && this.battle.weather === 'sandstorm') { if (value.tryAbility("Sand Force")) value.weatherModify(1.3, "Sandstorm", "Sand Force"); }
		if (move.secondaries) { value.abilityModify(1.3, "Sheer Force"); }
		if (move.flags['contact']) { value.abilityModify(1.3, "Tough Claws"); }
		if (move.flags['sound']) { value.abilityModify(1.3, "Punk Rock"); }
		if (move.flags['slicing']) { value.abilityModify(1.5, "Sharpness"); }
		for (let i = 1; i <= 5 && i <= pokemon.side.faintCounter; i++) { if (pokemon.volatiles[`fallen${i}`]) { value.abilityModify(1 + 0.1 * i, "Supreme Overlord"); } }
		if (target) {
			if (["MF", "FM"].includes(pokemon.gender + target.gender)) { value.abilityModify(0.75, "Rivalry"); } 
			else if (["MM", "FF"].includes(pokemon.gender + target.gender)) { value.abilityModify(1.25, "Rivalry"); }
		}
		const noTypeOverride = ['judgment', 'multiattack', 'naturalgift', 'revelationdance', 'struggle', 'technoblast', 'terrainpulse', 'weatherball',];
		const allowTypeOverride = !noTypeOverride.includes(move.id) && (move.id !== 'terablast' || !pokemon.terastallized);
		if (move.category !== 'Status' && allowTypeOverride ) {
			if (move.type === 'Normal') {
				value.abilityModify(1.2, "Aerilate");
				value.abilityModify(1.2, "Galvanize");
				value.abilityModify(1.2, "Pixilate");
				value.abilityModify(1.2, "Refrigerate");
			}
			value.abilityModify(1.2, "Normalize");
		}
		if (move.recoil || move.hasCrashDamage) { value.abilityModify(1.2, 'Reckless'); }
		if (move.category !== 'Status') {
			let auraBoosted = '';
			let auraBroken = false;
			for (const ally of pokemon.side.active) {
				if (!ally || ally.fainted) continue;
				let allyAbility = this.getAllyAbility(ally);
				if (moveType === 'Fairy' && allyAbility === 'Fairy Aura') { auraBoosted = 'Fairy Aura'; } 
				else if (moveType === 'Dark' && allyAbility === 'Dark Aura') { auraBoosted = 'Dark Aura'; } 
				else if (allyAbility === 'Aura Break') { auraBroken = true; } 
				else if (allyAbility === 'Battery' && ally !== pokemon && move.category === 'Special') { value.modify(1.3, 'Battery'); } 
				else if (allyAbility === 'Power Spot' && ally !== pokemon) { value.modify(1.3, 'Power Spot'); } 
				else if (allyAbility === 'Steely Spirit' && moveType === 'Steel') { value.modify(1.5, 'Steely Spirit'); }
			}
			for (const foe of pokemon.side.foe.active) {
				if (!foe || foe.fainted) continue;
				if (foe.ability === 'Fairy Aura' && moveType === 'Fairy') { auraBoosted = 'Fairy Aura'; } 
				else if (foe.ability === 'Dark Aura' && moveType === 'Dark') { auraBoosted = 'Dark Aura'; } 
				else if (foe.ability === 'Aura Break') { auraBroken = true; }
			}
			if (auraBoosted) {
				if (auraBroken) { value.modify(0.75, auraBoosted + ' + Aura Break'); } 
				else { value.modify(1.33, auraBoosted); }
			}
		}
		// Terrain
		if ((this.battle.isTerrain('Electric Terrain') && moveType === 'Electric') ||
			(this.battle.isTerrain('Grassy Terrain') && moveType === 'Grass') ||
			(this.battle.isTerrain('Psychic Terrain') && moveType === 'Psychic')) {
			if (pokemon.isGrounded(serverPokemon)) { value.modify(this.battle.gen > 7 ? 1.3 : 1.5, 'Terrain boost'); }
		} else if (this.battle.isTerrain('Misty Terrain') && moveType === 'Dragon') {
			// Unlike the other terrains, Misty Terrain isn't grounded-gated - it weakens
			// Dragon moves against airborne targets too.
			value.modify(0.5, 'Misty Terrain');
		} else if (this.battle.isTerrain('Grassy Terrain') && ['earthquake', 'bulldoze', 'magnitude'].includes(move.id)) { if (target ? target.isGrounded() : true) { value.modify(0.5, 'Grassy Terrain + grounded target'); } }
		if (
			move.id === 'expandingforce' &&
			this.battle.isTerrain('Psychic Terrain') &&
			pokemon.isGrounded(serverPokemon)
		) { value.modify(1.5, 'Expanding Force + Psychic Terrain boost'); }
		if (move.id === 'mistyexplosion' && this.battle.isTerrain('Misty Terrain')) { value.modify(1.5, 'Misty Explosion + Misty Terrain boost'); }
		if (move.id === 'risingvoltage' && this.battle.isTerrain('Electric Terrain') && target?.isGrounded()) { value.modify(2, 'Rising Voltage + Electric Terrain boost'); }
		// Item
		value = this.getItemBoost(move, value, moveType);
		// Terastal base power floor
		if (
			pokemon.terastallized && (pokemon.terastallized === move.type || pokemon.terastallized === 'Stellar') &&
			value.value < 60 && move.priority <= 0 && !move.multihit && !((move.basePower === 0 || move.basePower === 150) && move.basePowerCallback)
		) { value.set(60, 'Tera type BP minimum'); }
		// Burn isn't really a base power modifier, so it needs to be applied after the Tera BP floor
		if (this.battle.gen > 2 && serverPokemon.status === 'brn' && move.id !== 'facade' && move.category === 'Physical') { if (!value.tryAbility("Guts")) value.modify(0.5, 'Burn'); }
		if (
			move.id === 'steelroller' &&
			!this.battle.isTerrain('Electric Terrain') &&
			!this.battle.isTerrain('Grassy Terrain') &&
			!this.battle.isTerrain('Misty Terrain') &&
			!this.battle.isTerrain('Psychic Terrain')
		) { value.set(0, 'no Terrain'); }
		return value;
	}
	static incenseTypes: { [itemName: string]: Dex.TypeName } = {
		'Odd Incense': 'Psychic',
		'Rock Incense': 'Rock',
		'Rose Incense': 'Grass',
		'Sea Incense': 'Water',
		'Wave Incense': 'Water',
	};
	static itemTypes: { [itemName: string]: Dex.TypeName } = {
		'Black Belt': 'Fighting',
		'Black Glasses': 'Dark',
		'Charcoal': 'Fire',
		'Dragon Fang': 'Dragon',
		'Fairy Feather': 'Fairy',
		'Hard Stone': 'Rock',
		'Magnet': 'Electric',
		'Metal Coat': 'Steel',
		'Miracle Seed': 'Grass',
		'Mystic Water': 'Water',
		'Never-Melt Ice': 'Ice',
		'Poison Barb': 'Poison',
		'Sharp Beak': 'Flying',
		'Silk Scarf': 'Normal',
		'Silver Powder': 'Bug',
		'Soft Sand': 'Ground',
		'Spell Tag': 'Ghost',
		'Twisted Spoon': 'Psychic',
	};
	static orbUsers: { [speciesForme: string]: string[] } = {
		'Latias': ['Soul Dew'],
		'Latios': ['Soul Dew'],
		'Dialga': ['Adamant Crystal', 'Adamant Orb'],
		'Palkia': ['Lustrous Globe', 'Lustrous Orb'],
		'Giratina': ['Griseous Core', 'Griseous Orb'],
		'Venomicon': ['Vile Vial'],
	};
	static orbTypes: { [itemName: string]: Dex.TypeName[] } = {
		'Soul Dew': ['Psychic', 'Dragon'],
		'Adamant Crystal': ['Steel', 'Dragon'],
		'Adamant Orb': ['Steel', 'Dragon'],
		'Lustrous Globe': ['Water', 'Dragon'],
		'Lustrous Orb': ['Water', 'Dragon'],
		'Griseous Core': ['Ghost', 'Dragon'],
		'Griseous Orb': ['Ghost', 'Dragon'],
		'Vile Vial': ['Poison', 'Flying'],
	};
	static noGemMoves = [
		'Fire Pledge',
		'Fling',
		'Grass Pledge',
		'Struggle',
		'Water Pledge',
	];
	//region Item Boost
	getItemBoost(move: Dex.Move, value: ModifiableValue, moveType: Dex.TypeName) {
		let item = this.battle.dex.items.get(value.serverPokemon.item);
		let itemName = item.name;
		let moveName = move.name;
		let species = this.battle.dex.species.get(value.serverPokemon.speciesForme);
		let isTransform = value.pokemon.volatiles.transform;
		let speciesName = isTransform && value.pokemon.volatiles.formechange?.[1] && this.battle.gen <= 4 ?
		this.battle.dex.species.get(value.pokemon.volatiles.formechange[1]).baseSpecies : species.baseSpecies;
		// Plates
		if (item.onPlate === moveType) {
			value.itemModify(1.2);
			return value;
		}
		// Incenses
		if (BattleTooltips.incenseTypes[item.name] === moveType) {
			value.itemModify(1.2);
			return value;
		}
		// Type-enhancing items
		if (BattleTooltips.itemTypes[item.name] === moveType) {
			value.itemModify(this.battle.gen < 4 ? 1.1 : 1.2);
			return value;
		}
		// Light ball is a base power modifier in gen 4 only
		if (item.name === 'Light Ball' && this.battle.gen === 4 && speciesName === 'Pikachu') {
			value.itemModify(2);
			return value;
		}
		// Pokemon-specific items
		if (item.name === 'Soul Dew' && this.battle.gen < 7) return value;
		if (BattleTooltips.orbUsers[speciesName]?.includes(item.name) &&
			BattleTooltips.orbTypes[item.name]?.includes(moveType)) {
			value.itemModify(1.2);
			return value;
		}
		if (speciesName === 'Ogerpon') {
			const speciesForme = value.pokemon.getSpeciesForme();
			if (
				(speciesForme.startsWith('Ogerpon-Wellspring') && itemName === 'Wellspring Mask') ||
				(speciesForme.startsWith('Ogerpon-Hearthflame') && itemName === 'Hearthflame Mask') ||
				(speciesForme.startsWith('Ogerpon-Cornerstone') && itemName === 'Cornerstone Mask')
			) {
				value.itemModify(1.2);
				return value;
			}
		}
		// Gems
		if (BattleTooltips.noGemMoves.includes(moveName)) return value;
		if (itemName === moveType + ' Gem') {
			value.itemModify(this.battle.gen < 6 ? 1.5 : 1.3);
			return value;
		}
		if (itemName === 'Muscle Band' && move.category === 'Physical' ||
			itemName === 'Wise Glasses' && move.category === 'Special' ||
			itemName === 'Punching Glove' && move.flags['punch']) {
			value.itemModify(1.1);
		}
		return value;
	}
	getPokemonTypes(pokemon: Pokemon | ServerPokemon, preterastallized = false): readonly Dex.TypeName[] {
		if (!(pokemon as Pokemon).getTypes) { return this.battle.dex.species.get(pokemon.speciesForme).types; }
		return (pokemon as Pokemon).getTypeList(undefined, preterastallized);
	}
	pokemonHasType(pokemon: Pokemon | ServerPokemon, type: Dex.TypeName, types?: readonly Dex.TypeName[]) {
		if (!types) types = this.getPokemonTypes(pokemon);
		for (const curType of types) { if (curType === type) return true; }
		return false;
	}
	getAllyAbility(ally: Pokemon) {
		let serverPokemon;
		if (this.battle.myAllyPokemon) { serverPokemon = this.battle.myAllyPokemon[ally.slot]; } 
		else if (this.battle.myPokemon) { serverPokemon = this.battle.myPokemon[ally.slot]; }
		return ally.effectiveAbility(serverPokemon);
	}
	getPokemonAbilityData(clientPokemon: Pokemon | null, serverPokemon: ServerPokemon | null | undefined, restricted?: boolean) {
		const abilityData: {
  			ability: string; baseAbility: string;
  			ability2: string; baseAbility2: string;
  			possibilities: string[];
		} = {
  			ability: '', baseAbility: '',
  			ability2: '', baseAbility2: '',
  			possibilities: [],
		};
		if (clientPokemon && restricted) {
			const cp: any = clientPokemon;
			if (cp.revealedAbility) abilityData.ability = cp.revealedAbility;
			if (cp.revealedAbility2) abilityData.ability2 = cp.revealedAbility2;
			const speciesForme = clientPokemon.getSpeciesForme() || serverPokemon?.speciesForme || '';
			const species = this.battle.dex.species.get(speciesForme);
			if (species.exists && species.abilities) { abilityData.possibilities = Object.values(species.abilities); }
		} else if (clientPokemon) {
			if (clientPokemon.ability) {
				abilityData.ability = clientPokemon.ability || clientPokemon.baseAbility;
				if (clientPokemon.baseAbility) { abilityData.baseAbility = clientPokemon.baseAbility; }
				// Slot 2 support (ISL)
				const cp: any = clientPokemon;
				if (cp.ability2) abilityData.ability2 = cp.ability2;
				if (cp.baseAbility2) abilityData.baseAbility2 = cp.baseAbility2;
			}
			// Always populate `possibilities` from species data, whether or not the ability is
			// already known - getPokemonAbilityText below builds its "Ability Set" gold-header view
			// (and the "Possible ability sets" list) entirely from `possibilities`/`sets`, narrowed
			// separately by whatever's actually been revealed. Leaving this empty the moment an
			// ability becomes known (as this used to, in an `else` branch that only ran while it was
			// still unknown) meant that view lost its set data at exactly the point it had enough
			// information to show something useful, silently falling back to the old plain
			// "Ability: X" line instead.
			const speciesForme = clientPokemon.getSpeciesForme() || serverPokemon?.speciesForme || '';
			const species = this.battle.dex.species.get(speciesForme);
			if (species.exists && species.abilities) {
				abilityData.possibilities = Object.values(species.abilities);
				if (this.battle.rules['Frantic Fusions Mod']) {
					const fusionSpecies = this.battle.dex.species.get(clientPokemon.name);
					if (fusionSpecies.exists && fusionSpecies.name !== species.name) {
						for (const newAbility of Object.values(fusionSpecies.abilities)) {
							if (abilityData.possibilities.includes(newAbility)) continue;
							abilityData.possibilities.push(newAbility);
						}
					}
				}
			}
		}
		if (serverPokemon && !restricted) {
			// ServerPokemon (request payload) is authoritative and updates immediately.
			// Always prefer it when present, otherwise stale clientPokemon can mislead tooltips.
			const sp: any = serverPokemon;
			if (serverPokemon.ability || serverPokemon.baseAbility) { abilityData.ability = serverPokemon.ability || serverPokemon.baseAbility; }
			else if (!abilityData.ability) { abilityData.ability = serverPokemon.baseAbility; }
			if (serverPokemon.baseAbility) abilityData.baseAbility = serverPokemon.baseAbility;
			// Slot 2 support (ISL)
			if (sp.ability2) abilityData.ability2 = sp.ability2;
			if (sp.baseAbility2) abilityData.baseAbility2 = sp.baseAbility2;
			// switchpokemon/allypokemon call this with clientPokemon === null (there's no in-battle
			// Pokemon object for a benched party member yet), so neither branch above - both gated on
			// `clientPokemon` being truthy - ever runs, and `possibilities` was never getting
			// populated at all for this call shape. Same fix as the clientPokemon branch above: the
			// "Ability Set" gold-header view needs it regardless of which of clientPokemon/
			// serverPokemon is what's actually available.
			if (!abilityData.possibilities.length) {
				const species = this.battle.dex.species.get(serverPokemon.speciesForme);
				if (species.exists && species.abilities) { abilityData.possibilities = Object.values(species.abilities); }
			}
		}
		return abilityData;
	}
	getPokemonAbilityText(
		clientPokemon: Pokemon | null,
		serverPokemon: ServerPokemon | null | undefined,
		isActive: boolean | undefined,
		hidePossible?: boolean,
		restricted?: boolean
	) {
		let text = '';
		const abilityData = this.getPokemonAbilityData(clientPokemon, serverPokemon, restricted);
		const tier = this.battle.tier;
		const abilityData0 = abilityData;
		const hasSecondAbilitySlot = !!(abilityData0.ability2 || abilityData0.baseAbility2);
		if ((clientPokemon || serverPokemon)) {
			const status = (clientPokemon as any)?.status || (serverPokemon as any)?.status || '';
			const abilityData = abilityData0;
			const nameOf = (id: string) => id ? this.battle.dex.abilities.get(id).name : '';
			const esc = (s: string) => BattleLog.escapeHTML(s);
			const cur1 = abilityData.ability || abilityData.baseAbility || '';
			const base1 = abilityData.baseAbility || cur1 || '';
			const cur2 = abilityData.ability2 || abilityData.baseAbility2 || '';
			const base2 = abilityData.baseAbility2 || cur2 || '';
			const cur1Name = nameOf(cur1);
			const cur2Name = nameOf(cur2);
			const base1Name = nameOf(base1);
			const base2Name = nameOf(base2);
			const isOwnPokemon = !restricted && (
				(!!clientPokemon && (clientPokemon.side === this.battle.mySide || clientPokemon.side === this.battle.mySide.ally)) ||
				(!clientPokemon && !!serverPokemon)
			);
			// Build possible sets from the flat list [a1, a2, a1, a2, ...]
			const sets: string[][] = [];
			for (let i = 0; i < abilityData.possibilities.length; i += 2) {
				const a1 = abilityData.possibilities[i];
				const a2 = abilityData.possibilities[i + 1];
				const set: string[] = [];
				if (a1) set.push(a1);
				if (a2) set.push(a2);
				if (set.length) sets.push(set);
			}
			// Abilities that are actually revealed/known right now.
			// Use currently revealed slots first; only fall back to base slot if current is absent.
			const revealed: string[] = [];
			if (cur1) revealed.push(cur1);
			else if (base1) revealed.push(base1);
			if (cur2) revealed.push(cur2);
			else if (base2) revealed.push(base2);
			const revealedSet = new Set(revealed);
			const boldIfRevealed = (id: string) => {
				const n = nameOf(id);
				if (!n) return '';
				const rendered = esc(n);
				return revealedSet.has(id) ? `<strong>${rendered}</strong>` : rendered;
			};
			// Own Pokémon: always show the actual set, never the possible-set view.
			if (isOwnPokemon) {
				let out = `<span class="abilityset-title set-known">Ability Set:</span><br />`;
				if (cur1Name) { out += `<span class="ability-line">${esc(cur1Name)}</span><br />`; } 
				else if (base1Name) { out += `<span class="ability-line">${esc(base1Name)}</span><br />`; }
				if (status === 'aura' && cur2Name) {
					if (base2Name && base2Name !== cur2Name) { out += `<span class="ability-line"><strong>${esc(cur2Name)}</strong> <small>(replaces ${esc(base2Name)})</small></span><br />`; } 
					else { out += `<span class="ability-line"><strong>${esc(cur2Name)}</strong></span><br />`; }
				} 
				else if (cur2Name) { out += `<span class="ability-line">${esc(cur2Name)}</span><br />`; } 
				else if (base2Name) { out += `<span class="ability-line">${esc(base2Name)}</span><br />`; }
				return out;
			}
			// Opponent/unknown Pokémon:
			// Narrow only by revealed abilities. If ambiguity remains, keep all matching sets.
			let possible = sets;
			if (revealed.length && sets.length) {
				possible = sets.filter(set => revealed.every(r => set.includes(r)));
				if (!possible.length) possible = sets;
			}
			// Aura defines slot 2 right now; if that uniquely identifies the set, show the single set.
			if (possible.length === 1) {
				const s = possible[0];
				let out = `<span class="abilityset-title set-known">Ability Set:</span><br />`;
				for (const id of s) { out += `<span class="ability-line">${boldIfRevealed(id)}</span><br />`; }
				if (status === 'aura' && cur2Name && base2Name && base2Name !== cur2Name) { out += `<span class="ability-line"><small>${esc(cur2Name)} currently replaces ${esc(base2Name)}</small></span><br />`; }
				return out;
			}
			if (possible.length && !hidePossible) {
				let out = `<small>Possible ability sets:</small>`;
				out += `<span style="display:flex;align-items:flex-start;margin-top:2px;gap:8px;">`;
				for (let s = 0; s < possible.length; s++) {
					const setNum = s + 1;
					const setClass = setNum === 1 ? 'set-1' : (setNum === 2 ? 'set-2' : '');
					const divider = s > 0 ? 'border-left:1px solid #888888;padding-left:8px;' : '';
					// flex:0 1 auto (shrink-to-content), not 1 1 0% (stretch to equal columns) - a
					// column stretched wider than its own text left the divider sitting in whatever
					// leftover space that column had, so a short set (e.g. Set 1) read as having a
					// bigger gap before the divider than after it. Sizing to content keeps the gap on
					// both sides of the divider equal to the same `gap`/`padding-left` value.
					out += `<span style="display:block;flex:0 1 auto;${divider}">`;
					out += `<span class="abilityset-title ${setClass}">Set ${setNum}</span><br />`;
					for (const id of possible[s]) { out += `<span class="ability-line">${boldIfRevealed(id)}</span><br />`; }
					out += `</span>`;
				}
				out += `</span>`;
				return out;
			}
		}
		if (abilityData.ability) {
			const abilityName = this.battle.dex.abilities.get(abilityData.ability).name;
			text = '<small>Ability:</small> ' + abilityName;
			const baseAbilityName = this.battle.dex.abilities.get(abilityData.baseAbility).name;
			if (baseAbilityName && baseAbilityName !== abilityName) text += ' (base: ' + baseAbilityName + ')';
		} 
		else if (abilityData.baseAbility) { text = '<small>Ability:</small> ' + this.battle.dex.abilities.get(abilityData.baseAbility).name; }
		if (!text && abilityData.possibilities.length && !hidePossible && !(tier.includes('Almost Any Ability') || tier.includes('Hackmons') || tier.includes('Inheritance') || tier.includes('Metronome'))) { text = '<small>Possible abilities:</small> ' + abilityData.possibilities.join(', '); }
		return text;
	}
}
export class BattleStatGuesser {
	formatid: ID;
	dex: ModdedDex;
	moveCount: any = null;
	hasMove: any = null;
	ignoreEVLimits: boolean;
	supportsEVs: boolean;
	supportsAVs: boolean;
	constructor(formatid: ID) {
		this.formatid = formatid;
		this.dex = formatid ? Dex.mod(formatid.slice(0, 4) as ID) : Dex;
		this.ignoreEVLimits = (
			this.dex.gen < 3 ||
			((this.formatid.endsWith('hackmons') || this.formatid.endsWith('bh')) && this.dex.gen !== 6) ||
			this.formatid.includes('metronomebattle') ||
			this.formatid.endsWith('norestrictions')
		);
		this.supportsEVs = !this.formatid.includes('letsgo');
		this.supportsAVs = !this.supportsEVs && this.formatid.endsWith('norestrictions');
	}
	guess(set: Dex.PokemonSet) {
		let role = this.guessRole(set);
		let comboEVs = this.guessEVs(set, role);
		let evs = { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
		for (let stat in evs) { evs[stat as Dex.StatName] = comboEVs[stat as Dex.StatName] || 0; }
		let plusStat = comboEVs.plusStat || '' as const;
		let minusStat = comboEVs.minusStat || '' as const;
		return { role, evs, plusStat, minusStat, moveCount: this.moveCount, hasMove: this.hasMove };
	}
	guessRole(set: Dex.PokemonSet) {
		if (!set) return '?';
		if (!set.moves) return '?';
		let moveCount = {
			'Physical': 0,
			'Special': 0,
			'PhysicalAttack': 0,
			'SpecialAttack': 0,
			'PhysicalSetup': 0,
			'SpecialSetup': 0,
			'Support': 0,
			'Setup': 0,
			'Restoration': 0,
			'Offense': 0,
			'Stall': 0,
			'SpecialStall': 0,
			'PhysicalStall': 0,
			'Fast': 0,
			'Ultrafast': 0,
			'bulk': 0,
			'specialBulk': 0,
			'physicalBulk': 0,
		};
		let hasMove: { [moveid: string]: 1 } = {};
		let itemid = toID(set.item);
		let item = this.dex.items.get(itemid);
		let abilityid = toID(set.ability);
		let species = this.dex.species.get(set.species || set.name!);
		if (item.megaEvolves === species.name) species = this.dex.species.get(item.megaStone);
		if (!species.exists) return '?';
		let stats = species.baseStats;
		if (set.moves.length < 1) return '?';
		let needsFourMoves = !['unown', 'ditto'].includes(species.id);
		let hasFourValidMoves = set.moves.length >= 4 && !set.moves.includes('');
		let moveids = set.moves.map(toID);
		if (moveids.includes('lastresort' as ID)) needsFourMoves = false;
		if (!hasFourValidMoves && needsFourMoves && !this.formatid.includes('metronomebattle')) { return '?'; }
		for (let i = 0, len = set.moves.length; i < len; i++) {
			let move = this.dex.moves.get(set.moves[i]);
			hasMove[move.id] = 1;
			if (move.category === 'Status') {
				if (['batonpass', 'healingwish', 'lunardance'].includes(move.id)) { moveCount['Support']++; } 
				else if (['metronome', 'assist', 'copycat', 'mefirst', 'photongeyser', 'shellsidearm'].includes(move.id)) {
					moveCount['Physical'] += 0.5;
					moveCount['Special'] += 0.5;
				} 
				else if (move.id === 'naturepower') { moveCount['Special']++; } 
				else if (['protect', 'detect', 'spikyshield', 'kingsshield'].includes(move.id)) { moveCount['Stall']++; } 
				else if (move.id === 'wish') {
					moveCount['Restoration']++;
					moveCount['Stall']++;
					moveCount['Support']++;
				} 
				else if (move.heal) {
					moveCount['Restoration']++;
					moveCount['Stall']++;
				} 
				else if (move.target === 'self') {
					if (['agility', 'rockpolish', 'shellsmash', 'growth', 'workup'].includes(move.id)) {
						moveCount['PhysicalSetup']++;
						moveCount['SpecialSetup']++;
					} else if (['dragondance', 'swordsdance', 'coil', 'bulkup', 'curse', 'bellydrum'].includes(move.id)) { moveCount['PhysicalSetup']++; } 
					else if (['nastyplot', 'tailglow', 'quiverdance', 'calmmind', 'geomancy'].includes(move.id)) { moveCount['SpecialSetup']++; }
					if (move.id === 'substitute') moveCount['Stall']++;
					moveCount['Setup']++;
				} else {
					if (['toxic', 'leechseed', 'willowisp'].includes(move.id)) { moveCount['Stall']++; }
					moveCount['Support']++;
				}
			} else if (['counter', 'endeavor', 'metalburst', 'mirrorcoat', 'rapidspin'].includes(move.id)) { moveCount['Support']++; } 
			else if (['nightshade', 'seismictoss', 'psywave', 'superfang', 'naturesmadness', 'foulplay', 'endeavor', 'finalgambit', 'bodypress',].includes(move.id)) { moveCount['Offense']++; } 
			else if (move.id === 'fellstinger') {
				moveCount['PhysicalSetup']++;
				moveCount['Setup']++;
			} else {
				moveCount[move.category]++;
				moveCount['Offense']++;
				if (move.id === 'knockoff') { moveCount['Support']++; }
				if (['scald', 'voltswitch', 'uturn', 'flipturn'].includes(move.id)) { moveCount[move.category] -= 0.2; }
			}
		}
		if (hasMove['batonpass']) moveCount['Support'] += moveCount['Setup'];
		moveCount['PhysicalAttack'] = moveCount['Physical'];
		moveCount['Physical'] += moveCount['PhysicalSetup'];
		moveCount['SpecialAttack'] = moveCount['Special'];
		moveCount['Special'] += moveCount['SpecialSetup'];
		if (hasMove['dragondance'] || hasMove['quiverdance']) moveCount['Ultrafast'] = 1;
		let isFast = (stats.spe >= 80);
		let physicalBulk = (stats.hp + 75) * (stats.def + 87);
		let specialBulk = (stats.hp + 75) * (stats.spd + 87);
		if (hasMove['willowisp'] || hasMove['acidarmor'] || hasMove['irondefense'] || hasMove['cottonguard']) {
			physicalBulk *= 1.6;
			moveCount['PhysicalStall']++;
		} else if (hasMove['scald'] || hasMove['bulkup'] || hasMove['coil'] || hasMove['cosmicpower']) {
			physicalBulk *= 1.3;
			if (hasMove['scald']) { moveCount['SpecialStall']++; } // partial stall goes in reverse
			else { moveCount['PhysicalStall']++; }
		}
		if (abilityid === 'flamebody') physicalBulk *= 1.1;
		if (hasMove['calmmind'] || hasMove['quiverdance'] || hasMove['geomancy']) {
			specialBulk *= 1.3;
			moveCount['SpecialStall']++;
		}
		if (abilityid === 'sandstream' && species.types.includes('Rock')) { specialBulk *= 1.5; }
		if (hasMove['bellydrum']) {
			physicalBulk *= 0.6;
			specialBulk *= 0.6;
		}
		if (moveCount['Restoration']) {
			physicalBulk *= 1.5;
			specialBulk *= 1.5;
		} else if (hasMove['painsplit'] && hasMove['substitute']) { moveCount['Stall']--; } // SubSplit isn't generally a stall set
		else if (hasMove['painsplit'] || hasMove['rest']) {
			physicalBulk *= 1.4;
			specialBulk *= 1.4;
		}
		if ((hasMove['bodyslam'] || hasMove['thunder']) && abilityid === 'serenegrace' || hasMove['thunderwave']) {
			physicalBulk *= 1.1;
			specialBulk *= 1.1;
		}
		if ((hasMove['ironhead'] || hasMove['airslash']) && abilityid === 'serenegrace') {
			physicalBulk *= 1.1;
			specialBulk *= 1.1;
		}
		if (hasMove['gigadrain'] || hasMove['drainpunch'] || hasMove['hornleech']) {
			physicalBulk *= 1.15;
			specialBulk *= 1.15;
		}
		if (itemid === 'leftovers' || itemid === 'blacksludge') {
			physicalBulk *= 1 + 0.1 * (1 + moveCount['Stall'] / 1.5);
			specialBulk *= 1 + 0.1 * (1 + moveCount['Stall'] / 1.5);
		}
		if (hasMove['leechseed']) {
			physicalBulk *= 1 + 0.1 * (1 + moveCount['Stall'] / 1.5);
			specialBulk *= 1 + 0.1 * (1 + moveCount['Stall'] / 1.5);
		}
		if ((itemid === 'flameorb' || itemid === 'toxicorb') && abilityid !== 'magicguard') {
			if (itemid === 'toxicorb' && abilityid === 'poisonheal') {
				physicalBulk *= 1 + 0.1 * (2 + moveCount['Stall']);
				specialBulk *= 1 + 0.1 * (2 + moveCount['Stall']);
			} else {
				physicalBulk *= 0.8;
				specialBulk *= 0.8;
			}
		}
		if (itemid === 'lifeorb') {
			physicalBulk *= 0.7;
			specialBulk *= 0.7;
		}
		if (abilityid === 'multiscale' || abilityid === 'magicguard' || abilityid === 'regenerator') {
			physicalBulk *= 1.4;
			specialBulk *= 1.4;
		}
		if (itemid === 'eviolite') {
			physicalBulk *= 1.5;
			specialBulk *= 1.5;
		}
		if (itemid === 'assaultvest') { specialBulk *= 1.5; }
		let bulk = physicalBulk + specialBulk;
		if (bulk < 46000 && stats.spe >= 70) isFast = true;
		if (hasMove['trickroom']) isFast = false;
		moveCount['bulk'] = bulk;
		moveCount['physicalBulk'] = physicalBulk;
		moveCount['specialBulk'] = specialBulk;
		if (
			hasMove['agility'] || hasMove['dragondance'] || hasMove['quiverdance'] ||
			hasMove['rockpolish'] || hasMove['shellsmash'] || hasMove['flamecharge']
		) { isFast = true; } 
		else if (abilityid === 'unburden' || abilityid === 'speedboost' || abilityid === 'motordrive') {
			isFast = true;
			moveCount['Ultrafast'] = 1;
		} else if (abilityid === 'chlorophyll' || abilityid === 'swiftswim' || abilityid === 'sandrush') {
			isFast = true;
			moveCount['Ultrafast'] = 2;
		} else if (itemid === 'salacberry') { isFast = true; }
		const ultrafast = hasMove['agility'] || hasMove['shellsmash'] || hasMove['autotomize'] || hasMove['shiftgear'] || hasMove['rockpolish'];
		if (ultrafast) { moveCount['Ultrafast'] = 2; }
		moveCount['Fast'] = isFast ? 1 : 0;
		this.moveCount = moveCount;
		this.hasMove = hasMove;
		if (species.id === 'ditto') return abilityid === 'imposter' ? 'Physically Defensive' : 'Fast Bulky Support';
		if (species.id === 'shedinja') return 'Fast Physical Sweeper';
		if (itemid === 'choiceband' && moveCount['PhysicalAttack'] >= 2) {
			if (!isFast) return 'Bulky Band';
			return 'Fast Band';
		} else if (itemid === 'choicespecs' && moveCount['SpecialAttack'] >= 2) {
			if (!isFast) return 'Bulky Specs';
			return 'Fast Specs';
		} else if (itemid === 'choicescarf') {
			if (moveCount['PhysicalAttack'] === 0) return 'Special Scarf';
			if (moveCount['SpecialAttack'] === 0) return 'Physical Scarf';
			if (moveCount['PhysicalAttack'] > moveCount['SpecialAttack']) return 'Physical Biased Mixed Scarf';
			if (moveCount['PhysicalAttack'] < moveCount['SpecialAttack']) return 'Special Biased Mixed Scarf';
			if (stats.atk < stats.spa) return 'Special Biased Mixed Scarf';
			return 'Physical Biased Mixed Scarf';
		}
		if (species.id === 'unown') return 'Fast Special Sweeper';
		if (moveCount['PhysicalStall'] && moveCount['Restoration']) {
			if (stats.spe > 110 && abilityid !== 'prankster') return 'Fast Bulky Support';
			return 'Specially Defensive';
		}
		if (moveCount['SpecialStall'] && moveCount['Restoration'] && itemid !== 'lifeorb') {
			if (stats.spe > 110 && abilityid !== 'prankster') return 'Fast Bulky Support';
			return 'Physically Defensive';
		}
		let offenseBias: 'Physical' | 'Special' = 'Physical';
		if (stats.spa > stats.atk && moveCount['Special'] > 1) offenseBias = 'Special';
		else if (stats.atk > stats.spa && moveCount['Physical'] > 1) offenseBias = 'Physical';
		else if (moveCount['Special'] > moveCount['Physical']) offenseBias = 'Special';
		if (moveCount['Stall'] + moveCount['Support'] / 2 <= 2 && bulk < 135000 && moveCount[offenseBias] >= 1.5) {
			if (isFast) {
				if (bulk > 80000 && !moveCount['Ultrafast']) return 'Bulky ' + offenseBias + ' Sweeper';
				return 'Fast ' + offenseBias + ' Sweeper';
			} else { if (moveCount[offenseBias] >= 3 || moveCount['Stall'] <= 0) { return 'Bulky ' + offenseBias + ' Sweeper'; } }
		}
		if (isFast && abilityid !== 'prankster') {
			if (stats.spe > 100 || bulk < 55000 || moveCount['Ultrafast']) { return 'Fast Bulky Support'; }
		}
		if (moveCount['SpecialStall']) return 'Physically Defensive';
		if (moveCount['PhysicalStall']) return 'Specially Defensive';
		if (species.id === 'blissey' || species.id === 'chansey') return 'Physically Defensive';
		if (specialBulk >= physicalBulk) return 'Specially Defensive';
		return 'Physically Defensive';
	}
	ensureMinEVs(evs: Dex.StatsTable, stat: Dex.StatName, min: number, evTotal: number) {
		if (!evs[stat]) evs[stat] = 0;
		let diff = min - evs[stat];
		if (diff <= 0) return evTotal;
		if (evTotal <= 504) {
			let change = Math.min(508 - evTotal, diff);
			evTotal += change;
			evs[stat] += change;
			diff -= change;
		}
		if (diff <= 0) return evTotal;
		let evPriority = { def: 1, spd: 1, hp: 1, atk: 1, spa: 1, spe: 1 };
		let prioStat: Dex.StatName;
		for (prioStat in evPriority) {
			if (prioStat === stat) continue;
			if (evs[prioStat] && evs[prioStat] > 128) {
				evs[prioStat] -= diff;
				evs[stat] += diff;
				return evTotal;
			}
		}
		return evTotal; // can't do it :(
	}
	ensureMaxEVs(evs: Dex.StatsTable, stat: Dex.StatName, min: number, evTotal: number) {
		if (!evs[stat]) evs[stat] = 0;
		let diff = evs[stat] - min;
		if (diff <= 0) return evTotal;
		evs[stat] -= diff;
		evTotal -= diff;
		return evTotal; // can't do it :(
	}
	guessEVs(
		set: Dex.PokemonSet, role: string
	): Partial<Dex.StatsTable> & { plusStat?: Dex.StatNameExceptHP, minusStat?: Dex.StatNameExceptHP } {
		if (!set) return {};
		if (role === '?') return {};
		let species = this.dex.species.get(set.species || set.name!);
		let stats = species.baseStats;
		let hasMove = this.hasMove;
		let moveCount = this.moveCount;
		let evs: Dex.StatsTable & { plusStat?: Dex.StatNameExceptHP, minusStat?: Dex.StatNameExceptHP } = { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0, };
		let plusStat: Dex.StatNameExceptHP;
		let minusStat: Dex.StatNameExceptHP | undefined = undefined;
		let statChart: { [role: string]: [Dex.StatNameExceptHP, Dex.StatName] } = {
			'Bulky Band': ['atk', 'hp'],
			'Fast Band': ['spe', 'atk'],
			'Bulky Specs': ['spa', 'hp'],
			'Fast Specs': ['spe', 'spa'],
			'Physical Scarf': ['spe', 'atk'],
			'Special Scarf': ['spe', 'spa'],
			'Physical Biased Mixed Scarf': ['spe', 'atk'],
			'Special Biased Mixed Scarf': ['spe', 'spa'],
			'Fast Physical Sweeper': ['spe', 'atk'],
			'Fast Special Sweeper': ['spe', 'spa'],
			'Bulky Physical Sweeper': ['atk', 'hp'],
			'Bulky Special Sweeper': ['spa', 'hp'],
			'Fast Bulky Support': ['spe', 'hp'],
			'Physically Defensive': ['def', 'hp'],
			'Specially Defensive': ['spd', 'hp'],
		};
		plusStat = statChart[role][0];
		if (role === 'Fast Bulky Support') moveCount['Ultrafast'] = 0;
		if (plusStat === 'spe' && moveCount['Ultrafast']) {
			if (statChart[role][1] === 'atk' || statChart[role][1] === 'spa') { plusStat = statChart[role][1]; } 
			else if (moveCount['Physical'] >= 3) { plusStat = 'atk'; } 
			else if (stats.spd > stats.def) { plusStat = 'spd'; } 
			else { plusStat = 'def'; }
		}
		if (this.supportsAVs) {
			// Let's Go, AVs enabled
			evs = { hp: 200, atk: 200, def: 200, spa: 200, spd: 200, spe: 200 };
			if (!moveCount['PhysicalAttack']) evs.atk = 0;
			if (!moveCount['SpecialAttack']) evs.spa = 0;
			if (hasMove['gyroball'] || hasMove['trickroom']) evs.spe = 0;
		} else if (!this.supportsEVs) {
			// Let's Go, AVs disabled
		} else if (this.ignoreEVLimits) {
			// Gen 1-2, hackable EVs (like Hackmons)
			evs = { hp: 252, atk: 252, def: 252, spa: 252, spd: 252, spe: 252 };
			if (!moveCount['PhysicalAttack']) evs.atk = 0;
			if (!moveCount['SpecialAttack'] && this.dex.gen > 1) evs.spa = 0;
			if (hasMove['gyroball'] || hasMove['trickroom']) evs.spe = 0;
			if (this.dex.gen === 1) evs.spd = 0;
			if (this.dex.gen < 3) return evs;
		} else {
			// Normal Gen 3-7
			if (!statChart[role]) return {};
			let evTotal = 0;
			let primaryStat = statChart[role][0];
			let stat = this.getStat(primaryStat, set, 252, plusStat === primaryStat ? 1.1 : 1.0);
			let ev = 252;
			while (ev > 0 && stat <= this.getStat(primaryStat, set, ev - 4, plusStat === primaryStat ? 1.1 : 1.0)) ev -= 4;
			evs[primaryStat] = ev;
			evTotal += ev;
			let secondaryStat: Dex.StatName | null = statChart[role][1];
			if (secondaryStat === 'hp' && set.level && set.level < 20) secondaryStat = 'spd';
			stat = this.getStat(secondaryStat, set, 252, plusStat === secondaryStat ? 1.1 : 1.0);
			ev = 252;
			while (ev > 0 && stat <= this.getStat(secondaryStat, set, ev - 4, plusStat === secondaryStat ? 1.1 : 1.0)) ev -= 4;
			evs[secondaryStat] = ev;
			evTotal += ev;
			let SRweaknesses = ['Fire', 'Flying', 'Bug', 'Ice'];
			let SRresistances = ['Ground', 'Steel', 'Fighting'];
			let SRweak = 0;
			if (set.ability !== 'Magic Guard' && set.ability !== 'Mountaineer') {
				if (SRweaknesses.includes(species.types[0])) { SRweak++; } 
				else if (SRresistances.includes(species.types[0])) { SRweak--; }
				if (SRweaknesses.includes(species.types[1])) { SRweak++; } 
				else if (SRresistances.includes(species.types[1])) { SRweak--; }
			}
			let hpDivisibility = 0;
			let hpShouldBeDivisible = false;
			let hp = evs['hp'] || 0;
			stat = this.getStat('hp', set, hp, 1);
			if ((set.item === 'Leftovers' || set.item === 'Black Sludge') && hasMove['substitute'] && stat !== 404) { hpDivisibility = 4; } 
			else if (set.item === 'Leftovers' || set.item === 'Black Sludge') { hpDivisibility = 0; } 
			else if (hasMove['bellydrum'] && (set.item || '').endsWith('Berry')) {
				hpDivisibility = 2;
				hpShouldBeDivisible = true;
			} 
			else if (hasMove['substitute'] && (set.item || '').endsWith('Berry')) {
				hpDivisibility = 4;
				hpShouldBeDivisible = true;
			} 
			else if (SRweak >= 2 || hasMove['bellydrum']) { hpDivisibility = 2; } 
			else if (SRweak >= 1 || hasMove['substitute'] || hasMove['transform']) { hpDivisibility = 4; } 
			else if (set.ability !== 'Magic Guard') { hpDivisibility = 8; }
			if (hpDivisibility) {
				while (hp < 252 && evTotal < 508 && !(stat % hpDivisibility) !== hpShouldBeDivisible) {
					hp += 4;
					stat = this.getStat('hp', set, hp, 1);
					evTotal += 4;
				}
				while (hp > 0 && !(stat % hpDivisibility) !== hpShouldBeDivisible) {
					hp -= 4;
					stat = this.getStat('hp', set, hp, 1);
					evTotal -= 4;
				}
				while (hp > 0 && stat === this.getStat('hp', set, hp - 4, 1)) {
					hp -= 4;
					evTotal -= 4;
				}
				if (hp || evs['hp']) evs['hp'] = hp;
			}
			if (species.id === 'tentacruel') { evTotal = this.ensureMinEVs(evs, 'spe', 16, evTotal); } 
			else if (species.id === 'skarmory') { evTotal = this.ensureMinEVs(evs, 'spe', 24, evTotal); } 
			else if (species.id === 'jirachi') { evTotal = this.ensureMinEVs(evs, 'spe', 32, evTotal); } 
			else if (species.id === 'celebi') { evTotal = this.ensureMinEVs(evs, 'spe', 36, evTotal); } 
			else if (species.id === 'volcarona') { evTotal = this.ensureMinEVs(evs, 'spe', 52, evTotal); } 
			else if (species.id === 'gliscor') { evTotal = this.ensureMinEVs(evs, 'spe', 72, evTotal); } 
			else if (species.id === 'dragonite' && evs['hp']) { evTotal = this.ensureMaxEVs(evs, 'spe', 220, evTotal); }
			if (evTotal < 508) {
				let remaining = 508 - evTotal;
				if (remaining > 252) remaining = 252;
				secondaryStat = null;
				if (!evs['atk'] && moveCount['PhysicalAttack'] >= 1) { secondaryStat = 'atk'; } 
				else if (!evs['spa'] && moveCount['SpecialAttack'] >= 1) { secondaryStat = 'spa'; } 
				else if (stats.hp === 1 && !evs['def']) { secondaryStat = 'def'; } 
				else if (stats.def === stats.spd && !evs['spd']) { secondaryStat = 'spd'; } 
				else if (!evs['spd']) { secondaryStat = 'spd'; } 
				else if (!evs['def']) { secondaryStat = 'def'; }
				if (secondaryStat) {
					ev = remaining;
					stat = this.getStat(secondaryStat, set, ev);
					while (ev > 0 && stat === this.getStat(secondaryStat, set, ev - 4)) ev -= 4;
					if (ev) evs[secondaryStat] = ev;
					remaining -= ev;
				}
				if (remaining && !evs['spe']) {
					ev = remaining;
					stat = this.getStat('spe', set, ev);
					while (ev > 0 && stat === this.getStat('spe', set, ev - 4)) ev -= 4;
					if (ev) evs['spe'] = ev;
				}
			}
		}
		if (hasMove['gyroball'] || hasMove['trickroom']) { minusStat = 'spe'; } 
		else if (!moveCount['PhysicalAttack']) { minusStat = 'atk'; } 
		else if (moveCount['SpecialAttack'] < 1 && !evs['spa']) {
			if (moveCount['SpecialAttack'] < moveCount['PhysicalAttack']) { minusStat = 'spa'; } 
			else if (!evs['atk']) { minusStat = 'atk'; }
		} else if (moveCount['PhysicalAttack'] < 1 && !evs['atk']) { minusStat = 'atk'; } 
		else if (stats.def > stats.spe && stats.spd > stats.spe && !evs['spe']) { minusStat = 'spe'; } 
		else if (stats.def > stats.spd) { minusStat = 'spd'; } 
		else { minusStat = 'def'; }
		if (!minusStat || plusStat === minusStat) { minusStat = (plusStat === 'spe' ? 'spd' : 'spe'); }
		evs.plusStat = plusStat;
		evs.minusStat = minusStat;
		return evs;
	}
	getStat(stat: Dex.StatName, set: Dex.PokemonSet, evOverride?: number, natureOverride?: number) {
		let species = this.dex.species.get(set.species);
		if (!species.exists) return 0;
		let level = set.level || 100;
		let baseStat = species.baseStats[stat];
		let iv = set.ivs?.[stat];
		if (typeof iv !== 'number') iv = 31;
		if (this.dex.gen <= 2) iv &= 30;
		let ev = set.evs?.[stat];
		if (typeof ev !== 'number') ev = (this.dex.gen > 2 ? 0 : 252);
		if (evOverride !== undefined) ev = evOverride;
		if (stat === 'hp') {
			if (baseStat === 1) return 1;
			if (!this.supportsEVs) return ~~(~~(2 * baseStat + iv + 100) * level / 100 + 10) + (this.supportsAVs ? ev : 0);
			return ~~(~~(2 * baseStat + iv + ~~(ev / 4) + 100) * level / 100 + 10);
		}
		let val = ~~(~~(2 * baseStat + iv + ~~(ev / 4)) * level / 100 + 5);
		if (!this.supportsEVs) { val = ~~(~~(2 * baseStat + iv) * level / 100 + 5); }
		if (natureOverride) { val *= natureOverride; } 
		else if (BattleNatures[set.nature!]?.plus === stat) { val *= 1.1; } 
		else if (BattleNatures[set.nature!]?.minus === stat) { val *= 0.9; }
		if (!this.supportsEVs) {
			let friendshipValue = ~~((70 / 255 / 10 + 1) * 100);
			val = ~~(val) * friendshipValue / 100 + (this.supportsAVs ? ev : 0);
		}
		return ~~(val);
	}
}
export function BattleStatOptimizer(set: Dex.PokemonSet, formatid: ID) {
	if (!set.evs) return null;
	const dex = Dex.mod(formatid.slice(0, 4) as ID);
	const ignoreEVLimits = (
		dex.gen < 3 ||
		((formatid.endsWith('hackmons') || formatid.endsWith('bh')) && dex.gen !== 6) ||
		formatid.includes('metronomebattle') || formatid.endsWith('norestrictions')
	);
	const supportsEVs = !formatid.includes('letsgo');
	if (!supportsEVs || ignoreEVLimits) return null;
	const species = dex.species.get(set.species);
	const level = set.level || 100;
	const getStat = (stat: Dex.StatNameExceptHP, ev: number, nature: Dex.Nature) => {
		const baseStat = species.baseStats[stat];
		const iv = set.ivs?.[stat] || 31;
		let val = ~~(~~(2 * baseStat + iv + ~~(ev / 4)) * level / 100 + 5);
		if (nature.plus === stat) { val *= 1.1; } 
		else if (nature.minus === stat) { val *= 0.9; }
		return ~~(val);
	};
	const origNature = BattleNatures[set.nature || 'Serious'];
	const origStats = {
		// no need to calculate hp
		atk: getStat('atk', set.evs.atk || 0, origNature),
		def: getStat('def', set.evs.def || 0, origNature),
		spa: getStat('spa', set.evs.spa || 0, origNature),
		spd: getStat('spd', set.evs.spd || 0, origNature),
		spe: getStat('spe', set.evs.spe || 0, origNature),
	};
	const getMinEVs = (stat: Dex.StatNameExceptHP, nature: Dex.Nature) => {
		let ev = 0;
		while (getStat(stat, ev, nature) < origStats[stat]) { ev += 4; }
		return ev;
	};
	const origSpread = { evs: set.evs, ...origNature };
	let origLeftoverEVs = 508;
	for (const stat of Dex.statNames) { origLeftoverEVs -= origSpread.evs?.[stat] || 0; }
	// Only check for optimizations if EVs are completed
	if (origLeftoverEVs > 4) return null;
	// Can't move the plus if it boosts its stat past normal EV limit
	const plusTooHigh = origNature.plus && getStat(origNature.plus, 252, {}) < origStats[origNature.plus];
	// Can't move the minus if there's no investment in its stat to redistribute
	const minusTooLow = origNature.minus && !origSpread.evs?.[origNature.minus];
	// If we can't move either of them, do nothing
	if (plusTooHigh && minusTooLow) return null;
	let bestPlus = origNature.plus;
	let bestPlusMinEVs = bestPlus && origSpread.evs[bestPlus];
	let bestMinus = origNature.minus || 'atk';
	let bestMinusMinEVs = origSpread.evs[bestMinus];
	let savedEVs = 0;
	// Try and move the minus first, as figuring out where the plus should go is harder if the minus hasn't been placed
	if (!minusTooLow) {
		for (const stat of Dex.statNamesExceptHP) {
			if (origStats[stat] < origStats[bestMinus]) {
				const minEVs = getMinEVs(stat, { minus: stat });
				if (minEVs > 252) continue;
				// This number can go negative at this point, but we'll make up for it later (and check to make sure)
				savedEVs = (origSpread.evs[stat] || 0) - minEVs;
				if (origNature.minus) { savedEVs += (origSpread.evs[origNature.minus] || 0) - getMinEVs(origNature.minus, { minus: stat }); }
				bestMinus = stat;
				bestMinusMinEVs = minEVs;
			}
		}
	}
	if (!plusTooHigh) {
		for (const stat of Dex.statNamesExceptHP) {
			// Don't move the plus to an uninvested stat
			if (stat !== origNature.plus && origSpread.evs[stat] && stat !== bestMinus) {
				const minEVs = getMinEVs(stat, { plus: stat });
				let plusEVsSaved = (origNature.minus === stat ? getMinEVs(stat, {}) : origSpread.evs[stat] || 0) - minEVs;
				if (bestPlus && bestPlus !== bestMinus) { plusEVsSaved += bestPlusMinEVs! - getMinEVs(bestPlus, { plus: stat, minus: bestMinus }); }
				if (plusEVsSaved > 0 && savedEVs + plusEVsSaved > 0) {
					savedEVs += plusEVsSaved;
					bestPlus = stat;
					bestPlusMinEVs = minEVs;
				} else if (plusEVsSaved === 0 && (bestPlus || savedEVs > 0) || plusEVsSaved > 0 && savedEVs + plusEVsSaved === 0) {
					if (!bestPlus || getStat(stat, getMinEVs(stat, { plus: stat }), { plus: stat }) > origStats[stat]) {
						savedEVs += plusEVsSaved;
						bestPlus = stat;
						bestPlusMinEVs = minEVs;
					}
				}
			}
		}
	}
	if (bestPlus && savedEVs >= 0) {
		const newSpread: {
			evs: Partial<Dex.StatsTable>,
			plus?: Dex.StatNameExceptHP,
			minus?: Dex.StatNameExceptHP,
		} = { evs: { ...origSpread.evs }, plus: bestPlus, minus: bestMinus };
		if (bestPlus !== origNature.plus || bestMinus !== origNature.minus) {
			newSpread.evs[bestPlus] = bestPlusMinEVs!;
			newSpread.evs[bestMinus] = bestMinusMinEVs!;
			if (origNature.plus && origNature.plus !== bestPlus && origNature.plus !== bestMinus) { newSpread.evs[origNature.plus] = getMinEVs(origNature.plus, newSpread); }
			if (origNature.minus && origNature.minus !== bestPlus && origNature.minus !== bestMinus) { newSpread.evs[origNature.minus] = getMinEVs(origNature.minus, newSpread); }
			for (const stat of Dex.statNames) { if (!newSpread.evs[stat]) delete newSpread.evs[stat]; }
			return { ...newSpread, savedEVs };
		} else if (!plusTooHigh && !minusTooLow) {
			if (Math.floor(getStat(bestPlus, bestMinusMinEVs!, newSpread) / 11) <= Math.ceil(origStats[bestMinus] / 9)) {
				// We're not gaining more points from our plus than we're losing to our minus
				// So a neutral nature would be better
				delete newSpread.plus;
				delete newSpread.minus;
				newSpread.evs[origNature.plus] = getMinEVs(origNature.plus, newSpread);
				newSpread.evs[origNature.minus] = getMinEVs(origNature.minus, newSpread);
				savedEVs += (origSpread.evs[origNature.plus] || 0) - newSpread.evs[origNature.plus]!;
				savedEVs += (origSpread.evs[origNature.minus] || 0) - newSpread.evs[origNature.minus]!;
				if (savedEVs < 0) return null;
				for (const stat of Dex.statNames) { if (!newSpread.evs[stat]) delete newSpread.evs[stat]; }
				return { ...newSpread, savedEVs };
			}
		}
	}
	return null;
}
declare const require: any;
declare const global: any;
if (typeof require === 'function') {
	// in Node
	global.BattleStatGuesser = BattleStatGuesser;
	global.BattleStatOptimizer = BattleStatOptimizer;
}