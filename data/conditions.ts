// Overdrive (Teravolt + Turboblaze both active): the Tao trio's holders switch to a cosmetic, battle-only '-Overdrive' forme (glowing tail). Same stats and ability; only the ability holders change.
const OVERDRIVE_FORMES: { [speciesName: string]: string } = {
	'Reshiram': 'Reshiram-Overdrive', 'Zekrom': 'Zekrom-Overdrive',
	'Kyurem-White': 'Kyurem-White-Overdrive', 'Kyurem-Black': 'Kyurem-Black-Overdrive',
};
function applyOverdriveForme(battle: Battle, pokemon: Pokemon) {
	const to = OVERDRIVE_FORMES[pokemon.species.name];
	if (!to || pokemon.fainted) return;
	if (!pokemon.hasAbility('teravolt') && !pokemon.hasAbility('turboblaze')) return;
	pokemon.formeChange(to, battle.effect, false, '0', '[silent]');
}
// NOTE: Duration: 0 means it lasts forever
export const Conditions: import('../sim/dex-conditions').ConditionDataTable = {
	// #region Status	
	aura: {
		name: 'aura',
		effectType: 'Status',
		onStart(target, source, sourceEffect) {
			// Self-inflicted ability-based auras only activate once per battle
			if (sourceEffect?.effectType === 'Ability' && target === source) {
				if (!target.usedAuraAbilities) { target.usedAuraAbilities = new Set(); }
				if (target.usedAuraAbilities.has(sourceEffect.id)) {
					this.add('-fail', target);
					return false;
				}
				target.usedAuraAbilities.add(sourceEffect.id);
			}
			// Ability-based auras targeting others can be used multiple times consecutively (no slot check)
			let auraAbility = 'No Ability';
			let auraName = 'Aura';
			let auraDuration = 5; // Default duration
			const auraEffect = sourceEffect as Effect & {
				auraAbility?: string;
				auraName?: string;
				auraDuration?: number;
			};
			if (auraEffect.auraAbility) auraAbility = auraEffect.auraAbility;
			if (auraEffect.auraName) auraName = auraEffect.auraName;
			if (auraEffect.auraDuration) auraDuration = auraEffect.auraDuration;
			// Store the aura ability, name, and duration in the status state
			this.effectState.auraAbility = auraAbility;
			this.effectState.auraName = auraName;
			this.effectState.time = auraDuration;
			this.effectState.ignoreNeutralizingGas = true; // Auras ignore Neutralizing Gas
			this.effectState.oldAbility2 = target.getAbility(2).id;
			if (auraName !== 'Aura') {
				this.add('-status', target, 'aura', `[time]${this.effectState.time}`, '[silent]');
				this.add('-message', `${target.name}'s aura ${auraName} has engulfed their surroundings!`);
			} else { this.add('-status', target, 'aura', `[time]${this.effectState.time}`); }
			// Use the Aura status as the sourceEffect so it always logs |-ability| ... [slot]2
			// and pass the real source (if any) for nicer "[of]" attribution.
			target.setAbility(auraAbility, source ?? null, this.effect, false, false, 2);
		},
		onSwitchIn(target) {
			if (this.effectState.auraAbility) { 
				target.setAbility(this.effectState.auraAbility, null, this.effect, false, false, 2);
				this.add('-status', target, 'aura', `[time]${this.effectState.time}`, '[silent]');
			}
		},
		onResidualOrder: 8,
		onResidualSubOrder: 1,
		onResidual(pokemon) {
			if (this.effectState.time) {
				this.effectState.time--;
				if (this.effectState.time <= 0) { pokemon.cureStatus();} 
				else { this.add('-status', pokemon, 'aura', `[time]${this.effectState.time}`, '[silent]'); } // update client-side timer display without re-announcing aura
			}
		},
		onEnd(target) {
			if (this.effectState.auraAbility) {
				const old = this.effectState.oldAbility2;
				if (old && old !== 'noability') { target.setAbility(old, null, this.effect, false, false, 2); }
				else { target.clearAbility(2); }
				if (this.effectState.auraName && this.effectState.auraName !== 'Aura') {
					this.add('-end', target, 'aura');
					this.add('-message', `${target.name}'s ${this.effectState.auraName} faded!`);
				} else { this.add('-end', target, 'aura'); }
			}
		},
	},
	bubbleblight: {
		name: 'bubbleblight',
		effectType: 'Status',
		onStart(target, source, sourceEffect) { // Cure burn before applying bubbleblight
			if (target.status === 'brn') {
				target.cureStatus();
				this.add('-curestatus', target, 'brn', '[from] bubbleblight');
				this.add('-message', `The bubbles soothed ${target.name}'s burn!`);
			}
			// Clear stat boosts
			target.clearBoosts();
			this.add('-clearboost', target);
			this.add('-status', target, 'bubbleblight');
		},
		onModifyAccuracyPriority: -1,
		onModifyAccuracy(accuracy) { 
			if (typeof accuracy !== 'number') return;
			else { return this.chainModify(1.25); }
		},
		onBasePowerPriority: 23,
		onBasePower(basePower, pokemon, target, move) { if (move.flags && move.flags.spin) { return this.chainModify(1.3); } },
		onBeforeMovePriority: 10,
		onBeforeMove(pokemon, target, move) {
			if (move.flags && (move.flags.airborne || move.flags.crash || move.flags.dance || move.flags.kick)) {
				pokemon.addVolatile('slip');
				return;
			}
		},
	},
	brn: {
		name: 'brn',
		effectType: 'Status',
		onStart(target, source, sourceEffect) {
			if (sourceEffect && sourceEffect.id === 'flameorb') { this.add('-status', target, 'brn', '[from] item: Flame Orb'); } 
			else if (sourceEffect && sourceEffect.effectType === 'Ability') { this.add('-status', target, 'brn', '[from] ability: ' + sourceEffect.name, `[of] ${source}`); } 
			else { this.add('-status', target, 'brn'); }
		}, // Damage reduction is handled directly in the sim/battle.js damage function
		onResidualOrder: 8,
		onResidualSubOrder: 2,
		onResidual(pokemon) {
			if (pokemon.hasType('Water')) { this.damage(pokemon.baseMaxhp / 24); }
			else if (pokemon.hasType('Ice')) { this.damage(pokemon.baseMaxhp / 8); } 
			else { this.damage(pokemon.baseMaxhp / 12); }
		},
	},
	dragonblight: {
		name: 'dragonblight',
		effectType: 'Status',
		onStart(target) { this.add('-status', target, 'dragonblight'); },
		onResidualOrder: 8,
		onResidualSubOrder: 4,
		onResidual(pokemon) {
			if (pokemon.hasType('Dragon') || pokemon.hasType('Fairy')) return;
			this.damage(pokemon.baseMaxhp / 10);
		}, 
		onBeforeMove(pokemon, target, move) { 
			if (move && move.type === 'Dragon') {
				this.damage(pokemon.baseMaxhp / 10, pokemon, pokemon, this.effect);
				if (!pokemon.volatiles['confusion']) { pokemon.addVolatile('confusion'); }
			}
		},
		onModifyCritRatio(critRatio, pokemon) { 
			if (pokemon.volatiles['dragonblight']) { return Math.floor(critRatio / 2); }
			return critRatio;
		},
		onBasePower(basePower, attacker, defender, move) {
			if (attacker.volatiles['dragonblight']) {
				const types = ['Electric', 'Fairy', 'Fire', 'Grass', 'Ice', 'Water'];
				if (types.includes(move.type)) { return this.chainModify(0.5); }
			}
		},
		// No onEnd message here - see the identical note on bubbleblight's onEnd above.
	},
	fear: {
		name: 'fear',
		effectType: 'Status',
		onStart(target, source, sourceEffect) {
			if (sourceEffect && sourceEffect.effectType === 'Ability') { this.add('-status', target, 'fear', '[from] ability: ' + sourceEffect.name, `[of] ${source}`); } 
			else { this.add('-status', target, 'fear'); } // Initialize fear counter based on type
			if (target.hasType('Dark') || target.hasType('Fighting')) { this.effectState.fearStacks = 0; } 
			else if (target.hasType('Normal') || target.hasType('Psychic')) { this.effectState.fearStacks = 4; }
			else { this.effectState.fearStacks = 2; }
		},
		onModifySpA(spa, pokemon) { return Math.floor(spa * 0.5); },
		onDamagingHit(damage, target, source, move) {
			if (move && (move.type === 'Dark' || move.type === 'Shadow')) {
				if (this.effectState.fearStacks < 9) {
					this.effectState.fearStacks++;
					this.add('-message', `${target.name}'s fear intensified! (Stack: ${this.effectState.fearStacks})`);
				}
			}
		},
		onBeforeMove(pokemon, target, move) {
			if (move && (move.type === 'Dark' || move.type === 'Shadow')) {
				// Steadfast: boost Speed instead of being immobilized
				if (pokemon.hasAbility('steadfast')) {
					this.add('-activate', pokemon, 'ability: Steadfast');
					this.boost({ spe: 1 }, pokemon);
					return;
				}
				this.add('cant', pokemon, 'fear');
				return false;
			}
			// Calculate freeze chance based on fear stacks
			const stacks = this.effectState.fearStacks || 0;
			let freezeChance: [number, number];
			switch (stacks) {
				case 0: freezeChance = [1, 24]; break;
				case 1: freezeChance = [1, 16]; break;
				case 2: freezeChance = [1, 12]; break;
				case 3: freezeChance = [1, 8]; break;
				case 4: freezeChance = [1, 6]; break;
				case 5: freezeChance = [1, 4]; break;
				case 6: freezeChance = [1, 3]; break;
				case 7: freezeChance = [1, 2]; break;
				case 8: freezeChance = [2, 3]; break;
				default: freezeChance = [3, 4]; break; // 9 or higher
			}
			if (this.randomChance(freezeChance[0], freezeChance[1])) {
				this.add('cant', pokemon, 'fear');
				this.add('-message', `${pokemon.name} was paralyzed with fear!`);
				return false;
			}
		},
		onEffectiveness(typeMod, target, type, move) {
			if (!target || !move || move.category === 'Status') return;
			if (type !== target.getTypes()[0]) return;
			if (move.type === 'Dark') return typeMod + 1;
		},
		onSourceModifyDamage(damage, source, target, move) { if (move && move.type === 'Shadow') return this.chainModify(2); },
	},
	frz: {
		name: 'frz',
		effectType: 'Status',
		onStart(target, source, sourceEffect) {
			if (sourceEffect && sourceEffect.effectType === 'Ability') { this.add('-status', target, 'frz', '[from] ability: ' + sourceEffect.name, `[of] ${source}`); } 
			else { this.add('-status', target, 'frz'); }
			if (target.species.name === 'Shaymin-Sky' && target.baseSpecies.baseSpecies === 'Shaymin') { target.formeChange('Shaymin', this.effect, true); }
            // Initialize freeze turn counter
            if (!target.volatiles['frzturns']) {  target.volatiles['frzturns'] = { id: 'frzturns', effectOrder: 0, turns: 1 }; } 
			else { target.volatiles['frzturns'].turns = 1; }
		},
		onBeforeMovePriority: 10,
		onBeforeMove(pokemon, target, move) {
			if (move.flags['defrost'] && !(move.id === 'burnup' && !pokemon.hasType('Fire'))) return;
            // Calculate thaw chance: 20% per turn, max 100%
			if (pokemon.battle.field.getPseudoWeather('timebreak')) return false;
			let turns = pokemon.volatiles['frzturns'] ? pokemon.volatiles['frzturns'].turns : 1;
			let thawChance = Math.min(turns * 20, 100);
			if (this.randomChance(thawChance, 100)) {
				pokemon.cureStatus();
				return;
			}
			this.add('cant', pokemon, 'frz');
			// Increment freeze turn counter for next turn
			if (!pokemon.volatiles['frzturns']) { pokemon.volatiles['frzturns'] = { id: 'frzturns', effectOrder: 0, turns: 2 }; }
			else { pokemon.volatiles['frzturns'].turns++; }
			return false;
		},
		onModifyMove(move, pokemon) {
			if (move.flags['defrost']) {
				this.add('-curestatus', pokemon, 'frz', `[from] move: ${move}`);
				pokemon.clearStatus();
                if (pokemon.volatiles['frzturns']) delete pokemon.volatiles['frzturns'];
			}
		},
		onAfterMoveSecondary(target, source, move) {
			if (move.thawsTarget) {
				target.cureStatus();
                if (target.volatiles['frzturns']) delete target.volatiles['frzturns'];
			}
		},
		onDamagingHit(damage, target, source, move) {
			if ((move.type === 'Fire' && move.id !== 'polarflare') || move.thawsTarget) {
				target.cureStatus();
				if (target.volatiles['frzturns']) delete target.volatiles['frzturns'];
			}
			// Cure freeze if hit by a move that attempts to burn
			if (move && move.status === 'brn' && target.status === 'frz') {
				target.cureStatus();
				move.status = '';
			}
		},
	},
	frostbite: {
		name: 'frostbite',
		effectType: 'Status',
		onStart(target, source, sourceEffect) {
			this.add('-status', target, 'frostbite');
			this.effectState.startTime = this.random(1, 4);
			this.effectState.time = this.effectState.startTime;
		},
        onModifySpA(spa, pokemon) { return Math.floor(spa * (2/3)); },
		onModifyPriority(priority, pokemon, move) { return (typeof priority === 'number' ? priority : 0) - 0.1; },
		onResidualOrder: 9,
		onResidualSubOrder: 1,
		onResidual(pokemon) {
			this.add('-message', `${pokemon.name} is suffering from frostbite.`);
			this.effectState.time--;
			if (this.effectState.time <= 0) {
				pokemon.cureStatus();
				pokemon.setStatus('frz');
			}
		},
		onSetStatus(status, target, source, effect) {
			this.debug('Frostbite blocks status: ' + status.id);
			return false;
		},
		// No onEnd message here - cureStatus() (called above, or by curing items/moves) already
		// announces the cure via its own -curestatus; a second one here would duplicate it.
		onDamagingHit(damage, target, source, move) {
			if ((move.type === 'Fire' && move.id !== 'polarflare') || move.thawsTarget) { target.cureStatus(); }
            if (move && move.status === 'brn' && target.status === 'frostbite') {
                target.cureStatus(); 
                move.status = '';
            }
		},
	},
	par: {
		name: 'par',
		effectType: 'Status',
		onStart(target, source, sourceEffect) {
			if (sourceEffect && sourceEffect.effectType === 'Ability') { this.add('-status', target, 'par', '[from] ability: ' + sourceEffect.name, `[of] ${source}`); }
			else { this.add('-status', target, 'par'); }
		},
		onModifySpePriority: -101,
		onModifySpe(spe, pokemon) {
			// Psychic types ignore the Speed drop 
			if (pokemon.hasType('Psychic')) return spe;
			spe = this.finalModify(spe);
			if (!pokemon.hasAbility('quickfeet')) { spe = Math.floor(spe * 50 / 100); }
			return spe;
		},
		onModifySpA(spa, pokemon) {
			if (pokemon.hasType('Psychic')) { return Math.floor(spa * 0.8); }
			return spa;
		},
		onModifySpD(spd, pokemon) {
			if (pokemon.hasType('Psychic')) { return Math.floor(spd * 0.8); }
			return spd;
		},
		onBeforeMovePriority: 1,
		onBeforeMove(pokemon) {
			if (pokemon.hasType('Psychic')) return; // Psychic types ignore move prevention from paralysis
			if (pokemon.hasType('Electric')) return; // Electric types ignore move prevention from paralysis
			if (this.randomChance(1, 6)) { // Steadfast: boost Speed instead of being immobilized
				if (pokemon.hasAbility('steadfast')) {
					this.add('-activate', pokemon, 'ability: Steadfast');
					this.boost({ spe: 1 }, pokemon);
					return;
				}
				this.add('cant', pokemon, 'par');
				return false;
			}
		},
	},
	slp: {
		name: 'slp',
		effectType: 'Status',
		onStart(target, source, sourceEffect) {
			if (sourceEffect && sourceEffect.effectType === 'Ability') { this.add('-status', target, 'slp', '[from] ability: ' + sourceEffect.name, `[of] ${source}`); } 
			else if (sourceEffect && sourceEffect.effectType === 'Move') { this.add('-status', target, 'slp', `[from] move: ${sourceEffect.name}`); } 
			else { this.add('-status', target, 'slp'); }
			let duration = this.random(2, 5); // 1-3 turns, halved for Electric and Flying types
			if (target.hasType('Electric') || target.hasType('Flying')) { duration = Math.ceil(duration / 2); }
			this.effectState.startTime = duration;
			this.effectState.time = this.effectState.startTime;
			if (target.removeVolatile('nightmare')) { this.add('-end', target, 'Nightmare', '[silent]'); }
		},
		onBeforeMovePriority: 10,
		onBeforeMove(pokemon, target, move) {
			if (pokemon.battle.field.getPseudoWeather('timebreak')) {
				this.add('cant', pokemon, 'slp');
				return false;
			}
			if (pokemon.hasAbility('earlybird')) { pokemon.statusState.time--; }
			pokemon.statusState.time--;
			if (pokemon.statusState.time <= 0) {
				pokemon.cureStatus();
				return;
			}
			this.add('cant', pokemon, 'slp');
			if (move.sleepUsable) { return; }
			return false;
		},
		onResidualOrder: 5,
		onResidualSubOrder: 1,
		onResidual(pokemon) { this.healOrDefer(pokemon.baseMaxhp / 8); },
		onDamagingHit(damage, target, source, move) { if (move && move.type === 'Electric' && target.status === 'slp') { target.cureStatus(); } },
	},
	drowsy: {
		name: 'drowsy',
		effectType: 'Status',
		onStart(target, source, sourceEffect) {
			this.add('-status', target, 'drowsy');
			let duration = this.random(1, 4);
			// Halve drowsy duration for Electric and Flying types
			if (target.hasType('Electric') || target.hasType('Flying')) { duration = Math.ceil(duration / 2); }
			this.effectState.startTime = duration;
			this.effectState.time = this.effectState.startTime;
		},
		onModifyPriority(priority, pokemon, move) { return (typeof priority === 'number' ? priority : 0) - 2; },
		onResidualOrder: 9,
		onResidualSubOrder: 2,
		onResidual(pokemon) {
			this.effectState.time--;
			if (this.effectState.time <= 0) {
				pokemon.clearStatus();
				pokemon.setStatus('slp');
				return;
			}
			this.add('-message', `${pokemon.name} is drowsing.`);
		},
		onSetStatus(status, target, source, effect) {
			this.debug('Drowsy blocks status: ' + status.id);
			return false;
		},
		// No onEnd message here - see the identical note on frostbite's onEnd above.
		onFlinch(pokemon) { if (pokemon.status === 'drowsy') { pokemon.cureStatus(); } },
		onDamagingHit(damage, target, source, move) { if (move && move.type === 'Electric' && target.status === 'drowsy') { target.cureStatus(); } },
	},
	psn: {
		name: 'psn',
		effectType: 'Status',
		onStart(target, source, sourceEffect) {
			if (sourceEffect && sourceEffect.effectType === 'Ability') { this.add('-status', target, 'psn', '[from] ability: ' + sourceEffect.name, `[of] ${source}`); } 
			else { this.add('-status', target, 'psn'); }
		},
		onModifySpD(spd, pokemon) { return Math.floor(spd * (2/3)); },
		onResidualOrder: 8,
		onResidualSubOrder: 5,
		onResidual(pokemon) { this.damage(pokemon.baseMaxhp / 8); },
	},
	tox: {
		name: 'tox',
		effectType: 'Status',
		onStart(target, source, sourceEffect) {
			this.effectState.stage = 0;
			if (sourceEffect && sourceEffect.id === 'toxicorb') { this.add('-status', target, 'tox', '[from] item: Toxic Orb'); } 
			else if (sourceEffect && sourceEffect.effectType === 'Ability') { this.add('-status', target, 'tox', '[from] ability: ' + sourceEffect.name, `[of] ${source}`); } 
			else { this.add('-status', target, 'tox'); }
		},
		onSwitchIn() { this.effectState.stage = 0; },
		onResidualOrder: 8,
		onResidualSubOrder: 6,
		onResidual(pokemon) {
			if (this.effectState.stage < 15) { this.effectState.stage++; }
			this.damage(this.clampIntRange(pokemon.baseMaxhp / 16, 1) * this.effectState.stage);
		},
	},
	// #region Volatiles
	allured: {
		name: 'allured',
		duration: 1,
		onStart(target, source, effect) {
			this.add('-start', target, 'allured');
			if (target.statsRaisedThisTurn) { target.addVolatile('confusion', source, effect); }
		},
		onEnd(target) { this.add('-end', target, 'allured', '[silent]'); },
		onAfterMove(target, source, move) { if (target.statsRaisedThisTurn) { target.addVolatile('confusion', source, move); } },
	},
	baddreams: {
		name: 'baddreams',
		noCopy: true,
		onResidualOrder: 28,
		onResidualSubOrder: 2,
		onResidual(pokemon) { if (pokemon.status !== 'slp' && !pokemon.hasAbility('comatose') && !pokemon.hasAbility('dreamer')) { pokemon.removeVolatile('baddreams'); } },
		onEnd(pokemon) { if (pokemon.status !== 'slp' && !pokemon.hasAbility('comatose') && !pokemon.hasAbility('dreamer')) { pokemon.trySetStatus('fear', this.effectState.source, this.effectState.sourceEffect); } },
	},
	charge: {
		name: 'charge',
		onStart(pokemon, source, effect) { 
			if (effect && ['Electromorphosis', 'Wind Power'].includes(effect.name)) { this.add('-start', pokemon, 'Charge', this.activeMove!.name, '[from] ability: ' + effect.name); }
			else { this.add('-start', pokemon, 'Charge'); }
			if (['Bellibolt', 'Tadbulb'].includes(pokemon.species.name)) { pokemon.formeChange(pokemon.species.name + '-Charged', this.effect, false, '0', '[silent]'); }
		},
		onRestart(pokemon, source, effect) {
			if (effect && ['Electromorphosis', 'Wind Power'].includes(effect.name)) { this.add('-start', pokemon, 'Charge', this.activeMove!.name, '[from] ability: ' + effect.name); }
			else { this.add('-start', pokemon, 'Charge'); }
			if (['Bellibolt', 'Tadbulb'].includes(pokemon.species.name)) { pokemon.formeChange(pokemon.species.name + '-Charged', this.effect, false, '0', '[silent]'); }
		},
		onCopy(pokemon) { if (['Bellibolt', 'Tadbulb'].includes(pokemon.species.name)) { pokemon.formeChange(pokemon.species.name + '-Charged', this.effect, false, '0', '[silent]'); } },
		onBasePowerPriority: 9,
		onBasePower(basePower, attacker, defender, move) {
			if (move.type === 'Electric') {
				this.debug('charge boost');
				return this.chainModify(2);
			}
		},
		onMoveAborted(pokemon, target, move) { if (move.type === 'Electric' && move.id !== 'chargebeam' && move.id !== 'charge') { pokemon.removeVolatile('charge'); } },
		onAfterMove(pokemon, target, move) { if (move.type === 'Electric' && move.id !== 'chargebeam' && move.id !== 'charge') { pokemon.removeVolatile('charge'); } },
		onEnd(pokemon) {
			this.add('-end', pokemon, 'Charge', '[silent]');
			if (pokemon.species.forme === 'Charged' && ['Bellibolt', 'Tadbulb'].includes(pokemon.species.baseSpecies)) { pokemon.formeChange(pokemon.species.baseSpecies, this.effect, false, '0', '[silent]'); }
		},
	},
	spooling: {
		name: 'spooling',
		noCopy: true,
		onStart(pokemon) {
			this.add('-start', pokemon, 'Spooling');
			if (pokemon.species.id === 'mantinemegastellar') { pokemon.formeChange('Mantine-Mega-Stellar-Spooling', this.effect, false, '0', '[silent]'); }
		},
		onModifyAtkPriority: 5,
		onModifyAtk(atk, attacker, defender, move) {
			if ((move.type === 'Water' || move.flags['wind']) && attacker.hasAbility('teraformturbine')) {
				this.debug('Spooling boost');
				return this.chainModify(6144, 4096); // 1.5x
			}
		},
		onModifySpAPriority: 5,
		onModifySpA(atk, attacker, defender, move) {
			if ((move.type === 'Water' || move.flags['wind']) && attacker.hasAbility('teraformturbine')) {
				this.debug('Spooling boost');
				return this.chainModify(6144, 4096); // 1.5x
			}
		},
		onEnd(pokemon) {
			this.add('-end', pokemon, 'Spooling', '[silent]');
			if (pokemon.species.id === 'mantinemegastellarspooling') { pokemon.formeChange('Mantine-Mega-Stellar', this.effect, false, '0', '[silent]'); }
		},
	},
	roundhousekickfocus: {
		name: 'roundhousekickfocus',
		duration: 1,
		noCopy: true,
		onStart(target) { this.add('-message', `${target.name} is focusing to counter incoming attacks!`); },
		onSourceModifyDamage(damage, source, target, move) {
			if (move.category !== 'Status') {
				this.add('-activate', target, 'Roundhouse Kick');
				return this.chainModify(0.125);
			}
		},
		// Scripted counter-hit: useMove can't retarget a target:self move, so damage the attacker directly.
		onDamagingHit(damage, target, source, move) {
			if (!target.hp || !source.hp) return;
			if (source.isAlly(target) || (this.getCategory(move) !== 'Physical' && !move.flags?.contact)) return;
			this.add('-message', `${target.name} counters with a kick!`);
			const counterMove = this.dex.getActiveMove('roundhousekick');
			counterMove.basePower = 90;
			counterMove.category = 'Physical';
			const dmg = this.actions.getDamage(target, source, counterMove);
			if (typeof dmg === 'number' && dmg > 0) this.spreadDamage([dmg], [source], target, counterMove);
		},
	},
    jealous: {
        name: 'jealous',
        duration: 1,
        onStart(target, source, effect) {
            this.add('-start', target, 'jealous');
            if (target.statsRaisedThisTurn) { target.trySetStatus('brn', source, effect); }
        },
        onEnd(target) { this.add('-end', target, 'jealous', '[silent]');  },
        onAfterMove(target, source, move) { if (target.statsRaisedThisTurn) { target.trySetStatus('brn', source, move); } },
    },
	confusion: {
		name: 'confusion', // this is a volatile status
		onStart(target, source, sourceEffect) {
			if (sourceEffect?.id === 'lockedmove') { this.add('-start', target, 'confusion', '[fatigue]'); } 
			else if (sourceEffect?.effectType === 'Ability') { this.add('-start', target, 'confusion', '[from] ability: ' + sourceEffect.name, `[of] ${source}`); } 
			else { this.add('-start', target, 'confusion'); }
			const min = sourceEffect?.id === 'axekick' ? 3 : 2;
			this.effectState.time = this.random(min, 6);
		},
		onEnd(target) { this.add('-end', target, 'confusion'); },
		onBeforeMovePriority: 3,
		onBeforeMove(pokemon) {
			if (pokemon.battle.field.getPseudoWeather('timebreak')) return;
			pokemon.volatiles['confusion'].time--;
			if (!pokemon.volatiles['confusion'].time) {
				pokemon.removeVolatile('confusion');
				return;
			}
			this.add('-activate', pokemon, 'confusion');
			if (!this.randomChance(33, 100)) { return; }
			this.activeTarget = pokemon;
			const damage = this.actions.getConfusionDamage(pokemon, 40);
			if (typeof damage !== 'number') throw new Error("Confusion damage not dealt");
			const activeMove = { id: this.toID('confused'), effectType: 'Move', type: '???' };
			this.damage(damage, pokemon, pokemon, activeMove as ActiveMove);
			return false;
		},
	},
	curse: {
        name: 'Curse',
	    onStart(target) { this.add('-start', target, 'curse'); },
	    onResidualOrder: 8,
	    onResidualSubOrder: 3,
        onResidual(pokemon) { this.damage(pokemon.baseMaxhp / 5); },
	    onEnd(target) { this.add('-end', target, 'curse', '[silent]'); },
    },
	flinch: {
		name: 'flinch',
		duration: 1,
		onBeforeMovePriority: 8,
		onBeforeMove(pokemon) {
			this.add('cant', pokemon, 'flinch');
			this.runEvent('Flinch', pokemon);
			return false;
		},
	},
	tripped: {
		name: 'tripped',
		duration: 1,
		onBeforeMovePriority: 8,
		onBeforeMove(this: Battle, pokemon: Pokemon) {
			this.add('cant', pokemon, 'tripped');
			return false;
		},
		onEnd(target) { this.add('-end', target, 'tripped', '[silent]'); },
	},
	magicdust: { // Ghost type contact resist->weakness flip is implemented in pokemon.ts's runEffectiveness
		name: 'Magic Dust',
		effectType: 'SideCondition',
		duration: 3,
		durationCallback(target, source) { return source?.hasItem('stardust') ? 6 : 3; },
		onSideStart(target) {
			this.add('-sidestart', target, 'move: Magic Dust');
			for (const pokemon of target.active) { if (pokemon && !pokemon.fainted && pokemon.hasType('Ghost')) pokemon.addVolatile('revealed', null, this.effect); }
		},
		onSideEnd(target) { this.add('-sideend', target, 'move: Magic Dust'); },
		onSwitchIn(pokemon) { if (pokemon.side === this.effectState.target && pokemon.hasType('Ghost')) pokemon.addVolatile('revealed', null, this.effect); },
		onSideResidual() {
			if (this.field.terrain === 'mistyterrain') {
				this.field.terrainState.duration = (this.field.terrainState.duration || 0) + 2;
				this.add('-message', "The Magic Dust replenished some of the mist!");
				this.add('-terrain', 'Misty Terrain', '[upkeep]', '[duration] ' + this.field.terrainState.duration);
			}
		},
		// Removes type immunities for this side: converts runEffectiveness's "fully immune" sentinel into a resistance
		onEffectiveness(typeMod, target, type, move) { if (typeMod <= -99) return -1; },
	},
	silverdust: {
		name: 'Silver Dust',
		effectType: 'SideCondition',
		duration: 3,
		durationCallback(target, source) { return source?.hasItem('silverpowder') ? 6 : 3; },
		onTrySideCondition(target, source, sideCondition) { if (sideCondition.id === 'magicdust') { return false; } },
		onSideStart(target) { 
			this.add('-sidestart', target, 'move: Silver Dust');
			target.removeSideCondition('magicdust');
		},
		onSideEnd(target) { this.add('-sideend', target, 'move: Silver Dust'); },
		onDamagingHit(damage, target, source, move) {
			if (move.type !== 'Fire' || target.side !== this.effectState.target) return;
			const dampPokemon = this.getAllActive().find(p => p.hasAbility('damp') && !this.suppressingAbility(p));
			if (dampPokemon) {
				this.add('cant', dampPokemon, 'ability: Damp', 'move: Silver Powder Explosion', `[of] ${target}`);
				return;
			}
			this.add('-activate', target, 'move: Silver Powder Explosion');
			this.add('-anim', target, 'Silver Powder Explosion', target);
			const activeMove = {
				id: this.toID('Silver Powder Explosion'), name: 'Silver Powder Explosion', type: 'Bug',
				category: 'Physical', effectType: 'Move', flags: { explosive: 1 }, isExternal: true,
			} as ActiveMove;
			const { multiplier, isFullyImmune } = this.actions.runTypeEffectiveness(target, activeMove);
			const baseDamage = Math.max(1, Math.floor(target.maxhp / 8));
			this.damage(isFullyImmune ? 0 : Math.max(1, Math.floor(baseDamage * multiplier)), target, target, activeMove);
		},
		onAfterMove(source, target, move) {
			if (source.side !== this.effectState.target || move.type !== 'Fire') return;
			const dampPokemon = this.getAllActive().find(p => p.hasAbility('damp') && !this.suppressingAbility(p));
			if (dampPokemon) {
				this.add('cant', dampPokemon, 'ability: Damp', 'move: Silver Powder Explosion', `[of] ${source}`);
				return;
			}
			this.add('-activate', source, 'move: Silver Powder Explosion');
			this.add('-anim', source, 'Silver Powder Explosion', source);
			const activeMove = {
				id: this.toID('Silver Powder Explosion'), name: 'Silver Powder Explosion', type: 'Bug',
				category: 'Physical', effectType: 'Move', flags: { explosive: 1 }, isExternal: true,
			} as ActiveMove;
			const { multiplier, isFullyImmune } = this.actions.runTypeEffectiveness(source, activeMove);
			const baseDamage = Math.max(1, Math.floor(source.maxhp / 8));
			this.damage(isFullyImmune ? 0 : Math.max(1, Math.floor(baseDamage * multiplier)), source, source, activeMove);
		},
		onSideResidual() { // Reduce Misty Terrain by 2 turns every turn - onSideResidual (not onResidual) so this only fires once per side, not once per active Pokemon
			if (this.field.terrain === 'mistyterrain') {
				this.field.terrainState.duration = Math.max(0, (this.field.terrainState.duration || 0) - 2);
				this.add('-message', "The Silver Dust neutralized some of the mist!");
				if (this.field.terrainState.duration <= 0) { this.field.clearTerrain(); }
				else { this.add('-terrain', 'Misty Terrain', '[upkeep]', '[duration] ' + this.field.terrainState.duration); }
			}
			// Deal 1/8 damage to Dragon, Fairy, and Ghost types
			for (const pokemon of this.effectState.target.active) { if (pokemon && !pokemon.fainted && (pokemon.hasType('Dragon') || pokemon.hasType('Fairy') || pokemon.hasType('Ghost'))) { this.damage(pokemon.maxhp / 8, pokemon); } }
		},
	},
	grasstype: { name: 'Grass type' },
	revealed: {
		name: 'Revealed',
		noCopy: true,
		onStart(pokemon, source, effect) {
			this.effectState.sources = effect ? [effect.id] : [];
			if (effect?.effectType === 'Item') this.add('-start', pokemon, 'Revealed', `[from] item: ${effect.name}`);
			else this.add('-start', pokemon, 'Revealed');
		},
		onRestart(pokemon, source, effect) {
			if (effect && !this.effectState.sources.includes(effect.id)) this.effectState.sources.push(effect.id);
		},
		onUpdate(pokemon) {
			const stillActive = (id: string) => (id === 'magicdust' ? !!pokemon.side.getSideCondition('magicdust') :
				id === 'mistyterrain' ? this.field.terrain === 'mistyterrain' : id === 'spelltag' ? pokemon.hasItem('spelltag') : false);
			this.effectState.sources = this.effectState.sources.filter(stillActive);
			if (!this.effectState.sources.length) pokemon.removeVolatile('revealed');
		},
		onEnd(pokemon) { this.add('-end', pokemon, 'Revealed'); },
	},
	fairylockfree: {
		name: 'fairylockfree',
		noCopy: true,
		onStart(pokemon) { this.add('-start', pokemon, 'fairylockfree', '[silent]'); },
		onEnd(pokemon) { this.add('-end', pokemon, 'fairylockfree', '[silent]'); },
	},
	migraine: {
		name: 'Migraine',
		duration: 7,
		onStart(target) { this.add('-start', target, 'migraine'); },
		onBeforeMovePriority: 2,
		onBeforeMove(pokemon) {
			if (this.randomChance(3, 10)) {
				this.add('cant', pokemon, 'migraine');
				this.damage(pokemon.baseMaxhp / 8);
				return false;
			}
		},
		onEnd(target) { this.add('-end', target, 'migraine'); },
	},
	trapped: {
		name: 'trapped',
		noCopy: true,
		onTrapPokemon(pokemon) { pokemon.tryTrap(); },
		onStart(target) { this.add('-activate', target, 'trapped'); },
	},
	trapper: {
		name: 'trapper',
		noCopy: true,
	},
	partiallytrapped: {
		name: 'partiallytrapped',
		duration: 5,
		onStart(pokemon, source) {
			this.add('-activate', pokemon, 'move: ' + this.effectState.sourceEffect, `[of] ${source}`);
			if (source.hasItem('bindingband')) this.effectState.boundDivisor = 5;
			else if (source.hasItem('gripclaw')) this.effectState.boundDivisor = 6;
			else if (source.hasItem('silkscarf')) this.effectState.boundDivisor = 7;
			else this.effectState.boundDivisor = 8;
			// Flying-types become grounded when bound
			if (pokemon.hasType('Flying') && !pokemon.volatiles['groundedbyaffliction']) {
				pokemon.addVolatile('groundedbyaffliction');
				this.add('-message', `${pokemon.name} became grounded due to being bound!`);
			}
		},
		onEnd(pokemon) {
			this.add('-end', pokemon, this.effectState.sourceEffect, '[partiallytrapped]');
			// Remove grounded effect if present
			if (pokemon.volatiles['groundedbyaffliction']) {
				pokemon.removeVolatile('groundedbyaffliction');
				this.add('-message', `${pokemon.name} freed its movement.`);
			}
		},
		onTrapPokemon(pokemon) { if (this.effectState.source?.isActive) pokemon.tryTrap(); },
		onResidualOrder: 13,
		onResidualSubOrder: 1,
		onResidual(pokemon) {
			const source = this.effectState.source;
			// G-Max Centiferno and G-Max Sandblast continue even after the user leaves the field
			if (source && (!source.isActive || source.hp <= 0 || !source.activeTurns)) {
				delete pokemon.volatiles['partiallytrapped'];
				this.add('-end', pokemon, this.effectState.sourceEffect, '[partiallytrapped]', '[silent]');
				return;
			}
			this.damage(pokemon.baseMaxhp / this.effectState.boundDivisor);
		},
	},
	groundedbyaffliction: {
		name: 'Grounded (Affliction)',
		onStart(pokemon) { this.applyGroundedHazards(pokemon); },
		// Override Ground-type immunity
		onImmunity(type) { if (type === 'Ground') return false; },
	},
	rainboweffect: {
		name: 'rainboweffect',
		duration: 4,
		onStart(target) { this.add('-start', target, 'rainboweffect'); },
		onModifyMove(move, pokemon) {
			if (move.secondaries && move.id !== 'secretpower') {
				this.debug('doubling secondary chance (rainboweffect)');
				for (const secondary of move.secondaries) {
					if (pokemon.hasAbility('serenegrace') && secondary.volatileStatus === 'flinch') continue;
					if (secondary.chance) secondary.chance *= 2;
				}
				if (move.self?.chance) move.self.chance *= 2;
			}
		},
		onEnd(target) { this.add('-end', target, 'rainboweffect'); },
	},
	trackgroundedstate: {
		name: 'trackgroundedstate',
		noCopy: true,
		// Silent volatile used to track grounding state changes. No onEnd to avoid message spam
		onStart(pokemon) { this.effectState.wasGrounded = pokemon.isGrounded() === true; },
		onUpdate(pokemon) {
			const isGrounded = pokemon.isGrounded() === true;
			if (isGrounded && !this.effectState.wasGrounded) this.applyGroundedHazards(pokemon);
			this.effectState.wasGrounded = isGrounded;
		},
	},
	// Volatile condition: LuckEffect (boosts secondary effect chance by 20%)
	luckeffect: {
		name: 'luckeffect',
		duration: 4,
		onStart(target) { this.add('-start', target, 'luckeffect'); },
		onModifyMove(move, pokemon) {
			if (move.secondaries && move.id !== 'secretpower') {
				this.debug('boosting secondary chance by 20% (luckeffect)');
				for (const secondary of move.secondaries) {
					if (pokemon.hasAbility('serenegrace') && secondary.volatileStatus === 'flinch') continue;
					if (secondary.chance) secondary.chance = Math.min(secondary.chance * 1.2, 100);
				}
				if (move.self?.chance) move.self.chance = Math.min(move.self.chance * 1.2, 100);
			}
		},
		onEnd(target) { this.add('-end', target, 'luckeffect'); },
	},
	//#region Move Locking 
	lockedmove: { // Outrage, Thrash, Petal Dance...
		name: 'lockedmove',
		duration: 2,
		onResidual(target) {
			if (target.status === 'slp' || target.hasAbility('comatose') || target.hasAbility('dreamer')) { delete target.volatiles['lockedmove']; } // don't lock, and bypass confusion for calming
			this.effectState.trueDuration--;
		},
		onStart(target, source, effect) {
			this.effectState.trueDuration = this.random(2, 4);
			this.effectState.move = effect.id;
		},
		onRestart() { if (this.effectState.trueDuration >= 2) { this.effectState.duration = 2; } },
		onAfterMove(pokemon) { if (this.effectState.duration === 1) { pokemon.removeVolatile('lockedmove'); } },
		onEnd(target) {
			if (this.effectState.trueDuration > 1) return;
			target.addVolatile('confusion');
		},
		onLockMove(pokemon) {
			return this.effectState.move;
		},
	},
	twoturnmove: { // Skull Bash, SolarBeam, Sky Drop...
		name: 'twoturnmove',
		duration: 2,
		// Most two-turn moves lock in for exactly 2 turns (charge, then attack). A move can hold
		// the lock open longer (e.g. Hold Down) via its own `chargeTurns` field.
		durationCallback(attacker, defender, effect) { return (effect as any)?.chargeTurns || 2; },
		onStart(attacker, defender, effect) { // ("attacker" is the Pokemon using the two turn move and the Pokemon this condition is being applied to)
			this.effectState.move = effect.id;
			attacker.addVolatile(effect.id);
			// lastMoveTargetLoc is the location of the originally targeted slot before any redirection
			// note that this is not updated for moves called by other moves
			// i.e. if Dig is called by Metronome, lastMoveTargetLoc will still be the user's location
			let moveTargetLoc: number = attacker.lastMoveTargetLoc!;
			if (effect.sourceEffect && this.dex.moves.get(effect.id).target !== 'self') {
				// this move was called by another move such as Metronome
				// and needs a random target to be determined this turn
				// it will already have one by now if there is any valid target
				// but if there isn't one we need to choose a random slot now
				if (defender.fainted) { defender = this.sample(attacker.foes(true)); }
				moveTargetLoc = attacker.getLocOf(defender);
			}
			attacker.volatiles[effect.id].targetLoc = moveTargetLoc;
			this.attrLastMove('[still]');
			// Run side-effects normally associated with hitting (e.g., Protean, Libero)
			this.runEvent('PrepareHit', attacker, defender, effect);
        },
		onEnd(target) { target.removeVolatile(this.effectState.move); },
		onLockMove() { return this.effectState.move; },
		onMoveAborted(pokemon) { pokemon.removeVolatile('twoturnmove'); },
	},
	choicelock: {
		name: 'choicelock',
		noCopy: true,
		onStart(pokemon) {
			if (!this.activeMove) throw new Error("Battle.activeMove is null");
			if (!this.activeMove.id || this.activeMove.hasBounced || this.activeMove.sourceEffect === 'snatch') return false;
			this.effectState.move = this.activeMove.id;
		},
		onBeforeMove(pokemon, target, move) {
			if (!pokemon.getItem().isChoice) {
				pokemon.removeVolatile('choicelock');
				return;
			}
			if ( !pokemon.ignoringItem() && move.id !== this.effectState.move && move.id !== 'struggle' ) 
			{ // Fails unless the Choice item is being ignored, and no PP is lost
				this.addMove('move', pokemon, move.name);
				this.attrLastMove('[still]');
				this.debug("Disabled by Choice item lock");
				this.add('-fail', pokemon);
				return false;
			}
		},
		onDisableMove(pokemon) {
			if (!pokemon.getItem().isChoice || !pokemon.hasMove(this.effectState.move)) {
				pokemon.removeVolatile('choicelock');
				return;
			}
			if (pokemon.ignoringItem()) { return; }
			for (const moveSlot of pokemon.moveSlots) { if (moveSlot.id !== this.effectState.move) { pokemon.disableMove(moveSlot.id, false, this.effectState.sourceEffect); } }
		},
	},
	mustrecharge: {
		name: 'mustrecharge',
		duration: 2,
		onBeforeMovePriority: 11,
		onBeforeMove(pokemon) {
			this.add('cant', pokemon, 'recharge');
			pokemon.removeVolatile('mustrecharge');
			pokemon.removeVolatile('truant');
			return null;
		},
		onStart(pokemon) { this.add('-mustrecharge', pokemon); },
		onLockMove: 'recharge',
	},
	futuremove: { // this is a slot condition
		name: 'futuremove',
		onStart(target) {
			this.effectState.targetSlot = target.getSlot();
			this.effectState.endingTurn = (this.turn - 1) + 2;
			if (this.effectState.endingTurn >= 254) { this.hint(`In Gen 8+, Future attacks will never resolve when used on the 255th turn or later.`); }
		},
		onResidualOrder: 3,
		onResidual(target: Pokemon) {
			if (this.getOverflowedTurnCount() < this.effectState.endingTurn) return;
			target.side.removeSlotCondition(this.getAtSlot(this.effectState.targetSlot), 'futuremove');
		},
		onEnd(target) {
			const data = this.effectState; // time's up; time to hit! :D
			const move = this.dex.moves.get(data.move);
			if (target.fainted || target === data.source) {
				this.hint(`${move.name} did not hit because the target is ${(target.fainted ? 'fainted' : 'the user')}.`);
				return;
			}
			this.add('-end', target, 'move: ' + move.name);
			target.removeVolatile('Protect');
			target.removeVolatile('Endure');
			if (data.source.hasAbility('infiltrator')) { data.moveData.infiltrates = true; }
			if (data.source.hasAbility('normalize')) { data.moveData.type = 'Normal'; }
			const hitMove = new this.dex.Move(data.moveData) as ActiveMove;
			this.actions.trySpreadMoveHit([target], data.source, hitMove, true);
			if (data.source.isActive && data.source.hasItem('lifeorb')) { this.singleEvent('AfterMoveSecondarySelf', data.source.getItem(), data.source.itemState, data.source, target, data.source.getItem()); }
			this.activeMove = null;
			this.checkWin();
		},
	},
	healreplacement: {
		// this is a slot condition
		name: 'healreplacement',
		onStart(target, source, sourceEffect) {
			this.effectState.sourceEffect = sourceEffect;
			this.add('-activate', source, 'healreplacement');
		},
		onSwitchIn(target) {
			if (!target.fainted) {
				target.heal(target.maxhp);
				this.add('-heal', target, target.getHealth, '[from] move: ' + this.effectState.sourceEffect, '[zeffect]');
				target.side.removeSlotCondition(target, 'healreplacement');
			}
		},
	},
	stall: {
		// Protect, Detect, Endure counter
		name: 'stall',
		duration: 2,
		counterMax: 729,
		onStart() { this.effectState.counter = 3; },
		onStallMove(pokemon) {
			// this.effectState.counter should never be undefined here.
			// However, just in case, use 1 if it is undefined.
			const counter = this.effectState.counter || 1;
			this.debug(`Success chance: ${Math.round(100 / counter)}%`);
			const success = this.randomChance(1, counter);
			if (!success) delete pokemon.volatiles['stall'];
			return success;
		},
		onRestart() {
			if (this.effectState.counter < (this.effect as Condition).counterMax!) { this.effectState.counter *= 3; }
			this.effectState.duration = 2;
		},
	},
	gem: {
		name: 'gem',
		duration: 1,
		affectsFainted: true,
		onBasePowerPriority: 14,
		onBasePower(basePower, user, target, move) {
			this.debug('Gem Boost');
			return this.chainModify([5325, 4096]);
		},
	},
	windswept: {
		name: 'windswept',
		onStart(pokemon) { this.add('-start', pokemon, 'Windswept'); },
		onWeatherChange(pokemon) { if (!this.field.isWeather(['turbulentwinds', 'deltastream'])) { pokemon.removeVolatile('windswept'); } },
		onEnd(pokemon) { this.add('-end', pokemon, 'Windswept'); },
	},
	// Purely cosmetic tracker for Shadow Shield's silhouette - client fades it in/out via -start/-end (see PokemonSprite#animShadowShield).
	shadowshielded: {
		name: 'shadowshielded',
		onStart(pokemon) { this.add('-start', pokemon, 'shadowshielded', '[silent]'); },
		onEnd(pokemon) { this.add('-end', pokemon, 'shadowshielded', '[silent]'); },
	},
	magnetriseairborne: {
		name: 'Magnet Rise (Airborne)',
		noCopy: true,
		onStart(pokemon) { this.add('-start', pokemon, 'Magnet Rise'); },
		onEnd(pokemon) { this.add('-end', pokemon, 'Magnet Rise'); },
	},
	umbrellaairborne: {
		name: 'Umbrella (Airborne)',
		noCopy: true,
		duration: 2,
		onStart(pokemon) { this.add('-start', pokemon, 'Airborne', '[from] item: Utility Umbrella'); },
		onEnd(pokemon) { this.add('-end', pokemon, 'Airborne'); },
	},
	superconductorairborne: {
		name: 'Superconductor (Airborne)',
		noCopy: true,
		onStart(pokemon) { this.add('-start', pokemon, 'Superconductor', '[silent]'); },
		onEnd(pokemon) { this.add('-end', pokemon, 'Superconductor', '[silent]'); },
	},
	// #region PP Exhaustion
	defeathered: {
		name: 'Defeathered',
		noCopy: true,
		onStart(target) { this.add('-start', target, 'Defeathered'); },
		onAfterMove(target, source, move) { this.add('-message', `${target.name} was plucked thin! It can't even fly anymore.`); },
		onTypePriority: -1,
		onType(types, pokemon) {
			this.effectState.typeWas = types;
			return types.filter(type => type !== 'Flying');
		},
	},
	// #region Weather 
	eclipse: {
		name: 'Eclipse',
		effectType: 'Weather',
		duration: 0,
		onTryMovePriority: 1,
		onTryMove(attacker, defender, move) {
			if (attacker.hasItem('moonstone') && attacker.itemState?.charge === 0) return; // an active Moon Stone lets its holder use Light and Shadow moves
			if (move.flags && move.flags.light) {
				this.debug('eclipse light suppress');
				this.add('-fail', attacker, move, '[from] Eclipse');
				this.attrLastMove('[still]');
				return null;
			}
			if (move.flags && move.flags.shadow && !attacker.hasAbility('eclipse')) {
				this.debug('eclipse shadow suppress');
				this.add('-fail', attacker, move, '[from] Eclipse');
				this.attrLastMove('[still]');
				return null;
			}
		},
		onFieldStart(field, source, effect) {
			this.add('-weather', 'Eclipse', '[from] ability: ' + effect.name, `[of] ${source}`, '[duration] ' + this.field.weatherState.duration);
			const suppressed = ['illuminate', 'shadowtag', 'shadowshield', 'shadowwalker'];
			for (const target of this.getAllActive()) {
				if (target.hasItem('abilityshield') || target.hasAbility('eclipse')) continue;
				const activeSlots = (target as any).getActiveAbilitySlots?.() || [];
				for (const slot of activeSlots) {
					if (!slot.state) continue;
					if (!suppressed.includes(slot.id)) continue;
					if (slot.effect.flags['cantsuppress']) continue;
					this.singleEvent('End', slot.effect, slot.state, target, source, 'eclipse');
				}
			}
		},
		onSwitchIn(pokemon) {
			if (!this.field.isWeather('eclipse')) return;
			const suppressed = ['shadowtag', 'shadowshield', 'shadowwalker', 'illuminate'];
			if (pokemon.hasItem('abilityshield') || pokemon.hasAbility('eclipse')) return;
			const activeSlots = (pokemon as any).getActiveAbilitySlots?.() || [];
			for (const slot of activeSlots) {
				if (!slot.state) continue;
				if (!suppressed.includes(slot.id)) continue;
				if (slot.effect.flags['cantsuppress']) continue;
				this.singleEvent('End', slot.effect, slot.state, pokemon, null, 'eclipse');
			}
		},
		onWeatherModifyDamage(damage, attacker, defender, move) {
			if (move.type === 'Dark' || move.type === 'Fairy') {
				this.debug('eclipse dark/fairy boost');
				return this.chainModify(1.3);
			}
		},
		onFieldResidualOrder: 1,
		onFieldResidualSubOrder: 1,
		onFieldResidual() {
			this.add('-weather', 'Eclipse', '[upkeep]', '[duration] ' + this.field.weatherState.duration);
			if (this.field.isWeather('eclipse')) this.eachEvent('Weather');
		},
		onTrapPokemonPriority: -10,
		onTrapPokemon(pokemon) {
			if (!this.field.isWeather('eclipse')) return;
			if (pokemon.isTrappedByOtherThan('shadowtag' as ID)) return;
			if (pokemon.foes().some(foe => !foe.hasAbility('eclipse') && foe.hasAbility(['illuminate', 'shadowtag', 'shadowshield', 'shadowwalker']))) {
				pokemon.trapped = false;
				pokemon.clearShadowTagMoveLock();
			}
		},
		onMaybeTrapPokemonPriority: -10,
		onMaybeTrapPokemon(pokemon) {
			if (!this.field.isWeather('eclipse')) return;
			if (pokemon.isTrappedByOtherThan('shadowtag' as ID)) return;
			if (pokemon.foes().some(foe => !foe.hasAbility('eclipse') && foe.hasAbility(['illuminate', 'shadowtag', 'shadowshield', 'shadowwalker']))) { pokemon.maybeTrapped = false; }
		},
		onFieldEnd() {
			this.add('-weather', 'none', '[silent]');
			const suppressed = ['shadowtag', 'shadowshield', 'shadowwalker', 'illuminate'];
			const sortedActive = this.getAllActive();
			this.speedSort(sortedActive);
			for (const pokemon of sortedActive) {
				if (pokemon.hasItem('abilityshield') || pokemon.hasAbility('eclipse')) continue;
				const activeSlots = (pokemon as any).getActiveAbilitySlots?.() || [];
				for (const slot of activeSlots) {
					if (!slot.state) continue;
					if (!suppressed.includes(slot.id)) continue;
					if (slot.effect.flags['cantsuppress']) continue;
					this.singleEvent('Start', slot.effect, slot.state, pokemon);
				}
			}
		},
	},
	hail: {
		name: 'Hail',
		effectType: 'Weather',
		duration: 7,
		durationCallback(source, effect) {
			if (source?.hasItem('icyrock')) { return 11; }
			return 7;
		},
		onModifyDefPriority: 10,
		onModifyDef(def, pokemon) { if (pokemon.hasType('Ice') && this.field.isWeather('hail') && !pokemon.hasItem('utilityumbrella')) { return this.modify(def, 1.5); } },
		onWeatherModifyDamage(damage, attacker, defender, move) { if (move.flags && move.flags.wind && !defender.hasItem('utilityumbrella')) { return this.chainModify(1.2); } },
		onFieldStart(field, source, effect) {
			if (effect?.effectType === 'Ability') { this.add('-weather', 'Hail', '[from] ability: ' + effect.name, `[of] ${source}`, '[duration] ' + this.field.weatherState.duration); }
			else { this.add('-weather', 'Hail', '[duration] ' + this.field.weatherState.duration); }
		},
		onFieldResidualOrder: 1,
		onFieldResidualSubOrder: 2,
		onFieldResidual() {
			this.add('-weather', 'Hail', '[upkeep]', '[duration] ' + this.field.weatherState.duration);
			if (this.field.isWeather('hail')) this.eachEvent('Weather');
		},
		onWeather(target) {
			if (target.hasItem('utilityumbrella')) return;
			if (target.hasType('Dragon') || target.hasType('Grass')) { this.damage(target.baseMaxhp / 8); } 
			else { this.damage(target.baseMaxhp / 16); }
		},
		onFieldEnd() { this.add('-weather', 'none'); },
	},
	snowscape: {
		name: 'Snowscape',
		effectType: 'Weather',
		duration: 7,
		durationCallback(source, effect, sourceEffect) {
			if (sourceEffect?.id === 'chillyreception') { return source?.hasItem('icyrock') ? 9 : 5; }
			if (source?.hasItem('icyrock')) { return 11; }
			return 7;
		},
		onModifyDefPriority: 10,
		onModifyDef(def, pokemon) {
			if (pokemon.hasItem('utilityumbrella')) return;
			if (this.field.isWeather('snowscape')) {
				if (pokemon.hasType('Ice')) { def = this.modify(def, 1.5); }
				if (pokemon.hasType('Steel')) { if (!(pokemon.hasType('Ice'))) { def = this.modify(def, 0.5); } }
				return def;
			}
		},
		onFieldStart(field, source, effect) {
			if (effect?.effectType === 'Ability') { this.add('-weather', 'Snowscape', '[from] ability: ' + effect.name, `[of] ${source}`, '[duration] ' + this.field.weatherState.duration); }
			else { this.add('-weather', 'Snowscape', '[duration] ' + this.field.weatherState.duration); }
		},
		onFieldResidualOrder: 1,
		onFieldResidualSubOrder: 3,
		onFieldResidual() {
			this.add('-weather', 'Snowscape', '[upkeep]', '[duration] ' + this.field.weatherState.duration);
			if (this.field.isWeather('snowscape')) this.eachEvent('Weather');
		},
		onWeather(target) { if (target.hasType('Ice') && !target.hasItem('utilityumbrella')) { this.heal(target.baseMaxhp / 16); } },
		onFieldEnd() { this.add('-weather', 'none'); },
	},
	raindance: {
		name: 'RainDance',
		effectType: 'Weather',
		duration: 5,
		durationCallback(source, effect) {
			if (source?.hasItem('damprock')) { return 8; }
			return 5;
		},
		onWeatherModifyDamage(damage, attacker, defender, move) {
			if (defender.hasItem('utilityumbrella')) return;
			if (move.type === 'Water') {
				this.debug('rain water boost');
				return this.chainModify(1.5);
			}
			if (move.type === 'Fire') {
				this.debug('rain fire suppress');
				return this.chainModify(0.5);
			}
		},
		onFieldStart(field, source, effect) {
			if (effect?.effectType === 'Ability') { this.add('-weather', 'RainDance', '[from] ability: ' + effect.name, `[of] ${source}`, '[duration] ' + this.field.weatherState.duration); }
			else { this.add('-weather', 'RainDance', '[duration] ' + this.field.weatherState.duration); }
		},
		onFieldResidualOrder: 1,
		onFieldResidualSubOrder: 4,
		onFieldResidual() {
			this.add('-weather', 'RainDance', '[upkeep]', '[duration] ' + this.field.weatherState.duration);
			if (this.field.isWeather('raindance')) this.eachEvent('Weather');
		},
		onWeather(target) {
			if (target.hasItem('utilityumbrella')) return;
			if (target.hasType('Water')) { this.heal(target.baseMaxhp / 16); } 
			else if (target.hasType('Fire') || target.hasType('Poison')) { this.damage(target.baseMaxhp / 16); }
		},
		onFieldEnd() { this.add('-weather', 'none'); },
	},
	primordialsea: {
		name: 'PrimordialSea',
		effectType: 'Weather',
		duration: 0,
		onTryMovePriority: 1,
		onTryMove(attacker, defender, move) {
			if (move.type === 'Fire' && move.category !== 'Status') {
				this.debug('Primordial Sea fire suppress');
				this.add('-fail', attacker, move, '[from] Primordial Sea');
				this.attrLastMove('[still]');
				return null;
			}
		},
		onWeatherModifyDamage(damage, attacker, defender, move) {
			if (defender.hasItem('utilityumbrella')) return;
			if (move.type === 'Water') {
				this.debug('Rain water boost');
				return this.chainModify(1.5);
			}
		},
		onFieldStart(field, source, effect) { this.add('-weather', 'PrimordialSea', '[from] ability: ' + effect.name, `[of] ${source}`, '[duration] ' + this.field.weatherState.duration); },
		onFieldResidualOrder: 1,
		onFieldResidualSubOrder: 5,
		onFieldResidual() {
			this.add('-weather', 'PrimordialSea', '[upkeep]', '[duration] ' + this.field.weatherState.duration);
			this.eachEvent('Weather');
			for (const pokemon of this.getAllActive()) {
				if (pokemon.hasItem('utilityumbrella')) continue;
				if (pokemon.hasType('Water')) { this.heal(pokemon.baseMaxhp / 8, pokemon); } 
				else if (pokemon.hasType('Fire') || pokemon.hasType('Poison')) { this.damage(pokemon.baseMaxhp / 8, pokemon); }
			}
		},
		onFieldEnd() { this.add('-weather', 'none'); },
	},
	sandstorm: {
		name: 'Sandstorm',
		effectType: 'Weather',
		duration: 7,
		durationCallback(source, effect, sourceEffect) {
			if (sourceEffect?.id === 'throwshade') { return source?.hasItem('smoothrock') ? 9 : 5; }
			if (source?.hasItem('smoothrock')) { return 11; }
			return 7;
		},
		onTryMovePriority: 2,
		onTryMove(attacker, defender, move) {
			if (move.flags && move.flags.powder) {
				this.add('-fail', attacker, move, '[from] Sandstorm');
				this.add('-message', "The winds spread the powder wide, nullifying their effects");
				return false;
			}
		},
		// This should be applied directly to the stat before any of the other modifiers are chained so we give it increased priority.
		onModifySpDPriority: 10,
		onModifySpD(spd, pokemon) { if (pokemon.hasType('Rock') && this.field.isWeather('sandstorm')) { return this.modify(spd, 1.5); } },
		onWeatherModifyDamage(damage, attacker, defender, move) { if (move.flags && move.flags.wind) { return this.chainModify(1.1); } },
		onFieldStart(field, source, effect) {
			if (effect?.effectType === 'Ability') { this.add('-weather', 'Sandstorm', '[from] ability: ' + effect.name, `[of] ${source}`, '[duration] ' + this.field.weatherState.duration); }
			else { this.add('-weather', 'Sandstorm', '[duration] ' + this.field.weatherState.duration); }
		},
		onFieldResidualOrder: 1,
		onFieldResidualSubOrder: 6,
		onFieldResidual() {
			this.add('-weather', 'Sandstorm', '[upkeep]', '[duration] ' + this.field.weatherState.duration);
			if (this.field.isWeather('sandstorm')) this.eachEvent('Weather');
			for (const pokemon of this.getAllActive()) { pokemon.addVolatile('windburst'); }
		},
		onWeather(target) {
			if (target.hasType('Fire')) { this.damage(target.baseMaxhp / 8); } 
			else { this.damage(target.baseMaxhp / 16); }
		},
		onFieldEnd() { this.add('-weather', 'none'); },
	},
	sunnyday: {
		name: 'SunnyDay',
		effectType: 'Weather',
		duration: 5,
		durationCallback(source, effect, sourceEffect) {
			if (sourceEffect?.id === 'hottake') { return source?.hasItem('heatrock') ? 4 : 2; }
			if (source?.hasItem('heatrock')) { return 8; }
			return 5;
		},
		onEffectivenessPriority: 1,
		onEffectiveness(typeMod, target, type, move) {
			if (target?.hasItem('utilityumbrella')) return;
			if (move?.flags?.slicing && (type === 'Steel' || type === 'Ice')) {
				this.debug('Sunny Day slicing weakness to ' + type);
				return typeMod + 0.585;
			}
		},
		onWeatherModifyDamage(damage, attacker, defender, move) {
			if (move.id === 'hydrosteam' && !attacker.hasItem('utilityumbrella')) {
				this.debug('Sunny Day Hydro Steam boost');
				return this.chainModify(1.5);
			}
			if (defender.hasItem('utilityumbrella')) return;
			if (move.type === 'Fire') {
				this.debug('Sunny Day fire boost');
				return this.chainModify(1.5);
			}
			if (move.type === 'Water') {
				this.debug('Sunny Day water suppress');
				return this.chainModify(0.5);
			}
			if (move.flags && (move.flags.solar || move.flags.lunar)) { return this.chainModify(1.2); }
		},
		onFieldStart(battle, source, effect) {
			if (effect?.effectType === 'Ability') { this.add('-weather', 'SunnyDay', '[from] ability: ' + effect.name, `[of] ${source}`, '[duration] ' + this.field.weatherState.duration); }
			else { this.add('-weather', 'SunnyDay', '[duration] ' + this.field.weatherState.duration); }
		},
		onImmunity(type, pokemon) {
			if (pokemon.hasItem('utilityumbrella')) return;
			if (type === 'frz') return false;
		},
		onFieldResidualOrder: 1,
		onFieldResidualSubOrder: 7,
		onFieldResidual() {
			this.add('-weather', 'SunnyDay', '[upkeep]', '[duration] ' + this.field.weatherState.duration);
			if (this.field.isWeather('sunnyday')) this.eachEvent('Weather');
		},
		onWeather(target) {
			if (target.hasItem('utilityumbrella')) return;
			if (target.hasType('Ice') && !target.hasType('Fire')) { this.damage(target.baseMaxhp / 16); }
			if (target.hasType('Grass')) { this.heal(target.baseMaxhp / 16); }
		},
		onFieldEnd() { this.add('-weather', 'none'); },
	},
	desolateland: {
		name: 'DesolateLand',
		effectType: 'Weather',
		duration: 0,
		onTryMovePriority: 1,
		onTryMove(attacker, defender, move) {
			if (move.type === 'Water' && move.category !== 'Status') {
				this.debug('Desolate Land water suppress');
				this.add('-fail', attacker, move, '[from] Desolate Land');
				this.attrLastMove('[still]');
				return null;
			}
		},
		onEffectivenessPriority: 1,
		onEffectiveness(typeMod, target, type, move) {
			if (target?.hasItem('utilityumbrella')) return;
			if (move?.flags?.slicing && (type === 'Steel' || type === 'Ice')) {
				this.debug('Desolate Land slicing weakness to ' + type);
				return typeMod + 0.585;
			}
		},
		onWeatherModifyDamage(damage, attacker, defender, move) {
			if (defender.hasItem('utilityumbrella')) return;
			if (move.type === 'Fire') {
				this.debug('Desolate Land fire boost');
				return this.chainModify(1.5);
			}
			if (move.flags && (move.flags.solar || move.flags.lunar)) { return this.chainModify(1.5); }
		},
		onFieldStart(field, source, effect) { this.add('-weather', 'DesolateLand', '[from] ability: ' + effect.name, `[of] ${source}`, '[duration] ' + this.field.weatherState.duration); },
		onImmunity(type, pokemon) {
			if (pokemon.hasItem('utilityumbrella')) return;
			if (type === 'frz') return false;
		},
		onFieldResidualOrder: 1,
		onFieldResidualSubOrder: 8,
		onFieldResidual() {
			this.add('-weather', 'DesolateLand', '[upkeep]', '[duration] ' + this.field.weatherState.duration);
			this.eachEvent('Weather');
		},
		onWeather(target) {
			if (target.hasItem('utilityumbrella')) return;
			if (target.hasType('Ice') && !target.hasType('Fire')) { this.damage(target.baseMaxhp / 8); }
			if (target.hasType('Steel') && !target.hasType('Fire')) { this.damage(target.baseMaxhp / 16); }
			if (target.hasType('Grass')) { this.heal(target.baseMaxhp / 8);}
		},
		onFieldEnd() { this.add('-weather', 'none');},
	},
	turbulentwinds: { //Bug type airborneness implemented in sim/pokemon.js:Pokemon#isGrounded
		name: 'Turbulent Winds',
		effectType: 'Weather',
		duration: 7,
		durationCallback(target, source, effect) {
			if (effect?.id === 'aeroblast') { return 3; }
			if (source?.hasItem('aeolicrock')) { return 11; }
			return 7;
		},
		// Prevent Tailwind/Stealth Rock while active
		onTrySideCondition(target, source, sideCondition) {
			if (sideCondition.id === 'stealthrock' && this.field.isWeather('turbulentwinds')) {
				if (!this.field.weatherState.stealthRockSuppressed) {
					this.add('-message', 'Stealth Rock is suppressed by Turbulent Winds!');
					this.field.weatherState.stealthRockSuppressed = true;
				}
				return false;
			}
			if (sideCondition.id === 'tailwind' && this.field.isWeather('turbulentwinds')) {
				this.add('-message', 'Tailwind cannot be set while Turbulent Winds are active!');
				return false;
			}
		},
		onTryMovePriority: 2,
		onTryMove(attacker, defender, move) {
			if (move.flags && move.flags.powder && !attacker.hasAbility('aerodynamic')) {
				this.add('-fail', attacker, move, '[from] Turbulent Winds');
				this.add('-message', "The winds spread the powder wide, nullifying their effects");
				return false;
			}
		},
		onWeatherModifyDamage(damage, attacker, defender, move) { if (move.flags && (move.flags.wind)) { return this.chainModify(1.3); } },
		onSwitchIn(pokemon) { if (pokemon.hasType('Bug') && !pokemon.volatiles['windswept']) { pokemon.addVolatile('windswept'); } },
		onFieldStart(field, source, effect) {
			this.add('-weather', 'Turbulent Winds','[from] ability: ' + effect.name, `[of] ${source}`, '[duration] ' + this.field.weatherState.duration);
			let dispelled = false;
			let swept = false;
			this.field.weatherState.stealthRockSides = [];
			for (const side of this.sides) {
				if (side.removeSideCondition('tailwind')) {
					dispelled = true;
					this.add('-sideend', side, 'Tailwind', '[from] Turbulent Winds');
				}
				if (side.removeSideCondition('stealthrock')) {
					swept = true;
					this.field.weatherState.stealthRockSides.push(side);
					this.add('-sideend', side, 'Stealth Rock', '[from] Turbulent Winds', '[silent]');
					this.add('-message', `Turbulent Winds swept away the Stealth Rock from ${side.n === 0 ? 'your side' : 'the opposing side'}!`);
				}
			}
			if (dispelled) { this.add('-message', 'Turbulent Winds rage, dispelling all Tailwinds!'); }
			this.field.weatherState.stealthRockSuppressed = swept;
			for (const pokemon of this.getAllActive()) {
				if (!this.field.suppressingWeather()) {
					if (pokemon.hasAbility('windrider')) {
						this.add('-message', `${pokemon.name}'s Wind Rider is triggered by Turbulent Winds!`);
						if (this.boost({ atk: 1 }, pokemon, pokemon)) { this.add('-activate', pokemon, 'ability: Wind Rider', '[from] Turbulent Winds'); }
					}
					if (pokemon.hasAbility('windpower')) {
						this.add('-message', `${pokemon.name}'s Wind Power is triggered by Turbulent Winds!`);
						if (!pokemon.volatiles['charge']) {
							pokemon.addVolatile('charge');
							this.add('-activate', pokemon, 'ability: Wind Power', '[from] Turbulent Winds');
						}
					}
					if (pokemon.hasAbility('stormseye')) {
						this.add('-message', `${pokemon.name}'s Storm's Eye is triggered by Turbulent Winds!`);
						if (this.boost({ def: 1, spe: 1 }, pokemon, pokemon)) { this.add('-activate', pokemon, "ability: Storm's Eye", '[from] Turbulent Winds'); }
					}
				}
				// Make Bug types airborne with windswept volatile
				if (pokemon.hasType('Bug')) { pokemon.addVolatile('windswept'); }
				pokemon.addVolatile('windburst');
			}
		},
		onFieldResidualOrder: 1,
		onFieldResidualSubOrder: 9,
		onFieldResidual() {
			this.add('-weather', 'Turbulent Winds','[upkeep]', '[duration] ' + this.field.weatherState.duration);
			this.eachEvent('Weather');
			for (const pokemon of this.getAllActive()) {
				pokemon.addVolatile('windburst');
				if (!this.field.suppressingWeather()) {
					if (pokemon.hasAbility('windrider')) {
						this.add('-message', `${pokemon.name}'s Wind Rider is triggered by Turbulent Winds!`);
						if (this.boost({ atk: 1 }, pokemon, pokemon)) { this.add('-activate', pokemon, 'ability: Wind Rider', '[from] Turbulent Winds'); }
					}
					if (pokemon.hasAbility('windpower')) {
						this.add('-message', `${pokemon.name}'s Wind Power is triggered by Turbulent Winds!`);
						if (!pokemon.volatiles['charge']) {
							pokemon.addVolatile('charge');
							this.add('-activate', pokemon, 'ability: Wind Power', '[from] Turbulent Winds');
						}
					}
					if (pokemon.hasAbility('stormseye')) {
						this.add('-message', `${pokemon.name}'s Storm's Eye is triggered by Turbulent Winds!`);
						if (this.boost({ def: 1, spe: 1 }, pokemon, pokemon)) { this.add('-activate', pokemon, "ability: Storm's Eye", '[from] Turbulent Winds'); }
					}
				}
				// Check for any Bug types that just switched in
				if (pokemon.hasType('Bug') && !pokemon.volatiles['windswept']) { pokemon.addVolatile('windswept'); }
			}
		},
		onWeather(target) {
			if (target.hasType('Fire')) { this.damage(target.baseMaxhp / 16); }
			if (target.isSkyHigh() && this.damage(target.baseMaxhp / 16)) { this.add('-message', `${target.name} is buffeted by the turbulent winds!`); }
		},
		onFieldEnd() {
			if (this.field.weatherState.stealthRockSuppressed) {
				this.add('-message', 'The rocks settle back into position.');
				this.field.weatherState.stealthRockSuppressed = false;
			}
			this.add('-weather', 'none', '[silent]');
		},
	},
	deltastream: { //Bug type airborneness implemented in sim/pokemon.js:Pokemon#isGrounded
		name: 'DeltaStream',
		effectType: 'Weather',
		duration: 0,
		onEffectivenessPriority: -1,
		onEffectiveness(typeMod, target, type, move) {
			if (move && move.effectType === 'Move' && move.category !== 'Status' && type === 'Flying' && typeMod > 0) {
				this.add('-fieldactivate', 'Delta Stream');
				return 0;
			}
		},
		// Prevent Tailwind/Stealth Rock while active
		onTrySideCondition(target, source, sideCondition) {
			if (sideCondition.id === 'stealthrock' && this.field.isWeather('deltastream')) {
				if (!this.field.weatherState.stealthRockSuppressed) {
					this.add('-message', 'The rocks were swept up by Delta Stream!');
					this.field.weatherState.stealthRockSuppressed = true;
				}
				return false;
			}
			if (sideCondition.id === 'tailwind' && this.field.isWeather('deltastream')) {
				this.add('-message', 'Tailwind cannot be set while Delta Stream is active!');
				return false;
			}
		},
		onTryMovePriority: 2,
		onTryMove(attacker, defender, move) {
			if (move.flags && move.flags.powder && !attacker.hasAbility('aerodynamic')) {
				this.add('-fail', attacker, move, '[from] Delta Stream');
				this.add('-message', "The winds spread the powder wide, nullifying their effects");
				return false;
			}
		},
		// Prevent Flying types from being grounded
		onImmunity(type, pokemon) {
			const groundingEffects = ['gravity', 'ingrain', 'smackdown', 'ironball', 'gastroacid', 'terrain'];
			if (pokemon.hasType('Flying') && groundingEffects.includes(type)) { return false; }
		},
		onWeatherModifyDamage(damage, attacker, defender, move) { if (move.flags && (move.flags.wind)) { return this.chainModify(1.5); } },
		onSwitchIn(pokemon) { if (pokemon.hasType('Bug') && !pokemon.volatiles['windswept']) { pokemon.addVolatile('windswept'); } },
		onFieldStart(field, source, effect) {
			this.add('-weather', 'DeltaStream', '[from] ability: ' + effect.name, `[of] ${source}`, '[duration] ' + this.field.weatherState.duration);
			let dispelled = false;
			let swept = false;
			this.field.weatherState.stealthRockSides = [];
			for (const side of this.sides) {
				if (side.removeSideCondition('tailwind')) {
					dispelled = true;
					this.add('-sideend', side, 'Tailwind', '[from] Delta Stream');
				}
				if (side.removeSideCondition('stealthrock')) {
					swept = true;
					this.field.weatherState.stealthRockSides.push(side);
					this.add('-sideend', side, 'Stealth Rock', '[from] Delta Stream', '[silent]');
					this.add('-message', `Delta Stream swept away the Stealth Rock from ${side.n === 0 ? 'your side' : 'the opposing side'}!`);
				}
			}
			if (dispelled) { this.add('-message', 'Delta Stream overpowers, dispelling all Tailwinds!'); }
			this.field.weatherState.stealthRockSuppressed = swept;
			for (const pokemon of this.getAllActive()) {
				if (!this.field.suppressingWeather()) {
					if (pokemon.hasAbility('windrider')) {
						this.add('-message', `${pokemon.name}'s Wind Rider is triggered by Delta Stream!`);
						if (this.boost({ atk: 1 }, pokemon, pokemon)) { this.add('-activate', pokemon, 'ability: Wind Rider', '[from] Delta Stream'); }
					}
					if (pokemon.hasAbility('windpower')) {
						this.add('-message', `${pokemon.name}'s Wind Power is triggered by Delta Stream!`);
						if (!pokemon.volatiles['charge']) {
							pokemon.addVolatile('charge');
							this.add('-activate', pokemon, 'ability: Wind Power', '[from] Delta Stream');
						}
					}
					if (pokemon.hasAbility('stormseye')) {
						this.add('-message', `${pokemon.name}'s Storm's Eye is triggered by Delta Stream!`);
						if (this.boost({ def: 1, spe: 1 }, pokemon, pokemon)) { this.add('-activate', pokemon, "ability: Storm's Eye", '[from] Delta Stream'); }
					}
				}
				pokemon.addVolatile('windburst');
				if (pokemon.hasType('Bug')) { pokemon.addVolatile('windswept'); }
			}
		},
		onFieldResidualOrder: 1,
		onFieldResidualSubOrder: 10,
		onFieldResidual() {
			this.add('-weather', 'DeltaStream', '[upkeep]', '[duration] ' + this.field.weatherState.duration);
			this.eachEvent('Weather');
			for (const pokemon of this.getAllActive()) {
				if (!this.field.suppressingWeather()) {
					if (pokemon.hasAbility('windrider')) {
						this.add('-message', `${pokemon.name}'s Wind Rider is triggered by Delta Stream!`);
						if (this.boost({ atk: 1 }, pokemon, pokemon)) { this.add('-activate', pokemon, 'ability: Wind Rider', '[from] Delta Stream'); }
					}
					if (pokemon.hasAbility('windpower')) {
						this.add('-message', `${pokemon.name}'s Wind Power is triggered by Delta Stream!`);
						if (!pokemon.volatiles['charge']) {
							pokemon.addVolatile('charge');
							this.add('-activate', pokemon, 'ability: Wind Power', '[from] Delta Stream');
						}
					}
					if (pokemon.hasAbility('stormseye')) {
						this.add('-message', `${pokemon.name}'s Storm's Eye is triggered by Delta Stream!`);
						if (this.boost({ def: 1, spe: 1 }, pokemon, pokemon)) { this.add('-activate', pokemon, "ability: Storm's Eye", '[from] Delta Stream'); }
					}
				}
				pokemon.addVolatile('windburst');
				if (pokemon.hasType('Bug') && !pokemon.volatiles['windswept']) { pokemon.addVolatile('windswept'); }
			}
		},
		onWeather(target) {
			if (target.hasType('Fire')) { this.damage(target.baseMaxhp / 8); }
			if (target.isSkyHigh() && this.damage(target.baseMaxhp / 8)) {
				this.add('-message', `${target.name} is buffeted by the strong winds!`);
			}
		},
		onFieldEnd() {
			if (this.field.weatherState.stealthRockSuppressed) {
				this.add('-message', 'The rocks settle back into position.');
				this.field.weatherState.stealthRockSuppressed = false;
			}
			this.add('-weather', 'none');
		},
	},
	// #region Terrain 
	electricterrain: {
		name: "Electric Terrain",
		effectType: "Terrain",
		duration: 4,
		durationCallback(source, effect) {
			if (source?.hasItem('terrainextender')) { return 11; }
			return 4;
		},
		onSetStatus(status, target, source, effect) {
			if ((status.id === 'slp' || status.id === 'drowsy') && target.isGroundedForTerrain() && !target.isSemiInvulnerable()) {
				if (effect.effectType === 'Move' && !effect.secondaries) { this.add('-activate', target, 'terrain: Electric Terrain'); }
				return false;
			}
		},
		onBasePowerPriority: 6,
		onBasePower(basePower, attacker, defender, move) {
			if (move.type === 'Electric' && attacker.isGroundedForTerrain() && !attacker.isSemiInvulnerable()) {
				this.debug('electric terrain boost');
				return this.chainModify([5325, 4096]);
			}
			if (move.flags && move.flags.pulse && attacker.isGroundedForTerrain() && !attacker.isSemiInvulnerable()) {
				this.debug('pulse move weakened by electric terrain');
				return this.chainModify(0.7);
			}
		},
		onFieldStart(field, source, effect) {
			if (effect?.effectType === 'Ability') { this.add('-terrain', 'Electric Terrain', '[from] ability: ' + effect.name, `[of] ${source}`, '[duration] ' + this.field.terrainState.duration); } 
			else { this.add('-terrain', 'Electric Terrain', '[duration] ' + this.field.terrainState.duration); }
			for (const pokemon of this.getAllActive()) {
				if (pokemon.hasType('Steel')) {
					pokemon.addVolatile('electricterrainairborne');
					this.add('-message', `${pokemon.name} is lifted by the magnetic field!`);
				}
			}
		},
		onFieldResidualOrder: 27,
		onFieldResidualSubOrder: 2,
		onFieldResidual() { this.add('-terrain', 'Electric Terrain', '[upkeep]', '[duration] ' + this.field.terrainState.duration); },
		onFieldEnd() {
			for (const pokemon of this.getAllActive()) {
				if (pokemon.volatiles['electricterrainairborne']) {
					pokemon.removeVolatile('electricterrainairborne');
					this.add('-message', `${pokemon.name} fell to the ground.`);
				}
			}
			this.add('-terrain', 'none');
		},
	},
	grassyterrain: {
		name: "Grassy Terrain",
		effectType: "Terrain",
		duration: 4,
		durationCallback(source, effect) { 
			if (source?.hasItem('terrainextender')) { return 11; }
			return 4;
		},
		onBasePowerPriority: 6,
		onBasePower(basePower, attacker, defender, move) {
			const weakenedMoves = ['earthquake', 'bulldoze', 'magnitude'];
			if (move.type === 'Ground' && defender.isGroundedForTerrain() && !defender.isSemiInvulnerable()) {
				this.debug('ground move weakened by grassy terrain');
				return this.chainModify(0.5);
			}
			if (move.type === 'Grass' && attacker.isGroundedForTerrain()) {
				this.debug('grassy terrain boost');
				return this.chainModify([5325, 4096]);
			}
		},
		onFieldStart(field, source, effect) {
			if (effect?.effectType === 'Ability') { this.add('-terrain', 'Grassy Terrain', '[from] ability: ' + effect.name, `[of] ${source}`, '[duration] ' + this.field.terrainState.duration); } 
			else { this.add('-terrain', 'Grassy Terrain', '[duration] ' + this.field.terrainState.duration); }
		},
		onFieldResidualOrder: 27,
		onFieldResidualSubOrder: 3,
		onFieldResidual() {
			this.add('-terrain', 'Grassy Terrain', '[upkeep]', '[duration] ' + this.field.terrainState.duration);
			for (const pokemon of this.getAllActive()) {
				if (pokemon.isGroundedForTerrain() && !pokemon.isSemiInvulnerable()) {
					if ((pokemon.hasType('Steel') && !pokemon.hasType('Grass')) || (pokemon.hasType('Ghost') && !pokemon.hasType('Grass'))) { this.debug('Steel and Ghost type don\'t receive Grassy Terrain healing'); } 
					else if (pokemon.hasType('Ground') && !pokemon.hasType('Grass')) {
						this.damage(pokemon.baseMaxhp / 16, pokemon, pokemon);
						this.debug('Ground type takes damage from Grassy Terrain');
					} 
					else { this.heal(pokemon.baseMaxhp / 16, pokemon, pokemon); }
				} 
				else { this.debug(`Pokemon semi-invuln or not grounded; Grassy Terrain skipped`); }
			}
		},
		onFieldEnd() { this.add('-terrain', 'none'); },
	},
	mistyterrain: {
		name: "Misty Terrain",
		effectType: "Terrain",
		duration: 4,
		durationCallback(source, effect, sourceEffect) {
			if (sourceEffect?.id === 'pressurizedgas') { return 2; }
			if (source?.hasItem('terrainextender')) { return 11; }
			return 4;
		},
		onSwitchIn(pokemon) { if (pokemon.hasType('Ghost')) pokemon.addVolatile('revealed', null, this.effect); },
		onSetStatus(status, target, source, effect) {
			if (target.hasItem('spelltag')) return;
			if (status.id && status.id !== 'aura') {
				this.add('-activate', target, 'terrain: Misty Terrain');
				return false;
			}
		},
		onTryAddVolatile(status, target, source, effect) {
			if (target.hasItem('spelltag')) return;
			if (status.id === 'confusion') {
				if (effect.effectType === 'Move' && !effect.secondaries) this.add('-activate', target, 'terrain: Misty Terrain');
				return null;
			}
		},
		onBasePowerPriority: 6,
		onBasePower(basePower, attacker, defender, move) {
			if (attacker.hasItem('spelltag') || defender.hasItem('spelltag')) return;
			if (move.type === 'Dragon' || move.type === 'Dark' || (move.flags && move.flags.shadow)) {
				this.debug('misty terrain weaken');
				return this.chainModify(0.5);
			}
			if ((move.flags && (move.flags.aura || move.flags.breath || move.flags.lunar || move.flags.magic))) {
				this.debug('misty terrain boost for aura/breath/lunar/magic moves');
				return this.chainModify(1.2);
			}
			if (move.flags && (move.flags.wind || move.flags.breath)) {
				move.flags.magic = 1;
				this.debug('misty terrain: wind/breath move gains magic flag');
			}
		},
		onFieldStart(field, source, effect) {
			if (effect?.effectType === 'Ability') { this.add('-terrain', 'Misty Terrain', '[from] ability: ' + effect.name, `[of] ${source}`, '[duration] ' + this.field.terrainState.duration); } 
			else { this.add('-terrain', 'Misty Terrain', '[duration] ' + this.field.terrainState.duration); }
			for (const pokemon of this.getAllActive()) { if (pokemon.hasType('Ghost')) pokemon.addVolatile('revealed', null, this.effect); }
		},
		onFieldResidualOrder: 27,
		onFieldResidualSubOrder: 4,
		onFieldResidual() { this.add('-terrain', 'Misty Terrain', '[upkeep]', '[duration] ' + this.field.terrainState.duration); },
		onFieldEnd() { this.add('-terrain', 'none'); },
	},
	psychicterrain: {
		name: "Psychic Terrain",
		effectType: "Terrain",
		duration: 4,
		durationCallback(source, effect, sourceEffect) {
			if (sourceEffect?.id === 'esperwing') { return 2; }
			if (source?.hasItem('terrainextender')) { return 11; }
			return 4;
		},
		onTryHitPriority: 4,
		onTryHit(target, source, effect) {
			if (effect && (effect.priority <= 0.1 || effect.target === 'self')) { return; }
			if (target.isSemiInvulnerable() || target.isAlly(source)) return;
			const isAffected = this.field.terrainState.boostedpsyparticle ? true : target.isGroundedForTerrain();
			if (!isAffected) {
				const baseMove = this.dex.moves.get(effect.id);
				if (baseMove.priority > 0) { this.hint("Psychic Terrain doesn't affect Pokémon immune to Ground."); }
				return;
			}
			const baseMove = this.dex.moves.get(effect.id);
			if (baseMove.priority > 0 && source && source.hasType && source.hasType('Normal')) { return; }
			this.add('-activate', target, 'Psychic Terrain');
			return null;
		},
		onBasePowerPriority: 6,
		onBasePower(basePower, attacker, defender, move) {
			const isAffected = this.field.terrainState.boostedpsyparticle ? true : attacker.isGroundedForTerrain();
			if (move.type === 'Psychic' && isAffected && !attacker.isSemiInvulnerable()) {
				this.debug('psychic terrain boost');
				return this.chainModify([5325, 4096]);
			}
			if (move.flags && move.flags.pulse && isAffected && !attacker.isSemiInvulnerable()) {
				this.debug('psychic terrain pulse boost');
				return this.chainModify(1.3);
			}
		},
		onFieldStart(field, source, effect) {
			this.field.terrainState.boostedpsyparticle = false;
			if (effect?.effectType === 'Ability') { this.add('-terrain', 'Psychic Terrain', '[from] ability: ' + effect.name, `[of] ${source}`, '[duration] ' + this.field.terrainState.duration); }
			else { this.add('-terrain', 'Psychic Terrain', '[duration] ' + this.field.terrainState.duration); }
		},
		onFieldResidualOrder: 27,
		onFieldResidualSubOrder: 5,
		onFieldResidual() { this.add('-terrain', 'Psychic Terrain', '[upkeep]', '[duration] ' + this.field.terrainState.duration); },
		onFieldEnd() {
			this.add('-terrain', 'none');
			this.field.terrainState.boostedpsyparticle = false;
		},
	},
	toxicterrain: {
		name: "Toxic Terrain",
		effectType: "Terrain",
		duration: 4,
		durationCallback(source, effect) {
			if (source?.hasItem('terrainextender')) { return 11; }
			return 4;
		},
		onModifySpDPriority: 10,
		onModifySpD(spd, pokemon) {
			if (pokemon.hasType('Steel') && pokemon.isGroundedForTerrain() && !pokemon.isSemiInvulnerable()) { return this.modify(spd, 0.7); }
		},
		onFieldStart(field, source, effect) {
			if (effect?.effectType === 'Ability') { this.add('-terrain', 'Toxic Terrain', '[from] ability: ' + effect.name, `[of] ${source}`, '[duration] ' + this.field.terrainState.duration); }
			else { this.add('-terrain', 'Toxic Terrain', '[duration] ' + this.field.terrainState.duration); }
		},
		onFieldResidualOrder: 27,
		onFieldResidualSubOrder: 8,
		onFieldResidual() {
			this.add('-terrain', 'Toxic Terrain', '[upkeep]');
			for (const pokemon of this.getAllActive()) {
				if (!pokemon.isGroundedForTerrain() || pokemon.isSemiInvulnerable()) continue;
				if (pokemon.hasType('Poison') || pokemon.hasType('Steel')) continue;
				if (pokemon.hasType('Grass') || pokemon.hasType('Water')) { this.damage(pokemon.baseMaxhp / 8, pokemon); }
				else { this.damage(pokemon.baseMaxhp / 16, pokemon); }
			}
			for (const side of this.sides) {
				for (const poke of side.pokemon) {
					if (!poke.hp || poke.fainted) continue;
					if (poke.hasType('Poison') || poke.hasType('Steel')) continue;
					const typeMod = this.dex.getEffectiveness('Poison', poke);
					const threshold = typeMod >= 2 ? 1 : typeMod === 1 ? 2 : typeMod === 0 ? 3 : typeMod === -1 ? 4 : 5;
					const onTerrain = poke.isActive && this.field.isTerrain('toxicterrain') &&
						poke.isGroundedForTerrain() && !poke.isSemiInvulnerable();
					if (onTerrain) {
						poke.toxicTerrainDrain = 0;
						if (poke.status) continue;
						const counter = (poke.toxicTerrainCounter || 0) + 1;
						if (counter >= threshold) {
							poke.toxicTerrainCounter = 0;
							poke.trySetStatus('tox');
						} else {
							poke.toxicTerrainCounter = counter;
						}
						this.add('-toxicterrainbuildup', poke, `${poke.toxicTerrainCounter}/${threshold}`);
					} else if (poke.toxicTerrainCounter) {
						poke.toxicTerrainDrain = (poke.toxicTerrainDrain || 0) + 1;
						if (poke.toxicTerrainDrain >= 2) {
							poke.toxicTerrainCounter--;
							poke.toxicTerrainDrain = 0;
							this.add('-toxicterrainbuildup', poke, `${poke.toxicTerrainCounter}/${threshold}`);
						}
					}
				}
			}
		},
		// Also ticked here (not just onFieldResidual) since the engine skips a Field effect's own residual on the turn its duration expires - this recovers that last tick.
		onFieldEnd() {
			for (const side of this.sides) {
				for (const poke of side.pokemon) {
					if (!poke.hp || poke.fainted) continue;
					if (poke.hasType('Poison') || poke.hasType('Steel')) continue;
					const typeMod = this.dex.getEffectiveness('Poison', poke);
					const threshold = typeMod >= 2 ? 1 : typeMod === 1 ? 2 : typeMod === 0 ? 3 : typeMod === -1 ? 4 : 5;
					const onTerrain = poke.isActive && this.field.isTerrain('toxicterrain') &&
						poke.isGroundedForTerrain() && !poke.isSemiInvulnerable();
					if (onTerrain) {
						poke.toxicTerrainDrain = 0;
						if (poke.status) continue;
						const counter = (poke.toxicTerrainCounter || 0) + 1;
						if (counter >= threshold) {
							poke.toxicTerrainCounter = 0;
							poke.trySetStatus('tox');
						} else {
							poke.toxicTerrainCounter = counter;
						}
						this.add('-toxicterrainbuildup', poke, `${poke.toxicTerrainCounter}/${threshold}`);
					} else if (poke.toxicTerrainCounter) {
						poke.toxicTerrainDrain = (poke.toxicTerrainDrain || 0) + 1;
						if (poke.toxicTerrainDrain >= 2) {
							poke.toxicTerrainCounter--;
							poke.toxicTerrainDrain = 0;
							this.add('-toxicterrainbuildup', poke, `${poke.toxicTerrainCounter}/${threshold}`);
						}
					}
				}
			}
			this.add('-terrain', 'none');
		},
	},
	//#region Other Field Effects
	forestscurse: {
		name: "Forest's Curse",
		duration: 0,
		onFieldStart(field, source, effect) { // Preserve the Pokemon that originally created Forest's Curse. This is important because the ability can later be Skill Swapped.
			this.effectState.source = source;
			this.effectState.isForestscurse = true;
			if (effect?.effectType === 'Ability') { this.add('-fieldstart', 'Forest\'s Curse', `[from] ability: ${effect.name}`, `[of] ${source}`, '[persistent]'); } 
			else { this.add('-fieldstart', 'Forest\'s Curse', `[of] ${source}`, '[persistent]'); }
		},
		onTrapPokemon(pokemon) {
			if (!pokemon.isGrounded()) return;
			if (pokemon.hasType(['Flying', 'Ghost', 'Grass'])) return;
			pokemon.tryTrap(true);
		},
		onMaybeTrapPokemon(pokemon) {
			if (!pokemon.isGrounded()) return;
			if (pokemon.hasType(['Flying', 'Ghost', 'Grass'])) return;
			pokemon.maybeTrapped = true;
		},
		onUpdate() {
			for (const side of this.sides) {
				for (const pokemon of side.active) {
					if (!pokemon) continue;
					if (pokemon.hasType(['Flying', 'Ghost', 'Grass'])) {
						pokemon.maybeTrapped = false;
						pokemon.trapped = false;
					}
				}
			}
		},
		onResidual() {
			const source = this.effectState.source;
			for (const side of this.sides) {
				for (const target of side.active) {
					if (!target) continue;
					if (target.hasType(['Flying', 'Ghost', 'Grass'])) continue;
					if (!target.isGrounded()) continue;
					if (!target.volatiles['leechseed'] && source) { target.addVolatile('leechseed', source, this.effect); }
					if (target.hp < target.maxhp / 2 && !target.hasType('Grass')) {
						if (!target.setType(target.getTypes(true).concat('Grass'))) continue;
						this.add( '-start', target, 'typeadd', 'Grass', '[from] Forest\'s Curse');
					}
				}
			}
		},
		onEnd() {
			for (const side of this.sides) {
				for (const pokemon of side.active) {
					if (!pokemon) continue;
					const leechSeed = pokemon.volatiles['leechseed'];
					if (leechSeed?.sourceEffect === this.effect) { pokemon.removeVolatile('leechseed'); }
				}
			}
			this.add('-fieldend', 'Forest\'s Curse');
		},
		shortDesc: "Traps all grounded Pokemon. At the end of each turn, grounded non-Flying/Ghost/Grass Pokemon are seeded; Pokemon below 50% HP gain Grass typing.",
	},
	gravity: {
		name: "Gravity",
		duration: 5,
		onFieldStart(target, source, effect) {
			if (effect?.effectType === 'Ability') {
				this.add('-fieldstart', 'move: Gravity', `[from] ability: ${effect.name}`, `[of] ${source}`, '[duration] ' + this.field.pseudoWeather['gravity'].duration);
			} else {
				this.add('-fieldstart', 'move: Gravity', '[duration] ' + this.field.pseudoWeather['gravity'].duration);
			}
			for (const pokemon of this.getAllActive()) {
				let applies = false;
				if (pokemon.removeVolatile('bounce') || pokemon.removeVolatile('fly')) {
					applies = true;
					this.queue.cancelMove(pokemon);
					pokemon.removeVolatile('twoturnmove');
				}
				if (pokemon.volatiles['skydrop']) {
					applies = true;
					this.queue.cancelMove(pokemon);
					if (pokemon.volatiles['skydrop'].source) { this.add('-end', pokemon.volatiles['twoturnmove'].source, 'Sky Drop', '[interrupt]'); }
					pokemon.removeVolatile('skydrop');
					pokemon.removeVolatile('twoturnmove');
				}
				if (pokemon.volatiles['magnetriseairborne']) {
					applies = true;
					delete pokemon.volatiles['magnetriseairborne'];
				}
				if (pokemon.volatiles['discombobulated']) {
					applies = true;
					delete pokemon.volatiles['discombobulated'];
				}
				for (const airborne of ['umbrellaairborne', 'balloonphysics']) { if (pokemon.removeVolatile(airborne)) applies = true; }
				if (applies) this.add('-activate', pokemon, 'move: Gravity');
			}
		},
		onBasePower(basePower, attacker, defender, move) { // Boost moves with crushing or throwing flags, and Grav Apple
			if ((move.flags && (move.flags.crush || move.flags.throw)) || move.id === 'gravapple') {
				this.debug('Gravity boost for crushing/throwing/Grav Apple');
				return this.chainModify(1.5);
			}
		},
		onModifyAccuracy(accuracy) {
			if (typeof accuracy !== 'number') return;
			// Throwing moves get 0.8x accuracy instead of the boost
			const move = this.activeMove;
			if (move && move.flags && move.flags.throw) { return this.chainModify(0.8); }
			return this.chainModify([6840, 4096]);
		},
		onDisableMove(pokemon) { for (const moveSlot of pokemon.moveSlots) { if (this.dex.moves.get(moveSlot.id).flags['gravity']) { pokemon.disableMove(moveSlot.id); } } },
		// groundedness implemented in battle.engine.js:BattlePokemon#isGrounded
		onBeforeMovePriority: 6,
		onBeforeMove(pokemon, target, move) {
			if (move.flags['gravity']) {
				this.add('cant', pokemon, 'move: Gravity', move);
				return false;
			}
		},
		onModifyMove(move, pokemon, target) {
			if (move.flags['gravity']) {
				this.add('cant', pokemon, 'move: Gravity', move);
				return false;
			}
		},
		onFieldResidualOrder: 27,
		onFieldResidualSubOrder: 10,
		onFieldEnd() { this.add('-fieldend', 'move: Gravity'); },
	},
	inverseroom: {
		name: "Inverse Room",
		duration: 5,
		durationCallback(source, effect) { return 5; },
		onEffectiveness(typeMod, target, type, move) { return -typeMod; },
		onFieldStart(field, source, effect) {
			if (effect?.effectType === 'Ability') { this.add('-fieldstart', 'move: Inverse Room', '[from] ability: ' + effect.name, `[of] ${source}`); } 
			else { this.add('-fieldstart', 'move: Inverse Room'); }
		},
		onFieldRestart(target, source) { this.field.removePseudoWeather('inverseroom'); },
		onFieldResidualOrder: 27,
		onFieldResidualSubOrder: 9,
		onFieldEnd() { this.add('-fieldend', 'move: Inverse Room'); },
	},
	escaperoom: {
		name: "Escape Room",
		duration: 5,
		durationCallback(source, effect) { return 5; },
		// Every trapping source (partial-trap moves, trapping moves, trapping abilities)
		// funnels through Pokemon#tryTrap -> runStatusImmunity('trapped'), so this one hook
		// covers all of them at once.
		onImmunity(type, pokemon) { if (type === 'trapped') return false; },
		onFieldStart(field, source, effect) {
			// Free anyone already trapped when the room opens, rather than just blocking new
			// trapping - matches Magic Room proactively ending held items on start.
			for (const mon of this.getAllActive()) {
				mon.trapped = false;
				mon.maybeTrapped = false;
				if (mon.volatiles['partiallytrapped']) mon.removeVolatile('partiallytrapped');
			}
			if (effect?.effectType === 'Ability') { this.add('-fieldstart', 'move: Escape Room', '[from] ability: ' + effect.name, `[of] ${source}`); }
			else { this.add('-fieldstart', 'move: Escape Room'); }
		},
		onFieldRestart(target, source) { this.field.removePseudoWeather('escaperoom'); },
		onFieldResidualOrder: 27,
		onFieldResidualSubOrder: 6,
		onFieldEnd() { this.add('-fieldend', 'move: Escape Room'); },
	},
	rageroom: {
		name: "Rage Room",
		duration: 5,
		durationCallback(source, effect) { return 5; },
		onDisableMove(pokemon) {
			// No Guard Action check needed here - Guard Action moves are resolved from
			// Pokemon#guardAction, never from moveSlots, so this loop can't reach one anyway.
			for (const moveSlot of pokemon.moveSlots) {
				const move = this.dex.moves.get(moveSlot.id);
				if (move.category === 'Status') pokemon.disableMove(moveSlot.id);
			}
		},
		onBeforeMovePriority: 5,
		onBeforeMove(attacker, defender, move) {
			// This check IS load-bearing: useGuardAction() calls the same useMove() pipeline
			// as a normal move, so without it every status-category Guard Action would be
			// blocked the moment this hook exists.
			if (attacker.usingGuardAction) return;
			if (move.category === 'Status') {
				this.add('cant', attacker, 'move: Rage Room', move);
				return false;
			}
		},
		onFieldStart(field, source, effect) {
			if (effect?.effectType === 'Ability') { this.add('-fieldstart', 'move: Rage Room', '[from] ability: ' + effect.name, `[of] ${source}`); }
			else { this.add('-fieldstart', 'move: Rage Room'); }
		},
		onFieldRestart(target, source) { this.field.removePseudoWeather('rageroom'); },
		onFieldResidualOrder: 27,
		onFieldResidualSubOrder: 1,
		onFieldEnd() { this.add('-fieldend', 'move: Rage Room'); },
	},
	magnetrise: {
		name: "Magnet Rise",
		duration: 4,
		onFieldStart(field, source, effect) {
			if (effect?.effectType === 'Ability') { this.add('-fieldstart', 'move: Magnet Rise', `[from] ability: ${effect.name}`, `[of] ${source}`, '[duration] ' + this.field.pseudoWeather['magnetrise'].duration); }
			else { this.add('-fieldstart', 'move: Magnet Rise', '[duration] ' + this.field.pseudoWeather['magnetrise'].duration); }
			for (const pokemon of this.getAllActive()) { if (pokemon.hasType('Steel') || pokemon.hasAbility(['magnetrise', 'magneticpulse', 'magnetpull', 'minus', 'plus'])) { pokemon.addVolatile('magnetriseairborne'); } }
		},
		onImmunity(type, pokemon) { if (type === 'Ground' && (pokemon.hasType('Steel') ||  pokemon.hasAbility(['magnetrise', 'magneticpulse', 'magnetpull', 'minus', 'plus']))) { return false; } },
		onFieldResidualOrder: 27,
		onFieldResidualSubOrder: 7,
		onFieldEnd() {
			this.add('-fieldend', 'move: Magnet Rise');
			for (const pokemon of this.getAllActive()) { if (pokemon.volatiles['magnetriseairborne']) { pokemon.removeVolatile('magnetriseairborne'); } }
		},
	},
	rainbow: {
		name: "Rainbow",
		duration: 4,
		durationCallback(source, effect) {
			if (source?.hasItem('prismscale')) { return 7; }
			return 4;
		},
		onFieldStart(field, source, effect) {
			if (effect?.effectType === 'Ability') { this.add('-fieldstart', 'Rainbow', `[from] ability: ${effect.name}`, `[of] ${source}`, '[duration] ' + this.field.pseudoWeather['rainbow'].duration); }
			else { this.add('-fieldstart', 'Rainbow', '[duration] ' + this.field.pseudoWeather['rainbow'].duration); }
		},
		onFieldResidualOrder: 26,
		onFieldResidualSubOrder: 4,
		onBasePower(basePower, attacker, defender, move) {
			if (move.type === 'Stellar') {
				this.debug('Rainbow boost for Stellar-type moves');
				return this.chainModify(1.2);
			}
		},
		onModifyCritRatio(critRatio, pokemon, target, move) { return critRatio + 2; },
		onFieldEnd() { this.add('-fieldend', 'Rainbow'); },
		onModifyMove(move, pokemon) {
			if (move.secondaries) {
				this.debug('doubling secondary chance');
				for (const secondary of move.secondaries) {
					if (pokemon.hasAbility('serenegrace') && secondary.volatileStatus === 'flinch') continue;
					if (secondary.chance) secondary.chance *= 2;
				}
				if (move.self?.chance) move.self.chance *= 2;
			}
		},
	},
	seaoffire: {
		name: "Sea of Fire",
		duration: 4,
		durationCallback(source, effect) {  return 4; },
		onFieldStart(field, source, effect) {
			if (effect?.effectType === 'Ability') { this.add('-fieldstart', 'Sea of Fire', `[from] ability: ${effect.name}`, `[of] ${source}`, '[duration] ' + this.field.pseudoWeather['seaoffire'].duration); }
			else { this.add('-fieldstart', 'Sea of Fire', '[duration] ' + this.field.pseudoWeather['seaoffire'].duration); }
		},
		onFieldResidualOrder: 26,
		onFieldResidualSubOrder: 2,
		onFieldResidual() {
			for (const pokemon of this.getAllActive()) {
				if (!pokemon?.hp || pokemon.fainted || !pokemon.isGrounded()) continue;
				if (pokemon.hasType('Fire') || pokemon.hasAbility('hellfire')) continue;
				const types = pokemon.getTypes();
				let typeMod = 0;
				for (const type of types) { typeMod += this.dex.getEffectiveness('Fire', type); }
				let divisor = 16; // neutral by default
				if (typeMod >= 2) divisor = 6; // 4x weak
				else if (typeMod === 1) divisor = 8; // 2x weak
				else if (typeMod === 0) divisor = 12; // neutral
				else if (typeMod === -1) divisor = 16; // resist
				else divisor = 24; // 4x resist or better
				this.damage(pokemon.baseMaxhp / divisor, pokemon);
			}
		},
		onFieldEnd() { this.add('-fieldend', 'Sea of Fire'); },
	},
	swamp: {
		name: "Swamp",
		duration: 4,
		onFieldStart(field, source, effect) {
			if (effect?.effectType === 'Ability') { this.add('-fieldstart', 'Swamp', `[from] ability: ${effect.name}`, `[of] ${source}`, '[duration] ' + this.field.pseudoWeather['swamp'].duration); }
			else { this.add('-fieldstart', 'Swamp', '[duration] ' + this.field.pseudoWeather['swamp'].duration); }
		},
		onFieldResidualOrder: 26,
		onFieldResidualSubOrder: 1,
		onFieldEnd() { this.add('-fieldend', 'Swamp'); },
		onModifySpe(spe, pokemon) {
			if (!pokemon.isGrounded()) return spe;
			if (pokemon.hasType('Bug') || pokemon.hasType('Grass') || pokemon.hasType('Ground') || pokemon.hasType('Water')) return spe;
			return this.chainModify(0.25);
		},
	},
	timebreak: {
		name: "Timebreak",
		onFieldStart(field, source, effect) {
			// [persistent] - tied to whether a Time Break user is on the field (removed by the
			// ability's own onEnd), not a fixed duration, so the client shouldn't show a countdown.
			this.add('-fieldstart', 'Timebreak', '[persistent]', `[from] ability: ${effect.name}`, `[of] ${source}`);
			this.effectState.caller = effect;
			// Duration pausing for every other residual driven effect is handled in Battle#fieldEvent
		},
		onFieldEnd() { this.add('-fieldend', 'Timebreak'); },
	},
	overdrive: {
		name: "Overdrive",
		onFieldStart(field, source, effect) {
			// [persistent] - tied to Teravolt and Turboblaze both being active simultaneously
			// (added/removed by either ability's own switch/faint hooks), not a fixed duration.
			this.add('-fieldstart', 'Overdrive', '[persistent]', `[from] ability: ${effect.name}`, `[of] ${source}`);
			for (const p of this.getAllActive()) { applyOverdriveForme(this, p); }
		},
		// A Tao-trio holder that enters while Overdrive is up glows too (cosmetic forme, same stats / ability)
		onAnySwitchIn(pokemon) { applyOverdriveForme(this, pokemon); },
		onFieldEnd() {
			for (const p of this.getAllActive()) {
				if (p.species.forme.endsWith('Overdrive')) { p.formeChange(p.species.battleOnly as string, this.effect, false, '0', '[silent]'); }
			}
			this.add('-fieldend', 'Overdrive');
		},
	},
	wildfyre: {
		name: "Wildfyre",
		duration: 4,
		onFieldStart(field, source, effect) { this.add('-fieldstart', 'Wildfyre', '[duration] ' + this.field.pseudoWeather['wildfyre'].duration); },
		onFieldResidualOrder: 26,
		onFieldResidualSubOrder: 3,
		onFieldResidual() {
			for (const pokemon of this.getAllActive()) {
				if (!pokemon?.hp || pokemon.fainted) continue;
				if (pokemon.hasType('Dragon') || pokemon.hasType('Fairy') || !pokemon.isGrounded() || pokemon.hasAbility('hellfire')) continue;
				const types = pokemon.getTypes();
				let typeMod = 0;
				for (const type of types) { typeMod += this.dex.getEffectiveness('Dragon', type); }
				let divisor = 16; // neutral by default
				if (typeMod >= 2) divisor = 3;      // 4x weak
				else if (typeMod === 1) divisor = 6; // 2x weak
				else if (typeMod === 0) divisor = 12; // neutral
				else if (typeMod === -1) divisor = 24; // resist
				else divisor =32; // 4x resist or better
				this.damage(pokemon.baseMaxhp / divisor, pokemon);
			}
		},
		onFieldEnd() { this.add('-fieldend', 'Wildfyre'); },
	},
	//#region Transformations
	// Commander needs two conditions so they are implemented here Dondozo
	commanded: {
		name: "Commanded",
		noCopy: true,
		onStart(pokemon) { this.boost({ atk: 2, spa: 2, spe: 2, def: 2, spd: 2 }, pokemon); },
		onDragOutPriority: 2,
		onDragOut() { return false; },
		// Prevents Shed Shell allowing a swap
		onTrapPokemonPriority: -11,
		onTrapPokemon(pokemon) { pokemon.trapped = true; },
	},
	// Tatsugiri
	commanding: {
		name: "Commanding",
		noCopy: true,
		onDragOutPriority: 2,
		onDragOut() { return false; },
		// Prevents Shed Shell allowing a swap
		onTrapPokemonPriority: -11,
		onTrapPokemon(pokemon) { pokemon.trapped = true; },
		// Dodging moves is handled in BattleActions#hitStepInvulnerabilityEvent
		// This is here for moves that manually call this event like Perish Song
		onInvulnerability: false,
		onBeforeTurn(pokemon) { this.queue.cancelAction(pokemon); },
	},
	// Remoraid riding a Mantine (Tagalong)
	hitchhiking: {
		name: "Hitchhiking",
		noCopy: true,
		// Dodging moves is handled in BattleActions#hitStepInvulnerabilityEvent
		onInvulnerability(target, source) { if (source !== target) return false; },
		onDisableMove(pokemon) {
			for (const moveSlot of pokemon.moveSlots) {
				const slotMove = this.dex.moves.get(moveSlot.id);
				const f = slotMove.flags;
				const allowed = slotMove.category === 'Status' || !!(f['airborne'] || f['beam'] || f['breath'] || f['bullet'] || f['pulse'] || f['sound']);
				if (!allowed) pokemon.disableMove(moveSlot.id);
			}
		},
		onBeforeMovePriority: 5,
		onBeforeMove(attacker, defender, move) {
			const f = move.flags;
			const allowed = move.category === 'Status' || !!(f['airborne'] || f['beam'] || f['breath'] || f['bullet'] || f['pulse'] || f['sound']);
			if (attacker.usingGuardAction || allowed) return;
			this.add('cant', attacker, 'move: Hitchhiking', move);
			return false;
		},
	},
	// Arceus and Silvally's actual typing is implemented here.
	// Their true typing for all their formes is Normal, and it's only Multitype and RKS System, respectively, that changes their type,
	// but their formes are specified to be their corresponding type in the Pokedex, so that needs to be overridden.
	arceus: {
		name: 'Arceus',
		onTypePriority: 1,
		onType(types, pokemon) {
			const hasMultitype = pokemon.hasAbility('multitype');
			if (pokemon.transformed || !hasMultitype) return types;
			let type: string | undefined = 'Normal';
			if (hasMultitype) {
				type = pokemon.getItem().onPlate;
				if (!type) { type = 'Normal'; }
			}
			return [type];
		},
	},
	silvally: {
		name: 'Silvally',
		onTypePriority: 1,
		onType(types, pokemon) {
			const hasRKS = pokemon.hasAbility('rkssystem');
			if (pokemon.transformed || !hasRKS) return types;
			let type: string | undefined = 'Normal';
			if (hasRKS) {
				type = pokemon.getItem().onMemory;
				if (!type) { type = 'Normal'; }
			}
			return [type];
		},
	},
	rolloutstorage: {
		name: 'rolloutstorage',
		duration: 2,
		onBasePower(relayVar, source, target, move) {
			let bp = Math.max(1, move.basePower);
			bp *= 2 ** source.volatiles['rolloutstorage'].contactHitCount;
			if (source.volatiles['defensecurl']) { bp *= 2; }
			source.removeVolatile('rolloutstorage');
			return bp;
		},
	},
	slip: {
		name: 'slip',
		duration: 1,
		onStart(pokemon) { this.add('-message', `${pokemon.name} slipped on the bubbles!`); },
		onBeforeMovePriority: 8,
		onBeforeMove(pokemon) {
			this.add('cant', pokemon, 'slip');
			return false;
		},
		onAccuracy() { return true; },
		onSourceModifyDamage() { return this.chainModify(2); },
	},
	shapememory: {
  		name: 'Shape Memory',
  		onEnd(pokemon) { // store current scaling vs current form baseline
    		const size = (pokemon.set as any).size || 'M';
    		let tiers = 0;
    		if (size === 'XS') tiers = -2;
    		else if (size === 'S') tiers = -1;
    		else if (size === 'L') tiers = 1;
    		else if (size === 'XL') tiers = 2;
    		const sp = pokemon.species;
    		const wMod = (sp as any).sizeWeightModifier ?? 0.1;
   		 	const hMod = (sp as any).sizeHeightModifier ?? 0.1;
    		const baseWeighthg = Math.max(1, Math.round(sp.weighthg * (1 + (tiers * wMod))));
    		const baseHeightcm = Math.max(1, Math.round((((sp as any).heightm || 0) * 100) * (1 + (tiers * hMod))));
    		pokemon.shapeMemoryWeightScale = baseWeighthg ? (pokemon.weighthg / baseWeighthg) : 1;
    		pokemon.shapeMemoryHeightScale = baseHeightcm ? (pokemon.heightcm / baseHeightcm) : 1;
 		},
	},
	electricterrainairborne: {
		name: 'electricterrainairborne',
		onImmunity(type, pokemon) { // Steel types are airborne for all grounded effects except Electric Terrain effects
			const ignoreEffects = ['gravity', 'ingrain', 'smackdown', 'ironball', 'gastroacid', 'terrain'];
			if (ignoreEffects.includes(type) && type !== 'terrain') { return false; }
		},
	},
	//region misc
	teraempowered: {
		name: 'Tera Empowered',
		duration: 1,
		onStart(pokemon) { this.add('-start', pokemon, 'teraempowered'); },
		onEnd(pokemon) { this.add('-end', pokemon, 'teraempowered', '[silent]'); },
	},
	discombobulated: {
		name: 'Discombobulated',
		duration: 2,
		onStart(target) { this.add('-start', target, 'Discombobulate'); },
		onEnd(target) { this.add('-end', target, 'Discombobulate'); },
		onAccuracy(accuracy, target, source, move) { // Target cannot dodge moves (moves always have perfect accuracy against them)
			if (typeof accuracy !== 'number') return;
			return true;
		},
		onBeforeMovePriority: 10,
		onBeforeMove(pokemon, target, move) { // Prevent using Ground-type moves
			if (move.type === 'Ground') {
				this.add('cant', pokemon, 'Discombobulate', move);
				return false;
			}
		},
		// Target is treated as airborne (like being under Magnet Rise or having Levitate)
		// This is handled in battle.engine.js:BattlePokemon#isGrounded
	},
	lagging: {
		name: 'lagging',
		duration: 3, // gained mid-turn, so this covers the next 2 turns' move order
		onStart(target) { this.add('-start', target, 'lagging'); },
		onFractionalPriority(priority, pokemon) { return (typeof priority === 'number' ? priority : 0) - 0.1; },
		onEnd(target) { this.add('-end', target, 'lagging', '[silent]'); },
	},
	pepped: {
		name: 'pepped',
		duration: 3, // gained mid-turn, so this covers the next 2 turns' move order
		onStart(target) { this.add('-start', target, 'pepped'); },
		onFractionalPriority(priority, pokemon) { return (typeof priority === 'number' ? priority : 0) + 0.1; },
		onEnd(target) { this.add('-end', target, 'pepped', '[silent]'); },
	},
	spent: {
		name: 'spent',
		noCopy: true,
		onStart(pokemon) { this.add('-singlemove', pokemon, 'Spent', '[silent]'); },
		onAccuracy() { return true; },
		onSourceModifyDamage() { return this.chainModify(2); },
		onBeforeMovePriority: 100,
		onBeforeMove(pokemon) {
			this.debug('removing Spent before attack');
			pokemon.removeVolatile('spent');
		},
	},
	windburst: {
		name: 'windburst',
		duration: 1,
		onStart(pokemon) {
			if (pokemon.hasAbility('windrider')) { this.boost({atk: 1}, pokemon, pokemon); }
			if (pokemon.hasAbility('windpower')) { pokemon.addVolatile('charge'); }
			if (pokemon.hasAbility('stormseye')) { this.boost({ def: 1, spe: 1 }, pokemon, pokemon); }
		},
	},
	stellaroriginal: {
		name: 'stellaroriginal',
		noCopy: true,
		// Stores the original types before Stellar Terastallization for STAB calculation
	},
};
