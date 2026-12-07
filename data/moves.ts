// List of flags and their descriptions can be found in sim/dex-moves.ts
//#region PHYSICAL MOVES
export const Moves: import('../sim/dex-moves').MoveDataTable = {
	accelerock: {
		num: 709,
		accuracy: 100,
		basePower: 40,
		type: "Rock",
		category: "Physical",
		name: "Accelerock",
		pp: 24,
		priority: 1,
		critRatio: 5,
		flags: { contact: 1, crash: 1,  protect: 1, metronome: 1, mirror: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 12 : 24)), source, source, this.dex.conditions.get('Accelerock')); },
  	    secondary: null,
		desc: "+1 priority; CRASH: User takes 1/24HP as damage when this move misses or is blocked",
		shortDesc: "+1 priority; CRASH: User takes 1/24HP as damage when this move misses or is blocked",
		target: "normal",
	},
	acrobatics: {
		num: 512,
		accuracy: 100,
		basePower: 55,
		basePowerCallback(pokemon, target, move) {
			if (!pokemon.item) {
				this.debug("BP doubled for no item");
				return move.basePower * 2;
			}
			return move.basePower;
		},
		type: "Flying",
		category: "Physical",
		name: "Acrobatics",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { airborne: 1, contact: 1, distance: 1, protect: 1, gravity: 1, metronome: 1, mirror: 1 },
		secondary: null,
		desc: "Power doubles if user is not holding an item; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball",
		shortDesc: "2x power if user is not holding an item; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball",
		target: "normal",
	},
	aerialace: {
		num: 332,
		accuracy: true,
		basePower: 60,
		type: "Flying",
		category: "Physical",
		name: "Aerial Ace",
		pp: 28,
		priority: 0,
		critRatio: 5,
		flags: { airborne: 1, contact: 1, slicing: 1, distance: 1, protect: 1, gravity: 1, metronome: 1, mirror: 1 },
		secondary: null,
		desc: "AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball",
		shortDesc: "AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball",
		target: "normal",
	},
	aquacutter: {
		num: 895,
		accuracy: 100,
		basePower: 75,
		type: "Water",
		category: "Physical",
		name: "Aqua Cutter",
		pp: 16,
		priority: 0,
		critRatio: 6,
		flags: { slicing: 1, protect: 1, metronome: 1, mirror: 1 },
		secondary: null,
		desc: "",
		shortDesc: "",
		target: "normal",
	},
	aquajet: {
		num: 453,
		accuracy: 100,
		basePower: 40,
		type: "Water",
		category: "Physical",
		name: "Aqua Jet",
		pp: 16,
		priority: 1,
		critRatio: 2,
		flags: { contact: 1, crash: 1, infusible: 1, protect: 1, metronome: 1, mirror: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 12 : 24)), source, source, this.dex.conditions.get('Aqua Jet')); },
		secondary: null,
		desc: "+1 priority; CRASH: User takes 1/24HP as damage when this move misses or is blocked",
		shortDesc: "+1 priority; CRASH: User takes 1/24HP as damage when this move misses or is blocked",
		target: "normal",
	},
	aquastep: {
		num: 872,
		accuracy: 100,
		basePower: 80,
		type: "Water",
		type2: "Fighting",
		category: "Physical",
		name: "Aqua Step",
		pp: 12,
		priority: 0,
		critRatio: 3,
		flags: { contact: 1, dance: 1, kick: 1, protect: 1, metronome: 1, mirror: 1 },
		secondary: {chance: 100, self: {boosts: {spe: 1,},},},
		desc: "100% chance to raise user's Speed [+1 stage]",
		shortDesc: "+1 Speed: User",
		target: "normal",
	},
	aquatail: {
		num: 401,
		accuracy: 90,
		basePower: 90,
		type: "Water",
		category: "Physical",
		name: "Aqua Tail",
		pp: 16,
		priority: 0,
		critRatio: 2,
		flags: { contact: 1, sweep: 1, protect: 1, metronome: 1, mirror: 1 },
		onHit(target, source, move) {
		    if ((target.hasAbility && target.hasAbility('bubblefoam')) || target.status === 'bubbleblight') {
				if (target.addVolatile('tripped')) { this.add('-start', target, 'tripped'); }
				return;
			}
		    const battle = source.battle;
		    const targetAction = battle.queue.willMove(target);
			let targetPriority = 0;
			if (targetAction && targetAction.move) { targetPriority = battle.dex.moves.get(targetAction.move.id).priority || 0; }
			const userMovePriority = move.priority || 0;
			if (targetPriority < userMovePriority) { if (target.addVolatile('tripped')) { this.add('-start', target, 'tripped'); } }
		},
		secondary: { chance: 20, status: 'bubbleblight', },
		desc: "20% chance to inflict Bubbleblight on target; SWEEP: If target's selected move has lower priority than this move, Trip them",
		shortDesc: "20% Bubbleblight; SWEEP: If target's selected move has lower priority than this move, Trip them",
		target: "normal",
	},
	armthrust: {
		num: 292,
		accuracy: 100,
		basePower: 30,
		type: "Fighting",
		category: "Physical",
		name: "Arm Thrust",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, metronome: 1, mirror: 1 },
		multihit: [2, 5],
		secondary: null,
		desc: "Hits 2-5 times [4-5 times with Loaded Dice]",
		shortDesc: "Hits 2-5 times [4-5 times with Loaded Dice]",
		target: "normal",
	},
	assurance: {
		num: 372,
		accuracy: 100,
		basePower: 60,
		basePowerCallback(pokemon, target, move) {
			if (target.hurtThisTurn) {
				this.debug('BP doubled on damaged target');
				return move.basePower * 2;
			}
			return move.basePower;
		},
		type: "Dark",
		category: "Physical",
		name: "Assurance",
		pp: 20,
		priority: 0,
		critRatio: 5,
		flags: { contact: 1, protect: 1, metronome: 1, mirror: 1 },
		secondary: null,
		desc: "Power doubles if target has already taken damage this turn",
		shortDesc: "2x power if target has taken damage this turn",
		target: "normal",
	},
	astonish: {
		num: 310,
		accuracy: 100,
		basePower: 45,
		type: "Ghost",
		category: "Physical",
		name: "Astonish",
		pp: 24,
		priority: 0,
		critRatio: 5,
		flags: { contact: 1, protect: 1, metronome: 1, mirror: 1 },
		secondary: { chance: 40, volatileStatus: 'flinch', },
		desc: "40% chance to Flinch target",
		shortDesc: "40% Flinch",
		target: "normal",
	},
	attackorder: {
		num: 454,
		accuracy: 100,
		basePower: 100,
		type: "Bug",
		category: "Physical",
		name: "Attack Order",
		pp: 16,
		priority: 0,
		critRatio: 8,
		flags: { protect: 1, metronome: 1, mirror: 1, nosketch: 1, },
		onPrepareHit(target, source, move) {
			// Check if ally is a Bug type
			const ally = source.side.active.find(a => a && a !== source);
			if (ally && ally.hasType('Bug')) {
				// Store the ally's attack stat to use in damage calculation
				source.addVolatile('attackorder');
				source.volatiles['attackorder'].allyAttack = ally.getStat('atk', false, true);
			}
		},
		condition: {
			duration: 1,
			onModifyAtk(atk, pokemon) { if (this.effectState.allyAttack) { return this.effectState.allyAttack; } },
		},
		secondary: null,
		desc: "If Ally is a Bug type, uses their Attack stat in damage calc",
		shortDesc: "If Ally is a Bug type, uses their Attack stat in damage calc",
		target: "normal",
	},
	avalanche: {
		num: 419,
		accuracy: 100,
		basePower: 60,
		basePowerCallback(pokemon, target, move) {
			let bp = move.basePower;
			if (pokemon.battle.field.isWeather('snowscape')) { bp = 90; }
			const wasHit = pokemon.attackedBy.some(p => p.damage > 0 && p.thisTurn);
			if (wasHit) {
				bp *= 2;
				move.critRatio = 6;
			}
			return bp;
		},
		type: "Ice",
		category: "Physical",
		name: "Avalanche",
		pp: 12,
		priority: -3,
		critRatio: 2,
		flags: { sweep: 1, protect: 1, metronome: 1, mirror: 1 },
        onModifyMove(move, pokemon, target) {
            if (pokemon.battle.field.isWeather('snowscape')) { move.target = 'allAdjacentFoes'; } 
			else { move.target = 'normal'; }
        },
		onHit(target, source, move) {
		    if ((target.hasAbility && target.hasAbility('bubblefoam')) || target.status === 'bubbleblight') {
				if (target.addVolatile('tripped')) { this.add('-start', target, 'tripped'); }
				return;
			}
		    const battle = source.battle;
		    const targetAction = battle.queue.willMove(target);
			let targetPriority = 0;
			if (targetAction && targetAction.move) { targetPriority = battle.dex.moves.get(targetAction.move.id).priority || 0; }
			const userMovePriority = move.priority || 0;
			if (targetPriority < userMovePriority) { if (target.addVolatile('tripped')) { this.add('-start', target, 'tripped'); } }
		},
		secondary: null,
		desc: "-3 priority. Under Snow, 90BP and becomes a spread move. If damaged earlier in the turn, 2x power and +2 Crit Ratio. SWEEP: If target's selected move has lower priority than this move, Trip them",
		shortDesc: "-3 priority. Under Snow, 90BP and becomes a spread move. If damaged earlier in the turn, 2x power and +2 Crit Ratio; SWEEP: If target's selected move has lower priority than this move, Trip them",
        target: "normal",
	},
	axekick: {
		num: 853,
		accuracy: 95,
		basePower: 120,
		type: "Fighting",
		category: "Physical",
		name: "Axe Kick",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, crush: 1, kick: 1, protect: 1, metronome: 1, mirror: 1 },
		self: {volatileStatus: 'spent',},
		secondary: { chance: 20, volatileStatus: 'confusion', },
		desc: "20% chance to Confuse target. Until user's next action, they are Spent: they take 2x incoming damage, and moves that target them are perfectly accurate",
		shortDesc: "20% Confuse. Spent until next action",
	    target: "normal",
	},
	barbbarrage: {
		num: 839,
		accuracy: 100,
		basePower: 60,
		type: "Poison",
		category: "Physical",
		name: "Barb Barrage",
		pp: 20,
		priority: 0,
		critRatio: 5,
		flags: { pierce: 1, protect: 1, metronome: 1, mirror: 1 },
		pierce: [1, 6],
		onBasePower(basePower, pokemon, target) { if (target.status === 'psn' || target.status === 'tox') { return this.chainModify(2); } },
		secondary: { chance: 50, status: 'psn', },
		desc: "50% chance to Poison target. 2x power if target is Poisoned or Toxic Poisoned; PIERCE: Breaks through protection effects, dealing 1/6 the usual damage",
		shortDesc: "50% Poison. 2x power if target is Poisoned or Toxic Poisoned",
		target: "normal",
	},
	barrage: {
		num: 140,
		accuracy: 90,
		basePower: 28,
		type: "Grass",
		category: "Physical",
		name: "Barrage",
		pp: 20,
		priority: 0,
		critRatio: 4,
		overrideOffensiveStat: 'spa',
		flags: { bomb: 1, bullet: 1, protect: 1, mirror: 1, metronome: 1 },
		multihit: 6,
		multiaccuracy: true,
		secondary: null,
		desc: "Hits 6 times. Uses the user's Special Attack stat in damage calc",
		shortDesc: "Hits 6 times. Uses user's Sp. Atk",
		target: "normal",
	},
	beakblast: {
		num: 690,
		accuracy: 100,
		basePower: 120,
		type: "Flying",
		category: "Physical",
		name: "Beak Blast",
		pp: 20,
		priority: -2,
		critRatio: 4,
		flags: { beam: 1, bullet: 1, protect: 1, failmefirst: 1, nosleeptalk: 1, noassist: 1, failcopycat: 1, failinstruct: 1, nosketch: 1, },
		priorityChargeCallback(pokemon) { pokemon.addVolatile('beakblast'); },
		// Unlike Focus Punch/Shell Trap, Beak Blast had no gate at all tying its execution to the
		// volatile - nothing stopped it from firing even if something (Mega Punch) interrupted it.
		beforeMoveCallback(pokemon) {
			if (pokemon.volatiles['beakblast']?.interrupted) {
				this.add('cant', pokemon, 'Beak Blast', 'Beak Blast');
				return true;
			}
		},
		condition: {
			duration: 1,
			onStart(pokemon) { this.add('-singleturn', pokemon, 'move: Beak Blast'); },
			onHit(target, source, move) { if (this.checkMoveMakesContact(move, source, target)) { source.trySetStatus('brn', target); } },
		},
		// FIXME: onMoveAborted(pokemon) {pokemon.removeVolatile('beakblast')},
		onAfterMove(pokemon) { pokemon.removeVolatile('beakblast'); },
		secondary: null,
		desc: "-2 priority. Starts charging at start of turn. Burns attackers on contact during charge",
		shortDesc: "-2 priority. Starts charging at start of turn. Burns on contact during charge",
		target: "normal",
	},
	beatup: {
		num: 251,
		accuracy: 100,
		basePower: 0,
		basePowerCallback(pokemon, target, move) {
			const ally = move.allies!.shift()!;
			let bp;
			// First hit: use user's actual attack
			if (move.hit === 1) {
				const userAtk = pokemon.getStat('atk', false, true);
				bp = 5 + Math.floor(userAtk / 10);
				this.debug(`BP for ${pokemon.name} (user) hit: ${bp} (ATK: ${userAtk})`);
			}
			// Second hit: use actual attack of the active ally on the field
			else if (move.hit === 2) {
				const activeAlly = pokemon.side.active.find(a => a && a !== pokemon && !a.fainted && !a.status);
				if (activeAlly) {
					const allyAtk = activeAlly.getStat('atk', false, true);
					bp = 5 + Math.floor(allyAtk / 10);
					this.debug(`BP for ${activeAlly.name} (active ally) hit: ${bp} (ATK: ${allyAtk})`);
				} else {
					const setSpecies = this.dex.species.get(ally.set.species);
					bp = 5 + Math.floor(setSpecies.baseStats.atk / 10);
					this.debug(`BP for ${setSpecies.name} hit: ${bp} (base ATK)`);
				}
			}
			// Subsequent hits: use base attack of healthy party members
			else {
				const setSpecies = this.dex.species.get(ally.set.species);
				bp = 5 + Math.floor(setSpecies.baseStats.atk / 10);
				this.debug(`BP for ${setSpecies.name} hit: ${bp} (base ATK)`);
			}
			// Only first hit makes contact
			if (move.hit > 1 && move.flags['contact']) { delete move.flags['contact']; }
			return bp;
		},
		type: "Dark",
		category: "Physical",
		name: "Beat Up",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, allyanim: 1, metronome: 1 },
		onModifyMove(move, pokemon) {
			move.allies = pokemon.side.pokemon.filter(ally => ally === pokemon || !ally.fainted && !ally.status);
			move.multihit = move.allies.length;
		},
		secondary: null,
		desc: "Hits once for each unfainted, non-statused Pokemon on user's side, including user. Only the 1st hit makes contact",
		shortDesc: "Hits 1 time per unfainted, non-statused ally",
		target: "normal",
	},
	behemothbash: {
		num: 782,
		accuracy: 100,
		basePower: 110,
		type: "Steel",
		category: "Physical",
		name: "Behemoth Bash",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, crash: 1, weapon: 1, failcopycat: 1, failmimic: 1, protect: 1, mirror: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 12 : 24)), source, source, this.dex.conditions.get('Behemoth Bash')); },
		weaponmove: true,
		weaponDamage: 27,
		secondary: null,
		onEffectiveness(typeMod, target, type) { if (type === 'Steel') return 0; },
		onBasePower(basePower, attacker, defender, move) {
			const height = defender.getHeightm?.();
			if (height && height >= 2.5) { return this.chainModify(1.5); }
		},
		desc: "1.5x power if target's Height≥2.5m. Hits Steel neutrally; CRASH: User takes 1/24HP as damage when this move misses or is blocked",
		shortDesc: "1.5x power if target's Height≥2.5m. Hits Steel neutrally; CRASH: User takes 1/24HP as damage when this move misses or is blocked",
		target: "normal",
	},
	behemothblade: {
		num: 781,
		accuracy: 100,
		basePower: 110,
		type: "Steel",
		category: "Physical",
		name: "Behemoth Blade",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, slicing: 1, weapon: 1, failcopycat: 1, failmimic: 1, protect: 1, mirror: 1 },
		weaponmove: true,
		weaponDamage: 27,
		secondary: null,
		onBasePower(basePower, attacker, defender, move) {
			const height = defender.getHeightm?.();
			if (height && height >= 2.5) { return this.chainModify(1.5); }
		},
		desc: "1.5x power if target's Height≥2.5m",
		shortDesc: "1.5x power if target's Height≥2.5m",
		target: "normal",
	},
	bind: {
		num: 20,
		accuracy: 85,
		basePower: 35,
		type: "Normal",
		category: "Physical",
		name: "Bind",
		pp: 24,
		priority: 0,
		critRatio: 4,
		flags: { binding: 1, contact: 1, protect: 1, mirror: 1, metronome: 1 },
		volatileStatus: 'partiallytrapped',
		secondary: null,
		desc: "BINDING: For 5 turns, traps target, grounds fliers, and deals 1/8HP [1/6HP with Grip Claw, 1/5HP with Binding Band] at the end of each turn",
		shortDesc: "Inflicts Bind",
		target: "normal",
	},
	bite: {
		num: 44,
		accuracy: 100,
		basePower: 60,
		type: "Dark",
		category: "Physical",
		name: "Bite",
		pp: 40,
		priority: 0,
		critRatio: 5,
		flags: { bite: 1, contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 30, volatileStatus: 'flinch', },
		desc: "30% chance to Flinch target",
		shortDesc: "30% Flinch",
		target: "normal",
	},
	bitterblade: {
		num: 891,
		accuracy: 100,
		basePower: 90,
		type: "Fire",
		category: "Physical",
		name: "Bitter Blade",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, drain: 1, slicing: 1, protect: 1, mirror: 1, heal: 1, metronome: 1 },
		drain: [1, 2],
		secondary: null,
		desc: "User recovers 50% of the damage dealt",
		shortDesc: "User recovers 50% of damage dealt",
		target: "normal",
	},
	blazekick: {
		num: 299,
		accuracy: 90,
		basePower: 85,
		type: "Fire",
		category: "Physical",
		name: "Blaze Kick",
		pp: 12,
		priority: 0,
		critRatio: 7,
		flags: { contact: 1, kick: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 10, status: 'brn', },
		desc: "10% chance to Burn target",
		shortDesc: "10% Burn",
		target: "normal",
	},
	blazingtorque: {
		num: 896,
		accuracy: 100,
		basePower: 80,
		type: "Fire",
		category: "Physical",
		name: "Blazing Torque",
		pp: 24,
		priority: 0,
		critRatio: 4,
		flags: { crash: 1, protect: 1, failencore: 1, failmefirst: 1, nosleeptalk: 1, noassist: 1, failcopycat: 1, failmimic: 1, nosketch: 1,},
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 8 : 16)), source, source, this.dex.conditions.get('Blazing Torque')); },
		secondary: { chance: 30, status: 'brn', },
		desc: "30% chance to Burn target; CRASH: User takes 1/16HP as damage when this move misses or is blocked",
		shortDesc: "30% Burn; CRASH: User takes 1/16HP as damage when this move misses or is blocked",
		target: "normal",
	},
	bodypress: {
		num: 776,
		accuracy: 100,
		basePower: 80,
		type: "Fighting",
		category: "Physical",
		name: "Body Press",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, crush: 1, protect: 1, mirror: 1 },
		overrideOffensiveStat: 'def',
		secondary: null,
		desc: "Damage is calculated using user's Defense stat as the attacking stat instead of Attack. Since DEF is treated as ATK for this, ATK nerfs also nerf this move",
		shortDesc: "Uses user's Defense stat as attack",
		target: "normal",
	},
	bodyslam: {
		num: 34,
		accuracy: 100,
		basePower: 85,
		type: "Normal",
		category: "Physical",
		name: "Body Slam",
		pp: 16,
		priority: 0,
		critRatio: 3,
		flags: { contact: 1, crush: 1, protect: 1, mirror: 1, nonsky: 1, metronome: 1 },
		secondary: { chance: 30, status: 'par', },
		desc: "30% chance to Paralyze target",
		shortDesc: "30% Paralyze",
		target: "normal",
	},
	boltstrike: {
		num: 550,
		accuracy: 90,
		basePower: 140,
		type: "Electric",
		category: "Physical",
		name: "Bolt Strike",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, crash: 1, protect: 1, mirror: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 8 : 16)), source, source, this.dex.conditions.get('Bolt Strike')); },
		secondary: { chance: 25, status: 'par', },
		desc: "25% chance to Paralyze target; CRASH: User takes 1/16HP as damage when this move misses or is blocked",
		shortDesc: "25% Paralyze; CRASH: User takes 1/16HP as damage when this move misses or is blocked",
		target: "normal",
	},
	boneclub: {
		num: 125,
		accuracy: 100,
		basePower: 65,
		type: "Ground",
		category: "Physical",
		name: "Bone Club",
		pp: 24,
		priority: 0,
		critRatio: 4,
		flags: { weapon: 1, infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		weaponmove: true,
		weaponDamage: 1,
		secondary: { chance: 30, volatileStatus: 'flinch', },
		desc: "30% chance to Flinch target",
		shortDesc: "30% Flinch",
		target: "normal",
	},
	bonerush: {
		num: 198,
		accuracy: 100,
		basePower: 40,
		type: "Ground",
		category: "Physical",
		name: "Bone Rush",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { aura: 1, weapon: 1, infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		weaponmove: true,
		weaponDamage: 1,
		multihit: [2, 3],
		onTry(source) {
			if (source.species.name === 'Lucario' || source.species.baseSpecies === 'Lucario') {
				if (source.status === 'aura') { source.clearStatus(); }
				source.setStatus('aura', source, {
					auraAbility: 'weaponconjuration',
					auraName: 'Weapon Conjuration',
					auraDuration: 4,
				} as any);
			}
		},
		secondary: null,
		desc: "Hits 2-3 times. Lucario: sets Weapon Conjuration aura for 3 turns",
		shortDesc: "Hits 2-3 times. Lucario: sets Weapon Conjuration aura for 3 turns",
		target: "normal",
	},
	bonemerang: {
		num: 155,
		accuracy: 100,
		basePower: 50,
		type: "Ground",
		category: "Physical",
		name: "Bonemerang",
		pp: 32,
		priority: 0,
		critRatio: 4,
		flags: { throw: 1, weapon: 1, infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		weaponmove: true,
		weaponDamage: 1,
		multihit: [2, 3],
		secondary: null,
		desc: "Hits 2-3 times. 50/50 odds",
		shortDesc: "Hits 2-3 times",
		target: "normal",
	},
	bounce: {
		num: 340,
		accuracy: 95,
		basePower: 105,
		type: "Flying",
		category: "Physical",
		name: "Bounce",
		pp: 8,
		priority: 0,
		critRatio: 4,
		flags: { airborne: 1, contact: 1, charge: 1, protect: 1, mirror: 1, gravity: 1, distance: 1, metronome: 1, nosleeptalk: 1, noassist: 1, failinstruct: 1,},
		onTryMove(attacker, defender, move) {
			if (attacker.removeVolatile(move.id)) { return; }
			this.add('-prepare', attacker, move.name);
			if (!this.runEvent('ChargeMove', attacker, defender, move)) { return; }
			attacker.addVolatile('twoturnmove', defender);
			return null;
		},
		condition: {
			duration: 2,
			onInvulnerability(target, source, move) {
				if (target.hasSkyHighBypassAbility(source)) return;
				if (['gust', 'twister', 'skyuppercut', 'thunder', 'hurricane', 'smackdown', 'thousandarrows'].includes(move.id)) { return; }
				return false;
			},
			onSourceBasePower(basePower, target, source, move) { if (move.id === 'gust' || move.id === 'twister') { return this.chainModify(2); } },
		},
		secondary: { chance: 30, status: 'par', },
		desc: "Flies up turn 1, attacks on turn 2. 30% chance to Paralyze target; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball",
		shortDesc: "Flies up turn 1. Hits turn 2. 30% Paralyze; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball",
		target: "normal",
	},
	branchpoke: {
		num: 785,
		accuracy: 100,
		basePower: 40,
		type: "Grass",
		category: "Physical",
		name: "Branch Poke",
		pp: 40,
		priority: 0,
		critRatio: 2,
		flags: { weapon: 1, protect: 1, mirror: 1 },
		weaponmove: true,
		weaponDamage: 1,
		secondary: null,
		desc: "",
		shortDesc: "",
		target: "normal",
	},
	branchstab: {
		num: 1200,
		accuracy: 95,
		basePower: 55,
		type: "Grass",
		category: "Physical",
		name: "Branch Stab",
		pp: 12,
		priority: 0,
		critRatio: 3,
		flags: { weapon: 1, protect: 1, mirror: 1 },
		weaponmove: true,
		weaponDamage: 2,
		multihit: 2,
		secondary: null,
		desc: "Hits twice in one turn",
		shortDesc: "Hits 2 times",
		target: "normal",
	},
	bravebird: {
		num: 413,
		accuracy: 100,
		basePower: 120,
		type: "Flying",
		category: "Physical",
		name: "Brave Bird",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { airborne: 1, contact: 1, crash: 1, protect: 1, mirror: 1, gravity: 1, distance: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 8 : 16)), source, source, this.dex.conditions.get('Brave Bird')); },
		recoil: [33, 100],
		secondary: null,
		desc: "User takes 1/3 recoil damage [In Indigo Starstorm, this includes damage that would have been dealt had the target not reached 0HP first]; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball; CRASH: User takes 1/16HP as damage when this move misses or is blocked",
		shortDesc: "1/3 recoil; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball; CRASH: User takes 1/16HP as damage when this move misses or is blocked",
		target: "normal",
	},
	breakingswipe: {
		num: 784,
		accuracy: 100,
		basePower: 75,
		type: "Dragon",
		category: "Physical",
		name: "Breaking Swipe",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, sweep: 1, protect: 1, mirror: 1 },
		secondary: { chance: 100, boosts: {atk: -1,}, },
		onHit(target, source, move) {
		    if ((target.hasAbility && target.hasAbility('bubblefoam')) || target.status === 'bubbleblight') {
				if (target.addVolatile('tripped')) { this.add('-start', target, 'tripped'); }
				return;
			}
		    const battle = source.battle;
		    const targetAction = battle.queue.willMove(target);
			let targetPriority = 0;
			if (targetAction && targetAction.move) { targetPriority = battle.dex.moves.get(targetAction.move.id).priority || 0; }
			const userMovePriority = move.priority || 0;
			if (targetPriority < userMovePriority) { if (target.addVolatile('tripped')) { this.add('-start', target, 'tripped'); } }
		},
		desc: "100% chance to lower target's Attack [-1 stage]; SWEEP: If target's selected move has lower priority than this move, Trip them",
		shortDesc: "-1 Attack: Target; SWEEP: If target's selected move has lower priority than this move, Trip them",
		target: "allAdjacentFoes",
	},
	brickbreak: {
		num: 280,
		accuracy: 100,
		basePower: 75,
		type: "Fighting",
		category: "Physical",
		name: "Brick Break",
		pp: 20,
		priority: 0,
		critRatio: 5,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		onTryHit(pokemon) { // will shatter screens through sub, before you hit
			pokemon.side.removeSideCondition('reflect');
			pokemon.side.removeSideCondition('lightscreen');
			pokemon.side.removeSideCondition('auroraveil');
		},
		secondary: null,
		desc: "Destroys screens (Reflect, Light Screen, Aurora Veil) before attacking",
		shortDesc: "Breaks screens",
		target: "normal",
	},
	brutalswing: {
		num: 693,
		accuracy: 100,
		basePower: 60,
		type: "Dark",
		category: "Physical",
		name: "Brutal Swing",
		pp: 28,
		priority: 0,
		critRatio: 6,
		flags: { contact: 1, spin: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "",
		shortDesc: "",
		target: "allAdjacent",
	},
	bugbite: {
		num: 450,
		accuracy: 100,
		basePower: 60,
		type: "Bug",
		category: "Physical",
		name: "Bug Bite",
		pp: 24,
		priority: 0,
		critRatio: 4,
		flags: { bite: 1, contact: 1, protect: 1, mirror: 1, metronome: 1 },
		onHit(target, source, move) {
			const item = target.getItem();
			const berryState = { ...target.itemState };
			if (source.hp && item.isBerry && target.takeItem(source)) {
				this.add('-enditem', target, item.name, '[from] stealeat', '[move] Bug Bite', `[of] ${source}`);
				if (this.singleEvent('Eat', item, berryState, source, source, move)) {
					this.runEvent('EatItem', source, source, move, item);
					if (item.id === 'leppaberry') target.staleness = 'external';
				}
				if (item.onEat) {
					source.markBerryEaten(item);
				}
			}
		},
		secondary: null,
		desc: "If target is holding a berry, eat it after damage calculations",
		shortDesc: "Eats the target's held berry",
		target: "normal",
	},
	bulldoze: {
		num: 523,
		accuracy: 100,
		basePower: 60,
		type: "Ground",
		category: "Physical",
		name: "Bulldoze",
		pp: 28,
		priority: 0,
		critRatio: 3,
		flags: { protect: 1, mirror: 1, nonsky: 1, metronome: 1 },
		secondary: { chance: 100, boosts: { spe: -1 },},
		desc: "Lowers the target's Speed [-1 stage]",
		shortDesc: "-1 Speed: Target",
		target: "allAdjacent",
	},
	bulletpunch: {
		num: 418,
		accuracy: 100,
		basePower: 40,
		type: "Steel",
		category: "Physical",
		name: "Bullet Punch",
		pp: 30,
		priority: 1,
		critRatio: 4,
		flags: { contact: 1, punch: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "+1 priority",
		shortDesc: "+1 priority",
		target: "normal",
	},
	bulletseed: {
		num: 331,
		accuracy: 100,
		basePower: 25,
		type: "Grass",
		category: "Physical",
		name: "Bullet Seed",
		pp: 30,
		priority: 0,
		critRatio: 4,
		flags: { bullet: 1, protect: 1, mirror: 1, metronome: 1 },
		multihit: [2, 5],
		secondary: null,
		desc: "Hits 2-5 times [4-5 times with Loaded Dice]",
		shortDesc: "Hits 2-5 times [4-5 times with Loaded Dice]",
		target: "normal",
	},
	ceaselessedge: {
		num: 845,
		accuracy: 90,
		basePower: 65,
		type: "Dark",
		category: "Physical",
		name: "Ceaseless Edge",
		pp: 32,
		priority: 0,
		critRatio: 5,
		flags: { contact: 1, slicing: 1, protect: 1, mirror: 1, metronome: 1 },
		onAfterHit(target, source, move) {
			if (!move.hasSheerForce && source.hp) {
				for (const side of source.side.foeSidesWithConditions()) {
					side.addSideCondition('spikes');
				}
			}
		},
		onAfterSubDamage(damage, target, source, move) {
			if (!move.hasSheerForce && source.hp) {
				for (const side of source.side.foeSidesWithConditions()) {
					side.addSideCondition('spikes');
				}
			}
		},
		secondary: {}, // Sheer Force-boosted
		target: "normal",
	},
	chomp: {
		num: 12018,
		accuracy: 100,
		basePower: 80,
		type: "Dragon",
		category: "Physical",
		name: "Chomp",
		pp: 20,
		priority: 0,
		critRatio: 6,
		flags: { bite: 1, contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondaries: [
		   { chance: 20, status: 'dragonblight', },
		   { chance: 10, volatileStatus: 'flinch',},
		   { chance: 5, self: { status: 'dragonblight' }, },
	   ],
		desc: "20% chance to Dragonblight target, 10% chance to Flinch target, 5% chance to self-inflict Dragonblight",
		shortDesc: "20% Dragonblight, 10% Flinch, 5% Self-inflict Dragonblight",
		target: "normal",
	},
	chistrike: {
		num: 12000,
		accuracy: 100,
		basePower: 80,
		type: "Fighting",
		category: "Physical",
		name: "Chi Strike",
		pp: 16,
		priority: 0,
		critRatio: 6,
		flags: { aura: 1, contact: 1, infusible: 1, protect: 1, mirror: 1, punch: 1, metronome: 1 },
		secondary: {
			chance: 50,
			self: {
				onHit(source) { // Clear any existing aura status before applying Indomitable Spirit
					if (source.status === 'aura') { source.clearStatus(); }
					source.setStatus('aura', source, {
						auraAbility: 'indomitablespirit',
						auraName: 'Indomitable Spirit',
						auraDuration: 4,
					} as any);
				},
			},
		},
		desc: "50% chance to apply the Indomitable Spirit Aura to the user for 4 turns",
		shortDesc: "50% Self-inflict Indomitable Spirit Aura - 4 turns",
		target: "normal",
	},
	circlethrow: {
		num: 509,
		accuracy: 95,
		basePower: 60,
		type: "Fighting",
		category: "Physical",
		name: "Circle Throw",
		pp: 20,
		priority: -4,
		critRatio: 4,
		flags: { contact: 1, launch: 1, throw: 1, protect: 1, mirror: 1, metronome: 1, noassist: 1, failcopycat: 1 },
		forceSwitch: true,
		desc: "-4 priority. Forces target to switch out",
		shortDesc: "-4 priority. Phases target out",
		target: "normal",
	},
	clamp: {
		num: 128,
		accuracy: 95,
		basePower: 50,
		type: "Water",
		category: "Physical",
		name: "Clamp",
		pp: 24,
		priority: 0,
		critRatio: 3,
		flags: { binding: 1, contact: 1, protect: 1, mirror: 1, metronome: 1 },
		volatileStatus: 'partiallytrapped',
		secondary: null,
		desc: "BINDING: For 5 turns, traps target, grounds fliers, and deals 1/8HP [1/6HP with Grip Claw, 1/5HP with Binding Band] at the end of each turn",
		shortDesc: "Inflicts Bind",
		target: "normal",
	},
	closecombat: {
		num: 370,
		accuracy: 100,
		basePower: 110,
		type: "Fighting",
		category: "Physical",
		name: "Close Combat",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		self: {boosts: {def: -1, spd: -1,},},
		secondary: null,
		desc: "Lowers user's Defense and Special Defense [-1 stage]",
		shortDesc: "-1 DEF & -1 Sp.DEF: User",
		target: "normal",
	},
	collisioncourse: {
		num: 878,
		accuracy: 100,
		basePower: 100,
		type: "Fighting",
		category: "Physical",
		name: "Collision Course",
		pp: 10,
		priority: 0,
		critRatio: 5,
		flags: { airborne: 1, crash: 1, spin: 1, contact: 1, protect: 1, mirror: 1, gravity: 1, },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 6 : 12)), source, source, this.dex.conditions.get('Collision Course')); },
		onBasePower(basePower, source, target, move) {
			if (target.runEffectiveness(move) > 0) {
				this.debug(`collision course super effective buff`);
				return this.chainModify([5461, 4096]);
			}
		},
		secondary: null,
		desc: "1.3333x power if the move is super effective; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball; CRASH: User takes 1/12HP as damage when this move misses or is blocked",
		shortDesc: "1.3333x power if super effective; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball; CRASH: User takes 1/12HP as damage when this move misses or is blocked",
		target: "normal",
	},
	combattorque: {
		num: 899,
		accuracy: 100,
		basePower: 100,
		type: "Fighting",
		category: "Physical",
		name: "Combat Torque",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { crash: 1, protect: 1, failencore: 1, failmefirst: 1, nosleeptalk: 1, noassist: 1, failcopycat: 1, failmimic: 1, nosketch: 1,},
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 6 : 12)), source, source, this.dex.conditions.get('Combat Torque')); },
		secondary: null,
		desc: "CRASH: User takes 1/12HP as damage when this move misses or is blocked",
		shortDesc: "CRASH: User takes 1/12HP as damage when this move misses or is blocked",
		target: "normal",
	},
	comeuppance: {
		num: 894,
		accuracy: 100,
		basePower: 0,
		damageCallback(pokemon) {
			const lastDamagedBy = pokemon.getLastDamagedBy(true);
			if (lastDamagedBy !== undefined) { return (lastDamagedBy.damage * 1.5) || 1; }
			return 0;
		},
		type: "Dark",
		category: "Physical",
		name: "Comeuppance",
		pp: 28,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, failmefirst: 1 },
		onTry(source) {
			const lastDamagedBy = source.getLastDamagedBy(true);
			if (!lastDamagedBy?.thisTurn) return false;
		},
		onModifyTarget(targetRelayVar, source, target, move) {
			const lastDamagedBy = source.getLastDamagedBy(true);
			if (lastDamagedBy) { targetRelayVar.target = this.getAtSlot(lastDamagedBy.slot); }
		},
		secondary: null,
		desc: "If user was hit earlier in the turn, deals 1.5x of the damage user took from target this turn",
		shortDesc: "Deals 1.5x damage taken from target",
		target: "scripted",
	},
	counter: {
		num: 68,
		accuracy: 100,
		basePower: 0,
		damageCallback(pokemon) {
			if (!pokemon.volatiles['counter']) return 0;
			return pokemon.volatiles['counter'].damage || 1;
		},
		type: "Fighting",
		category: "Physical",
		name: "Counter",
		pp: 32,
		priority: -5,
		critRatio: 0,
		guardActionCD: 2,
		flags: { contact: 1, protect: 1, failmefirst: 1, noassist: 1, failcopycat: 1 },
		beforeTurnCallback(pokemon) { pokemon.addVolatile('counter'); },
		onTry(source) {
			if (!source.volatiles['counter']) return false;
			if (source.volatiles['counter'].slot === null) return false;
		},
		condition: {
			duration: 1,
			noCopy: true,
			onStart(target, source, move) {
				this.effectState.slot = null;
				this.effectState.damage = 0;
			},
			onRedirectTargetPriority: -1,
			onRedirectTarget(target, source, source2, move) {
				if (move.id !== 'counter') return;
				if (source !== this.effectState.target || !this.effectState.slot) return;
				return this.getAtSlot(this.effectState.slot);
			},
			onDamagingHit(damage, target, source, move) {
				if (!source.isAlly(target) && this.getCategory(move) === 'Physical') {
					this.effectState.slot = source.getSlot();
					this.effectState.damage = 2 * damage;
				}
			},
		},
		secondary: null,
		desc: "-5 priority. If hit by a Physical move, return 2x the damage",
		shortDesc: "-5 priority. If hit by a Physical move, return 2x the damage",
		target: "scripted",
	},
	covet: {
		num: 343,
		accuracy: 100,
		basePower: 60,
		type: "Normal",
		category: "Physical",
		name: "Covet",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, failmefirst: 1, noassist: 1, failcopycat: 1 },
		onAfterHit(target, source, move) {
			if (source.item || source.volatiles['gem']) { return; }
			const yourItem = target.takeItem(source);
			if (!yourItem) { return; }
			if (!this.singleEvent('TakeItem', yourItem, target.itemState, source, target, move, yourItem) || !source.setItem(yourItem)) {
				target.item = yourItem.id; // bypass setItem so we don't break choicelock or anything
				return;
			}
			this.add('-item', source, yourItem, '[from] move: Covet', `[of] ${target}`);
		},
		secondary: null,
		target: "normal",
	},
	crabhammer: {
		num: 152,
		accuracy: 95,
		basePower: 100,
		type: "Water",
		category: "Physical",
		name: "Crabhammer",
		pp: 24,
		priority: 0,
		critRatio: 8,
		flags: { claw: 1, contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "",
		shortDesc: "",
		target: "normal",
	},
	crosschop: {
		num: 238,
		accuracy: 85,
		basePower: 100,
		type: "Fighting",
		category: "Physical",
		name: "Cross Chop",
		pp: 12,
		priority: 0,
		critRatio: 8,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "",
		shortDesc: "",
		target: "normal",
	},
	crosspoison: {
		num: 440,
		accuracy: 100,
		basePower: 80,
		type: "Poison",
		category: "Physical",
		name: "Cross Poison",
		pp: 20,
		priority: 0,
		critRatio: 7,
		flags: { contact: 1, claw: 1, slicing: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 10, status: 'psn', },
		onAfterMove(pokemon, target, move) { if (target.getMoveHitData(move).crit) { target.trySetStatus('tox', pokemon); } },
		desc: "10% chance to poison target. On a critical hit, 100% chance to inflict Toxic Poison instead",
		shortDesc: "10% poison. On Crit: 100% Toxic Poison",
		target: "normal",
	},
	crunch: {
		num: 242,
		accuracy: 100,
		basePower: 80,
		type: "Dark",
		category: "Physical",
		name: "Crunch",
		pp: 20,
		priority: 0,
		critRatio: 5,
		flags: { bite: 1, contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 20, boosts: { def: -1 }, },
		desc: "20% chance to lower target's Defense [-1 stage]",
		shortDesc: "20% -1 DEF: Target",
		target: "normal",
	},
	crushclaw: {
		num: 306,
		accuracy: 95,
		basePower: 95,
		type: "Normal",
		category: "Physical",
		name: "Crush Claw",
		pp: 10,
		priority: 0,
		critRatio: 5,
		flags: { claw: 1, contact: 1, crush: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 50, boosts: {def: -1,}, },
		desc: "50% chance to lower target's Defense [-1 stage]",
		shortDesc: "50% -1 DEF: Target",
		target: "normal",
	},
	crushgrip: {
		num: 462,
		accuracy: 100,
		basePower: 0,
		basePowerCallback(pokemon, target) {
		   const hp = target.hp;
		   const maxHP = target.maxhp;
			const bp = Math.floor(Math.floor((180 * (100 * Math.floor(hp * 4096 / maxHP)) + 2048 - 1) / 4096) / 100) || 1;
		   this.debug(`BP for ${hp}/${maxHP} HP: ${bp}`);
		   return bp;
		},
		type: "Normal",
		category: "Physical",
		name: "Crush Grip",
		pp: 10,
		priority: 0,
		critRatio: 5,
		flags: { contact: 1, crush: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "BP varies between 1-180 based on target's current HP",
		shortDesc: "BP varies between 1-180 based on target's current HP",
		target: "normal",
	},
	darkestlariat: {
		num: 663,
		accuracy: 100,
		basePower: 85,
		type: "Dark",
		type2: "Fighting",
		category: "Physical",
		name: "Darkest Lariat",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, spin: 1, protect: 1, mirror: 1, metronome: 1 },
		ignoreEvasion: true,
		ignoreDefensive: true,
		secondary: { chance: 20, status: 'fear', },
		desc: "Ignores target's evasion and defensive stat changes. 20% chance to Fear target",
		shortDesc: "Ignores boosts. 20% Fear",
		target: "normal",
	},
	diamondstorm: {
		num: 591,
		accuracy: 95,
		basePower: 100,
		type: "Rock",
		category: "Physical",
		name: "Diamond Storm",
		pp: 8,
		priority: 0,
		critRatio: 4,
		flags: { magic: 1, protect: 1, mirror: 1 },
		self: {
			chance: 50,
			boosts: {def: 2},
		},
		secondary: { chance: 100, sideCondition: 'magicdust', },
		desc: "50% chance to boost user's Defense [+2 stages]. Applies Magic Dust to target, removing their type immunities for 3 turns. Also extends the duration of Misty Terrain by 2 turns, every turn Magic Dust is active; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "50% +2 DEF: User. Applies Magic Dust; MAGIC",
		target: "allAdjacentFoes",
	},
	dig: {
		num: 91,
		accuracy: 100,
		basePower: 120,
		type: "Ground",
		category: "Physical",
		name: "Dig",
		pp: 20,
		priority: 0,
		critRatio: 5,
		flags: { contact: 1, charge: 1, protect: 1, mirror: 1, nonsky: 1, burrow: 1, metronome: 1, nosleeptalk: 1, noassist: 1, failinstruct: 1, },
		onTryMove(attacker, defender, move) {
			if (attacker.removeVolatile(move.id)) { return; }
			this.add('-prepare', attacker, move.name);
			if (!this.runEvent('ChargeMove', attacker, defender, move)) { return; }
			attacker.addVolatile('twoturnmove', defender);
			return null;
		},
		condition: {
			duration: 2,
			onImmunity(type, pokemon) { if (type === 'sandstorm' || type === 'hail') return false; },
			onInvulnerability(target, source, move) {
				if (['earthquake', 'surf', 'mudslide', 'whirlpool', 'avalanche'].includes(move.id)) { return; }
				return false;
			},
			onSourceModifyDamage(damage, source, target, move) { if (move.id === 'earthquake' || move.id === 'surf' || move.id === 'mudslide' || move.id === 'whirlpool' || move.id === 'avalanche') { return this.chainModify(2); } },
		},
		secondary: null,
		desc: "Burrows underground, turn 1, attacks on turn 2. Takes 2x damage from Avalanche, Earthquake, Mudslide, Surf, Whirlpool while underground",
		shortDesc: "Burrows turn 1. Hits turn 2. Takes 2x damage from Avalanche, Earthquake, Mudslide, Surf, Whirlpool while underground",
		target: "normal",
	},
	direclaw: {
		num: 827,
		accuracy: 100,
		basePower: 70,
		type: "Poison",
		category: "Physical",
		name: "Dire Claw",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { claw: 1, contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: {chance: 39,
			onHit(target, source) {
				const result = this.random(3);
				if (result === 0) { target.trySetStatus('psn', source); } 
				else if (result === 1) { target.trySetStatus('par', source); } 
				else { target.trySetStatus('drowsy', source); }
			},
		},
		desc: "39% chance to inflict Poison, Paralysis, or Drowsy status (equal odds)",
		shortDesc: "39% chance: Poison, Paralysis, or Drowsy",
		target: "normal",
	},
	dive: {
		num: 291,
		accuracy: 100,
		basePower: 120,
		type: "Water",
		category: "Physical",
		name: "Dive",
		pp: 20,
		priority: 0,
		critRatio: 3,
		flags: { contact: 1, charge: 1, protect: 1, mirror: 1, nonsky: 1, allyanim: 1, metronome: 1, nosleeptalk: 1, noassist: 1, failinstruct: 1, },
		onTryMove(attacker, defender, move) {
			if (attacker.removeVolatile(move.id)) { return; }
			if (attacker.hasAbility('gulpmissile') && attacker.species.name === 'Cramorant' && !attacker.transformed) {
				const forme = attacker.hp <= attacker.maxhp / 2 ? 'cramorantgorging' : 'cramorantgulping';
				attacker.formeChange(forme, move);
			}
			this.add('-prepare', attacker, move.name);
			if (!this.runEvent('ChargeMove', attacker, defender, move)) { return; }
			attacker.addVolatile('twoturnmove', defender);
			return null;
		},
		condition: {
			duration: 2,
			onImmunity(type, pokemon) { if (type === 'sandstorm' || type === 'hail') return false; },
			onInvulnerability(target, source, move) {
				if (['surf', 'whirlpool'].includes(move.id)) { return; }
				return false;
			},
			onSourceModifyDamage(damage, source, target, move) { if (move.id === 'surf' || move.id === 'whirlpool') { return this.chainModify(2); } },
		},
		secondary: null,
		desc: "Dives underwater turn 1, attacks on turn 2. Takes 2x damage from Surf and Whirlpool underwater",
		shortDesc: "Dives turn 1. Hits turn 2",
		target: "normal",
	},
	doubleedge: {
		num: 38,
		accuracy: 100,
		basePower: 120,
		type: "Normal",
		category: "Physical",
		name: "Double-Edge",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, crash: 1, protect: 1, mirror: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 4 : 8)), source, source, this.dex.conditions.get('Double Edge')); },
		recoil: [33, 100],
		secondary: null,
		desc: "User takes 1/3 recoil damage [In Indigo Starstorm, this includes damage that would have been dealt had the target not reached 0HP first]; CRASH: User takes 1/8HP as damage when this move misses or is blocked",
		shortDesc: "1/3 recoil; CRASH: User takes 1/8HP as damage when this move misses or is blocked",
		target: "normal",
	},
	doublehit: {
		num: 458,
		accuracy: 90,
		basePower: 55,
		type: "Normal",
		category: "Physical",
		name: "Double Hit",
		pp: 22,
		priority: 0,
		critRatio: 3,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		multihit: 2,
		secondary: null,
		desc: "Hits 2 times",
		shortDesc: "Hits 2 times",
		target: "normal",
	},
	doublekick: {
		num: 24,
		accuracy: 95,
		basePower: 48,
		type: "Fighting",
		category: "Physical",
		name: "Double Kick",
		pp: 22,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, kick: 1, protect: 1, mirror: 1, metronome: 1 },
		multihit: 2,
		secondary: null,
		desc: "Hits 2 times",
		shortDesc: "Hits 2 times",
		target: "normal",
	},
	doubleshock: {
		num: 892,
		accuracy: 100,
		basePower: 140,
		type: "Electric",
		category: "Physical",
		name: "Double Shock",
		pp: 6,
		priority: 0,
		critRatio: 2,
		flags: { contact: 1, protect: 1, mirror: 1 },
		onTryMove(pokemon, target, move) {
			if (pokemon.hasType('Electric')) return;
			this.add('-fail', pokemon, 'move: Double Shock');
			this.attrLastMove('[still]');
			return null;
		},
		self: {
			onHit(pokemon) {
				pokemon.setType(pokemon.getTypes(true).map(type => type === "Electric" ? "???" : type));
				this.add('-start', pokemon, 'typechange', pokemon.getTypes().join('/'), '[from] move: Double Shock');
			},
		},
		secondary: null,
		desc: "Removes user's Electric type after dealing damage. Fails if user is not Electric type",
		shortDesc: "Removes user's Electric type. Fails unless user is Electric type",
		target: "normal",
	},
	dragonascent: {
		num: 620,
		accuracy: 100,
		basePower: 120,
		type: "Flying",
		type2: "Dragon",
		category: "Physical",
		name: "Dragon Ascent",
		pp: 6,
		priority: 0,
		critRatio: 5,
		flags: { airborne: 1, contact: 1, protect: 1, mirror: 1, gravity: 1, distance: 1 },
		self: {boosts: {def: -1,spd: -1,},},
		desc: "Lowers user's Defense and Special Defense [-1 stage; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball]",
		shortDesc: "-1 DEF & -1 Sp.DEF: User; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball",
		target: "normal",
	},
	dragonclaw: {
		num: 337,
		accuracy: 100,
		basePower: 80,
		type: "Dragon",
		category: "Physical",
		name: "Dragon Claw",
		pp: 20,
		priority: 0,
		critRatio: 8,
		flags: { claw: 1, contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondaries: [
		   { chance: 20, status: 'dragonblight', },
		   { chance: 5, self: { status: 'dragonblight' }, },
	   ],
		desc: "20% chance to inflict Dragonblight on target. 5% chance to inflict Dragonblight on user",
		shortDesc: "20% Dragonblight, 5% self-inflict Dragonblight",
		target: "normal",
	},
	dragoncleaver: {
		num: 12027,
		accuracy: 100,
		basePower: 85,
		type: "Dragon",
		category: "Physical",
		name: "Dragon Cleaver",
		pp: 16,
		priority: 0,
		critRatio: 6,
		flags: { contact: 1, pierce: 1, slicing: 1, protect: 1, mirror: 1, metronome: 1 },
		pierce: [1, 3],
		onTryHit(pokemon) {
			// will shatter screens through sub, before you hit
			pokemon.side.removeSideCondition('reflect');
			pokemon.side.removeSideCondition('lightscreen');
			pokemon.side.removeSideCondition('auroraveil');
		},
		secondaries: [
		   { chance: 20, status: 'dragonblight', },
		   { chance: 10, self: { status: 'dragonblight' }, },
	   ],
		desc: "Destroys screens (Reflect, Light Screen, Aurora Veil) before attacking. 20% chance to inflict Dragonblight on target. 10% chance to inflict Dragonblight on user; PIERCE: Breaks through protection effects, dealing 1/3 the usual damage",
		shortDesc: "Breaks screens. 20% Dragonblight, 10% self-inflict Dragonblight; PIERCE: Breaks through protection effects, dealing 1/3 the usual damage",
		target: "normal",
	},
	dragondarts: {
		num: 751,
		accuracy: 100,
		basePower: 45,
		type: "Dragon",
		category: "Physical",
		name: "Dragon Darts",
		pp: 16,
		priority: 0,
		critRatio: 5,
		flags: { protect: 1, pierce: 1, mirror: 1, metronome: 1, noparentalbond: 1 },
		pierce: [1, 5],
		multihit: 2,
		smartTarget: true,
		secondary: null,
		desc: "Hits 2 times; PIERCE: Breaks through protection effects, dealing 1/5 the usual damage; SMART TARGET: Each hit swaps targets, between foes. if only 1 foe remains, or one of them dies during this move, all remaining hits target the remaining foe. This will avoid protecting foes",
		shortDesc: "Hits twice. Smart Target; PIERCE: Breaks through protection effects, dealing 1/5 the usual damage",
		target: "normal",
	},
	dragonhammer: {
		num: 692,
		accuracy: 100,
		basePower: 100,
		type: "Dragon",
		category: "Physical",
		name: "Dragon Hammer",
		pp: 20,
		priority: 0,
		critRatio: 6,
		flags: { crush: 1, weapon: 1, protect: 1, mirror: 1, metronome: 1 },
		secondaries: [
		   { chance: 40, status: 'dragonblight', },
		   { chance: 10, self: { status: 'dragonblight' }, },
	   ],
		desc: "40% chance to inflict Dragonblight on target. 10% chance to self-inflict Dragonblight",
		shortDesc: "40% Dragonblight. 10% self-inflict Dragonblight",
		target: "normal",
	},
	dragonrush: {
		num: 407,
		accuracy: 85,
		basePower: 115,
		type: "Dragon",
		category: "Physical",
		name: "Dragon Rush",
		pp: 16,
		priority: 0,
		critRatio: 6,
		flags: { airborne: 1, contact: 1, crash: 1, protect: 1, mirror: 1, gravity: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 6 : 12)), source, source, this.dex.conditions.get('Dragon Rush')); },
		secondaries: [
		   { chance: 30, volatileStatus: 'flinch', },
		   { chance: 20, self: { status: 'dragonblight' }, },
	   ],
		desc: "30% chance to flinch target. 20% chance to self-inflict Dragonblight; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball; CRASH: User takes 1/12HP as damage when this move misses or is blocked",
		shortDesc: "30% flinch. 20% self-inflict Dragonblight; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball; CRASH: User takes 1/12HP as damage when this move misses or is blocked",
		target: "normal",
	},
	dragontail: {
		num: 525,
		accuracy: 90,
		basePower: 60,
		type: "Dragon",
		category: "Physical",
		name: "Dragon Tail",
		pp: 20,
		priority: -6,
		critRatio: 5,
		flags: { contact: 1, launch: 1, sweep: 1, protect: 1, mirror: 1, metronome: 1, noassist: 1, failcopycat: 1 },
		forceSwitch: true,
		onHit(target, source, move) {
			if ((target.hasAbility && target.hasAbility('bubblefoam')) || target.status === 'bubbleblight') {
				if (target.addVolatile('tripped')) { this.add('-start', target, 'tripped'); }
				return;
			}
			const battle = source.battle;
			const targetAction = battle.queue.willMove(target);
			let targetPriority = 0;
			if (targetAction && targetAction.move) { targetPriority = battle.dex.moves.get(targetAction.move.id).priority || 0; }
			const userMovePriority = move.priority || 0;
			if (targetPriority < userMovePriority) { if (target.addVolatile('tripped')) { this.add('-start', target, 'tripped'); } }
		},
		desc: "-6 priority. Forces target to switch out. SWEEP: If target's selected move has lower priority than this move, Trip them",
		shortDesc: "-6 priority. Phases target out; SWEEP: If target's selected move has lower priority than this move, Trip them",
		target: "normal",
	},
	drainpunch: {
		num: 409,
		accuracy: 100,
		basePower: 75,
		type: "Fighting",
		category: "Physical",
		name: "Drain Punch",
		pp: 20,
		priority: 0,
		critRatio: 2,
		flags: { contact: 1, drain: 1, heal: 1, punch: 1, protect: 1, mirror: 1, metronome: 1 },
		drain: [1, 2],
		secondary: null,
		desc: "User recovers 50% of the damage dealt",
		shortDesc: "User recovers 50% of damage dealt",
		target: "normal",
	},
	drillpeck: {
		num: 65,
		accuracy: 100,
		basePower: 80,
		type: "Flying",
		category: "Physical",
		name: "Drill Peck",
		pp: 20,
		priority: 0,
		critRatio: 8,
		flags: { contact: 1, pierce: 1, protect: 1, mirror: 1, distance: 1, metronome: 1 },
		pierce: [1, 2],
		secondary: null,
		desc: "PIERCE: Breaks through protection effects, dealing 1/2 the usual damage",
		shortDesc: "PIERCE: Breaks through protection effects, dealing 1/2 the usual damage",
		target: "normal",
	},
	drillrun: {
		num: 529,
		accuracy: 95,
		basePower: 80,
		type: "Ground",
		category: "Physical",
		name: "Drill Run",
		pp: 12,
		priority: 0,
		critRatio: 7,
		flags: { contact: 1, pierce: 1, protect: 1, mirror: 1, metronome: 1 },
		pierce: [1, 4],
		secondary: null,
		desc: "PIERCE: Breaks through protection effects, dealing 1/4 the usual damage",
		shortDesc: "PIERCE: Breaks through protection effects, dealing 1/4 the usual damage",
		target: "normal",
	},
	drumbeating: {
		num: 778,
		accuracy: 100,
		basePower: 95,
		type: "Grass",
		category: "Physical",
		name: "Drum Beating",
		pp: 12,
		priority: 0,
		critRatio: 5,
		flags: { protect: 1, mirror: 1 },
		secondary: { chance: 100, boosts: { spe: -1 }, },
		desc: "100% chance to lower target's Speed [+1 stage]",
		shortDesc: "-1 Speed: Target",
		target: "normal",
	},
	dualwingbeat: {
		num: 814,
		accuracy: 90,
		basePower: 50,
		type: "Flying",
		category: "Physical",
		name: "Dual Wingbeat",
		pp: 20,
		priority: 0,
		critRatio: 3,
		flags: { contact: 1, wing: 1, protect: 1, mirror: 1, metronome: 1 },
		multihit: 2,
		secondary: null,
		desc: "Hits 2 times",
		shortDesc: "Hits 2 times",
		target: "normal",
	},
	earthquake: {
		num: 89,
		accuracy: 100,
		basePower: 100,
		type: "Ground",
		category: "Physical",
		name: "Earthquake",
		pp: 16,
		priority: 0,
		critRatio: 0,
		flags: { sweep: 1, protect: 1, mirror: 1, nonsky: 1, metronome: 1 },
		secondary: null,
		onHit(target, source, move) {
			if ((target.hasAbility && target.hasAbility('bubblefoam')) || target.status === 'bubbleblight') {
				if (target.addVolatile('tripped')) { this.add('-start', target, 'tripped'); }
				return;
			}
			const battle = source.battle;
			const targetAction = battle.queue.willMove(target);
			let targetPriority = 0;
			if (targetAction && targetAction.move) { targetPriority = battle.dex.moves.get(targetAction.move.id).priority || 0; }
			const userMovePriority = move.priority || 0;
			if (targetPriority < userMovePriority) { if (target.addVolatile('tripped')) { this.add('-start', target, 'tripped'); } }
		},
		desc: "SWEEP: If target's selected move has lower priority than this move, Trip them",
		shortDesc: "SWEEP: If target's selected move has lower priority than this move, Trip them",
		target: "allAdjacent",
	},
	endeavor: {
		num: 283,
		accuracy: 100,
		basePower: 0,
		damageCallback(pokemon, target) { return target.getUndynamaxedHP() - pokemon.hp; },
		type: "Normal",
		category: "Physical",
		name: "Endeavor",
		pp: 6,
		priority: 0,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1, noparentalbond: 1 },
		onTryImmunity(target, pokemon) { return pokemon.hp < target.hp; },
		secondary: null,
		target: "normal",
	},
	explosion: {
		num: 153,
		accuracy: 100,
		basePower: 330,
		type: "Normal",
		category: "Physical",
		name: "Explosion",
		pp: 1,
		priority: 0,
		critRatio: 15,
		flags: { protect: 1, explosive: 1, mirror: 1, metronome: 1, noparentalbond: 1 },
		selfdestruct: "always",
		secondary: null,
		desc: "User faints after use",
		shortDesc: "Kills the user",
		target: "allAdjacent",
	},
	extendopunch: {
		num: 12028,
		accuracy: 100,
		basePower: 60,
		type: "Grass",
		category: "Physical",
		name: "Extendo-Punch",
		pp: 24,
		priority: 0,
		critRatio: 3,
		flags: { protect: 1, mirror: 1, punch: 1, metronome: 1 },
		secondary: null,
		desc: "No additional effect.",
		shortDesc: "No additional effect.",
		target: "normal"
	},
	extremespeed: {
		num: 245,
		accuracy: 100,
		basePower: 80,
		type: "Normal",
		category: "Physical",
		name: "Extreme Speed",
		pp: 6,
		priority: 3,
		critRatio: 1,
		flags: { contact: 1, crash: 1, protect: 1, mirror: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 4 : 8)), source, source, this.dex.conditions.get('Extreme Speed')); },
		secondary: null,
		desc: "+3 priority; CRASH: User takes 1/8HP as damage when this move misses or is blocked",
		shortDesc: "+3 priority; CRASH: User takes 1/8HP as damage when this move misses or is blocked",
		target: "normal",
	},
	facade: {
		num: 263,
		accuracy: 100,
		basePower: 70,
		type: "Normal",
		category: "Physical",
		name: "Facade",
		pp: 12,
		priority: 0,
		critRatio: 2,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		onBasePower(basePower, pokemon) { if (pokemon.status && pokemon.status !== 'slp' && pokemon.status !== 'aura') { return this.chainModify(2); } },
		secondary: null,
		desc: "Power doubles if user has a status [other than Aura or Sleep]",
		shortDesc: "2x power if user has a status",
		target: "normal",
	},
	fakeout: {
		num: 252,
		accuracy: 100,
		basePower: 40,
		type: "Normal",
		category: "Physical",
		name: "Fake Out",
		pp: 10,
		priority: 2,
		critRatio: 2,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		onTry(source) { if (source.activeMoveActions > 1) {
				this.hint("Fake Out only works on your first turn out");
				return false;
			}
		},
		secondary: { chance: 100, volatileStatus: 'flinch', },
		desc: "+2 priority. 100% chance to Flinch target. Can only be used on the first turn user is on the field",
		shortDesc: "+2 priority. 100% Flinch. First turn only",
		target: "normal",
	},
	falsesurrender: {
		num: 793,
		accuracy: true,
		basePower: 80,
		onModifyMove(move, pokemon) {
			const wasTargeted = pokemon.attackedBy.some(entry => entry.thisTurn);
			if (!wasTargeted) {
				this.debug('False Surrender power doubled and pierce (not targeted this turn)');
				move.pierce = [1, 6];
			} 
			else if (move.pierce) { delete move.pierce; }
		},
		onBasePower(basePower, user, target, move) {
			const wasTargeted = user.attackedBy.some(entry => entry.thisTurn);
			if (!wasTargeted) {
				this.debug('False Surrender power doubled');
				return this.chainModify(2);
			}
		},
		type: "Dark",
		category: "Physical",
		name: "False Surrender",
		pp: 16,
		priority: 0,
		critRatio: 5,
		flags: { contact: 1, pierce: 1, protect: 1, mirror: 1 },
		secondary: null,
		desc: "2x power, and deals 1/6 damage thru Protect if user hasn't yet been targeted this turn",
		shortDesc: "2x power, and pierces Protect for 1/6 damage if user hasn't yet been targeted this turn",
		target: "normal",
	},
	falseswipe: {
		num: 206,
		accuracy: 100,
		basePower: 100,
		type: "Normal",
		category: "Physical",
		name: "False Swipe",
		pp: 64,
		priority: 0,
		critRatio: 0,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		onDamagePriority: -20,
		onDamage(damage, target, source, effect) { if (damage >= target.hp) return target.hp - 1; },
		secondary: null,
		target: "normal",
	},
	feint: {
		num: 364,
		accuracy: 100,
		basePower: 75,
		type: "Normal",
		category: "Physical",
		name: "Feint",
		pp: 20,
		priority: 2,
		critRatio: 0,
		flags: { pierce: 1, mirror: 1, noassist: 1, failcopycat: 1 },
		breaksProtect: true,
		pierce: [1, 1],
		secondary: null,
		desc: "+2 priority. Ignores protection effects",
		shortDesc: "+2 priority. Ignores protection effects",
		target: "normal",
	},
	fellstinger: {
		num: 565,
		accuracy: 100,
		basePower: 75,
		type: "Bug",
		category: "Physical",
		name: "Fell Stinger",
		pp: 20,
		priority: 0,
		critRatio: 6,
		flags: { aura: 1, contact: 1, pierce: 1, protect: 1, mirror: 1, metronome: 1 },
		pierce: [1, 4],
		onAfterMoveSecondarySelf(pokemon, target, move) {
			if (!target || target.fainted || target.hp <= 0) {
				pokemon.setStatus('aura', pokemon, {
					auraAbility: 'fellstinger',
					auraName: 'Fell Stinger',
					auraDuration: 3,
				} as any);
			}
		},
		secondary: null,
		desc: "If this move kills target: Grants user the 'Fell Stinger' aura for 3 turns; PIERCE: Breaks through protection effects, dealing 1/4 the usual damage",
		shortDesc: "If this move kills target: Grants user the 'Fell Stinger' aura for 3 turns; PIERCE: Breaks through protection effects, dealing 1/4 the usual damage",
		target: "normal",
	},
	firefang: {
		num: 424,
		accuracy: 100,
		basePower: 65,
		type: "Fire",
		category: "Physical",
		name: "Fire Fang",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { bite: 1, contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondaries: [
			{ chance: 20, status: 'brn', }, 
			{ chance: 10, volatileStatus: 'flinch', },
		],
		desc: "20% chance to Burn target. 10% chance to flinch target",
		shortDesc: "20% Burn, 10% flinch",
		target: "normal",
	},
	firelash: {
		num: 680,
		accuracy: 100,
		basePower: 90,
		type: "Fire",
		category: "Physical",
		name: "Fire Lash",
		pp: 24,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, sweep: 1, protect: 1, mirror: 1, metronome: 1 },
		secondaries: [
			{ chance: 50, boosts: { def: -1 }, },
			{ chance: 10, status: 'brn', },
		],
		overrideOffensiveStat: 'spa',
		onHit(target, source, move) {
			if ((target.hasAbility && target.hasAbility('bubblefoam')) || target.status === 'bubbleblight') {
				if (target.addVolatile('tripped')) { this.add('-start', target, 'tripped'); }
				return;
			}
			const battle = source.battle;
			const targetAction = battle.queue.willMove(target);
			let targetPriority = 0;
			if (targetAction && targetAction.move) { targetPriority = battle.dex.moves.get(targetAction.move.id).priority || 0; }
			const userMovePriority = move.priority || 0;
			if (targetPriority < userMovePriority) { if (target.addVolatile('tripped')) { this.add('-start', target, 'tripped'); } }
		},
		desc: "Uses user's Special Attack. 50% chance to lower target's Defense [-1 stage]. 10% chance to Burn. SWEEP: If target's selected move has lower priority than this move, Trip them",
		shortDesc: "Uses Sp. Atk. 50% Def -1: Target, 10% Burn; SWEEP: If target's selected move has lower priority than this move, Trip them",
		target: "allAdjacentFoes",
	},
	firepunch: {
		num: 7,
		accuracy: 100,
		basePower: 75,
		type: "Fire",
		category: "Physical",
		name: "Fire Punch",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, punch: 1, metronome: 1 },
		secondary: { chance: 20, status: 'brn', },
		desc: "20% chance to Burn target",
		shortDesc: "20% Burn",
		target: "normal",
	},
	firstimpression: {
		num: 660,
		accuracy: 100,
		basePower: 100,
		type: "Bug",
		category: "Physical",
		name: "First Impression",
		pp: 12,
		priority: 4,
		critRatio: 5,
		flags: { contact: 1, crash: 1, protect: 1, mirror: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 8 : 16)), source, source, this.dex.conditions.get('First Impression')); },
		onTry(source) {
			if (source.activeMoveActions > 1) {
				this.hint("First Impression only works on your first turn out");
				return false;
			}
		},
		secondary: null,
		desc: "+4 priority. Can only be used on the first turn user is on the field; CRASH: User takes 1/16HP as damage when this move misses or is blocked",
		shortDesc: "+4 priority. First turn only; CRASH: User takes 1/16HP as damage when this move misses or is blocked",
		target: "normal",
	},
	flail: {
		num: 175,
		accuracy: 100,
		basePower: 0,
		basePowerCallback(pokemon) {
			const ratio = Math.max(Math.floor(pokemon.hp * 48 / pokemon.maxhp), 1);
			let bp;
			if (ratio < 2) { bp = 200; } 
			else if (ratio < 5) { bp = 150; } 
			else if (ratio < 10) { bp = 100; } 
			else if (ratio < 17) { bp = 80; } 
			else if (ratio < 33) { bp = 40; } 
			else { bp = 20; }
			this.debug(`BP: ${bp}`);
			return bp;
		},
		type: "Normal",
		category: "Physical",
		name: "Flail",
		pp: 24,
		priority: 0,
		critRatio: 2,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		target: "normal",
	},
	flamecharge: {
		num: 488,
		accuracy: 95,
		basePower: 45,
		type: "Fire",
		category: "Physical",
		name: "Flame Charge",
		pp: 12,
		priority: 0,
		critRatio: 3,
		flags: { contact: 1, crash: 1, protect: 1, mirror: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 12 : 24)), source, source, this.dex.conditions.get('Flame Charge')); },
		secondary: { chance: 100, self: {boosts: {spe: 1,},}, },
		desc: "100% chance to raise user's Speed [+1 stage]; CRASH: User takes 1/24HP as damage when this move misses or is blocked",
		shortDesc: "+1 Speed: User; CRASH: User takes 1/24HP as damage when this move misses or is blocked",
		target: "normal",
	},
	flamewheel: {
		num: 172,
		accuracy: 100,
		basePower: 75,
		type: "Fire",
		category: "Physical",
		name: "Flame Wheel",
		pp: 24,
		priority: 0,
		critRatio: 5,
		flags: { contact: 1, spin: 1, protect: 1, mirror: 1, defrost: 1, metronome: 1 },
		secondaries: [
	    	{ chance: 20, status: 'brn', },
			{ chance: 75, self: { boosts: { spe: 1 } }, },
       ],
		desc: "20% chance to Burn. 75% chance to raise user's Speed by 1",
		shortDesc: "20% Burn. 75% +1 Speed: User",
		target: "normal",
	},
	flareblitz: {
		num: 394,
		accuracy: 100,
		basePower: 120,
		type: "Fire",
		category: "Physical",
		name: "Flare Blitz",
		pp: 16,
		priority: 0,
		critRatio: 5,
		flags: { contact: 1, crash: 1, protect: 1, mirror: 1, defrost: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 5 : 10)), source, source, this.dex.conditions.get('Flare Blitz')); },
		recoil: [33, 100],
		secondary: { chance: 10, status: 'brn', },
		desc: "User takes 1/3 recoil damage [In Indigo Starstorm, this includes damage that would have been dealt had the target not reached 0HP first]. 10% chance to Burn; CRASH: User takes 1/10HP as damage when this move misses or is blocked",
		shortDesc: "1/3 recoil. 10% Burn; CRASH: User takes 1/10HP as damage when this move misses or is blocked",
		target: "normal",
	},
	fling: {
		num: 374,
		accuracy: 100,
		basePower: 0,
		type: "Dark",
		category: "Physical",
		name: "Fling",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, throw: 1, mirror: 1, allyanim: 1, metronome: 1, noparentalbond: 1 },
		onPrepareHit(target, source, move) {
			if (source.ignoringItem(true)) return false;
			const item = source.getItem();
			if (!this.singleEvent('TakeItem', item, source.itemState, source, source, move, item)) return false;
			if (!item.fling) return false;
			move.basePower = item.fling.basePower;
			this.debug(`BP: ${move.basePower}`);
			if (item.isBerry) {
				if (source.hasAbility('cudchew')) {
					// Check which ability slot has Cud Chew
					const cudChewSlot = source.ability1 === 'cudchew' ? 1 : 2;
					const abilityStateKey = cudChewSlot === 1 ? 'abilityState1' : 'abilityState2';
					this.singleEvent('EatItem', source.getAbility(cudChewSlot), source[abilityStateKey], source, source, move, item);
				}
				move.onHit = function (foe) {
					if (this.singleEvent('Eat', item, source.itemState, foe, source, move)) {
						this.runEvent('EatItem', foe, source, move, item);
						if (item.id === 'leppaberry') foe.staleness = 'external';
					}
					if (item.onEat) { foe.markBerryEaten(item); }
				};
			} else if (item.fling.effect) { move.onHit = item.fling.effect; } 
			else {
				if (!move.secondaries) move.secondaries = [];
				if (item.fling.status) { move.secondaries.push({ status: item.fling.status }); } 
				else if (item.fling.volatileStatus) { move.secondaries.push({ volatileStatus: item.fling.volatileStatus }); }
			}
			source.addVolatile('fling');
		},
		condition: {
		onUpdate(pokemon) {
			const item = pokemon.getItem();
			pokemon.setItem('');
			pokemon.lastItem = item.id;
			pokemon.usedItemThisTurn = true;
			this.add('-enditem', pokemon, item.name, '[from] move: Fling');
			this.runEvent('AfterUseItem', pokemon, null, null, item);
			pokemon.removeVolatile('fling');
			},
		},
		secondary: null,
		desc: "Throws item at target, some items give Fling a secondary effect",
		shortDesc: "Throws item at target, some items give Fling a secondary effect",
		target: "normal",
	},
	flipturn: {
		num: 812,
		accuracy: 95,
		basePower: 45,
		type: "Water",
		category: "Physical",
		name: "Flip Turn",
		pp: 16,
		priority: 0,
		critRatio: 1,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		selfSwitch: true,
		secondary: null,
		desc: "Switches user out",
		shortDesc: "Switches user out",
		target: "normal",
	},
	flowertrick: {
		num: 926,
		accuracy: true,
		basePower: 70,
		type: "Grass",
		category: "Physical",
		name: "Flower Trick",
		pp: 16,
		priority: 0,
		critRatio: 15,
		flags: { magic: 1, throw: 1, weapon: 1, protect: 1, mirror: 1},
		weaponmove: true,
		weaponDamage: 0,
		weaponDamageOnProtect: false,
		secondary: null,
		desc: "Always results in a critical hit; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "Always crits; MAGIC: Ignores Tera, reduced STAB, type immunities become resistances (neutral w/ Magic Dust)",
		target: "normal",
	},
	fly: {
		num: 19,
		accuracy: 95,
		basePower: 130,
		type: "Flying",
		category: "Physical",
		name: "Fly",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { airborne: 1, contact: 1, charge: 1, protect: 1, mirror: 1, gravity: 1, distance: 1, metronome: 1, nosleeptalk: 1, noassist: 1, failinstruct: 1, },
		onTryMove(attacker, defender, move) {
			if (attacker.removeVolatile(move.id)) { return; }
			this.add('-prepare', attacker, move.name);
			if (!this.runEvent('ChargeMove', attacker, defender, move)) { return; }
			attacker.addVolatile('twoturnmove', defender); return null; 
		},
		condition: {
			duration: 2,
			onInvulnerability(target, source, move) {
				if (target.hasSkyHighBypassAbility(source)) return;
				if (['gust', 'twister', 'skyuppercut', 'thunder', 'hurricane', 'smackdown', 'thousandarrows', 'rockthrow', 'terastarstorm'].includes(move.id)) { return; }
				if (move.flags['airborne'])  { return; }
				return false;
			},
			onSourceModifyDamage(damage, source, target, move) { if (move.id === 'gust' || move.id === 'hurricane' || move.id === 'smackdown' || move.id === 'terastarstorm' || move.id === 'twister') { return this.chainModify(2); } },
		},
		secondary: null,
		desc: "Flies up turn 1, attacks on turn 2; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball",
		shortDesc: "Flies up turn 1. Hits turn 2; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball",
		target: "normal",
	},
	flyingpress: {
		num: 560,
		accuracy: 95,
		basePower: 115,
		type: "Fighting",
		type2: "Flying",
		category: "Physical",
		name: "Flying Press",
		pp: 24,
		priority: 0,
		critRatio: 5,
		flags: { airborne: 1, contact: 1, protect: 1, mirror: 1, gravity: 1, distance: 1, nonsky: 1, metronome: 1 },
		secondary: null,
		desc: "AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball",
		shortDesc: "AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball",
		target: "normal",
	},
	focuspunch: {
		num: 264,
		accuracy: 100,
		basePower: 250,
		type: "Fighting",
		category: "Physical",
		name: "Focus Punch",
		pp: 24,
		priority: -2,
		critRatio: 6,
		flags: { aura: 1, contact: 1, punch: 1, protect: 1, failmefirst: 1, nosleeptalk: 1, noassist: 1, failcopycat: 1, failinstruct: 1,},
		priorityChargeCallback(pokemon) { pokemon.addVolatile('focuspunch'); },
		beforeMoveCallback(pokemon) {
			if (pokemon.volatiles['focuspunch']?.lostFocus) {
				this.add('cant', pokemon, 'Focus Punch', 'Focus Punch');
				return true;
			}
		},
		condition: { duration: 1,
			onStart(pokemon) { this.add('-singleturn', pokemon, 'move: Focus Punch'); },
			onHit(pokemon, source, move) { if (move.category !== 'Status' && !pokemon.isChargeProtected()) { this.effectState.lostFocus = true; } },
			onTryAddVolatile(status, pokemon) { if (status.id === 'flinch') return null; },
		},
		onAfterMoveSecondarySelf(pokemon, target, move) {
			if (pokemon.status === 'aura') { pokemon.clearStatus(); }
			pokemon.setStatus('aura', target, {
				auraAbility: 'indomitablespirit',
				auraName: 'Indomitable Spirit',
				auraDuration: 4,
			} as any);
		},
		secondary: null,
		desc: "-2 priority. Focuses at start of turn. Fails if hit by a damaging move during charge. Grants Indomitable Spirit Aura on-hit.",
		shortDesc: "-2 priority. Focuses at start of turn. Fails if hit by a damaging move during charge. Grants Indomitable Spirit Aura on-hit.",
		target: "normal",
	},
	forcepalm: {
		num: 395,
		accuracy: 100,
		basePower: 75,
		type: "Fighting",
		category: "Physical",
		name: "Force Palm",
		pp: 24,
		priority: 0,
		critRatio: 5,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 30, status: 'par', },
		desc: "30% chance to Paralyze the target",
		shortDesc: "30% Paralyze",
		target: "normal",
	},
	foulplay: {
		num: 492,
		accuracy: 100,
		basePower: 95,
		type: "Dark",
		category: "Physical",
		name: "Foul Play",
		pp: 16,
		priority: 0,
		critRatio: 5,
		flags: { contact: 1, magic: 1, protect: 1, mirror: 1, metronome: 1 },
		overrideOffensivePokemon: 'target',
		secondary: null,
		desc: "Uses target's Attack stat instead of user's; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "Uses target's Attack stat instead of user's; MAGIC",
		target: "normal",
	},
	freezeshock: {
		num: 553,
		accuracy: 90,
		basePower: 140,
		type: "Ice",
		type2: "Electric",
		category: "Physical",
		name: "Freeze Shock",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, nosleeptalk: 1, failinstruct: 1, cantusetwice: 1, nosketch: 1, },
		secondaries: [
			{ chance: 30, status: 'par', },
			{ chance: 10, status: 'frz', },
		],
		desc: "10% chance to Freeze target. 30% chance to Paralyze target. Cannot use twice in a row",
		shortDesc: "10% Freeze. 30% Paralyze. Cannot use twice in a row",
		target: "normal",
	},
	frostblade: {
		num: 12025,
		accuracy: 100,
		basePower: 85,
		type: "Ice",
		category: "Physical",
		name: "Frost Blade",
		pp: 12,
		priority: 0,
		critRatio: 7,
		flags: { slicing: 1, weapon: 1, protect: 1, mirror: 1, metronome: 1 },
		onBasePower(basePower, attacker, defender, move) {
			const weather = this.field.effectiveWeather();
			this.debug(`Frost Blade weather: ${weather}`);
			this.debug(`Frost Blade starting BP: ${basePower}`);
			if (weather === 'sunnyday' || weather === 'desolateland') {
				this.debug(`Frost Blade SUN: ${basePower} -> ${basePower * 2 / 3}`);
				return basePower * 2 / 3;
			}
			if (weather === 'hail' || weather === 'snowscape') {
				this.debug(`Frost Blade SNOW: ${basePower} -> ${basePower * 1.3}`);
				return basePower * 1.3;
			}
			return basePower;
		},
		secondary: { chance: 10, status: 'frostbite',  },
		desc: "10% chance to Frostbite target. 1.3x power under Hail/Snow. 0.67x power under Sun",
		shortDesc: "10% Frostbite. 1.3x power under Hail/Snow. 0.67x power under Sun",
		target: "normal",
	},
	furyattack: {
		num: 31,
		accuracy: 85,
		basePower: 22,
		type: "Normal",
		category: "Physical",
		name: "Fury Attack",
		pp: 24,
		priority: 0,
		critRatio: 5,
		flags: { contact: 1, pierce: 1, protect: 1, mirror: 1, metronome: 1 },
		pierce: [1, 4],
		multihit: [2, 5],
		secondary: null,
		desc: "Hits 2-5 times [4-5 times with Loaded Dice]; PIERCE: Breaks through protection effects, dealing 1/4 the usual damage",
		shortDesc: "Hits 2-5 times [4-5 times with Loaded Dice]; PIERCE: Breaks through protection effects, dealing 1/4 the usual damage",
		target: "normal",
	},
	furycutter: {
		num: 210,
		accuracy: 95,
		basePower: 10,
		basePowerCallback(pokemon) { return Math.min(100, 10 + 8 * pokemon.timesAttacked); },
		type: "Bug",
		category: "Physical",
		name: "Fury Cutter",
		pp: 28,
		priority: 0,
		critRatio: 6,
		flags: { contact: 1, claw: 1, slicing: 1, protect: 1, mirror: 1, metronome: 1  },
		multihit: [2, 5],
		secondary: null,
		desc: "Hits 2-5 times [4-5 times with Loaded Dice]. Power boosts by 6 each time user is hit by a damaging move [up to 100]",
		shortDesc: "Hits 2-5 times [4-5 times with Loaded Dice]. Power ramps +6BP when user is hit",
		target: "normal",
	},
	furyswipes: {
		num: 154,
		accuracy: 90,
		basePower: 22,
		type: "Normal",
		category: "Physical",
		name: "Fury Swipes",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { claw: 1, contact: 1, protect: 1, mirror: 1, metronome: 1 },
		multihit: [2, 5],
		secondary: null,
		desc: "Hits 2-5 times [4-5 times with Loaded Dice]",
		shortDesc: "Hits 2-5 times [4-5 times with Loaded Dice]",
		target: "normal",
	},
	fusionbolt: {
		num: 559,
		accuracy: 100,
		basePower: 100,
		type: "Electric",
		category: "Physical",
		name: "Fusion Bolt",
		pp: 8,
		priority: 0,
		critRatio: 8,
		flags: { throw: 1, protect: 1, mirror: 1, metronome: 1, nosketch: 1, },
		onModifyMove(move, pokemon) {
			if (this.lastSuccessfulMoveThisTurn === 'fusionflare') {
				move.type2 = 'Fire';
				(move as any).fusionMode = true;
			} else if (this.getAllActive().some(p => p.hasAbility('turboblaze'))) {
				move.type2 = 'Fire';
				(move as any).fusionMode = true;
				(move as any).turboMode = true;
			}
		},
		onBasePower(basePower, pokemon) {
			if (this.lastSuccessfulMoveThisTurn === 'fusionflare') {
				this.debug('double power');
				return this.chainModify(2);
			} else if (this.getAllActive().some(p => p.hasAbility('turboblaze'))) {
				this.debug('turboblaze boost');
				return this.chainModify(1.2);
			}
		},
		secondary: null,
		desc: "1.2x power if Turboblaze is active, 2x power if used after Fusion Flare [These effects do NOT stack, stronger takes priority]. This move becomes an Electric/Fire move that uses [0.5 DEF + 0.5 SpDEF] in damage calc",
		shortDesc: "1.2x power if Turboblaze is active. 2x power if used after Fusion Flare. Electric/Fire, uses target's DEF and SpDEF in damage calc if either condition met",
		target: "normal",
	},
	geargrind: {
		num: 544,
		accuracy: 90,
		basePower: 45,
		type: "Steel",
		category: "Physical",
		name: "Gear Grind",
		pp: 20,
		priority: 0,
		critRatio: 6,
		flags: { contact: 1, crush: 1, spin: 1, protect: 1, mirror: 1, metronome: 1 },
		multihit: 2,
		secondary: null,
		desc: "Hits 2 times",
		shortDesc: "Hits 2 times",
		target: "normal",
	},
	gigaimpact: {
		num: 416,
		accuracy: 90,
		basePower: 200,
		type: "Normal",
		category: "Physical",
		name: "Giga Impact",
		pp: 6,
		priority: 0,
		critRatio: 9,
		flags: { contact: 1, crash: 1, recharge: 1, protect: 1, mirror: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 4 : 8)), source, source, this.dex.conditions.get('Giga Impact')); },
		self: {volatileStatus: 'mustrecharge',},
		secondary: null,
		desc: "User must recharge the turn after this move is used; CRASH: User takes 1/8HP as damage when this move misses or is blocked",
		shortDesc: "User must recharge the turn after this move is used; CRASH: User takes 1/8HP as damage when this move misses or is blocked",
		target: "normal",
	},
	gigatonhammer: {
		num: 893,
		accuracy: 100,
		basePower: 160,
		type: "Steel",
		category: "Physical",
		name: "Gigaton Hammer",
		pp: 6,
		priority: 0,
		critRatio: 5,
		flags: { crush: 1, weapon: 1, protect: 1, mirror: 1 },
		weaponmove: true,
		weaponDamage: 18,
		onEffectiveness(typeMod, target, type) { if (type === 'Steel') return 1; },
		onDisableMove(pokemon) { if (pokemon.lastMove?.id === 'gigatonhammer' || pokemon.lastMove?.id === 'gigatonblast') { pokemon.disableMove('gigatonhammer'); } },
		secondary: null,
		desc: "Super Effective vs Steel. Cannot be selected the turn after it is used",
		shortDesc: "Super Effective vs Steel. Can't be used twice in a row",
		target: "normal",
	},
	glaciallance: {
		num: 824,
		accuracy: 90,
		basePower: 120,
		type: "Ice",
		category: "Physical",
		name: "Glacial Lance",
		pp: 6,
		priority: 0,
		critRatio: 2,
		flags: { pierce: 1, protect: 1, mirror: 1 },
		pierce: [1, 5],
		secondary: null,
		desc: "PIERCE: Breaks through protection effects, dealing 1/5 the usual damage",
		shortDesc: "PIERCE: Breaks through protection effects, dealing 1/5 the usual damage",
		target: "allAdjacentFoes",
	},
	glaiverush: {
		num: 862,
		accuracy: 100,
		basePower: 120,
		type: "Dragon",
		category: "Physical",
		name: "Glaive Rush",
		pp: 6,
		priority: 0,
		critRatio: 6,
		flags: { contact: 1, crash: 1, slicing: 1, protect: 1, mirror: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 5 : 10)), source, source, this.dex.conditions.get('Glaive Rush')); },
		self: {volatileStatus: 'spent',},
		secondaries: [
		   { chance: 10, status: 'dragonblight', },
		   { chance: 10, self: { status: 'dragonblight' }, },
	   ],
		desc: "10% chance to Dragonblight target. 10% chance to self-inflict Dragonblight. Until user's next action, they are Spent: they take 2x incoming damage, and moves that target them are perfectly accurate; CRASH: User takes 1/10HP as damage when this move misses or is blocked",
		shortDesc: "10% Dragonblight. 10% self-inflict Dragonblight. Spent until next action; CRASH: User takes 1/10HP as damage when this move misses or is blocked",
		target: "normal",
	},
	grassyglide: {
		num: 803,
		accuracy: 100,
		basePower: 55,
		type: "Grass",
		category: "Physical",
		name: "Grassy Glide",
		pp: 24,
		priority: 0,
		critRatio: 3,
		flags: { contact: 1, crash: 1, protect: 1, mirror: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 12 : 24)), source, source, this.dex.conditions.get('Grassy Glide')); },
		onModifyPriority(priority, source, target, move) { if (this.field.isTerrain('grassyterrain') && source.isGroundedForTerrain()) { return priority + 1; } },
		secondary: null,
		desc: "Over Grassy Terrain, this move gains +1 priority; CRASH: User takes 1/24HP as damage when this move misses or is blocked",
		shortDesc: "+1 priority over Grassy Terrain; CRASH: User takes 1/24HP as damage when this move misses or is blocked",
		target: "normal",
	},
	gravapple: {
		num: 788,
		accuracy: 100,
		basePower: 80,
		type: "Grass",
		category: "Physical",
		name: "Grav Apple",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { infusible: 1, protect: 1, mirror: 1 },
		onBasePower(basePower) { if (this.field.getPseudoWeather('gravity')) { return this.chainModify(1.5); } },
		secondary: { chance: 100, boosts: {def: -1,}, },
		desc: "Lowers the target's Defense [-1 stage]. 1.5x power under Gravity",
		shortDesc: "-1 DEF: Target. 1.5x power under Gravity",
		target: "normal",
	},
	grudge: {
		num: 288,
		accuracy: true,
		basePower: 75,
		type: "Ghost",
		category: "Physical",
		name: "Grudge",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { bypasssub: 1, metronome: 1 },
		onHit(target) {
			let move: Move | ActiveMove | null = target.lastMove;
			if (!move) return false;
			const ppDeducted = target.deductPP(move.id, 4);
			if (!ppDeducted) return false;
			this.add("-activate", target, 'move: Spite', move.name, ppDeducted);
		},
		secondary: { chance: 30, volatileStatus: 'curse' },
		onBasePower(basePower, attacker, defender, move) { if (defender.volatiles['curse']) { return this.chainModify(2); } },
		desc: "30% chance to Curse target. 2x power if target is Cursed. Reduces the PP of target's last move by 4",
		shortDesc: "30% Curse. 2x power if target is Cursed. -4PP on target's last move",
		target: "normal",
	},
	gunkshot: {
		num: 441,
		accuracy: 85,
		basePower: 120,
		type: "Poison",
		category: "Physical",
		name: "Gunk Shot",
		pp: 8,
		priority: 0,
		critRatio: 4,
		flags: { throw: 1, infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 30, status: 'psn' },
		desc: "30% chance to Poison target",
		shortDesc: "30% Poison",
		target: "normal",
	},
	gyroball: {
		num: 360,
		accuracy: 100,
		basePower: 0,
		basePowerCallback(pokemon, target) {
			let power = Math.floor(25 * target.getStat('spe') / pokemon.getStat('spe')) + 1;
			if (!isFinite(power)) power = 1;
			if (power > 150) power = 150;
			this.debug(`BP: ${power}`);
			return power;
		},
		type: "Steel",
		category: "Physical",
		name: "Gyro Ball",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { bullet: 1, contact: 1, spin: 1, protect: 1, mirror: 1, metronome: 1,  },
		secondary: null,
		desc: "Power boosts the slower the user is compared to the target, up to 150",
		shortDesc: "Power boosts the slower the user is compared to the target",
		target: "normal",
	},
	hammerarm: {
		num: 359,
		accuracy: 95,
		basePower: 105,
		type: "Fighting",
		category: "Physical",
		name: "Hammer Arm",
		pp: 12,
		priority: 0,
		critRatio: 6,
		flags: { contact: 1, crush: 1, protect: 1, mirror: 1, punch: 1, metronome: 1 },
		self: {boosts: {spe: -1,},},
		secondary: null,
		desc: "Lowers user's Speed [-1 stage]",
		shortDesc: "-1 Speed: User",
		target: "normal",
	},
	hardpress: {
		num: 912,
		accuracy: 100,
		basePower: 0,
		basePowerCallback(pokemon, target) {
			const hp = target.hp;
			const maxHP = target.maxhp;
			const bp = Math.floor(Math.floor((200 * (200 * Math.floor(hp * 4096 / maxHP)) + 2048 - 1) / 4096) / 200) || 1;
			this.debug(`BP for ${hp}/${maxHP} HP: ${bp}`);
			return bp;
		},
		type: "Steel",
		category: "Physical",
		name: "Hard Press",
		pp: 16,
		priority: -4,
		critRatio: 5,
		flags: { contact: 1, crush: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "-4 priority. Power is 2x the target's current %HP [starts at 200BP, 100BP at 50%HP etc]",
		shortDesc: "-4 priority. Power is 2x target's current %HP",
		target: "normal",
	},
	headbutt: {
		num: 29,
		accuracy: 100,
		basePower: 70,
		type: "Normal",
		category: "Physical",
		name: "Headbutt",
		pp: 24,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, crash: 1, protect: 1, mirror: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 12 : 24)), source, source, this.dex.conditions.get('Headbutt')); },
		secondary: { chance: 30, volatileStatus: 'flinch', },
		desc: "30% chance to Flinch target; CRASH: User takes 1/24HP as damage when this move misses or is blocked",
		shortDesc: "30% Flinch; CRASH: User takes 1/24HP as damage when this move misses or is blocked",
		target: "normal",
	},
	headcharge: {
		num: 543,
		accuracy: 100,
		basePower: 120,
		type: "Normal",
		category: "Physical",
		name: "Head Charge",
		pp: 16,
		priority: 0,
		critRatio: 6,
		flags: { contact: 1, crash: 1, protect: 1, mirror: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 4 : 8)), source, source, this.dex.conditions.get('Head Charge')); },
		recoil: [1, 4],
		secondary: null,
		desc: "User takes 1/4 recoil damage  [In Indigo Starstorm, this includes damage that would have been dealt had the target not reached 0HP first]; CRASH: User takes 1/8HP as damage when this move misses or is blocked",
		shortDesc: "1/4 recoil; CRASH: User takes 1/8HP as damage when this move misses or is blocked",
		target: "normal",
	},
	headlongrush: {
		num: 838,
		accuracy: 100,
		basePower: 120,
		type: "Ground",
		category: "Physical",
		name: "Headlong Rush",
		pp: 6,
		priority: 0,
		critRatio: 3,
		flags: { contact: 1, crash: 1, protect: 1, mirror: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 3 : 6)), source, source, this.dex.conditions.get('Headlong Rush')); },
		self: {boosts: {def: -1, spd: -1,},},
		secondary: null,
		desc: "Lowers user's Defense and Special Defense [-1 stage]; CRASH: User takes 1/6HP as damage when this move misses or is blocked",
		shortDesc: "-1 DEF & -1 Sp.DEF: User; CRASH: User takes 1/6HP as damage when this move misses or is blocked",
		target: "normal",
	},
	headsmash: {
		num: 457,
		accuracy: 90,
		basePower: 150,
		type: "Rock",
		category: "Physical",
		name: "Head Smash",
		pp: 6,
		priority: 0,
		critRatio: 6,
		flags: { contact: 1, crash: 1, protect: 1, mirror: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 6 : 12)), source, source, this.dex.conditions.get('Head Smash')); },
		recoil: [1, 2],
		secondary: null,
		desc: "User takes 1/2 recoil damage [In Indigo Starstorm, this includes damage that would have been dealt had the target not reached 0HP first]; CRASH: User takes 1/12HP as damage when this move misses or is blocked",
		shortDesc: "1/2 recoil; CRASH: User takes 1/12HP as damage when this move misses or is blocked",
		target: "normal",
	},
	heatcrash: {
		num: 535,
		accuracy: 100,
		basePower: 0,
		basePowerCallback(pokemon, target) {
			const targetWeight = target.getWeight();
			const pokemonWeight = pokemon.getWeight();
			let bp;
			if (pokemonWeight >= targetWeight * 5) { bp = 120; } 
			else if (pokemonWeight >= targetWeight * 4) { bp = 100; } 
			else if (pokemonWeight >= targetWeight * 3) { bp = 80; } 
			else if (pokemonWeight >= targetWeight * 2) { bp = 60; } 
			else { bp = 40; }
			this.debug(`BP: ${bp}`);
			return bp;
		},
		type: "Fire",
		category: "Physical",
		name: "Heat Crash",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { airborne: 1, contact: 1, crash: 1, protect: 1, mirror: 1, gravity: 1, nonsky: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 8 : 16)), source, source, this.dex.conditions.get('Heat Crash')); },
		onTryHit(target, pokemon, move) {
			if (target.volatiles['dynamax']) {
				this.add('-fail', pokemon, 'Dynamax');
				this.attrLastMove('[still]');
				return null;
			}
		},
		secondary: null,
		desc: "Power boosts the heavier the user is compared to the target, up to 120; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball; CRASH: User takes 1/16HP as damage when this move misses or is blocked",
		shortDesc: "Power boosts the heavier the user is compared to the target; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball; CRASH: User takes 1/16HP as damage when this move misses or is blocked",
		target: "normal",
	},
	heavyslam: {
		num: 484,
		accuracy: 100,
		basePower: 0,
		basePowerCallback(pokemon, target) {
			const targetWeight = target.getWeight();
			const pokemonWeight = pokemon.getWeight();
			let bp;
			if (pokemonWeight >= targetWeight * 5) { bp = 120; } 
			else if (pokemonWeight >= targetWeight * 4) { bp = 100; } 
			else if (pokemonWeight >= targetWeight * 3) { bp = 80; } 
			else if (pokemonWeight >= targetWeight * 2) { bp = 60; } 
			else { bp = 40; }
			this.debug(`BP: ${bp}`);
			return bp;
		},
		type: "Steel",
		category: "Physical",
		name: "Heavy Slam",
		pp: 12,
		priority: 0,
		critRatio: 5,
		flags: { contact: 1, crush: 1, protect: 1, mirror: 1, nonsky: 1, metronome: 1 },
		onTryHit(target, pokemon, move) {
			if (target.volatiles['dynamax']) {
				this.add('-fail', pokemon, 'Dynamax');
				this.attrLastMove('[still]');
				return null;
			}
		},
		secondary: null,
		desc: "Power boosts the heavier the user is compared to the target, up to 120",
		shortDesc: "Power boosts the heavier the user is compared to the target",
		target: "normal",
	},
	highhorsepower: {
		num: 667,
		accuracy: 95,
		basePower: 95,
		type: "Ground",
		category: "Physical",
		name: "High Horsepower",
		pp: 12,
		priority: 0,
		critRatio: 1,
		flags: { contact: 1, kick: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		target: "normal",
	},
	highjumpkick: {
		num: 136,
		accuracy: 90,
		basePower: 130,
		type: "Fighting",
		category: "Physical",
		name: "High Jump Kick",
		pp: 10,
		priority: 0,
		critRatio: 5,
		flags: { airborne: 1, contact: 1, crash: 1, kick: 1, protect: 1, mirror: 1, gravity: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 1.5 : 3)), source, source, this.dex.conditions.get('High Jump Kick')); },
		secondary: null,
		desc: "AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron BallCRASH: User takes 1/3HP as damage when this move misses or is blocked",
		shortDesc: "AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron BallCRASH: User takes 1/3HP as damage when this move misses or is blocked",
		target: "normal",
	},
	holdback: {
		num: 610,
		accuracy: 100,
		basePower: 100,
		type: "Normal",
		category: "Physical",
		isNonstandard: "Unobtainable",
		name: "Hold Back",
		pp: 64,
		priority: 0,
		critRatio: 0,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		onDamagePriority: -20,
		onDamage(damage, target, source, effect) { if (damage >= target.hp) return target.hp - 1; },
		secondary: null,
		target: "normal",
	},
	hornattack: {
		num: 30,
		accuracy: 100,
		basePower: 65,
		type: "Normal",
		category: "Physical",
		name: "Horn Attack",
		pp: 24,
		priority: 0,
		critRatio: 3,
		flags: { contact: 1, pierce: 1, protect: 1, mirror: 1, metronome: 1 },
		pierce: [1, 5],
		secondary: null,
		desc: "PIERCE: Breaks through protection effects, dealing 1/5 the usual damage",
		shortDesc: "PIERCE: Breaks through protection effects, dealing 1/5 the usual damage",
		target: "normal",
	},
	hornleech: {
		num: 532,
		accuracy: 100,
		basePower: 75,
		type: "Grass",
		category: "Physical",
		name: "Horn Leech",
		pp: 24,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, drain: 1, heal: 1, protect: 1, mirror: 1, metronome: 1 },
		drain: [1, 2],
		secondary: null,
		desc: "User recovers 50% of the damage dealt",
		shortDesc: "User recovers 50% of damage dealt",
		target: "normal",
	},
	hyperdrill: {
		num: 887,
		accuracy: 100,
		basePower: 120,
		type: "Normal",
		category: "Physical",
		name: "Hyper Drill",
		pp: 6,
		priority: 0,
		critRatio: 5,
		flags: { contact: 1, pierce: 1, spin: 1, bypasssub: 1, mirror: 1 },
		breaksProtect: true,
		pierce: [1, 1],
		secondary: null,
		desc: "Ignores protection effects",
		shortDesc: "Ignores protection effects",
		target: "normal",
	},
	hyperspacefury: {
		num: 621,
		accuracy: true,
		basePower: 100,
		type: "Dark",
		category: "Physical",
		name: "Hyperspace Fury",
		pp: 6,
		priority: 0,
		critRatio: 5,
		flags: { contact: 1, pierce: 1, mirror: 1, bypasssub: 1, nosketch: 1 },
		breaksProtect: true,
		pierce: [1, 1],
		onTry(source) {
			if (source.species.name === 'Hoopa-Unbound') { return; }
			this.hint("Only a Pokemon whose form is Hoopa Unbound can use this move");
			if (source.species.name === 'Hoopa') {
				this.attrLastMove('[still]');
				this.add('-fail', source, 'move: Hyperspace Fury', '[forme]');
				return null;
			}
			this.attrLastMove('[still]');
			this.add('-fail', source, 'move: Hyperspace Fury');
			return null;
		},
		self: {boosts: {def: -1,},},
		secondary: null,
		desc: "Ignores protection effects",
		shortDesc: "Ignores protection effects",
		target: "normal",
	},
	icefang: {
		num: 423,
		accuracy: 95,
		basePower: 65,
		type: "Ice",
		category: "Physical",
		name: "Ice Fang",
		pp: 20,
		priority: 0,
		critRatio: 5,
		flags: { bite: 1, contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondaries: [
			{ chance: 20, status: 'frostbite', }, 
			{ chance: 10, volatileStatus: 'flinch', },
		],
		desc: "20% chance to Frostbite target. 10% chance to Flinch target",
		shortDesc: "20% Frostbite. 10% Flinch",
		target: "normal",
	},
	icehammer: {
		num: 665,
		accuracy: 100,
		basePower: 105,
		type: "Ice",
		category: "Physical",
		name: "Ice Hammer",
		pp: 16,
		priority: 0,
		critRatio: 5,
		flags: { crush: 1, punch: 1, weapon: 1, protect: 1, mirror: 1, metronome: 1 },
		self: {boosts: {spe: -1,},},
		secondary: { chance: 10, status: 'frostbite', },
		desc: "Lowers target's Speed [-1 stage]. 10% chance to Frostbite target",
		shortDesc: "-1 Speed: Target. 10% Frostbite",
		target: "normal",
	},
	icepunch: {
		num: 8,
		accuracy: 100,
		basePower: 75,
		type: "Ice",
		category: "Physical",
		name: "Ice Punch",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, punch: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 20, status: 'frostbite', },
		desc: "20% chance to Frostbite target",
		shortDesc: "20% Frostbite",
		target: "normal",
	},
	iceshard: {
		num: 420,
		accuracy: 100,
		basePower: 40,
		type: "Ice",
		category: "Physical",
		name: "Ice Shard",
		pp: 28,
		priority: 1,
		critRatio: 3,
		flags: { throw: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "+1 priority",
		shortDesc: "+1 priority",
		target: "normal",
	},
	icespinner: {
		num: 861,
		accuracy: 100,
		basePower: 80,
		type: "Ice",
		category: "Physical",
		name: "Ice Spinner",
		pp: 8,
		priority: 0,
		critRatio: 2,
		flags: { contact: 1, spin: 1, protect: 1, mirror: 1, metronome: 1 },
		onAfterHit(target, source) { if (source.hp) { this.field.clearTerrain(); } },
		onAfterSubDamage(damage, target, source) { if (source.hp) { this.field.clearTerrain(); } },
		secondary: null,
		desc: "Removes terrain on-hit",
		shortDesc: "Removes terrain on-hit",
		target: "normal",
	},
	iciclecrash: {
		num: 556,
		accuracy: 85,
		basePower: 85,
		type: "Ice",
		category: "Physical",
		name: "Icicle Crash",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 30, volatileStatus: 'flinch', },
		desc: "30% chance to Flinch target",
		shortDesc: "30% Flinch",
		target: "normal",
	},
	iciclespear: {
		num: 333,
		accuracy: 95,
		basePower: 25,
		type: "Ice",
		category: "Physical",
		name: "Icicle Spear",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { pierce: 1, throw: 1, protect: 1, mirror: 1, metronome: 1 },
		pierce: [1, 6],
		multihit: [2, 5],
		secondary: null,
		desc: "Hits 2-5 times [4-5 times with Loaded Dice]; PIERCE: Breaks through protection effects, dealing 1/6 the usual damage",
		shortDesc: "Hits 2-5 times [4-5 times with Loaded Dice]; PIERCE: Breaks through protection effects, dealing 1/6 the usual damage",
		target: "normal",
	},
	ironhead: {
		num: 442,
		accuracy: 100,
		basePower: 80,
		type: "Steel",
		category: "Physical",
		name: "Iron Head",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 30, volatileStatus: 'flinch', },
		desc: "30% chance to Flinch target",
		shortDesc: "30% Flinch",
		target: "normal",
	},
	irontail: {
		num: 231,
		accuracy: 75,
		basePower: 100,
		type: "Steel",
		category: "Physical",
		name: "Iron Tail",
		pp: 24,
		priority: -1,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 100, boosts: {def: -1,}, },
		desc: "-1 priority. Lowers target's Defense [-1 stage]",
		shortDesc: "-1 priority. -1 Defense: Target",
		target: "normal",
	},
	ivycudgel: {
		num: 12022,
		accuracy: 100,
		basePower: 100,
		type: "Grass",
		category: "Physical",
		name: "Ivy Cudgel",
		pp: 10,
		priority: 0,
		critRatio: 6,
		flags: { weapon: 1, protect: 1, mirror: 1 },
		weaponmove: true,
		weaponDamage: 10,
		secondary: null,
		onModifyType(move, pokemon) {
			if (pokemon.species.id === 'ogerponwellspring') move.type = 'Water';
			else if (pokemon.species.id === 'ogerponhearthflame') move.type = 'Fire';
			else if (pokemon.species.id === 'ogerponcornerstone') move.type = 'Rock';
		},
		desc: "Type changes with Ogerpon form",
		shortDesc: "Type changes with Ogerpon form",
		target: "normal",
	},
	jawlock: {
		num: 746,
		accuracy: 100,
		basePower: 85,
		type: "Dark",
		category: "Physical",
		name: "Jaw Lock",
		pp: 10,
		priority: 0,
		critRatio: 5,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1, bite: 1 },
		onHit(target, source, move) {
			source.addVolatile('trapped', target, move, 'trapper');
			target.addVolatile('trapped', source, move, 'trapper');
			target.addVolatile('bind', source, move);
		},
		secondary: null,
		desc: "Traps user and target. BINDING: For 5 turns, traps target, grounds fliers, and deals 1/8HP [1/6HP with Grip Claw, 1/5HP with Binding Band] at the end of each turn",
		shortDesc: "Traps user and target. Inflicts Bind on target",
		target: "normal",
	},
	jetpunch: {
		num: 857,
		accuracy: 100,
		basePower: 60,
		type: "Water",
		category: "Physical",
		name: "Jet Punch",
		pp: 16,
		priority: 1,
		critRatio: 2,
		flags: { contact: 1, protect: 1, mirror: 1, punch: 1 },
		secondary: null,
		desc: "+1 priority",
		shortDesc: "+1 priority",
		target: "normal",
	},
	jumpkick: {
		num: 26,
		accuracy: 95,
		basePower: 100,
		type: "Fighting",
		category: "Physical",
		name: "Jump Kick",
		pp: 12,
		priority: 0,
		critRatio: 5,
		flags: { airborne: 1, contact: 1, crash: 1, kick: 1, protect: 1, mirror: 1, gravity: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 4 : 8)), source, source, this.dex.conditions.get('Jump Kick')); },
		secondary: null,
		desc: "AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron BallCRASH: User takes 1/8HP as damage when this move misses or is blocked",
		shortDesc: "AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron BallCRASH: User takes 1/8HP as damage when this move misses or is blocked",
		target: "normal",
	},
	joust: {
		num: 12029,
		accuracy: 100,
		basePower: 95,
		basePowerCallback(pokemon, target, move) {
			let bp = move.basePower;
			const wasHit = pokemon.attackedBy.some(p => p.damage > 0 && p.thisTurn);
			if (!wasHit) { bp *= 1.5; }
			return bp;
		},
		type: "Steel",
		category: "Physical",
		name: "Joust",
		pp: 10,
		priority: 0,
		critRatio: 6,
		flags: { crash: 1, pierce: 1, weapon: 1, mirror: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 3 : 6)), source, source, this.dex.conditions.get('Joust')); },
		pierce: [1, 3],
		secondary: null,
		weaponmove: true,
		weaponDamage: 5,
		onAfterMove(pokemon, target) {
			const wasHit = pokemon.attackedBy.some(p => p.damage > 0 && p.thisTurn);
			if (wasHit) { pokemon.addVolatile('spent'); }
		},
		desc: "if user was not hit this turn: 1.5x Power. If user was hit this turn: until user's next action, they are Spent: they take 2x incoming damage, and moves that target them are perfectly accurate; CRASH: User takes 1/6HP as damage when this move misses or is blocked; PIERCE: Breaks through protection effects, dealing 1/4 the usual damage",
		shortDesc: "1.5x power if not hit this turn. Self inflicts Spent if hit this turn; CRASH: User takes 1/6HP as damage when this move misses or is blocked; PIERCE: Breaks through protection effects, dealing 1/4 the usual damage",
		target: "normal",
	},
	knockoff: {
		num: 282,
		accuracy: 100,
		basePower: 45,
		type: "Dark",
		category: "Physical",
		name: "Knock Off",
		pp: 12,
		priority: 0,
		critRatio: 2,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		onBasePower(basePower, source, target, move) {
			const item = target.getItem();
			const canRemoveItem = !!item.id && !!this.singleEvent('TakeItem', item, target.itemState, target, target, move, item);
			if (canRemoveItem || !item.id || target.maxWeaponDurability > 0) { return this.chainModify(1.5); }
		},
		onAfterHit(target, source, move) {
			if (!source.hp) return;
			const item = target.getItem();
			const canRemoveItem = !!item.id && !!this.singleEvent('TakeItem', item, target.itemState, target, target, move, item);
			if (canRemoveItem) {
				const taken = target.takeItem();
				if (taken) { this.add('-enditem', target, taken.name, '[from] move: Knock Off', `[of] ${source}`); }
				return;
			}
			if (target.maxWeaponDurability > 0) { target.damageWeapon(50); }
		},
		secondary: null,
		target: "normal",
	},
	kowtowcleave: {
		num: 869,
		accuracy: 100,
		basePower: 85,
		type: "Dark",
		category: "Physical",
		name: "Kowtow Cleave",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, slicing: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "",
		shortDesc: "",
		target: "normal",
	},
	lashout: {
		num: 808,
		accuracy: 100,
		basePower: 75,
		type: "Dark",
		category: "Physical",
		name: "Lash Out",
		pp: 12,
		priority: 0,
		critRatio: 7,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		onBasePower(basePower, source) {
			if (source.statsLoweredThisTurn) {
				this.debug('lashout buff');
				return this.chainModify(2);
			}
		},
		secondary: null,
		desc: "2x power if the user's stats were lowered earlier in the turn",
		shortDesc: "2x power if the user's stats were lowered earlier in the turn",
		target: "normal",
	},
	lastresort: {
		num: 387,
		accuracy: 100,
		basePower: 140,
		type: "Normal",
		category: "Physical",
		name: "Last Resort",
		pp: 6,
		priority: 0,
		critRatio: 3,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		onTry(source) {
			if (source.moveSlots.length < 2) return false; // Last Resort fails unless user knows at least 2 moves
			let hasLastResort = false; // User must actually have Last Resort for it to succeed
			for (const moveSlot of source.moveSlots) {
				if (moveSlot.id === 'lastresort') {
					hasLastResort = true;
					continue;
				}
				if (!moveSlot.used) return false;
			}
			return hasLastResort;
		},
		secondary: null,
		desc: "Fails unless all other moves the user knows have been used",
		shortDesc: "Fails unless all other moves the user knows have been used",
		target: "normal",
	},
	lastrespects: {
		num: 854,
		accuracy: 90,
		basePower: 50,
		basePowerCallback(pokemon, target, move) { return 50 + 30 * pokemon.side.totalFainted; },
		type: "Ghost",
		category: "Physical",
		name: "Last Respects",
		pp: 6,
		priority: 0,
		critRatio: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "+30 power for each time a party member fainted",
		shortDesc: "+30 power for each time a party member fainted",
		target: "normal",
	},
	leafage: {
		num: 670,
		accuracy: 100,
		basePower: 55,
		type: "Grass",
		category: "Physical",
		name: "Leafage",
		pp: 32,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onHit(target, source, move) {
			if (this.field.isTerrain('grassyterrain')) {
				const terrain = this.field.getPseudoWeather('grassyterrain');
				if (terrain && terrain.duration) {
					terrain.duration += 2;
					this.add('-message', `Grassy Terrain's duration was extended by 2 turns!`);
				}
			}
		},
		secondary: null,
		desc: "Extends duration of Grassy Terrain 2 turns",
		shortDesc: "+2 turns of Grassy Terrain if active",
		target: "normal",
	},
	leafblade: {
		num: 348,
		accuracy: 100,
		basePower: 90,
		type: "Grass",
		category: "Physical",
		name: "Leaf Blade",
		pp: 12,
		priority: 0,
		critRatio: 7,
		flags: { slicing: 1, weapon: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		target: "normal",
	},
	leechlife: {
		num: 141,
		accuracy: 100,
		basePower: 80,
		type: "Bug",
		category: "Physical",
		name: "Leech Life",
		pp: 24,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, drain: 1, heal: 1, protect: 1, mirror: 1, metronome: 1 },
		drain: [1, 2],
		secondary: null,
		desc: "User recovers 50% of the damage dealt",
		shortDesc: "User recovers 50% of damage dealt",
		target: "normal",
	},
	lick: {
		num: 122,
		accuracy: 100,
		basePower: 75,
		type: "Ghost",
		category: "Physical",
		name: "Lick",
		pp: 28,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 30, status: 'par', },
		desc: "30% chance to Paralyze target",
		shortDesc: "30% Paralyze",
		target: "normal",
	},
	liquidation: {
		num: 710,
		accuracy: 100,
		basePower: 85,
		type: "Water",
		category: "Physical",
		name: "Liquidation",
		pp: 12,
		priority: 0,
		critRatio: 2,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 20, status: 'bubbleblight', },
		desc: "20% chance to Bubbleblight the target",
		shortDesc: "20% Bubbleblight",
		target: "normal",
	},
	lowkick: {
		num: 67,
		accuracy: 100,
		basePower: 0,
		basePowerCallback(pokemon, target) {
			const targetWeight = target.getWeight();
			let bp;
			if (targetWeight >= 2000) { bp = 120; } 
			else if (targetWeight >= 1000) { bp = 100; } 
			else if (targetWeight >= 500) { bp = 80; } 
			else if (targetWeight >= 250) { bp = 60; } 
			else if (targetWeight >= 100) { bp = 40; } 
			else { bp = 20; }
			this.debug(`BP: ${bp}`);
			return bp;
		},
		type: "Fighting",
		category: "Physical",
		name: "Low Kick",
		pp: 32,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, kick: 1, protect: 1, mirror: 1, metronome: 1 },
		onTryHit(target, pokemon, move) {
			if (target.volatiles['dynamax']) {
				this.add('-fail', pokemon, 'Dynamax');
				this.attrLastMove('[still]');
				return null;
			}
		},
		secondary: null,
		desc: "Damage varies based on the target's weight",
		shortDesc: "Damage varies based on the target's weight",
		target: "normal",
	},
	lowsweep: {
		num: 490,
		accuracy: 100,
		basePower: 65,
		type: "Fighting",
		category: "Physical",
		name: "Low Sweep",
		pp: 16,
		priority: -1,
		critRatio: 4,
		flags: { contact: 1, kick: 1, sweep: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 100, boosts: { spe: -1 }, },
		onHit(target, source, move) {
			if ((target.hasAbility && target.hasAbility('bubblefoam')) || target.status === 'bubbleblight') {
				if (target.addVolatile('tripped')) { this.add('-start', target, 'tripped'); }
				return;
				}
			const battle = source.battle;
			const targetAction = battle.queue.willMove(target);
			let targetPriority = 0;
			if (targetAction && targetAction.move) { targetPriority = battle.dex.moves.get(targetAction.move.id).priority || 0; }
			const userMovePriority = move.priority || 0;
			if (targetPriority < userMovePriority) { if (target.addVolatile('tripped')) { this.add('-start', target, 'tripped'); } }
		},
		desc: "-1 priority. Lowers target's Speed [-1 stage]; SWEEP: If target's selected move has lower priority than this move, Trip them",
		shortDesc: "-1 priority. -1 Speed: Targets; SWEEP: If target's selected move has lower priority than this move, Trip them",
		target: "allAdjacentFoes",
	},
	lunge: {
		num: 679,
		accuracy: 100,
		basePower: 80,
		type: "Bug",
		category: "Physical",
		name: "Lunge",
		pp: 16,
		priority: 0,
		critRatio: 5,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 100, boosts: {atk: -1,}, },
		desc: "Lowers target's Attack [-1 stage]",
		shortDesc: "-1 Attack: Target",
		target: "normal",
	},
	machpunch: {
		num: 183,
		accuracy: 100,
		basePower: 40,
		type: "Fighting",
		category: "Physical",
		name: "Mach Punch",
		pp: 32,
		priority: 1,
		critRatio: 4,
		flags: { contact: 1, punch: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "+1 priority",
		shortDesc: "+1 priority",
		target: "normal",
	},
	magicaltorque: {
		num: 900,
		accuracy: 100,
		basePower: 80,
		type: "Fairy",
		category: "Physical",
		name: "Magical Torque",
		pp: 16,
		priority: 0,
		critRatio: 3,
		flags: { crash: 1, magic: 1, protect: 1, failencore: 1, failmefirst: 1, nosleeptalk: 1, noassist: 1, failcopycat: 1, failmimic: 1, nosketch: 1, },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 8 : 16)), source, source, this.dex.conditions.get('Magical Torque')); },
		secondaries: [
			{ chance: 100, volatileStatus: 'allured', },
			{ chance: 100, sideCondition: 'magicdust', }
		],
		desc: "Applies Magic Dust to target, removing their type immunities for 3 turns. Also extends the duration of Misty Terrain by 2 turns, every turn Magic Dust is active. Allures target, Confusing them if they have been stat boosted earlier in the turn, or if they boost their stats later in the turn; CRASH: User takes 1/16HP as damage when this move misses or is blocked; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "Applies Magic Dust, and Allures target; CRASH: User takes 1/16HP as damage when this move misses or is blocked; MAGIC",
		target: "normal",
	},
	megahorn: {
		num: 224,
		accuracy: 85,
		basePower: 130,
		type: "Bug",
		category: "Physical",
		name: "Megahorn",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, crash: 1, protect: 1, mirror: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 8 : 16)), source, source, this.dex.conditions.get('Megahorn')); },
		secondary: null,
		desc: "CRASH: User takes 1/16HP as damage when this move misses or is blocked",
		shortDesc: "CRASH: User takes 1/16HP as damage when this move misses or is blocked",
		target: "normal",
	},
	megakick: {
		num: 25,
		accuracy: 75,
		basePower: 120,
		type: "Normal",
		category: "Physical",
		name: "Mega Kick",
		pp: 6,
		priority: 0,
		critRatio: 3,
		flags: { contact: 1, kick: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 30, volatileStatus: 'flinch', },
		desc: "30% chance to Flinch target",
		shortDesc: "30% Flinch",
		target: "normal",
	},
	megapunch: {
		num: 5,
		accuracy: 90,
		basePower: 120,
		type: "Normal",
		category: "Physical",
		name: "Mega Punch",
		pp: 6,
		priority: 0,
		critRatio: 3,
		flags: { contact: 1, protect: 1, mirror: 1, punch: 1, metronome: 1 },
		secondary: null,
		desc: "If target is charging a move, cancel the charge, and Confuse them",
		shortDesc: "If target is charging a move, cancel the charge, and Confuse them",
		target: "normal",
		onHit(target, source, move) {
			// Focus Energy's volatile makes its user's charge moves un-interruptible - it can't veto
			// this through the normal event system (see Pokemon#isChargeProtected, sim/pokemon.ts,
			// for why), so this move has to check it directly before running any of its own
			// interrupt logic below. The hit's normal damage still applies either way - only the
			// bonus confuse-and-cancel is what Focus Energy is meant to block.
			if (target.isChargeProtected()) return;
			// Classic two-turn charge moves (Solar Beam, Fly, Dig, Sky Drop, Hold Down, etc.) all
			// funnel through the shared 'twoturnmove' volatile.
			if (target.volatiles['twoturnmove']) {
				target.removeVolatile('twoturnmove');
				target.addVolatile('confusion');
				this.add('-message', `${target.name}'s focus was broken!`);
			// Sky Attack was reworked in this fork into its own priority-charge volatile instead
			// of 'twoturnmove' - normally only Curse or a Dark/Draining/Shadow move stops it.
			} else if (target.volatiles['skyattack']) {
				target.removeVolatile('skyattack');
				target.addVolatile('confusion');
				this.add('-message', `${target.name}'s focus was broken!`);
			// Focus Punch already fails from any damaging hit via its own condition - what it's
			// missing is Mega Punch's confusion bonus. This sets the same 'lostFocus' flag that
			// hit would set (rather than removing the volatile), since Focus Punch's own
			// beforeMoveCallback specifically checks for that flag on the still-existing volatile
			// to show its "cant" message - deleting the volatile outright would skip that.
			} else if (target.volatiles['focuspunch']) {
				target.volatiles['focuspunch'].lostFocus = true;
				target.addVolatile('confusion');
				this.add('-message', `${target.name}'s focus was broken!`);
			// Beak Blast wants to be hit (that's what triggers its burn-the-attacker retaliation),
			// but a hit can still spoil the attack itself - sets the flag its own beforeMoveCallback
			// checks (added alongside this fix) rather than removing the volatile, since removing
			// it would just make that check see "no volatile" and let Beak Blast fire anyway.
			} else if (target.volatiles['beakblast']) {
				target.volatiles['beakblast'].interrupted = true;
				target.addVolatile('confusion');
				this.add('-message', `${target.name}'s focus was broken!`);
			}
		},
	},
	metalburst: {
		num: 368,
		accuracy: 100,
		basePower: 0,
		damageCallback(pokemon) {
			const lastDamagedBy = pokemon.getLastDamagedBy(true);
			if (lastDamagedBy !== undefined) { return (lastDamagedBy.damage * 1.5) || 1; }
			return 0;
		},
		type: "Steel",
		category: "Physical",
		name: "Metal Burst",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, metronome: 1, failmefirst: 1 },
		onTry(source) {
			const lastDamagedBy = source.getLastDamagedBy(true);
			if (!lastDamagedBy?.thisTurn) return false;
		},
		onModifyTarget(targetRelayVar, source, target, move) {
			const lastDamagedBy = source.getLastDamagedBy(true);
			if (lastDamagedBy) { targetRelayVar.target = this.getAtSlot(lastDamagedBy.slot); }
		},
		secondary: null,
		target: "scripted",
	},
	metalclaw: {
		num: 232,
		accuracy: 100,
		basePower: 65,
		type: "Steel",
		category: "Physical",
		name: "Metal Claw",
		pp: 28,
		priority: 0,
		critRatio: 5,
		flags: { claw: 1, contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 20, self: {boosts: {atk: 1,},}, },
		desc: "20% chance to boost user's Attack [+1 stage]",
		shortDesc: "20% +1 Attack: User",
		target: "normal",
	},
	meteormash: {
		num: 309,
		accuracy: 90,
		basePower: 100,
		type: "Steel",
		category: "Physical",
		name: "Meteor Mash",
		pp: 20,
		priority: 0,
		critRatio: 6,
		flags: { contact: 1, punch: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 20, self: {boosts: {atk: 1,},}, },
		desc: "20% chance to boost user's Attack [+1 stage]",
		shortDesc: "20% +1 Attack: User",
		target: "normal",
	},
	mightycleave: {
		num: 910,
		accuracy: 100,
		basePower: 105,
		type: "Rock",
		category: "Physical",
		name: "Mighty Cleave",
		pp: 6,
		priority: 0,
		critRatio: 6,
		flags: { contact: 1, pierce: 1, slicing: 1, mirror: 1, metronome: 1 },
		pierce: [1, 2],
		secondary: null,
		desc: "PIERCE: Breaks through protection effects, dealing 1/2 the usual damage",
		shortDesc: "PIERCE: Breaks through protection effects, dealing 1/2 the usual damage",
		target: "normal",
	},
	mortalspin: {
		num: 866,
		accuracy: 100,
		basePower: 70,
		type: "Poison",
		category: "Physical",
		name: "Mortal Spin",
		pp: 12,
		priority: 0,
		critRatio: 3,
		flags: { contact: 1, spin: 1, protect: 1, mirror: 1, metronome: 1 },
		onAfterHit(target, pokemon, move) {
			if (!move.hasSheerForce) {
				if (pokemon.hp && pokemon.removeVolatile('leechseed')) { this.add('-end', pokemon, 'Leech Seed', '[from] move: Mortal Spin', `[of] ${pokemon}`); }
				const sideConditions = ['spikes', 'toxicspikes', 'stealthrock', 'stickyweb', 'caltrops', 'toxicthread'];
				for (const condition of sideConditions) { if (pokemon.hp && pokemon.side.removeSideCondition(condition)) { this.add('-sideend', pokemon.side, this.dex.conditions.get(condition).name, '[from] move: Mortal Spin', `[of] ${pokemon}`); } }
				if (pokemon.hp && pokemon.volatiles['partiallytrapped']) { pokemon.removeVolatile('partiallytrapped'); }
			}
		},
		onAfterSubDamage(damage, target, pokemon, move) {
			if (!move.hasSheerForce) {
				if (pokemon.hp && pokemon.removeVolatile('leechseed')) { this.add('-end', pokemon, 'Leech Seed', '[from] move: Mortal Spin', `[of] ${pokemon}`); }
				const sideConditions = ['spikes', 'toxicspikes', 'stealthrock', 'stickyweb', 'caltrops', 'toxicthread'];
				for (const condition of sideConditions) { if (pokemon.hp && pokemon.side.removeSideCondition(condition)) { this.add('-sideend', pokemon.side, this.dex.conditions.get(condition).name, '[from] move: Mortal Spin', `[of] ${pokemon}`); } }
				if (pokemon.hp && pokemon.volatiles['partiallytrapped']) { pokemon.removeVolatile('partiallytrapped'); }
			}
		},
		secondary: { chance: 100, status: 'tox', },
		desc: "100% chance to Toxic Poison target. Removes hazards on user's side of the field",
		shortDesc: "100% Toxic Poison. Removes hazards on user's side",
		target: "allAdjacentFoes",
	},
	mountaingale: {
		num: 836,
		accuracy: 90,
		basePower: 115,
		type: "Ice",
		category: "Physical",
		name: "Mountain Gale",
		pp: 16,
		priority: 0,
		critRatio: 5,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 30, volatileStatus: 'flinch', },
		desc: "30% chance to Flinch target",
		shortDesc: "30% Flinch",
		target: "normal",
	},
	mudbomb: {
		num: 426,
		accuracy: 95,
		basePower: 80,
		type: "Ground",
		type2: "Water"
,		category: "Physical",
		name: "Mud Bomb",
		pp: 20,
		priority: 0,
		critRatio: 1,
		flags: { bomb: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 30, boosts: {spe: -1,}, },
		target: "normal",
	},
	needlearm: {
		num: 302,
		accuracy: 100,
		basePower: 60,
		type: "Grass",
		category: "Physical",
		name: "Needle Arm",
		pp: 24,
		priority: 0,
		critRatio: 5,
		flags: { contact: 1, pierce: 1, protect: 1, mirror: 1, metronome: 1 },
		pierce: [1, 5],
		secondary: { chance: 100, volatileStatus: 'needlearm', },
		condition: {
			noCopy: true,
			onStart(pokemon) {
				this.effectState.count = 1;
				this.add('-start', pokemon, 'move: Needle Arm');
			},
			onRestart(pokemon) {
				if ((this.effectState.count || 1) < 2) {
					this.effectState.count++;
					this.add('-start', pokemon, 'move: Needle Arm', '[stack]', this.effectState.count);
				}
			},
			onResidualOrder: 13,
			onResidualSubOrder: 4,
			onResidual(pokemon) {
				const stacks = this.effectState.count || 1;
				this.damage(pokemon.baseMaxhp / (stacks === 2 ? 5 : 10));
			},
			onEnd(pokemon) { this.add('-end', pokemon, 'move: Needle Arm'); },
		},
		desc: "Leaves needles in the target, dealing 1/10 HP each turn. Stacks up to 2 times; PIERCE: Breaks through protection effects, dealing 1/5 the usual damage",
		shortDesc: "Deals 1/10 HP each turn; stacks up to 2 times; PIERCE: Breaks through protection effects, dealing 1/5 the usual damage",
		target: "normal",
	},
	nightslash: {
		num: 400,
		accuracy: 100,
		basePower: 75,
		type: "Dark",
		category: "Physical",
		name: "Night Slash",
		pp: 20,
		priority: 0,
		critRatio: 8,
		flags: { contact: 1, slicing: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 10, status: 'fear', },
		desc: "10% chance to Fear target",
		shortDesc: "10% Fear",
		target: "normal",
	},
	noxioustorque: {
		num: 898,
		accuracy: 100,
		basePower: 80,
		type: "Poison",
		category: "Physical",
		name: "Noxious Torque",
		pp: 16,
		priority: 0,
		critRatio: 3,
		flags: { crash: 1, protect: 1, failencore: 1, failmefirst: 1, nosleeptalk: 1, noassist: 1, failcopycat: 1, failmimic: 1, nosketch: 1,},
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 8 : 16)), source, source, this.dex.conditions.get('Noxious Torque')); },
		onHit(target, source, move) { source.battle.field.setTerrain('toxicterrain'); },
		desc: "Sets Toxic Terrain; CRASH: User takes 1/16HP as damage when this move misses or is blocked",
		shortDesc: "Sets Toxic Terrain; CRASH: User takes 1/16HP as damage when this move misses or is blocked",
		target: "normal",
	},
	nuzzle: {
		num: 609,
		accuracy: 100,
		basePower: 20,
		type: "Electric",
		category: "Physical",
		name: "Nuzzle",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 100, status: 'par', },
		desc: "100% chance to Paralyze target",
		shortDesc: "100% Paralyze",
		target: "normal",
	},
	octolock: {
		num: 753,
		accuracy: 100,
		basePower: 88,
		type: "Fighting",
		category: "Physical",
		name: "Octolock",
		pp: 8,
		priority: 0,
		critRatio: 7,
		flags: { binding: 1, contact: 1, protect: 1, mirror: 1, metronome: 1 },
		onTryImmunity(target) { return this.dex.getImmunity('trapped', target); },
		volatileStatus: 'octolock',
		condition: {
			onStart(pokemon, source) { this.add('-start', pokemon, 'move: Octolock', `[of] ${source}`); },
			onResidualOrder: 14,
			onResidualSubOrder: 3,
			onResidual(pokemon) {
				const source = this.effectState.source;
				if (source && (!source.isActive || source.hp <= 0 || !source.activeTurns)) {
					delete pokemon.volatiles['octolock'];
					this.add('-end', pokemon, 'Octolock', '[partiallytrapped]', '[silent]');
					return;
				}
				this.boost({ def: -1, spd: -1 }, pokemon, source, this.dex.getActiveMove('octolock'));
			},
			onTrapPokemon(pokemon) { if (this.effectState.source?.isActive) pokemon.tryTrap(); },
		},
		secondary: {}, // Sheer Force-boosted
		target: "normal",
	},
	orderup: {
		num: 856,
		accuracy: 100,
		basePower: 80,
		type: "Dragon",
		category: "Physical",
		name: "Order Up",
		pp: 8,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1 },
		onAfterMoveSecondarySelf(pokemon, target, move) {
			if (!pokemon.volatiles['commanded']) return;
			const tatsugiri = pokemon.volatiles['commanded'].source;
			if (tatsugiri.baseSpecies.baseSpecies !== 'Tatsugiri') return; // Should never happen
			switch (tatsugiri.baseSpecies.forme) {
			case 'Droopy':
				this.boost({ def: 1 }, pokemon, pokemon);
				break;
			case 'Stretchy':
				this.boost({ spe: 1 }, pokemon, pokemon);
				break;
			default:
				this.boost({ atk: 1 }, pokemon, pokemon);
				break;
			}
		},
		secondary: null,
		hasSheerForce: true,
		desc: "Boosts Attack/Defense/Soeed based on the color of eaten Tatsugiri",
		shortDesc: "Boosts ATK/DEF/SPE based on the color of eaten Tatsugiri",
		target: "normal",
	},
	outrage: {
		num: 200,
		accuracy: 100,
		basePower: 120,
		type: "Dragon",
		category: "Physical",
		name: "Outrage",
		pp: 10,
		priority: 0,
		critRatio: 5,
		flags: { contact: 1, crash:1, protect: 1, mirror: 1, metronome: 1, },
		self: {volatileStatus: 'lockedmove',},
		secondary: { chance: 10, self: { status: 'dragonblight' }, },
		desc: "10% chance to Dragonblight user. Locks user into Outrage for 2-3 turns, after lock ends, Confuse user",
		shortDesc: "10% Dragonblight: User. Locks user into Outrage for 2-3 turns, after lock ends, Confuse user",
		target: "randomNormal",
	},
	payback: {
		num: 371,
		accuracy: 100,
		basePower: 50,
		basePowerCallback(pokemon, target, move) {
			if (target.newlySwitched || this.queue.willMove(target)) {
				this.debug('Payback NOT boosted');
				return move.basePower;
			}
			this.debug('Payback damage boost');
			return move.basePower * 2;
		},
		type: "Dark",
		category: "Physical",
		name: "Payback",
		pp: 24,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, magic: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "Doubles power if user moves after target, or they switch out; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "2x power if user moves after target, or they switch out; MAGIC",
		target: "normal",
	},
	payday: {
		num: 6,
		accuracy: 100,
		basePower: 120,
		type: "Normal",
		category: "Physical",
		name: "Pay Day",
		pp: 6,
		priority: 0,
		critRatio: 3,
		flags: { throw: 1, protect: 1, mirror: 1, metronome: 1, nosketch: 1, },
		secondary: { chance: 100, self: { boosts: { atk: -1 } }, },		
		desc: "Lowers user's Attack [-1 stage]",
		shortDesc: "-1 Attack: User",
		target: "allAdjacentFoes",
	},
	peck: {
		num: 64,
		accuracy: 100,
		basePower: 50,
		type: "Flying",
		category: "Physical",
		name: "Peck",
		pp: 48,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, pierce: 1, protect: 1, mirror: 1, distance: 1, metronome: 1 },
		pierce: [1, 6],
		secondary: { chance: 20, boosts: { def: -1 }, },
		desc: "20% chance to lower target's Defense [-1 stage]; PIERCE: Breaks through protection effects, dealing 1/6 the usual damage",
		shortDesc: "20% -1 DEF: Target; PIERCE: Breaks through protection effects, dealing 1/6 the usual damage",
		target: "normal",
	},
	petalblizzard: {
		num: 572,
		accuracy: 95,
		basePower: 110,
		type: "Grass",
		category: "Physical",
		name: "Petal Blizzard",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, metronome: 1, wind: 1 },
		secondary: null,
		desc: "",
		shortDesc: "",
		target: "allAdjacent",
	},
	phantomforce: {
		num: 566,
		accuracy: 100,
		basePower: 115,
		type: "Ghost",
		category: "Physical",
		name: "Phantom Force",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, charge: 1, mirror: 1, metronome: 1, nosleeptalk: 1, noassist: 1, failinstruct: 1 },
		breaksProtect: true,
		pierce: [1, 1],
		onTryMove(attacker, defender, move) {
			if (attacker.removeVolatile(move.id)) { return; }
			this.add('-prepare', attacker, move.name);
			if (!this.runEvent('ChargeMove', attacker, defender, move)) { return; }
			attacker.addVolatile('twoturnmove', defender);
				return null;
		},
		condition: {
			duration: 2,
			onInvulnerability: false,
		},
		secondary: null,
		desc: "Disappears turn 1. Attacks on turn 2. Bypasses and Breaks protection effects",
		shortDesc: "Disappears turn 1. Hits turn 2. Break protection",
		target: "normal",
	},
	pinmissile: {
		num: 42,
		accuracy: 95,
		basePower: 25,
		type: "Bug",
		category: "Physical",
		name: "Pin Missile",
		pp: 16,
		priority: 0,
		critRatio: 5,
		flags: { pierce: 1, protect: 1, mirror: 1, metronome: 1 },
		pierce: [1, 6],
		multihit: [2, 5],
		secondary: null,
		desc: "Hits 2-5 times [4-5 times with Loaded Dice]; PIERCE: Breaks through protection effects, dealing 1/6 the usual damage",
		shortDesc: "Hits 2-5 times [4-5 times with Loaded Dice]; PIERCE: Breaks through protection effects, dealing 1/6 the usual damage",
		target: "normal",
	},
	pixiewing: {
		num: 13331,
		accuracy: 100,
		basePower: 70,
		type: "Fairy",
		category: "Physical",
		name: "Pixie Wing",
		pp: 20,
		priority: 0,
		critRatio: 1,
		flags: { contact: 1, magic: 1, wing: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 50, sideCondition: 'magicdust', },
		desc: "50% chance to apply Magic Dust to target's side, removing their type immunities for 3 turns. Also extends the duration of Misty Terrain by 2 turns, every turn Magic Dust is active; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "50% Magic Dust to target side; MAGIC",
		target: "normal",
	},
	playrough: {
		num: 583,
		accuracy: 85,
		basePower: 95,
		type: "Fairy",
		category: "Physical",
		name: "Play Rough",
		pp: 12,
		priority: 0,
		critRatio: 0,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 20, boosts: {atk: -1,}, },
		desc: "20% chance to lower target's Attack [-1 stage]",
		shortDesc: "20% -1 ATK: Target",
		target: "normal",
	},
	pluck: {
		num: 365,
		accuracy: 100,
		basePower: 60,
		type: "Flying",
		category: "Physical",
		name: "Pluck",
		pp: 32,
		priority: 0,
		critRatio: 1,
		flags: { contact: 1, protect: 1, mirror: 1, distance: 1, metronome: 1 },
		onHit(target, source, move) {
			const item = target.getItem();
			const berryState = { ...target.itemState };
			if (source.hp && item.isBerry && target.takeItem(source)) {
				this.add('-enditem', target, item.name, '[from] stealeat', '[move] Pluck', `[of] ${source}`);
				if (this.singleEvent('Eat', item, berryState, source, source, move)) {
					this.runEvent('EatItem', source, source, move, item);
					if (item.id === 'leppaberry') target.staleness = 'external';
				}
				if (item.onEat) { source.markBerryEaten(item); }
			}
		},
		secondary: null,
		desc: "If target is holding a berry, eat it after damage calculations",
		shortDesc: "Eats the target's held berry",
		target: "normal",
	},
	poisonfang: {
		num: 305,
		accuracy: 100,
		basePower: 65,
		type: "Poison",
		category: "Physical",
		name: "Poison Fang",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1, bite: 1 },
		secondary: { chance: 50, status: 'tox', },
		desc: "50% chance to Toxic Poison target",
		shortDesc: "50% Toxic Poison",
		target: "normal",
	},
	poisonjab: {
		num: 398,
		accuracy: 100,
		basePower: 80,
		type: "Poison",
		category: "Physical",
		name: "Poison Jab",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, pierce: 1, protect: 1, mirror: 1, metronome: 1 },
		pierce: [1, 6], 
		secondary: { chance: 20, status: 'psn', },
		desc: "20% chance to Poison target; PIERCE: Breaks through protection effects, dealing 1/6 the usual damage",
		shortDesc: "20% Poison; PIERCE: Breaks through protection effects, dealing 1/6 the usual damage",
		target: "normal",
	},
	poisonsting: {
		num: 40,
		accuracy: 100,
		basePower: 35,
		type: "Poison",
		category: "Physical",
		name: "Poison Sting",
		pp: 48,
		priority: 0,
		critRatio: 1,
		flags: { pierce: 1, protect: 1, mirror: 1, metronome: 1 },
		pierce: [1, 6],
		secondary: { chance: 50, status: 'psn', },
		desc: "50% chance to Poison target; PIERCE: Breaks through protection effects, dealing 1/6 the usual damage",
		shortDesc: "50% Poison; PIERCE: Breaks through protection effects, dealing 1/6 the usual damage",
		target: "normal",
	},
	poisontail: {
		num: 342,
		accuracy: 100,
		basePower: 60,
		type: "Poison",
		category: "Physical",
		name: "Poison Tail",
		pp: 28,
		priority: -1,
		critRatio: 7,
		flags: { contact: 1, sweep: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 10, status: 'psn', },
		onHit(target, source, move) {
			if ((target.hasAbility && target.hasAbility('bubblefoam')) || target.status === 'bubbleblight') {
				if (target.addVolatile('tripped')) { this.add('-start', target, 'tripped'); }
				return;
			}
			const battle = source.battle;
			const targetAction = battle.queue.willMove(target);
			let targetPriority = 0;
			if (targetAction && targetAction.move) { targetPriority = battle.dex.moves.get(targetAction.move.id).priority || 0; }
			const userMovePriority = move.priority || 0;
			if (targetPriority < userMovePriority) { if (target.addVolatile('tripped')) { this.add('-start', target, 'tripped'); } }
		},
		onAfterMove(pokemon, target, move) { if (target.getMoveHitData(move).crit) { target.trySetStatus('tox', pokemon); } },
		desc: "-1 priority. 10% chance to Poison target. On a critical hit, 100% chance to inflict Toxic Poison instead; SWEEP: If target's selected move has lower priority than this move, Trip them",
		shortDesc: "-1 priority. 10% Poison. On Crit: 100% Toxic Poison; SWEEP: If target's selected move has lower priority than this move, Trip them",
		target: "allAdjacentFoes",
	},
	poltergeist: {
		num: 809,
		accuracy: 90,
		basePower: 110,
		basePowerCallback(source, target, move) {
			if (source.isAlly(target)) return 35;
			return move.basePower;
		},
		type: "Ghost",
		category: "Physical",
		name: "Poltergeist",
		pp: 8,
		priority: 0,
		critRatio: 4,
		flags: { weapon: 1, protect: 1, mirror: 1, metronome: 1 },
		onTry(source, target) {  // Steel types are always susceptible to Poltergeist, even without an item
			if (target.hasType('Steel')) return true;
			return !!target.item; 
		},
		onTryHit(target, source, move) { 
			if (target.item) { this.add('-activate', target, 'move: Poltergeist', this.dex.items.get(target.item).name);  } 
			else if (target.hasType('Steel')) { this.add('-activate', target, 'move: Poltergeist', '[Steel type]'); }
		},
		onHit(target, source, move) { // before the item's own on-hit reaction (Jaboca, Air Balloon...) can use it up
			const item = target.getItem();
			if (item.isFragile || item.isVolatile) target.breakItem(source, move);
		},
		ignoreImmunity: { 'Ghost': true },
		secondary: null,
		desc: "Fails unless target is Steel or has a held item. Triggers Fragile/Volatile item effects. Hits Normal types. If target is an ally, BP is 35 instead", 
		shortDesc: "Fails unless target is Steel or has a held item. Triggers Fragile/Volatile item effects. Hits Normal types. If target is an ally, BP is 35 instead",
		target: "normal",
	},
	populationbomb: {
		num: 860,
		accuracy: 90,
		basePower: 20,
		type: "Normal",
		category: "Physical",
		name: "Population Bomb",
		pp: 10,
		priority: 0,
		critRatio: 2,
		flags: { contact: 1, throw: 1, protect: 1, mirror: 1 },
		multihit: 10,
		multiaccuracy: true,
		secondary: null,
		desc: "Hits 10 times",
		shortDesc: "Hits 10 times",
		target: "normal",
	},
	pounce: {
		num: 884,
		accuracy: 100,
		basePower: 50,
		type: "Bug",
		category: "Physical",
		name: "Pounce",
		pp: 24,
		priority: 0,
		critRatio: 4,
		flags: { airborne: 1, contact: 1, protect: 1, mirror: 1, gravity: 1, },
		secondary: { chance: 100, boosts: { spe: -1 }, },
		desc: "Lowers target's Speed [-1 stage]; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball",
		shortDesc: "-1 SPE: Target; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball",
		target: "normal",
	},
	pound: {
		num: 1,
		accuracy: 100,
		basePower: 40,
		type: "Normal",
		category: "Physical",
		name: "Pound",
		pp: 64,
		priority: 0,
		critRatio: 2,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "",
		shortDesc: "",
		target: "normal",
	},
	powertrip: {
		num: 681,
		accuracy: 100,
		basePower: 20,
		basePowerCallback(pokemon, target, move) {
			const bp = move.basePower + 20 * pokemon.positiveBoosts();
			this.debug(`BP: ${bp}`);
			return bp;
		},
		type: "Dark",
		category: "Physical",
		name: "Power Trip",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, magic: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "Base Power boosts by 20 for each stat boost user has; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "Each stat boost = +20BP; MAGIC",
		target: "normal",
	},
	powerwhip: {
		num: 438,
		accuracy: 85,
		basePower: 120,
		type: "Grass",
		category: "Physical",
		name: "Power Whip",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "",
		shortDesc: "",
		target: "normal",
	},
	precipiceblades: {
		num: 619,
		accuracy: 85,
		basePower: 120,
		type: "Ground",
		category: "Physical",
		name: "Precipice Blades",
		pp: 12,
		priority: 0,
		critRatio: 6,
		flags: { pierce: 1, protect: 1, mirror: 1, nonsky: 1, nosketch: 1, },
		pierce: [1, 3],
		desc: "PIERCE: Breaks through protection effects, dealing 1/3 the usual damage",
		shortDesc: "PIERCE: Breaks through protection effects, dealing 1/3 the usual damage",
		target: "allAdjacentFoes",
	},
	present: {
		num: 217,
		accuracy: 100,
		basePower: 80,
		type: "Normal",
		category: "Physical",
		name: "Present",
		pp: 24,
		priority: 0,
		critRatio: 0,
		flags: { throw: 1, protect: 1, mirror: 1, allyanim: 1, metronome: 1 },
		onTryHit(target, source, move) {
			if (source.isAlly(target)) {
				move.basePower = 0;
				move.infiltrates = true;
			}
		},
		onTryMove(source, target, move) {
			if (source.isAlly(target) && source.volatiles['healblock']) {
				this.attrLastMove('[still]');
				this.add('cant', source, 'move: Heal Block', move);
				return false;
			}
		},
		onHit(target, source, move) {
			if (source.isAlly(target)) {
				if (!this.heal(Math.floor(target.baseMaxhp / 3), target, source, move)) {
					return this.NOT_FAIL;
				}
				return;
			}
			const result = this.random(12);
			switch (result) {
			case 0:
				if (target.side.addSideCondition('stealthrock')) {
					this.add('-message', `Pointed stones exploded out of the package!`);
				}
				break;
			case 1:
				if (target.side.addSideCondition('spikes')) {
					this.add('-message', `Spikes exploded out of the package!`);
				}
				break;
			case 2:
				if (target.side.addSideCondition('caltrops')) {
					this.add('-message', `Caltrops exploded out of the package!`);
				}
				break;
			case 3:
				if (target.side.addSideCondition('stickyweb')) {
					this.add('-message', `Webs exploded out of the package!`);
				}
				break;
			case 4:
				if (target.trySetStatus('brn', source, move)) {
					this.add('-message', `The Present hid hot coals!`);
				}
				break;
			case 5:
				if (target.trySetStatus('frostbite', source, move)) {
					this.add('-message', `The Present hid a freezing ice ball!`);
				}
				break;
			case 6:
				if (this.heal(Math.floor(target.baseMaxhp / 3), target, source, move)) {
					this.add('-message', `${target.name} unwrapped a chocolate!`);
				}
				break;
			case 7:
				if (target.addVolatile('windburst')) {
					this.add('-message', `A burst of wind exploded out of the package!`);
				}
				break;
			case 8:
				if (target.side.addSideCondition('magicdust', source, move)) {
					this.add('-message', `Magic Dust exploded out of the package!`);
				}
				break;
			case 9:
				if (target.side.addSideCondition('silverdust')) {
					this.add('-message', `Silver Dust exploded out of the package!`);
				}
				break;
			default:
				this.add('-message', `It was empty...`);
				break;
			}
		},
		secondary: null,
		desc: "If an ally is targeted, heals 1/3 of its max HP. Otherwise, after hitting, one random effect may occur: set Stealth Rock, Spikes, Caltrops, or Sticky Web; burn the target; frostbite the target; heal the target by 1/3 of its max HP; apply Windburst; apply Magic Dust; apply Silver Powder to the target's side; or nothing. Each listed effect has equal odds, and nothing is twice as likely as any one listed effect.",
		shortDesc: "Ally: heals 1/3 HP. Foe: random gift effect, or nothing.",
		target: "normal",
	},
	psyblade: {
		num: 875,
		accuracy: 100,
		basePower: 95,
		type: "Psychic",
		category: "Physical",
		name: "Psyblade",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, metronome: 1, slicing: 1 },
		secondary: null,
		onBasePower(basePower, source, target, move) {
			if (this.field.isTerrain('electricterrain') || this.field.isTerrain('grassyterrain') || this.field.isTerrain('psychicterrain')) {
				this.debug('psyblade terrain boost');
				return 120;
			}
		},
		desc: "120 BP over Electric, Grassy, or Psychic Terrain",
		shortDesc: "120 BP over Electric, Grassy, or Psychic Terrain",
		target: "normal",
	},
	psychicfangs: {
		num: 706,
		accuracy: 100,
		basePower: 85,
		type: "Psychic",
		category: "Physical",
		name: "Psychic Fangs",
		pp: 20,
		priority: 0,
		critRatio: 3,
		flags: { bite: 1, protect: 1, mirror: 1, metronome: 1 },
		onTryHit(pokemon) { // will shatter screens through sub, before you hit
			pokemon.side.removeSideCondition('reflect');
			pokemon.side.removeSideCondition('lightscreen');
			pokemon.side.removeSideCondition('auroraveil');
		},
		secondary: null,
		desc: "Destroys screens (Reflect, Light Screen, Aurora Veil) before attacking",
		shortDesc: "Breaks screens",
		target: "normal",
	},
	psychocut: {
		num: 427,
		accuracy: 100,
		basePower: 70,
		type: "Psychic",
		category: "Physical",
		name: "Psycho Cut",
		pp: 28,
		priority: 0,
		critRatio: 4,
		flags: { slicing: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		onHit(target, source, move) {
			if (target.status === 'aura' && target.statusState && target.statusState.time) {
				target.statusState.time = Math.ceil(target.statusState.time / 2);
				this.add('-message', `${target.name}'s aura was disrupted by Psycho Cut!`);
			}
		},
		desc: "Disrupt target's active Aura, cutting the duration in 1/2",
		shortDesc: "1/2 duration of target's active Aura",
		target: "normal",
	},
	psyshieldbash: {
		num: 828,
		accuracy: 95,
		basePower: 85,
		type: "Psychic",
		category: "Physical",
		name: "Psyshield Bash",
		pp: 16,
		priority: 0,
		critRatio: 2,
		flags: { contact: 1, crash: 1, protect: 1, mirror: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 12 : 24)), source, source, this.dex.conditions.get('Psyshield Bash')); },
		secondary: { chance: 100, self: {boosts: {def: 1,spd: 1,},}, },
		desc: "boosts user's Defense and Special Defense [+1 stage]; CRASH: User takes 1/24HP as damage when this move misses or is blocked",
		shortDesc: "+1 DEF & +1 Sp.DEF: User; CRASH: User takes 1/24HP as damage when this move misses or is blocked",
		target: "normal",
	},
	pursuit: {
		num: 228,
		accuracy: 100,
		basePower: 40,
		basePowerCallback(pokemon, target, move) { // You can't get here unless the pursuit succeeds
			if (target.beingCalledBack || target.switchFlag) {
				this.debug('Pursuit damage boost');
				return move.basePower * 2;
			}
			return move.basePower;
		},
		type: "Dark",
		category: "Physical",
		name: "Pursuit",
		pp: 28,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		beforeTurnCallback(pokemon) {
			for (const side of this.sides) {
				if (side.hasAlly(pokemon)) continue;
				side.addSideCondition('pursuit', pokemon);
				const data = side.getSideConditionData('pursuit');
				if (!data.sources) { data.sources = []; }
				data.sources.push(pokemon);
			}
		},
		onModifyMove(move, source, target) { if (target?.beingCalledBack || target?.switchFlag) move.accuracy = true; },
		onTryHit(target, pokemon) { target.side.removeSideCondition('pursuit'); },
		condition: {
			duration: 1,
			onBeforeSwitchOut(pokemon) {
				this.debug('Pursuit start');
				let alreadyAdded = false;
				pokemon.removeVolatile('destinybond');
				for (const source of this.effectState.sources) {
					if (!source.isAdjacent(pokemon) || !this.queue.cancelMove(source) || !source.hp) continue;
					if (!alreadyAdded) {
						this.add('-activate', pokemon, 'move: Pursuit');
						alreadyAdded = true;
					}
					// Run through each action in queue to check if the Pursuit user is supposed to Terastallize this turn.
					// If it is, then Terastallize before moving.
					if (source.canUltraBurst || source.canTerastallize) {
						for (const [actionIndex, action] of this.queue.entries()) {
							if (action.pokemon === source) {
								if (action.choice === 'terastallize') { this.actions.terastallize(source); }
								else { continue; }
								this.queue.list.splice(actionIndex, 1);
								break;
							}
						}
					}
					this.actions.runMove('pursuit', source, source.getLocOf(pokemon));
				}
			},
		},
		secondary: null,
		target: "normal",
	},
	pyroball: {
		num: 780,
		accuracy: 90,
		basePower: 120,
		type: "Fire",
		category: "Physical",
		name: "Pyro Ball",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { bullet: 1, kick: 1, weapon: 1, protect: 1, mirror: 1, defrost: 1 },
		secondary: { chance: 10, status: 'brn', },
		desc: "10% chance to Burn target",
		shortDesc: "10% Burn",
		target: "normal",
	},
	quickattack: {
		num: 98,
		accuracy: 100,
		basePower: 40,
		type: "Normal",
		category: "Physical",
		name: "Quick Attack",
		pp: 48,
		priority: 1,
		critRatio: 3,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "+1 priority",
		shortDesc: "+1 priority",
		target: "normal",
	},
	rakestrike: {
		num: 13400,
		accuracy: 100,
		basePower: 85,
		type: "Flying",
		category: "Physical",
		name: "Rake Strike",
		pp: 10,
		priority: 0,
		critRatio: 7,
		flags: { contact: 1, claw: 1, kick: 1, slicing: 1, protect: 1 },
		secondary: null,
		desc: "No additional effect.",
		shortDesc: "No additional effect.",
		target: "normal",
	},
	ragefist: {
		num: 889,
		accuracy: 100,
		basePower: 50,
		basePowerCallback(pokemon) { return Math.min(350, 50 + 25 * pokemon.timesAttacked); },
		type: "Ghost",
		category: "Physical",
		name: "Rage Fist",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, punch: 1 },
		secondary: null,
		desc: "Power boosts by 25 each time user is hit by a damaging move [up to 350]",
		shortDesc: "Power ramps +25BP when user is hit",
		target: "normal",
	},
	ragingbull: {
		num: 873,
		accuracy: 100,
		basePower: 115,
		type: "Normal",
		category: "Physical",
		name: "Raging Bull",
		pp: 10,
		priority: 0,
		critRatio: 5,
		flags: { aura: 1, contact: 1, crash: 1, protect: 1, mirror: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 5 : 10)), source, source, this.dex.conditions.get('Raging Bull')); },
		onTryHit(pokemon) { // will shatter screens through sub, before you hit
			pokemon.side.removeSideCondition('reflect');
			pokemon.side.removeSideCondition('lightscreen');
			pokemon.side.removeSideCondition('auroraveil');
		},
		onModifyType(move, pokemon) {
			switch (pokemon.species.name) {
			case 'Tauros-Paldea-Combat':
				move.type = 'Fighting';
				break;
			case 'Tauros-Paldea-Blaze':
				move.type = 'Fire';
				break;
			case 'Tauros-Paldea-Aqua':
				move.type = 'Water';
				break;
			case 'Tauros':
				move.type = 'Normal';
				break;
			}
		},
		onAfterMoveSecondarySelf(pokemon, target, move) {
			pokemon.setStatus('aura', pokemon, {
				auraAbility: 'ragingbull',
				auraName: 'Raging Bull',
				auraDuration: 3,
			} as any);
		},
		secondary: null,
		desc: "Destroys screens (Reflect, Light Screen, Aurora Veil) before attacking. Grants user 'Raging Bull' Aura for 2 turns. Changes type based on Tauros's form; CRASH: User takes 1/10HP as damage when this move misses or is blocked",
		shortDesc: "Breaks screens. Grants user 'Raging Bull' Aura for 2 turns. Changes type based on Tauros's form; CRASH: User takes 1/10HP as damage when this move misses or is blocked",
		target: "normal",
	},
	ragingfury: {
		num: 833,
		accuracy: 100,
		basePower: 120,
		type: "Fire",
		category: "Physical",
		name: "Raging Fury",
		pp: 10,
		priority: 0,
		critRatio: 5,
		flags: { crash: 1, protect: 1, mirror: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 8 : 16)), source, source, this.dex.conditions.get('Raging Fury')); },
		self: {volatileStatus: 'lockedmove',},
		secondary: null,
		desc: "Locks user into Raging Fury for 2-3 turns, after lock ends, Confuse user; CRASH: User takes 1/16HP as damage when this move misses or is blocked",
		shortDesc: "Locks user into Raging Fury for 2-3 turns, after lock ends, Confuse user; CRASH: User takes 1/16HP as damage when this move misses or is blocked",
		target: "randomNormal",
	},
	rapidspin: {
		num: 229,
		accuracy: 100,
		basePower: 50,
		type: "Normal",
		category: "Physical",
		name: "Rapid Spin",
		pp: 24,
		priority: 0,
		critRatio: 1,
		flags: { contact: 1, spin: 1, protect: 1, mirror: 1, metronome: 1 },
		onAfterHit(target, pokemon, move) {
			if (!move.hasSheerForce) {
				if (pokemon.hp && pokemon.removeVolatile('leechseed')) { this.add('-end', pokemon, 'Leech Seed', '[from] move: Rapid Spin', `[of] ${pokemon}`); }
				const sideConditions = ['spikes', 'toxicspikes', 'stealthrock', 'stickyweb', 'caltrops', 'toxicthread'];
				for (const condition of sideConditions) { if (pokemon.hp && pokemon.side.removeSideCondition(condition)) { this.add('-sideend', pokemon.side, this.dex.conditions.get(condition).name, '[from] move: Rapid Spin', `[of] ${pokemon}`); } }
				if (pokemon.hp && pokemon.volatiles['partiallytrapped']) { pokemon.removeVolatile('partiallytrapped'); }
			}
		},
		onAfterSubDamage(damage, target, pokemon, move) {
			if (!move.hasSheerForce) {
				if (pokemon.hp && pokemon.removeVolatile('leechseed')) { this.add('-end', pokemon, 'Leech Seed', '[from] move: Rapid Spin', `[of] ${pokemon}`); }
				const sideConditions = ['spikes', 'toxicspikes', 'stealthrock', 'stickyweb', 'caltrops', 'toxicthread'];
				for (const condition of sideConditions) { if (pokemon.hp && pokemon.side.removeSideCondition(condition)) { this.add('-sideend', pokemon.side, this.dex.conditions.get(condition).name, '[from] move: Rapid Spin', `[of] ${pokemon}`); } }
				if (pokemon.hp && pokemon.volatiles['partiallytrapped']) { pokemon.removeVolatile('partiallytrapped'); }
			}
		},
		secondary: { chance: 100, self: {boosts: {spe: 1,},}, },
		target: "normal",
	},
	razorleaf: {
		num: 75,
		accuracy: 95,
		basePower: 80,
		type: "Grass",
		category: "Physical",
		name: "Razor Leaf",
		pp: 20,
		priority: 0,
		critRatio: 7,
		flags: { slicing: 1, throw: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "Uses the user's Special Attack stat in damage calc",
		shortDesc: "Uses user's Sp. Atk",
		target: "allAdjacentFoes",
		overrideOffensiveStat: 'spa',
	},
	razorshell: {
		num: 534,
		accuracy: 95,
		basePower: 85,
		type: "Water",
		category: "Physical",
		name: "Razor Shell",
		pp: 16,
		priority: 0,
		critRatio: 7,
		flags: { slicing: 1, weapon: 1, protect: 1, mirror: 1, metronome: 1  },
		weaponmove: true,
		weaponDamage: 10,
		secondary: { chance: 50, boosts: {def: -1,}, },
		desc: "50% chance to lower target's Defense [-1 stage]",
		shortDesc: "50% -1 DEF: Target",
		target: "normal",
	},
	snaptrap: {
		num: 779,
		accuracy: 100,
		basePower: 65,
		type: "Grass",
		category: "Physical",
		name: "Snap Trap",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { binding: 1, bite: 1, contact: 1, protect: 1, mirror: 1 },
		volatileStatus: 'partiallytrapped',
		secondary: null,
		desc: "BINDING: For 5 turns, traps target, grounds fliers, and deals 1/8HP [1/6HP with Grip Claw, 1/5HP with Binding Band] at the end of each turn",
		shortDesc: "Inflicts Bind",
		target: "normal",
	},
	retaliate: {
		num: 514,
		accuracy: 100,
		basePower: 70,
		type: "Normal",
		category: "Physical",
		name: "Retaliate",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		onBasePower(basePower, pokemon) {
			let boosted = false;
			if (pokemon.side.faintedLastTurn) {
				this.debug('Boosted for a faint last turn');
				boosted = true;
			}
			if (pokemon.statsLoweredThisTurn) {
				this.debug('Boosted for stats lowered this turn');
				boosted = true;
			}
			if (boosted) { this.chainModify(2); }
			if (pokemon.status === 'fear') {
				this.debug('Boosted for fear status');
				this.chainModify(2);
			}
		},
		secondary: null,
		desc: "2x power if ally fainted last turn or user's stats were lowered this turn, 2x power if user is Afraid [these effects stack]",
		shortDesc: "2x power if ally fainted or user's stats dropped. 2x if Afraid.",
		target: "normal",
	},
	reversal: {
		num: 179,
		accuracy: 100,
		basePower: 0,
		basePowerCallback(pokemon) {
			const ratio = Math.max(Math.floor(pokemon.hp * 48 / pokemon.maxhp), 1);
			let bp;
			if (ratio < 2) { bp = 200; } 
			else if (ratio < 5) { bp = 150; } 
			else if (ratio < 10) { bp = 100; } 
			else if (ratio < 17) { bp = 80; } 
			else if (ratio < 33) { bp = 40; } 
			else { bp = 20; }
			this.debug(`BP: ${bp}`);
			return bp;
		},
		type: "Fighting",
		category: "Physical",
		name: "Reversal",
		pp: 24,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		target: "normal",
	},
	rockblast: {
		num: 350,
		accuracy: 95,
		basePower: 25,
		type: "Rock",
		category: "Physical",
		name: "Rock Blast",
		pp: 12,
		priority: 0,
		critRatio: 6,
		flags: { protect: 1, mirror: 1, metronome: 1, bullet: 1 },
		multihit: [2, 5],
		secondary: null,
		desc: "Hits 2-5 times",
		shortDesc: "Hits 2-5 times",
		target: "normal",
	},
	rockslide: {
		num: 157,
		accuracy: 90,
		basePower: 75,
		type: "Rock",
		category: "Physical",
		name: "Rock Slide",
		pp: 20,
		priority: 0,
		critRatio: 6,
		flags: { crush: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 20, volatileStatus: 'flinch', },
		desc: "20% chance to Flinch target",
		shortDesc: "20% Flinch",
		target: "allAdjacentFoes",
	},
	rocksmash: {
		num: 249,
		accuracy: 100,
		basePower: 40,
		type: "Fighting",
		category: "Physical",
		name: "Rock Smash",
		pp: 28,
		priority: 0,
		critRatio: 8,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 75, boosts: {def: -1,}, },
		desc: "75% chance to lower target's Defense [-1 stage]",
		shortDesc: "75% -1 DEF: Target",
		target: "normal",
	},
	rockthrow: {
		num: 88,
		accuracy: 90,
		basePower: 60,
		type: "Rock",
		category: "Physical",
		name: "Rock Throw",
		pp: 32,
		priority: 0,
		critRatio: 6,
		flags: { throw: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "Doubles: If both targets are fliers, 2x power",
		shortDesc: "Doubles: If both targets are fliers, 2x power",
		target: "normal",
		// Retargeting has to happen in onModifyMove, not onTry - by the time onTry fires (inside
		// trySpreadMoveHit), the targets array has already been resolved and passed in, so
		// mutating move.target there has no effect on who gets hit this turn. onModifyMove fires
		// early enough in runMove that the engine notices move.target changed (comparing against
		// baseTarget) and recomputes the actual target(s) via getRandomTarget - the same mechanism
		// Curse's own self/normal retargeting already relies on.
		onModifyMove(move, source, target) {
			const foeActive = source.side.foe.active.filter(p => !p.fainted);
			if (foeActive.length && foeActive.every(p => !p.isGrounded())) {
				this.debug('Rock Throw airborne boost');
				(move as any).airborneSpread = true;
				move.target = 'allAdjacentFoes';
			}
		},
		onBasePower(basePower, source, target, move) { // Double power if all opposing Pokémon are airborne
			if ((move as any).airborneSpread) { return this.chainModify(2); }
		},
		onAfterMove(source, target, move) {
			if ((move as any).airborneSpread) {
				this.add('-message', `${source.name} hit 2 birds with 1 stone!`);
			}
		},
	},
	rocktomb: {
		num: 317,
		accuracy: 85,
		basePower: 60,
		type: "Rock",
		category: "Physical",
		name: "Rock Tomb",
		pp: 28,
		priority: 0,
		critRatio: 6,
		flags: { binding: 1, crush: 1, protect: 1, mirror: 1, metronome: 1 },
		secondaries: [
		   { chance: 100, boosts: { spe: -1 }, },
		   { chance: 100, volatileStatus: 'partiallytrapped', },
	   ],
		desc: "Lowers target's Speed [-1 stage]. BINDING: For 5 turns, traps target, grounds fliers, and deals 1/8HP [1/6HP with Grip Claw, 1/5HP with Binding Band] at the end of each turn",
		shortDesc: "100% -1 Speed: Target. Inflicts Bind",
		target: "normal",
	},
	rockwrecker: {
		num: 439,
		accuracy: 90,
		basePower: 150,
		type: "Rock",
		category: "Physical",
		name: "Rock Wrecker",
		pp: 6,
		priority: 0,
		critRatio: 6,
		flags: { protect: 1, bullet: 1, mirror: 1, metronome: 1, failinstruct: 1, cantusetwice: 1 },
		secondary: null,
		desc: "Cannot use twice in a row",
		shortDesc: "Cannot use twice in a row",
		target: "normal",
	},
	rollout: {
		num: 205,
		accuracy: 90,
		basePower: 30,
		basePowerCallback(pokemon, target, move) {
			let bp = move.basePower;
			const rolloutData = pokemon.volatiles['rollout'];
			if (rolloutData?.hitCount) { bp *= 2 ** rolloutData.contactHitCount; }
			if (rolloutData && pokemon.status !== 'slp' && !pokemon.hasAbility('comatose') && !pokemon.hasAbility('dreamer')) {
				rolloutData.hitCount++;
				rolloutData.contactHitCount++;
				if (rolloutData.hitCount < 5) { rolloutData.duration = 2; }
			}
			if (pokemon.volatiles['defensecurl']) { bp *= 2; }
			this.debug(`BP: ${bp}`);
			return bp;
		},
		type: "Rock",
		category: "Physical",
		name: "Rollout",
		pp: 32,
		priority: 0,
		critRatio: 6,
		flags: { contact: 1, spin: 1, protect: 1, mirror: 1, metronome: 1, failinstruct: 1, noparentalbond: 1 },
		onModifyMove(move, pokemon, target) {
			if (pokemon.volatiles['rollout'] || pokemon.status === 'slp' || pokemon.hasAbility('comatose') || pokemon.hasAbility('dreamer') || !target) return;
			pokemon.addVolatile('rollout');
			if (move.sourceEffect) pokemon.lastMoveTargetLoc = pokemon.getLocOf(target);
		},
		onAfterMove(source, target, move) {
			const rolloutData = source.volatiles["rollout"];
			if (rolloutData && rolloutData.hitCount === 5 && rolloutData.contactHitCount < 5) { // this conditions can only be met in gen7 and gen8dlc1 see `disguise` and `iceface` abilities in the resp mod folders
				source.addVolatile("rolloutstorage");
				source.volatiles["rolloutstorage"].contactHitCount = rolloutData.contactHitCount;
			}
		},
		condition: {
			duration: 1,
			onLockMove: 'rollout',
			onStart() {
				this.effectState.hitCount = 0;
				this.effectState.contactHitCount = 0;
			},
			onResidual(target) { 
				if (target.lastMove && target.lastMove.id === 'struggle') { delete target.volatiles['rollout']; }
			},
		},
		secondary: null,
		target: "normal",
	},
	sacredfire: {
		num: 221,
		accuracy: 95,
		basePower: 100,
		type: "Fire",
		category: "Physical",
		name: "Sacred Fire",
		pp: 8,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, defrost: 1, metronome: 1 },
		secondary: { chance: 50, status: 'brn',  },
		desc: "50% chance to Burn target",
		shortDesc: "50% Burn",
		target: "normal",
	},
	sacredsword: {
		num: 533,
		accuracy: 100,
		basePower: 90,
		type: "Fighting",
		category: "Physical",
		name: "Sacred Sword",
		pp: 20,
		priority: 0,
		critRatio: 5,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1, slicing: 1 },
		ignoreEvasion: true,
		ignoreDefensive: true,
		onHit(target, source) { if (target.status === 'fear') target.cureStatus(); },
		secondary: null,
		desc: "Ignores target's evasion and defensive stat changes. Cures target of Fear",
		shortDesc: "Ignores boosts. Cures target of Fear",
		target: "normal",
	},
	saltcure: {
		num: 864,
		accuracy: 100,
		basePower: 40,
		type: "Rock",
		category: "Physical",
		name: "Salt Cure",
		pp: 11,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1 },
		condition: {
			noCopy: true,
			onStart(pokemon) { if (!pokemon.hasType(['Ghost'])) { this.add('-start', pokemon, 'Salt Cure'); } },
			onResidualOrder: 13,
			onResidualSubOrder: 5,
			onResidual(pokemon) { this.damage(pokemon.baseMaxhp / (pokemon.hasType(['Water', 'Steel']) ? 4 : 8)); },
			onEnd(pokemon) { this.add('-end', pokemon, 'Salt Cure'); },
		},
		secondary: { chance: 100, volatileStatus: 'saltcure', },
		onEffectiveness(typeMod, target, type) { if (type === 'Ghost') { return 1; } },
		onHit(target, source, move) {
			if (target.hasType('Ghost') && target.side.active.length > 1 && !target.forceSwitchFlag && !target.fainted) {
				target.forceSwitchFlag = true;
				this.add('-message', `${target.name} was exorcised`);
			}
		},
		desc: "Deals 1/8HP [1/4 on Steel, Water types] each turn. Super Effective on Ghost types, phases Ghosts out",
		shortDesc: "Deals 1/8HP [1/4 on Steel, Water types] each turn. Super Effective on Ghost types, phases Ghosts out",
		target: "normal",
	},
	sandtomb: {
		num: 328,
		accuracy: 90,
		basePower: 55,
		type: "Ground",
		category: "Physical",
		name: "Sand Tomb",
		pp: 28,
		priority: 0,
		critRatio: 1,
		flags: { binding: 1, protect: 1, mirror: 1, metronome: 1 },
		volatileStatus: 'partiallytrapped',
		secondary: null,
		desc: "BINDING: For 5 turns, traps target, grounds fliers, and deals 1/8HP [1/6HP with Grip Claw, 1/5HP with Binding Band] at the end of each turn",
		shortDesc: "Inflicts Bind",
		target: "normal",
	},
	scaleshot: {
		num: 799,
		accuracy: 90,
		basePower: 25,
		type: "Dragon",
		category: "Physical",
		name: "Scale Shot",
		pp: 16,
		priority: 0,
		critRatio: 5,
		flags: { throw: 1, protect: 1, mirror: 1, metronome: 1 },
		multihit: [2, 5],
		selfBoost: {boosts: {def: -1,spe: 1,},},
		secondary: null,
		desc: "Hits 2-5 times. Lowers user's Defense [-1 stage]. boosts user's Speed [+1 stage]",
		shortDesc: "Hits 2-5 times. -1 DEF: User. +1 SPE: User ",
		target: "normal",
	},
	scratch: {
		num: 10,
		accuracy: 100,
		basePower: 40,
		type: "Normal",
		category: "Physical",
		name: "Scratch",
		pp: 64,
		priority: 0,
		critRatio: 4,
		flags: { claw: 1, contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "",
		shortDesc: "",
		target: "normal",
	},
	seedbomb: {
		num: 402,
		accuracy: 100,
		basePower: 80,
		type: "Grass",
		category: "Physical",
		name: "Seed Bomb",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { bomb: 1, throw: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "",
		shortDesc: "",
		target: "normal",
	},
	seismictoss: {
		num: 69,
		accuracy: 100,
		basePower: 0,
		damage: 'level',
		type: "Fighting",
		category: "Physical",
		name: "Seismic Toss",
		pp: 32,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, launch: 1, throw: 1, protect: 1, mirror: 1, nonsky: 1, metronome: 1 },
		secondary: null,
		desc: "Deals damage equal to the user's Level",
		shortDesc: "Deals damage equal to the user's Level",
		target: "normal",
	},
	selfdestruct: {
		num: 120,
		accuracy: 100,
		basePower: 270,
		type: "Normal",
		category: "Physical",
		name: "Self-Destruct",
		pp: 1,
		priority: 0,
		critRatio: 15,
		flags: { explosive: 1, protect: 1, mirror: 1, metronome: 1, noparentalbond: 1 },
		selfdestruct: "always",
		secondary: null,
		desc: "User faints after use",
		shortDesc: "Kills the user",
		target: "allAdjacent",
	},
	shadowbone: {
		num: 708,
		accuracy: 100,
		basePower: 85,
		type: "Ghost",
		category: "Physical",
		name: "Shadow Bone",
		pp: 16,
		priority: 0,
		critRatio: 3,
		flags: { shadow: 1, weapon: 1, protect: 1, mirror: 1, metronome: 1 },
		secondaries: [
			{ chance: 20, boosts: { def: -1 }, },
		    { chance: 30, volatileStatus: 'curse', },
	    ],
	    weaponmove: true,
		weaponDamage: 4,
		desc: "30% chance to Curse target. 20% chance to lower target's Defense [-1 stage]",
		shortDesc: "30% Curse. 20% -1 DEF: Target",
		target: "normal",
	},
	shadowclaw: {
		num: 421,
		accuracy: 100,
		basePower: 75,
		type: "Ghost",
		category: "Physical",
		name: "Shadow Claw",
		pp: 20,
		priority: 0,
		critRatio: 7,
		flags: { claw: 1, shadow: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 10, status: 'fear' },
		desc: "10% chance to Fear target",
		shortDesc: "10% Fear",
		target: "normal",
	},
	shadowforce: {
		num: 467,
		accuracy: 100,
		basePower: 140,
		type: "Ghost",
		category: "Physical",
		name: "Shadow Force",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { shadow: 1, charge: 1, mirror: 1, metronome: 1, nosleeptalk: 1, noassist: 1, failinstruct: 1, nosketch: 1, },
		breaksProtect: true,
		pierce: [1, 1],
		onTryMove(attacker, defender, move) {
			if (attacker.removeVolatile(move.id)) { return; }
			this.add('-prepare', attacker, move.name);
			if (!this.runEvent('ChargeMove', attacker, defender, move)) { return;}
			attacker.addVolatile('twoturnmove', defender);
			return null;
		},
		condition: {
			duration: 2,
			onInvulnerability: false,
		},
		secondary: { chance: 10, volatileStatus: 'curse' },
		desc: "Disappears turn 1. Attacks on turn 2. Bypasses and Breaks protection effects. 10% chance to Curse target",
		shortDesc: "Disappears turn 1. Hits turn 2. Break protection. 10% Curse",
		target: "normal",
	},
	shadowpunch: {
		num: 325,
		accuracy: true,
		basePower: 75,
		type: "Ghost",
		category: "Physical",
		name: "Shadow Punch",
		pp: 16,
		priority: 0,
		critRatio: 3,
		flags: { shadow: 1, protect: 1, mirror: 1, punch: 1, metronome: 1 },
		secondary: { chance: 20, volatileStatus: 'curse' },
		desc: "20% chance to Curse target",
		shortDesc: "20% Curse",
		target: "normal",
	},
	shadowsneak: {
		num: 425,
		accuracy: 100,
		basePower: 40,
		type: "Ghost",
		category: "Physical",
		name: "Shadow Sneak",
		pp: 30,
		priority: 1,
		critRatio: 2,
		flags: { shadow: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 20, status: 'fear' },
		desc: "+1 priority. 20% chance to Fear target",
		shortDesc: "+1 priority. 20% Fear",
		target: "normal",
	},
	skittersmack: {
		num: 806,
		accuracy: 100,
		basePower: 70,
		type: "Bug",
		category: "Physical",
		name: "Skitter Smack",
		pp: 20,
		priority: 0,
		critRatio: 3,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 100, boosts: {spa: -1,}, },
		desc: "Lowers target's Special Attack [-1 stage]",
		shortDesc: "-1 SpATK: Target",
		target: "normal",
	},
	skyattack: {
		num: 143,
		accuracy: 95,
		basePower: 115,
		type: "Flying",
		category: "Physical",
		name: "Sky Attack",
		pp: 6,
		priority: 0,
		critRatio: 7,
		flags: { magic: 1, protect: 1, mirror: 1, distance: 1, metronome: 1 },
		onTryMove(pokemon, target, move) {
			const volatile = pokemon.volatiles['skyattack'];
			if (!volatile || pokemon.isChargeProtected()) return;
			if (pokemon.volatiles['curse']) {
				this.attrLastMove('[still]');
				this.add('-message', `${pokemon.name}'s Sky Attack was interrupted by Curse!`);
				pokemon.removeVolatile('skyattack');
				return null;
			}
			const attacks = pokemon.attackedBy.slice(volatile.attackCount || 0);
			const interruptingAttack = attacks.find(entry => {
				if (!entry.thisTurn || !entry.move) return false;
				const attack = this.dex.getActiveMove(entry.move);
				return attack.type === 'Dark' || !!attack.flags?.drain || !!attack.flags?.shadow;
			});
			if (interruptingAttack?.move) {
				const attack = this.dex.getActiveMove(interruptingAttack.move);
				let reason = 'a Dark type move!';
				if (attack.flags?.shadow) { reason = 'a Shadow move!'; }
				else if (attack.flags?.drain) { reason = 'a Draining move!'; }
				this.attrLastMove('[still]');
				this.add('-message', `${pokemon.name}'s charge was interrupted by ${reason}`);
				pokemon.removeVolatile('skyattack');
				return null;
			}
		},
		priorityChargeCallback(pokemon) {
			pokemon.addVolatile('skyattack');
			const volatile = pokemon.volatiles['skyattack'];
			if (volatile) volatile.attackCount = pokemon.attackedBy.length;
			this.add('-start', pokemon, 'move: Sky Attack', '[glowing]');
		},
		// The interrupt branches in onTryMove above already remove the volatile when the charge
		// is broken early, but on a normal successful (or merely missed) resolution nothing did -
		// it just sat there until its own duration:1 expired at end-of-turn cleanup, reading as
		// "still glowing" for the rest of that turn even though the attack already happened.
		// Beak Blast already uses this exact pattern for its own priority-charge cleanup.
		onAfterMove(pokemon) { pokemon.removeVolatile('skyattack'); },
		condition: {
			duration: 1,
			onStart(target) {
				this.effectState.attackCount = target.attackedBy.length;
			},
			// Every removeVolatile('skyattack') call site (onAfterMove above, and both
			// interrupt branches in onTryMove) removed this purely server-side with no onEnd -
			// no '-end' message ever reached the client, so its "glowing" status icon kept
			// showing indefinitely even after the volatile was already gone, surviving into
			// later turns. Silent since the attack/interrupt messages already say what happened.
			onEnd(pokemon) { this.add('-end', pokemon, 'move: Sky Attack', '[glowing]', '[silent]'); },
		},
		secondary: { chance: 20, volatileStatus: 'flinch', },
		desc: "User begins glowing at the start of the turn, then attacks at normal speed order. Fails if user is Cursed, or hit by a Dark type, Draining, or Shadow move before Sky Attack goes off. 20% Flinch chance; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "Glows at the start of the turn, then attacks at normal speed. Fails if cursed or interrupted. 20% Flinch; MAGIC",
		target: "normal",
	},
	skydrop: {
		num: 507,
		accuracy: 100,
		basePower: 60,
		type: "Flying",
		category: "Physical",
		name: "Sky Drop",
		pp: 8,
		priority: 0,
		critRatio: 4,
		flags: { airborne: 1, contact: 1, charge: 1, protect: 1, mirror: 1, gravity: 1, distance: 1, metronome: 1, nosleeptalk: 1, noassist: 1, failinstruct: 1,},
		onModifyMove(move, source) {
			if (!source.volatiles['skydrop']) {
				move.accuracy = true;
				delete move.flags['contact'];
			}
		},
		onMoveFail(target, source) {
			if (source.volatiles['twoturnmove'] && source.volatiles['twoturnmove'].duration === 1) {
				source.removeVolatile('skydrop');
				source.removeVolatile('twoturnmove');
				if (target === this.effectState.target) { this.add('-end', target, 'Sky Drop', '[interrupt]'); }
			}
		},
		onTry(source, target) { return !target.fainted;},
		onTryHit(target, source, move) {
			if (source.removeVolatile(move.id)) {
				if (target !== source.volatiles['twoturnmove'].source) return false;
				if (target.hasType('Flying')) {
					this.add('-immune', target);
					return null;
				}
			} else {
				if (target.volatiles['substitute'] || target.isAlly(source)) { return false; }
				if (target.getWeight() >= 2000 && !source.hasAbility('cargoflier') && !target.hasAbility('cargoflier')) {
					this.add('-fail', target, 'move: Sky Drop', '[heavy]');
					return null;
				}
				this.add('-prepare', source, move.name, target);
				source.addVolatile('twoturnmove', target);
				return null;
			}
		},
		onHit(target, source) { if (target.hp) this.add('-end', target, 'Sky Drop'); },
		condition: {
			duration: 2,
			onAnyDragOut(pokemon) { if (pokemon === this.effectState.target || pokemon === this.effectState.source) return false; },
			onFoeTrapPokemonPriority: -15,
			onFoeTrapPokemon(defender) {
			if (defender !== this.effectState.source) return;
			defender.trapped = true;
		},
		onFoeBeforeMovePriority: 12,
		onFoeBeforeMove(attacker, defender, move) {
			if (attacker === this.effectState.source) {
				attacker.activeMoveActions--;
				this.debug('Sky drop nullifying.');
				return null;
			}
		},
		onRedirectTargetPriority: 99,
		onRedirectTarget(target, source, source2) {
			if (source !== this.effectState.target) return;
			if (this.effectState.source.fainted) return;
			return this.effectState.source;
		},
		onAnyInvulnerability(target, source, move) {
			if (target !== this.effectState.target && target !== this.effectState.source) { return; }
			if (source === this.effectState.target && target === this.effectState.source) { return; }
			if (target.hasSkyHighBypassAbility(source)) return;
			if (['gust', 'twister', 'skyuppercut', 'thunder', 'hurricane', 'smackdown', 'thousandarrows'].includes(move.id)) { return; }
			return false;
		},
		onAnyBasePower(basePower, target, source, move) {
			if (target !== this.effectState.target && target !== this.effectState.source) { return; }
			if (source === this.effectState.target && target === this.effectState.source) { return; }
			if (move.id === 'gust' || move.id === 'twister') {
				this.debug('BP doubled on midair target');
				return this.chainModify(2);
			}
		},
		onFaint(target) { if (target.volatiles['skydrop'] && target.volatiles['twoturnmove'].source) { this.add('-end', target.volatiles['twoturnmove'].source, 'Sky Drop', '[interrupt]'); } },
		},
		secondary: null,
		desc: "Carries target to the Sky turn 1. Attacks on turn 2. Target cannot move while they are in the sky. Fails if Target≥200kg; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball",
		shortDesc: "User annd target fly up turn 1. Hits turn 2. Fails if Target≥200kg; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball",
		target: "normal",
	},
	skyuppercut: {
		num: 327,
		accuracy: 90,
		basePower: 95,
		type: "Fighting",
		category: "Physical",
		name: "Sky Uppercut",
		pp: 16,
		priority: 0,
		critRatio: 6,
		flags: { airborne: 1, contact: 1, punch: 1, protect: 1, mirror: 1, gravity: 1,  metronome: 1 },
		onEffectiveness(typeMod, target, type) { if (type === 'Flying') return 0; },
		secondary: null,
		desc: "Ignores Flying resistance, hits neutrally. Can hit during invul phase of Bounce/Fly/Sky Drop; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball",
		shortDesc: "Ignores Flying resistance, hits neutrally. Can hit during invul phase of Bounce/Fly/Sky Drop; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball",
		target: "normal",
	},
	slam: {
		num: 21,
		accuracy: 75,
		basePower: 80,
		type: "Normal",
		category: "Physical",
		name: "Slam",
		pp: 28,
		priority: 0,
		critRatio: 3,
		flags: { contact: 1, protect: 1, mirror: 1, nonsky: 1, metronome: 1 },
		secondary: null,
		desc: "",
		shortDesc: "",
		target: "normal",
	},
	slash: {
		num: 163,
		accuracy: 100,
		basePower: 77,
		type: "Normal",
		category: "Physical",
		name: "Slash",
		pp: 24,
		priority: 0,
		critRatio: 7,
		flags: { contact: 1, claw: 1, slicing: 1, protect: 1, mirror: 1, metronome: 1},
		secondary: null,
		desc: "",
		shortDesc: "",
		target: "normal",
	},
	smackdown: {
		num: 479,
		accuracy: 100,
		basePower: 60,
		type: "Rock",
		category: "Physical",
		name: "Smack Down",
		pp: 20,
		priority: 0,
		critRatio: 5,
		flags: { protect: 1, mirror: 1, nonsky: 1, metronome: 1 },
		volatileStatus: 'smackdown',
		condition: {
			noCopy: true,
			onStart(pokemon) {
				let applies = false;
				if (pokemon.hasType('Flying') || pokemon.hasAbility('levitate')) applies = true;
				if (pokemon.hasItem('ironball') || pokemon.volatiles['ingrain'] || this.field.getPseudoWeather('gravity')) applies = false;
				if (pokemon.removeVolatile('fly') || pokemon.removeVolatile('bounce') || pokemon.removeVolatile('skydrop') || pokemon.removeVolatile('leap')) {
					applies = true;
					this.queue.cancelMove(pokemon);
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
				if (!applies) return false;
				this.add('-start', pokemon, 'Smack Down');
			},
			onRestart(pokemon) {
				if (pokemon.removeVolatile('fly') || pokemon.removeVolatile('bounce')) {
					this.queue.cancelMove(pokemon);
					pokemon.removeVolatile('twoturnmove');
					this.add('-start', pokemon, 'Smack Down');
				}
			}, // groundedness implemented in pokemon.ts#isGrounded
		},
		secondary: null,
		desc: "Grounds fliers",
		shortDesc: "Grounds fliers",
		target: "normal",
	},
	smartstrike: {
		num: 684,
		accuracy: true,
		basePower: 70,
		type: "Steel",
		category: "Physical",
		name: "Smart Strike",
		pp: 16,
		priority: 0,
		critRatio: 5,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "",
		shortDesc: "",
		target: "normal",
	},
	solarblade: {
		num: 669,
		accuracy: 100,
		basePower: 125,
		type: "Grass",
		category: "Physical",
		name: "Solar Blade",
		pp: 12,
		priority: 0,
		critRatio: 3,
		flags: { contact: 1, light: 1, slicing: 1, solar: 1, charge: 1, protect: 1, mirror: 1, metronome: 1, nosleeptalk: 1, failinstruct: 1 },
		onTryMove(attacker, defender, move) {
			if (attacker.removeVolatile(move.id)) { return; }
			this.add('-prepare', attacker, move.name);
			if (['sunnyday', 'desolateland'].includes(attacker.effectiveWeather())) {
				this.attrLastMove('[still]');
				this.addMove('-anim', attacker, move.name, defender);
				return;
			}
			if (!this.runEvent('ChargeMove', attacker, defender, move)) { return; }
			attacker.addVolatile('twoturnmove', defender);
			return null;
		},
		onBasePower(basePower, pokemon, target) {
			const weakWeathers = ['raindance', 'primordialsea', 'sandstorm', 'hail', 'snowscape'];
			if (weakWeathers.includes(pokemon.effectiveWeather())) {
				this.debug('weakened by weather');
				return this.chainModify(0.5);
			}
		},
		secondary: null,
		desc: "Charges up on first turn, attacks on the second turn. Skips charge under Sun",
		shortDesc: "Charges up turn 1. Hits turn 2. Skips charge under Sun",
		target: "normal",
	},
	solarspinner: {
		num: 12030,
		accuracy: 100,
		basePower: 77,
		type: "Psychic",
		category: "Physical",
		name: "Solar Spinner",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { beam: 1, light: 1, solar: 1, spin: 1, protect: 1, mirror: 1, metronome: 1},
		onTryHit(pokemon) { // will shatter screens through sub, before you hit
			pokemon.side.removeSideCondition('reflect');
			pokemon.side.removeSideCondition('lightscreen');
			pokemon.side.removeSideCondition('auroraveil');
		},
		onModifyMove(move, pokemon, target) {
			switch (target?.effectiveWeather()) {
			case 'sunnyday':
			case 'desolateland':
				move.basePower = move.basePower * 1.5;
				break;
			}
		},
		secondary: {chance: 20, status: 'brn', },
		desc: "20% chance to Burn target. Clears screens. Under Sun, 1.5x power",
		shortDesc: "20% Burn. Clears screens. Under Sun 1.5xBP",
		target: "normal",
	},
	spark: {
		num: 209,
		accuracy: 100,
		basePower: 65,
		type: "Electric",
		category: "Physical",
		name: "Spark",
		pp: 32,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, crash: 1, protect: 1, mirror: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 12 : 24)), source, source, this.dex.conditions.get('Spark')); },
		secondary: { chance: 30, status: 'par', },
		desc: "30% chance to Paralyze target; CRASH: User takes 1/24HP as damage when this move misses or is blocked",
		shortDesc: "30% Paralyze; CRASH: User takes 1/24HP as damage when this move misses or is blocked",
		target: "normal",
	},
	spinout: {
		num: 859,
		accuracy: 100,
		basePower: 100,
		type: "Steel",
		category: "Physical",
		name: "Spin Out",
		pp: 10,
		priority: 0,
		critRatio: 5,
		flags: { contact: 1, spin: 1, protect: 1, mirror: 1, metronome: 1 },
		self: {boosts: {spe: -1,},},
		secondary: null,
		desc: "Lowers the user's Speed [-1 stage]",
		shortDesc: "-1 SPE: User",
		target: "normal",
	},
	spiritbreak: {
		num: 789,
		accuracy: 100,
		basePower: 75,
		type: "Fairy",
		category: "Physical",
		name: "Spirit Break",
		pp: 16,
		priority: 0,
		critRatio: 3,
		flags: { aura: 1, contact: 1, protect: 1, mirror: 1 },
		secondary: { chance: 100, boosts: {spa: -1,}, },
		desc: "Lowers the user's Special Attack [-1 stage]",
		shortDesc: "-1 Sp.ATK: Target",
		target: "normal",
	},
	spiritshackle: {
		num: 662,
		accuracy: 100,
		basePower: 95,
		type: "Ghost",
		category: "Physical",
		name: "Spirit Shackle",
		pp: 12,
		priority: 0,
		critRatio: 3,
		flags: { pierce: 1, shadow: 1, protect: 1, mirror: 1, metronome: 1 },
		pierce: [1, 5],
		   secondaries: [
			   { chance: 100, onHit(target, source, move) { if (source.isActive) target.addVolatile('trapped', source, move, 'trapper'); }, },
			   { chance: 10, volatileStatus: 'curse', },
		   ],
		desc: "Traps target. 10% chance to Curse target; PIERCE: Breaks through protection effects, dealing 1/6 the usual damage",
		shortDesc: "Traps target. 10% Curse; PIERCE: Breaks through protection effects, dealing 1/6 the usual damage",
		target: "normal",
	},
	steamroller: {
		num: 537,
		accuracy: 100,
		basePower: 85,
		type: "Bug",
		category: "Physical",
		name: "Steamroller",
		pp: 24,
		priority: 0,
		critRatio: 5,
		flags: { contact: 1, crush: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 20, volatileStatus: 'flinch', },
		onAfterHit(target, source) { if (source.hp) { this.field.clearTerrain(); } },
		onAfterSubDamage(damage, target, source) { if (source.hp) { this.field.clearTerrain(); } },
		onBasePower(basePower, source, target, move) {
			if (this.field.terrain) {
				this.debug('steel roller terrain boost');
				return 120;
			}
		},
		desc: "20% chance to Flinch target. 1.5x power over any Terrain. Removes terrain on-hit",
		shortDesc: "20% Flinch. 1.5x power over any Terrain. Removes terrain on-hit",
		target: "normal",
	},
	steelroller: {
		num: 798,
		accuracy: 100,
		basePower: 75,
		type: "Steel",
		category: "Physical",
		name: "Steel Roller",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, crush: 1, spin: 1, protect: 1, mirror: 1, metronome: 1 },
		onHit() { this.field.clearTerrain(); },
		onAfterSubDamage() { this.field.clearTerrain(); },
		onBasePower(basePower, source, target, move) {
			if (this.field.terrain) {
				this.debug('steel roller terrain boost');
				return 120;
			}
		},
		secondary: null,
		desc: "Removes terrain on-hit. 1.5x power over any Terrain.",
		shortDesc: "Removes terrain on-hit. 1.5x power over any Terrain.",
		target: "normal",
	},
	steelwing: {
		num: 211,
		accuracy: 95,
		basePower: 75,
		type: "Steel",
		category: "Physical",
		name: "Steel Wing",
		pp: 24,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, wing: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 20, self: {boosts: {def: 1,},}, },
		desc: "20% chance to boost user's Defense [+1 stage]",
		shortDesc: "20% +1 DEF: User",
		target: "normal",
	},
	stomp: {
		num: 23,
		accuracy: 100,
		basePower: 65,
		type: "Normal",
		category: "Physical",
		name: "Stomp",
		pp: 32,
		priority: 0,
		critRatio: 7,
		flags: { contact: 1, protect: 1, mirror: 1, nonsky: 1, metronome: 1 },
		secondary: { chance: 30, volatileStatus: 'flinch', },
		onBasePower(basePower, attacker, defender, move) {
			const atkH = attacker.getHeightm?.();
			const defH = defender.getHeightm?.();
			if (atkH && defH && atkH >= 5 * defH) return this.chainModify(2);
		},
		desc: "30% chance to Flinch target. 2x power if target's Height is at least 5x smaller than the user's",
		shortDesc: "30% Flinch. 2x power if target's Height is at least 5x smaller than the user's",
		target: "normal",
	},
	stompingtantrum: {
		num: 707,
		accuracy: 100,
		basePower: 75,
		onBasePower(basePower, attacker, defender, move) {
			const atkH = attacker.getHeightm?.();
			const defH = defender.getHeightm?.();
			if (atkH && defH && atkH >= 5 * defH) return this.chainModify(2);
		},
		basePowerCallback(pokemon, target, move) {
			if (pokemon.moveLastTurnResult === false) {
				this.debug('doubling Stomping Tantrum BP due to previous move failure');
				return move.basePower * 2;
			}
			return move.basePower;
		},
		type: "Ground",
		category: "Physical",
		name: "Stomping Tantrum",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, kick: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		
		desc: "2x power if target's Height is at least 5x smaller than the user's. 2x power if user's previous move failed. These effects stack",
		shortDesc: "2x power if target's Height is at least 5x smaller than the user's. 2x power if user's previous move failed. These effects stack",
		target: "normal",
	},
	stoneaxe: {
		num: 830,
		accuracy: 90,
		basePower: 85,
		type: "Rock",
		category: "Physical",
		name: "Stone Axe",
		pp: 20,
		priority: 0,
		critRatio: 6,
		flags: { slicing: 1, weapon: 1, protect: 1, mirror: 1, metronome: 1 },
		onAfterHit(target, source, move) { if (!move.hasSheerForce && source.hp) { for (const side of source.side.foeSidesWithConditions()) { side.addSideCondition('stealthrock'); } } },
		onAfterSubDamage(damage, target, source, move) { if (!move.hasSheerForce && source.hp) { for (const side of source.side.foeSidesWithConditions()) { side.addSideCondition('stealthrock'); } } },
		secondary: {}, // Sheer Force-boosted
		desc: "Sets Stealth Rocks on-hit",
		shortDesc: "Sets Stealth Rocks on-hit",
		target: "normal",
	},
	stoneedge: {
		num: 444,
		accuracy: 80,
		basePower: 100,
		type: "Rock",
		category: "Physical",
		name: "Stone Edge",
		pp: 8,
		priority: 0,
		critRatio: 8,
		flags: { launch: 1, pierce: 1, protect: 1, mirror: 1, metronome: 1 },
		pierce: [1, 4],
		secondary: null,
		desc: "PIERCE: Breaks through protection effects, dealing 1/4 the usual damage",
		shortDesc: "PIERCE: Breaks through protection effects, dealing 1/4 the usual damage",
		target: "normal",
	},
	strength: {
		num: 70,
		accuracy: 100,
		basePower: 80,
		type: "Normal",
		category: "Physical",
		name: "Strength",
		pp: 24,
		priority: 0,
		critRatio: 2,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		onTryHit(pokemon) {
			// will shatter screens through sub, before you hit
			let brokeScreen = false;
			if (pokemon.side.sideConditions['reflect']) {
				pokemon.side.removeSideCondition('reflect');
				brokeScreen = true;
			}
			if (pokemon.side.sideConditions['lightscreen']) {
				pokemon.side.removeSideCondition('lightscreen');
				brokeScreen = true;
			}
			if (pokemon.side.sideConditions['auroraveil']) {
				pokemon.side.removeSideCondition('auroraveil');
				brokeScreen = true;
			}
			if (brokeScreen) { this.boost({atk: 1}, pokemon, pokemon, null, true); }
		},
		
		secondary: null,
		desc: "Breaks screens. If a screen is broken, boost user's Attack [+1 stage]",
		shortDesc: "Breaks screens. If a screen is broken, +1 ATK: User",
		target: "normal",
	},
	struggle: {
		num: 165,
		accuracy: true,
		basePower: 15,
		type: "Banal",
		category: "Physical",
		name: "Struggle",
		pp: 1,
		noPPBoosts: true,
		priority: 0,
		critRatio: 0,
		flags: { contact: 1, protect: 1, failencore: 1, failmefirst: 1, nosleeptalk: 1, noassist: 1, failcopycat: 1, failmimic: 1, failinstruct: 1, nosketch: 1,},
		onModifyMove(move, pokemon, target) { this.add('-activate', pokemon, 'move: Struggle'); },
		struggleRecoil: true,
		secondary: null,
		target: "randomNormal",
	},
	suckerpunch: {
		num: 389,
		accuracy: 100,
		basePower: 70,
		type: "Dark",
		category: "Physical",
		name: "Sucker Punch",
		pp: 6,
		priority: 1,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		onTry(source, target) {
			const action = this.queue.willMove(target);
			const move = action?.choice === 'move' ? action.move : null;
			if (!move || (move.category === 'Status' && move.id !== 'mefirst') || target.volatiles['mustrecharge']) { return false; }
		},
		secondary: null,
		desc: "+1 priority. Fails unless target selected a damaging move",
		shortDesc: "+1 priority. Fails unless target selected a damaging move",
		target: "normal",
	},
	sunsteelstrike: {
		num: 713,
		accuracy: 100,
		basePower: 100,
		type: "Steel",
		category: "Physical",
		name: "Sunsteel Strike",
		pp: 8,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, solar: 1, protect: 1, mirror: 1 },
		ignoreAbility: true,
		secondary: null,
		desc: "Ignores the target's abilities",
		shortDesc: "Ignores the target's abilities",
		target: "normal",
	},
	supercellslam: {
		num: 916,
		accuracy: 95,
		basePower: 110,
		type: "Electric",
		category: "Physical",
		name: "Supercell Slam",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { airborne: 1, contact: 1, crash: 1, kick: 1, protect: 1, mirror: 1, gravity: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) {
			this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 3 : 6)), source, source, this.dex.conditions.get('Supercell Slam'));
			if (source.hasType('Electric')) {
				source.setType(source.getTypes(true).map(type => type === "Electric" ? "???" : type));
				this.add('-start', source, 'typechange', source.getTypes().join('/'), '[from] move: Supercell Slam');
			}
		},
		secondary: null,
		desc: "AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron BallCRASH: User takes 1/6HP as damage, and loses their Electric type when this move misses or is blocked",
		shortDesc: "AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron BallCRASH: User takes 1/6HP as damage, and loses their Electric type when this move misses or is blocked",
		target: "normal",
	},
	superfang: {
		num: 162,
		accuracy: 90,
		basePower: 0,
		damageCallback(pokemon, target) { return this.clampIntRange(target.getUndynamaxedHP() / 2, 1); },
		type: "Normal",
		category: "Physical",
		name: "Super Fang",
		pp: 16,
		priority: 0,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		target: "normal",
	},
	superpower: {
		num: 276,
		accuracy: 100,
		basePower: 120,
		type: "Fighting",
		category: "Physical",
		name: "Superpower",
		pp: 8,
		priority: 0,
		critRatio: 6,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		self: {boosts: {atk: -1, def: -1,},},
		secondary: null,
		desc: "Lowers user's Attack and Defense [-1 stage]",
		shortDesc: "-1 ATK & -1 DEF: User",
		target: "normal",
	},
	surgingstrikes: {
		num: 818,
		accuracy: 100,
		basePower: 25,
		type: "Water",
		category: "Physical",
		name: "Surging Strikes",
		pp: 6,
		priority: 0,
		critRatio: 15,
		flags: { contact: 1, punch: 1, protect: 1, mirror: 1 },
		willCrit: true,
		multihit: 3,
		secondary: null,
		target: "normal",
	},
	swoop: {
		num: 13400,
		accuracy: 100,
		basePower: 75,
		type: "Flying",
		category: "Physical",
		name: "Swoop",
		pp: 20,
		priority: 0,
		critRatio: 6,
		flags: { contact: 1, airborne: 1, claw: 1, kick: 1, protect: 1 },
		secondary: null,
		desc: "AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball",
		shortDesc: "AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball",
		target: "normal",
	},
	tackle: {
		num: 33,
		accuracy: 100,
		basePower: 40,
		type: "Normal",
		category: "Physical",
		name: "Tackle",
		pp: 64,
		priority: 0,
		critRatio: 1,
		flags: { contact: 1, crash: 1, protect: 1, mirror: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 12 : 24)), source, source, this.dex.conditions.get('Tackle')); },
		secondary: null,
		desc: "CRASH: User takes 1/24HP as damage when this move misses or is blocked",
		shortDesc: "CRASH: User takes 1/24HP as damage when this move misses or is blocked",
		target: "normal",
	},
	tailslap: {
		num: 541,
		accuracy: 90,
		basePower: 25,
		type: "Normal",
		category: "Physical",
		name: "Tail Slap",
		pp: 20,
		priority: 0,
		critRatio: 1,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		multihit: [2, 5],
		secondary: null,
		desc: "Hits 2-5 times [4-5 times with Loaded Dice]",
		shortDesc: "Hits 2-5 times [4-5 times with Loaded Dice]",
		target: "normal",
	},
	takedown: {
		num: 36,
		accuracy: 85,
		basePower: 90,
		type: "Normal",
		category: "Physical",
		name: "Take Down",
		pp: 28,
		priority: 0,
		critRatio: 3,
		flags: { contact: 1, crash: 1, protect: 1, mirror: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 6 : 12)), source, source, this.dex.conditions.get('Takedown')); },
		recoil: [1, 4],
		secondary: null,
		desc: "User takes 1/4HP as recoil; CRASH: User takes 1/12HP as damage when this move misses or is blocked",
		shortDesc: "User takes 1/4HP as recoil; CRASH: User takes 1/12HP as damage when this move misses or is blocked",
		target: "normal",
	},
	temperflare: {
		num: 915,
		accuracy: 100,
		basePower: 75,
		basePowerCallback(pokemon, target, move) {
			if (pokemon.moveLastTurnResult === false) {
				this.debug('doubling Temper Flare BP due to previous move failure');
				return move.basePower * 2;
			}
			return move.basePower;
		},
		type: "Fire",
		category: "Physical",
		name: "Temper Flare",
		pp: 24,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, crash: 1, protect: 1, mirror: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 8 : 16)), source, source, this.dex.conditions.get('Temper Flare')); },
		secondary: null,
		desc: "2x power if user's previous move failed; CRASH: User takes 1/16HP as damage when this move misses or is blocked",
		shortDesc: "2x power if user's previous move failed; CRASH: User takes 1/16HP as damage when this move misses or is blocked",
		target: "normal",
	},
	thermoball: {
		num: 13000,
		accuracy: 100,
		basePower: 35,
		type: "Bug",
		category: "Physical",
		name: "Thermo-Ball",
		pp: 8,
		priority: 0,
		critRatio: 3,
		flags: { contact: 1, wing: 1, protect: 1, metronome: 1 },
		secondary: { chance: 30, status: 'brn', },
		desc: "30% chance to Burn target",
		shortDesc: "30% Burn",
		target: "normal",
	},
	thief: {
		num: 168,
		accuracy: 100,
		basePower: 60,
		type: "Dark",
		category: "Physical",
		name: "Thief",
		pp: 24,
		priority: 0,
		critRatio: 2,
		flags: { contact: 1, protect: 1, mirror: 1, failmefirst: 1, noassist: 1, failcopycat: 1 },
		onAfterHit(target, source, move) {
			if (source.item || source.volatiles['gem']) { return; }
			const yourItem = target.takeItem(source);
			if (!yourItem) { return; }
			if (!this.singleEvent('TakeItem', yourItem, target.itemState, source, target, move, yourItem) || !source.setItem(yourItem)) {
				target.item = yourItem.id; // bypass setItem so we don't break choicelock or anything
				return;
			}
			this.add('-enditem', target, yourItem, '[silent]', '[from] move: Thief', `[of] ${source}`);
			this.add('-item', source, yourItem, '[from] move: Thief', `[of] ${target}`);
		},
		secondary: null,
		desc: "If user has no item, steal the target's on-hit",
		shortDesc: "If user has no item, steal the target's on-hit",
		target: "normal",
	},
	thrash: {
		num: 37,
		accuracy: 100,
		basePower: 125,
		type: "Normal",
		category: "Physical",
		name: "Thrash",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, kick: 1, punch: 1, protect: 1, mirror: 1, metronome: 1, },
		self: {volatileStatus: 'lockedmove',},
		secondary: null,
		desc: "Locks user into Thrash for 2-3 turns, after lock ends, Confuse user",
		shortDesc: "Locks user into Thrash for 2-3 turns, after lock ends, Confuse user",
		target: "randomNormal",
	},
	throatchop: {
		num: 675,
		accuracy: 100,
		basePower: 80,
		type: "Dark",
		category: "Physical",
		name: "Throat Chop",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		condition: {
			duration: 2,
			onStart(target) { this.add('-start', target, 'Throat Chop', '[silent]'); },
			onDisableMove(pokemon) { for (const moveSlot of pokemon.moveSlots) { if (this.dex.moves.get(moveSlot.id).flags['sound']) { pokemon.disableMove(moveSlot.id); } } },
			onBeforeMovePriority: 6,
			onBeforeMove(pokemon, target, move) {
				if (move.flags['sound']) {
					this.add('cant', pokemon, 'move: Throat Chop');
					return false;
				}
			},
			onModifyMove(move, pokemon, target) {
				if (move.flags['sound']) {
					this.add('cant', pokemon, 'move: Throat Chop');
					return false;
				}
			},
			onResidualOrder: 22,
			onResidualSubOrder: 1,
			onEnd(target) {
				if (target.battle.field.getPseudoWeather('timebreak')) return;
				this.add('-end', target, 'Throat Chop', '[silent]');
			},
		},
		secondary: {chance: 100, onHit(target) { target.addVolatile('throatchop'); }, },
		desc: "Target is prevented from using Sound moves for 2 turns",
		shortDesc: "Target is prevented from using Sound moves for 2 turns",
		target: "normal",
	},
	thunderfang: {
		num: 422,
		accuracy: 100,
		basePower: 65,
		type: "Electric",
		category: "Physical",
		name: "Thunder Fang",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { bite: 1, contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondaries: [
			{ chance: 20, status: 'par', }, 
			{ chance: 10, volatileStatus: 'flinch', },
		],
		desc: "20% chance to Paralyze target. 10% chance to Flinch target",
		shortDesc: "20% Paralyze. 10% Flinch",
		target: "normal",
	},
	thunderouskick: {
		num: 823,
		accuracy: 100,
		basePower: 110,
		type: "Fighting",
		type2: "Electric",
		category: "Physical",
		name: "Thunderous Kick",
		pp: 12,
		priority: 0,
		critRatio: 6,
		flags: { contact: 1, kick: 1, protect: 1, mirror: 1 },
		secondary: { chance: 100, boosts: {def: -1,}, },
		desc: "Lowers target's Defense [-1 stage]",
		shortDesc: "-1 DEF: Target",
		target: "normal",
	},
	thunderpunch: {
		num: 9,
		accuracy: 100,
		basePower: 75,
		type: "Electric",
		category: "Physical",
		name: "Thunder Punch",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, punch: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 10, status: 'par', },
		desc: "10% chance to Paralyze target",
		shortDesc: "10% Paralyze",
		target: "normal",
	},
	trailblaze: {
		num: 885,
		accuracy: 100,
		basePower: 50,
		type: "Grass",
		category: "Physical",
		name: "Trailblaze",
		pp: 24,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1 },
		secondary: { chance: 100, self: {boosts: {spe: 1,},}, },
		desc: "Boosts user's Speed [+1 stage]",
		shortDesc: "+1 SPE: User",
		target: "normal",
	},
	triplearrows: {
		num: 843,
		accuracy: 100,
		basePower: 95,
		type: "Fighting",
		category: "Physical",
		name: "Triple Arrows",
		pp: 16,
		priority: 0,
		critRatio: 7,
		flags: { protect: 1, kick: 1, pierce: 1,  mirror: 1, metronome: 1 },
		pierce: [1, 2],
		secondary: { chance: 50, boosts: {def: -1,}, },
		desc: "50% chance to lower target's Defense [-1 stage]; PIERCE: Breaks through protection effects, dealing 1/2 the usual damage",
		shortDesc: "50% chance to lower target's Defense [-1 stage]; PIERCE: Breaks through protection effects, dealing 1/2 the usual damage",
		target: "normal",
	},
	tripleaxel: {
		num: 813,
		accuracy: 90,
		basePower: 20,
		basePowerCallback(pokemon, target, move) { return 20 * move.hit; },
		type: "Ice",
		category: "Physical",
		name: "Triple Axel",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, kick: 1, spin: 1, protect: 1, mirror: 1, metronome: 1 },
		multihit: 3,
		multiaccuracy: true,
		secondary: null,
		desc: "2nd hit's power is doubled, 3rd hit's power is tripled",
		shortDesc: "2nd hit's power is doubled, 3rd hit's power is tripled",
		target: "normal",
	},
	tripledive: {
		num: 865,
		accuracy: 95,
		basePower: 45,
		type: "Water",
		category: "Physical",
		name: "Triple Dive",
		pp: 24,
		priority: 0,
		critRatio: 2,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		multihit: 3,
		secondary: { chance: 10, status: 'bubbleblight', },
		desc: "Hits 3 times. 10% chance to Bubbleblight target",
		shortDesc: "Hits 3 times. 10% Bubbleblight",
		target: "normal",
	},
	triplekick: {
		num: 167,
		accuracy: 95,
		basePower: 33,
		basePowerCallback(pokemon, target, move) { return 40 * move.hit; },
		type: "Fighting",
		category: "Physical",
		name: "Triple Kick",
		pp: 12,
		priority: 0,
		critRatio: 5,
		flags: { contact: 1, kick: 1, spin: 1, protect: 1, mirror: 1, metronome: 1 },
		multihit: 3,
		smartTarget: true,
		multiaccuracy: true,
		secondary: null,
		desc: "Hits 3 times. Each hit can miss, but power rises. SMART TARGET: Each hit swaps targets, between foes. if only 1 foe remains, or one of them dies during this move, all remaining hits target the remaining foe. This will avoid protecting foes",
		shortDesc: "Hits 3 times. Each hit can miss, but power rises. Smart Target",
		target: "normal",
	},
	tropkick: {
		num: 688,
		accuracy: 100,
		basePower: 85,
		type: "Grass",
		category: "Physical",
		name: "Trop Kick",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, kick: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 100, boosts: {atk: -1,}, },
		desc: "Lowers target's Attack [-1 stage]",
		shortDesc: "-1 ATK: Target",
		target: "normal",
	},
	twineedle: {
		num: 41,
		accuracy: 100,
		basePower: 35,
		type: "Bug",
		category: "Physical",
		name: "Twineedle",
		pp: 22,
		priority: 0,
		critRatio: 6,
		flags: { pierce: 1,protect: 1, mirror: 1, metronome: 1 },
		pierce: [1, 2],
		multihit: 2,
		secondary: { chance: 20, status: 'psn', },
		desc: "Hits 2 times. 20% chance to Poison target; PIERCE: Breaks through protection effects, dealing 1/2 the usual damage",
		shortDesc: "Hits 2 times. 20% Poison; PIERCE: Breaks through protection effects, dealing 1/2 the usual damage",
		target: "normal",
	},
	undyingedge: {
		num: 12021,
		accuracy: 90,
		basePower: 65,
		type: "Steel",
		type2: "Ghost",
		category: "Physical",
		name: "Undying Edge",
		pp: 16,
		priority: 0,
		critRatio: 3,
		flags: { contact: 1, slicing: 1, protect: 1, mirror: 1, metronome: 1 },
		onAfterHit(target, source, move) { if (!move.hasSheerForce && source.hp) { for (const side of source.side.foeSidesWithConditions()) { side.addSideCondition('caltrops'); } } },
		onAfterSubDamage(damage, target, source, move) { if (!move.hasSheerForce && source.hp) { for (const side of source.side.foeSidesWithConditions()) { side.addSideCondition('caltrops'); } } },
		secondary: {}, // Sheer Force-boosted
		desc: "Sets Caltrops on-hit",
		shortDesc: "Sets Caltrops on-hit",
		target: "normal",
	},
	uturn: {
		num: 369,
		accuracy: 100,
		basePower: 60,
		type: "Bug",
		category: "Physical",
		name: "U-turn",
		pp: 20,
		priority: 0,
		critRatio: 3,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		selfSwitch: true,
		secondary: null,
		desc: "Switches user out on-hit",
		shortDesc: "Switches user out on-hit",
		target: "normal",
	},
	upperhand: {
		num: 918,
		accuracy: 100,
		basePower: 80,
		type: "Fighting",
		category: "Physical",
		name: "Upper Hand",
		pp: 40,
		priority: 3,
		critRatio: 6,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		onTry(source, target) {
			const action = this.queue.willMove(target);
			const move = action?.choice === 'move' ? action.move : null;
			if (!move || move.priority <= 0.1 || move.category === 'Status') { return false; }
		},
		secondary: { chance: 100, volatileStatus: 'flinch', },
		desc: "+3 priority. 100% chance to Flinch target. Fails unless target also selected a priority move",
		shortDesc: "+3 priority. 100% Flinch. Fails unless target also selected a priority move",
		target: "normal",
	},
	vcreate: {
		num: 557,
		accuracy: 95,
		basePower: 180,
		type: "Fire",
		category: "Physical",
		name: "V-create",
		pp: 6,
		priority: 0,
		critRatio: 5,
		flags: { contact: 1, crash: 1, protect: 1, mirror: 1, failinstruct: 1, cantusetwice: 1, },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 6 : 12)), source, source, this.dex.conditions.get('V-create')); },
		self: {boosts: {spe: -1, def: -1, spd: -1,},},
		onAfterMoveSecondarySelf(source, target, move) {
			if (target.volatiles['protect'] || target.volatiles['banefulbunker'] || target.volatiles['kingsshield'] || 
			    target.volatiles['spikyshield'] || target.volatiles['Burningbulwark'] || target.volatiles['silktrap'] ||
			    target.volatiles['obstruct']) { this.boost({spe: -1, def: -1, spd: -1}, source, source, move); }
		},
		secondary: null,
		desc: "Lowers user's Defense, Special Defense, and Speed [-1 stage] [even if it hit a protect]. Cannot use twice in a row; CRASH: User takes 1/12HP as damage when this move misses or is blocked",
		shortDesc: "-1 DEF, Sp.DEF, SPE: User. Cannot use twice in a row; CRASH: User takes 1/12HP as damage when this move misses or is blocked",
		target: "normal",
	},
	vinewhip: {
		num: 22,
		accuracy: 100,
		basePower: 55,
		type: "Grass",
		category: "Physical",
		name: "Vine Whip",
		pp: 25,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
        onBasePower(basePower, pokemon) { if (pokemon.hasAbility && pokemon.hasAbility('overgrow')) { return this.chainModify(2); } },
		desc: "2x power if user has Overgrow",
		shortDesc: "2x power if user has Overgrow",
		target: "normal",
	},
	vitalthrow: {
		num: 233,
		accuracy: true,
		basePower: 0,
		basePowerCallback(pokemon, target, move) {
		const targetWeight = target.getWeight();
				let bp;
				if (targetWeight >= 200) { bp = 35; } 
				else if (targetWeight >= 100) { bp = 50; } 
				else if (targetWeight >= 50) { bp = 75; } 
				else if (targetWeight >= 25) { bp = 95; } 
				else if (targetWeight >= 10) { bp = 120; } 
				else if (targetWeight >= 0.1) { bp = 150; } 
				else { bp = 0; }
				this.debug(`BP: ${bp}`);
				return bp;
			},
		type: "Fighting",
		category: "Physical",
		name: "Vital Throw",
		pp: 20,
		priority: -1,
		critRatio: 4,
		flags: { contact: 1, launch: 1, throw: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "-1 priority. Damage varies by target's weight [0.1 -9.9kg - 150 power | 10-24.9kg - 120 power | 25-49.9kg - 95 power | 50-99.9kg - 75 power | 100-199.9kg - 50 power | 200kg or more - 35 power]",
		shortDesc: "-1 priority. Damage varies by target's weight",
		target: "normal",
	},
	visegrip: {
		num: 11,
		accuracy: 100,
		basePower: 55,
		type: "Normal",
		category: "Physical",
		name: "Vise Grip",
		pp: 48,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, crush: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "",
		shortDesc: "",
		target: "normal",
	},
	volttackle: {
		num: 344,
		accuracy: 100,
		basePower: 120,
		type: "Electric",
		category: "Physical",
		name: "Volt Tackle",
		pp: 16,
		priority: 0,
		critRatio: 5,
		flags: { contact: 1, crash: 1, protect: 1, mirror: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 6 : 12)), source, source, this.dex.conditions.get('Volt Tackle')); },
		recoil: [1, 4],
		secondary: { chance: 20, status: 'par', },
		desc: "User takes 1/4 recoil damage  [In Indigo Starstorm, this includes damage that would have been dealt had the target not reached 0HP first]. 20% chance to Paralyze target; CRASH: User takes 1/12HP as damage when this move misses or is blocked",
		shortDesc: "1/4 recoil. 20% Paralyze; CRASH: User takes 1/12HP as damage when this move misses or is blocked",
		target: "normal",
	},
	waterfall: {
		num: 127,
		accuracy: 100,
		basePower: 80,
		type: "Water",
		category: "Physical",
		name: "Waterfall",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, crash: 1, protect: 1, mirror: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 8 : 16)), source, source, this.dex.conditions.get('Waterfall')); },
		secondary: { chance: 30, volatileStatus: 'flinch', },
		desc: "30% chance to Flinch target; CRASH: User takes 1/16HP as damage when this move misses or is blocked",
		shortDesc: "30% Flinch; CRASH: User takes 1/16HP as damage when this move misses or is blocked",
		target: "normal",
	},
	wavecrash: {
		num: 834,
		accuracy: 100,
		basePower: 120,
		type: "Water",
		category: "Physical",
		name: "Wave Crash",
		pp: 10,
		priority: 0,
		critRatio: 3,
		flags: { contact: 1, crash: 1, protect: 1, mirror: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 6 : 12)), source, source, this.dex.conditions.get('Wave Crash')); },
		recoil: [33, 100],
		secondary: null,
		desc: "User takes 1/3 recoil damage [In Indigo Starstorm, this includes damage that would have been dealt had the target not reached 0HP first]; CRASH: User takes 1/12HP as damage when this move misses or is blocked",
		shortDesc: "1/3 recoil; CRASH: User takes 1/12HP as damage when this move misses or is blocked",
		target: "normal",
	},
	wickedblow: {
		num: 817,
		accuracy: 100,
		basePower: 75,
		type: "Dark",
		category: "Physical",
		name: "Wicked Blow",
		pp: 6,
		priority: 0,
		critRatio: 15,
		flags: { contact: 1, protect: 1, mirror: 1, punch: 1 },
		willCrit: true,
		secondary: null,
		target: "normal",
	},
	wickedtorque: {
		num: 897,
		accuracy: 100,
		basePower: 80,
		type: "Dark",
		category: "Physical",
		name: "Wicked Torque",
		pp: 16,
		priority: 0,
		critRatio: 6,
		flags: { crash: 1, protect: 1, failencore: 1, failmefirst: 1, nosleeptalk: 1, noassist: 1, failcopycat: 1, failmimic: 1, nosketch: 1,},
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 8 : 16)), source, source, this.dex.conditions.get('Wicked Torque')); },
		secondary: { chance: 30, status: 'fear' },
		desc: "30% chance to Fear target; CRASH: User takes 1/16HP as damage when this move misses or is blocked",
		shortDesc: "30% Fear; CRASH: User takes 1/16HP as damage when this move misses or is blocked",
		target: "normal",
	},
	wideslash: {
		num: 13156,
		accuracy: 85,
		basePower: 90,
		type: "Normal",
		category: "Physical",
		name: "Wide Slash",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, slicing: 1, protect: 1, mirror: 1 },
		secondary: null,
		desc: "",
		shortDesc: "",
		target: "allAdjacentFoes",
	},
	wildcharge: {
		num: 528,
		accuracy: 100,
		basePower: 105,
		type: "Electric",
		category: "Physical",
		name: "Wild Charge",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, crash: 1, protect: 1, mirror: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 6 : 12)), source, source, this.dex.conditions.get('Wild Charge')); },
		recoil: [1, 4],
		secondary: null,
		desc: "User takes 1/4 recoil damage [In Indigo Starstorm, this includes damage that would have been dealt had the target not reached 0HP first]; CRASH: User takes 1/12HP as damage when this move misses or is blocked",
		shortDesc: "1/4 recoil; CRASH: User takes 1/12HP as damage when this move misses or is blocked",
		target: "normal",
	},
	wingattack: {
		num: 17,
		accuracy: 100,
		basePower: 60,
		type: "Flying",
		category: "Physical",
		name: "Wing Attack",
		pp: 32,
		priority: 0,
		critRatio: 0,
		flags: { contact: 1, wing: 1, protect: 1, mirror: 1, distance: 1, metronome: 1 },
		secondary: null,
		target: "normal",
	},
	woodhammer: {
		num: 452,
		accuracy: 100,
		basePower: 120,
		type: "Grass",
		category: "Physical",
		name: "Wood Hammer",
		pp: 12,
		priority: 0,
		critRatio: 3,
		flags: { contact: 1, crush: 1, weapon: 1, protect: 1, mirror: 1 },
		weaponmove: true,
		weaponDamage: 8,
		recoil: [33, 100],
		secondary: null,
		desc: "User takes 1/3 recoil damage",
		shortDesc: "1/3 recoil",
		target: "normal",
	},
	wrap: {
		num: 35,
		accuracy: 90,
		basePower: 45,
		type: "Normal",
		category: "Physical",
		name: "Wrap",
		pp: 28,
		priority: 0,
		critRatio: 0,
		flags: { binding: 1, contact: 1, protect: 1, mirror: 1, metronome: 1 },
		volatileStatus: 'partiallytrapped',
		secondary: null,
		desc: "BINDING: For 5 turns, traps target, grounds fliers, and deals 1/8HP [1/6HP with Grip Claw, 1/5HP with Binding Band] at the end of each turn",
		shortDesc: "Inflicts Bind",
		target: "normal",
	},
	xscissor: {
		num: 404,
		accuracy: 100,
		basePower: 80,
		type: "Bug",
		category: "Physical",
		name: "X-Scissor",
		pp: 20,
		priority: 0,
		critRatio: 8,
		flags: { contact: 1, slicing: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "",
		shortDesc: "",
		target: "normal",
	},
	zenheadbutt: {
		num: 428,
		accuracy: true,
		basePower: 80,
		type: "Psychic",
		category: "Physical",
		name: "Zen Headbutt",
		pp: 24,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, crash: 1, protect: 1, mirror: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 12 : 24)), source, source, this.dex.conditions.get('Zen Headbutt')); },
		secondary: { chance: 20, volatileStatus: 'flinch', },
		desc: "20% chance to Flinch target; CRASH: User takes 1/24HP as damage when this move misses or is blocked",
		shortDesc: "20% Flinch; CRASH: User takes 1/24HP as damage when this move misses or is blocked",
		target: "normal",
	},
	zingzap: {
		num: 716,
		accuracy: 100,
		basePower: 95,
		type: "Electric",
		category: "Physical",
		name: "Zing Zap",
		pp: 24,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 70, volatileStatus: 'flinch', },
		desc: "80% chance to Flinch target",
		shortDesc: "70% Flinch",
		target: "normal",
	},
	//#region SPECIAL MOVES
	abduct: {
		num: 12019,
		accuracy: 100,
		basePower: 60,
		type: "Flying",
		category: "Special",
		name: "Abduct",
		pp: 12,
		priority: 0,
		critRatio: 5,
		flags: { airborne: 1, charge: 1, protect: 1, mirror: 1, gravity: 1, distance: 1, metronome: 1, nosleeptalk: 1, noassist: 1, failinstruct: 1,},
		onModifyMove(move, source) {
			if (!source.volatiles['abduct']) {
				move.accuracy = true;
				delete move.flags['contact'];
			}
		},
		onMoveFail(target, source) {
			if (source.volatiles['twoturnmove'] && source.volatiles['twoturnmove'].duration === 1) {
				source.removeVolatile('abduct');
				source.removeVolatile('twoturnmove');
				if (target === this.effectState.target) { this.add('-end', target, 'Abduct', '[interrupt]'); }
			}
		},
		onTry(source, target) { return !target.fainted;},
		onTryHit(target, source, move) {
			if (source.removeVolatile(move.id)) {
				if (target !== source.volatiles['twoturnmove'].source) return false;
				if (target.hasType('Flying')) {
					this.add('-immune', target);
					return null;
				}
			} else {
				if (target.volatiles['substitute'] || target.isAlly(source)) { return false; }
				if (target.getWeight() >= 2000 && !source.hasAbility('cargoflier') && !target.hasAbility('cargoflier')) {
					this.add('-fail', target, 'move: Abduct', '[heavy]');
					return null;
				}
				this.add('-prepare', source, move.name, target);
				source.addVolatile('twoturnmove', target);
				return null;
			}
		},
		onHit(target, source) { if (target.hp) this.add('-end', target, 'Abduct'); },
		condition: {
			duration: 2,
			onAnyDragOut(pokemon) { if (pokemon === this.effectState.target || pokemon === this.effectState.source) return false; },
			onFoeTrapPokemonPriority: -15,
			onFoeTrapPokemon(defender) {
			if (defender !== this.effectState.source) return;
			defender.trapped = true;
		},
		onFoeBeforeMovePriority: 12,
		onFoeBeforeMove(attacker, defender, move) {
			if (attacker === this.effectState.source) {
				attacker.activeMoveActions--;
				this.debug('Sky drop nullifying.');
				return null;
			}
		},
		onRedirectTargetPriority: 99,
		onRedirectTarget(target, source, source2) {
			if (source !== this.effectState.target) return;
			if (this.effectState.source.fainted) return;
			return this.effectState.source;
		},
		onAnyInvulnerability(target, source, move) {
			if (target !== this.effectState.target && target !== this.effectState.source) { return; }
			if (source === this.effectState.target && target === this.effectState.source) { return; }
			if (target.hasSkyHighBypassAbility(source)) return;
			if (['gust', 'twister', 'skyuppercut', 'thunder', 'hurricane', 'smackdown', 'thousandarrows'].includes(move.id)) { return; }
			return false;
		},
		onAnyBasePower(basePower, target, source, move) {
			if (target !== this.effectState.target && target !== this.effectState.source) { return; }
			if (source === this.effectState.target && target === this.effectState.source) { return; }
			if (move.id === 'gust' || move.id === 'twister') {
				this.debug('BP doubled on midair target');
				return this.chainModify(2);
			}
		},
		onFaint(target) { if (target.volatiles['abduct'] && target.volatiles['twoturnmove'].source) { this.add('-end', target.volatiles['twoturnmove'].source, 'Abduct', '[interrupt]'); } },
		},
		secondary: null,
		desc: "Carries target to the Sky turn 1. Attacks on turn 2. Target cannot move while they are in the sky. Fails if Target≥200kg; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball",
		shortDesc: "User annd target fly up turn 1. Hits turn 2. Fails if Target≥200kg; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball",
		target: "normal",
	},
	absorb: {
		num: 71,
		accuracy: 100,
		basePower: 35,
		type: "Grass",
		category: "Special",
		name: "Absorb",
		pp: 48,
		priority: 0,
		critRatio: 1,
		flags: { drain: 1, heal: 1, protect: 1, mirror: 1, metronome: 1 },
		drain: [1, 2],
		secondary: null,
		desc: "User recovers 50% of the damage dealt",
		shortDesc: "User recovers 50% of damage dealt",
		target: "normal",
	},
	acid: {
		num: 51,
		accuracy: 100,
		basePower: 40,
		type: "Poison",
		category: "Special",
		name: "Acid",
		pp: 30,
		priority: 0,
		critRatio: 3,
		flags: { infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 20, boosts: {spd: -1,}, },
		desc: "20% chance to lower target's Special Defense 1 stage",
		shortDesc: "20% -1 SPD: Target",
		target: "allAdjacentFoes",
	},
	acidspray: {
		num: 491,
		accuracy: 100,
		basePower: 40,
		type: "Poison",
		category: "Special",
		name: "Acid Spray",
		pp: 12,
		priority: 0,
		critRatio: 3,
		flags: { infusible: 1, protect: 1, mirror: 1, metronome: 1, bullet: 1 },
		secondary: { chance: 100, boosts: {spd: -2,},  },
		desc: "Lowers target's Special Defense 2 stages",
		shortDesc: "100% -2 SPD: Target",
		target: "normal",
	},
	aeroblast: {
		num: 177,
		accuracy: 95,
		basePower: 110,
		type: "Flying",
		category: "Special",
		name: "Aeroblast",
		pp: 6,
		priority: 0,
		critRatio: 8,
		flags: { wind: 1, protect: 1, mirror: 1, distance: 1, metronome: 1 },
		onHit(target, source, move) {
			this.field.setWeather('turbulentwinds', source, move);
		},
		secondary: null,
		desc: "Sets Turbulent Winds for 3 turns",
		shortDesc: "Sets Turbulent Winds for 3 turns",
		target: "normal",
	},
	aircutter: {
		num: 314,
		accuracy: 95,
		basePower: 85,
		type: "Flying",
		category: "Special",
		name: "Air Cutter",
		pp: 24,
		priority: 0,
		critRatio: 7,
		flags: { slicing: 1, wind: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "",
		shortDesc: "",
		target: "allAdjacentFoes",
	},
	airslash: {
		num: 403,
		accuracy: 95,
		basePower: 85,
		type: "Flying",
		category: "Special",
		name: "Air Slash",
		pp: 16,
		priority: 0,
		critRatio: 5,
		flags: { slicing: 1, wind: 1, protect: 1, mirror: 1, distance: 1, metronome: 1 },
		secondary: { chance: 20, volatileStatus: 'flinch', },
		desc: "20% chance to Flinch target",
		shortDesc: "20% Flinch",
		target: "normal",
	},
	alluringvoice: {
		num: 914,
		accuracy: 100,
		basePower: 80,
		type: "Fairy",
		category: "Special",
		name: "Alluring Voice",
		pp: 20,
		priority: 0,
		critRatio: 1,
		flags: { protect: 1, mirror: 1, sound: 1, bypasssub: 1, metronome: 1 },
		secondary: { chance: 100, volatileStatus: 'allured', },
		desc: "Allures target, Confusing them if they have been stat boosted earlier in the turn, or if they boost their stats later in the turn; SOUND: This move bypasses substitutes",
		shortDesc: "Allures target, Confusing them if they have been stat boosted earlier in the turn, or if they boost their stats later in the turn; SOUND: This move bypasses substitutes",
		target: "normal",
	},
	ancientpower: {
		num: 246,
		accuracy: 100,
		basePower: 70,
		type: "Rock",
		type2: "Dragon",
		category: "Special",
		name: "Ancient Power",
		pp: 10,
		priority: 0,
		critRatio: 6,
		flags: { magic: 1, protect: 1, mirror: 1, metronome: 1 },
        overrideDefensiveStat: 'def',
		secondary: { chance: 10, boosts: {atk: -1, def: -1, spa: -1, spd: -1, spe: -1,}, },
		desc: "10% chance to lower target's Attack, Defense, Special Attack, Special Defense, Speed. Uses target's Defense in damage calculations; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "10% chance to omninerf. Uses target's DEF stat; MAGIC",
		target: "allAdjacentFoes",
	},
	appleacid: {
		num: 787,
		accuracy: 100,
		basePower: 80,
		type: "Grass",
		category: "Special",
		name: "Apple Acid",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { infusible: 1, protect: 1, mirror: 1 },
		secondary: { chance: 100, boosts: {spd: -1,}, },
		desc: "Lowers target's Special Defense 1 stage",
		shortDesc: "100% -1 SPD: Target",
		target: "normal",
	},
	armorcannon: {
		num: 890,
		accuracy: 100,
		basePower: 120,
		type: "Fire",
		category: "Special",
		name: "Armor Cannon",
		pp: 8,
		priority: 0,
		critRatio: 4,
		flags: { explosive: 1, weapon: 1, protect: 1, mirror: 1 },
		self: {boosts: {def: -1, spd: -1,},},
		secondary: null,
		desc: "Lowers user's Defense and Special Defense [-1 stage]",
		shortDesc: "-1 DEF & -1 Sp.DEF: User",
		target: "normal",
	},
	astralbarrage: {
		num: 825,
		accuracy: 90,
		basePower: 120,
		type: "Ghost",
		category: "Special",
		name: "Astral Barrage",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { aura: 1, protect: 1, mirror: 1 },
		secondary: { chance: 10, status: 'fear' },
		desc: "10% chance to Fear target",
		shortDesc: "10% Fear",
		target: "allAdjacentFoes",
	},
	aurasphere: {
		num: 396,
		accuracy: true,
		basePower: 85,
		type: "Fighting",
		category: "Special",
		name: "Aura Sphere",
		pp: 24,
		priority: 0,
		critRatio: 5,
		flags: { aura: 1, bullet: 1, pulse: 1, infusible: 1, protect: 1, mirror: 1, distance: 1, metronome: 1, },
		secondary: null,
		onTry(source) { if (source.status !== 'aura' && !source.hasAbility('spiritguide') && !source.hasAbility('vitalspirit')) { this.damage(source.baseMaxhp / 24, source, source); } },
        onBasePower(basePower, pokemon, target, move) { if (target.status === 'aura') { return this.chainModify(1.5); } },
		desc: "1.5x power if target has an active Aura",
		shortDesc: "1.5x power if target has an Aura",
		target: "normal",
	},
	aurawheel: {
		num: 783,
		accuracy: 100,
		basePower: 110,
		type: "Electric",
		category: "Special",
		name: "Aura Wheel",
		pp: 24,
		priority: 0,
		critRatio: 4,
		flags: { aura: 1, spin: 1, protect: 1, mirror: 1 },
		self: {boosts: {spe: 1,},},
		onTry(source) {
			if (source.species.baseSpecies === 'Morpeko') { return; }
			this.attrLastMove('[still]');
			this.add('-fail', source, 'move: Aura Wheel');
			this.hint("Only a Pokemon whose form is Morpeko or Morpeko-Hangry can use this move");
			return null;
		},
		onBasePower(basePower, pokemon, target, move) { if (target.status === 'aura' || target.volatiles['aura']) { return this.chainModify(1.5); } },
		onModifyType(move, pokemon) {
			if (pokemon.species.name === 'Morpeko-Hangry') {
				move.type = 'Dark';
                move.category = 'Physical';
			} else {
				move.type = 'Electric';
                move.category = 'Special';
			}
		},
		onModifyMove(move, pokemon) {
			if (pokemon.species.name === 'Morpeko-Hangry') { move.secondary = { chance: 10, status: 'fear' }; } 
			else { move.secondary = { chance: 10, status: 'par' }; }
		},
		desc: "1.5x power if target has an active Aura. +1 Speed: User; Full Belly: Electric/Special, 10% Paralyze; Hangry: Dark/Physical, 10% Fear",
		shortDesc: "1.5x power if target has an Aura. +1 SPE: User; Full Belly: Electric/Special, 10% Paralyze; Hangry: Dark/Physical, 10% Fear",
		target: "normal",
	},
	aurorabeam: {
		num: 62,
		accuracy: 100,
		basePower: 65,
		type: "Ice",
		category: "Special",
		name: "Aurora Beam",
		pp: 20,
		priority: 0,
		critRatio: 3,
		flags: { beam: 1, light: 1, infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		secondaries: [
			{ chance: 30, boosts: { atk: -1 }, },
			{ chance: 30, boosts: { spa: -1 }, },
		],
		onBasePower(basePower, source) {
			if (['snowscape', 'hail'].includes(source.effectiveWeather())) {
				this.debug('weather buff');
				return this.chainModify(1.5);
			}
		},
		desc: "30% chanec to lower target's Attack [-1 stage]. 30% chance to lower target's Special Attack [-1 stage]. 1.5x power under Hail/Snow",
		shortDesc: "30% -1 ATK. 30% -1 Sp.ATK. 1.5x power under Hail/Snow",
		target: "normal",
	},
	belch: {
		num: 562,
		accuracy: 90,
		basePower: 120,
		type: "Poison",
		category: "Special",
		name: "Belch",
		pp: 10,
		priority: 0,
		critRatio: 5,
		flags: { breath: 1, infusible: 1, protect: 1, bypasssub: 1, failmefirst: 1, nosleeptalk: 1, noassist: 1, failcopycat: 1, failmimic: 1, },
		onDisableMove(pokemon) {
			const item = pokemon.getItem();
			if (!pokemon.ateBerry && (!item || !item.isBerry)) pokemon.disableMove('belch');
		},
		onTry(source, target, move) {
			const item = source.getItem();
			if (item && item.isBerry) {
				if (!source.eatItem() && !source.ateBerry) {
					this.add('cant', source, 'item: ' + item.name, '[from] move: Belch');
					return false;
				}
			}
			const eaten = this.dex.items.get(source.lastEatenItem);
			(move as any).belchItemName = eaten.name;
			eaten.belch?.modifyMove?.call(this, move, source, target);
		},
		basePowerCallback(pokemon, target, move) { return this.dex.items.get(pokemon.lastEatenItem).belch?.basePower ?? move.basePower; },
		onHit(target, source, move) {
			const item = this.dex.items.get(source.lastEatenItem);
			if (item && item.belch) {
				const belch = item.belch;
				if (belch.status) {
					const chance = belch.chance ?? 100;
					if (this.randomChance(chance, 100)) { target.trySetStatus(belch.status, source, move); }
				}
				if (belch.volatileStatus) {
					const chance = belch.chance ?? 100;
					if (this.randomChance(chance, 100)) { target.addVolatile(belch.volatileStatus, source, move); }
				}
				if (typeof belch.effect === 'function') { belch.effect.call(this, target, source, move); }
			}
		},
		secondary: null,
		desc: "Fails unless user is holding a berry, or has eaten one. If holding a berry, eat it before use. Belch gains secondary effects/BP based on the last berry eaten",
		shortDesc: "Fails unless user is holding a berry, or has eaten one. If holding a berry, eat it before use",
		target: "normal",
	},
	bellow: {
		num: 12050,
		accuracy: 100,
		basePower: 70,
		type: "Dragon",
		category: "Special",
		name: "Bellow",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { sound: 1, protect: 1, mirror: 1, metronome: 1 },
		onBasePower(basePower, pokemon, target) {
			if (target.status === 'dragonblight') {this.chainModify(2);}
			if (pokemon.status === 'dragonblight') {this.chainModify(0.5);}
		},
		secondary: null,
		desc: "Power doubles if target has Dragonblight. Power is halved if user has Dragonblight. Effects stack multiplicatively; SOUND: This move bypasses substitutes",
		shortDesc: "2x power if target has Dragonblight; 0.5x if user has Dragonblight; SOUND",
		target: "allAdjacentFoes",
	},
	bitterextract: {
		num: 12004,
		accuracy: 100,
		basePower: 85,
		type: "Grass",
		type2: "Normal",
		category: "Special",
		name: "Bitter Extract",
		pp: 10,
		priority: 0,
		critRatio: 0,
		flags: { infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		onEffectiveness(typeMod, target, type) { if (typeMod < 0) return 0; },
		secondaries: [
			{ chance: 100, boosts: {atk: -1, spd: -1} },
			{ chance: 20, volatileStatus: 'flinch' },
		],
		desc: "Ignores resistances, but not immunities. 100% chance to lower target's Attack and Sp. Def by 1 stage. 20% chance to Flinch target",
		shortDesc: "Ignores resistances. 100% -1 Atk, -1 SpD. 20% Flinch",
		target: "normal",
	},
	bittermalice: {
		num: 841,
		accuracy: 100,
		basePower: 80,
		onBasePower(basePower, pokemon, target) { if (target.status === 'frostbite' || target.status === 'frz') { return this.chainModify(2); } },
		type: "Ghost",
		category: "Special",
		name: "Bitter Malice",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		secondaries: [
			{ chance: 100, boosts: { atk: -1 }, },
			{ chance: 30, status: 'frostbite', },
		],
		desc: "30% chance to Frostbite target. Lowers target's Attack [-1 stage]. 2x power if target has Frostbite/Freeze",
		shortDesc: "30% Frostbite. -1 ATK: Target. 2x power if target has Frostbite/Freeze",
		target: "normal",
	},
	blastburn: {
		num: 307,
		accuracy: 90,
		basePower: 150,
		type: "Fire",
		category: "Special",
		name: "Blast Burn",
		pp: 6,
		priority: 0,
		critRatio: 5,
		flags: { recharge: 1, protect: 1, mirror: 1, metronome: 1 },
		self: {volatileStatus: 'mustrecharge',},
		secondary: null,
		desc: "User must recharge after use",
		shortDesc: "User must recharge after use",
		target: "allAdjacentFoes",
	},
	bleakwindstorm: {
		num: 846,
		accuracy: 80,
		basePower: 100,
		type: "Flying",
		category: "Special",
		name: "Bleakwind Storm",
		pp: 10,
		priority: 0,
		critRatio: 3,
		flags: { magic: 1, wind: 1, protect: 1, mirror: 1, metronome: 1, nosketch: 1, },
		onModifyMove(move, pokemon, target) { if (target && ['raindance', 'primordialsea', 'turbulentwinds', 'deltastream'].includes(target.effectiveWeather())) { move.accuracy = true; } },
		secondary: { chance: 30, boosts: {spe: -1,}, },
		desc: "30% chance to lower target's Speed [-1 stage]. Bypasses accuracy checks under Rain/Turbulent Winds; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "30% -1 SPE: Target. Bypasses accuracy under Rain/Turbulent Winds; MAGIC",
		target: "allAdjacentFoes",
	},
	blizzard: {
		num: 59,
		accuracy: 70,
		basePower: 110,
		type: "Ice",
		category: "Special",
		name: "Blizzard",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { wind: 1, protect: 1, mirror: 1, metronome: 1 },
		onModifyMove(move, pokemon, target) {
			switch (target?.effectiveWeather()) {
			case 'hail':
			case 'snowscape':
				move.accuracy = true;
				break;
			case 'sandstorm':
			case 'sunnyday':
			case 'desolateland':
			case 'turbulentwinds':
			case 'deltastream':
				move.accuracy = 50;
				break;
			}
		},
		secondary: { chance: 20, status: 'frostbite', },
		desc: "20% chance to Frostbite target. Bypasses accuracy checks under Hail/Snow. 50% accuracy under Sandstorm, Sun, Turbulent Winds",
		shortDesc: "20% Frostbite. Bypasses accuracy under Hail/Snow. 50% accuracy under Sandstorm, Sun, Turbulent Winds",
		target: "allAdjacentFoes",
	},
	bloodmoon: {
		num: 901,
		accuracy: 100,
		basePower: 130,
		type: "Normal",
		category: "Special",
		name: "Blood Moon",
		pp: 6,
		priority: 0,
		critRatio: 1,
		flags: { beam: 1, lunar: 1, protect: 1, mirror: 1, metronome: 1, failinstruct: 1, cantusetwice: 1 },
		secondary: null,
		desc: "Cannot use twice in a row",
		shortDesc: "Cannot use twice in a row",
		target: "normal",
	},
	blueflare: {
		num: 551,
		accuracy: 90,
		basePower: 140,
		type: "Fire",
		category: "Special",
		name: "Blue Flare",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { beam: 1, breath: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 20, status: 'brn', },
		onHit(target, source, move) {
			const terrain = this.field.getTerrain();
			if (terrain.exists) {
				this.add('-message', `The ${terrain.name} was engulfed in Wildfyre!`);
				this.field.addPseudoWeather('wildfyre');
				this.field.clearTerrain();
			}
		},
		desc: "20% chance to Burn target. Destroys terrain. If terrain is destroyed by this effect, set Wildfyre for 4 turns.",
		shortDesc: "20% Burn. Destroys terrain, If terrain is destroyed by this effect, set Wildfyre for 4 turns",
		target: "normal",
	},
	boomburst: {
		num: 586,
		accuracy: 100,
		basePower: 140,
		type: "Normal",
		category: "Special",
		name: "Boomburst",
		pp: 12,
		priority: 0,
		critRatio: 2,
		flags: { protect: 1, mirror: 1, sound: 1, bypasssub: 1, metronome: 1 },
		secondary: null,
		desc: "SOUND: This move bypasses substitutes",
		shortDesc: "SOUND: This move bypasses substitutes",
		target: "allAdjacent",
	},
	brine: {
		num: 362,
		accuracy: 100,
		basePower: 65,
		type: "Water",
		category: "Special",
		name: "Brine",
		pp: 16,
		priority: 0,
		critRatio: 1,
		flags: { infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		onBasePower(basePower, pokemon, target) { if (target.hp * 2 <= target.maxhp) { return this.chainModify(2); } },
		secondary: { chance: 50, volatileStatus: 'saltcure', },
		onHit(target, source, move) {
			target.setType('Water');
			this.add('-start', target, 'typechange', 'Water', '[from] move: Brine');
		},
		desc: "2x power if target is below 1/2HP. 50% chance to inflict Salt Cure on target. Turns target into a Water type",
		shortDesc: "2x power if target is below 1/2HP. 50% Salt Cure. Target becomes a Water type",
		target: "normal",
	},
	bubble: {
		num: 145,
		accuracy: 85,
		basePower: 40,
		type: "Water",
		category: "Special",
		name: "Bubble",
		pp: 32,
		priority: 0,
		critRatio: 0,
		flags: { infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 100, status: 'bubbleblight', },
		desc: "Bubbleblights target",
		shortDesc: "100% Bubbleblight",
		target: "allAdjacentFoes",
	},
	bubblebeam: {
		num: 61,
		accuracy: 100,
		basePower: 65,
		type: "Water",
		category: "Special",
		name: "Bubble Beam",
		pp: 24,
		priority: 0,
		critRatio: 0,
		flags: { beam: 1, infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 70, status: 'bubbleblight', },
		desc: "70% chance to Bubbleblight target",
		shortDesc: "70% Bubbleblight",
		target: "normal",
	},
	bugbuzz: {
		num: 405,
		accuracy: 100,
		basePower: 90,
		type: "Bug",
		category: "Special",
		name: "Bug Buzz",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, sound: 1, bypasssub: 1, metronome: 1 },
		secondary: { chance: 20, boosts: {spd: -1,}, },
		desc: "20% chance to lower target's Special Defense [-1 stage]. SOUND: This move bypasses substitutes",
		shortDesc: "20% -1 Sp.DEF: Target; SOUND",
		target: "normal",
	},
	burningjealousy: {
		num: 807,
		accuracy: 100,
		basePower: 70,
		type: "Fire",
		category: "Special",
		name: "Burning Jealousy",
		pp: 12,
		priority: 0,
		critRatio: 5,
		flags: { infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 100, volatileStatus: 'jealous', },
		desc: "Burn target if their stats have been boosted this turn, or if they boost later this turn",
		shortDesc: "Burn target if their stats have been boosted this turn, or if they boost later this turn",
		target: "allAdjacentFoes",
	},
	burnup: {
		num: 682,
		accuracy: 100,
		basePower: 150,
		type: "Fire",
		category: "Special",
		name: "Burn Up",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, defrost: 1, metronome: 1 },
		onTryMove(pokemon, target, move) {
			if (pokemon.hasType('Fire')) return;
			this.add('-fail', pokemon, 'move: Burn Up');
			this.attrLastMove('[still]');
			return null;
		},
		self: {
			onHit(pokemon) {
				pokemon.setType(pokemon.getTypes(true).map(type => type === "Fire" ? "???" : type));
				this.add('-start', pokemon, 'typechange', pokemon.getTypes().join('/'), '[from] move: Burn Up');
			},
		},
		secondary: null,
		desc: "Removes user's Fire type after dealing damage. Fails if user is not Fire type",
		shortDesc: "Removes user's Fire type. Fails unless user is Fire type",
		target: "normal",
	},
	chargebeam: {
		num: 451,
		accuracy: 100,
		basePower: 60,
		type: "Electric",
		category: "Special",
		name: "Charge Beam",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { beam: 1, infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: {
			chance: 70,
			self: {
				boosts: {spa: 1},
				volatileStatus: 'charge',
			},
		},
		desc: "70% chance to boost user's Special Attack [+1 stage], and Charge the user",
		shortDesc: "70% +1 Sp.ATK and Charge user",
		target: "normal",
	},
	charmingsonata: {
		num: 12005,
		accuracy: 95,
		basePower: 55,
		type: "Bug",
		category: "Special",
		name: "Charming Sonata",
		pp: 24,
		priority: 0,
		critRatio: 5,
		flags: { protect: 1, mirror: 1, sound: 1, bypasssub: 1 },
		secondaries: [
			{ chance: 30, volatileStatus: 'attract'},
			{ chance: 100, boosts: {atk: -1,}, }
		],
		desc: "Lowers target's Attack [-1 stage]. 30% chance to attract targets; SOUND: This move bypasses substitutes",
		shortDesc: "30% Attract; -1 ATK: Target; SOUND",
		target: "allAdjacentFoes",
	},
	chillingwater: {
		num: 886,
		accuracy: 100,
		basePower: 50,
		type: "Water",
		category: "Special",
		name: "Chilling Water",
		pp: 20,
		priority: 0,
		critRatio: 0,
		flags: { protect: 1, mirror: 1 },
		secondary: { chance: 100, boosts: {atk: -1,}, },
		onHit(target, source) { if (target.status === 'brn') target.cureStatus(); },
		desc: "Lowers target's Attack [-1 stage]. Cures target of Burn",
		shortDesc: "100% -1 ATK: Target. Cures target of Burn",
		target: "normal",
	},
	chloroblast: {
		num: 835,
		accuracy: 100,
		basePower: 150,
		type: "Grass",
		category: "Special",
		name: "Chloroblast",
		pp: 8,
		priority: 0,
		critRatio: 4,
		flags: { beam: 1, solar: 1, protect: 1, mirror: 1, metronome: 1 },
		onTryMove(pokemon) {
			if (!pokemon.hasType('Grass')) {
				this.add('-fail', pokemon, 'move: Chloroblast');
				this.attrLastMove('[still]');
				return null;
			}
		},
		self: {
			onHit(pokemon) {
				switch (pokemon.effectiveWeather()) {
				case 'sunnyday':
				case 'desolateland':
					return;
				}
				pokemon.setType(pokemon.getTypes(true).map(type => type === 'Grass' ? '???' : type));
				this.add('-start', pokemon, 'typechange', pokemon.getTypes().join('/'), '[from] move: Chloroblast');
			},
		},
		secondary: null,
		desc: "Removes user's Grass type after dealing damage unless the user is under Sun. Fails if user is not Grass type",
		shortDesc: "Removes user's Grass type unless the user is under Sun. Fails unless user is Grass type",
		target: "normal",
	},
	clangingscales: {
		num: 691,
		accuracy: 100,
		basePower: 110,
		type: "Dragon",
		category: "Special",
		name: "Clanging Scales",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, sound: 1, bypasssub: 1, metronome: 1 },
		selfBoost: { boosts: {def: -1,} },
		secondary: null,
		desc: "Lowers user's Defense [-1 stage]; SOUND: This move bypasses substitutes",
		shortDesc: "-1 DEF: User; SOUND",
		target: "allAdjacentFoes",
	},
	clearsmog: {
		num: 499,
		accuracy: true,
		basePower: 50,
		type: "Poison",
		category: "Special",
		name: "Clear Smog",
		pp: 24,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onHit(target) {
			target.clearBoosts();
			this.add('-clearboost', target);
		},
		secondary: null,
		desc: "Clears the target's stat changes",
		shortDesc: "Clears the target's stat changes",
		target: "normal",
	},
	confusion: {
		num: 93,
		accuracy: 100,
		basePower: 50,
		type: "Psychic",
		category: "Special",
		name: "Confusion",
		pp: 48,
		priority: 0,
		critRatio: 2,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 10, volatileStatus: 'confusion', },
		desc: "10% chance to Confuse target",
		shortDesc: "10% Confuse",
		target: "normal",
	},
	corrosivegas: {
		num: 810,
		accuracy: 100,
		basePower: 50,
		type: "Poison",
		category: "Special",
		name: "Corrosive Gas",
		pp: 8,
		priority: 0,
		critRatio: 2,
		flags: { protect: 1, reflectable: 1, mirror: 1, allyanim: 1, metronome: 1 },
		onHit(target, source) {
			const item = target.takeItem(source);
			if (item) { this.add('-enditem', target, item.name, '[from] move: Corrosive Gas', `[of] ${source}`); }
			if (target.maxWeaponDurability > 0) { target.damageWeapon(100); }
		},
		secondary: null,
		desc: "Removes target's held item. Also deals 100 weapon durability damage. Item cannot be recovered by Recycle or Harvest",
		shortDesc: "Removes item and deals 100 weapon damage",
		target: "normal",
	},
	corrosiveshot: {
		num: 4001,
		accuracy: 100,
		basePower: 75,
		type: "Poison",
		category: "Special",
		name: "Corrosive Shot",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, metronome: 1, bullet: 1 },
		secondaries: [
			{ chance: 10, status: 'psn', },
			{ chance: 20, boosts: { spd: -1 }, },
		],
		onTryMove(pokemon, target, move) { if (target.hasType('Steel')) { move.ignoreImmunity = { 'Poison': true }; } },
		onEffectiveness(typeMod, target, type) { if (type === 'Steel') return 0; },
		desc: "10% chance to Poison target. 20% chacne to lower target's Special Defense [-1 stage]. Hits Steel types neutrally",
		shortDesc: "10% Poison. 20% -1 Sp.DEF: Target. Can hit Steel types",
		target: "normal",
	},
	darkpulse: {
		num: 399,
		accuracy: 100,
		basePower: 80,
		type: "Dark",
		category: "Special",
		name: "Dark Pulse",
		pp: 24,
		priority: 0,
		critRatio: 5,
		flags: { pulse: 1, protect: 1, mirror: 1, distance: 1, metronome: 1 },
		secondary: { chance: 20, volatileStatus: 'flinch', },
		desc: "20% chance to Flinch target",
		shortDesc: "20% Flinch",
		target: "normal",
	},
	dazzlinggleam: {
		num: 605,
		accuracy: 100,
		basePower: 80,
		type: "Fairy",
		category: "Special",
		name: "Dazzling Gleam",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { light: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		target: "allAdjacent",
	},
	disarmingvoice: {
		num: 574,
		accuracy: true,
		basePower: 40,
		type: "Fairy",
		category: "Special",
		name: "Disarming Voice",
		pp: 28,
		priority: 0,
		critRatio: 0,
		flags: { protect: 1, mirror: 1, sound: 1, bypasssub: 1, metronome: 1 },
		secondary: { chance: 80, boosts: { atk: -1 } },
		desc: "80% chance to lower target's Attack [-1 stage]; SOUND: This move bypasses substitutes",
		shortDesc: "80% -1 ATK: Target; SOUND",
		target: "allAdjacentFoes",
	},
	discharge: {
		num: 435,
		accuracy: 100,
		basePower: 80,
		type: "Electric",
		category: "Special",
		name: "Discharge",
		pp: 28,
		priority: 0,
		critRatio: 0,
		guardActionCD: 2,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 30, status: 'par', },
		desc: "30% chance to Paralyze target",
		shortDesc: "30% Paralyze",
		target: "allAdjacent",
	},
	discombobulate: {
		num: 12020,
		accuracy: 100,
		basePower: 75,
		type: "Psychic",
		category: "Special",
		name: "Discombobulate",
		pp: 20,
		priority: 0,
		critRatio: 3,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onAfterHit(target, source, move) {
			if (target.hp) {
				target.addVolatile('discombobulated');
				target.addVolatile('confusion');
			}
		},
		secondary: { chance: 20, volatileStatus: 'confusion' },
		desc: "20% chance to Confuse target. Discombobulates target for 2 turns, forcing them airborne, preventing the use of Ground type moves, and preventing attacks from missing the target",
		shortDesc: "20% Confuse. 100% Discombobulate",
		target: "normal",
	},
	doomdesire: {
		num: 353,
		accuracy: 100,
		basePower: 160,
		type: "Steel",
		category: "Special",
		name: "Doom Desire",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { light: 1, metronome: 1, futuremove: 1 },
		onTry(source, target) {
			if (!target.side.addSlotCondition(target, 'futuremove')) return false;
			Object.assign(target.side.slotConditions[target.position]['futuremove'], {
				move: 'doomdesire',
				source,
				moveData: {
					id: 'doomdesire',
					name: "Doom Desire",
					accuracy: 100,
					basePower: 160,
					category: "Special",
					priority: 0,
					flags: { light: 1, metronome: 1, futuremove: 1 },
					effectType: 'Move',
					type: 'Steel',
				},
			});
			this.add('-start', source, 'Doom Desire');
			return this.NOT_FAIL;
		},
		secondary: null,
		desc: "Attack goes 2 turns later, at the end of the turn",
		shortDesc: "Attack goes 2 turns later, at the end of the turn",
		target: "normal",
	},
	dracometeor: {
		num: 434,
		accuracy: 90,
		basePower: 130,
		onBasePower(basePower, pokemon, target, move) { if (pokemon.battle.field.getPseudoWeather('gravity')) { return this.chainModify(1.2); } },
		type: "Dragon",
		category: "Special",
		name: "Draco Meteor",
		pp: 8,
		priority: 0,
		critRatio: 5,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		self: {boosts: {spa: -2,},},
		secondary: null,
		desc: "Lowers user's Special Attack 2 stages",
		shortDesc: "-2 Sp.ATK: User",
		target: "normal",
	},
	dragonbreath: {
		num: 225,
		accuracy: 100,
		basePower: 65,
		type: "Dragon",
		category: "Special",
		name: "Dragon Breath",
		pp: 20,
		priority: 0,
		critRatio: 7,
		flags: { breath: 1, infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		secondaries: [
		   { chance: 80, status: 'dragonblight', },
		   { chance: 10, self: { status: 'dragonblight' }, },
	   ],
		desc: "80% chance to Dragonblight target, 10% chance to self-inflict Dragonblight",
		shortDesc: "80% Dragonblight, 10% Self-inflict Dragonblight",
		target: "normal",
	},
	dragonenergy: {
		num: 820,
		accuracy: 100,
		basePower: 150,
		basePowerCallback(pokemon, target, move) {
			const bp = move.basePower * pokemon.hp / pokemon.maxhp;
			this.debug(`BP: ${bp}`);
			return bp;
		},
		type: "Dragon",
		category: "Special",
		name: "Dragon Energy",
		pp: 6,
		priority: 0,
		critRatio: 5,
		flags: { light: 1, protect: 1, mirror: 1 },
		secondaries: [
		   { chance: 20, status: 'dragonblight', },
		   { chance: 5, self: { status: 'dragonblight' }, },
	   ],
		desc: "Power lowers with user's currentHP. 20% chance to Dragonblight target, 5% chance to self-inflict Dragonblight",
		shortDesc: "Power lowers with user's currentHP. 20% Dragonblight, 5% Self-inflict Dragonblight",
		target: "allAdjacentFoes",
	},
	dragonpulse: {
		num: 406,
		accuracy: 100,
		basePower: 85,
		type: "Dragon",
		category: "Special",
		name: "Dragon Pulse",
		pp: 16,
		priority: 0,
		critRatio: 5,
		flags: { beam: 1, pulse: 1, protect: 1, mirror: 1, distance: 1, metronome: 1 },
		secondaries: [
		   { chance: 20, status: 'dragonblight', },
		   { chance: 5, self: { status: 'dragonblight' }, },
	   ],
		desc: "20% chance to Dragonblight target, 5% chance to self-inflict Dragonblight",
		shortDesc: "20% Dragonblight, 5% Self-inflict Dragonblight",
		target: "normal",
	},
	dragonrage: {
		num: 82,
		accuracy: 100,
		basePower: 0,
		damage: 40,
		type: "Dragon",
		category: "Special",
		name: "Dragon Rage",
		pp: 20,
		priority: 0,
		flags: { aura: 1, breath: 1, infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		onAfterMoveSecondarySelf(pokemon, target, move) {
			pokemon.setStatus('aura', pokemon, {
				auraAbility: 'dragonsfury',
				auraName: "Dragon's Fury",
				auraDuration: 4,
			} as any);
		},
		secondary: null,
		desc: "Always deals 40HP as damage. Grants user 'Dragon's Fury' Aura for 4 turns",
		shortDesc: "Always deals 40HP as damage. Grants user 'Dragon's Fury' Aura for 4 turns",
		target: "normal",
	},
	dragonraze: {
		num: 12031,
		accuracy: 85,
		basePower: 85,
		type: "Dragon",
		category: "Special",
		name: "Dragon Raze",
		pp: 8,
		priority: 0,
		critRatio: 4,
		flags: { breath: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		onHit(target, source, move) {
			const terrain = this.field.getTerrain();
			if (terrain.exists) {
				this.add('-message', `The ${terrain.name} was engulfed in Wildfyre!`);
				this.field.addPseudoWeather('wildfyre');
				this.field.clearTerrain();
			}
		},
		desc: "Destroys terrain. If terrain is destroyed by this effect, set Wildfyre for 4 turns",
		shortDesc: "Destroys terrain. If terrain is destroyed by this effect, set Wildfyre for 4 turns",
		target: "allAdjacent",
	},
	drainingkiss: {
		num: 577,
		accuracy: 100,
		basePower: 50,
		type: "Fairy",
		category: "Special",
		name: "Draining Kiss",
		pp: 12,
		priority: 0,
		critRatio: 1,
		flags: { contact: 1, drain: 1, heal: 1, protect: 1, mirror: 1, metronome: 1 },
		drain: [3, 4],
		secondary: null,
		desc: "User recovers 75% of the damage dealt",
		shortDesc: "User recovers 75% of damage dealt",
		target: "normal",
	},
	dreameater: {
		num: 138,
		accuracy: 100,
		basePower: 120,
		type: "Psychic",
		category: "Special",
		name: "Dream Eater",
		pp: 20,
		priority: 0,
		critRatio: 0,
		flags: { drain: 1, heal: 1, protect: 1, mirror: 1, metronome: 1 },
		drain: [3, 4],
		onTryImmunity(target) { return target.status === 'slp' || target.hasAbility('comatose') || target.hasAbility('dreamer'); },
		// Shares Dreamer's dream-collecting mechanic (see Pokemon#collectDream) - snapshots log on the user, 
		// so mixing this move with the Dreamer ability still only takes 3 total dreams from either source to form a Shadow Clone.
		onHit(target, source, move) { source.collectDream(target, move); },
		secondary: null,
		desc: "User recovers 3/4 damage dealt. Fails unless target is Asleep. Every 3 dreams consumed, create a Shadow Clone of the most common species consumed, or a random species if tied.",
		shortDesc: "User recovers 3/4 damage dealt. Fails unless target is Asleep. Every 3 dreams consumed, create a Shadow Clone of the most common species consumed, or a random species if tied.",
		target: "normal",
	},
	dynamaxcannon: {
		num: 744,
		accuracy: 100,
		basePower: 100,
		type: "Dragon",
		category: "Special",
		name: "Dynamax Cannon",
		pp: 8,
		priority: 0,
		critRatio: 5,
		flags: { beam: 1, breath: 1, light: 1, protect: 1, failencore: 1, nosleeptalk: 1, failcopycat: 1, failmimic: 1, },
		onBasePower(basePower, attacker, defender, move) {
			const height = defender.getHeightm?.();
			if (height && height >= 2.5) { return this.chainModify(1.5); }
		},
		onHit(target) {
			target.heightcm = Math.max(1, Math.round(target.heightcm * 1.1));
			target.weighthg = Math.max(1, Math.round(target.weighthg * 1.1));
			target.announceSize();
		},
		secondary: { chance: 10, status: 'dragonblight', },
		desc: "10% chance to Dragonblight target. 1.5x power if target's Height≥2.5m. On hit, target's height and weight increase by 10%",
		shortDesc: "10% Dragonblight. 1.5x power if target's Height≥2.5m. Target grows larger",
		target: "normal",
	},
	earthpower: {
		num: 414,
		accuracy: 100,
		basePower: 90,
		type: "Ground",
		category: "Special",
		name: "Earth Power",
		pp: 12,
		priority: 0,
		critRatio: 2,
		flags: { explosive: 1, protect: 1, mirror: 1, nonsky: 1, metronome: 1 },
		secondary: { chance: 10, boosts: {spd: -1,}, },
		desc: "10% chance to lower target's Special Defense [-1 stage]",
		shortDesc: "10% -1 Sp.DEF: Target",
		target: "normal",
	},
	echoedvoice: {
		num: 497,
		accuracy: 100,
		basePower: 40,
		basePowerCallback(pokemon, target, move) {
			let bp = move.basePower;
			if (this.field.pseudoWeather.echoedvoice) { bp = move.basePower * this.field.pseudoWeather.echoedvoice.multiplier; }
			this.debug(`BP: ${move.basePower}`);
			return bp;
		},
		type: "Normal",
		category: "Special",
		name: "Echoed Voice",
		pp: 32,
		priority: 0,
		critRatio: 2,
		flags: { protect: 1, mirror: 1, sound: 1, bypasssub: 1, metronome: 1 },
		onTryMove() { this.field.addPseudoWeather('echoedvoice'); },
		condition: {
			duration: 2,
			onFieldStart() { this.effectState.multiplier = 1; },
			onFieldRestart() {
				if (this.effectState.duration !== 2) {
					this.effectState.duration = 2;
					if (this.effectState.multiplier < 5) { this.effectState.multiplier++; }
				}
			},
		},
		secondary: null,
		desc: "Power is multiplied with each use; SOUND: This move bypasses substitutes",
		shortDesc: "Power is multiplied with each use; SOUND",
		target: "normal",
	},
	eeriespell: {
		num: 826,
		accuracy: 100,
		basePower: 90,
		type: "Psychic",
		category: "Special",
		name: "Eerie Spell",
		pp: 8,
		priority: 0,
		critRatio: 1,
		flags: { magic: 1, sound: 1, protect: 1, mirror: 1, bypasssub: 1, metronome: 1 },
		secondary: { chance: 100, volatileStatus: 'eeriespell', },
		onHit(target, source, move) { return target.addVolatile('trapped', source, move, 'trapper'); },
		condition: {
			duration: 3,
			onStart(target, source, effect) { this.add('-start', target, 'eeriespell'); },
			onResidualOrder: 11,
			onResidualSubOrder: 5,
			onResidual(target) {
				const lastMove = target.lastMove;
				if (lastMove && target.deductPP) {
					target.deductPP(lastMove.id, 3);
					this.add('-activate', target, 'move: Eerie Spell', lastMove.name, 3);
				}
			},
			onEnd(target) { 
				target.removeVolatile('trapped');
				this.add('-end', target, 'eeriespell'); 
			},
		},
		desc: "Traps target, and target's last used move loses 3PP at end of every turn for 3 turns; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side); SOUND: This move bypasses substitutes",
		shortDesc: "Traps target, and target's last used move loses 3PP at end of every turn for 3 turns; MAGIC, SOUND",
		target: "normal",
	},
	eggbomb: {
		num: 121,
		accuracy: 95,
		basePower: 0,
		basePowerCallback(pokemon, target) {
			const targetHeight = target.getHeightm();
			const pokemonHeight = pokemon.getHeightm();
			let bp;
			if (pokemonHeight >= targetHeight * 4) { bp = 140; }
			else if (pokemonHeight >= targetHeight * 3) { bp = 130; }
			else if (pokemonHeight >= targetHeight * 2) { bp = 110; }
			else if (pokemonHeight >= targetHeight * 1.5) { bp = 90; }
			else { bp = 70; }
			this.debug(`BP: ${bp}`);
			return bp;
		},
		type: "Grass",
		category: "Special",
		name: "Egg Bomb",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { bomb: 1, infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "Power boosts the taller the user is compared to the target, up to 120.",
		shortDesc: "Power boosts the taller the user is compared to the target.",
		target: "normal",
	},
	electroball: {
		num: 486,
		accuracy: 100,
		basePower: 0,
		basePowerCallback(pokemon, target) {
			let ratio = Math.floor(pokemon.getStat('spe') / target.getStat('spe'));
			if (!isFinite(ratio)) ratio = 0;
			const bp = [40, 60, 80, 120, 150][Math.min(ratio, 4)];
			this.debug(`BP: ${bp}`);
			return bp;
		},
		type: "Electric",
		category: "Special",
		name: "Electro Ball",
		pp: 16,
		priority: 0,
		critRatio: 3,
		flags: { bomb: 1, throw: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "Damage varies based on the target's Speed compared to the user's",
		shortDesc: "Damage varies based on the target's Speed compared to the user's",
		target: "normal",
	},
	electrodrift: {
		num: 879,
		accuracy: 100,
		basePower: 100,
		type: "Electric",
		category: "Special",
		name: "Electro Drift",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { airborne: 1, contact: 1, crash: 1, spin: 1, protect: 1, mirror: 1, gravity: 1, },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 6 : 12)), source, source, this.dex.conditions.get('Electro Drift')); },
		onBasePower(basePower, source, target, move) {
			if (target.runEffectiveness(move) > 0) {
				this.debug(`electro drift super effective buff`);
				return this.chainModify([5461, 4096]);
			}
		},
		secondary: null,
		desc: "1.3333x power if the move is super effective; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball; CRASH: User takes 1/12HP as damage when this move misses or is blocked",
		shortDesc: "1.3333x power if super effective; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball; CRASH: User takes 1/12HP as damage when this move misses or is blocked",
		target: "normal",
	},
	electroshot: {
		num: 905,
		accuracy: 100,
		basePower: 130,
		type: "Electric",
		category: "Special",
		name: "Electro Shot",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { beam: 1, breath: 1, charge: 1, protect: 1, mirror: 1, metronome: 1 },
		onTryMove(attacker, defender, move) {
			if (attacker.removeVolatile(move.id)) { return; }
			this.add('-prepare', attacker, move.name);
			this.boost({ spa: 1 }, attacker, attacker, move);
			if (['raindance', 'primordialsea'].includes(attacker.effectiveWeather())) {
				this.attrLastMove('[still]');
				this.addMove('-anim', attacker, move.name, defender);
				return;
			}
			if (!this.runEvent('ChargeMove', attacker, defender, move)) { return; }
			attacker.addVolatile('twoturnmove', defender);
			return null;
		},
		secondary: null,
		hasSheerForce: true,
		desc: "Boosts user's Special Attack [+1 stage] turn 1, hits turn 2. Under Rain, no charge required",
		shortDesc: "+1 Sp.ATK: User on turn 1, hits turn 2. Under Rain, no charge required",
		target: "normal",
	},
	electroweb: {
		num: 527,
		accuracy: 95,
		basePower: 65,
		type: "Electric",
		category: "Special",
		name: "Electroweb",
		pp: 24,
		priority: 0,
		critRatio: 2,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 100, boosts: {spe: -1,}, },
		desc: "Lowers target's Speed [-1 stage]",
		shortDesc: "-1 SPE: Target",
		target: "allAdjacentFoes",
	},
	ember: {
		num: 52,
		accuracy: 100,
		basePower: 40,
		type: "Fire",
		category: "Special",
		name: "Ember",
		pp: 48,
		priority: 0,
		critRatio: 2,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 10, status: 'brn',},
		desc: "10% chance to Burn target",
		shortDesc: "10% Burn",
		target: "normal",
	},
	energyball: {
		num: 412,
		accuracy: 100,
		basePower: 90,
		type: "Grass",
		category: "Special",
		name: "Energy Ball",
		pp: 12,
		priority: 0,
		critRatio: 3,
		flags: { protect: 1, mirror: 1, metronome: 1, bullet: 1 },
		secondary: { chance: 20, boosts: {spd: -1,}, },
		desc: "20% chance to lower target's Special Defense [-1 stage]",
		shortDesc: "20% -1 Sp.DEF: Target",
		target: "normal",
	},
	eruption: {
		num: 284,
		accuracy: 100,
		basePower: 150,
		basePowerCallback(pokemon, target, move) {
			const bp = move.basePower * pokemon.hp / pokemon.maxhp;
			this.debug(`BP: ${bp}`);
			return bp;
		},
		type: "Fire",
		category: "Special",
		name: "Eruption",
		pp: 6,
		priority: 0,
		critRatio: 5,
		flags: { explosive: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		target: "allAdjacentFoes",
	},
	esperwing: {
		num: 840,
		accuracy: 100,
		basePower: 80,
		type: "Psychic",
		category: "Special",
		name: "Esper Wing",
		pp: 10,
		priority: 0,
		critRatio: 6,
		flags: { aura: 1, slicing: 1, wing: 1, protect: 1, mirror: 1, metronome: 1, nosketch: 1, },
		onAfterMoveSecondarySelf(pokemon, target, move) { // Grant Esper Wing aura
			if (!this.field.isTerrain('psychicterrain')) { this.field.setTerrain('psychicterrain'); }
			pokemon.setStatus('aura', pokemon, {
				auraAbility: 'esperwing',
				auraName: 'Esper Wing',
				auraDuration: 2,
			} as any);	
			if (target && target.getMoveHitData(move).crit) { this.boost({ spe: 1 }, pokemon, pokemon, move); }
		},
		secondary: null,
		desc: "Grants user 'Esper Wing' Aura for 2 turns. If move crits, boost Speed +1 stage. Sets Psychic Terrain for 2 turns if it isn't already active, boosting weird particles that let it affect fliers",
		shortDesc: "100% Esper Wing: User. Sets Psychic Terrain (2 turns) if not already up. Boosts weird particles of Psychic Terrain",
		target: "normal",
	},
	expandingforce: {
		num: 797,
		accuracy: 100,
		basePower: 80,
		type: "Psychic",
		category: "Special",
		name: "Expanding Force",
		pp: 6,
		priority: 0,
		critRatio: 2,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onBasePower(basePower, source) {
			if (this.field.isTerrain('psychicterrain') && source.isGroundedForTerrain()) {
				this.debug('terrain buff');
				return this.chainModify(1.5);
			}
		},
		onModifyMove(move, source, target) { if (this.field.isTerrain('psychicterrain') && source.isGroundedForTerrain()) { move.target = 'allAdjacentFoes'; } },
		secondary: null,
		desc: "1.5x power over Psychic Terrain",
		shortDesc: "1.5x power over Psychic Terrain",
		target: "normal",
	},
	extrasensory: {
		num: 326,
		accuracy: 100,
		basePower: 80,
		type: "Psychic",
		category: "Special",
		name: "Extrasensory",
		pp: 28,
		priority: 0,
		critRatio: 1,
		flags: { aura: 1, infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: {
			chance: 70,
			onHit(target, source, move) {
				if (target.hasType('Dragon')) { target.setStatus('dragonblight', source, null, true); }
				else if (target.hasType('Electric')) { target.setStatus('par', source, null, true); }
				else if (target.hasType('Fighting')) {
					target.setStatus('aura', target, {
						auraAbility: 'migraine',
						auraName: 'Migraine',
						auraDuration: 3,
					} as any);
				}
				else if (target.hasType('Fire')) { target.setStatus('brn', source, null, true); }
				else if (target.hasType('Ghost')) { target.addVolatile('curse', source, move, null, true); }
				else if (target.hasType('Ice')) { target.setStatus('frostbite', source, null, true); }
				else if (target.hasType('Normal')) { target.setStatus('drowsy', source, null, true); }
				else if (target.hasType('Poison')) { target.setStatus('psn', source, null, true); }
				else if (target.hasType('Psychic')) { target.addVolatile('confusion', source, move, null, true); }
			},
		},
		desc: "70% chance to status based on target's type, ignoring immunities [Dragon-Dragonblight/Electric-Paralysis/Fighting-'Migraine' Aura/Fire-Burn/Ghost-Curse/Ice-Frostbite/Normal-Drowsy/Poison-Poison/Psychic-Confusion]",
		shortDesc: "70% status based on target's type",
		target: "normal",
	},
	fairywind: {
		num: 584,
		accuracy: 100,
		basePower: 55,
		type: "Fairy",
		category: "Special",
		name: "Fairy Wind",
		pp: 30,
		priority: 0,
		critRatio: 0,
		flags: { magic: 1, powder: 1, wind: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 100, sideCondition: 'magicdust', },
		desc: "Applies Magic Dust to target, removing their type immunities for 3 turns. Also extends the duration of Misty Terrain by 2 turns, every turn Magic Dust is active; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "Applies Magic Dust to target; MAGIC",
		target: "normal",
	},
	ficklebeam: {
		num: 907,
		accuracy: 100,
		basePower: 45,
		type: "Dragon",
		category: "Special",
		name: "Fickle Beam",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { beam: 1, protect: 1, mirror: 1, metronome: 1 },
		secondaries: [
			{ chance: 10, status: 'dragonblight', },
			{ chance: 1, self: { status: 'dragonblight' }, },
		],
		basePowerCallback(pokemon, target, move) {
			if (!move.hit) move.hit = 1;
			if (move.hit === 1) return 45;
			if (move.hit >= 2 && move.hit <= 6) return 20;
			if (move.hit === 7) return 95;
			return 15;
		},
        onTryHit(target, pokemon, move) { // Only apply animation and activation on the last hit
            if (move.hit === 7) {
                this.attrLastMove('[anim] Fickle Beam All Out');
                this.add('-activate', pokemon, 'move: Fickle Beam');
            }
        },
		desc: "Hits 1-7 times [Hit 1 - 45BP|Hits 2-6 - 20BP|Hit 7 - 95BP]. 10% chance to Dragonblight target. 1% chance to self-inflict Dragonblight",
		shortDesc: "Hits 1-7 times. 10% Dragonblight. 1% self-inflict Dragonblight",
		target: "normal",
		multihit: [1, 7],
	},
	fierydance: {
		num: 552,
		accuracy: 100,
		basePower: 80,
		type: "Fire",
		category: "Special",
		name: "Fiery Dance",
		pp: 12,
		priority: 0,
		critRatio: 3,
		flags: { protect: 1, mirror: 1, dance: 1, metronome: 1 },
		secondary: { chance: 50, self: {boosts: {spa: 1,},}, },
		desc: "50% chance to boost user's Special Attack [+1 stage]",
		shortDesc: "50% +1 Sp.ATK: User",
		target: "normal",
	},
	fierywrath: {
		num: 822,
		accuracy: 100,
		basePower: 90,
		type: "Dark",
		type2: "Fire",
		category: "Special",
		name: "Fiery Wrath",
		pp: 16,
		priority: 0,
		critRatio: 5,
		flags: { aura: 1, protect: 1, mirror: 1 },
		secondary: { chance: 20, volatileStatus: 'flinch', },
        onHit(target, source, move) {
            if (target.status === 'aura') {
                target.cureStatus();
                target.trySetStatus('brn', source, move);
                this.add('-activate', target, 'move: Fiery Wrath', '[breakAura]');
            }
        },
		desc: "20% chance to Flinch target. If target has an aura: break it and Burn them",
		shortDesc: "20% Flinch. If target has an aura: break it and Burn them",
		target: "allAdjacentFoes",
	},
	finalgambit: {
		num: 515,
		accuracy: 100,
		basePower: 0,
		damageCallback(pokemon) {
			const damage = pokemon.hp;
			pokemon.faint();
			return damage;
		},
		selfdestruct: "ifHit",
		type: "Fighting",
		category: "Special",
		name: "Final Gambit",
		pp: 1,
		priority: 0,
		flags: { aura: 1, magic: 1, protect: 1, metronome: 1, noparentalbond: 1 },
		secondary: null,
		desc: "Deals damage equal to the user's current HP, then causes the user to faint. MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "User faints, dealing damage equal to its current HP. MAGIC.",
		target: "normal",
	},
	fireblast: {
		num: 126,
		accuracy: 85,
		basePower: 115,
		type: "Fire",
		category: "Special",
		name: "Fire Blast",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { magic: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 10, status: 'brn', },
		desc: "10% chance to Burn target; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "10% Burn; MAGIC: Ignores Tera, reduced STAB, type immunities become resistances (neutral w/ Magic Dust)",
		target: "normal",
	},
	firepledge: {
		num: 519,
		accuracy: 100,
		basePower: 80,
		basePowerCallback(target, source, move) {
			if (['grasspledge', 'waterpledge'].includes(move.sourceEffect)) {
				this.add('-combine');
				return 150;
			}
			return move.basePower;
		},
		type: "Fire",
		category: "Special",
		name: "Fire Pledge",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { infusible: 1, protect: 1, mirror: 1, nonsky: 1, metronome: 1, pledgecombo: 1 },
		onPrepareHit(target, source, move) {
			for (const action of this.queue.list as MoveAction[]) {
				if (!action.move || !action.pokemon?.isActive || action.pokemon.fainted)  { continue; }
				if (action.pokemon.isAlly(source) && ['grasspledge', 'waterpledge'].includes(action.move.id)) {
					this.queue.prioritizeAction(action, move);
					this.add('-waiting', source, action.pokemon);
					return null;
				}
			}
		},
		onModifyMove(move) {
			if (move.sourceEffect === 'waterpledge') {
				move.type = 'Water';
				move.forceSTAB = true;
				move.self = { pseudoWeather: 'rainbow' };
			}
			if (move.sourceEffect === 'grasspledge') {
				move.type = 'Fire';
				move.forceSTAB = true;
				move.pseudoWeather = 'seaoffire';
			}
		},
		secondary: null,
		target: "normal",
	},
	firespin: {
		num: 83,
		accuracy: 95,
		basePower: 45,
		type: "Fire",
		category: "Special",
		name: "Fire Spin",
		pp: 20,
		priority: 0,
		critRatio: 2,
		flags: { binding: 1, spin: 1, protect: 1, mirror: 1, metronome: 1 },
		volatileStatus: 'firespin',
		condition: {
			duration: 5,
			durationCallback(target, source) {
				if (source?.hasItem('gripclaw')) return 8;
				return this.random(5, 7);
			},
			onStart(pokemon, source) {
				this.add('-activate', pokemon, 'move: Fire Spin', `[of] ${source}`);
				this.effectState.boundDivisor = source.hasItem('bindingband') ? 6 : 8;
			},
			onResidualOrder: 13,
			onResidualSubOrder: 3,
			onResidual(pokemon) {
				const source = this.effectState.source;
				if (source && (!source.isActive || source.hp <= 0 || !source.activeTurns)) {
					delete pokemon.volatiles['firespin'];
					this.add('-end', pokemon, 'Fire Spin', '[partiallytrapped]', '[silent]');
					return;
				}
				this.damage(pokemon.baseMaxhp / this.effectState.boundDivisor);
				if (this.randomChance(1, 10)) { pokemon.trySetStatus('brn', source); }
			},
			onEnd(pokemon) { this.add('-end', pokemon, 'Fire Spin', '[partiallytrapped]'); },
			onTrapPokemon(pokemon) { if (this.effectState.source?.isActive) pokemon.tryTrap(); },
		},
		secondary: { chance: 10, status: 'brn', },
		desc: "10% chance to Burn target. 10% chance to Burn target each turn after Bind damage is dealt; BINDING: For 5-7 turns [8 with Grip Claw], traps target, and deals 1/8HP [1/6HP with Binding Band] at the end of each turn",
		shortDesc: "10% Burn. 10% Burn at end of each turn. Inflicts Bind for 5-7 turns.",
		target: "normal",
	},
	flameburst: {
		num: 481,
		accuracy: 100,
		basePower: 85,
		type: "Fire",
		category: "Special",
		name: "Flame Burst",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { breath: 1, bomb: 1, protect: 1, mirror: 1, metronome: 1 },
		onHit(target, source, move) {
			for (const ally of target.allies()) {
				const typeMod = this.dex.getEffectiveness('Fire', ally);
				let damageRatio;
				if (typeMod === 2) damageRatio = 3; 
				else if (typeMod === 1) damageRatio = 5; 
				else if (typeMod === 0) damageRatio = 8; 
				else if (typeMod === -1) damageRatio = 12; 
				else damageRatio = 16; 
				this.damage(ally.baseMaxhp / damageRatio, ally, source, this.dex.conditions.get('Flame Burst'));
			}
			const terrain = this.field.getTerrain();
			if (terrain && (terrain.id === 'grassyterrain' || terrain.id === 'toxicterrain')) {
				const terrainName = terrain.id === 'grassyterrain' ? 'Grassy Terrain' : 'Toxic Terrain';
				this.add('-message', `The ${terrainName} was engulfed in flames!`);
				this.field.addPseudoWeather('seaoffire');
				if (terrain.id === 'grassyterrain') { this.field.clearTerrain(); }
			}
		},
		onAfterSubDamage(damage, target, source, move) {
			for (const ally of target.allies()) {
				const typeMod = this.dex.getEffectiveness('Fire', ally);
				let damageRatio;
				if (typeMod === 2) damageRatio = 4; 
				else if (typeMod === 1) damageRatio = 8; 
				else if (typeMod === 0) damageRatio = 12; 
				else if (typeMod === -1) damageRatio = 16; 
				else damageRatio = 24; 
				this.damage(ally.baseMaxhp / damageRatio, ally, source, this.dex.conditions.get('Flame Burst'));
			}
			const terrain = this.field.getTerrain();
			if (terrain && (terrain.id === 'grassyterrain' || terrain.id === 'toxicterrain')) {
				const terrainName = terrain.id === 'grassyterrain' ? 'Grassy Terrain' : 'Toxic Terrain';
				this.add('-message', `The ${terrainName} was engulfed in flames!`);
				this.field.addPseudoWeather('seaoffire');
				if (terrain.id === 'grassyterrain') { this.field.clearTerrain(); }
			}
		},
		secondary: null,
		desc: "Deals splash damage to allies of the target [1/3HP if 4x weak to Fire, 1/5HP if 2x weak, 1/8HP if neutral, 1/12HP if resistant, 1/16HP if very resistant or immune]. Over Grassy Terrain or Toxic Terrain, sets a Sea of Fire; Grassy Terrain is also destroyed",
		shortDesc: "Splash damages allies of the target based on Fire weakness. Sets Sea of Fire over Grassy/Toxic Terrain",
		target: "normal",
	},
	flamethrower: {
		num: 53,
		accuracy: 100,
		basePower: 90,
		type: "Fire",
		category: "Special",
		name: "Flamethrower",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { breath: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 10, status: 'brn', },
		desc: "10% chance to Burn target",
		shortDesc: "10% Burn",
		target: "normal",
	},
	flashcannon: {
		num: 430,
		accuracy: 100,
		basePower: 80,
		type: "Steel",
		category: "Special",
		name: "Flash Cannon",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { light: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 10, boosts: {spd: -1,}, },
		desc: "10% chance to lower target's Special Defense [-1 stage]",
		shortDesc: "10% -1 Sp.DEF: Target",
		target: "normal",
	},
	fleurcannon: {
		num: 705,
		accuracy: 90,
		basePower: 130,
		type: "Fairy",
		category: "Special",
		name: "Fleur Cannon",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { beam: 1, light: 1, protect: 1, mirror: 1 },
		self: {boosts: {spa: -2,},},
		secondary: null,
		desc: "Lowers user's Special Attack [-2 stages]",
		shortDesc: "-2 Sp.ATK: User",
		target: "normal",
	},
	focusblast: {
		num: 411,
		accuracy: 75,
		basePower: 120,
		type: "Fighting",
		category: "Special",
		name: "Focus Blast",
		pp: 8,
		priority: 0,
		critRatio: 6,
		flags: { aura: 1, bullet: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 30, boosts: {spd: -1,}, },
		desc: "30% chance to lower target's Special Defense [-1 stage]",
		shortDesc: "30% -1 Sp.DEF: Target",
		target: "normal",
	},
	freezedry: {
		num: 573,
		accuracy: 100,
		basePower: 65,
		type: "Ice",
		category: "Special",
		name: "Freeze-Dry",
		pp: 16,
		priority: 0,
		critRatio: 3,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onEffectiveness(typeMod, target, type) { if (type === 'Water') return 1; },
		secondary: { chance: 10, status: 'frz', },
		desc: "10% chance to Freeze target. Super Effective vs Water",
		shortDesc: "10% Freeze. Super Effective vs Water",
		target: "normal",
	},
	freezingglare: {
		num: 821,
		accuracy: 100,
		basePower: 110,
		type: "Psychic",
		type2: "Ice",
		category: "Special",
		name: "Freezing Glare",
		pp: 12,
		priority: 0,
		critRatio: 2,
		flags: { beam: 1, light: 1, protect: 1, mirror: 1 },
		secondaries: [
			{ chance: 10, status: 'frz', },
			{ chance: 30, status: 'frostbite', }
		],
		desc: "10% chance to Freeze. 30% chance to Frostbite",
		shortDesc: "10% Freeze. 30% Frostbite",
		target: "normal",
	},
	frenzyplant: {
		num: 307,
		accuracy: 90,
		basePower: 150,
		type: "Grass",
		category: "Special",
		name: "Frenzy Plant",
		pp: 6,
		priority: 0,
		critRatio: 5,
		flags: { recharge: 1, protect: 1, mirror: 1, metronome: 1 },
		self: {volatileStatus: 'mustrecharge',},
		secondary: null,
		desc: "User must recharge after use",
		shortDesc: "User must recharge after use",
		target: "allAdjacentFoes",
	},
	frostbreath: {
		num: 524,
		accuracy: 95,
		basePower: 55,
		type: "Ice",
		category: "Special",
		name: "Frost Breath",
		pp: 20,
		priority: 0,
		critRatio: 10,
		flags: { breath: 1, protect: 1, mirror: 1, metronome: 1 },
		willCrit: true,
        secondary: { chance: 50, status: 'frostbite', },
		desc: "50% chance to Frostbite target",
		shortDesc: "50% Frostbite",
		target: "normal",
	},
	fusionflare: {
		num: 558,
		accuracy: 100,
		basePower: 100,
		type: "Fire",
		category: "Special",
		name: "Fusion Flare",
		pp: 8,
		priority: 0,
		critRatio: 4,
		flags: { bomb: 1, explosive: 1, protect: 1, mirror: 1, defrost: 1, metronome: 1, nosketch: 1, },
		onModifyMove(move, pokemon) {
			if (this.lastSuccessfulMoveThisTurn === 'fusionbolt') {
				move.type2 = 'Electric';
				(move as any).fusionMode = true;
			} else if (this.getAllActive().some(p => p.hasAbility('teravolt'))) {
				move.type2 = 'Electric';
				(move as any).fusionMode = true;
				(move as any).teravoltMode = true;
			}
		},
		onBasePower(basePower, pokemon) {
			if (this.lastSuccessfulMoveThisTurn === 'fusionbolt') {
				this.debug('double power');
				return this.chainModify(2);
			} else if (this.getAllActive().some(p => p.hasAbility('teravolt'))) {
				this.debug('teravolt boost');
				return this.chainModify(1.2);
			}
		},
		secondary: null,
		desc: "1.2x power if Teravolt is active, 2x power if used after Fusion Bolt [These effects do NOT stack, stronger takes priority]. This move becomes an Electric/Fire move that uses [0.5 DEF + 0.5 SpDEF] in damage calc",
		shortDesc: "1.2x power if Teravolt is active. 2x power if used after Fusion Bolt. Electric/Fire, uses target's DEF and SpDEF in damage calc if either condition met",
		target: "normal",
	},
	futuresight: {
		num: 248,
		accuracy: 100,
		basePower: 140,
		type: "Psychic",
		category: "Special",
		name: "Future Sight",
		pp: 10,
		priority: 0,
		critRatio: 1,
		flags: { allyanim: 1, metronome: 1, futuremove: 1 },
		ignoreImmunity: true,
		onTry(source, target) {
			if (!target.side.addSlotCondition(target, 'futuremove')) return false;
			Object.assign(target.side.slotConditions[target.position]['futuremove'], {
				move: 'futuresight',
				source,
				moveData: {
					id: 'futuresight',
					name: "Future Sight",
					accuracy: 100,
					basePower: 140,
					category: "Special",
					priority: 0,
					critRatio: 1,
					flags: { allyanim: 1, metronome: 1, futuremove: 1 },
					ignoreImmunity: false,
					effectType: 'Move',
					type: 'Psychic',
				},
			});
			this.add('-start', source, 'move: Future Sight');
			return this.NOT_FAIL;
		},
		secondary: null,
		desc: "Attack goes 2 turns later, at the end of the turn",
		shortDesc: "Attack goes 2 turns later, at the end of the turn",
		target: "normal",
	},
	gigadrain: {
		num: 202,
		accuracy: 100,
		basePower: 75,
		type: "Grass",
		category: "Special",
		name: "Giga Drain",
		pp: 24,
		priority: 0,
		critRatio: 4,
		flags: { drain: 1, heal: 1, protect: 1, mirror: 1, metronome: 1 },
		drain: [1, 2],
		secondary: null,
		desc: "User recovers 50% of the damage dealt",
		shortDesc: "User recovers 50% of damage dealt",
		target: "normal",
	},
	glaciate: {
		num: 549,
		accuracy: 95,
		basePower: 95,
		type: "Ice",
		category: "Special",
		name: "Glaciate",
		pp: 16,
		priority: 0,
		critRatio: 3,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 100, boosts: {spe: -1,}, },
		desc: "Lowers target's Speed [-1 stage]",
		shortDesc: "-1 SPE: Target",
		target: "allAdjacentFoes",
	},
	grassknot: {
		num: 447,
		accuracy: 100,
		basePower: 0,
		basePowerCallback(pokemon, target) {
			const targetWeight = target.getWeight();
			let bp;
			if (targetWeight >= 2000) { bp = 120; } 
			else if (targetWeight >= 1000) { bp = 100; } 
			else if (targetWeight >= 500) { bp = 80; } 
			else if (targetWeight >= 250) { bp = 60; } 
			else if (targetWeight >= 100) { bp = 40; } 
			else { bp = 20; }
			this.debug(`BP: ${bp}`);
			return bp;
		},
		type: "Grass",
		category: "Special",
		name: "Grass Knot",
		pp: 32,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, nonsky: 1, metronome: 1 },
		onTryHit(target, source, move) {
			if (target.volatiles['dynamax']) {
				this.add('-fail', source, 'move: Grass Knot', '[from] Dynamax');
				this.attrLastMove('[still]');
				return null;
			}
		},
		secondary: null,
		target: "normal",
	},
	grasspledge: {
		num: 520,
		accuracy: 100,
		basePower: 80,
		type: "Grass",
		basePowerCallback(target, source, move) {
			if (['waterpledge', 'firepledge'].includes(move.sourceEffect)) {
				this.add('-combine');
				return 150;
			}
			return move.basePower;
		},
		category: "Special",
		name: "Grass Pledge",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { infusible: 1, protect: 1, mirror: 1, nonsky: 1, metronome: 1, pledgecombo: 1 },
		onPrepareHit(target, source, move) {
			for (const action of this.queue.list as MoveAction[]) {
				if (!action.move || !action.pokemon?.isActive || action.pokemon.fainted) { continue; }
				if (action.pokemon.isAlly(source) && ['waterpledge', 'firepledge'].includes(action.move.id)) {
					this.queue.prioritizeAction(action, move);
					this.add('-waiting', source, action.pokemon);
					return null;
				}
			}
		},
		onModifyMove(move) {
			if (move.sourceEffect === 'waterpledge') {
				move.type = 'Grass';
				move.forceSTAB = true;
				move.pseudoWeather = 'swamp';
			}
			if (move.sourceEffect === 'firepledge') {
				move.type = 'Fire';
				move.forceSTAB = true;
				move.pseudoWeather = 'seaoffire';
			}
		},
		target: "normal",
	},
	gust: {
		num: 16,
		accuracy: 100,
		basePower: 40,
		type: "Flying",
		category: "Special",
		name: "Gust",
		pp: 35,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, distance: 1, metronome: 1, wind: 1 },
		secondary: null,
		target: "normal",
	},
	heatwave: {
		num: 257,
		accuracy: 90,
		basePower: 95,
		type: "Fire",
		category: "Special",
		name: "Heat Wave",
		pp: 12,
		priority: 0,
		critRatio: 1,
		flags: { breath: 1, wind: 1, protect: 1, mirror: 1, metronome: 1 },
		onModifyMove(move, pokemon, target) {
			switch (target?.effectiveWeather()) {
				case 'sandstorm':
				case 'sunnyday':
				case 'desolateland':
					move.accuracy = true;
					break;
				case 'hail':
				case 'snowscape':
				case 'eclipse':
				case 'turbulentwinds':
				case 'deltastream':
				move.accuracy = 65;
				break;
			}
		},
		secondary: { chance: 10, status: 'brn', },
		desc: "10% chance to Burn target",
		shortDesc: "10% Burn",
		target: "allAdjacentFoes",
	},
	hex: {
		num: 506,
		accuracy: 100,
		basePower: 65,
		basePowerCallback(pokemon, target, move) {
			if (target.status || target.hasAbility('comatose') || target.hasAbility('dreamer')) {
				this.debug('BP doubled from status condition');
				return move.basePower * 2;
			}
			return move.basePower;
		},
		type: "Ghost",
		category: "Special",
		name: "Hex",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { magic: 1, infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "Power is doubled if target is afflicted with a Status condition; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "2X power if target has a Status; MAGIC",
		target: "normal",
	},
	hurricane: {
		num: 542,
		accuracy: 70,
		basePower: 110,
		type: "Flying",
		category: "Special",
		name: "Hurricane",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { wind: 1, protect: 1, mirror: 1, distance: 1, metronome: 1 },
		onModifyMove(move, pokemon, target) {
			switch (target?.effectiveWeather()) {
			case 'raindance':
			case 'primordialsea':
			case 'sandstorm':
			case 'turbulentwinds':
			case 'deltastream':
				move.accuracy = true;
				break;
			case 'snowscape':
			case 'eclipse':
			case 'sunnyday':
			case 'desolateland':
				move.accuracy = 50;
				break;
			}
		},
		secondary: { chance: 30, volatileStatus: 'confusion', },
		desc: "30% chance to Confuse target. Bypasses accuracy under Rain/Sandstorm/Turbulent Winds. 50% accuracy under Snow/Sun",
		shortDesc: "30% Confuse. Bypasses accuracy under Rain/Sandstorm/Turbulent Winds. 50% accuracy under Snow/Sun",
		target: "normal",
	},
	hydrocannon: {
		num: 307,
		accuracy: 90,
		basePower: 150,
		type: "Water",
		category: "Special",
		name: "Hydro Cannon",
		pp: 6,
		priority: 0,
		critRatio: 5,
		flags: { recharge: 1, protect: 1, mirror: 1, metronome: 1 },
		self: {volatileStatus: 'mustrecharge',},
		secondary: null,
		desc: "User must recharge after use",
		shortDesc: "User must recharge after use",
		target: "allAdjacentFoes",
	},
	hydropump: {
		num: 56,
		accuracy: 80,
		basePower: 110,
		type: "Water",
		category: "Special",
		name: "Hydro Pump",
		pp: 6,
		priority: 0,
		critRatio: 3,
		flags: { beam: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "",
		shortDesc: "",
		target: "normal",
	},
	hydrosteam: {
		num: 876,
		accuracy: 100,
		basePower: 80,
		type: "Water",
		category: "Special",
		name: "Hydro Steam",
		pp: 10,
		priority: 0,
		critRatio: 1,
		flags: { beam: 1, protect: 1, mirror: 1, defrost: 1, metronome: 1 },
		// Damage boost in Sun applied in conditions.ts
		thawsTarget: true,
		secondary: null,
		target: "normal",
	},
	hyperbeam: {
		num: 63,
		accuracy: 90,
		basePower: 150,
		type: "Normal",
		category: "Special",
		name: "Hyper Beam",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { beam: 1, light: 1, cantusetwice: 1, failinstruct: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "Cannot use twice in a row",
		shortDesc: "Cannot use twice in a row",
		target: "normal",
	},
	hyperspacehole: {
		num: 593,
		accuracy: true,
		basePower: 90,
		type: "Psychic",
		category: "Special",
		name: "Hyperspace Hole",
		pp: 6,
		priority: 0,
		critRatio: 2,
		flags: { magic: 1, mirror: 1, bypasssub: 1, nosketch: 1, },
		breaksProtect: true,
		pierce: [1, 1],
		secondary: null,
		desc: "Ignores protection effects; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "Ignores protection effects; MAGIC",
		target: "normal",
	},
	hypervoice: {
		num: 304,
		accuracy: 100,
		basePower: 90,
		type: "Normal",
		category: "Special",
		name: "Hyper Voice",
		pp: 12,
		priority: 0,
		critRatio: 2,
		flags: { protect: 1, mirror: 1, sound: 1, bypasssub: 1, metronome: 1 },
		secondary: null,
		desc: "SOUND: This move bypasses substitutes",
		shortDesc: "SOUND: This move bypasses substitutes",
		target: "allAdjacentFoes",
	},
	icebeam: {
		num: 58,
		accuracy: 100,
		basePower: 90,
		type: "Ice",
		category: "Special",
		name: "Ice Beam",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { beam : 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 20, status: 'frostbite', },
		desc: "20% chance to Frostbite target",
		shortDesc: "20% Frostbite",
		target: "normal",
	},
	iceburn: {
		num: 554,
		accuracy: 90,
		basePower: 140,
		type: "Ice",
		type2: "Fire",
		category: "Special",
		name: "Ice Burn",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { cantusetwice: 1, protect: 1, mirror: 1, nosleeptalk: 1, failinstruct: 1, nosketch: 1, },
		secondaries: [
			{ chance: 30, status: 'brn', },
			{ chance: 30, status: 'frostbite', },
		],
		desc: "30% chance to Burn target, 30% chance to Frostbite target. Cannot use twice in a row",
		shortDesc: "30% Burn, 30% Frostbite. Cannot use twice in a row",
		target: "normal",
	},
	icywind: {
		num: 196,
		accuracy: 95,
		basePower: 55,
		type: "Ice",
		category: "Special",
		name: "Icy Wind",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, metronome: 1, wind: 1 },
		secondary: { chance: 100, boosts: {spe: -1,}, },
		desc: "Lowers target's Speed [-1 stage]",
		shortDesc: "-1 SPE: Target",
		target: "allAdjacentFoes",
	},
	incinerate: {
		num: 510,
		accuracy: 100,
		basePower: 80,
		type: "Fire",
		category: "Special",
		name: "Incinerate",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onHit(pokemon, source) {
			const item = pokemon.getItem();
			if ((item.isBerry || item.isGem) && pokemon.takeItem(source)) { this.add('-enditem', pokemon, item.name, '[from] move: Incinerate'); }
		},
		secondary: null,
		desc: "Destroys the target's held Berry",
		shortDesc: "Destroys the target's held Berry",
		target: "allAdjacentFoes",
	},
	infernalparade: {
		num: 844,
		accuracy: 100,
		basePower: 65,
		basePowerCallback(pokemon, target, move) {
			if (target.status || target.hasAbility('comatose') || target.hasAbility('dreamer')) return move.basePower * 2;
			return move.basePower;
		},
		type: "Ghost",
		type2: "Fire",
		category: "Special",
		name: "Infernal Parade",
		pp: 24,
		priority: 0,
		critRatio: 4,
		flags: { aura: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 50, status: 'brn', },
		desc: "50% chance to Burn target. 2x power if target has a status",
		shortDesc: "50% Burn. 2x power if target has a status",
		target: "normal",

	},
	inferno: {
		num: 517,
		accuracy: 70,
		basePower: 100,
		type: "Fire",
		category: "Special",
		name: "Inferno",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		self: {boosts: {spa: -1,},},
		secondary: { chance: 100, status: 'brn', },
		desc: "Burns target. Lowers user's Special Attack [-1 stage]",
		shortDesc: "100% Burn. -1 Sp.ATK: User",
		target: "normal",
	},
	infestation: {
		num: 611,
		accuracy: 100,
		basePower: 20,
		type: "Bug",
		category: "Special",
		name: "Infestation",
		pp: 32,
		priority: 0,
		critRatio: 5,
		flags: { binding: 1, contact: 1, protect: 1, mirror: 1, metronome: 1 },
		volatileStatus: 'partiallytrapped',
		secondary: null,
		desc: "BINDING: For 5 turns, traps target, grounds fliers, and deals 1/8HP [1/6HP with Grip Claw, 1/5HP with Binding Band] at the end of each turn",
		shortDesc: "Inflicts Bind",
		target: "normal",
	},
	judgment: {
		num: 449,
		accuracy: 100,
		basePower: 100,
		type: "Normal",
		category: "Special",
		name: "Judgment",
		pp: 18,
		priority: 0,
		critRatio: 4,
		flags: { light: 1, protect: 1, mirror: 1, metronome: 1, nosketch: 1, },
		onModifyType(move, pokemon) {
			if (pokemon.ignoringItem()) return;
			const item = pokemon.getItem();
			if (item.id && item.onPlate) { move.type = item.onPlate; }
		},
		onModifyMove(move, pokemon) {
			if (move.type === 'Bug' || move.type === 'Dark' || move.type === 'Dragon' || move.type === 'Rock') { move.critRatio = (move.critRatio || 1) + 1; } 
			else if (move.type === 'Ground' || move.type === 'Normal' || move.type === 'Psychic' || move.type === 'Rock') { move.critRatio = (move.critRatio || 1) + 1; }
		},
		secondary: null,
		desc: "Changes type based on user's held Plate. If Bug/Dark/Dragon/Rock type, +1 Crit ratio. If Ground/Normal/Psychic/Water type, -1 Crit ratio",
		shortDesc: "Changes type based on user's held Plate. If Bug/Dark/Dragon/Rock type, +1 Crit ratio. If Ground/Normal/Psychic/Water type, -1 Crit ratio",
		target: "normal",
	},
	kinesis: {
		num: 134,
		accuracy: 100,
		basePower: 85,
		type: "Psychic",
		category: "Special",
		name: "Kinesis",
		pp: 12,
		priority: 0,
		critRatio: 3,
		flags: { protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		onEffectiveness(typeMod, target, type) { if (type === 'Steel') return 1; },
		secondary: null,
		desc: "Super Effective vs Steel",
		shortDesc: "Super Effective vs Steel",
		target: "normal",
	},
	lavaplume: {
		num: 436,
		accuracy: 100,
		basePower: 80,
		type: "Fire",
		type2: "Rock",
		category: "Special",
		name: "Lava Plume",
		pp: 28,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 30, status: 'brn', },
		desc: "30% chance to Burn target",
		shortDesc: "30% Burn",
		target: "allAdjacent",
	},
	leafstorm: {
		num: 437,
		accuracy: 90,
		basePower: 130,
		type: "Grass",
		category: "Special",
		name: "Leaf Storm",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { wind: 1, protect: 1, mirror: 1, metronome: 1 },
		self: {boosts: {spa: -2,},},
		secondary: null,
		desc: "Lowers user's Special Attack [-2 stages]",
		shortDesc: "-2 Sp. ATK: User",
		target: "normal",
	},
	leaftornado: {
		num: 536,
		accuracy: 100,
		basePower: 105,
		type: "Grass",
		category: "Special",
		name: "Leaf Tornado",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { slicing: 1, wind: 1, protect: 1, mirror: 1, metronome: 1 },
		self: {boosts: {spa: -1,},},
		secondary: null,
		desc: "Lowers user's Special Attack [-1 stage]",
		shortDesc: "-1 Sp. ATK: User",
		target: "normal",
	},
	lightthatburnsthesky: {
		num: 723,
		accuracy: 100,
		basePower: 150,
		type: "Psychic",
		type2: "Dragon",
		category: "Special",
		name: "Light That Burns the Sky",
		pp: 64,
		priority: 0,
		critRatio: 5,
		guardActionCD: 2,
		flags: { bomb: 1, explosive: 1, light: 1, pierce: 1, protect: 1, mirror: 1, metronome: 1, nosketch: 1, failinstruct: 1, noassist: 1,},
		pierce: [1, 3],
		onModifyMove(move, pokemon) { if (pokemon.getStat('atk', false, true) > pokemon.getStat('spa', false, true)) move.category = 'Physical'; },
		ignoreAbility: true,
		target: "allAdjacentFoes",
	},
	luminacrash: {
		num: 855,
		accuracy: 100,
		basePower: 80,
		type: "Psychic",
		category: "Special",
		name: "Lumina Crash",
		pp: 6,
		priority: 0,
		critRatio: 3,
		flags: { crash: 1, light: 1, protect: 1, mirror: 1, metronome: 1 },
		hasCrashDamage: true,
		onMoveFail(target, source, move) { this.damage(Math.floor(source.baseMaxhp / (source.status === 'bubbleblight' ? 8 : 16)), source, source, this.dex.conditions.get('Lumina Crash')); },
		secondary: { chance: 100, boosts: {spd: -2,}, },
		desc: "Lowers target's Special Defense [-2 stages]; CRASH: User takes 1/16HP as damage when this move misses or is blocked",
		shortDesc: "-2 Sp. DEF: Target; CRASH: User takes 1/16HP as damage when this move misses or is blocked",
		target: "normal",
	},
	lusterpurge: {
		num: 295,
		accuracy: 100,
		basePower: 95,
		type: "Psychic",
		category: "Special",
		name: "Luster Purge",
		pp: 8,
		priority: 0,
		critRatio: 3,
		flags: { light: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 50, boosts: {spd: -1,}, },
		desc: "50% chance to lower target's Special Defense [-1 stage]",
		shortDesc: "50% -1 Sp.DEF: Target",
		target: "normal",
	},
	magicalleaf: {
		num: 345,
		accuracy: true,
		basePower: 85,
		type: "Grass",
		category: "Special",
		name: "Magical Leaf",
		pp: 16,
		priority: 0,
		critRatio: 5,
		flags: { magic: 1, slicing: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "MAGIC: Ignores Tera, reduced STAB, type immunities become resistances (neutral w/ Magic Dust)",
		target: "allAdjacentFoes",
	},
	magmastorm: {
		num: 463,
		accuracy: 75,
		basePower: 100,
		type: "Fire",
		category: "Special",
		name: "Magma Storm",
		pp: 8,
		priority: 0,
		critRatio: 4,
		flags: { binding: 1, protect: 1, mirror: 1, metronome: 1 },
		volatileStatus: 'partiallytrapped',
		secondary: null,
		desc: "BINDING: For 5 turns, traps target, grounds fliers, and deals 1/8HP [1/6HP with Grip Claw, 1/5HP with Binding Band] at the end of each turn",
		shortDesc: "Inflicts Bind",
		target: "normal",
	},
	magnetbomb: {
		num: 443,
		accuracy: true,
		basePower: 70,
		type: "Steel",
		category: "Special",
		name: "Magnet Bomb",
		pp: 32,
		priority: 0,
		critRatio: 4,
		flags: { bomb: 1, explosive: 1, protect: 1, mirror: 1, metronome: 1, },
		onEffectiveness(typeMod, target, type) { if (type === 'Electric') return 1; },
		secondary: null,
		desc: "Super Effective vs Electric",
		shortDesc: "Super Effective vs Electric",
		target: "normal",
	},
	makeitrain: {
		num: 874,
		accuracy: 100,
		basePower: 110,
		type: "Steel",
		category: "Special",
		name: "Make It Rain",
		pp: 6,
		priority: 0,
		critRatio: 1,
		flags: { throw: 1, protect: 1, mirror: 1, nosketch: 1, },
		self: {boosts: {spa: -1,},},
		secondary: null,
		desc: "Lowers user's Special Attack [-1 stage]",
		shortDesc: "-1 Sp. ATK: User",
		target: "allAdjacentFoes",
	},
	malignantchain: {
		num: 919,
		accuracy: 100,
		basePower: 100,
		type: "Poison",
		category: "Special",
		name: "Malignant Chain",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { binding: 1, weapon: 1, protect: 1, mirror: 1, metronome: 1 },
		secondaries: [
			{ chance: 33, status: 'tox', volatileStatus: 'partiallytrapped',
                onHit(target, source, move) {
                    // setAbility's own auto-message already sends the correct 4-arg swap
                    // (old ability -> Toxic Chain) here, since no isFromFormeChange override is
                    // passed - a second explicit -ability call would just print a redundant,
                    // less-detailed duplicate message right after it.
                    if (target.setAbility) {
                        target.setAbility('toxicchain');
                    }
                },
			},
		],
		desc: "50% chance to Toxic Poison target, if this effect procs, replace their Abilities with Toxic Chain; BINDING: For 5 turns, traps target, grounds fliers, and deals 1/8HP [1/6HP with Grip Claw, 1/5HP with Binding Band] at the end of each turn",
		shortDesc: "50% Toxic Poison. If poison procs: Replace abilities with Toxic Chain. Inflicts Bind",
		target: "normal",

	},
	matchagotcha: {
		num: 902,
		accuracy: 90,
		basePower: 80,
		type: "Grass",
		category: "Special",
		name: "Matcha Gotcha",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { drain: 1, heal: 1, infusible: 1, protect: 1, mirror: 1, defrost: 1, metronome: 1 },
		drain: [1, 2],
		thawsTarget: true,
		secondary: { chance: 20, status: 'brn', },
		desc: "User recovers 50% of the damage dealt. 20% chance to Burn the target",
		shortDesc: "User recovers 50% of damage dealt. 20% Burn",
		target: "allAdjacentFoes",
	},
	megadrain: {
		num: 72,
		accuracy: 100,
		basePower: 45,
		type: "Grass",
		category: "Special",
		name: "Mega Drain",
		pp: 48,
		priority: 0,
		critRatio: 4,
		flags: { drain: 1, heal: 1, protect: 1, mirror: 1, metronome: 1 },
		drain: [1, 2],
		secondary: null,
		target: "normal",
	},
	meteorbeam: {
		num: 800,
		accuracy: 90,
		basePower: 120,
		type: "Rock",
		category: "Special",
		name: "Meteor Beam",
		pp: 6,
		priority: 0,
		critRatio: 6,
		flags: { beam: 1, light: 1, charge: 1, protect: 1, mirror: 1, metronome: 1 },
		onTryMove(attacker, defender, move) {
			if (attacker.removeVolatile(move.id)) { return; }
			this.add('-prepare', attacker, move.name);
			this.boost({ spa: 1 }, attacker, attacker, move);
			if (['eclipse'].includes(attacker.effectiveWeather())) {
				this.attrLastMove('[still]');
				this.addMove('-anim', attacker, move.name, defender);
				return;
			}
			if (!this.runEvent('ChargeMove', attacker, defender, move)) { return; }
			attacker.addVolatile('twoturnmove', defender);
			return null;
		},
		secondary: null,
		desc: "Boosts user's Special Attack [+1 stage] turn 1, hits turn 2. Under Eclipse, no charge required",
		shortDesc: "+1 Sp.ATK: User on turn 1, hits turn 2. Under Eclipse, no charge required",
		target: "normal",
	},
	mistball: {
		num: 296,
		accuracy: 100,
		basePower: 95,
		type: "Fairy",
		category: "Special",
		name: "Mist Ball",
		pp: 8,
		priority: 0,
		critRatio: 3,
		flags: { magic: 1, infusible: 1, protect: 1, mirror: 1, metronome: 1, bullet: 1 },
		secondary: { chance: 50, boosts: {spa: -1,}, },
		onBasePower(basePower, source, target, move) {
			if (this.field.isTerrain('mistyterrain')) {
				this.debug('mist ball terrain boost');
				return 120;
			}
		},
		desc: "50% chance to lower target's Special Attack [-1 stage]. 1.5x power over Misty Terrain; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "50% -1 Sp.ATK: Target. 1.5x power over Misty Terrain; MAGIC",
		target: "normal",
	},
	mistyexplosion: {
		num: 802,
		accuracy: 100,
		basePower: 270,
		type: "Fairy",
		category: "Special",
		name: "Misty Explosion",
		pp: 1,
		priority: 0,
		critRatio: 12,
		flags: { explosive: 1, infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		selfdestruct: "always",
		onBasePower(basePower, source) {
			if (this.field.isTerrain('mistyterrain') && source.isGroundedForTerrain()) {
				this.debug('misty terrain boost');
				return this.chainModify(1.5);
			}
		},
		secondary: null,
		desc: "User faints. 1.5x power over Misty Terrain",
		shortDesc: "User faints. 1.5x power over Misty Terrain",
		target: "allAdjacent",
	},
	moonblast: {
		num: 585,
		accuracy: 100,
		basePower: 95,
		type: "Fairy",
		category: "Special",
		name: "Moonblast",
		pp: 28,
		priority: 0,
		critRatio: 4,
		flags: { lunar: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 10, boosts: {spa: -1,}, },
		desc: "10% chance to lower target's Special Attack [-1 stage]",
		shortDesc: "10% -1 Sp.ATK: Target",
		target: "normal",
	},
	moongeistbeam: {
		num: 714,
		accuracy: 100,
		basePower: 100,
		type: "Ghost",
		category: "Special",
		name: "Moongeist Beam",
		pp: 8,
		priority: 0,
		critRatio: 4,
		flags: { beam: 1, light: 1, protect: 1, mirror: 1 },
		ignoreAbility: true,
		secondary: null,
		desc: "Ignores the target's abilities",
		shortDesc: "Ignores the target's abilities",
		target: "normal",
	},
	muddywater: {
		num: 330,
		accuracy: 95,
		basePower: 100,
		type: "Water",
		type2: "Ground",
		category: "Special",
		name: "Muddy Water",
		pp: 16,
		priority: 0,
		critRatio: 0,
		flags: { protect: 1, mirror: 1, nonsky: 1, metronome: 1 },
		secondary: { chance: 30, boosts: {spe: -1,}, },
		desc: "30% chance to lower target's Speed [-1 stage]",
		shortDesc: "30% -1 SPE: Target",
		target: "allAdjacentFoes",
	},
	mudshot: {
		num: 341,
		accuracy: 95,
		basePower: 70,
		type: "Ground",
		type2: "Water",
		category: "Special",
		name: "Mud Shot",
		pp: 20,
		priority: 0,
		critRatio: 0,
		flags: { infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 100, boosts: {spe: -1,}, },
		desc: "Lowers target's Speed [-1 stage]",
		shortDesc: "100% -1 SPE: Target",
		target: "normal",
	},
	mudslap: {
		num: 189,
		accuracy: 85,
		basePower: 45,
		type: "Ground",
		type2: "Water",
		category: "Special",
		name: "Mud-Slap",
		pp: 24,
		priority: 0,
		critRatio: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 100, boosts: {accuracy: -1,}, },
		desc: "Lowers target's Accuracy [-1 stage]",
		shortDesc: "100% -1 ACC: Target",
		target: "normal",
	},
	mudslide: {
		num: 12800,
		accuracy: 90,
		basePower: 85,
		type: "Water",
		type2: "Ground",
		category: "Special",
		name: "Mudslide",
		pp: 12,
		priority: 0,
		critRatio: 0,
		flags: { sweep: 1, protect: 1, mirror: 1, nonsky: 1, metronome: 1 },
		onEffectiveness(typeMod, target, type) { if (type === 'Grass') return 1; },
		secondary: { chance: 30, boosts: {accuracy: -1,}, },
		onHit(target, source, move) {
			const battle = source.battle;
			const targetAction = battle.queue.willMove(target);
			let targetPriority = 0;
			if (targetAction && targetAction.move) { targetPriority = battle.dex.moves.get(targetAction.move.id).priority || 0; }
			const userMovePriority = move.priority || 0;
			if (targetPriority < userMovePriority) { if (target.addVolatile('tripped')) { this.add('-start', target, 'tripped'); } }
		},
		desc: "Super Effective vs Grass. 30% chance to lower target's accuracy [-1 stage]; SWEEP: If target's selected move has lower priority than this move, Trip them",
		shortDesc: "Super Effective vs Grass. 30% -1 accuracy: Target; SWEEP: If target's selected move has lower priority than this move, Trip them",
		target: "allAdjacentFoes",
	},
	mysticalfire: {
		num: 595,
		accuracy: 100,
		basePower: 75,
		type: "Fire",
		category: "Special",
		name: "Mystical Fire",
		pp: 16,
		priority: 0,
		critRatio: 3,
		flags: { magic: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 100, boosts: {spa: -1,}, },
		desc: "Lowers target's Special Attack [-1 stage]; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "-1 Sp.ATK: Target; MAGIC",
		target: "normal",
	},
	mysticalpower: {
		num: 832,
		accuracy: 100,
		basePower: 90,
		type: "Psychic",
		category: "Special",
		name: "Mystical Power",
		pp: 16,
		priority: 0,
		critRatio: 2,
		flags: { protect: 1, mirror: 1, metronome: 1, nosketch: 1, },
		secondary: { chance: 100, self: {boosts: {spa: 1,},}, },
		desc: "Boosts user's Special Attack [+1 stage]",
		shortDesc: "+1 Sp.ATK: User",
		target: "normal",
	},
	nightdaze: {
		num: 539,
		accuracy: 100,
		basePower: 90,
		type: "Dark",
		category: "Special",
		name: "Night Daze",
		pp: 12,
		priority: 0,
		critRatio: 6,
		flags: { pulse: 1, protect: 1, mirror: 1, metronome: 1 },
		secondaries: [
			{ chance: 20, status: 'fear' },
			{ chance: 100, onHit(target) { target.addVolatile('nightdaze'); }, }
		],
		condition: {
			duration: 2,
			onStart(target) { this.add('-start', target, 'Night Daze', '[silent]'); },
			onDisableMove(pokemon) { for (const moveSlot of pokemon.moveSlots) { if ((this.dex.moves.get(moveSlot.id).flags['light']) || (this.dex.moves.get(moveSlot.id).flags['solar'])) { pokemon.disableMove(moveSlot.id); } } },
			onBeforeMovePriority: 6,
			onBeforeMove(pokemon, target, move) {
				if ((move.flags['light']) || (move.flags['solar'])) {
					this.add('cant', pokemon, 'move: Night Daze');
					return false;
				}
			},
			onModifyMove(move, pokemon, target) {
				if ((move.flags['light']) || (move.flags['solar'])) {
					this.add('cant', pokemon, 'move: Night Daze');
					return false;
				}
			},
			onResidualOrder: 22,
			onResidualSubOrder: 2,
			onEnd(target) {
				if (target.battle.field.getPseudoWeather('timebreak')) return;
				this.add('-end', target, 'Night Daze', '[silent]');
			},
		},
		desc: "20% chance to Fear target. For 2 turns, the target cannot use Light or Solar moves",
		shortDesc: "20% Fear. For 2 turns, the target cannot use Light or Solar moves.",
		target: "normal",
	},
	nightshade: {
		num: 101,
		accuracy: 100,
		basePower: 0,
		damage: 'level',
		type: "Ghost",
		category: "Special",
		name: "Night Shade",
		pp: 24,
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		target: "normal",
	},
	nobleroar: {
		num: 568,
		accuracy: 100,
		basePower: 55,
		type: "Normal",
		category: "Special",
		name: "Noble Roar",
		pp: 24,
		priority: 0,
		critRatio: 0,
		flags: { sound: 1, protect: 1, reflectable: 1, mirror: 1, bypasssub: 1, metronome: 1 },
		secondaries: [ 
			{chance: 100, boosts: {spa: -1,},},
			{chance: 100, boosts: {atk: -1,},}
		],
		desc: "Lowers target's Attack and Special Attack [-1 stage]; SOUND: This move bypasses substitutes",
		shortDesc: "-1 ATK & Sp.ATK: Target; SOUND",
		target: "allAdjacentFoes",
	},
	octazooka: {
		num: 190,
		accuracy: 100,
		basePower: 88,
		type: "Water",
		category: "Special",
		name: "Octazooka",
		pp: 8,
		priority: 0,
		critRatio: 2,
		flags: { breath: 1, bullet: 1, protect: 1, mirror: 1, metronome: 1  },
		secondary: { chance: 50, boosts: {accuracy: -1,}, },
		selfSwitch: true,
		desc: "50% chance to lower target's Accuracy [-1 stage]. User switches out on-hit",
		shortDesc: "50% -1 ACC. User switches out on-hit",
		target: "normal",
	},
	ominouswind: {
		num: 466,
		accuracy: 95,
		basePower: 85,
		type: "Ghost",
		category: "Special",
		name: "Ominous Wind",
		pp: 12,
		priority: 0,
		critRatio: 3,
		flags: { wind: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 10, status: 'fear' },
		onModifyMove(move, pokemon, target) {
			switch (target?.effectiveWeather()) {
			case 'eclipse':
				move.accuracy = true;
				break;
			case 'mistyterrain':
				move.accuracy = 65;
				break;
			}
		},
		onHit(target, source, move) {
			// This move hits allAdjacentFoes, so onHit fires once per target - but the
			// field-wide dust/terrain effect below should only happen once per use, not
			// once per foe it connects with.
			if ((move as any).ominousWindFieldEffectDone) return;
			(move as any).ominousWindFieldEffectDone = true;
			// Both dusts, both sides - not just the side that got hit. Blows the whole field
			// clear, not just wherever this particular hit landed.
			source.side.removeSideCondition('magicdust');
			source.side.removeSideCondition('silverdust');
			target.side.removeSideCondition('magicdust');
			target.side.removeSideCondition('silverdust');
			if (this.field.terrain === 'mistyterrain') {
				this.field.terrainState.duration = Math.max(0, (this.field.terrainState.duration || 0) - 2);
				if (this.field.terrainState.duration <= 0) { this.field.clearTerrain(); }
				else { this.add('-terrain', 'Misty Terrain', '[upkeep]', '[duration] ' + this.field.terrainState.duration); }
			}
		},
		desc: "10% chance to Fear target. Dispels Magic Dust and Silver Dust from both sides of the field, reduces Misty Terrain duration 2 turns on hit",
		shortDesc: "10% Fear. Dispels Magic Dust and Silver Dust from both sides, reduces Misty Terrain duration 2 turns on hit",
		target: "allAdjacentFoes",
	},
	originpulse: {
		num: 618,
		accuracy: 85,
		basePower: 110,
		type: "Water",
		category: "Special",
		name: "Origin Pulse",
		pp: 12,
		priority: 0,
		critRatio: 2,
		flags: { protect: 1, mirror: 1, pulse: 1, nosketch: 1, },
		desc: "",
		shortDesc: "",
		target: "allAdjacentFoes",
	},
	overdrive: {
		num: 786,
		accuracy: 100,
		basePower: 95,
		type: "Electric",
		category: "Special",
		name: "Overdrive",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, sound: 1, bypasssub: 1 },
		secondary: null,
		desc: "SOUND: This move bypasses substitutes",
		shortDesc: "SOUND: This move bypasses substitutes",
		target: "allAdjacentFoes",
	},
	overheat: {
		num: 315,
		accuracy: 90,
		basePower: 130,
		type: "Fire",
		category: "Special",
		name: "Overheat",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		self: {boosts: {spa: -2,},},
		secondary: null,
		desc: "Lowers user's Special Attack 2 stages",
		shortDesc: "-2 Sp.ATK: User",
		target: "normal",
	},
	paraboliccharge: {
		num: 570,
		accuracy: 100,
		basePower: 45,
		type: "Electric",
		category: "Special",
		name: "Parabolic Charge",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { drain: 1, heal: 1, protect: 1, mirror: 1, metronome: 1 },
		drain: [1, 2],
		secondary: null,
		target: "allAdjacent",
	},
	petaldance: {
		num: 80,
		accuracy: 100,
		basePower: 130,
		type: "Grass",
		category: "Special",
		name: "Petal Dance",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, dance: 1, metronome: 1, },
		self: {volatileStatus: 'lockedmove',},
		secondary: null,
		desc: "Locks user into Petal Dance for 2-3 turns, after lock ends, Confuse user",
		shortDesc: "Locks user into Petal Dance for 2-3 turns, after lock ends, Confuse user",
		target: "randomNormal",
	},
	photongeyser: {
		num: 722,
		accuracy: 100,
		basePower: 100,
		type: "Psychic",
		category: "Special",
		name: "Photon Geyser",
		pp: 8,
		priority: 0,
		critRatio: 3,
		flags: { light: 1, protect: 1, mirror: 1 },
		onModifyMove(move, pokemon) { if (pokemon.getStat('atk', false, true) > pokemon.getStat('spa', false, true)) move.category = 'Physical'; },
		ignoreAbility: true,
		secondary: null,
		desc: "Ignores the target's abilities. If user's Attack is higher, becomes Physical",
		shortDesc: "Ignores the target's abilities. If user's Attack is higher, becomes Physical",
		target: "normal",
	},
	pixiepuff: {
		num: 13331,
		accuracy: 95,
		basePower: 80,
		type: "Fairy",
		category: "Special",
		name: "Pixie Puff",
		pp: 10,
		priority: 0,
		critRatio: 0,
		flags: { breath: 1, magic: 1, powder: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 50, sideCondition: 'magicdust', },
		desc: "50% chance to apply Magic Dust to target's side, removing their type immunities for 3 turns. Also extends the duration of Misty Terrain by 2 turns, every turn Magic Dust is active; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "50% Magic Dust to target side; MAGIC",
		target: "normal",
	},
	pollenpuff: {
		num: 676,
		accuracy: 100,
		basePower: 90,
		type: "Bug",
		category: "Special",
		name: "Pollen Puff",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { infusible: 1, protect: 1, mirror: 1, allyanim: 1, metronome: 1, bullet: 1 },
		onTryHit(target, source, move) {
			if (source.isAlly(target)) {
				move.basePower = 0;
				move.infiltrates = true;
			}
		},
		onTryMove(source, target, move) {
			if (source.isAlly(target) && source.volatiles['healblock']) {
				this.attrLastMove('[still]');
				this.add('cant', source, 'move: Heal Block', move);
				return false;
			}
		},
		onHit(target, source, move) { if (source.isAlly(target)) { if (!this.heal(Math.floor(target.baseMaxhp * 0.5))) { return this.NOT_FAIL; } } },
		secondary: null,
		desc: "If targeting an ally, heal them for 1/2HP instead",
		shortDesc: "If targeting an ally, heal them for 1/2HP instead",
		target: "normal",
	},
	powdersnow: {
		num: 181,
		accuracy: 100,
		basePower: 40,
		type: "Ice",
		category: "Special",
		name: "Powder Snow",
		pp: 48,
		priority: 0,
		critRatio: 1,
		flags: { powder: 1, infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 50, status: 'frostbite', },
		desc: "50% chance to Frostbite target",
		shortDesc: "50% Frostbite",
		target: "allAdjacentFoes",
	},
	powergem: {
		num: 408,
		accuracy: 100,
		basePower: 80,
		type: "Rock",
		category: "Special",
		name: "Power Gem",
		pp: 24,
		priority: 0,
		critRatio: 6,
		flags: { beam: 1, light: 1, magic: 1, protect: 1, mirror: 1, metronome: 1 },
        secondary: { chance: 10, self: {boosts: {spa: 1,},}, },
		desc: "10% chance to boost user's Special Attack [+1 stage]; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "10% +1 Sp.ATK: User; MAGIC",
		target: "normal",
	},
	prismaticlaser: {
		num: 711,
		accuracy: 100,
		basePower: 160,
		type: "Psychic",
		category: "Special",
		name: "Prismatic Laser",
		pp: 6,
		priority: 0,
		critRatio: 3,
		flags: { light: 1, cantusetwice: 1, failinstruct: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "Cannot use twice in a row",
		shortDesc: "Cannot use twice in a row",
		target: "normal",
	},
	psybeam: {
		num: 60,
		accuracy: 100,
		basePower: 85,
		type: "Psychic",
		category: "Special",
		name: "Psybeam",
		pp: 24,
		priority: 0,
		critRatio: 1,
		flags: { beam: 1, light: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 20, volatileStatus: 'confusion', },
		desc: "20% chance to Confuse target",
		shortDesc: "20% Confuse",
		target: "normal",
	},
	psychic: {
		num: 94,
		accuracy: 100,
		basePower: 90,
		type: "Psychic",
		category: "Special",
		name: "Psychic",
		pp: 12,
		priority: 0,
		critRatio: 1,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 10, boosts: {spd: -1,}, },
		desc: "10% chance to lower target's Special Defense 1 stage",
		shortDesc: "10% -1 SPD: Target",
		target: "normal",
	},
	psychicnoise: {
		num: 917,
		accuracy: 100,
		basePower: 75,
		type: "Psychic",
		category: "Special",
		name: "Psychic Noise",
		pp: 8,
		priority: 0,
		critRatio: 1,
		flags: { protect: 1, mirror: 1, sound: 1, bypasssub: 1, metronome: 1 },
		secondary: { chance: 100, volatileStatus: 'healblock', },
		desc: "For 2 turns, the target cannot use Heal or Drain moves. SOUND: This move bypasses substitutes",
		shortDesc: "For 2 turns, the target cannot use Heal or Drain moves; SOUND",
		target: "normal",
	},
	psychoboost: {
		num: 354,
		accuracy: 90,
		basePower: 140,
		type: "Psychic",
		category: "Special",
		name: "Psycho Boost",
		pp: 6,
		priority: 0,
		critRatio: 2,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		self: {boosts: {spa: -2,},},
		secondary: null,
		desc: "Lowers user's Special Attack [-2 stages]",
		shortDesc: "-2 Sp.ATK: User",
		target: "normal",
	},
	psyshock: {
		num: 473,
		accuracy: 100,
		basePower: 80,
		type: "Psychic",
		type2: "Rock",
		category: "Special",
		overrideDefensiveStat: 'def',
		name: "Psyshock",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "Uses target's Defense in damage calc",
		shortDesc: "Uses target's Defense in damage calc",
		target: "normal",
	},
	psystrike: {
		num: 540,
		accuracy: 100,
		basePower: 110,
		type: "Psychic",
		category: "Special",
		overrideDefensiveStat: 'def',
		name: "Psystrike",
		pp: 16,
		priority: 0,
		critRatio: 5,
		flags: { protect: 1, mirror: 1, metronome: 1 },
        secondary: { chance: 20, boosts: {def: -1,}, },
		desc: "Uses target's Defense in damage calc. 20% chance to lower target's Defense [-1 stage]",
		shortDesc: "Uses target's Defense in damage calc. 20% -1 Sp.DEF: Target",
		target: "normal",
	},
	psywave: {
		num: 149,
		accuracy: 100,
		basePower: 0,
		damageCallback(pokemon, target) {
			// Scale damage based on target's Psychic type weakness/resistance
			let baseDamage = 120; // neutral
			let effectiveness = 0;
			for (const type of target.getTypes()) { effectiveness += this.dex.getEffectiveness('Psychic', type); }
			if (effectiveness <= -2) { baseDamage = 60; } 
			else if (effectiveness === -1) { baseDamage = 90; } 
			else if (effectiveness === 0) { baseDamage = 120; } 
			else if (effectiveness === 1) { baseDamage = 150; } 
			else if (effectiveness >= 2) { baseDamage = 180; }
			// Scale damage based on user's level (25% damage at level 20, 100% at level 100)
			// Formula: 0.25 + (level - 20) * 0.75 / 80
			// Level 20: 0.25 (25%), Level 100: 1.0 (100%)
			const levelScaling = Math.max(0.25, Math.min(1.0, 0.25 + (pokemon.level - 20) * 0.75 / 80));
			baseDamage = Math.floor(baseDamage * levelScaling);
			return baseDamage;
		},
		type: "Psychic",
		category: "Special",
		name: "Psywave",
		pp: 24,
		priority: 0,
		flags: { pulse: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "Deals set damage based on Level, and target's Psychic weakness [at Lv.100: 60HP/90HP/120HP/150HP180HP]",
		shortDesc: "Deals set damage based on Level, and target's Psychic weakness",
		target: "normal",
	},
	relicsong: {
		num: 547,
		accuracy: 100,
		basePower: 135,
		type: "Normal",
		category: "Special",
		name: "Relic Song",
		pp: 8,
		priority: 0,
		critRatio: 1,
		flags: { protect: 1, mirror: 1, sound: 1, bypasssub: 1 },
		secondary: { chance: 100, status: 'drowsy', },
		onHit(target, pokemon, move) { if (pokemon.baseSpecies.baseSpecies === 'Meloetta' && !pokemon.transformed) { move.willChangeForme = true; } },
		onAfterMoveSecondarySelf(pokemon, target, move) {
			if (move.willChangeForme) {
				const meloettaForme = pokemon.species.id === 'meloettapirouette' ? '' : '-Pirouette';
				pokemon.formeChange('Meloetta' + meloettaForme, this.effect, false, '0', '[msg]');
			}
		},
		desc: "Makes target Drowsy. Transforms Meloetta into Meloetta-Pirouette!; SOUND: This move bypasses substitutes",
		shortDesc: "100% Drowsy. Transforms Meloetta into Meloetta-Pirouette!; SOUND",
		target: "allAdjacentFoes",
	},
	revelationdance: {
		num: 686,
		accuracy: 100,
		basePower: 90,
		type: "Normal",
		category: "Special",
		name: "Revelation Dance",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, dance: 1, metronome: 1 },
		onModifyType(move, pokemon) {
			const types = pokemon.getTypes();
			let type = types[0];
			if (type === 'Bird') type = '???';
			if (type === '???' && types[1]) type = types[1];
			move.type = type;
		},
		onModifyMove(move, pokemon) {
			if (pokemon.hasType(['Bug', 'Dark', 'Dragon', 'Rock'])) { move.critRatio = (move.critRatio || 1) + 1; } 
			else if (pokemon.hasType(['Ground', 'Normal', 'Psychic', 'Water'])) { move.critRatio = Math.max((move.critRatio || 1) - 1, 0); }
		},
		secondary: null,
		desc: "Type changes to match the user's Primary type",
		shortDesc: "Type changes to match the user's Primary type",
		target: "normal",
	},
	risingvoltage: {
		num: 804,
		accuracy: 100,
		basePower: 70,
		basePowerCallback(source, target, move) {
			if (this.field.isTerrain('electricterrain') && target.isGroundedForTerrain()) {
				if (!source.isAlly(target)) this.hint(`${move.name}'s BP doubled on grounded target.`);
				return move.basePower * 2;
			}
			return move.basePower;
		},
		type: "Electric",
		category: "Special",
		name: "Rising Voltage",
		pp: 24,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "2x power over Electric Terrain",
		shortDesc: "2x power over Electric Terrain",
		target: "normal",
	},
	roaroftime: {
		num: 459,
		accuracy: 90,
		basePower: 150,
		type: "Dragon",
		category: "Special",
		name: "Roar of Time",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { beam: 1, sound: 1, cantusetwice: 1, failinstruct: 1, protect: 1, mirror: 1, metronome: 1, nosketch: 1, },
		pseudoWeather: 'trickroom',
		secondary: null,
		desc: "Sets Trick Room for 2 turns. Cannot use twice in a row. SOUND: This move bypasses substitutes",
		shortDesc: "Sets Trick Room for 2 turns. Cannot use twice in a row; SOUND",
		target: "normal",
	},
	rootburst: {
		num: 4002,
		accuracy: 100,
		basePower: 75,
		type: "Grass",
		category: "Special",
		name: "Root Burst",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		onEffectiveness(typeMod, target, type) { if (type === 'Steel') { return 1; } },
		onPrepareHit(target, source, move) { this.attrLastMove('[anim] Frenzy Plant'); },
		desc: "Super Effective vs Steel",
		shortDesc: "Super Effective vs Steel",
		target: "normal",
	},
	round: {
		num: 496,
		accuracy: 100,
		basePower: 60,
		basePowerCallback(target, source, move) {
			if (move.sourceEffect === 'round') {
				this.debug('BP doubled');
				return move.basePower * 2;
			}
			return move.basePower;
		},
		category: "Special",
		name: "Round",
		pp: 15,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, sound: 1, bypasssub: 1, metronome: 1 },
		onTry(source, target, move) {
			for (const action of this.queue.list as MoveAction[]) {
				if (!action.pokemon || !action.move) continue;
				if (action.move.id === 'round') {
					this.queue.prioritizeAction(action, move);
					return;
				}
			}
		},
		desc: "If there are other active Pokemon that chose this move for use this turn, those Pokemon take their turn immediately after the user, in Speed order, and this move's power is 120 for each other user. SOUND: This move bypasses substitutes",
		shortDesc: "Power doubles if others used Round this turn. SOUND.",
		target: "normal",
		type: "Normal",
	},
	ruination: {
		num: 877,
		accuracy: 90,
		basePower: 0,
		damageCallback(pokemon, target) { return this.clampIntRange(Math.floor(target.getUndynamaxedHP() / 2), 1); },
		type: "Dark",
		category: "Special",
		name: "Ruination",
		pp: 16,
		priority: 0,
		flags: { protect: 1, mirror: 1 },
		secondary: null,
		target: "normal",
	},
	saltyextract: {
		num: 12006,
		accuracy: 100,
		basePower: 85,
		type: "Rock",
		type2: "Water",
		category: "Special",
		name: "Salty Extract",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		secondaries: [
			{ chance: 100, boosts: {spa: 1, spd: -2} },
			{ chance: 20, volatileStatus: 'saltcure' },
		],
		desc: "100% chance to raise target's Sp. Atk by 1 stage and lower its Sp. Def by 2 stages. 20% chance to inflict Salt Cure.",
		shortDesc: "100% +1 SpA, -2 SpD: Target. 20% Salt Cure.",
		target: "normal",
	},
	sandsearstorm: {
		num: 848,
		accuracy: 80,
		basePower: 100,
		type: "Ground",
		category: "Special",
		name: "Sandsear Storm",
		pp: 10,
		priority: 0,
		critRatio: 2,
		flags: { magic: 1, wind: 1, protect: 1, mirror: 1, metronome: 1, nosketch: 1, },
		onModifyMove(move, pokemon, target) { if (target && ['raindance', 'primordialsea', 'sandstorm'].includes(target.effectiveWeather())) { move.accuracy = true; } },
		secondary: { chance: 20, status: 'brn', },
		desc: "20% chance to Burn target. Bypasses accuracy checks under Rain, or Sandstorm; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "20% Burn. Bypasses accuracy under Rain, or Sandstorm; MAGIC",
		target: "allAdjacentFoes",
	},
	scald: {
		num: 503,
		accuracy: 100,
		basePower: 45,
		type: "Water",
		category: "Special",
		name: "Scald",
		pp: 12,
		priority: 0,
		critRatio: 2,
		flags: { beam: 1, protect: 1, mirror: 1, defrost: 1, metronome: 1 },
		thawsTarget: true,
		secondary: { chance: 30, status: 'brn', },
		onEffectiveness(typeMod, target, type) { if (type === 'Ice') return 1; },
		desc: "30% chance to Burn target. Super Effective vs Ice",
		shortDesc: "30% Burn. Super Effective vs Ice",
		target: "normal",
	},
	scorchingsands: {
		num: 815,
		accuracy: 90,
		basePower: 80,
		type: "Ground",
		category: "Special",
		name: "Scorching Sands",
		pp: 16,
		priority: 0,
		critRatio: 3,
		flags: { protect: 1, mirror: 1, defrost: 1, metronome: 1 },
		thawsTarget: true,
		secondary: { chance: 30, status: 'brn', },
		desc: "30% chance to Burn",
		shortDesc: "30% Burn",
		target: "normal",
	},
	secretsword: {
		num: 548,
		accuracy: 100,
		basePower: 85,
		type: "Fighting",
		category: "Special",
		overrideDefensiveStat: 'def',
		name: "Secret Sword",
		pp: 12,
		priority: 0,
		critRatio: 5,
		flags: { protect: 1, mirror: 1, slicing: 1 },
		secondary: null,
		desc: "Uses target's Defense in damage calculations",
		shortDesc: "Uses target's DEF in damage calc",
		target: "normal",
	},
	seedflare: {
		num: 465,
		accuracy: 85,
		basePower: 120,
		type: "Grass",
		category: "Special",
		name: "Seed Flare",
		pp: 8,
		priority: 0,
		critRatio: 4,
		flags: { explosive: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 40, boosts: {spd: -2,}, },
		desc: "40% chance to lower target's Special Defense [-2 stages]",
		shortDesc: "40% -2 Sp.DEF: Target",
		target: "normal",
	},
	shadowball: {
		num: 247,
		accuracy: 100,
		basePower: 80,
		type: "Ghost",
		category: "Special",
		name: "Shadow Ball",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { bullet: 1, shadow: 1, protect: 1, mirror: 1, metronome: 1, },
		secondary: { chance: 20, boosts: {spd: -1,}, },
		desc: "20% chance to lower target's Special Defense [-1 stage]",
		shortDesc: "20% -1 Sp.DEF: Target",
		target: "normal",
	},
	shellsidearm: {
		num: 801,
		accuracy: 100,
		basePower: 110,
		type: "Poison",
		category: "Special",
		name: "Shell Side Arm",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { weapon: 1, protect: 1, mirror: 1, metronome: 1, nosketch: 1, },
		onPrepareHit(target, source, move) { if (!source.isAlly(target)) { this.attrLastMove('[anim] Shell Side Arm ' + move.category); } },
		onModifyMove(move, pokemon, target) {
			if (!target) return;
			const atk = pokemon.getStat('atk', false, true);
			const spa = pokemon.getStat('spa', false, true);
			const def = target.getStat('def', false, true);
			const spd = target.getStat('spd', false, true);
			const physical = Math.floor(Math.floor(Math.floor(Math.floor(2 * pokemon.level / 5 + 2) * 90 * atk) / def) / 50);
			const special = Math.floor(Math.floor(Math.floor(Math.floor(2 * pokemon.level / 5 + 2) * 90 * spa) / spd) / 50);
			if (physical > special || (physical === special && this.randomChance(1, 2))) {
				move.category = 'Physical';
				move.flags.contact = 1;
			}
		},
		onHit(target, source, move) { if (!source.isAlly(target)) this.hint(move.category + " Shell Side Arm"); },	// Shell Side Arm normally reveals its category via animation on cart, but doesn't play either custom animation against allies
		onAfterSubDamage(damage, target, source, move) { if (!source.isAlly(target)) this.hint(move.category + " Shell Side Arm"); },
		secondary: { chance: 20, status: 'psn',  },
		desc: "20% chance to Poison target. If user's Attack is greater than Special Attack, becomes a Physical move",
		shortDesc: "20% Poison. If user's ATK≥Sp.ATK, becomes a Physical move",
		target: "normal",
	},
	shockwave: {
		num: 351,
		accuracy: true,
		basePower: 60,
		type: "Electric",
		category: "Special",
		name: "Shock Wave",
		pp: 28,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onBasePower(basePower, pokemon) { if (pokemon.volatiles['charge']) { return this.chainModify(1.77); } },
		secondary: null,
		desc: "1.77x power while user is Charged",
		shortDesc: "1.77x power while user is Charged",
		target: "normal",
	},
	shortcircuit: {
		num: 12023,
		accuracy: 90,
		basePower: 120,
		type: "Electric",
		category: "Special",
		name: "Short Circuit",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		onTry(source, target, move) { if (!source.hasType('Electric')) { return false; } },
		onPrepareHit(target, source, move) { this.attrLastMove('[anim] Wild Charge'); },
		onEffectiveness(typeMod, target, type) { if (type === 'Electric') { return 1; } },
		onHit(target, source, move) {
			if (target.hasType('Electric') || target.hasType('Steel')) {
				if (target.hasType('Electric')) {
					target.setType(target.getTypes(true).filter(t => t !== 'Electric'));
					this.add('-message', `${target.name} short circuited, losing their Electric type!`);
				}
				if (source.hasType('Electric')) {
					source.setType(source.getTypes(true).filter(t => t !== 'Electric'));
					this.add('-message', `${source.name} short circuited, losing their Electric type!`);
				}
			}
		},
		secondary: null,
		desc: "Super Effective vs Electric. If target is Electric or Steel type, user and target lose their Electric type. Fails unless user is Electric type",
		shortDesc: "Super Effective vs Electric. If target is Electric or Steel, user and target lose their Electric type. Fails unless user is Electric type",
		target: "normal",
	},
	signalbeam: {
		num: 324,
		accuracy: 100,
		basePower: 82,
		type: "Bug",
		category: "Special",
		name: "Signal Beam",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { beam: 1, light: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 10, volatileStatus: 'confusion', },
		onHit(target, source, move) {
			if (target.status === 'aura' && target.statusState && target.statusState.time) {
				target.statusState.time = Math.ceil(target.statusState.time / 2);
				this.add('-message', `${target.name}'s aura was disrupted by Signal Beam!`);
			}
		},
		desc: "10% chance to Confuse target. Disrupt target's active Aura, cutting the duration in half",
		shortDesc: "10% Confuse. 1/2 duration of target's active Aura",
		target: "normal",
	},
	silverwind: {
		num: 318,
		accuracy: 100,
		basePower: 80,
		type: "Bug",
		category: "Special",
		name: "Silver Wind",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { powder: 1, wind: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 100, sideCondition: 'silverdust', },
		desc: "Applies Silver Powder to opposing side for 3 turns. Deals 1/8HP to Dragon/Fairy/Ghost types. Reduces Misty Terrain duration 2 turns. Clears and prevents Magic Dust. If hit by, or attempts to use a Fire type move, explodes, dealing 1/8HP",
		shortDesc: "Applies Silver Powder to opposing side for 3 turns",
		target: "allAdjacentFoes",
	},
	sludge: {
		num: 124,
		accuracy: 100,
		basePower: 65,
		type: "Poison",
		category: "Special",
		name: "Sludge",
		pp: 32,
		priority: 0,
		critRatio: 3,
		flags: { infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 30, status: 'psn', },
		desc: "30% chance to Poison target",
		shortDesc: "30% Poison",
		target: "normal",
	},
	sludgebomb: {
		num: 188,
		accuracy: 100,
		basePower: 90,
		type: "Poison",
		category: "Special",
		name: "Sludge Bomb",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { bomb: 1, infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 30, status: 'psn', },
		desc: "30% chance to Poison target",
		shortDesc: "30% Poison",
		target: "normal",
	},
	sludgewave: {
		num: 482,
		accuracy: 100,
		basePower: 95,
		type: "Poison",
		category: "Special",
		name: "Sludge Wave",
		pp: 12,
		priority: 0,
		critRatio: 3,
		flags: { pulse: 1, infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 10, status: 'psn', },
		desc: "10% chance to Poison target",
		shortDesc: "10% Poison",
		target: "allAdjacent",
	},
	smog: {
		num: 123,
		accuracy: 90,
		basePower: 40,
		type: "Poison",
		category: "Special",
		name: "Smog",
		pp: 32,
		priority: 0,
		critRatio: 3,
		flags: { infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 40, status: 'psn', },
		desc: "40% chance to Poison target",
		shortDesc: "40% Poison",
		target: "allAdjacentFoes",
	},
	snarl: {
		num: 555,
		accuracy: 95,
		basePower: 55,
		type: "Dark",
		category: "Special",
		name: "Snarl",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, sound: 1, bypasssub: 1 },
		secondary: { chance: 100, boosts: {spa: -1,}, },
		desc: "Lowers target's Special Attack [-1 stage]; SOUND: This move bypasses substitutes",
		shortDesc: "-1 Sp.ATK: Target; SOUND",
		target: "allAdjacentFoes",
	},
	snipeshot: {
		num: 745,
		accuracy: 100,
		basePower: 95,
		type: "Water",
		category: "Special",
		name: "Snipe Shot",
		pp: 16,
		priority: 0,
		critRatio: 9,
		flags: { pierce: 1, protect: 1, mirror: 1, metronome: 1 },
		pierce: [1, 4],
		tracksTarget: true,
		secondary: null,
		desc: "Immune to redirection; PIERCE: Breaks through protection effects, dealing 1/4 the usual damage",
		shortDesc: "Immune to redirection; PIERCE: Breaks through protection effects, dealing 1/4 the usual damage",
		target: "normal",
	},
	snore: {
		num: 173,
		accuracy: 100,
		basePower: 145,
		type: "Normal",
		category: "Special",
		name: "Snore",
		pp: 16,
		priority: 0,
		critRatio: 1,
		flags: { protect: 1, mirror: 1, sound: 1, bypasssub: 1 },
		sleepUsable: true,
		onTry(source) { return source.status === 'slp' || source.hasAbility('comatose') || source.hasAbility('dreamer'); },
		secondary: { chance: 30, volatileStatus: 'flinch', },
		desc: "Fails unless user is Asleep. 30% chance to Flinch target; SOUND: This move bypasses substitutes",
		shortDesc: "Fails unless user is Asleep. 30% Flinch; SOUND",
		target: "normal",
	},
	solarbeam: {
		num: 76,
		accuracy: 100,
		basePower: 120,
		type: "Grass",
		category: "Special",
		name: "Solar Beam",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { beam: 1, light: 1, solar: 1, charge: 1, protect: 1, mirror: 1, metronome: 1, nosleeptalk: 1, failinstruct: 1 },
		onTryMove(attacker, defender, move) {
			if (attacker.removeVolatile(move.id)) { return; }
			this.add('-prepare', attacker, move.name);
			if (['sunnyday', 'desolateland'].includes(attacker.effectiveWeather())) {
				this.attrLastMove('[still]');
				this.addMove('-anim', attacker, move.name, defender);
				return;
			}
			if (!this.runEvent('ChargeMove', attacker, defender, move)) { return; }
			attacker.addVolatile('twoturnmove', defender);
			return null;
		},
		onBasePower(basePower, pokemon, target) {
			const weakWeathers = ['raindance', 'primordialsea', 'sandstorm', 'hail', 'snowscape'];
			if (weakWeathers.includes(pokemon.effectiveWeather())) {
				this.debug('weakened by weather');
				return this.chainModify(0.5);
			}
		},
		secondary: null,
		desc: "Charges up on first turn, attacks on the second turn. Skips charge under Sun",
		shortDesc: "Charges up turn 1. Hits turn 2. Skips charge under Sun",
		target: "normal",
	},
	sourextract: {
		num: 12008,
		accuracy: 100,
		basePower: 85,
		type: "Grass",
		type2: "Dragon",
		category: "Special",
		name: "Sour Extract",
		pp: 10,
		priority: 0,
		critRatio: 6,
		flags: { infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		ignoreImmunity: { 'Grass': true },
		secondaries: [
			{ chance: 100, boosts: {spa: -1, spd: -1} },
			{ chance: 20, volatileStatus: 'flinch' },
		],
		desc: "Ignores immunities. 100% chance to lower target's Sp. Atk and Sp. Def by 1 stage. 20% chance to Flinch target",
		shortDesc: "Ignores immunities. 100% -1 SpA, -1 SpD. 20% Flinch",
		target: "normal",
	},
	spacialrend: {
		num: 460,
		accuracy: 65,
		basePower: 100,
		type: "Dragon",
		category: "Special",
		name: "Spacial Rend",
		pp: 6,
		priority: 0,
		critRatio: 11,
		flags: { protect: 1, mirror: 1, metronome: 1, nosketch: 1, },
		onAfterMove(source, target, move) {
			if (!move.hasSheerForce && source.side.foe) {
				const foeSide = source.side.foe;
				const foeActive = foeSide.active.filter(p => p && !p.fainted);
				if (foeActive.length === 2) {
					const [pokemon1, pokemon2] = foeActive;
					this.swapPosition(pokemon1, pokemon2.position, '[from] move: Spacial Rend');
				}
			}
		},
		secondary: null,
		desc: "Foes swap positions. [Reminder: you technically target posisitions on the field, not pokemon, in move selection]",
		shortDesc: "Foes swap positions",
		target: "normal",
	},
	sparklingaria: {
		num: 664,
		accuracy: 100,
		basePower: 85,
		type: "Water",
		type2: "Fairy",
		category: "Special",
		name: "Sparkling Aria",
		pp: 16,
		priority: 0,
		critRatio: 0,
		flags: { magic: 1, sound: 1, infusible: 1, protect: 1, mirror: 1, bypasssub: 1, metronome: 1 },
		secondary: { chance: 100, volatileStatus: 'sparklingaria', },
		onAfterMove(source, target, move) {
			if (source.fainted || !move.hitTargets || move.hasSheerForce) {
				// make sure the volatiles are cleared
				for (const pokemon of this.getAllActive()) delete pokemon.volatiles['sparklingaria'];
				return;
			}
			const numberTargets = move.hitTargets.length;
			for (const pokemon of move.hitTargets) { if (pokemon !== source && pokemon.isActive && (pokemon.removeVolatile('sparklingaria') || numberTargets > 1) && pokemon.status === 'brn') { pokemon.cureStatus(); } } // bypasses Shield Dust when hitting multiple targets
		},
		desc: "Cures target of Burn; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side); SOUND: This move bypasses substitutes",
		shortDesc: "Cures target of Burn; MAGIC, SOUND",
		target: "allAdjacent",
	},
	spicyextract: {
		num: 858,
		accuracy: 100,
		basePower: 85,
		type: "Grass",
		type2: "Fire",
		category: "Special",
		name: "Spicy Extract",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { infusible: 1, protect: 1, reflectable: 1, mirror: 1 },
		secondaries: [
        	{ chance: 20, status: 'brn', },
			{ chance: 100, boosts: { atk: 1, spd: -2 }, },
		],
		desc: "Boosts target's Attack [+1 stage], lowers target's Special Defense [-2 stages]. 20% chance to Burn",
		shortDesc: "+1 ATK: Target. -2 Sp.DEF: Target. 20% Burn",
		target: "normal",
	},
	spikecannon: {
		num: 131,
		accuracy: 100,
		basePower: 140,
		type: "Normal",
		category: "Special",
		name: "Spike Cannon",
		pp: 6,
		priority: 0,
		critRatio: 3,
		flags: { pierce: 1, cantusetwice: 1, failinstruct: 1, protect: 1, mirror: 1, metronome: 1 },
		pierce: [1, 4],
		onHit(target, source) {
			for (const side of source.side.foeSidesWithConditions()) { side.addSideCondition('spikes'); }
			source.side.addSideCondition('spikes');
		},
		secondary: null,
		desc: "Sets Spikes on both sides of the field on hit; PIERCE: Breaks through protection effects, dealing 1/4 the usual damage",
		shortDesc: "Sets Spikes on both sides; PIERCE: Breaks through protection effects, dealing 1/4 the usual damage",
		target: "normal",
	},
	spitup: {
		num: 255,
		accuracy: 100,
		basePower: 0,
		basePowerCallback(pokemon) {
			if (!pokemon.volatiles['stockpile']?.layers) return false;
			return pokemon.volatiles['stockpile'].layers * 60;
		},
		type: "Normal",
		category: "Special",
		name: "Spit Up",
		pp: 24,
		priority: 0,
		critRatio: -1,
		flags: { protect: 1, metronome: 1 },
		onTry(source) { return !!source.volatiles['stockpile']; },
		onAfterMove(pokemon) {
			if (pokemon.volatiles['stockpile']?.layers) {
				const oldLayers = pokemon.volatiles['stockpile'].layers;
				pokemon.volatiles['stockpile'].layers--;
				if (pokemon.volatiles['stockpile'].layers <= 0) {
					pokemon.removeVolatile('stockpile');
				} else {
					pokemon.m.stockpile = pokemon.volatiles['stockpile'].layers;
					this.add('-end', pokemon, 'stockpile' + oldLayers);
					this.add('-start', pokemon, 'stockpile' + pokemon.volatiles['stockpile'].layers);
					this.add('-stockpile', pokemon, `${pokemon.volatiles['stockpile'].layers}/6`);
				}
			}
		},
		secondary: null,
		desc: "Fails without Stockpile stocks. Damage is 60x the number of stocks. After use: lose 1 stock",
		shortDesc: "Fails without Stockpile stocks. Damage is 60x the number of stocks. After use: lose 1 stock",
		target: "normal",
	},
	springtidestorm: {
		num: 831,
		accuracy: 80,
		onTryHit(target, source, move) { if (this.field.isTerrain('mistyterrain') ||  this.field.pseudoWeather['turbulentwinds'] || this.field.pseudoWeather['deltastream'] || this.field.isWeather('eclipse')) { move.accuracy = true; } },
		basePower: 100,
		type: "Fairy",
		category: "Special",
		name: "Springtide Storm",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { magic: 1, wind: 1, protect: 1, mirror: 1, nosketch: 1, },
		secondary: { chance: 30, boosts: {atk: -1,}, },
		desc: "30% chance to lower target's Attack [-1 stage]. Bypasses accuracy checks under Turbulent Winds, or over Misty Terrain; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "30% -1 ATK: Target. Bypasses accuracy checks under Turbulent Winds, or over Misty Terrain; MAGIC",
		target: "allAdjacentFoes",
	},
	steameruption: {
		num: 592,
		accuracy: 95,
		basePower: 110,
		type: "Water",
		type2: "Fire",
		category: "Special",
		name: "Steam Eruption",
		pp: 6,
		priority: 0,
		critRatio: 3,
		flags: { beam: 1, protect: 1, mirror: 1, defrost: 1 },
		thawsTarget: true,
		secondary: { chance: 30, status: 'brn', },
		desc: "30% chance to Burn target",
		shortDesc: "30% Burn",
		target: "normal",
	},
	steelbeam: {
		num: 796,
		accuracy: 95,
		basePower: 140,
		type: "Steel",
		category: "Special",
		name: "Steel Beam",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { beam: 1, protect: 1, mirror: 1 },
		mindBlownRecoil: true,
		onAfterMove(pokemon, target, move) {
			if (move.mindBlownRecoil && !move.multihit) {
				const hpBeforeRecoil = pokemon.hp;
				this.damage(Math.round(pokemon.maxhp / 2), pokemon, pokemon, this.dex.conditions.get('Steel Beam'), true);
				if (pokemon.hp <= pokemon.maxhp / 2 && hpBeforeRecoil > pokemon.maxhp / 2) { this.runEvent('EmergencyExit', pokemon, pokemon); }
			}
		},
		secondary: null,
		desc: "User takes 1/2 their own MaxHP as recoil",
		shortDesc: "User takes 1/2 their own MaxHP as recoil",
		target: "normal",
	},
	storedpower: {
		num: 500,
		accuracy: 100,
		basePower: 20,
		basePowerCallback(pokemon, target, move) {
			const bp = move.basePower + 20 * pokemon.positiveBoosts();
			this.debug(`BP: ${bp}`);
			return bp;
		},
		type: "Psychic",
		category: "Special",
		name: "Stored Power",
		pp: 12,
		priority: 0,
		critRatio: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		target: "normal",
	},
	strangesteam: {
		num: 790,
		accuracy: 95,
		basePower: 90,
		type: "Fairy",
		category: "Special",
		name: "Strange Steam",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { breath: 1, magic: 1, protect: 1, mirror: 1 },
		secondaries: [
			{ chance: 20, volatileStatus: 'confusion', },
			{ chance: 100, sideCondition: 'magicdust', },
		],
		desc: "Applies Magic Dust to target, removing their type immunities for 3 turns. Also extends the duration of Misty Terrain by 2 turns, every turn Magic Dust is active. 20% chance to Confuse target; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "Applies Magic Dust. 20% chance to Confuse target; MAGIC",
		target: "normal",
	},
	strugglebug: {
		num: 522,
		accuracy: 100,
		basePower: 60,
		type: "Bug",
		category: "Special",
		name: "Struggle Bug",
		pp: 24,
		priority: 0,
		critRatio: 5,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 100, boosts: {spa: -1,}, },
		desc: "Lowers target's Special Attack [-1 stage]",
		shortDesc: "-1 Sp.ATK: Target",
		target: "allAdjacentFoes",
	},
	surf: {
		num: 57,
		accuracy: 100,
		basePower: 95,
		type: "Water",
		category: "Special",
		name: "Surf",
		pp: 16,
		priority: 0,
		critRatio: 2,
		flags: { sweep: 1, protect: 1, mirror: 1, nonsky: 1, metronome: 1 },
		secondary: null,
		onModifyMove(move, source, target) { if (this.field.isTerrain('toxicterrain')) { move.type2 = 'Poison'; } },
		onHit(target, source, move) {
			if ((target.hasAbility && target.hasAbility('bubblefoam')) || target.status === 'bubbleblight') {
				if (target.addVolatile('tripped')) { this.add('-start', target, 'tripped'); }
				return;
				}
			const battle = source.battle;
			const targetAction = battle.queue.willMove(target);
			let targetPriority = 0;
			if (targetAction && targetAction.move) { targetPriority = battle.dex.moves.get(targetAction.move.id).priority || 0; }
			const userMovePriority = move.priority || 0;
			if (targetPriority < userMovePriority) { if (target.addVolatile('tripped')) { this.add('-start', target, 'tripped'); } }
		},
		desc: "SWEEP: If target's selected move has lower priority than this move, Trip them",
		shortDesc: "SWEEP: If target's selected move has lower priority than this move, Trip them",
		target: "allAdjacent",
	},
	sweetextract: {
		num: 12009,
		accuracy: 100,
		basePower: 85,
		type: "Grass",
		type2: "Fairy",
		category: "Special",
		name: "Sweet Extract",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { infusible: 1, protect: 1, mirror: 1, allyanim: 1, metronome: 1 },
		onTryHit(target, source, move) {
			if (source.isAlly(target)) {
				move.basePower = 0;
				move.infiltrates = true;
			}
		},
		onTryMove(source, target, move) {
			if (source.isAlly(target) && source.volatiles['healblock']) {
				this.attrLastMove('[still]');
				this.add('cant', source, 'move: Heal Block', move);
				return false;
			}
		},
		onHit(target, source, move) {
			if (source.isAlly(target)) {
				if (!this.heal(Math.floor(target.baseMaxhp * 0.5), target, source, move)) {
					return this.NOT_FAIL;
				}
				return;
			}
			target.addVolatile('sweetextract', source);
		},
		secondaries: [
			{ chance: 100, boosts: {evasion: -1, atk: -1} },
			{ chance: 20, volatileStatus: 'attract' },
		],
		condition: {
			duration: 2,
			onStart(target, source) {
				this.effectState.source = source;
				this.add('-start', target, 'Sweet Extract', `[of] ${source}`);
			},
			onAnyRedirectTarget(originalTarget, attacker, sourceEffect, move) {
				const afflicted = this.effectState.target;
				const user = this.effectState.source;
				if (!move || move.category === 'Status') return;
				if (attacker !== afflicted) return;
				if (originalTarget !== user) return;
				let redirect = user.allies().find((pokemon: Pokemon) => pokemon.isActive && !pokemon.fainted);
				if (!redirect) { redirect = afflicted.allies().find((pokemon: Pokemon) => pokemon.isActive && !pokemon.fainted); }
				if (!redirect) return;
				this.add('-activate', afflicted, 'move: Sweet Extract');
				return redirect;
			},
			onEnd(target) { this.add('-end', target, 'Sweet Extract'); },
		},
		desc: "If used on an ally, heals 50% of its max HP. Otherwise inflicts Sweet Extract on target for 2 turns. 100% chance to lower target's Evasion and Attack by 1 stage. 20% chance to Charm target",
		shortDesc: "Ally: Heal 1/2 max HP. Foe: Sweet Extract. 100% -1 Eva, -1 Atk. 20% Charm",
		target: "normal",
	},
	swift: {
		num: 129,
		accuracy: true,
		basePower: 60,
		type: "Normal",
		category: "Special",
		name: "Swift",
		pp: 32,
		priority: 3,
		critRatio: 2,
		flags: { magic: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "+3 priority; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "+3 priority; MAGIC",
		target: "allAdjacentFoes",
	},
	synchronoise: {
		num: 485,
		accuracy: 100,
		basePower: 80,
		type: "Psychic",
		category: "Special",
		name: "Synchronoise",
		pp: 20,
		priority: 0,
		critRatio: 1,
		flags: { sound: 1, protect: 1, mirror: 1, metronome: 1, heal: 1 },
		// 2x damage if target shares a type with user
		onBasePower(basePower, source, target, move) { if (target.hasType(source.getTypes())) { return this.chainModify(2); } },
		onAfterMoveSecondarySelf(source, target, move) {
			if (!target || target.fainted) return;
			for (const ally of source.allies()) { // Heal 1/4HP if ally shares a type, otherwise 1/8HP
				const healAmount = ally.hasType(source.getTypes()) ? 4 : 8;
				this.heal(ally.maxhp / healAmount, ally, source);
			}
		},
		secondary: null,
		desc: "2x power if target shares a type with user. Heals ally 1/8HP [or 1/4HP if a type is shared]; SOUND: This move bypasses substitutes",
		shortDesc: "2x power if target shares a type. Heals ally 1/8-1/4HP; SOUND",
		target: "allAdjacentFoes",
	},
	syrupbomb: {
		num: 903,
		accuracy: 95,
		basePower: 85,
		type: "Grass",
		category: "Special",
		name: "Syrup Bomb",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { bomb: 1, infusible: 1, protect: 1, mirror: 1, metronome: 1 },
		condition: {
			noCopy: true,
			duration: 4,
			onStart(pokemon) { this.add('-start', pokemon, 'Syrup Bomb'); },
			onUpdate(pokemon) { if (this.effectState.source && !this.effectState.source.isActive) { pokemon.removeVolatile('syrupbomb'); } },
			onResidualOrder: 14,
			onResidualSubOrder: 4,
			onResidual(pokemon) { this.boost({ spe: -1 }, pokemon, this.effectState.source); },
			onEnd(pokemon) { this.add('-end', pokemon, 'Syrup Bomb', '[silent]'); },
		},
		secondary: { chance: 100, volatileStatus: 'syrupbomb', },
		desc: "For 3 turns, lower target's Speed 1 stage at end of turn",
		shortDesc: "For 3 turns, lower target's Speed 1 stage at end of turn",
		target: "normal",
	},
	tachyoncutter: {
		num: 911,
		accuracy: true,
		basePower: 50,
		type: "Steel",
		category: "Special",
		name: "Tachyon Cutter",
		pp: 12,
		priority: 0,
		critRatio: 5,
		flags: { protect: 1, mirror: 1, metronome: 1, slicing: 1 },
		multihit: 2,
		secondary: null,
		desc: "Hits 2 times",
		shortDesc: "Hits 2 times",
		target: "normal",
	},
	teatime: {
		num: 752,
		accuracy: 90,
		basePower: 80,
		type: "Ghost",
		category: "Special",
		name: "Teatime",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onHitField(target, source, move) {
			const targets: Pokemon[] = [];
			for (const pokemon of this.getAllActive()) {
				if (this.runEvent('Invulnerability', pokemon, source, move) === false) { this.add('-miss', source, pokemon); } 
				else if (this.runEvent('TryHit', pokemon, source, move) && pokemon.getItem().isBerry) { targets.push(pokemon); }
			}
			this.add('-fieldactivate', 'move: Teatime');
			if (!targets.length) {
				this.add('-fail', source, 'move: Teatime');
				this.attrLastMove('[still]');
				return this.NOT_FAIL;
			}
			for (const pokemon of targets) { pokemon.eatItem(true); }
		},
		secondary: { chance: 20, status: 'brn' },
		desc: "20% chance to Burn target. Forces all pokemon on the field to eat their held Berries",
		shortDesc: "20% Burn. Forces all pokemon on the field to eat their held Berries",
		target: "allAdjacentFoes",
	},
	technoblast: {
		num: 546,
		accuracy: 100,
		basePower: 120,
		type: "Normal",
		category: "Special",
		name: "Techno Blast",
		pp: 8,
		priority: 0,
		critRatio: 6,
		flags: { pulse: 1, protect: 1, mirror: 1, nosketch: 1, },
		onBasePower(basePower, pokemon) {
			if (pokemon.baseSpecies.baseSpecies === 'Genesect') {
				const item = pokemon.getItem();
				if (item.onDrive) {
					this.debug('Techno Blast Drive boost');
					return this.chainModify(1.5);
				}
			}
		},
		onModifyType(move, pokemon) {
			if (pokemon.ignoringItem()) return;
			move.type = this.runEvent('Drive', pokemon, null, move, 'Normal');
		},
		secondary: null,
		desc: "If user is holding a Drive, moves power is boosted 1.3x, and the type is changed.",
		shortDesc: "If user is holding a Drive, moves power is boosted 1.3x, and the type is changed.",
		target: "normal",
	},
	terablast: {
		num: 851,
		accuracy: 100,
		basePower: 60,
		basePowerCallback(pokemon, target, move) {
			const empowered = pokemon.volatiles['teraempowered'] !== undefined;
			if ((pokemon.terastallized || empowered) && pokemon.teraType === 'Stellar') { return 80; }
			return move.basePower;
		},
		type: "Banal",
		category: "Special",
		name: "Tera Blast",
		pp: 10,
		priority: 0,
		critRatio: 3,
		flags: { protect: 1, mirror: 1, metronome: 1, mustpressure: 1 },
		onPrepareHit(target, source, move) {
			const empowered = source.volatiles['teraempowered'] !== undefined;
			if (source.terastallized || empowered) { this.attrLastMove('[anim] Tera Blast ' + source.teraType); }
		},
		onModifyType(move, pokemon, target) {
			const empowered = pokemon.volatiles['teraempowered'] !== undefined;
			if (pokemon.terastallized || empowered) {
				const t = this.dex.types.get(pokemon.teraType);
				if (t.exists) move.type = t.name;
			}
		},
		onModifyMove(move, pokemon) {
			const empowered = pokemon.volatiles['teraempowered'] !== undefined;
			const teraLike = !!pokemon.terastallized || empowered;
			if (teraLike && pokemon.getStat('atk', false, true) > pokemon.getStat('spa', false, true)) { move.category = 'Physical'; }
			if (teraLike) {
				const typeFlags: {[key: string]: string[]} = {
					'Dark': ['aura'],
					'Dragon': ['breath'],
					'Fairy': ['explosive'],
					'Fighting': ['punch'],
					'Fire': ['breath'],
					'Flying': ['wind'],
					'Grass': ['beam', 'light'],
					'Ground': ['explosive'],
					'Normal': ['beam', 'light'],
				};
				const t = this.dex.types.get(pokemon.teraType);
				const flags = typeFlags[t.exists ? t.name : pokemon.teraType];
				if (flags) { for (const flag of flags) (move.flags as any)[flag] = 1; }
				}
				if (pokemon.hasType(['Bug', 'Dark', 'Dragon', 'Rock', 'Stellar'])) move.critRatio = 5;
				else if (pokemon.hasType(['Ground', 'Normal', 'Psychic', 'Water', 'banal'])) move.critRatio = 3;
			else move.critRatio = 4;
		},
		secondary: null,
		desc: "When Terastallized or after consuming 10 Tera charge to become Tera empowered for the turn: Type changes to match the user's Tera type. If user's Attack is higher, become Physical.",
		shortDesc: "When Terastallized or after consuming 10 Tera charge to become Tera empowered for the turn: Type changes to match the user's Tera type. If user's Attack is higher, become Physical.",
		target: "normal",
	},
	teracannon: {
		num: 12031,
		accuracy: 100,
		basePower: 130,
		type: "Stellar",
		type2: "Rock",
		category: "Special",
		name: "Tera Cannon",
		pp: 6,
		priority: 0,
		critRatio: 6,
		flags: { beam: 1, light: 1, protect: 1, mirror: 1, metronome: 1, noassist: 1, failcopycat: 1, failmimic: 1, nosketch: 1 },
		secondary: null,
		desc: "No additional effect.",
		shortDesc: "No additional effect.",
		target: "normal",
	},
	terasever: {
		num: 12030,
		accuracy: 100,
		basePower: 120,
		type: "Stellar",
		category: "Special",
		name: "Tera Sever",
		pp: 6,
		priority: 0,
		critRatio: 6,
		flags: { contact: 1, slicing: 1, protect: 1, mirror: 1, metronome: 1, noassist: 1, failcopycat: 1, failmimic: 1, nosketch: 1 },
		onModifyMove(move, pokemon) { if (pokemon.getStat('atk', false, true) > pokemon.getStat('spa', false, true)) { move.category = 'Physical'; } },
		secondary: null,
		desc: "If user's Attack is higher, become Physical.",
		shortDesc: "If user's Attack is higher, become Physical.",
		target: "normal",
	},
	terastarstorm: {
		num: 906,
		accuracy: 100,
		basePower: 130,
		type: "Stellar",
		category: "Special",
		name: "Tera Starstorm",
		pp: 12,
		priority: 0,
		critRatio: 5,
		flags: { protect: 1, mirror: 1, noassist: 1, failcopycat: 1, failmimic: 1, nosketch: 1 },
		// Empowered/terastallized: becomes user's tera type; also category swap logic should apply
		onModifyType(move, pokemon) {
			if (pokemon.species.name !== 'Terapagos-Stellar') return;
			const empowered = pokemon.volatiles['teraempowered'] !== undefined;
			const teraLike = !!pokemon.terastallized || empowered;
			if (teraLike) {
				// empowered behavior: take user's tera type (only if valid)
				const t = this.dex.types.get(pokemon.teraType);
				if (t.exists) move.type = t.name;

				// also keep your physical/special swap behavior
				if (pokemon.getStat('atk', false, true) > pokemon.getStat('spa', false, true)) {
					move.category = 'Physical';
				}
			}
		},
		// Spread ONLY when terastallized OR empowered (matches your description)
		onModifyMove(move, pokemon) {
			if (pokemon.species.name !== 'Terapagos-Stellar') return;
			const empowered = pokemon.volatiles['teraempowered'] !== undefined;
			if (pokemon.terastallized || empowered) { move.target = 'allAdjacentFoes'; } 
			else { move.target = 'normal'; }
		},
		secondary: null,
		desc: "When Terastallyzed: Hits all adjacent foes.",
		shortDesc: "When Terastallyzed: Spread.",
		target: "normal",
	},
	terrainpulse: {
		num: 805,
		accuracy: 100,
		basePower: 50,
		type: "Banal",
		category: "Special",
		name: "Terrain Pulse",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { beam: 1, pulse: 1, protect: 1, mirror: 1, metronome: 1 },
		onModifyType(move, pokemon) {
			if (!pokemon.isGroundedForTerrain()) return;
			switch (this.field.terrain) {
			case 'electricterrain':
				move.type = 'Electric';
				break;
			case 'grassyterrain':
				move.type = 'Grass';
				break;
			case 'mistyterrain':
				move.type = 'Fairy';
				break;
			case 'psychicterrain':
				move.type = 'Psychic';
				break;
			case 'toxicterrain':
				move.type = 'Poison';
				break;
			}
		},
		onModifyMove(move, pokemon) {
			if (this.field.terrain && pokemon.isGroundedForTerrain()) {
				move.basePower *= 2;
				this.debug('BP doubled in Terrain');
			}
		},
		secondary: null,
		desc: "2x power over terrain. Type changes based on the terrain.",
		shortDesc: "2x power over terrain. Type changes based on the terrain.",
		target: "normal",
	},
	thunder: {
		num: 87,
		accuracy: 70,
		basePower: 110,
		type: "Electric",
		category: "Special",
		name: "Thunder",
		pp: 16,
		priority: 0,
		critRatio: 5,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onModifyMove(move, pokemon, target) {
			switch (target?.effectiveWeather()) {
			case 'raindance':
			case 'primordialsea':
			case 'hail':
				move.accuracy = true;
				break;
			case 'eclipse':
			case 'sandstorm':
			case 'sunnyday':
			case 'desolateland':
				move.accuracy = 50;
				break;
			}
		},
		secondary: { chance: 30, status: 'par', },
		desc: "30% chance to Paralyze target. Bypasses accuracy checks under Hail/Rain. 50% accuracy under Sun/Sandstorm",
		shortDesc: "30% Paralyze. Bypasses accuracy under Hail/Rain. 50% accuracy under Sun/Sandstorm",
		target: "normal",
	},
	thunderbolt: {
		num: 85,
		accuracy: 100,
		basePower: 90,
		type: "Electric",
		category: "Special",
		name: "Thunderbolt",
		pp: 16,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 10, status: 'par', },
		desc: "10% chance to Paralyze target",
		shortDesc: "10% Paralyze",
		target: "normal",
	},
	thundercage: {
		num: 819,
		accuracy: 95,
		basePower: 85,
		type: "Electric",
		category: "Special",
		name: "Thunder Cage",
		pp: 24,
		priority: 0,
		critRatio: 4,
		flags: { binding: 1, protect: 1, mirror: 1 },
		volatileStatus: 'partiallytrapped',
		secondary: { chance: 100, boosts: {spe: -1,}, },
		desc: "Lowers target's Speed [-1 stage]; BINDING: For 5 turns, traps target, grounds fliers, and deals 1/8HP [1/6HP with Grip Claw, 1/5HP with Binding Band] at the end of each turn",
		shortDesc: "100% -1 SPE: Target. Inflicts Bind",
		target: "normal",
	},
	thunderclap: {
		num: 909,
		accuracy: 100,
		basePower: 70,
		type: "Electric",
		category: "Special",
		name: "Thunderclap",
		pp: 6,
		priority: 2,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onTry(source, target) {
			const action = this.queue.willMove(target);
			const move = action?.choice === 'move' ? action.move : null;
			if (!move || (move.category === 'Status' && move.id !== 'mefirst') || target.volatiles['mustrecharge']) { return false; }
		},
		secondary: null,
		desc: "+2 priority. Fails unless target selected a damaging move",
		shortDesc: "+2 priority. Fails unless target selected a damaging move",
		target: "normal",
	},
	thundershock: {
		num: 84,
		accuracy: 100,
		basePower: 40,
		type: "Electric",
		category: "Special",
		name: "Thunder Shock",
		pp: 48,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 10, status: 'par', },
		desc: "10% chance to Paralyze target",
		shortDesc: "10% Paralyze",
		target: "normal",
	},
	torchsong: {
		num: 871,
		accuracy: 100,
		basePower: 80,
		type: "Fire",
		category: "Special",
		name: "Torch Song",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { aura: 1, sound: 1, protect: 1, mirror: 1, bypasssub: 1, metronome: 1 },
		secondary: { chance: 100, self: {boosts: {spa: 1,},}, },
		desc: "Boosts user's Special Attack [+1 stage]; SOUND: This move bypasses substitutes",
		shortDesc: "+1 Sp.ATK: User; SOUND",
		target: "normal",
	},
	triattack: {
		num: 161,
		accuracy: 100,
		basePower: 33,
		type: "Normal",
		category: "Special",
		name: "Tri Attack",
		pp: 12,
		priority: 0,
		critRatio: 4,
		flags: { magic: 1, protect: 1, mirror: 1, metronome: 1 },
		multihit: 3,
		onModifyType(move, pokemon) {
			if (move.hit === 1) { move.type = 'Ice'; } 
			else if (move.hit === 2) { move.type = 'Fire'; } 
			else if (move.hit === 3) { move.type = 'Electric'; }
		},
		secondary: {
			chance: 10,
			onHit(target, source, move) {
				if (move.hit === 1) { target.trySetStatus('frostbite', source); } 
				else if (move.hit === 2) { target.trySetStatus('brn', source); } 
				else if (move.hit === 3) { target.trySetStatus('par', source); }
			},
		},
		desc: "Hits 3 times. 10% chance to Frostbite, Burn, Paralyze in THAT ORDER; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "Hits 3 times. 10% chance to Frostbite, Burn, Paralyze in THAT ORDER; MAGIC",
		target: "normal",
	},
	twinbeam: {
		num: 888,
		accuracy: 100,
		basePower: 52,
		type: "Psychic",
		category: "Special",
		name: "Twin Beam",
		pp: 22,
		priority: 0,
		critRatio: 2,
		flags: { beam: 1, light: 1, protect: 1, mirror: 1 },
		multihit: 2,
		secondary: null,
		desc: "Hits 2 times",
		shortDesc: "Hits 2 times",
		target: "normal",
	},
	twister: {
		num: 239,
		accuracy: 75,
		basePower: 90,
		type: "Dragon",
		category: "Special",
		name: "Twister",
		pp: 20,
		priority: 0,
		critRatio: 5,
		flags: { protect: 1, mirror: 1, metronome: 1, wind: 1 },
		onModifyMove(move, pokemon, target) {
			switch (target?.effectiveWeather()) {
			case 'raindance':
			case 'primordialsea':
			case 'turbulentwinds':
			case 'deltastream':
			case 'mistyterrain':
				move.accuracy = true;
				break;
			case 'hail':
			case 'eclipse':
			case 'sunnyday':
			case 'desolateland':
				move.accuracy = 50;
				break;
			}
		},
		secondary: { chance: 20, volatileStatus: 'flinch', },
		desc: "20% chance to Flinch target. 2x power if target in the sky from Fly/Bounce. Bypasses accuracy under Rain/Turbulent Winds, or over Misty Terrain. 50% accuracy under Eclipse/Hail/Sun",
		shortDesc: "20% Flinch. 2x power if target in the sky from Fly/Bounce. Bypasses accuracy under Rain/Turbulent Winds, or over Misty Terrain. 50% accuracy under Eclipse/Hail/Sun",
		target: "allAdjacentFoes",
	},
	umamiextract: {
		num: 12010,
		accuracy: 100,
		basePower: 85,
		type: "Grass",
		type2: "Ground",
		category: "Special",
		name: "Umami Extract",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { infusible: 1, protect: 1, mirror: 1, allyanim: 1, metronome: 1 },
		onTryHit(target, source, move) {
			if (source.isAlly(target)) {
				move.basePower = 0;
				move.infiltrates = true;
				move.secondaries = null;
			}
		},
		onTryMove(source, target, move) {
			if (source.isAlly(target) && target.volatiles['healblock']) {
				this.attrLastMove('[still]');
				this.add('cant', source, 'move: Heal Block', move);
				return false;
			}
		},
		onHit(target, source, move) {
			if (source.isAlly(target)) {
				if (!this.heal(Math.floor(target.baseMaxhp * 0.5), target, source, move)) { return this.NOT_FAIL; }
				return;
			}
		},
		secondaries: [
			{ chance: 100, boosts: {spe: -1, spd: -1} },
			{ chance: 20, status: 'drowsy' },
			{ chance: 100, volatileStatus: 'spent' }
		],
		desc: "If used on an ally, heals 50% of its max HP. Otherwise inflicts Spent on target. 100% chance to lower target's Speed and Sp. Def by 1 stage. 20% chance to make target Drowsy",
		shortDesc: "Ally: Heal 1/2 max HP. Foe: Spent. 100% -1 Spe, -1 SpD. 20% Drowsy",
		target: "normal",
	},
	uproar: {
		num: 253,
		accuracy: 100,
		basePower: 75,
		type: "Normal",
		category: "Special",
		name: "Uproar",
		pp: 32,
		priority: 0,
		critRatio: 3,
		flags: { protect: 1, mirror: 1, sound: 1, bypasssub: 1, metronome: 1, nosleeptalk: 1, },
		self: {volatileStatus: 'uproar',},
		onBasePower(basePower, pokemon) {
			const uproar = pokemon.volatiles['uproar'];
			// duration only ever reads 2 (2nd hit) or 1 (3rd hit) here - it isn't set yet during the 1st hit
			if (uproar?.duration === 2) { return this.chainModify(1.5); }
			if (uproar?.duration === 1) { return this.chainModify(2); }
		},
		onTryHit(target) {
			const activeTeam = target.side.activeTeam();
			const foeActiveTeam = target.side.foe.activeTeam();
			for (const [i, allyActive] of activeTeam.entries()) {
				if (allyActive && ['slp', 'drowsy'].includes(allyActive.status)) allyActive.cureStatus();
				const foeActive = foeActiveTeam[i];
				if (foeActive && ['slp', 'drowsy'].includes(foeActive.status)) foeActive.cureStatus();
			}
		},
		condition: {
			duration: 3,
			onStart(target) { this.add('-start', target, 'Uproar'); },
			onResidual(target) {
				if (target.volatiles['throatchop']) {
					target.removeVolatile('uproar');
					return;
				}
				if (target.lastMove && target.lastMove.id === 'struggle') { delete target.volatiles['uproar']; }
				this.add('-start', target, 'Uproar', '[upkeep]');
			},
			onResidualOrder: 28,
			onResidualSubOrder: 25,
			onEnd(target) { this.add('-end', target, 'Uproar'); },
			onLockMove: 'uproar',
			onAnySetStatus(status, pokemon) {
				if (status.id === 'slp' || status.id === 'drowsy') {
					if (pokemon === this.effectState.target) { this.add('-fail', pokemon, status.id, '[from] Uproar', '[msg]'); }
					else { this.add('-fail', pokemon, status.id, '[from] Uproar'); }
					return null;
				}
			},
		},
		secondary: null,
		desc: "Locks user into Uproar for 3 turns. 1.5xBP on hit 2, 2xBP on hit 3. Wakes up and cures Drowsy from any Pokemon it hits. Prevents all Pokemon on the field from falling Asleep or becoming Drowsy; SOUND: This move bypasses substitutes",
		shortDesc: "Locks user into Uproar for 3 turns. 1.5xBP on hit 2, 2xBP on hit 3. Cures Sleep/Drowsy on hit, prevents Sleep/Drowsy on the field; SOUND",
		target: "allAdjacentFoes",
	},
	vacuumwave: {
		num: 410,
		accuracy: 100,
		basePower: 40,
		type: "Fighting",
		category: "Special",
		name: "Vacuum Wave",
		pp: 24,
		priority: 1,
		critRatio: 4,
		flags: { pulse: 1, wind: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: {
			chance: 100,
			onHit(target, source, move) { if (target.hasType('Flying')) { target.addVolatile('smackdown'); } },
		},
		desc: "+1 priority. Grounds fliers",
		shortDesc: "+1 priority. Grounds fliers",
		target: "normal",
	},
	venoshock: {
		num: 474,
		accuracy: 100,
		basePower: 65,
		type: "Poison",
		category: "Special",
		name: "Venoshock",
		pp: 20,
		priority: 0,
		critRatio: 5,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onBasePower(basePower, pokemon, target) { if (target.status === 'psn' || target.status === 'tox') { return this.chainModify(2); } },
		secondary: null,
		desc: "2x power if target is Poisoned or Toxic Poisoned",
		shortDesc: "2x power if target is Poisoned or Toxic Poisoned",
		target: "normal",
	},
	voltswitch: {
		num: 521,
		accuracy: 100,
		basePower: 70,
		type: "Electric",
		category: "Special",
		name: "Volt Switch",
		pp: 12,
		priority: 0,
		critRatio: 3,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		selfSwitch: true,
		secondary: null,
		desc: "Switches user out on-hit",
		shortDesc: "Switches user out on-hit",
		target: "normal",
	},
	watergun: {
		num: 55,
		accuracy: 100,
		basePower: 40,
		type: "Water",
		category: "Special",
		name: "Water Gun",
		pp: 32,
		priority: 0,
		critRatio: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		desc: "",
		shortDesc: "",
		target: "normal",
	},
	waterpledge: {
		num: 518,
		accuracy: 100,
		basePower: 80,
		basePowerCallback(target, source, move) {
			if (['firepledge', 'grasspledge'].includes(move.sourceEffect)) {
				this.add('-combine');
				return 150;
			}
			return move.basePower;
		},
		category: "Special",
		name: "Water Pledge",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { infusible: 1, protect: 1, mirror: 1, nonsky: 1, metronome: 1, pledgecombo: 1 },
		onPrepareHit(target, source, move) {
			for (const action of this.queue) {
				if (action.choice !== 'move') continue;
				const otherMove = action.move;
				const otherMoveUser = action.pokemon;
				if (!otherMove || !action.pokemon || !otherMoveUser.isActive || otherMoveUser.fainted) { continue; }
				if (otherMoveUser.isAlly(source) && ['firepledge', 'grasspledge'].includes(otherMove.id)) {
					this.queue.prioritizeAction(action, move);
					this.add('-waiting', source, otherMoveUser);
					return null;
				}
			}
		},
		onModifyMove(move) {
			if (move.sourceEffect === 'grasspledge') {
				move.type = 'Grass';
				move.forceSTAB = true;
				move.pseudoWeather = 'swamp';
			}
			if (move.sourceEffect === 'firepledge') {
				move.type = 'Water';
				move.forceSTAB = true;
				move.self = { pseudoWeather: 'rainbow' };
			}
		},
		target: "normal",
		type: "Water",
	},
	waterpulse: {
		num: 352,
		accuracy: 100,
		basePower: 60,
		type: "Water",
		category: "Special",
		name: "Water Pulse",
		pp: 28,
		priority: 0,
		critRatio: 1,
		flags: { pulse: 1, protect: 1, mirror: 1, distance: 1, metronome: 1},
		secondary: { chance: 20, volatileStatus: 'confusion', },
		desc: "20% chance to Confuse target",
		shortDesc: "20% Confuse",
		target: "normal",
	},
	watershuriken: {
		num: 594,
		accuracy: 100,
		basePower: 20,
		basePowerCallback(pokemon, target, move) {
			if (pokemon.transformed) return move.basePower;
			if (pokemon.species.name === 'Greninja-Mega') { return move.basePower + 55; }
			if (pokemon.species.name === 'Greninja-Ash') { return move.basePower + 5; }
			return move.basePower;
		},
		onModifyMove(move, pokemon) {
			if (pokemon.transformed) return;
			if (pokemon.species.name === 'Greninja-Mega') { delete move.multihit; }
			else if (pokemon.species.name === 'Greninja-Ash') { move.multihit = 3; }
		},
		type: "Water",
		category: "Special",
		name: "Water Shuriken",
		pp: 24,
		priority: 1,
		critRatio: 7,
		flags: { throw: 1, weapon: 1, protect: 1, mirror: 1, metronome: 1 },
		multihit: [3, 4],
		secondary: null,
		desc: "+1 priority. Hits 3-4 times; Ash-Greninja: 25 BP, hits exactly 3 times; Mega Greninja: single 75 BP hit.",
		shortDesc: "+1 priority. Hits 3-4 times; Ash-Greninja: 25BP, hits 3x; Mega Greninja: single 75BP hit.",
		target: "normal",
	},
	waterspout: {
		num: 323,
		accuracy: 100,
		basePower: 150,
		basePowerCallback(pokemon, target, move) {
			const bp = move.basePower * pokemon.hp / pokemon.maxhp;
			this.debug(`BP: ${bp}`);
			return bp;
		},
		type: "Water",
		category: "Special",
		name: "Water Spout",
		pp: 8,
		priority: 0,
		critRatio: 1,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		target: "allAdjacentFoes",
	},
	weatherball: {
		num: 311,
		accuracy: 100,
		basePower: 50,
		type: "Banal",
		category: "Special",
		name: "Weather Ball",
		pp: 16,
		priority: 0,
		critRatio: 3,
		flags: { protect: 1, mirror: 1, metronome: 1, bullet: 1 },
		onModifyType(move, pokemon) {
			switch (pokemon.effectiveWeather()) {
			case 'sunnyday':
			case 'desolateland':
				move.type = 'Fire';
				break;
			case 'raindance':
			case 'primordialsea':
				move.type = 'Water';
				break;
			case 'sandstorm':
				move.type = 'Rock';
				break;
			case 'hail':
			case 'snowscape':
				move.type = 'Ice';
				break;
			case 'turbulentwinds':
			case 'deltastream':
				move.type = 'Flying';
				break;
			case 'eclipse':
				move.type = 'Dark';
				break;
			}
		},
		onModifyMove(move, pokemon) {
			switch (pokemon.effectiveWeather()) {
			case 'sunnyday':
			case 'desolateland':
				move.basePower *= 2;
				break;
			case 'raindance':
			case 'primordialsea':
				move.basePower *= 2;
				break;
			case 'sandstorm':
				move.basePower *= 2;
				break;
			case 'hail':
			case 'snowscape':
				move.basePower *= 2;
				break;
			}
			this.debug(`BP: ${move.basePower}`);
		},
		secondary: null,
		desc: "2x power under weather. Type changes based on the weather.",
		shortDesc: "2x power under weather. Type changes based on the weather.",
		target: "normal",
	},
	whirlpool: {
		num: 250,
		accuracy: 90,
		basePower: 35,
		type: "Water",
		category: "Special",
		name: "Whirlpool",
		pp: 20,
		priority: 0,
		critRatio: 2,
		flags: { binding: 1, sweep: 1, protect: 1, mirror: 1, metronome: 1 },
		volatileStatus: 'partiallytrapped',
		secondary: null,
		onHit(target, source, move) {
		    if ((target.hasAbility && target.hasAbility('bubblefoam')) || target.status === 'bubbleblight') {
				if (target.addVolatile('tripped')) { this.add('-start', target, 'tripped'); }
				return;
			}
		    const battle = source.battle;
		    const targetAction = battle.queue.willMove(target);
			let targetPriority = 0;
			if (targetAction && targetAction.move) { targetPriority = battle.dex.moves.get(targetAction.move.id).priority || 0; }
			const userMovePriority = move.priority || 0;
			if (targetPriority < userMovePriority) { if (target.addVolatile('tripped')) { this.add('-start', target, 'tripped'); } }
			// Sucked into the whirlpool - unable to act (Water types and Swift Swim users are immune)
			if (!target.hasType('Water') && !target.hasAbility('swiftswim')) {
				target.addVolatile('whirlpoolsuction');
				this.add('-message', `${target.name} was swept into the vortex!`);
			}
		},
		condition: {
			name: 'whirlpoolsuction',
			duration: 1,
			onBeforeMovePriority: 8,
			onBeforeMove(this: Battle, pokemon: Pokemon) {
				if (pokemon.volatiles['partiallytrapped']) {
					this.add('-message', `${pokemon.name} is swirling around the vortex.`);
					this.add('cant', pokemon, 'whirlpoolsuction');
					return false;
				} else { pokemon.removeVolatile('whirlpoolsuction'); }
			},
		},
		desc: "Binds both foes. When this move trips a target, they are swept up, and unable to move until bind ends [Water types, Swift Swim users are immune]; BINDING: For 5 turns, traps target, grounds fliers, and deals 1/8HP [1/6HP with Grip Claw, 1/5HP with Binding Band] at the end of each turn; SWEEP: If target's selected move has lower priority than this move, Trip them",
		shortDesc: "Binds both foes. When this move trips a target, they are swept up, and unable to move until bind ends [Water types, Swift Swim users are immune]",
		target: "allAdjacentFoes",
	},
	wildboltstorm: {
		num: 847,
		accuracy: 80,
		basePower: 100,
		type: "Electric",
		category: "Special",
		name: "Wildbolt Storm",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { magic: 1, protect: 1, mirror: 1, metronome: 1, wind: 1, nosketch: 1, },
		onModifyMove(move, pokemon, target) {
			if (target && ['raindance', 'primordialsea'].includes(target.effectiveWeather())) { move.accuracy = true; }
			if (this.field.isTerrain('electricterrain')) { move.accuracy = true; }
		},
		secondary: { chance: 20, status: 'par', },
		desc: "20% chance to Paralyze target. Bypasses accuracy checks under Rain, or over Electric Terrain. MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "20% Paralyze. Bypasses accuracy under Rain, or over Electric Terrain; MAGIC",
		target: "allAdjacentFoes",
	},
	zapcannon: {
		num: 192,
		accuracy: 70,
		basePower: 120,
		type: "Electric",
		category: "Special",
		name: "Zap Cannon",
		pp: 8,
		priority: 0,
		critRatio: 4,
		flags: { bomb: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 50, status: 'par', },
		desc: "50% chance to Paralyze target",
		shortDesc: "50% Paralyze",
		target: "normal",
	},
	//#region STATUS MOVES
	acidarmor: {
		num: 151,
		accuracy: true,
		basePower: 0,
		type: "Poison",
		category: "Status",
		name: "Acid Armor",
		pp: 16,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		boosts: {def: 2},
		secondary: null,
		ignoreImmunity: true,
		desc: "Boosts user's Defense [+2 stages]",
		shortDesc: "+2 DEF: User",
		target: "self",
	},
	acupressure: {
		num: 367,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Acupressure",
		pp: 30,
		priority: 0,
		flags: { metronome: 1 },
		onHit(target) {
			const stats: BoostID[] = [];
			for (const stat in target.boosts) { if (target.boosts[stat as BoostID] < 6) { stats.push(stat as BoostID); } }
			if (stats.length) {
				const randomStat = this.sample(stats);
				const boost: SparseBoostsTable = {};
				boost[randomStat] = 2;
				this.boost(boost);
			} else { return false; }
		},
		secondary: null,
		desc: "Boosts a random stat of the user or ally [+2 stages]",
		shortDesc: "+2 Random Stat: User or ally",
		target: "adjacentAllyOrSelf",
	},
	afteryou: {
		num: 495,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "After You",
		pp: 24,
		priority: 0,
		flags: { bypasssub: 1, allyanim: 1 },
		onHit(target) {
			if (this.activePerHalf === 1) return false; // fails in singles
			const action = this.queue.willMove(target);
			if (action) {
				this.queue.prioritizeAction(action);
				this.add('-activate', target, 'move: After You');
			} else { return false; }
		},
		secondary: null,
		target: "normal",
	},
	agility: {
		num: 97,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Agility",
		pp: 24,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		boosts: {spe: 2,},
		secondary: null,
		ignoreImmunity: true,
		desc: "Boosts user's Speed [+2 stages]",
		shortDesc: "+2 SPE: User",
		target: "self",
	},
	allyswitch: {
		num: 502,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Ally Switch",
		pp: 16,
		priority: 2,
		flags: { metronome: 1 },
		onPrepareHit(pokemon) { return pokemon.addVolatile('allyswitch'); },
		onHit(pokemon) {
			let success = true;
			// Fail in formats where you don't control allies
			if (this.format.gameType !== 'doubles') success = false;
			const newPosition = (pokemon.position === 0 ? pokemon.side.active.length - 1 : 0);
			if (!pokemon.side.active[newPosition]) success = false;
			if (pokemon.side.active[newPosition].fainted) success = false;
			if (!success) {
				this.add('-fail', pokemon, 'move: Ally Switch');
				this.attrLastMove('[still]');
				return this.NOT_FAIL;
			}
			this.swapPosition(pokemon, newPosition, '[from] move: Ally Switch');
		},
		condition: {
			duration: 2,
			counterMax: 729,
			onStart() { this.effectState.counter = 3; },
			onRestart(pokemon) {
				// this.effectState.counter should never be undefined here. However, just in case, use 1 if it is undefined.
				const counter = this.effectState.counter || 1;
				this.debug(`Ally Switch success chance: ${Math.round(100 / counter)}%`);
				const success = this.randomChance(1, counter);
				if (!success) {
					delete pokemon.volatiles['allyswitch'];
					return false;
				}
				if (this.effectState.counter < (this.effect as Condition).counterMax!) { this.effectState.counter *= 3; }
				this.effectState.duration = 2;
			},
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "+2 priority. User and Ally swap positions. [Reminder: you technically target positions on the field, not pokemon, in move selection]",
		shortDesc: "+2 priority. User and Ally swap positions",
		target: "self",
	},
	amnesia: {
		num: 133,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Amnesia",
		pp: 16,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		boosts: {spd: 2,},
		secondary: null,
		ignoreImmunity: true,
		desc: "Boosts user's Special Defense [+2 stages]",
		shortDesc: "+2 Sp.DEF: User",
		target: "self",
	},
	aquaring: {
        num: 392,
        accuracy: true,
        basePower: 0,
        type: "Water",
        category: "Status",
        name: "Aqua Ring",
        pp: 32,
        priority: 0,
        flags: { snatch: 1, metronome: 1 },
        onHit(target, source, move) {
            let success = false;
            for (const ally of source.side.active) {
                if (!ally || ally.fainted) continue;
                if (ally.addVolatile('aquaring', source, move)) { success = true; }
            }
            return success;
        },
        condition: {
            onStart(pokemon) { this.add('-start', pokemon, 'Aqua Ring'); },
            onResidualOrder: 5,
            onResidualSubOrder: 3,
            onResidual(pokemon) {
                this.healOrDefer(pokemon.baseMaxhp / (pokemon.hasAbility(['hydration']) ? 8 : 16));
                if (pokemon.maxWeaponDurability > 0) {
                    const restore = Math.ceil(pokemon.maxWeaponDurability * 0.1);
                    if (restore > 0 && pokemon.weaponDurability < pokemon.maxWeaponDurability) { pokemon.weaponDurability = Math.min(pokemon.maxWeaponDurability, pokemon.weaponDurability + restore); }
                }
            },
            onSetStatus(status, target, source, effect) {
                if (status.id === 'brn' || status.id === 'bubbleblight') {
                    this.add('-immune', target, '[from] Aqua Ring');
                    return false;
                }
            },
            onModifySecondaries(secondaries) {
                return secondaries.map(secondary => {
                    if (secondary.chance) { return { ...secondary, chance: secondary.chance * 0.5, }; }
                    return secondary;
                });
            },
        },
        secondary: null,
        desc: "User and allies gain Aqua Ring. Heal 1/16HP per turn. Restores 10% of max weapon durability per turn. Immune to Bubbleblight and Burn. 1/2 chance of secondary effects that target the user",
        shortDesc: "User and allies gain Aqua Ring. Heal 1/16HP/turn and restore 10% max weapon durability. Immune to Bubbleblight and Burn. 1/2 chance of secondary effects",
        target: "allyTeam",
    },
	aromatherapy: {
		num: 312,
		accuracy: true,
		basePower: 0,
		type: "Grass",
		category: "Status",
		name: "Aromatherapy",
		pp: 6,
		priority: 0,
		guardActionCD: 2,
		flags: { infusible: 1, snatch: 1, distance: 1, metronome: 1 },
		onHit(target, source, move) {
			this.add('-activate', source, 'move: Aromatherapy');
			let success = false;
			const allies = [...target.side.pokemon, ...target.side.allySide?.pokemon || []];
			for (const ally of allies) {
				if (ally !== source && !this.suppressingAbility(ally)) {
					if (ally.hasAbility('sapsipper')) {
						this.add('-immune', ally, '[from] ability: Sap Sipper');
						continue;
					}
					if (ally.hasAbility('goodasgold')) {
						this.add('-immune', ally, '[from] ability: Good as Gold');
						continue;
					}
					if (ally.volatiles['substitute'] && !move.infiltrates) continue;
				}
				if (ally.cureStatus()) success = true;
			}
			return success;
		},
		target: "allyTeam",
	},
	aromaticmist: {
		num: 597,
		accuracy: true,
		basePower: 0,
		type: "Fairy",
		category: "Status",
		name: "Aromatic Mist",
		pp: 16,
		priority: 0,
		guardActionCD: 1,
		flags: { infusible: 1, bypasssub: 1, metronome: 1 },
		onHitSide(side, source, move) {
			const targets = side.active.filter(ally => ally && !ally.fainted);
			let success = false;
			for (const target of targets) { success = this.boost({ def: 1 }, target, source, move) || success; }
			if (this.field.terrain === 'mistyterrain') {
				this.field.terrainState.duration = (this.field.terrainState.duration || 0) + 2;
				this.add('-message', "Aromatic Mist replenished some of the mist!");
				this.add('-terrain', 'Misty Terrain', '[upkeep]', '[duration] ' + this.field.terrainState.duration);
			}
			return success;
		},
		secondary: null,
		desc: "Boosts user and ally's Special Defense [+1 stage]. Extends duration of Misty Terrain 2 turns",
		shortDesc: "+1 Sp.DEF: User and ally. +2 turns of Misty Terrain if active",
		target: "allySide",
	},
	attract: {
		num: 213,
		accuracy: 100,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Attract",
		pp: 24,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, bypasssub: 1, metronome: 1 },
		volatileStatus: 'attract',
		condition: {
			noCopy: true, // doesn't get copied by Baton Pass
			onStart(pokemon, source, effect) {
				if (!(pokemon.gender === 'M' && source.gender === 'F') && !(pokemon.gender === 'F' && source.gender === 'M')) { 
					this.debug('incompatible gender');
					return false;
				}
				if (!this.runEvent('Attract', pokemon, source)) { 
					this.debug('Attract event failed');
					return false;
				}
				if (effect.name === 'Cute Charm') { this.add('-start', pokemon, 'Attract', '[from] ability: Cute Charm', `[of] ${source}`); } 
				else if (effect.name === 'Destiny Knot') { this.add('-start', pokemon, 'Attract', '[from] item: Destiny Knot', `[of] ${source}`); } 
				else { this.add('-start', pokemon, 'Attract'); }
			},
			onUpdate(pokemon) {
				if (this.effectState.source && !this.effectState.source.isActive && pokemon.volatiles['attract']) { 
					this.debug(`Removing Attract volatile on ${pokemon}`);
					pokemon.removeVolatile('attract');
				}
			},
			onBeforeMovePriority: 2,
			onBeforeMove(pokemon, target, move) {
				this.add('-activate', pokemon, 'move: Attract', '[of] ' + this.effectState.source);
				if (this.randomChance(1, 2)) { this.add('cant', pokemon, 'Attract');
					return false;
				}
			},
			onEnd(pokemon) { this.add('-end', pokemon, 'Attract', '[silent]'); },
		},
		onTryImmunity(target, source) { return (target.gender === 'M' && source.gender === 'F') || (target.gender === 'F' && source.gender === 'M'); },
		secondary: null,
		target: "normal",
	},
	auroraveil: {
		num: 694,
		accuracy: true,
		basePower: 0,
		type: "Ice",
		category: "Status",
		name: "Aurora Veil",
		pp: 6,
		priority: 0,
		flags: { light: 1, snatch: 1, metronome: 1 },
		sideCondition: 'auroraveil',
		onTry() { return this.field.isWeather(['hail', 'snowscape']); },
		condition: {
			duration: 5,
			durationCallback(target, source, effect) { if (source?.hasItem('lightclay')) { return 8; }
				return 5;
			},
			onAnyModifyDamage(damage, source, target, move) {
				if (target !== source && this.effectState.target.hasAlly(target)) {
					if ((target.side.getSideCondition('reflect') && this.getCategory(move) === 'Physical') ||
						(target.side.getSideCondition('lightscreen') && this.getCategory(move) === 'Special')) {
						return;
					}
					if (!target.getMoveHitData(move).crit && !move.infiltrates) {
						this.debug('Aurora Veil weaken');
						if (this.activePerHalf > 1) return this.chainModify([2732, 4096]);
						return this.chainModify(0.5);
					}
				}
			},
			onSideStart(side) { this.add('-sidestart', side, 'move: Aurora Veil'); },
			onSideResidualOrder: 26,
			onSideResidualSubOrder: 10,
			onSideEnd(side) { this.add('-sideend', side, 'move: Aurora Veil'); },
		},
		desc: "For 5 turns, halved damage taken by user's side of the field. Fails unless under Hail/Snow",
		shortDesc: "For 5 turns, halved damage taken by user's side of the field. Fails unless under Hail/Snow",
		secondary: null,
		ignoreImmunity: true,
		target: "allySide",
	},
	autotomize: {
		num: 475,
		accuracy: true,
		basePower: 0,
		type: "Steel",
		category: "Status",
		name: "Autotomize",
		pp: 24,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		onTryHit(pokemon) {
			const hasContrary = pokemon.hasAbility('contrary');
			if ((!hasContrary && pokemon.boosts.spe === 6) || (hasContrary && pokemon.boosts.spe === -6)) { return false; }
		},
		boosts: {spe: 2,},
		onHit(pokemon) {
			if (pokemon.weighthg > 1) {
				pokemon.weighthg = Math.max(1, pokemon.weighthg - 1000);
				this.add('-start', pokemon, 'Autotomize');
				pokemon.announceSize();
			}
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "Boosts user's Speed [+2 stages]",
		shortDesc: "+2 SPE: User. 1/2 weight",
		target: "self",
	},
	babydolleyes: {
		num: 608,
		accuracy: 100,
		basePower: 0,
		type: "Fairy",
		category: "Status",
		name: "Baby-Doll Eyes",
		pp: 30,
		priority: 1,
		flags: { protect: 1, reflectable: 1, mirror: 1, allyanim: 1, metronome: 1 },
		boosts: {atk: -1,},
		secondary: null,
		desc: "+1 priority. Lowers target's Attack [-1 stage]",
		shortDesc: "+1 priority. -1 ATK: Target",
		target: "normal",
	},
	banefulbunker: {
		num: 661,
		accuracy: true,
		basePower: 0,
		type: "Poison",
		category: "Status",
		name: "Baneful Bunker",
		pp: 6,
		priority: 4,
		guardActionCD: 1,
		flags: { noassist: 1, failcopycat: 1 },
		stallingMove: true,
		volatileStatus: 'banefulbunker',
		onPrepareHit(pokemon) { return !!this.queue.willAct() && this.runEvent('StallMove', pokemon); },
		onHit(pokemon) { pokemon.addVolatile('stall'); },
		condition: {
			duration: 1,
			onStart(target) { this.add('-singleturn', target, 'move: Protect'); },
			onTryHitPriority: 3,
			onTryHit(target, source, move) {
				if (!move.flags['protect']) { return; }
				if (move.smartTarget) { move.smartTarget = false; } 
				else { this.add('-activate', target, 'move: Protect'); }
				const lockedmove = source.getVolatile('lockedmove');
				if (lockedmove) { if (source.volatiles['lockedmove'].duration === 2) { delete source.volatiles['lockedmove']; } }
				if (this.checkMoveMakesContact(move, source, target)) { source.trySetStatus('psn', target); }
				if (move.pierce) {
					target.getMoveHitData(move).pierced = move.pierce;
					return;
				}
				return this.NOT_FAIL;
			},
			onHit(target, source, move) { if (this.checkMoveMakesContact(move, source, target)) { source.trySetStatus('psn', target); } },
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "+4 priority. Protects user. If hit by a contact move: Poison the attacker",
		shortDesc: "+4 priority. Protects user. If hit by a contact move: Poison the attacker",
		target: "self",
	},
	batonpass: {
		num: 226,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Baton Pass",
		pp: 32,
		priority: 0,
		flags: { metronome: 1 },
		onHit(target) {
			if (!this.canSwitch(target.side) || target.volatiles['commanded']) {
				this.attrLastMove('[still]');
				this.add('-fail', target);
				return this.NOT_FAIL;
			}
		},
		self: {
			onHit(source) {
				source.skipBeforeSwitchOutEventFlag = true;
				// Clear boosts before the copyvolatile switch happens
				source.clearBoosts();
			},
		},
		selfSwitch: 'copyvolatile',
		secondary: null,
		ignoreImmunity: true,
		desc: "User switches out, the ally that is brought in keeps substitutes and volatile Status Conditions",
		shortDesc: "User switches out, the ally that is brought in keeps substitutes and volatile Status Conditions",
		target: "self",
	},
	bellydrum: {
		num: 187,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Belly Drum",
		pp: 6,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		onHit(target) {
			if (target.hp <= target.maxhp / 2 || target.boosts.atk >= 6 || target.maxhp === 1) { // Shedinja clause
				return false;
			}
			this.directDamage(target.maxhp / 2);
			this.boost({ atk: 12 }, target);
		},
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	block: {
		num: 335,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Block",
		pp: 10,
		priority: 0,
		flags: { reflectable: 1, mirror: 1, metronome: 1 },
		onHit(target, source, move) { return target.addVolatile('trapped', source, move, 'trapper'); },
		secondary: null,
		target: "normal",
	},
	bubbletrap: {
		num: 12032,
		accuracy: 90,
		basePower: 0,
		type: "Water",
		category: "Status",
		name: "Bubble Trap",
		pp: 10,
		priority: -1,
		flags: { infusible: 1, snatch: 1, metronome: 1, },
		onTryImmunity(target) {if (target.hasType('Water') || target.hasAbility('swiftswim')) {return false;}},
		onHit(target) {target.addVolatile('bubbletrap');},
		condition: {
			duration: 3,
			onStart(pokemon) {
				this.add('-start', pokemon, 'move: Bubble Trap');
				this.add('-message', `${pokemon.name} was encased in a bubble!`);
			},
			onTrapPokemon(pokemon) {
				if (pokemon.hasType('Ghost')) return;
				pokemon.tryTrap();
			},
			onResidualOrder: 13,
			onResidualSubOrder: 2,
			onResidual(pokemon) { this.damage(pokemon.baseMaxhp / 16); },
			onEnd(target) { this.add('-end', target, 'Bubble Trap'); },
			onAccuracy(accuracy, target, source, move) {
				if (typeof accuracy !== 'number') return;
				return true;
			},
			onBeforeMovePriority: 10,
			onBeforeMove(pokemon, target, move) {
				if (move.type === 'Ground') {
					this.add('cant', pokemon, 'Bubble Trap', move);
					this.add('-message', `${pokemon.name} can't use Ground type moves while trapped!`);
					return false;
				}
			},
		},
		status: 'bubbleblight',
		secondary: null,
		desc: "-1 priority. Bubbleblights, then traps target, forces them airborne, and prevents them using Ground type moves. Target cannot dodge, and is dealt 1/16HP at end of each turn. Water types and Swift Swim users are immune to the trapping effect only",
		shortDesc: "-1 priority. Bubbleblights, then traps target, forces them airborne, and prevents them using Ground type moves. Target cannot dodge, and is dealt 1/16HP at end of each turn",
		target: "normal",
	},
	bulkup: {
		num: 339,
		accuracy: true,
		basePower: 0,
		type: "Fighting",
		category: "Status",
		name: "Bulk Up",
		pp: 16,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		boosts: {atk: 1, def: 1,},
		secondary: null,
		onHit(pokemon) {
			pokemon.heightcm = Math.max(1, Math.round(pokemon.heightcm * 1.1));
			pokemon.weighthg = Math.max(1, Math.round(pokemon.weighthg * 1.1));
			pokemon.announceSize();
		},
		ignoreImmunity: true,
		desc: "Boosts user's Attack and Defense [+1 stage] and increases height and weight by 10%.",
		shortDesc: "+1 ATK & DEF: User. 1.1x Height/Weight.",
		target: "self",
	},
	burningbulwark: {
		num: 908,
		accuracy: true,
		basePower: 0,
		type: "Fire",
		category: "Status",
		name: "Burning Bulwark",
		pp: 6,
		priority: 4,
		guardActionCD: 2,
		flags: { metronome: 1, noassist: 1, failcopycat: 1 },
		stallingMove: true,
		volatileStatus: 'Burningbulwark',
		onPrepareHit(pokemon) { return !!this.queue.willAct() && this.runEvent('StallMove', pokemon); },
		onHit(pokemon) { pokemon.addVolatile('stall'); },
		condition: {
			duration: 1,
			onStart(target) { this.add('-singleturn', target, 'move: Protect'); },
			onTryHitPriority: 3,
			onTryHit(target, source, move) {
				if (!move.flags['protect'] || move.category === 'Status') { return; }
				if (move.smartTarget) { move.smartTarget = false; } 
				else { this.add('-activate', target, 'move: Protect'); }
				const lockedmove = source.getVolatile('lockedmove');
				if (lockedmove) { if (source.volatiles['lockedmove'].duration === 2) { delete source.volatiles['lockedmove']; } }
				if (this.checkMoveMakesContact(move, source, target)) { source.trySetStatus('brn', target); }
				if (move.pierce) {
					target.getMoveHitData(move).pierced = move.pierce;
					return;
				}
				return this.NOT_FAIL;
			},
			onHit(target, source, move) { if (this.checkMoveMakesContact(move, source, target)) { source.trySetStatus('brn', target); } },
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "+4 priority. Protects user. If hit by a contact move: Burn the attacker",
		shortDesc: "+4 priority. Protects user. If hit by a contact move: Burn the attacker",
		target: "self",
	},
	burrow: {
		num: 13101,
		accuracy: true,
		basePower: 0,
		type: "Ground",
		category: "Status",
		name: "Burrow",
		pp: 8,
		priority: 3,
		guardActionCD: 2,
		flags: { burrow: 1, metronome: 1, noassist: 1, failinstruct: 1, },
		stallingMove: true,
		onTryMove(attacker, defender, move) {
			this.add('-singleturn', attacker, 'move: Burrow');
			this.add('-prepare', attacker, move.name);
			this.attrLastMove('[still]');
			attacker.addVolatile('burrow');
			return null;
		},
		condition: {
			duration: 1,
			onImmunity(type, pokemon) { if (type === 'sandstorm' || type === 'hail') return false; },
			onInvulnerability(target, source, move) {
				if (['earthquake', 'surf', 'mudslide', 'whirlpool', 'avalanche'].includes(move.id)) { return; }
				return false;
			},
			onSourceModifyDamage(damage, source, target, move) { if (move.id === 'earthquake' || move.id === 'surf' || move.id === 'mudslide' || move.id === 'whirlpool' || move.id === 'avalanche') { return this.chainModify(2); } },
			onEnd(target) { this.add('-end', target, 'Burrow', '[silent]'); },
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "User burrows underground, dodging most incoming moves [but instead takes 2x damage from Avalanche, Earthquake, Mudslide, Surf, Whirlpool]",
		shortDesc: "User burrows underground, dodging most incoming moves [but instead takes 2x damage from Avalanche, Earthquake, Mudslide, Surf, Whirlpool]",
		target: "self",
	},
	calmmind: {
		num: 347,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Calm Mind",
		pp: 16,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		boosts: {spa: 1, spd: 1,},
		secondary: null,
		ignoreImmunity: true,
		desc: "Boosts user's Special Attack and Special Defense [+1 stage]",
		shortDesc: "+1 Sp.ATK & Sp.DEF: User",
		target: "self",
	},
	caltrops: {
		num: 4000,
		accuracy: true,
		basePower: 0,
		type: "Steel",
		category: "Status",
		name: "Caltrops",
		pp: 28,
		priority: 0,
		flags: { reflectable: 1, metronome: 1, mustpressure: 1 },
		sideCondition: 'caltrops',
		condition: {
			onSideStart(side) { this.add('-sidestart', side, 'move: Caltrops'); },
			onSideEnd(side) { this.add('-sideend', side, 'move: Caltrops'); },
			onSwitchIn(pokemon) {
				if (!pokemon.isGrounded() || pokemon.hasItem('heavydutyboots') || pokemon.hasType('Bug')) return;
				const typeMod = this.clampIntRange(pokemon.runEffectiveness(this.dex.getActiveMove('caltrops')), -6, 6);
				this.damage(pokemon.maxhp * (2 ** typeMod) / 8);
			},
		},
		secondary: null,
		desc: "Sets Caltrops: Grounded entry hazard that deals damage based on Steel weakness",
		shortDesc: "Sets Caltrops: Grounded entry hazard that deals damage based on Steel weakness",
		target: "foeSide",
	},
	celebrate: {
		num: 606,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Celebrate",
		pp: 40,
		priority: 0,
		flags: { nosleeptalk: 1, noassist: 1, failcopycat: 1, failmimic: 1, failinstruct: 1 },
		onTryHit(target, source) { this.add('-activate', target, 'move: Celebrate'); },
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	charge: {
		num: 268,
		accuracy: true,
		basePower: 0,
		type: "Electric",
		category: "Status",
		name: "Charge",
		pp: 32,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		volatileStatus: 'charge',
		boosts: {spd: 1,},
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	charm: {
		num: 204,
		accuracy: 100,
		basePower: 0,
		type: "Fairy",
		category: "Status",
		name: "Charm",
		pp: 20,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, allyanim: 1, metronome: 1 },
		boosts: {atk: -2,},
		secondary: null,
		desc: "Lowers target's Attack [+2 stages]",
		shortDesc: "-2 ATK: Target",
		target: "normal",
	},
	chillyreception: {
		num: 881,
		accuracy: true,
		basePower: 0,
		type: "Ice",
		category: "Status",
		name: "Chilly Reception",
		pp: 10,
		priority: 0,
		flags: {},
		priorityChargeCallback(source) { source.addVolatile('chillyreception'); },
		selfSwitch: true,
		onHitField(target, source, move) {
			this.field.setWeather('snowscape', source, move);
		},
		secondary: null,
		condition: {
			duration: 1,
			onBeforeMovePriority: 100,
			onBeforeMove(source, target, move) {
				if (move.id !== 'chillyreception') return;
				this.add('-prepare', source, 'Chilly Reception', '[premajor]');
			},
		},
		desc: "Sets Snowscape for 5 turns, or 9 turns if the user holds an Icy Rock, then switches the user out.",
		shortDesc: "Sets Snowscape for 5 turns (9 with Icy Rock), then switches out.",
		target: "all",
	},
	clangoroussoul: {
		num: 775,
		accuracy: 100,
		basePower: 0,
		type: "Dragon",
		category: "Status",
		name: "Clangorous Soul",
		pp: 6,
		priority: 0,
		flags: { snatch: 1, dance: 1, sound: 1 },
		onTry(source) { if (source.hp <= (source.maxhp * 33 / 100) || source.maxhp === 1) return false; },
		onTryHit(pokemon, target, move) {
			if (!this.boost(move.boosts!)) return null;
			delete move.boosts;
		},
		onHit(pokemon) { this.directDamage(pokemon.maxhp * 33 / 100); },
		boosts: {atk: 1, def: 1, spa: 1, spd: 1, spe: 1,},
		secondary: null,
		ignoreImmunity: true,
		desc: "Raises the user's stats by 1 stage each, but the user loses 33% of its max HP. Fails if the user's HP is 33% or less. SOUND: This move bypasses substitutes",
		shortDesc: "+1 all stats. User loses 33% max HP. SOUND: bypasses substitutes.",
		target: "self",
	},
	coaching: {
		num: 811,
		accuracy: true,
		basePower: 0,
		type: "Fighting",
		category: "Status",
		name: "Coaching",
		pp: 16,
		priority: 0,
		flags: { bypasssub: 1, allyanim: 1, metronome: 1 },
		secondary: null,
		boosts: {atk: 1, def: 1,},
		desc: "Boosts ally's Attack and Defense [+1 stage]",
		shortDesc: "+1 ATK & DEF: Ally",
		target: "adjacentAlly",
	},
	coil: {
		num: 489,
		accuracy: true,
		basePower: 0,
		type: "Poison",
		category: "Status",
		name: "Coil",
		pp: 20,
		priority: 0,
		guardActionCD: 0,
		flags: { snatch: 1, metronome: 1 },
		boosts: {atk: 1, def: 1, accuracy: 1,},
		self: {volatileStatus: 'coil',},
		condition: {
			noCopy: true,
			onStart(pokemon) {
                this.add('-singlemove', pokemon, 'Coil', '[silent]');
                this.add('-message', `${pokemon.name} took a defensive stance!`);
            },
			onAccuracy() { return true; },
			onSourceModifyDamage() { return this.chainModify(0.75); },
			onBeforeMovePriority: 100,
			onBeforeMove(pokemon) {
				this.debug('removing Coil buff before attack');
				pokemon.removeVolatile('coil');
		   },
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "Boosts user's Attack, Defense, and Accuracy [+1 stage]. Until user's next action, reduces damage taken by 25%",
		shortDesc: "+1 ATK & DEF & ACC: Ally. Until user's next action, reduces damage taken by 25%",
		target: "self",
	},
	confide: {
		num: 590,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Confide",
		pp: 12,
		priority: 0,
		flags: { sound: 1, infusible: 1, reflectable: 1, mirror: 1, bypasssub: 1, metronome: 1 },
		boosts: {spa: -1, spd: -1,},
		secondary: null,
		desc: "Lowers target's Special Attack and Special Defense [-1 stage]; SOUND: This move bypasses substitutes",
		shortDesc: "-1 Sp.ATK & Sp.DEF: Target; SOUND",
		target: "normal",
	},
	confuseray: {
		num: 109,
		accuracy: 100,
		basePower: 0,
		type: "Ghost",
		category: "Status",
		name: "Confuse Ray",
		pp: 6,
		priority: 0,
		flags: { light: 1, protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		volatileStatus: 'confusion',
		secondary: null,
		target: "normal",
	},
	copycat: {
		num: 383,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Copycat",
		pp: 20,
		priority: 0,
		flags: { failencore: 1, nosleeptalk: 1, noassist: 1, failcopycat: 1, failmimic: 1, failinstruct: 1 },
		onHit(pokemon) {
			let move: Move | ActiveMove | null = this.lastMove;
			if (!move) return;
			if (move.flags['failcopycat']) { return false; }
			this.actions.useMove(move.id, pokemon);
		},
		callsMove: true,
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	cosmicpower: {
		num: 322,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Cosmic Power",
		pp: 20,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		boosts: {def: 1, spd: 1,},
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	cottonguard: {
		num: 538,
		accuracy: true,
		basePower: 0,
		type: "Grass",
		category: "Status",
		name: "Cotton Guard",
		pp: 16,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		boosts: {def: 3,},
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	cottonspore: {
		num: 178,
		accuracy: 100,
		basePower: 0,
		type: "Grass",
		category: "Status",
		name: "Cotton Spore",
		pp: 40,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, metronome: 1, powder: 1 },
		boosts: {spe: -2,},
		secondary: null,
		target: "allAdjacentFoes",
	},
	courtchange: {
		num: 756,
		accuracy: 100,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Court Change",
		pp: 16,
		priority: 0,
		flags: { mirror: 1, metronome: 1 },
		onHitField(target, source) { const sideConditions = [ 'mist', 'lightscreen', 'reflect', 'spikes', 'safeguard', 'tailwind', 'toxicspikes', 'stealthrock', 'stickyweb', 'toxicthread', 'auroraveil', 'luckychant', 'caltrops', ];
			let success = false;
			if (this.gameType === "freeforall") {
				// the list of all sides in clockwise order
				const sides = [this.sides[0], this.sides[3]!, this.sides[1], this.sides[2]!];
				const temp: { [k: number]: typeof source.side.sideConditions } = { 0: {}, 1: {}, 2: {}, 3: {} };
				for (const side of sides) {
					for (const id in side.sideConditions) {
						if (!sideConditions.includes(id)) continue;
						temp[side.n][id] = side.sideConditions[id];
						delete side.sideConditions[id];
						success = true;
					}
				}
				for (let i = 0; i < 4; i++) {
					const sourceSideConditions = temp[sides[i].n];
					const targetSide = sides[(i + 1) % 4]; // the next side in rotation
					for (const id in sourceSideConditions) {
						targetSide.sideConditions[id] = sourceSideConditions[id];
						targetSide.sideConditions[id].target = targetSide;
					}
				}
			} else {
				const sourceSideConditions = source.side.sideConditions;
				const targetSideConditions = source.side.foe.sideConditions;
				const sourceTemp: typeof sourceSideConditions = {};
				const targetTemp: typeof targetSideConditions = {};
				for (const id in sourceSideConditions) {
					if (!sideConditions.includes(id)) continue;
					sourceTemp[id] = sourceSideConditions[id];
					delete sourceSideConditions[id];
					success = true;
				}
				for (const id in targetSideConditions) {
					if (!sideConditions.includes(id)) continue;
					targetTemp[id] = targetSideConditions[id];
					delete targetSideConditions[id];
					success = true;
				}
				for (const id in sourceTemp) {
					targetSideConditions[id] = sourceTemp[id];
					targetSideConditions[id].target = source.side.foe;
				}
				for (const id in targetTemp) {
					sourceSideConditions[id] = targetTemp[id];
					sourceSideConditions[id].target = source.side;
				}
			}
			if (!success) return false;
			this.add('-swapsideconditions');
			this.add('-activate', source, 'move: Court Change');
		},
		secondary: null,
		target: "all",

	},
	curse: {
		num: 174,
		accuracy: true,
		basePower: 0,
		type: "Ghost",
		category: "Status",
		name: "Curse",
		pp: 20,
		priority: 0,
		flags: { magic: 1, bypasssub: 1, metronome: 1 },
		volatileStatus: 'curse',
		onModifyMove(move, source, target) {
			if (!source.hasType('Ghost')) { move.target = move.nonGhostTarget!; } 
			else if (source.isAlly(target)) { move.target = 'randomNormal'; }
		},
		onTryHit(target, source, move) {
			if (!source.hasType('Ghost')) {
				delete move.volatileStatus;
				delete move.onHit;
				move.self = { boosts: { spe: -1, atk: 1, def: 1 } };
			} 
			else if (target.volatiles['curse']) { return false; }
		},
		onHit(target, source) { this.directDamage(source.maxhp / 4, source, source); },
		secondary: null,
		desc: "If the user is not Ghost-type, lowers its Speed by 1 stage and raises its Attack and Defense by 1 stage each. If the user is Ghost-type, the user loses 1/4 of its max HP and curses the target, causing it to lose 1/4 of its max HP at the end of each turn. MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "Non-Ghost: -1 Spe, +1 Atk/Def. Ghost: curses target, user loses 1/4 HP; MAGIC",
		target: "normal",
		nonGhostTarget: "self",
	},
	darkvoid: {
		num: 464,
		accuracy: 85,
		basePower: 0,
		type: "Dark",
		category: "Status",
		name: "Dark Void",
		pp: 8,
		priority: 0,
		flags: { shadow: 1, protect: 1, reflectable: 1, mirror: 1, metronome: 1, nosketch: 1 },
		status: 'drowsy',
		onHit(target, source, move) {
			if (target.status !== 'drowsy' || !target.statusState.time) return;
			const drowsyTime = target.statusState.time;
			target.statusState.time--;
			if (target.statusState.time <= 0) {
				this.add('-message', `${target.name} cannot keep their eyes open!`, '[explain] Dark Void immediately increments the Drowsy timer by 1. You happened to have a Drowsy timer of 1');
				target.cureStatus();
				target.setStatus('slp');
				return;
			}
			this.add('-message', `${target.name}'s drowsiness is intense!`, '[explain] Dark Void immediately increments the Drowsy timer by 1');
		},
		secondary: null,
		desc: "Makes targets Drowsy, immediately increments the timer by 1",
		shortDesc: "100% Drowsy, immediately increments the timer by 1",
		target: "allAdjacentFoes",
	},
	decorate: {
		num: 777,
		accuracy: true,
		basePower: 0,
		type: "Fairy",
		category: "Status",
		name: "Decorate",
		pp: 24,
		priority: 0,
		flags: { allyanim: 1 },
		secondary: null,
		boosts: {atk: 2, spa: 2,},
		target: "normal",

	},
	defendorder: {
		num: 455,
		accuracy: true,
		basePower: 0,
		type: "Bug",
		category: "Status",
		name: "Defend Order",
		pp: 10,
		priority: 0,
		flags: { snatch: 1, metronome: 1, nosketch: 1, },
		stallingMove: true,
		volatileStatus: 'protect',
		onModifyPriority(priority, source, target, move) { return priority + 0.1; },
		onPrepareHit(pokemon) { return !!this.queue.willAct() && this.runEvent('StallMove', pokemon); },
		onHit(pokemon) { pokemon.addVolatile('stall'); },
		boosts: {def: 1, spd: 1,},
		condition: {
			duration: 1,
			onStart(target) { this.add('-singleturn', target, 'Protect'); },
			onTryHitPriority: 3,
			onTryHit(target, source, move) {
				if (move.smartTarget) { move.smartTarget = false;} 
				else { this.add('-activate', target, 'move: Protect');}
				const lockedmove = source.getVolatile('lockedmove');
				if (lockedmove) { if (source.volatiles['lockedmove'].duration === 2) { delete source.volatiles['lockedmove']; } }
				if (move.pierce) {
					target.getMoveHitData(move).pierced = move.pierce;
					return;
				}
				return this.NOT_FAIL;
			},
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "Protects user. Boosts user's Defense and Special Defense [+1 stage]. Moves first in its priority bracket",
		shortDesc: "Protects user. +1 DEF & SP.DEF. Moves first in its priority bracket",
		target: "self",
	},
	defensecurl: {
		num: 111,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Defense Curl",
		pp: 24,
		priority: 2,
		guardActionCD: 1,
		flags: { snatch: 1, metronome: 1 },
		volatileStatus: 'defensecurl',
		condition: {
			noCopy: true,
			onStart(pokemon) {
				this.add('-start', pokemon, 'Defense Curl');
				this.add('-message', `${pokemon.name} took a defensive stance!`);
				this.effectState.guardActive = true;
			},
			onRestart(pokemon) {
				this.add('-start', pokemon, 'Defense Curl');
				this.effectState.guardActive = true;
			},
			onSourceModifyDamage(damage, source, target, move) { if (this.effectState.guardActive) { return this.chainModify([1024, 4096]); } },
			onModifyDamage(damage, source, target, move) { if (move && move.flags && move.flags.spin) { return this.chainModify(1.5); } },
			onResidualOrder: 14,
			onResidualSubOrder: 1,
			onResidual(pokemon) {
				if (this.effectState.guardActive) {
					this.boost({ def: 1 }, pokemon);
					this.effectState.guardActive = false;
					this.add('-message', `${pokemon.name} stood up, but is ready to roll!`);
				}
			},
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "Reduces damage the user takes to 1/4 for the rest of the turn. At the end of the turn, boosts the user's Defense [+1 stage]. If the user uses Rollout or Ice Ball, their power is doubled.",
		shortDesc: "1/4 dmg taken this turn, then +1 Def at end of turn",
		target: "self",
	},
	defog: {
		num: 432,
		accuracy: true,
		basePower: 0,
		type: "Flying",
		category: "Status",
		name: "Defog",
		pp: 16,
		priority: 0,
		guardActionCD: 2,
		flags: { wind: 1, protect: 1, reflectable: 1, mirror: 1, bypasssub: 1, metronome: 1 },
		onHitField(target, source, move) {
			let success = false;
			for (const active of this.getAllActive()) {
				if (!active.volatiles['substitute'] || move.infiltrates) { if (this.boost({ evasion: -1 }, active, source, move)) success = true; }
			}
			const removeAll = ['spikes', 'toxicspikes', 'stealthrock', 'stickyweb', 'caltrops', 'toxicthread'];
			const removeTarget = ['reflect', 'lightscreen', 'auroraveil', 'safeguard', 'mist', ...removeAll];
			for (const targetCondition of removeTarget) {
				if (source.side.foe.removeSideCondition(targetCondition)) {
					if (!removeAll.includes(targetCondition)) continue;
					this.add('-sideend', source.side.foe, this.dex.conditions.get(targetCondition).name, '[from] move: Defog', `[of] ${source}`);
					success = true;
				}
			}
			for (const sideCondition of removeAll) {
				if (source.side.removeSideCondition(sideCondition)) {
					this.add('-sideend', source.side, this.dex.conditions.get(sideCondition).name, '[from] move: Defog', `[of] ${source}`);
					success = true;
				}
			}
			if (this.field.weather === 'turbulentwinds') {
				this.field.weatherState.duration = (this.field.weatherState.duration || 0) + 2;
				this.add('-weather', 'Turbulent Winds', '[upkeep]', '[duration] ' + this.field.weatherState.duration);
				success = true;
			}
			if (this.field.weather === 'sandstorm' || this.field.weather === 'snowscape') { this.field.clearWeather(); success = true; }
			if (this.field.terrain === 'mistyterrain' || this.field.terrain === 'psychicterrain') { this.field.clearTerrain(); success = true; }
			return success;
		},
		secondary: null,
		target: "all",
	},
	destinybond: {
		num: 194,
		accuracy: true,
		basePower: 0,
		type: "Ghost",
		category: "Status",
		name: "Destiny Bond",
		pp: 6,
		priority: 0,
		flags: { bypasssub: 1, noassist: 1, failcopycat: 1 },
		volatileStatus: 'destinybond',
		onPrepareHit(pokemon) { return !pokemon.removeVolatile('destinybond'); },
		condition: {
			noCopy: true, // doesn't get copied by Baton Pass
			onStart(pokemon) { this.add('-singlemove', pokemon, 'Destiny Bond'); },
			onFaint(target, source, effect) {
				if (!source || !effect || target.isAlly(source)) return;
				if (effect.effectType === 'Move' && !effect.flags['futuremove']) {
					if (source.volatiles['dynamax']) {
						this.add('-hint', "Dynamaxed Pokémon are immune to Destiny Bond");
						return;
					}
					this.add('-activate', target, 'move: Destiny Bond');
					source.faint();
				}
			},
			onBeforeMovePriority: -1,
			onBeforeMove(pokemon, target, move) {
				if (move.id === 'destinybond') return;
				this.debug('removing Destiny Bond before attack');
				pokemon.removeVolatile('destinybond');
			},
			onMoveAborted(pokemon, target, move) { pokemon.removeVolatile('destinybond'); },
		},
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	detect: {
		num: 197,
		accuracy: true,
		basePower: 0,
		type: "Fighting",
		type2: "Psychic",
		category: "Status",
		name: "Detect",
		pp: 4,
		priority: 4,
		guardActionCD: 2,
		flags: { noassist: 1, failcopycat: 1 },
		stallingMove: true,
		volatileStatus: 'protect',
		onPrepareHit(pokemon) { return !!this.queue.willAct() && this.runEvent('StallMove', pokemon); },
		onHit(pokemon) { pokemon.addVolatile('stall'); },
		secondary: null,
		ignoreImmunity: true,
		desc: "+4 priority. Protects user",
		shortDesc: "+4 priority. Protects user",
		target: "self",
	},
	disable: {
		num: 50,
		accuracy: 100,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Disable",
		pp: 20,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, bypasssub: 1, metronome: 1 },
		volatileStatus: 'disable',
		onTryHit(target) { if (!target.lastMove || target.lastMove.id === 'struggle') { return false; } },
		condition: {
			duration: 5,
			noCopy: true, // doesn't get copied by Baton Pass
			onStart(pokemon, source, effect) {
				// target hasn't taken its turn, or Cursed Body activated and the move was not used through Dancer or Instruct
				if ( this.queue.willMove(pokemon) || (pokemon === this.activePokemon && this.activeMove && !this.activeMove.isExternal) ) 
				{ this.effectState.duration!--; }
				if (!pokemon.lastMove) {
					this.debug(`Pokemon hasn't moved yet`);
					return false;
				}
				for (const moveSlot of pokemon.moveSlots) {
					if (moveSlot.id === pokemon.lastMove.id) {
						if (!moveSlot.pp) {
							this.debug('Move out of PP');
							return false;
						}
					}
				}
				if (effect.effectType === 'Ability') { this.add('-start', pokemon, 'Disable', pokemon.lastMove.name, '[from] ability: ' + effect.name, `[of] ${source}`); } 
				else { this.add('-start', pokemon, 'Disable', pokemon.lastMove.name); }
				this.effectState.move = pokemon.lastMove.id;
			},
			onResidualOrder: 17,
			onEnd(pokemon) { this.add('-end', pokemon, 'Disable'); },
			onBeforeMovePriority: 7,
			onBeforeMove(attacker, defender, move) {
				if (move.id === this.effectState.move) {
					this.add('cant', attacker, 'Disable', move);
					return false;
				}
			},
			onDisableMove(pokemon) { for (const moveSlot of pokemon.moveSlots) { if (moveSlot.id === this.effectState.move) { pokemon.disableMove(moveSlot.id); } } },
		},
		secondary: null,
		target: "normal",
	},
	disperse: {
		num: 13104,
		accuracy: true,
		basePower: 0,
		type: "Flying",
		category: "Status",
		name: "Disperse",
		pp: 4,
		priority: 3,
		guardActionCD: 2,
		flags: { disperse: 1, metronome: 1, noassist: 1, failinstruct: 1, },
		stallingMove: true,
		onTryMove(attacker, defender, move) {
			this.add('-singleturn', attacker, 'move: Disperse');
			this.add('-prepare', attacker, move.name);
			this.attrLastMove('[still]');
			attacker.addVolatile('disperse');
			return null;
		},
		condition: {
			duration: 1,
			onInvulnerability(target, source, move) {
				if (move.flags['breath'] || move.flags['explosive'] || move.flags['powder'] || move.flags['sound'] || move.flags['wind'] || move.flags['wing'])  { return; }
				return false;
			},
			onEffectiveness(typeMod, target, type, move) {
				if (type === 'breath' || type === 'wing') return typeMod - 0.585;
				if (type === 'explosive' || type === 'wind') return typeMod + 0.585;
			},
			onEnd(target) { this.add('-end', target, 'Disperse', '[silent]'); },
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "User spreads its body thin, dodging most incoming moves, but Breath, Explosive, Powder, Sound, Wind, Wing moves ignore this [Breath, Wing deal 0.67x damage; Explosve, Wind deal 1.5x damage]",
		shortDesc: "User spreads its body thin, dodging most incoming moves, but Breath, Explosive, Powder, Sound, Wind, Wing moves ignore this [Breath, Wing deal 0.67x damage; Explosve, Wind deal 1.5x damage]",
		target: "self",
	},
	doodle: {
		num: 867,
		accuracy: 100,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Doodle",
		pp: 10,
		priority: 0,
		flags: {},
		onHit(target, source, move) {
		let success: boolean | null = false;
		if (!target.getAbility(1).flags['failroleplay'] && !target.getAbility(2).flags['failroleplay']) {
			for (const pokemon of source.alliesAndSelf()) {
				if ((pokemon.ability1 === target.ability1 && pokemon.ability2 === target.ability2) || pokemon.getAbility(1).flags['cantsuppress'] || pokemon.getAbility(2).flags['cantsuppress']) continue;
					const oldAbility = pokemon.setAbility(target.ability1, null, move, false, false, 1);
					if (target.ability2) pokemon.setAbility(target.ability2, null, move, false, false, 2);
					if (oldAbility) { 
						success = true;
						// Copy target's status
						if (target.status && !pokemon.status) { pokemon.setStatus(target.status, source, move); }
						// Copy target's stat changes
						for (const i in target.boosts) { pokemon.boosts[i as BoostID] = target.boosts[i as BoostID]; }
						this.add('-copyboost', pokemon, target, '[from] move: Doodle');
						// Copy target's volatiles
						for (const volatile in target.volatiles) {
							if (target.volatiles[volatile].noCopy) continue;
							pokemon.addVolatile(volatile);
							if (pokemon.volatiles[volatile]) { Object.assign(pokemon.volatiles[volatile], target.volatiles[volatile]); } // Copy volatile state data if applicable
						}
					} 
					else if (!success && oldAbility === null) { success = null; }
				}
			}
			if (!success) {
				if (success === false) { this.add('-fail', source); }
				this.attrLastMove('[still]');
				return this.NOT_FAIL;
			}
		},
		secondary: null,
		desc: "Changes the user's and ally's Slot 1 ability, status, volatiles, and stat changes to those of the target",
		shortDesc: "Changes the user's and ally's Slot 1 ability, status, volatiles, and stat changes to those of the target",
		target: "normal",
	},
	doubleteam: {
		num: 104,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Double Team",
		pp: 12,
		priority: 1,
		flags: { snatch: 1, metronome: 1 },
		volatileStatus: 'doubleteam',
		condition: {
			onStart(pokemon) { this.add('-start', pokemon, 'Double Team'); },
			onMiss(target, source, move) {
				this.add('-message', `The illusion took the hit`);
				target.removeVolatile('doubleteam');
				return false;
			},
			onModifyAccuracy(accuracy) {
				if (typeof accuracy !== 'number') return;
				return this.chainModify(0.5);
			},
			onPrepareHit(source, target, move) {
				if (move.category === 'Status' || move.multihit || move.flags['charge'] || move.flags['futuremove'] || move.spreadHit) return;
				move.multihit = 2;
				move.multihitType = 'parentalbond';
				this.effectState.silentEnd = true;
				this.effectState.followUp = true;
				source.removeVolatile('doubleteam');
			},
			onAfterMove(source, target, move) {
				if (this.effectState.followUp) { this.add('-message', `The clone followed up`); }
			},
			onResidualOrder: 14,
			onResidualSubOrder: 2,
			onResidual(pokemon) { this.boost({ spe: 2 }, pokemon); },
			onEnd(pokemon) {
				if (this.effectState.silentEnd) return;
				this.add('-end', pokemon, 'Double Team');
			},
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "+1 priority. Halves accuracy of moves used against the user this turn. At the end of the turn, boosts the user's Speed [+1 stage]. User's next move hits twice, the 2nd hit deals 1/4 damage. If a move misses the user, the illusion takes the hit and Double Team ends.",
		shortDesc: "+1 Speed at end of turn; halves accuracy; next move has Parental Bond effect",
		target: "self",
	},
	dragoncheer: { // crit boost handled via Pokemon#syncDragonCheerCrit (sim/pokemon.ts), a real boosts.crit stage
		num: 913,
		accuracy: true,
		basePower: 0,
		type: "Dragon",
		category: "Status",
		name: "Dragon Cheer",
		pp: 24,
		priority: 0,
		flags: { magic: 1, sound: 1, infusible: 1, bypasssub: 1, allyanim: 1, metronome: 1 },
		onHitSide(side, source, move) {
			let success = false;
			for (const ally of source.side.active) {
				if (!ally || ally.fainted) continue;
				ally.m.dragoncheer = Math.min(3, (ally.m.dragoncheer || 0) + 1);
				this.add('-start', ally, 'move: Dragon Cheer');
				this.add('-dragoncheer', ally, `${ally.m.dragoncheer}/3`);
				ally.syncDragonCheerCrit();
				success = true;
			}
			return success;
		},
		secondary: null,
		desc: "Raises the target's Crit Ratio +2 stages, or +5 stages if it is Dragon-type. Stacks up to 3 times, and stays after a switch. The Dragon check is dynamic and updates if the target's typing changes. MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side). SOUND: This move bypasses substitutes",
		shortDesc: "+2 Crit, or +5 if Dragon-type. Stacks to 3, persistent. MAGIC, SOUND.",
		target: "allySide",
	},
	dragondance: {
		num: 349,
		accuracy: true,
		basePower: 0,
		type: "Dragon",
		category: "Status",
		name: "Dragon Dance",
		pp: 20,
		priority: 0,
		flags: { snatch: 1, dance: 1, metronome: 1 },
		boosts: {atk: 1, spe: 1,},
		secondary: null,
		ignoreImmunity: true,
		desc: "Boosts user's Attack and Speed [+1 stage]",
		shortDesc: "+1 ATK & SPE: User",
		target: "self",
	},
	eerieimpulse: {
		num: 598,
		accuracy: 100,
		basePower: 0,
		type: "Electric",
		category: "Status",
		name: "Eerie Impulse",
		pp: 12,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		boosts: {spa: -2,},
		secondary: null,
		desc: "Lowers target's Special Attack [-2 stages]",
		shortDesc: "-2 Sp.ATK: Target",
		target: "normal",
	},
	electricterrain: {
		num: 604,
		accuracy: true,
		basePower: 0,
		type: "Electric",
		category: "Status",
		name: "Electric Terrain",
		pp: 16,
		priority: 0,
		flags: { nonsky: 1, metronome: 1 },
		terrain: 'electricterrain',
		condition: {
			effectType: 'Terrain',
			duration: 5,
			durationCallback(source, effect) {
				if (source?.hasItem('terrainextender')) { return 8; }
				return 5;
			},
			onSetStatus(status, target, source, effect) {
				if ((status.id === 'slp' || status.id === 'drowsy') && target.isGrounded() && !target.isSemiInvulnerable()) {
					if (effect.effectType === 'Move' && !effect.secondaries) { this.add('-activate', target, 'move: Electric Terrain'); }
					return false;
				}
			},
			onBasePowerPriority: 6,
			onBasePower(basePower, attacker, defender, move) {
				if (move.type === 'Electric' && attacker.isGrounded() && !attacker.isSemiInvulnerable()) {
					this.debug('electric terrain boost');
					return this.chainModify([5325, 4096]);
				}
			},
			onFieldStart(field, source, effect) {
				if (effect?.effectType === 'Ability') {
					this.add('-fieldstart', 'move: Electric Terrain', '[from] ability: ' + effect.name, `[of] ${source}`);
				} else { this.add('-fieldstart', 'move: Electric Terrain'); }
			},
			onFieldResidualOrder: 27,
			onFieldResidualSubOrder: 7,
			onFieldEnd() { this.add('-fieldend', 'move: Electric Terrain'); },
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "Sets Electric Terrain for 4 turns [11 with Terrain Extender]",
		shortDesc: "Sets Electric Terrain for 4 turns [11 with Terrain Extender]",
		target: "all",
	},
	electrify: {
		num: 582,
		accuracy: true,
		basePower: 0,
		type: "Electric",
		category: "Status",
		name: "Electrify",
		pp: 20,
		priority: 0,
		flags: { protect: 1, mirror: 1, allyanim: 1, metronome: 1 },
		volatileStatus: 'electrify',
		onTryHit(target) { if (!this.queue.willMove(target) && target.activeTurns) return false; },
		condition: {
			duration: 1,
			onStart(target) { this.add('-singleturn', target, 'move: Electrify'); },
			onModifyTypePriority: -2,
			onModifyType(move) {
				if (move.id !== 'struggle') {
					this.debug('Electrify making move type electric');
					move.type = 'Electric';
				}
			},
		},
		target: "normal",
	},
	embargo: {
		num: 373,
		accuracy: 100,
		basePower: 0,
		type: "Dark",
		category: "Status",
		name: "Embargo",
		pp: 16,
		priority: 0,
		flags: { magic: 1, protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		volatileStatus: 'embargo',
		condition: {
			duration: 5,
			onStart(pokemon) {
				this.add('-start', pokemon, 'Embargo');
				this.singleEvent('End', pokemon.getItem(), pokemon.itemState, pokemon);
			}, // Item suppression implemented in Pokemon.ignoringItem() within sim/pokemon.js
			onResidualOrder: 21,
			onEnd(pokemon) { this.add('-end', pokemon, 'Embargo'); },
		},
		secondary: null,
		desc: "Suppresses the effects of target's held item for 5 turns. MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "Suppresses the effects of target's held item for 5 turns; MAGIC",
		target: "normal",
	},
	escaperoom: {
		num: 12021,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		type2: "Ghost",
		category: "Status",
		name: "Escape Room",
		pp: 8,
		priority: 0,
		flags: { mirror: 1, metronome: 1 },
		// See rageroom for why this doesn't embed its own condition block.
		pseudoWeather: 'escaperoom',
		secondary: null,
		ignoreImmunity: true,
		desc: "Sets Escape Room for 5 turns: all Pokemon on the field become immune to trapping effects, and anyone already trapped is freed immediately.",
		shortDesc: "Sets Escape Room for 5 turns: immunity to trapping for both sides",
		target: "all",
	},
	encore: {
		num: 227,
		accuracy: 100,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Encore",
		pp: 6,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, bypasssub: 1, metronome: 1, failencore: 1 },
		volatileStatus: 'encore',
		condition: {
			duration: 3,
			noCopy: true, // doesn't get copied by Z-Baton Pass
			onStart(target) {
				let move: Move | ActiveMove | null = target.lastMove;
				if (!move) return false;
				const moveSlot = target.getMoveData(move.id);
				if (move.flags['failencore'] || !moveSlot || moveSlot.pp <= 0) { return false; } // it failed
				this.effectState.move = move.id;
				this.add('-start', target, 'Encore');
				if (!this.queue.willMove(target)) { this.effectState.duration!++; }
			},
			onOverrideAction(pokemon, target, move) { if (move.id !== this.effectState.move) return this.effectState.move; },
			onResidualOrder: 16,
			onResidual(target) {
				const moveSlot = target.getMoveData(this.effectState.move);
				if (!moveSlot || moveSlot.pp <= 0) { target.removeVolatile('encore'); }
			},
			onEnd(target) {
				this.add('-end', target, 'Encore');
			},
			onDisableMove(pokemon) {
				if (!this.effectState.move || !pokemon.hasMove(this.effectState.move)) { return; }
				for (const moveSlot of pokemon.moveSlots) { if (moveSlot.id !== this.effectState.move) { pokemon.disableMove(moveSlot.id); } }
			},
		},
		secondary: null,
		desc: "Locks target into its last used move for 3 turns",
		shortDesc: "Locks target into its last used move for 3 turns",
		target: "normal",
	},
	endure: {
		num: 203,
		accuracy: true,
		basePower: 0,
		type: "Fighting",
		category: "Status",
		name: "Endure",
		pp: 6,
		priority: 4,
		flags: { noassist: 1, failcopycat: 1 },
		stallingMove: true,
		volatileStatus: 'endure',
		onPrepareHit(pokemon) { return !!this.queue.willAct() && this.runEvent('StallMove', pokemon); },
		onHit(pokemon) { pokemon.addVolatile('stall'); },
		condition: {
			duration: 1,
			onStart(target) { this.add('-singleturn', target, 'move: Endure'); },
			onDamagePriority: -10,
			onDamage(damage, target, source, effect) {
				if (effect?.effectType === 'Move' && damage >= target.hp) {
					this.add('-activate', target, 'move: Endure');
					return target.hp - 1;
				}
			},
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "+4 priority. User will survive on 1HP till end of turn",
		shortDesc: "+4 priority. User will survive on 1HP till end of turn",
		target: "self",
	},
	entrainment: {
		num: 494,
		accuracy: 100,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Entrainment",
		pp: 24,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, allyanim: 1, metronome: 1 },
		onTryHit(target, source) {
			if (target === source || target.volatiles['dynamax']) return false;
			if (
				(target.ability1 === source.ability1 && target.ability2 === source.ability2) ||
				target.getAbility(1).flags['cantsuppress'] || target.getAbility(2).flags['cantsuppress'] || target.hasAbility('truant') ||
				source.getAbility(1).flags['noentrain'] || source.getAbility(2).flags['noentrain']
			) { return false; }
		},
		onHit(target, source) {
			const oldAbility = target.setAbility(source.ability1, source, undefined, false, false, 1);
			if (source.ability2) target.setAbility(source.ability2, source, undefined, false, false, 2);
			if (!oldAbility) return oldAbility as false | null;
			if (!target.isAlly(source)) target.volatileStaleness = 'external';
		},
		secondary: null,
		target: "normal",
	},
	fairylock: {
		num: 587,
		accuracy: true,
		basePower: 0,
		type: "Fairy",
		type2: "Steel",
		category: "Status",
		name: "Fairy Lock",
		pp: 24,
		priority: 0,
		flags: { magic: 1, mirror: 1, bypasssub: 1, metronome: 1, reflectable: 1 },
		sideCondition: 'fairylock',
		condition: {
			duration: 3,
			onSideStart(side) { this.add('-sidestart', side, 'Fairy Lock'); },
			onTrapPokemon(pokemon) { if (!pokemon.volatiles['fairylockfree']) { pokemon.tryTrap(); } },
			onEffectiveness(typeMod, target, type, move) {
				if (target && target.side && target.side.getSideCondition('fairylock') && !target.volatiles['fairylockfree']) {
					if (typeMod < 0 && target.hasType(['Dark', 'Dragon', 'Ghost'])) { return 0; }
				}
			},
			onTryMove(pokemon, target, move) {
				if (pokemon.side.getSideCondition('fairylock') && !pokemon.volatiles['fairylockfree']) {
					if (move.flags['airborne'] || move.flags['dance'] || move.flags['magic'] || move.flags['wing']) {
						this.add('-fail', pokemon, move.name, '[from] Fairy Lock');
						return false;
					}
				}
			},
			onAfterMove(pokemon, target, move) {
				if (move.flags['spin'] && pokemon.side.getSideCondition('fairylock') && !pokemon.volatiles['fairylockfree']) {
					pokemon.addVolatile('fairylockfree');
					this.add('-message', `${pokemon.name} freed itself from the magic chains.`);
				}
			},
			onResidualOrder: 10,
			onResidualSubOrder: 3,
			onResidual(pokemon) { if (!pokemon.volatiles['fairylockfree']) { if (pokemon.hasType(['Dark', 'Dragon', 'Ghost'])) { this.damage(pokemon.baseMaxhp / 12, pokemon); } } },
			onSideResidualOrder: 26,
			onSideResidual(side) {
				const active = side.active.filter((p: Pokemon) => p && !p.fainted);
				const freed = active.filter((p: Pokemon) => p.volatiles['fairylockfree']);
				if (freed.length && freed.length < active.length) {
					for (const p of active) {
						if (!p.volatiles['fairylockfree']) {
							p.addVolatile('fairylockfree');
							this.add('-message', `${freed[0].name} unshackled their ally ${p.name}.`);
						}
					}
				}
				if (active.length && active.every((p: Pokemon) => p.volatiles['fairylockfree'])) {
					side.removeSideCondition('fairylock');
				}
			},
			onSideEnd(side) {
				this.add('-sideend', side, 'Fairy Lock');
				for (const pokemon of side.pokemon) { pokemon.removeVolatile('fairylockfree'); }
			},
		},
		secondary: null,
		desc: "Side condition that lasts 3 turns. Traps foes, and prevents them from using Airborne, Dance, Magic, or Wing moves. Dark, Dragon, and Ghost types lose their type based immunities, and are dealt 1/12HP at end of each turn. If either foe uses a Spin move, they are freed, and will free their ally at the end of the turn. MAGIC: Ignore target's type based immunities (become resistances, or neutral if Magic Dust is also active on their side)",
		shortDesc: "For 3 turns, Traps both foes and locks Airbone, Dance, Magic, Wing moves. Dark/Dragon/Ghost types lose their immunities, and lost 1/12HP per turn. Freed early if foe uses a Spin move",
		target: "foeSide",
	},
	faketears: {
		num: 313,
		accuracy: 100,
		basePower: 0,
		type: "Dark",
		category: "Status",
		name: "Fake Tears",
		pp: 20,
		priority: 0,
		flags: { infusible: 1, protect: 1, reflectable: 1, mirror: 1, allyanim: 1, metronome: 1 },
		boosts: {spd: -2,},
		secondary: null,
		desc: "Lowers target's Special Defense [-2 stages]",
		shortDesc: "-2 Sp.DEF: Target",
		target: "normal",
	},
	featherdance: {
		num: 297,
		accuracy: 100,
		basePower: 0,
		type: "Flying",
		category: "Status",
		name: "Feather Dance",
		pp: 8,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, dance: 1, allyanim: 1, metronome: 1 },
		boosts: {atk: -2,},
		secondary: null,
		desc: "Lowers target's Attack [-2 stages]",
		shortDesc: "-2 ATK: Target",
		target: "normal",
	},
	filletaway: {
		num: 868,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Fillet Away",
		pp: 4,
		priority: 0,
		flags: { snatch: 1 },
		onTry(source) { if (source.hp <= source.maxhp / 4 || source.maxhp === 1) return false; },
		onTryHit(pokemon, target, move) {
			if (!this.boost(move.boosts!)) return null;
			delete move.boosts;
		},
		onHit(pokemon) { this.directDamage(pokemon.maxhp / 4); },
		boosts: {atk: 2,spa: 2,spe: 2,},
		secondary: null,
		ignoreImmunity: true,
		desc: "Boosts user's Attack, Special Attack, and Speed [-2 stages]. User loses 1/4HP",
		shortDesc: "+2 ATK & Sp.ATK & SPE: User. Lose 1/4HP",
		target: "self",
	},
	flash: {
		num: 148,
		accuracy: 100,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Flash",
		pp: 6,
		priority: 0,
		guardActionCD: 2,
		flags: { light: 1, protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		boosts: {},
		volatileStatus: 'flinch',
		onHit(target) {
			for (const type of target.getTypes()) {
				const typeData = this.dex.types.get(type);
				if (typeData?.damageTaken?.light === 2) {
					target.removeVolatile('flinch');
					return;
				}
			}
		},
		secondary: null,
		desc: "100% chance to Flinch, unless target resists Light moves",
		shortDesc: "100% Flinch, unless target resists Light moves",
		target: "allAdjacent",
	},
	flatter: {
		num: 260,
		accuracy: 100,
		basePower: 0,
		type: "Dark",
		category: "Status",
		name: "Flatter",
		pp: 24,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, allyanim: 1, metronome: 1 },
		volatileStatus: 'confusion',
		boosts: {spa: 1,},
		secondary: null,
		target: "normal",
	},
	floralhealing: {
		num: 666,
		accuracy: true,
		basePower: 0,
		type: "Fairy",
		category: "Status",
		name: "Floral Healing",
		pp: 16,
		priority: 0,
		flags: { infusible: 1, protect: 1, reflectable: 1, heal: 1, allyanim: 1, metronome: 1 },
		onHit(target, source) {
			let success = false;
			if (this.field.isTerrain('grassyterrain')) { success = !!this.heal(this.modify(target.baseMaxhp, 0.667)); } 
			else { success = !!this.heal(Math.ceil(target.baseMaxhp * 0.5)); }
			if (success && !target.isAlly(source)) { target.staleness = 'external'; }
			if (!success) {
				this.add('-fail', target, 'heal');
				return this.NOT_FAIL;
			}
			return success;
		},
		secondary: null,
		target: "normal",
	},
	flowershield: {
		num: 579,
		accuracy: true,
		basePower: 0,
		type: "Fairy",
		category: "Status",
		name: "Flower Shield",
		pp: 10,
		priority: 0,
		guardActionCD: 2,
		flags: { distance: 1, metronome: 1 },
		onHitSide(side, source, move) {
			const targets = side.active.filter(ally => ally && !ally.fainted);
			let success = false;
			for (const target of targets) {
				const defBoost = target.hasType('Grass') ? 2 : 1;
				success = this.boost({ def: defBoost }, target, source, move) || success;
			}
			return success;
		},
		secondary: null,
		desc: "Boosts user's and ally's Defense [+1 stage, +2 stages if Grass type]",
		shortDesc: "+Boosts user's and ally's Defense [+1 stage, +2 stages if Grass type]",
		target: "allySide",
	},
	focusenergy: {
		num: 116,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Focus Energy",
		pp: 30,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		volatileStatus: 'focusenergy',
		onHit(target, source, move) {
			this.boost({crit: 2}, target, source, move);
		},
		condition: {
			onStart(target, source, effect) {
				if (effect?.id === 'zpower') {
					this.add('-start', target, 'move: Focus Energy', '[zeffect]');
				} else if (effect && (['costar', 'imposter', 'psychup', 'transform'].includes(effect.id))) {
					this.add('-start', target, 'move: Focus Energy', '[silent]');
				} else {
					this.add('-start', target, 'move: Focus Energy');
				}
			},
			onTryAddVolatile(status) { if (status.id === 'flinch' || status.id === 'tripped') return null; },
			onHit(target) {
				if (
					target.volatiles['focuspunch'] ||
					target.volatiles['beakblast'] ||
					target.volatiles['shelltrap'] ||
					target.volatiles['twoturnmove']
				) {
					return null;
				}
			},
			onEnd(pokemon) {
				this.add('-end', pokemon, 'move: Focus Energy');
			},
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "Boosts user's Crit Ratio by 2 stages. Volatile: User is immune to Flinch and Tripped, and charge/focus moves cannot be interrupted.",
		shortDesc: "+2 Crit. Volatile: immune to Flinch/Tripped; charge moves can't be interrupted",
		target: "self",
	},
	followme: {
		num: 266,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Follow Me",
		pp: 20,
		priority: 2,
		flags: { noassist: 1, failcopycat: 1 },
		volatileStatus: 'followme',
		onTry(source) { return this.activePerHalf > 1; },
		condition: {
			duration: 1,
			onStart(target, source, effect) {
				if (effect?.id === 'zpower') { this.add('-singleturn', target, 'move: Follow Me', '[zeffect]'); } 
				else { this.add('-singleturn', target, 'move: Follow Me'); }
			},
			onFoeRedirectTargetPriority: 1,
			onFoeRedirectTarget(target, source, source2, move) {
				if (!this.effectState.target.isSkyDropped() && this.validTarget(this.effectState.target, source, move.target)) {
					if (move.smartTarget) move.smartTarget = false;
					this.debug("Follow Me redirected target of move");
					return this.effectState.target;
				}
			},
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "+2 priority. Foes are forced to target user till end of turn",
		shortDesc: "+2 priority. Foes are locked onto user till end of turn",
		target: "self",
	},
	gastroacid: {
		num: 380,
		accuracy: 100,
		basePower: 0,
		type: "Poison",
		category: "Status",
		name: "Gastro Acid",
		pp: 16,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, allyanim: 1, metronome: 1 },
		volatileStatus: 'gastroacid',
		onTryHit(target) {
			if (target.getAbility(1).flags['cantsuppress'] || target.getAbility(2).flags['cantsuppress']) { return false; }
			if (target.hasItem('Ability Shield')) {
				this.add('-block', target, 'item: Ability Shield');
				return null;
			}
		},
		condition: { // Ability suppression implemented in Pokemon.ignoringAbility() within sim/pokemon.ts
			onStart(pokemon) {
				if (pokemon.hasItem('Ability Shield')) return false;
				this.add('-endability', pokemon);
				this.singleEvent('End', pokemon.getAbility(1), pokemon.abilityState1, pokemon, pokemon, 'gastroacid');
				this.singleEvent('End', pokemon.getAbility(2), pokemon.abilityState2, pokemon, pokemon, 'gastroacid');
			},
			onCopy(pokemon) { if (pokemon.getAbility(1).flags['cantsuppress'] || pokemon.getAbility(2).flags['cantsuppress']) pokemon.removeVolatile('gastroacid'); },
		},
		secondary: null,
		target: "normal",
	},
	glare: {
		num: 137,
		accuracy: 100,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Glare",
		pp: 30,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		status: 'par',
		secondary: null,
		target: "normal",
	},
	grassyterrain: {
		num: 580,
		accuracy: true,
		basePower: 0,
		type: "Grass",
		category: "Status",
		name: "Grassy Terrain",
		pp: 16,
		priority: 0,
		flags: { nonsky: 1, metronome: 1 },
		terrain: 'grassyterrain',
		condition: {
			effectType: 'Terrain',
			duration: 5,
			durationCallback(source, effect) {
				if (source?.hasItem('terrainextender')) { return 8; }
				return 5;
			},
			onBasePowerPriority: 6,
			onBasePower(basePower, attacker, defender, move) {
				const weakenedMoves = ['earthquake', 'bulldoze', 'magnitude'];
				if (weakenedMoves.includes(move.id) && defender.isGrounded() && !defender.isSemiInvulnerable()) { this.debug('move weakened by grassy terrain');
					return this.chainModify(0.5);
				}
				if (move.type === 'Grass' && attacker.isGrounded()) { this.debug('grassy terrain boost');
					return this.chainModify([5325, 4096]);
				}
			},
			onFieldStart(field, source, effect) {
				if (effect?.effectType === 'Ability') { this.add('-fieldstart', 'move: Grassy Terrain', '[from] ability: ' + effect.name, `[of] ${source}`); } 
				else { this.add('-fieldstart', 'move: Grassy Terrain'); }
			},
			onResidual(pokemon) {
				if (pokemon.isGrounded() && !pokemon.isSemiInvulnerable()) { this.heal(pokemon.baseMaxhp / 16, pokemon, pokemon); }
				else { this.debug(`Pokemon semi-invuln or not grounded; Grassy Terrain skipped`); }
			},
			onFieldResidualOrder: 27,
			onFieldResidualSubOrder: 7,
			onFieldEnd() { this.add('-fieldend', 'move: Grassy Terrain'); },
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "Sets Grassy Terrain for 4 turns [11 with Terrain Extender]",
		shortDesc: "Sets Grassy Terrain for 4 turns [11 with Terrain Extender]",
		target: "all",
	},
	grasswhistle: {
		num: 320,
		accuracy: 70,
		basePower: 0,
		type: "Grass",
		category: "Status",
		name: "Grass Whistle",
		pp: 16,
		priority: 0,
		flags: { sound: 1, weapon: 1, protect: 1, reflectable: 1, mirror: 1, bypasssub: 1, metronome: 1 },
		onTryImmunity(target) { if (target.hasType('Grass')) return false; },
		status: 'drowsy',
		secondary: null,
		desc: "Makes target Drowsy, Grass types are immune; SOUND: This move bypasses substitutes",
		shortDesc: "Makes target Drowsy, Grass types are immune; SOUND",
		target: "allAdjacent",
	},
	gravity: {
		num: 356,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Gravity",
		pp: 6,
		priority: 0,
		flags: { nonsky: 1, metronome: 1 },
		pseudoWeather: 'gravity',
		// No condition block here - dex.conditions.get() (sim/dex-conditions.ts) checks
		// data.Conditions (data/conditions.ts's own standalone 'gravity' entry) before ever
		// consulting a move's own nested condition, so a duplicate one here would be entirely
		// dead/unreachable code. The real Gravity condition lives in data/conditions.ts.
		secondary: null,
		ignoreImmunity: true,
		target: "all",
	},
	growl: {
		num: 45,
		accuracy: 100,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Growl",
		pp: 40,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, sound: 1, bypasssub: 1, metronome: 1 },
		boosts: {atk: -1,},
		secondary: null,
		desc: "Lowers the target's Attack by 1 stage. SOUND: This move bypasses substitutes",
		shortDesc: "-1 Attack: target. SOUND: bypasses substitutes.",
		target: "allAdjacentFoes",
	},
	growth: {
		num: 74,
		accuracy: true,
		basePower: 0,
		type: "Grass",
		category: "Status",
		name: "Growth",
		pp: 20,
		priority: 0,
		flags: { solar: 1, snatch: 1, metronome: 1 },
		onHit(pokemon) {
			const inSun = ['sunnyday', 'desolateland'].includes(pokemon.effectiveWeather());
			const mult = inSun ? 1.4 : 1.2;
			pokemon.heightcm = Math.max(1, Math.round(pokemon.heightcm * mult));
			pokemon.weighthg = Math.max(1, Math.round(pokemon.weighthg * mult));
			pokemon.announceSize();
		},
		onModifyMove(move, pokemon) { if (['sunnyday', 'desolateland'].includes(pokemon.effectiveWeather())) { move.boosts = { atk: 2, spa: 2 }; } },
		boosts: { atk: 1, spa: 1 },
		secondary: null,
		ignoreImmunity: true,
		desc: "Boosts user's Attack and Special Attack [+1, +2 in Sun] and increases height by 20%.",
		shortDesc: "+1 Atk/SpA; +2 in Sun. User grows taller.",
		target: "self",
		
	},
	guard: {
		num: 12001, 
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Guard",
		pp: 1,
		priority: 2,
		guardActionCD: 2,
		flags: { noassist: 1, failcopycat: 1 },
		stallingMove: true,
		volatileStatus: 'guard',
		onPrepareHit(pokemon) { return !!this.queue.willAct() && this.runEvent('StallMove', pokemon); },
		onHit(pokemon) { pokemon.addVolatile('stall'); },
		condition: {
			duration: 1,
			onStart(target) { this.add('-singleturn', target, 'move: Guard'); },
			onTryHitPriority: 3,
			onTryHit(target, source, move) {
				if (!move.flags['protect'] || move.category === 'Status') { return; }
				if (move.smartTarget) { move.smartTarget = false; } 
				else { this.add('-activate', target, 'move: Guard'); }
				const lockedmove = source.getVolatile('lockedmove');
				if (lockedmove) { if (source.volatiles['lockedmove'].duration === 2) { delete source.volatiles['lockedmove']; } }
				if (move.pierce) {
					target.getMoveHitData(move).pierced = move.pierce;
					return;
				}
				return this.NOT_FAIL;
			},
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "+2 priority. Protects user, but not from Status moves",
		shortDesc: "+2 priority. Protects user, but not from Status moves",
		target: "self",
	},
	guardlv2: {
		num: 12021, 
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Guard Lv2",
		pp: 1,
		noPPBoosts: true,
		priority: 3,
		guardActionCD: 1,
		flags: { noassist: 1, failcopycat: 1 },
		stallingMove: true,
		volatileStatus: 'guardlv2',
		onPrepareHit(pokemon) { return !!this.queue.willAct() && this.runEvent('StallMove', pokemon); },
		onHit(pokemon) { pokemon.addVolatile('stall'); },
		condition: {
			duration: 1,
			onStart(target) { this.add('-singleturn', target, 'move: GuardLv2'); },
			onTryHitPriority: 3,
			onTryHit(target, source, move) {
				if (!move.flags['protect']) { return; }
				if (move.smartTarget) { move.smartTarget = false; } 
				else { this.add('-activate', target, 'move: GuardLv2'); }
				const lockedmove = source.getVolatile('lockedmove');
				if (lockedmove) { if (source.volatiles['lockedmove'].duration === 2) { delete source.volatiles['lockedmove']; } }
				if (move.pierce) {
					target.getMoveHitData(move).pierced = move.pierce;
					return;
				}
				return this.NOT_FAIL;
			},
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "+3 priority. Protects user",
		shortDesc: "+3 priority. Protects user",
		target: "self",
	},
	guardsplit: {
		num: 470,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Guard Split",
		pp: 16,
		priority: 0,
		flags: { protect: 1, allyanim: 1, metronome: 1 },
		onHit(target, source) {
			const newdef = Math.floor((target.storedStats.def + source.storedStats.def) / 2);
			target.storedStats.def = newdef;
			source.storedStats.def = newdef;
			const newspd = Math.floor((target.storedStats.spd + source.storedStats.spd) / 2);
			target.storedStats.spd = newspd;
			source.storedStats.spd = newspd;
			this.add('-activate', source, 'move: Guard Split', `[of] ${target}`);
		},
		secondary: null,
		target: "normal",
	},
	guardswap: {
		num: 385,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Guard Swap",
		pp: 16,
		priority: 0,
		flags: { protect: 1, mirror: 1, bypasssub: 1, allyanim: 1, metronome: 1 },
		onHit(target, source) {
			const targetBoosts: SparseBoostsTable = {};
			const sourceBoosts: SparseBoostsTable = {};
			const defSpd: BoostID[] = ['def', 'spd'];
			for (const stat of defSpd) {
				targetBoosts[stat] = target.boosts[stat];
				sourceBoosts[stat] = source.boosts[stat];
			}
			source.setBoost(targetBoosts);
			target.setBoost(sourceBoosts);
			this.add('-swapboost', source, target, 'def, spd', '[from] move: Guard Swap');
		},
		secondary: null,
		target: "normal",
	},
	hail: {
		num: 258,
		accuracy: true,
		basePower: 0,
		type: "Ice",
		category: "Status",
		name: "Hail",
		pp: 16,
		priority: 0,
		flags: { metronome: 1 },
		weather: 'hail',
		secondary: null,
		ignoreImmunity: true,
		desc: "Sets Hail for 7 turns [11 with Icy Rock]",
		shortDesc: "Sets Hail for 7 turns [11 with Icy Rock]",
		target: "all",
	},
	happyhour: {
		num: 603,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Happy Hour",
		pp: 30,
		priority: 0,
		flags: { metronome: 1 },
		onTryHit(target, source) { this.add('-activate', target, 'move: Happy Hour'); },
		secondary: null,
		target: "allySide",
	},
	harden: {
		num: 106,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Harden",
		pp: 30,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		boosts: {def: 1,},
		volatileStatus: 'harden',
		condition: {
			onStart(target) {
				this.add('-start', target, 'move: Harden');
				this.add('-message', `${target.name}'s hardened its body!`);
			},
			onEffectiveness(typeMod, target, type, move) {
				if (type === 'sweep') return typeMod + 0.585;
				if (['claw', 'crush', 'explosive', 'kick', 'punch', 'slicing', 'throw', 'weapon'].includes(type)) return typeMod - 0.585;
			},
			onTryBoost(boost, target, source, effect) { if (effect && effect.id === 'feint') { return null; } },
			onProtectionBreak: false,
			onEnd(target) {
				this.add('-end', target, 'move: Harden');
			},
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "Boosts user's Defense [+1 stage]. Volatile: User gains resistance to Claw, Crush, Explosive, Kick, Punch, Slice, Throw, Weapon moves. Gains weakness to Sweep moves. Gain immunity to Pierce moves, and protection breaking effects",
		shortDesc: "+1 DEF: User. Volatile: User resists Claw, Crush, Explosive, Kick, Punch, Slice, Throw, Weapon moves, weak to Sweep moves, immune to Pierce moves, and protection breaking effects",
		target: "self",
	},
	haze: {
		num: 114,
		accuracy: true,
		basePower: 0,
		type: "Ice",
		category: "Status",
		name: "Haze",
		pp: 30,
		priority: 0,
		flags: { bypasssub: 1, metronome: 1 },
		onHitField() {
			this.add('-clearallboost');
			for (const pokemon of this.getAllActive()) { pokemon.clearBoosts(); }
		},
		secondary: null,
		target: "all",
	},
	healbell: {
		num: 215,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Heal Bell",
		pp: 6,
		priority: 0,
		flags: { snatch: 1, sound: 1, distance: 1, bypasssub: 1, metronome: 1 },
		onHit(target, source) {
			this.add('-activate', source, 'move: Heal Bell');
			let success = false;
			const allies = [...target.side.pokemon, ...target.side.allySide?.pokemon || []];
			for (const ally of allies) {
				if (ally !== source && !this.suppressingAbility(ally)) {
					if (ally.hasAbility('soundproof')) {
						this.add('-immune', ally, '[from] ability: Soundproof');
						continue;
					}
					if (ally.hasAbility('goodasgold')) {
						this.add('-immune', ally, '[from] ability: Good as Gold');
						continue;
					}
				}
				if (ally.cureStatus()) success = true;
			}
			return success;
		},
		desc: "Cures user's, and all teammates' Status conditions; SOUND: This move bypasses substitutes",
		shortDesc: "Cures user's, and all teammates' Status conditions; SOUND",
		target: "allyTeam",
	},
	healingwish: {
		num: 361,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Healing Wish",
		pp: 6,
		priority: 0,
		flags: { snatch: 1, heal: 1, metronome: 1 },
		onTryHit(source) {
			if (!this.canSwitch(source.side)) {
				this.attrLastMove('[still]');
				this.add('-fail', source);
				return this.NOT_FAIL;
			}
		},
		selfdestruct: "ifHit",
		slotCondition: 'healingwish',
		condition: {
			onSwitchIn(target) { this.singleEvent('Swap', this.effect, this.effectState, target); },
			onSwap(target) {
				if (!target.fainted && (target.hp < target.maxhp || target.status)) {
					target.heal(target.maxhp);
					target.clearStatus();
					this.add('-heal', target, target.getHealth, '[from] move: Healing Wish');
					target.side.removeSlotCondition(target, 'healingwish');
				}
			},
		},
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	healblock: {
		num: 377,
		accuracy: 100,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Heal Block",
		pp: 24,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		volatileStatus: 'healblock',
		condition: {
			duration: 5,
			durationCallback(target, source, effect) {
				if (effect?.name === "Psychic Noise") { return 2; }
				return 5;
			},
			onStart(pokemon, source) {
				this.add('-start', pokemon, 'move: Heal Block');
				source.moveThisTurnResult = true;
			},
			onDisableMove(pokemon) { for (const moveSlot of pokemon.moveSlots) { if (this.dex.moves.get(moveSlot.id).flags['heal']) { pokemon.disableMove(moveSlot.id); } } },
			onBeforeMovePriority: 6,
			onBeforeMove(pokemon, target, move) {
				if (move.flags['heal']) {
					this.add('cant', pokemon, 'move: Heal Block', move);
					return false;
				}
			},
			onModifyMove(move, pokemon, target) {
				if (move.flags['heal']) {
					this.add('cant', pokemon, 'move: Heal Block', move);
					return false;
				}
			},
			onResidualOrder: 20,
			onEnd(pokemon) { this.add('-end', pokemon, 'move: Heal Block'); },
			onTryHeal(damage, target, source, effect) {
				if (source && target !== source && target.hp !== target.maxhp && effect.name === "Pollen Puff") {
					this.attrLastMove('[still]');
					// FIXME: Wrong error message, correct one not supported yet
					this.add('cant', source, 'move: Heal Block', effect);
					return null;
				}
				return false;
			},
			onRestart(target, source, effect) {
				if (effect?.name === 'Psychic Noise') return;
				this.add('-fail', target, 'move: Heal Block'); // Succeeds to supress downstream messages
				if (!source.moveThisTurnResult) { source.moveThisTurnResult = false; }
			},
		},
		secondary: null,
		target: "allAdjacentFoes",	
	},
	healorder: {
		num: 456,
		accuracy: true,
		basePower: 0,
		type: "Bug",
		category: "Status",
		name: "Heal Order",
		pp: 16,
		priority: 0,
		flags: { snatch: 1, heal: 1, metronome: 1, nosketch: 1, },
		heal: [1, 2],
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	healpulse: {
		num: 505,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Heal Pulse",
		pp: 16,
		priority: 0,
		flags: { protect: 1, reflectable: 1, distance: 1, heal: 1, allyanim: 1, metronome: 1, pulse: 1 },
		onHit(target, source) {
			let success = false;
			if (source.hasAbility('megalauncher')) { success = !!this.heal(this.modify(target.baseMaxhp, 0.75)); } 
			else { success = !!this.heal(Math.ceil(target.baseMaxhp * 0.5)); }
			if (success && !target.isAlly(source)) { target.staleness = 'external'; }
			if (!success) {
				this.add('-fail', target, 'heal');
				return this.NOT_FAIL;
			}
			return success;
		},
		secondary: null,
		target: "normal",
	},
	heartswap: {
		num: 391,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Heart Swap",
		pp: 16,
		priority: 0,
		flags: { protect: 1, mirror: 1, bypasssub: 1, allyanim: 1, metronome: 1 },
		onHit(target, source) {
			const targetBoosts: SparseBoostsTable = {};
			const sourceBoosts: SparseBoostsTable = {};
			for (const i in target.boosts) {
				targetBoosts[i as BoostID] = target.boosts[i as BoostID];
				sourceBoosts[i as BoostID] = source.boosts[i as BoostID];
			}
			target.setBoost(sourceBoosts);
			source.setBoost(targetBoosts);
			this.add('-swapboost', source, target, '[from] move: Heart Swap');
		},
		secondary: null,
		target: "normal",
	},
	helpinghand: {
		num: 270,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Helping Hand",
		pp: 20,
		priority: 5,
		flags: { bypasssub: 1, noassist: 1, failcopycat: 1 },
		volatileStatus: 'helpinghand',
		onTryHit(target) { if (!target.newlySwitched && !this.queue.willMove(target)) return false; },
		condition: {
			duration: 1,
			onStart(target, source) {
				this.effectState.multiplier = 1.5;
				this.add('-singleturn', target, 'Helping Hand', `[of] ${source}`);
			},
			onRestart(target, source) {
				this.effectState.multiplier *= 1.5;
				this.add('-singleturn', target, 'Helping Hand', `[of] ${source}`);
			},
			onBasePowerPriority: 10,
			onBasePower(basePower) {
				this.debug('Boosting from Helping Hand: ' + this.effectState.multiplier);
				return this.chainModify(this.effectState.multiplier);
			},
		},
		secondary: null,
		desc: "+5 priority. 1.5x power on the ally's action [in the same turn]",
		shortDesc: "+5 priority. 1.5x power on the ally's action [in the same turn]",
		target: "adjacentAlly",
	},
	holddown: {
		num: 12011,
		accuracy: 100,
		basePower: 0,
		type: "Fighting",
		type2: "Ground",
		category: "Status",
		name: "Hold Down",
		pp: 16,
		priority: 0,
		critRatio: 0,
		flags: { contact: 1, charge: 1, protect: 1, mirror: 1, distance: 1, metronome: 1, nosleeptalk: 1, noassist: 1, failinstruct: 1 },
		onModifyMove(move, source, target) {
			if (!source.volatiles['holddown']) {
				move.accuracy = true;
				delete move.flags['contact'];
			}
			// Keep the generic charge-lock (twoturnmove) in step with how long this specific use
			// should actually hold - see the identical comparison in this move's own durationCallback.
			if (target) {
				const sourceAtk = source.getStat('atk', false, true);
				const targetAtk = target.getStat('atk', false, true);
				move.chargeTurns = targetAtk >= sourceAtk + 100 ? 2 : 3;
			}
		},
		onMoveFail(target, source) {
			if (source.volatiles['twoturnmove'] && source.volatiles['twoturnmove'].duration === 1) {
				source.removeVolatile('holddown');
				source.removeVolatile('twoturnmove');
				if (target === this.effectState.target) {
					this.add('-end', target, 'Hold Down', '[interrupt]');
				}
			}
		},
		onTry(source, target) {
			return !target.fainted;
		},
		onTryHit(target, source, move) {
			if (source.volatiles['holddown']) {
				if (target !== source.volatiles['twoturnmove']?.source) return false;
				if ((source.volatiles['twoturnmove']?.duration || 1) > 1) {
					// More turns of holding left (a >2-turn hold, unlike Sky Drop/Abduct) - stay
					// locked in without resolving yet.
					this.attrLastMove('[still]');
					return null;
				}
				source.removeVolatile('holddown');
			} else {
				if (target.volatiles['substitute'] || target.isAlly(source)) return false;
				this.add('-prepare', source, move.name, target);
				source.addVolatile('twoturnmove', target);
				return null;
			}
		},
		onHit(target, source) {
			if (!target.hp) return;
			const sourceAtk = source.getStat('atk', false, true);
			const targetAtk = target.getStat('atk', false, true);
			if (targetAtk >= sourceAtk + 100) {
				source.removeVolatile('holddown');
				source.removeVolatile('twoturnmove');
				this.add('-message', `${target.name} broke free from ${source.name}'s clutches with its high ATK!`);
			} else {
				this.add('-message', `${source.name} let go of ${target.name}!`);
			}
		},
		condition: {
			duration: 3,
			durationCallback(target, source) {
				const sourceAtk = source.getStat('atk', false, true);
				const targetAtk = target.getStat('atk', false, true);
				return targetAtk >= sourceAtk + 100 ? 2 : 3;
			},
			onAnyDragOut(pokemon) {
				if (pokemon === this.effectState.target || pokemon === this.effectState.source) return false;
			},
			onFoeTrapPokemonPriority: -15,
			onFoeTrapPokemon(defender) {
				if (defender !== this.effectState.source) return;
				defender.trapped = true;
			},
			onFoeBeforeMovePriority: 12,
			onFoeBeforeMove(attacker) {
				if (attacker === this.effectState.source) {
					attacker.activeMoveActions--;
					this.debug('Hold Down nullifying.');
					return null;
				}
			},
			onRedirectTargetPriority: 99,
			onRedirectTarget(target, source) {
				if (source !== this.effectState.target) return;
				if (this.effectState.source.fainted) return;
				return this.effectState.source;
			},
			// The user is grappling the target at close range the whole time, leaving themselves
			// open - but also braced for it, so they only take half damage while holding on.
			onSourceModifyDamage(damage, source, target, move) { return this.chainModify(0.5); },
			// Whatever hits the held target also hits the user, since they're pinned together -
			// but as a genuinely independent second hit (its own damage roll off the user's own
			// stats/type, its own effectiveness line), not a copy of the raw HP number the target
			// lost. A straight copy reads as nonsense once the two have different max HP and
			// typing (e.g. a hit that took the target to 45% could show the user dropping to 97%
			// even though the move barely touches their typing). getDamage() with suppressMessages
			// left false both computes that independent number AND prints its own "It's ___
			// effective" line attributed to the user, exactly like a real second hit would.
			// damage > 0 guards against the synthetic (0-damage) contact-ability trigger below,
			// which isn't a real hit and shouldn't cause a second damage roll here.
			onAnyDamagingHit(damage, target, source, move) {
				if (target !== this.effectState.source || !damage) return;
				const holder = this.effectState.target;
				if (!holder?.hp || holder === source) return;
				const mirrorDamage = this.actions.getDamage(source, holder, move);
				if (typeof mirrorDamage === 'number' && mirrorDamage > 0) {
					this.spreadDamage([mirrorDamage], [holder], source, move);
				}
			},
			// The two are in continuous contact for as long as the hold lasts, so any on-contact
			// abilities either of them has (Rough Skin, Static, Poison Point, Flame Body, etc.) go
			// off between them at the end of every turn, not just when a move is actually used -
			// simulated as a contact "hit" in both directions using Hold Down's own real move data
			// (it already has the contact flag) since there's no real move triggering it here.
			onResidualOrder: 28,
			onResidualSubOrder: 24,
			onResidual(pokemon) {
				const held = this.effectState.source;
				if (!pokemon.hp || !held?.hp) return;
				const contactMove = this.dex.getActiveMove('holddown');
				this.runEvent('DamagingHit', held, pokemon, contactMove, 0);
				this.runEvent('DamagingHit', pokemon, held, contactMove, 0);
			},
		},
		secondary: null,
		desc: "User pins the target in place for 3 turns. The user and target remain vulnerable the entire time. If the target's Attack is 100 or more higher than the user's, it breaks free after 2 turns instead. Deals no damage.",
		shortDesc: "Sky Drop-style pin for 3 turns (2 if target has 100+ more Atk), but no damage and both stay vulnerable",
		target: "normal",
	},
	holdhands: {
		num: 607,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		isNonstandard: "Unobtainable",
		name: "Hold Hands",
		pp: 40,
		priority: 0,
		flags: { bypasssub: 1, nosleeptalk: 1, noassist: 1, failcopycat: 1, failmimic: 1, failinstruct: 1 },
		secondary: null,
		target: "adjacentAlly",
	},
	honeclaws: {
		num: 468,
		accuracy: true,
		basePower: 0,
		type: "Dark",
		category: "Status",
		name: "Hone Claws",
		pp: 24,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		boosts: {atk: 1, accuracy: 1, crit: 2,},
		secondary: null,
		ignoreImmunity: true,
		self: { volatileStatus: 'honeclaws' },
		condition: {
			noCopy: true,
			onStart(pokemon) {
				this.add('-start', pokemon, 'Hone Claws');
				this.add('-message', `${pokemon.name} gained an affinity for Claw and Pierce moves!`);
			},
			onBasePowerPriority: 8,
			onBasePower(basePower, attacker, defender, move) {
				if (move.flags['claw'] || move.flags['pierce']) {
					this.debug('Hone Claws boost');
					return this.chainModify([4915, 4096]);
				}
			},
		},
		desc: "Boosts user's Attack, Accuracy +1 stage, and Crit Ratio +2 stages. Until user switches out, gain an affinity for Claw/Pierce moves.",
		shortDesc: "+1 Atk, +1 Acc, +2 Crit. Volatile: Claw/Pierce affinity",
		target: "self",
	},
	hottake: {
		num: 12012,
		accuracy: true,
		basePower: 0,
		type: "Fire",
		type2: "Dark",
		category: "Status",
		name: "Hot Take",
		pp: 16,
		priority: 0,
		guardActionCD: 3,
		flags: {},
		priorityChargeCallback(source) { source.addVolatile('hottake'); },
		selfSwitch: true,
		onHitField(target, source, move) {
			this.field.setWeather('sunnyday', source, move);
		},
		secondary: null,
		condition: {
			duration: 1,
			onBeforeMovePriority: 100,
			onBeforeMove(source, target, move) {
				if (move.id !== 'hottake') return;
				this.add('-prepare', source, 'Hot Take', '[premajor]');
			},
		},
		desc: "Sets Sun for 2 turns, or 4 turns if the user holds a Heat Rock, then switches the user out.",
		shortDesc: "Sets Sun for 2 turns (4 with Heat Rock), then switches out.",
		target: "all",
	},
	howl: {
		num: 336,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Howl",
		pp: 40,
		priority: 0,
		flags: { snatch: 1, sound: 1, metronome: 1 },
		boosts: {atk: 1,},
		secondary: null,
		desc: "Boosts user's and ally's Attack [+1 stage]; SOUND: This move bypasses substitutes",
		shortDesc: "Boosts user's and ally's Attack [+1 stage]; SOUND",
		target: "allies",
	},
	hyperspacebarrier: {
		num: 12013,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Hyperspace Barrier",
		pp: 6,
		priority: 4,
		guardActionCD: 2,
		flags: { noassist: 1, failcopycat: 1, failinstruct: 1, nosketch: 1, metronome: 1 },
		stallingMove: true,
		volatileStatus: 'hyperspacebarrier',
		onPrepareHit(pokemon) { return !!this.queue.willAct() && this.runEvent('StallMove', pokemon); },
		onHit(pokemon) { pokemon.addVolatile('stall'); },
		condition: {
			duration: 1,
			onStart(target) { this.add('-singleturn', target, 'move: Hyperspace Barrier'); },
			onTryHitPriority: 3,
			onTryHit(target, source, move) {
				if (!move.flags['protect'] || move.category === 'Status') { return; }
				this.add('-activate', target, 'move: Hyperspace Barrier', `[of] ${source}`);
				if (move.pierce) {
					if (source && source !== target && this.checkMoveMakesContact(move, source, target) && !source.forceSwitchFlag) {
						// A piercing contact hit triggers the warp - the attacker is meant to be
						// ejected before their hit can land, not punished after connecting, so this
						// voids the hit outright instead of letting the usual reduced-damage pierce
						// (target.getMoveHitData(move).pierced, below) go through. forceSwitchFlag
						// still only resolves at the normal end-of-action phasing step (see
						// battle.ts's runAction), but that's fine since no damage happens here for
						// the switch to follow.
						source.forceSwitchFlag = true;
						this.add('-message', `${source.name} was warped away!`);
						return null;
					}
					target.getMoveHitData(move).pierced = move.pierce;
					return;
				}
				return this.NOT_FAIL;
			},
			onHit(target, source, move) {
				if (!source || source === target) return;
				if (!this.checkMoveMakesContact(move, source, target)) return;
				if (!move.flags['pierce']) return;
				if (source.forceSwitchFlag) return;
				source.forceSwitchFlag = true;
				this.add('-message', `${source.name} was warped away!`);
			},
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "+4 priority. Protects the user from attacks. If a contact move that pierces protection hits the user, the attacker is forced to switch out.",
		shortDesc: "+4 priority. Protects from attacks; piercing contact moves phase the attacker.",
		target: "self",
	},
	hypnosis: {
		num: 95,
		accuracy: 80,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Hypnosis",
		pp: 20,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		status: 'drowsy',
		secondary: null,
		desc: "Makes target Drowsy",
		shortDesc: "Makes target Drowsy",
		target: "normal",
	},
	imprison: {
		num: 286,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Imprison",
		pp: 16,
		priority: 0,
		flags: { snatch: 1, bypasssub: 1, metronome: 1, mustpressure: 1 },
		volatileStatus: 'imprison',
		condition: {
			noCopy: true,
			onStart(target) { this.add('-start', target, 'move: Imprison'); },
			onFoeDisableMove(pokemon) {
				for (const moveSlot of this.effectState.source.moveSlots) {
					if (moveSlot.id === 'struggle') continue;
					pokemon.disableMove(moveSlot.id, true);
				}
				pokemon.maybeDisabled = true;
			},
			onFoeBeforeMovePriority: 4,
			onFoeBeforeMove(attacker, defender, move) {
				if (move.id !== 'struggle' && this.effectState.source.hasMove(move.id)) {
					this.add('cant', attacker, 'move: Imprison', move);
					return false;
				}
			},
		},
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	ingrain: {
		num: 275,
		accuracy: true,
		basePower: 0,
		type: "Grass",
		category: "Status",
		name: "Ingrain",
		pp: 20,
		priority: 0,
		guardActionCD: 2,
		flags: { heal: 1, snatch: 1, nonsky: 1, metronome: 1 },
		volatileStatus: 'ingrain',
		onTry(source) { return !source.volatiles['ingrain']; },
		condition: {
			onStart(pokemon) { this.add('-start', pokemon, 'move: Ingrain'); },
			onBeforeTurn(pokemon) {
				if (!pokemon.hp) return;
				const switchAction = this.queue.willSwitch(pokemon);
				if (!switchAction || switchAction.choice !== 'switch') return;
				const index = this.queue.list.indexOf(switchAction);
				if (index < 0) return;
				this.queue.list.splice(index, 1);
				(pokemon.volatiles['ingrain'] as any).delayedSwitch = switchAction;
				this.add('-message', `${pokemon.name} is trying to uproot itself!`);
			},
			onResidualOrder: 5,
			onResidualSubOrder: 4,
			onResidual(pokemon) {
				if (!pokemon.hp) return;
				const healAmount = pokemon.hasAbility('overgrow') ? pokemon.baseMaxhp / 8 : pokemon.baseMaxhp / 16;
				this.healOrDefer(healAmount);
				const state = pokemon.volatiles['ingrain'] as any;
				if (state.delayedSwitch) {
					this.queue.unshift(state.delayedSwitch);
					delete state.delayedSwitch;
				}
			},
			// groundedness implemented in battle.engine.js:BattlePokemon#isGrounded
			onDragOut(pokemon) {
				this.add('-activate', pokemon, 'move: Ingrain');
				return null;
			},
		},
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	instruct: {
		num: 689,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Instruct",
		pp: 24,
		priority: 0,
		flags: { protect: 1, bypasssub: 1, allyanim: 1, failinstruct: 1 },
		onHit(target, source) {
			if (!target.lastMove || target.volatiles['dynamax']) return false;
			const lastMove = target.lastMove;
			const moveSlot = target.getMoveData(lastMove.id);
			if (
				lastMove.flags['failinstruct'] || lastMove.flags['charge'] || lastMove.flags['recharge'] ||
				target.volatiles['beakblast'] || target.volatiles['focuspunch'] || target.volatiles['shelltrap'] ||
				(moveSlot && moveSlot.pp <= 0)
			) { return false;}
			this.add('-singleturn', target, 'move: Instruct', `[of] ${source}`);
			this.queue.prioritizeAction(this.queue.resolveAction({
				choice: 'move',
				pokemon: target,
				moveid: target.lastMove.id,
				targetLoc: target.lastMoveTargetLoc!,
			})[0] as MoveAction);
		},
		secondary: null,
		target: "normal",
	},
	irondefense: {
		num: 334,
		accuracy: true,
		basePower: 0,
		type: "Steel",
		category: "Status",
		name: "Iron Defense",
		pp: 12,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		boosts: {def: 2},
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	junglehealing: {
		num: 816,
		accuracy: true,
		basePower: 0,
		type: "Grass",
		category: "Status",
		name: "Jungle Healing",
		pp: 16,
		priority: 0,
		flags: { heal: 1, bypasssub: 1, allyanim: 1 },
		onHit(pokemon) {
			const success = !!this.heal(this.modify(pokemon.maxhp, 0.25));
			return pokemon.cureStatus() || success;
		},
		secondary: null,
		target: "allies",

	},
	kingsshield: {
		num: 588,
		accuracy: true,
		basePower: 0,
		type: "Steel",
		category: "Status",
		name: "King's Shield",
		pp: 6,
		priority: 4,
		guardActionCD: 0,
		flags: { noassist: 1, failcopycat: 1, failinstruct: 1 },
		stallingMove: true,
		volatileStatus: 'kingsshield',
		onPrepareHit(pokemon) { return !!this.queue.willAct() && this.runEvent('StallMove', pokemon); },
		onHit(pokemon) { pokemon.addVolatile('stall'); },
		condition: {
			duration: 1,
			onStart(target) { this.add('-singleturn', target, 'Protect'); },
			onTryHitPriority: 3,
			onTryHit(target, source, move) {
				if (!move.flags['protect'] || move.category === 'Status') { return; }
				if (move.smartTarget) { move.smartTarget = false; } 
				else { this.add('-activate', target, 'move: Protect'); }
				const lockedmove = source.getVolatile('lockedmove');
				if (lockedmove) { if (source.volatiles['lockedmove'].duration === 2) { delete source.volatiles['lockedmove']; } } // Outrage counter is reset
				if (this.checkMoveMakesContact(move, source, target)) { this.boost({ atk: -1 }, source, target, this.dex.getActiveMove("King's Shield")); }
				if (move.pierce) {
					target.getMoveHitData(move).pierced = move.pierce;
					return;
				}
				return this.NOT_FAIL;
			},
			onHit(target, source, move) { if (this.checkMoveMakesContact(move, source, target)) { this.boost({ atk: -1 }, source, target, this.dex.getActiveMove("King's Shield")); } },
		},
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	leap: {
		num: 13100,
		accuracy: true,
		basePower: 0,
		type: "Flying",
		category: "Status",
		name: "Leap",
		pp: 8,
		priority: 3,
		guardActionCD: 2,
		flags: { airborne: 1, gravity: 1, metronome: 1, noassist: 1, failinstruct: 1, },
		stallingMove: true,
		onTryMove(attacker, defender, move) {
			this.add('-singleturn', attacker, 'move: Leap');
			this.add('-prepare', attacker, move.name);
			this.attrLastMove('[still]');
			attacker.addVolatile('leap');
			return null;
		},
		condition: {
			duration: 1,
			onInvulnerability(target, source, move) {
				if (target.hasSkyHighBypassAbility(source)) return;
				if (['gust', 'twister', 'skyuppercut', 'thunder', 'hurricane', 'smackdown', 'thousandarrows', 'rockthrow', 'terastarstorm'].includes(move.id)) { return; }
				if (move.flags['airborne'])  { return; }
				return false;
			},
			onSourceModifyDamage(damage, source, target, move) { if (move.id === 'gust' || move.id === 'hurricane' || move.id === 'smackdown' || move.id === 'terastarstorm' || move.id === 'twister') { return this.chainModify(2); } },
			// Unlike Fly/Bounce, Leap has no attack phase to bring the sprite back down on its own.
			onEnd(target) { this.add('-end', target, 'Leap', '[silent]'); },
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "User jumps into the air, dodging most incoming moves []; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball",
		shortDesc: "User jumps into the air, dodging most incoming moves [same effect as Fly]; AIRBORNE: This move fails under the effects of Gravity or Smackdown, or if user is holding an iron Ball",
		target: "self",
	},
	leechseed: {
		num: 73,
		accuracy: 100,
		basePower: 0,
		type: "Grass",
		category: "Status",
		name: "Leech Seed",
		pp: 12,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		volatileStatus: 'leechseed',
		condition: {
			onStart(target) { this.add('-start', target, 'move: Leech Seed'); },
			onResidualOrder: 6,
			onResidualSubOrder: 2,
			onResidual(pokemon) {
				const target = this.getAtSlot(pokemon.volatiles['leechseed'].sourceSlot);
				if (!target || target.fainted || target.hp <= 0) {
					this.debug('Nothing to leech into');
					return;
				}
				const damage = this.damage(pokemon.baseMaxhp / 8, pokemon, target);
				if (damage) { this.heal(damage, target, pokemon); }
			},
		},
		onTryImmunity(target) { return !target.hasType('Grass'); },
		secondary: null,
		target: "normal",
	},
	leer: {
		num: 43,
		accuracy: 100,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Leer",
		pp: 30,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		boosts: {def: -1,},
		secondary: null,
		target: "allAdjacentFoes",
	},
	lifedew: {
		num: 791,
		accuracy: true,
		basePower: 0,
		type: "Water",
		category: "Status",
		name: "Life Dew",
		pp: 12,
		priority: 0,
		flags: { magic: 1, infusible: 1, snatch: 1, heal: 1, bypasssub: 1 },
		onHit(target, source, move) {
			if (target.status === 'brn') {
				target.cureStatus();
				this.add('-curestatus', target, 'brn', '[from] move: Life Dew');
			}
		},
		heal: [1, 4],
		secondary: null,
		desc: "Cures user and ally of Burn, then heals 1/4HP. MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "Cures user and ally of Burn, then heals 1/4HP; MAGIC",
		target: "allies",
	},
	lightscreen: {
		num: 113,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Light Screen",
		pp: 6,
		priority: 0,
		flags: { light: 1, snatch: 1, metronome: 1 },
		sideCondition: 'lightscreen',
		condition: {
			duration: 5,
			durationCallback(target, source, effect) {
				if (source?.hasItem('lightclay')) { return 8; }
				return 5;
			},
			onAnyModifyDamage(damage, source, target, move) {
				if (target !== source && this.effectState.target.hasAlly(target) && this.getCategory(move) === 'Special') {
					if (!target.getMoveHitData(move).crit && !move.infiltrates) {
						this.debug('Light Screen weaken');
						if (this.activePerHalf > 1) return this.chainModify([2732, 4096]);
						return this.chainModify(0.5);
					}
				}
			},
			onSideStart(side) { this.add('-sidestart', side, 'move: Light Screen'); },
			onSideResidualOrder: 26,
			onSideResidualSubOrder: 2,
			onSideEnd(side) { this.add('-sideend', side, 'move: Light Screen'); },
		},
		secondary: null,
		ignoreImmunity: true,
		target: "allySide",
	},
	liquify: {
		num: 12033,
		accuracy: true,
		basePower: 0,
		type: "Water",
		category: "Status",
		name: "Liquify",
		pp: 20,
		priority: 2,
		guardActionCD: 1,
		flags: {metronome: 1 },
		onHit(target) { target.addVolatile('liquify'); },
		condition: {
			onStart(pokemon) {
				this.add('-start', pokemon, 'move: Liquify');
				this.add('-message', `${pokemon.name} spread its body thin!`);
			},
			onSourceModifyDamage(damage, target, source, effect) { if (effect && effect.effectType === 'Move') {return this.chainModify(0.5);} },
			onResidualOrder: 6,
			onResidualPriority: 9,
			onResidual(pokemon) { 
				this.heal(pokemon.baseMaxhp / 3, pokemon, pokemon); 
				pokemon.removeVolatile('liquify');
			},
			onEnd(target) { this.add('-end', target, 'Liquify'); },
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "+2 priority. Halves damage taken for the rest of the turn. At end of turn: heal 1/3HP",
		shortDesc: "+2 priority. Halves damage taken till end of turn, then heal 1/3HP",
		target: "self",
	},
	lockon: {
		num: 199,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Lock-On",
		pp: 12,
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onTryHit(target, source) { if (source.volatiles['lockon']) return false; },
		onHit(target, source) {
			source.addVolatile('lockon', target);
			this.add('-activate', source, 'move: Lock-On', `[of] ${target}`);
		},
		condition: {
			noCopy: true, // doesn't get copied by Baton Pass
			duration: 5,
			onSourceInvulnerabilityPriority: 1,
			onSourceInvulnerability(target, source, move) { if (move && source === this.effectState.target && target === this.effectState.source) return 0; },
			onSourceAccuracy(accuracy, target, source, move) { if (move && source === this.effectState.target && target === this.effectState.source) return true; },
		},
		secondary: null,
		desc: "User's moves will not miss the target for 5 turns",
		shortDesc: "User's moves will not miss the target for 5 turns",
		target: "normal",
	},
	lovelykiss: {
		num: 142,
		accuracy: 85,
		basePower: 0,
		type: "Normal",
		type2: "Fairy",
		category: "Status",
		name: "Lovely Kiss",
		pp: 16,
		priority: 0,
		flags: { contact: 1, protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		status: 'drowsy',
		secondary: null,
		desc: "Makes target Drowsy",
		shortDesc: "Makes target Drowsy",
		target: "normal",
	},
	lunaralignment: {
		num: 12034,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		type2: "Rock",
		category: "Status",
		name: "Lunar Alignment",
		pp: 12,
		priority: 0,
		flags: { lunar: 1, metronome: 1 },
		weather: 'eclipse',
		onTryMove(attacker, defender, move) {
			if (attacker.removeVolatile(move.id)) { return; }
			this.add('-prepare', attacker, move.name);
			if (['sunnyday', 'desolateland'].includes(attacker.effectiveWeather())) {
				this.attrLastMove('[still]');
				this.addMove('-anim', attacker, move.name, defender);
				return;
			}
			if (!this.runEvent('ChargeMove', attacker, defender, move)) { return; }
			attacker.addVolatile('twoturnmove', defender);
			return null;
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "Charges turn 1. Sets Eclipse Turn 2",
		shortDesc: "Charges turn 1. Sets Eclipse Turn 2",
		target: "all",
	},
	lunarblessing: {
		num: 849,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Lunar Blessing",
		pp: 12,
		priority: 0,
		flags: { heal: 1, light: 1, lunar: 1, snatch: 1, metronome: 1, nosketch: 1, },
		onHit(pokemon) {
			const success = !!this.heal(this.modify(pokemon.maxhp, 0.25));
			return pokemon.cureStatus() || success;
		},
		secondary: null,
		target: "allies",
	},
	lunardance: {
		num: 461,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Lunar Dance",
		pp: 12,
		priority: 0,
		flags: { dance: 1, heal: 1, lunar: 1, snatch: 1, metronome: 1, nosketch: 1, },
		onTryHit(source) {
			if (!this.canSwitch(source.side)) {
				this.attrLastMove('[still]');
				this.add('-fail', source);
				return this.NOT_FAIL;
			}
		},
		selfdestruct: "ifHit",
		slotCondition: 'lunardance',
		condition: {
			onSwitchIn(target) { this.singleEvent('Swap', this.effect, this.effectState, target); },
			onSwap(target) {
				if (
					!target.fainted && (
						target.hp < target.maxhp ||
						target.status ||
						target.moveSlots.some(moveSlot => moveSlot.pp < moveSlot.maxpp)
					)
				) {
					target.heal(target.maxhp);
					target.clearStatus();
					for (const moveSlot of target.moveSlots) { moveSlot.pp = moveSlot.maxpp; }
					this.add('-heal', target, target.getHealth, '[from] move: Lunar Dance');
					target.side.removeSlotCondition(target, 'lunardance');
				}
			},
		},
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	magiccoat: {
		num: 277,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Magic Coat",
		pp: 16,
		priority: 4,
		guardActionCD: 2,
		flags: { light: 1, magic: 1, metronome: 1 },
		volatileStatus: 'magiccoat',
		condition: {
			duration: 1,
			onStart(target, source, effect) {
				this.add('-singleturn', target, 'move: Magic Coat');
				if (effect?.effectType === 'Move') { this.effectState.pranksterBoosted = effect.pranksterBoosted; }
			},
			onTryHitPriority: 2,
			onTryHit(target, source, move) {
				if (target === source || move.hasBounced || (!move.flags['reflectable'] && !move.flags['light']) || target.isSemiInvulnerable()) { return; }
				const newMove = this.dex.getActiveMove(move.id);
				newMove.hasBounced = true;
				newMove.pranksterBoosted = false;
				newMove.ignoreImmunityBreaking = true;
				this.actions.useMove(newMove, target, { target: source });
				return null;
			},
			onAllyTryHitPriority: 2,
			onAllyTryHit(target, source, move) {
				const holder = this.effectState.target;
				if (!holder || target === holder || source.side === holder.side || move.hasBounced || (!move.flags['reflectable'] && !move.flags['light']) || target.isSemiInvulnerable()) { return; }
				const newMove = this.dex.getActiveMove(move.id);
				newMove.hasBounced = true;
				newMove.pranksterBoosted = false;
				newMove.ignoreImmunityBreaking = true;
				this.actions.useMove(newMove, holder, { target: source });
				return null;
			},
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "+4 priority. Reflects Light moves, and certain Status moves that target user or ally. MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "+4 priority. Reflects Light moves, and certain Status moves that target user or ally; MAGIC",
		target: "self",
	},
	magicpowder: {
		num: 750,
		accuracy: 100,
		basePower: 0,
		type: "Fairy",
		category: "Status",
		name: "Magic Powder",
		pp: 20,
		priority: 0,
		flags: { magic: 1, infusible: 1, protect: 1, reflectable: 1, mirror: 1, allyanim: 1, metronome: 1, powder: 1 },
		onHit(target, source, move) {
			if (target.side.getSideCondition('silverdust')) {
				this.add('-fail', source);
				this.add('-activate', target, 'move: Silver Dust');
				return null;
			}
			return target.side.addSideCondition('magicdust', source, move);
		},
		secondary: null,
		desc: "Applies Magic Dust to target, removing their type immunities for 3 turns. Also extends the duration of Misty Terrain by 2 turns, every turn Magic Dust is active. MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "Applies Magic Dust to target, removing their type immunities for 3 turns. Also extends the duration of Misty Terrain by 2 turns, every turn Magic Dust is active. MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		target: "allAdjacentFoes",
	},
	magicroom: {
		num: 478,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Magic Room",
		pp: 16,
		priority: 0,
		flags: { mirror: 1, metronome: 1 },
		pseudoWeather: 'magicroom',
		condition: {
			duration: 5,
			durationCallback(source, effect) { return 5; },
			onFieldStart(target, source) {
				this.add('-fieldstart', 'move: Magic Room', `[of] ${source}`);
				for (const mon of this.getAllActive()) { this.singleEvent('End', mon.getItem(), mon.itemState, mon); }
			},
			onFieldRestart(target, source) { this.field.removePseudoWeather('magicroom'); },
			// Item suppression implemented in Pokemon.ignoringItem() within sim/pokemon.js
			onFieldResidualOrder: 27,
			onFieldResidualSubOrder: 6,
			onFieldEnd() { this.add('-fieldend', 'move: Magic Room', '[of] ' + this.effectState.source); },
		},
		secondary: null,
		ignoreImmunity: true,
		target: "all",
	},
	magneticflux: {
		num: 602,
		accuracy: true,
		basePower: 0,
		type: "Electric",
		category: "Status",
		name: "Magnetic Flux",
		pp: 20,
		priority: 0,
		flags: { snatch: 1, distance: 1, bypasssub: 1, metronome: 1 },
		onHitSide(side, source, move) {
			const targets = side.allies().filter(ally => (ally.hasAbility(['plus', 'minus']) && (!ally.volatiles['maxguard'] || this.runEvent('TryHit', ally, source, move))));
			if (!targets.length) return false;
			let didSomething = false;
			for (const target of targets) { didSomething = this.boost({ def: 1, spd: 1 }, target, source, move, false, true) || didSomething; }
			return didSomething;
		},
		secondary: null,
		target: "allySide",
	},
	magnetrise: {
		num: 393,
		accuracy: true,
		basePower: 0,
		type: "Electric",
		category: "Status",
		name: "Magnet Rise",
		pp: 16,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		onHit(target, source, move) {
			// The magnetrise pseudo-weather's own onFieldStart (data/conditions.ts) already sends
			// its own -fieldstart - a second one here duplicated the message on every use.
			this.field.addPseudoWeather('magnetrise', source, move);
		},
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	matblock: {
		num: 561,
		accuracy: true,
		basePower: 0,
		type: "Fighting",
		category: "Status",
		name: "Mat Block",
		pp: 6,
		priority: 0,
		guardActionCD: 2,
		flags: { cantusetwice: 1, failinstruct: 1, snatch: 1, nonsky: 1, noassist: 1, failcopycat: 1 },
		stallingMove: true,
		sideCondition: 'matblock',
		condition: {
			duration: 1,
			onSideStart(target, source) { this.add('-singleturn', source, 'Mat Block'); },
			onTryHitPriority: 3,
			onTryHit(target, source, move) {
				if (!move.flags['protect']) { return; }
				if (move && (move.target === 'self' || move.category === 'Status')) return;
				this.add('-activate', target, 'move: Mat Block', move.name);
				const lockedmove = source.getVolatile('lockedmove');
				if (lockedmove) { if (source.volatiles['lockedmove'].duration === 2) { delete source.volatiles['lockedmove']; } }
				if (move.pierce) {
					target.getMoveHitData(move).pierced = move.pierce;
					return;
				}
				return this.NOT_FAIL;
			},
		},
		secondary: null,
		desc: "Protects user and ally. Cannot use twice in a row",
		shortDesc: "Protects user and ally. Cannot use twice in a row",
		target: "allySide",
	},
	meanlook: {
		num: 212,
		accuracy: true,
		basePower: 0,
		type: "Dark",
		category: "Status",
		name: "Mean Look",
		pp: 6,
		priority: 0,
		flags: { reflectable: 1, mirror: 1, metronome: 1 },
		onHit(target, source, move) { return target.addVolatile('trapped', source, move, 'trapper'); },
		secondary: null,
		target: "normal",
	},
	meditate: {
		num: 96,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Meditate",
		pp: 20,
		priority: 5,
		guardActionCD: 1,
		flags: { snatch: 1, metronome: 1 },
		boosts: {atk: 1, crit: 1},
		self: { volatileStatus: 'meditate' },
		condition: {
			duration: 1,
			onStart(target, source, effect) {
				this.add('-singleturn', target, 'move: Meditate');
				this.effectState.wasHit = false;
			},
			onModifyAccuracyPriority: -1,
			onModifyAccuracy(accuracy) {
				if (typeof accuracy !== 'number') return;
				return this.chainModify(0.5);
			},
			onHit(target, source, move) {
				if (move?.category !== 'Status') {
					this.effectState.wasHit = true;
					this.add('-message', `${target.name}'s zen was broken!`);
					target.removeVolatile('meditate');
				}
			},
			onEnd(target) { if (!this.effectState.wasHit) { this.boost({atk: 1, crit: 1}, target, target); } },
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "+5 priority. At start of turn, user meditates, increasing evasion 50% until hit, boosting user's Attack and Crit Ratio. If user wasn't hit: At end of turn, trigger the boost again.",
		shortDesc: "+5 priority. Meditate, then +1 Atk and +2 Crit. If not hit, boost again",
		target: "self",
	},
	mefirst: {
		num: 382,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Me First",
		pp: 20,
		priority: 0,
		flags: { protect: 1, bypasssub: 1, failencore: 1, failmefirst: 1, nosleeptalk: 1, noassist: 1, failcopycat: 1, failmimic: 1, failinstruct: 1, },
		onTryHit(target, pokemon) {
			const action = this.queue.willMove(target);
			if (!action) return false;
			const move = this.dex.getActiveMove(action.move.id);
			if (target.volatiles['mustrecharge']) return false;
			if (move.category === 'Status' || move.flags['failmefirst']) return false;
			pokemon.addVolatile('mefirst');
			this.actions.useMove(move, pokemon, { target });
			return null;
		},
		condition: {
			duration: 1,
			onBasePowerPriority: 12,
			onBasePower(basePower) { return this.chainModify(1.5); },
		},
		callsMove: true,
		secondary: null,
		target: "adjacentFoe",
	},
	memento: {
		num: 262,
		accuracy: 100,
		basePower: 0,
		type: "Dark",
		category: "Status",
		name: "Memento",
		pp: 6,
		priority: 0,
		flags: { magic: 1, protect: 1, mirror: 1, metronome: 1 },
		boosts: {atk: -2, spa: -2,},
		selfdestruct: "ifHit",
		secondary: null,
		desc: "User faints, then lowers target's Attack and Special Attack [-2 stages]. MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "User faints, then lowers target's Attack and Special Attack [-2 stages]; MAGIC",
		target: "normal",
	},
	metalsound: {
		num: 319,
		accuracy: 85,
		basePower: 0,
		type: "Steel",
		category: "Status",
		name: "Metal Sound",
		pp: 40,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, sound: 1, bypasssub: 1, allyanim: 1, metronome: 1 },
		boosts: {spd: -2,},
		secondary: null,
		desc: "Lowers target's Special Defense [-2 stages]; SOUND: This move bypasses substitutes",
		shortDesc: "Lowers target's Special Defense [-2 stages]; SOUND",
		target: "normal",
	},
	metronome: {
		num: 118,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Metronome",
		pp: 32,
		priority: 0,
		flags: { magic: 1, failencore: 1, nosleeptalk: 1, noassist: 1, failcopycat: 1, failmimic: 1, },
		onHit(pokemon) {
			const moves = this.dex.moves.all().filter(move => ((!move.isNonstandard || move.isNonstandard === 'Unobtainable') && move.flags['metronome']));
			let randomMove = '';
			if (moves.length) {
				moves.sort((a, b) => a.num - b.num);
				randomMove = this.sample(moves).id;
			}
			if (!randomMove) return false;
			const move = this.dex.getActiveMove(randomMove);
			move.flags['magic'] = 1;
			this.actions.useMove(move, pokemon);
		},
		callsMove: true,
		secondary: null,
		ignoreImmunity: true,
		desc: "Calls a random move. The move called has the Magic flag added to it. MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "Calls a random move. The move called has the Magic flag added to it",
		target: "self",
	},
	milkdrink: {
		num: 208,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Milk Drink",
		pp: 16,
		priority: 0,
		flags: { snatch: 1, heal: 1, metronome: 1, nosketch: 1, },
		heal: [1, 2],
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	mimic: {
		num: 102,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Mimic",
		pp: 16,
		priority: 0,
		flags: { protect: 1, bypasssub: 1, allyanim: 1, failencore: 1, nosleeptalk: 1, noassist: 1, failcopycat: 1, failmimic: 1, failinstruct: 1, },
		onHit(target, source) {
			const move = target.lastMove;
			if (source.transformed || !move || move.flags['failmimic'] || source.moves.includes(move.id)) { return false; }
			const mimicIndex = source.moves.indexOf('mimic');
			if (mimicIndex < 0) return false;
			source.moveSlots[mimicIndex] = {
				move: move.name,
				id: move.id,
				pp: move.pp,
				maxpp: move.pp,
				target: move.target,
				disabled: false,
				used: false,
				virtual: true,
			};
			this.add('-start', source, 'Mimic', move.name);
		},
		secondary: null,
		target: "normal",
	},
	mirrorcoat: {
		num: 243,
		accuracy: 100,
		basePower: 0,
		damageCallback(pokemon) {
			if (!pokemon.volatiles['mirrorcoat']) return 0;
			return pokemon.volatiles['mirrorcoat'].damage || 1;
		},
		type: "Psychic",
		category: "Status",
		name: "Mirror Coat",
		pp: 20,
		priority: -5,
		flags: { light: 1, protect: 1, failmefirst: 1, noassist: 1 },
		beforeTurnCallback(pokemon) { pokemon.addVolatile('mirrorcoat'); },
		onTry(source) {
			if (!source.volatiles['mirrorcoat']) return false;
			if (source.volatiles['mirrorcoat'].slot === null) return false;
		},
		condition: {
			duration: 1,
			noCopy: true,
			onStart(target, source, move) {
				this.effectState.slot = null;
				this.effectState.damage = 0;
			},
			onRedirectTargetPriority: -1,
			onRedirectTarget(target, source, source2, move) {
				if (move.id !== 'mirrorcoat') return;
				if (source !== this.effectState.target || !this.effectState.slot) return;
				return this.getAtSlot(this.effectState.slot);
			},
			onDamagingHit(damage, target, source, move) {
				if (!source.isAlly(target) && (this.getCategory(move) === 'Special' || move.flags['light'])) {
					this.effectState.slot = source.getSlot();
					this.effectState.damage = 2 * damage;
				}
			},
		},
		secondary: null,
		desc: "-5 priority. If hit by a Special or Light move, return 2x the damage",
		shortDesc: "-5 priority. If hit by a Special or Light move, return 2x the damage",
		target: "scripted",
	},
	mirrorshield: {
		num: 12024,
		accuracy: true,
		basePower: 0,
		type: "Ice",
		category: "Status",
		name: "Mirror Shield",
		pp: 6,
		priority: 4,
		guardActionCD: 2,
		flags: { noassist: 1, failcopycat: 1 },
		stallingMove: true,
		volatileStatus: 'mirrorshield',
		onPrepareHit(pokemon) { return !!this.queue.willAct() && this.runEvent('StallMove', pokemon); },
		onHit(pokemon) { pokemon.addVolatile('stall'); },
		condition: {
			duration: 1,
			onStart(target) { this.add('-singleturn', target, 'Mirror Shield'); },
			onTryHitPriority: 3,
			onTryHit(target, source, move) {
				if (!move.flags['protect']) { return; }
					if ((move.flags['beam'] || move.flags['light']) && !move.pierce) {
					this.add('-message', `${target.name}'s Mirror Shield reflected the attack!`);
					const newMove = this.dex.getActiveMove(move.id);
					newMove.hasBounced = true;
					newMove.pranksterBoosted = false;
					this.actions.useMove(newMove, target, { target: source });
					const lockedmove = source.getVolatile('lockedmove');
					if (lockedmove) { if (source.volatiles['lockedmove'].duration === 2) { delete source.volatiles['lockedmove']; } }
					return this.NOT_FAIL;
				}
				if (move.smartTarget) { move.smartTarget = false; } 
				else { this.add('-activate', target, 'move: Mirror Shield'); }
				const lockedmove = source.getVolatile('lockedmove');
				if (lockedmove) { if (source.volatiles['lockedmove'].duration === 2) { delete source.volatiles['lockedmove']; } }
				if (move.pierce) {
					target.getMoveHitData(move).pierced = move.pierce;
					return;
				}
				return this.NOT_FAIL;
			},
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "+4 priority. Protects user. If hit by a Beam or Light move: Reflect it back to the attacker",
		shortDesc: "+4 priority. Protects user. If hit by a Beam or Light move: Reflect it back to the attacker",
		target: "self",
	},
	mist: {
		num: 54,
		accuracy: true,
		basePower: 0,
		type: "Ice",
		category: "Status",
		name: "Mist",
		pp: 30,
		priority: 0,
		flags: { magic: 1, infusible: 1, snatch: 1, metronome: 1 },
		sideCondition: 'mist',
		condition: {
			duration: 5,
			onTryBoost(boost, target, source, effect) {
				if (effect.effectType === 'Move' && effect.infiltrates && !target.isAlly(source)) return;
				if (source && target !== source) {
					let showMsg = false;
					for (const i in boost) {
						if (boost[i as BoostID]! < 0) {
							delete boost[i as BoostID];
							showMsg = true;
						}
					}
					if (showMsg && !(effect as ActiveMove).secondaries) { this.add('-activate', target, 'move: Mist'); }
				}
			},
			onSideStart(side) { this.add('-sidestart', side, 'Mist'); },
			onSideResidualOrder: 26,
			onSideResidualSubOrder: 4,
			onSideEnd(side) { this.add('-sideend', side, 'Mist'); },
		},
		secondary: null,
		desc: "User's stats cannot be changed for 5 turns; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "User's stats cannot be changed for 5 turns; MAGIC: Ignores Tera, reduced STAB, type immunities become resistances (neutral w/ Magic Dust)",
		target: "allySide",
	},
	mistyterrain: {
		num: 581,
		accuracy: true,
		basePower: 0,
		type: "Fairy",
		category: "Status",
		name: "Misty Terrain",
		pp: 16,
		priority: 0,
		flags: { nonsky: 1, metronome: 1 },
		terrain: 'mistyterrain',
		condition: {
			effectType: 'Terrain',
			duration: 5,
			durationCallback(source, effect) {
				if (source?.hasItem('terrainextender')) { return 8; }
				return 5;
			},
			onSetStatus(status, target, source, effect) {
				if (!target.isGrounded() || target.isSemiInvulnerable()) return;
				if (effect && (effect as Move).status) { this.add('-activate', target, 'move: Misty Terrain'); }
				return false;
			},
			onTryAddVolatile(status, target, source, effect) {
				if (!target.isGrounded() || target.isSemiInvulnerable()) return;
				if (status.id === 'confusion') {
					if (effect.effectType === 'Move' && !effect.secondaries) this.add('-activate', target, 'move: Misty Terrain');
					return null;
				}
			},
			onBasePowerPriority: 6,
			onBasePower(basePower, attacker, defender, move) {
				if (move.type === 'Dragon' && defender.isGrounded() && !defender.isSemiInvulnerable()) { this.debug('misty terrain weaken');
					return this.chainModify(0.5);
				}
			},
			onFieldStart(field, source, effect) {
				if (effect?.effectType === 'Ability') { this.add('-fieldstart', 'move: Misty Terrain', '[from] ability: ' + effect.name, `[of] ${source}`); } 
				else { this.add('-fieldstart', 'move: Misty Terrain'); }
			},
			onFieldResidualOrder: 27,
			onFieldResidualSubOrder: 7,
			onFieldEnd() { this.add('-fieldend', 'Misty Terrain'); },
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "Sets Misty Terrain for 4 turns [11 with Terrain Extender]",
		shortDesc: "Sets Misty Terrain for 4 turns [11 with Terrain Extender]",
		target: "all",
	},
	moonlight: {
		num: 236,
		accuracy: true,
		basePower: 0,
		type: "Fairy",
		category: "Status",
		name: "Moonlight",
		pp: 12,
		priority: 0,
		flags: { heal: 1, light: 1, lunar: 1, snatch: 1, metronome: 1 },
		onHit(pokemon) {
			let factor = 0.5;
			switch (pokemon.effectiveWeather()) {
				case 'sunnyday':
				case 'desolateland':
					factor = 0.667;
					break;
				case 'raindance':
				case 'primordialsea':
				case 'sandstorm':
				case 'hail':
				case 'snowscape':
					factor = 0.25;
					break;
			}
			const success = !!this.heal(this.modify(pokemon.maxhp, factor));
			if (!success) { 
				this.add('-fail', pokemon, 'heal');
				return this.NOT_FAIL;
			}
			return success;
		},
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	morningsun: {
		num: 234,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Morning Sun",
		pp: 8,
		priority: 0,
		flags: { heal: 1, light: 1, solar: 1, snatch: 1, metronome: 1 },
		onHit(pokemon) {
			let factor = 0.5;
			switch (pokemon.effectiveWeather()) {
			case 'sunnyday':
			case 'desolateland':
				factor = 0.667;
				break;
			case 'raindance':
			case 'primordialsea':
			case 'sandstorm':
			case 'hail':
			case 'snowscape':
				factor = 0.25;
				break;
			}
			const success = !!this.heal(this.modify(pokemon.maxhp, factor));
			if (!success) { this.add('-fail', pokemon, 'heal');
				return this.NOT_FAIL;
			}
			return success;
		},
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	nastyplot: {
		num: 417,
		accuracy: true,
		basePower: 0,
		type: "Dark",
		category: "Status",
		name: "Nasty Plot",
		pp: 12,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		boosts: {spa: 2,},
		secondary: null,
		desc: "Boosts user's Special Attack [+2 stages]",
		shortDesc: "+2 Sp.ATK: User",
		target: "self",
	},
	naturepower: {
		num: 267,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Nature Power",
		pp: 20,
		priority: 0,
		flags: { failencore: 1, nosleeptalk: 1, noassist: 1, failcopycat: 1, failmimic: 1, },
		onTryHit(target, pokemon) {
			let move = 'triattack';
			if (this.field.isTerrain('electricterrain')) 
				{ move = 'thunderbolt'; } 
			else if (this.field.isTerrain('grassyterrain')) 
				{ move = 'energyball'; } 
			else if (this.field.isTerrain('mistyterrain')) 
				{ move = 'mistball'; } 
			else if (this.field.isTerrain('psychicterrain')) 
				{ move = 'psychic'; }
			else if (this.field.isTerrain('toxicterrain')) 
				{ move = 'sludgebomb'; }
			this.actions.useMove(move, pokemon, { target });
			return null;
		},
		callsMove: true,
		secondary: null,
		desc: "Attack depends on terrain. [None: Tri-Attack, Electric: Thunderbolt, Grassy: Energy Ball, Misty: Mist Ball, Psychic: Psychic, Toxic: Sludge Bomb]",
		shortDesc: "Attack depends on terrain. [None: Tri-Attack, Electric: Thunderbolt, Grassy: Energy Ball, Misty: Mist Ball, Psychic: Psychic, Toxic: Sludge Bomb]",
		target: "normal",
	},
	nightmare: {
		num: 171,
		accuracy: true,
		basePower: 0,
		type: "Ghost",
		category: "Status",
		name: "Nightmare",
		pp: 12,
		priority: 0,
		flags: { magic: 1, protect: 1, mirror: 1, metronome: 1 },
		onTryHit(target) {
			if (target.status === 'drowsy') {
				target.cureStatus();
				target.setStatus('slp');
			}
		},
		volatileStatus: 'nightmare',
		condition: {
			noCopy: true,
			onStart(pokemon) {
				if (pokemon.status !== 'slp' && !pokemon.hasAbility('comatose') && !pokemon.hasAbility('dreamer')) { return false; }
				this.add('-start', pokemon, 'Nightmare');
			},
			onResidualOrder: 10,
			onResidualSubOrder: 1,
			onResidual(pokemon) {
				// Re-check every turn, not just at onStart - a Comatose/Dreamer holder has no real
				// 'slp' status to ever naturally end this via cureStatus/clearStatus, so losing the
				// ability (Skill Swap, Worry Seed, Gastro Acid, Neutralizing Gas...) needs to end it
				// here instead, same as actually waking up would.
				if (pokemon.status !== 'slp' && !pokemon.hasAbility('comatose') && !pokemon.hasAbility('dreamer')) {
					pokemon.removeVolatile('nightmare');
					return;
				}
				this.damage(pokemon.baseMaxhp / 4);
			},
			onEnd(pokemon) { if (pokemon.status !== 'slp' && !pokemon.hasAbility('comatose') && !pokemon.hasAbility('dreamer')) { pokemon.trySetStatus('fear', pokemon); } },
		},
		secondary: null,
		desc: "Fails unless target is Asleep or Drowsy. If target is Drowsy, they fall Asleep immediately. Deals 1/4HP until they wake up. When awoken, they are Feared; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "Fails unless target is Asleep or Drowsy. If target is Drowsy, they fall Asleep immediately. Deals 1/4HP until they wake up. When awoken, they are Feared; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		target: "allAdjacent",
	},
	noretreat: {
		num: 748,
		accuracy: true,
		basePower: 0,
		type: "Fighting",
		category: "Status",
		name: "No Retreat",
		pp: 6,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		volatileStatus: 'noretreat',
		onTry(source, target, move) {
			if (source.volatiles['noretreat']) return false;
			if (source.volatiles['trapped']) { delete move.volatileStatus; }
		},
		condition: {
			onStart(pokemon) { this.add('-start', pokemon, 'move: No Retreat'); },
			onTrapPokemon(pokemon) { pokemon.tryTrap(); },
		},
		boosts: {atk: 1, def: 1, spa: 1, spd: 1, spe: 1,},
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	painsplit: {
		num: 220,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Pain Split",
		pp: 20,
		priority: 0,
		flags: { protect: 1, mirror: 1, allyanim: 1, metronome: 1 },
		onHit(target, pokemon) {
			const targetHP = target.getUndynamaxedHP();
			const averagehp = Math.floor((targetHP + pokemon.hp) / 2) || 1;
			const targetChange = targetHP - averagehp;
			target.sethp(target.hp - targetChange);
			this.add('-sethp', target, target.getHealth, '[from] move: Pain Split', '[silent]');
			pokemon.sethp(averagehp);
			this.add('-sethp', pokemon, pokemon.getHealth, '[from] move: Pain Split');
		},
		secondary: null,
		target: "normal",
	},
	paralyticagent: {
		num: 12035,
		accuracy: 95,
		basePower: 0,
		type: "Poison",
		category: "Status",
		name: "Paralytic Agent",
		pp: 12,
		priority: 0,
		guardActionCD: 3,
		flags: { contact: 1, protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		status: 'par',
		ignoreImmunity: false,
		secondary: null,
		desc: "Paralyzes the target.",
		shortDesc: "Paralyzes the target.",
		target: "normal",
	},
	partingshot: {
		num: 575,
		accuracy: 100,
		basePower: 0,
		type: "Dark",
		category: "Status",
		name: "Parting Shot",
		pp: 20,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, sound: 1, bypasssub: 1, metronome: 1 },
		onHit(target, source, move) {
			const success = this.boost({ atk: -1, spa: -1 }, target, source);
			if (!success && !target.hasAbility('mirrorarmor')) {
				delete move.selfSwitch;
			}
		},
		selfSwitch: true,
		secondary: null,
		desc: "Lowers target's Attack and Special Attack [-1 stage], then user switches out; SOUND: This move bypasses substitutes",
		shortDesc: "Lowers target's Attack and Special Attack [-1 stage], then user switches out; SOUND",
		target: "normal",
	},
	perishsong: {
		num: 195,
		accuracy: true,
		basePower: 0,
		type: "Ghost",
		category: "Status",
		name: "Perish Song",
		pp: 6,
		priority: 0,
		flags: { magic: 1, sound: 1, distance: 1, bypasssub: 1, metronome: 1 },
		onHitField(target, source, move) {
			let result = false;
			let message = false;
			for (const pokemon of this.getAllActive()) {
				if (this.runEvent('Invulnerability', pokemon, source, move) === false) {
					this.add('-miss', source, pokemon);
					result = true;
				} else if (this.runEvent('TryHit', pokemon, source, move) === null) {
					result = true;
				} else if (!pokemon.volatiles['perishsong']) {
					pokemon.addVolatile('perishsong');
					this.add('-start', pokemon, 'perish3', '[silent]');
					result = true;
					message = true;
				}
			}
			if (!result) return false;
			if (message) this.add('-fieldactivate', 'move: Perish Song');
		},
		condition: {
			duration: 4,
			onEnd(target) {
				this.add('-start', target, 'perish0');
				target.faint();
			},
			onResidualOrder: 24,
			onResidual(pokemon) {
				const duration = pokemon.volatiles['perishsong'].duration;
				this.add('-start', pokemon, `perish${duration}`);
			},
		},
		secondary: null,
		desc: "After 4 turns, all pokemon that hear the song perish; SOUND: This move bypasses substitutes; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "After 4 turns, all pokemon that hear the song perish; SOUND, MAGIC",
		target: "all",
	},
	playnice: {
		num: 589,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Play Nice",
		pp: 20,
		priority: 0,
		flags: { reflectable: 1, mirror: 1, bypasssub: 1, metronome: 1 },
		boosts: {atk: -1,},
		secondary: null,
		target: "normal",
	},
	poisongas: {
		num: 139,
		accuracy: 90,
		basePower: 0,
		type: "Poison",
		category: "Status",
		name: "Poison Gas",
		pp: 40,
		priority: 0,
		flags: { infusible: 1, protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		status: 'psn',
		secondary: null,
		target: "allAdjacentFoes",
	},
	poisonpowder: {
		num: 77,
		accuracy: 100,
		basePower: 0,
		type: "Poison",
		category: "Status",
		name: "Poison Powder",
		pp: 16,
		priority: 0,
		flags: { infusible: 1, protect: 1, reflectable: 1, mirror: 1, metronome: 1, powder: 1 },
		status: 'psn',
		secondary: null,
		target: "normal",
	},
	powershift: {
		num: 829,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		isNonstandard: "Unobtainable",
		name: "Power Shift",
		pp: 16,
		priority: 0,
		flags: { snatch: 1 },
		volatileStatus: 'powershift',
		condition: {
			onStart(pokemon) {
				this.add('-start', pokemon, 'Power Shift');
				const newatk = pokemon.storedStats.def;
				const newdef = pokemon.storedStats.atk;
				pokemon.storedStats.atk = newatk;
				pokemon.storedStats.def = newdef;
			},
			onCopy(pokemon) {
				const newatk = pokemon.storedStats.def;
				const newdef = pokemon.storedStats.atk;
				pokemon.storedStats.atk = newatk;
				pokemon.storedStats.def = newdef;
			},
			onEnd(pokemon) {
				this.add('-end', pokemon, 'Power Shift');
				const newatk = pokemon.storedStats.def;
				const newdef = pokemon.storedStats.atk;
				pokemon.storedStats.atk = newatk;
				pokemon.storedStats.def = newdef;
			},
			onRestart(pokemon) { pokemon.removeVolatile('Power Shift'); },
		},
		secondary: null,
		ignoreImmunity: true,
		target: "self",

	},
	powersplit: {
		num: 471,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Power Split",
		pp: 16,
		priority: 0,
		flags: { protect: 1, allyanim: 1, metronome: 1 },
		onHit(target, source) {
			const newatk = Math.floor((target.storedStats.atk + source.storedStats.atk) / 2);
			target.storedStats.atk = newatk;
			source.storedStats.atk = newatk;
			const newspa = Math.floor((target.storedStats.spa + source.storedStats.spa) / 2);
			target.storedStats.spa = newspa;
			source.storedStats.spa = newspa;
			this.add('-activate', source, 'move: Power Split', `[of] ${target}`);
		},
		secondary: null,
		target: "normal",
	},
	powerswap: {
		num: 384,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Power Swap",
		pp: 16,
		priority: 0,
		flags: { protect: 1, mirror: 1, bypasssub: 1, allyanim: 1, metronome: 1 },
		onHit(target, source) {
			const targetBoosts: SparseBoostsTable = {};
			const sourceBoosts: SparseBoostsTable = {};
			const atkSpa: BoostID[] = ['atk', 'spa'];
			for (const stat of atkSpa) {
				targetBoosts[stat] = target.boosts[stat];
				sourceBoosts[stat] = source.boosts[stat];
			}
			source.setBoost(targetBoosts);
			target.setBoost(sourceBoosts);
			this.add('-swapboost', source, target, 'atk, spa', '[from] move: Power Swap');
		},
		secondary: null,
		target: "normal",
	},
	powertrick: {
		num: 379,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Power Trick",
		pp: 16,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		volatileStatus: 'powertrick',
		condition: {
			onStart(pokemon) {
				this.add('-start', pokemon, 'Power Trick');
				const newatk = pokemon.storedStats.def;
				const newdef = pokemon.storedStats.atk;
				pokemon.storedStats.atk = newatk;
				pokemon.storedStats.def = newdef;
			},
			onCopy(pokemon) {
				const newatk = pokemon.storedStats.def;
				const newdef = pokemon.storedStats.atk;
				pokemon.storedStats.atk = newatk;
				pokemon.storedStats.def = newdef;
			},
			onEnd(pokemon) {
				this.add('-end', pokemon, 'Power Trick');
				const newatk = pokemon.storedStats.def;
				const newdef = pokemon.storedStats.atk;
				pokemon.storedStats.atk = newatk;
				pokemon.storedStats.def = newdef;
			},
			onRestart(pokemon) { pokemon.removeVolatile('Power Trick'); },
		},
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	protect: {
		num: 182,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		type2: "Psychic",
		category: "Status",
		name: "Protect",
		pp: 6,
		priority: 4,
		guardActionCD: 2,
		flags: { noassist: 1, failcopycat: 1 },
		stallingMove: true,
		volatileStatus: 'protect',
		onPrepareHit(pokemon) { return !!this.queue.willAct() && this.runEvent('StallMove', pokemon); },
		onHit(pokemon) { pokemon.addVolatile('stall'); },
		condition: {
			duration: 1,
			onStart(target) { this.add('-singleturn', target, 'Protect'); },
			onTryHitPriority: 3,
			onTryHit(target, source, move) {
				if (!move.flags['protect']) { return; }
				if (move.smartTarget) { move.smartTarget = false; } 
				else { this.add('-activate', target, 'move: Protect'); }
				const lockedmove = source.getVolatile('lockedmove');
				if (lockedmove) { if (source.volatiles['lockedmove'].duration === 2) { delete source.volatiles['lockedmove']; } }
				if (move.pierce) {
					target.getMoveHitData(move).pierced = move.pierce;
					return;
				}
				return this.NOT_FAIL;
			},
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "+4 priority. Protects user",
		shortDesc: "+4 priority. Protects user",
		target: "self",
	},
	psychicterrain: {
		num: 678,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Psychic Terrain",
		pp: 16,
		priority: 0,
		flags: { nonsky: 1, metronome: 1 },
		terrain: 'psychicterrain',
		condition: {
			effectType: 'Terrain',
			duration: 5,
			durationCallback(source, effect) {
				if (source?.hasItem('terrainextender')) { return 8; }
				return 5;
			},
			onTryHitPriority: 4,
			onTryHit(target, source, effect) {
				if (effect && (effect.priority <= 0.1 || effect.target === 'self')) { return; }
				if (target.isSemiInvulnerable() || target.isAlly(source)) return;
				if (!target.isGrounded()) {
					const baseMove = this.dex.moves.get(effect.id);
					if (baseMove.priority > 0) { this.hint("Psychic Terrain doesn't affect Pokémon immune to Ground"); }
					return;
				}
				this.add('-activate', target, 'move: Psychic Terrain');
				return null;
			},
			onBasePowerPriority: 6,
			onBasePower(basePower, attacker, defender, move) {
				if (move.type === 'Psychic' && attacker.isGrounded() && !attacker.isSemiInvulnerable()) { this.debug('psychic terrain boost');
					return this.chainModify([5325, 4096]);
				}
			},
			onFieldStart(field, source, effect) {
				if (effect?.effectType === 'Ability') { this.add('-fieldstart', 'move: Psychic Terrain', '[from] ability: ' + effect.name, `[of] ${source}`); } 
				else { this.add('-fieldstart', 'move: Psychic Terrain'); }
			},
			onFieldResidualOrder: 27,
			onFieldResidualSubOrder: 7,
			onFieldEnd() { this.add('-fieldend', 'move: Psychic Terrain'); },
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "Sets Psychic Terrain for 4 turns [11 with Terrain Extender]",
		shortDesc: "Sets Psychic Terrain for 4 turns [11 with Terrain Extender]",
		target: "all",
	},
	psychoshift: {
		num: 375,
		accuracy: 100,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Psycho Shift",
		pp: 16,
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onTryHit(target, source) { if (!source.status && !Object.keys(source.volatiles).length) { return false; } },
		onHit(target, source) {
			if (source.status) {
				target.trySetStatus(source.status, source);
				source.cureStatus();
			}
			for (const v in source.volatiles) {
				if (v === 'substitute') continue;
				target.addVolatile(v, source);
				source.removeVolatile(v);
			}
		},
		self: { onHit(pokemon) { pokemon.cureStatus(); }, },
		secondary: null,
		desc: "Cures user of its Status, and Volatile Status, then transfers them to the target",
		shortDesc: "Cures user of its Status, and Volatile Status, then transfers them to the target",
		target: "normal",
	},
	psychup: {
		num: 244,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Psych Up",
		pp: 16,
		priority: 0,
		flags: { bypasssub: 1, allyanim: 1, metronome: 1 },
		onHit(target, source) {
			for (const i in target.boosts) { source.boosts[i as BoostID] = target.boosts[i as BoostID]; }
			const volatilesToCopy = ['focusenergy', 'laserfocus'];
			for (const volatile of volatilesToCopy) source.removeVolatile(volatile);
			for (const volatile of volatilesToCopy) { if (target.volatiles[volatile]) { source.addVolatile(volatile); } }
			source.m.dragoncheer = target.m.dragoncheer || 0;
			this.add('-copyboost', source, target, '[from] move: Psych Up');
		},
		secondary: null,
		target: "normal",
	},
	purify: {
		num: 685,
		accuracy: true,
		basePower: 0,
		type: "Water",
		category: "Status",
		name: "Purify",
		pp: 20,
		priority: 0,
		flags: { protect: 1, reflectable: 1, heal: 1, metronome: 1 },
		onHit(target, source) {
			if (!target.cureStatus()) {
				this.add('-fail', source);
				this.attrLastMove('[still]');
				return this.NOT_FAIL;
			}
			this.heal(Math.ceil(source.maxhp * 0.5), source);
		},
		secondary: null,
		target: "normal",
	},
	quash: {
		num: 511,
		accuracy: 100,
		basePower: 0,
		type: "Dark",
		category: "Status",
		name: "Quash",
		pp: 24,
		priority: 0,
		flags: { protect: 1, mirror: 1 },
		onHit(target) {
			if (this.activePerHalf === 1) return false; // fails in singles
			const action = this.queue.willMove(target);
			if (!action) return false;
			action.order = 201;
			this.add('-activate', target, 'move: Quash');
		},
		secondary: null,
		target: "normal",
	},
	quickguard: {
		num: 501,
		accuracy: true,
		basePower: 0,
		type: "Fighting",
		category: "Status",
		name: "Quick Guard",
		pp: 24,
		priority: 4,
		flags: { snatch: 1 },
		sideCondition: 'quickguard',
		onTry() { return !!this.queue.willAct(); },
		onHitSide(side, source) { source.addVolatile('stall'); },
		condition: {
			duration: 1,
			onSideStart(target, source) { this.add('-singleturn', source, 'Quick Guard'); },
			onTryHitPriority: 4,
			onTryHit(target, source, move) {
				// Quick Guard blocks moves with positive priority, even those given boosts priority by Prankster or Gale Wings.
				// (e.g. it blocks 0 priority moves boosted by Prankster or Gale Wings; Quick Claw/Custap Berry do not count)
				if (move.priority <= 0.1) return;
				if (!move.flags['protect']) { return; }
				this.add('-activate', target, 'move: Quick Guard');
				const lockedmove = source.getVolatile('lockedmove');
				if (lockedmove) { if (source.volatiles['lockedmove'].duration === 2) { delete source.volatiles['lockedmove']; } }
				if (move.pierce) {
					target.getMoveHitData(move).pierced = move.pierce;
					return;
				}
				return this.NOT_FAIL;
			},
		},
		secondary: null,
		desc: "+4 priority. Protects user and ally from priority moves",
		shortDesc: "+4 priority. Protects user and ally from priority moves",
		target: "allySide",
	},
	quiverdance: {
		num: 483,
		accuracy: true,
		basePower: 0,
		type: "Bug",
		category: "Status",
		name: "Quiver Dance",
		pp: 20,
		priority: 0,
		flags: { snatch: 1, dance: 1, metronome: 1 },
		boosts: {spa: 1, spd: 1, spe: 1,},
		secondary: null,
		ignoreImmunity: true,
		desc: "Boosts user's Special Attack, Special Defense, and Speed [+2 stages]",
		shortDesc: "+2 Sp.ATK & Sp.DEF & SPE: User",
		target: "self",
	},
	ragepowder: {
		num: 476,
		accuracy: true,
		basePower: 0,
		type: "Bug",
		category: "Status",
		name: "Rage Powder",
		pp: 20,
		priority: 2,
		flags: { infusible: 1, noassist: 1, failcopycat: 1, powder: 1 },
		volatileStatus: 'ragepowder',
		onTry(source) { return this.activePerHalf > 1; },
		condition: {
			duration: 1,
			onStart(pokemon) { this.add('-singleturn', pokemon, 'move: Rage Powder'); },
			onFoeRedirectTargetPriority: 1,
			onFoeRedirectTarget(target, source, source2, move) {
				const ragePowderUser = this.effectState.target;
				if (ragePowderUser.isSkyDropped()) return;
				if (source.runStatusImmunity('powder') && this.validTarget(ragePowderUser, source, move.target)) {
					if (move.smartTarget) move.smartTarget = false;
					this.debug("Rage Powder redirected target of move");
					return ragePowderUser;
				}
			},
		},
		secondary: null,
		desc: "+2 priority. Foes are forced to target user till end of turn",
		shortDesc: "+2 priority. Foes are locked onto user till end of turn",
		target: "self",
	},
	rageroom: {
		num: 12020,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		type2: "Fighting",
		category: "Status",
		name: "Rage Room",
		pp: 8,
		priority: -1,
		flags: { mirror: 1, metronome: 1 },
		pseudoWeather: 'rageroom',
		secondary: null,
		ignoreImmunity: true,
		desc: "-1 priority. Sets Rage Room for 5 turns: status moves are blocked for both sides (Guard Actions are exempt).",
		shortDesc: "-1 priority. Sets Rage Room for 5 turns: blocks status moves (not Guard Actions)",
		target: "all",
	},
	raindance: {
		num: 240,
		accuracy: true,
		basePower: 0,
		type: "Water",
		category: "Status",
		name: "Rain Dance",
		pp: 6,
		priority: 0,
		flags: { metronome: 1 },
		weather: 'RainDance',
		secondary: null,
		ignoreImmunity: true,
		desc: "Sets Rain for 5 turns [8 with Damp Rock]",
		shortDesc: "Sets Rain for 5 turns [8 with Damp Rock]",
		target: "all",
	},
	reaperseal: {
		num: 12026,
		accuracy: true,
		basePower: 0,
		type: "Ghost",
		category: "Status",
		name: "Reaper Seal",
		pp: 6,
		priority: 0,
		flags: { aura: 1, magic: 1, protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		onHit(target, source, move) {
			this.directDamage(source.hp, source, source);
			this.boost({atk: -1, def: -1, spa: -1, spd: -1, spe: -1}, target, source, move);
		},
		secondary: null,
		desc: "User faints, then lowers target's Attack, Defense, Special Attack, Special Defense, and Speed [-1 stage]; MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "User faints, then omninerfs target [-1 stage]; MAGIC",
		target: "normal",
	},
	recover: {
		num: 105,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Recover",
		pp: 8,
		priority: 0,
		flags: { snatch: 1, heal: 1, metronome: 1 },
		heal: [1, 2],
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	recycle: {
		num: 278,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Recycle",
		pp: 12,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		onHit(pokemon, source, move) {
			if (pokemon.item || !pokemon.lastItem) return false;
			const item = pokemon.lastItem;
			pokemon.lastItem = '';
			this.add('-item', pokemon, this.dex.items.get(item), '[from] move: Recycle');
			pokemon.setItem(item, source, move);
		},
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	reflect: {
		num: 115,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Reflect",
		pp: 6,
		priority: 0,
		flags: { light: 1, snatch: 1, metronome: 1 },
		sideCondition: 'reflect',
		condition: {
			duration: 5,
			durationCallback(target, source, effect) {
				if (source?.hasItem('lightclay')) { return 8; }
				return 5;
			},
			onAnyModifyDamage(damage, source, target, move) {
				if (target !== source && this.effectState.target.hasAlly(target) && this.getCategory(move) === 'Physical') {
					if (!target.getMoveHitData(move).crit && !move.infiltrates) {
						this.debug('Reflect weaken');
						if (this.activePerHalf > 1) return this.chainModify([2732, 4096]);
						return this.chainModify(0.5);
					}
				}
			},
			onSideStart(side) { this.add('-sidestart', side, 'Reflect'); },
			onSideResidualOrder: 26,
			onSideResidualSubOrder: 1,
			onSideEnd(side) { this.add('-sideend', side, 'Reflect'); },
		},
		secondary: null,
		ignoreImmunity: true,
		target: "allySide",
	},
	reflecttype: {
		num: 513,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Reflect Type",
		pp: 24,
		priority: 0,
		flags: { protect: 1, bypasssub: 1, allyanim: 1, metronome: 1 },
		onHit(target, source) {
			if (source.species && (source.species.num === 493 || source.species.num === 773)) return false;
			if (source.terastallized) return false;
			const oldApparentType = source.apparentType;
			let newBaseTypes = target.getTypes(true).filter(type => type !== '???');
			if (!newBaseTypes.length) {
				if (target.addedType) { newBaseTypes = ['Normal']; }
				else { return false; }
			}
			this.add('-start', source, 'typechange', '[from] move: Reflect Type', `[of] ${target}`);
			source.setType(newBaseTypes);
			source.addedType = target.addedType;
			source.knownType = target.isAlly(source) && target.knownType;
			if (!source.knownType) source.apparentType = oldApparentType;
		},
		secondary: null,
		target: "normal",
	},
	refresh: {
		num: 287,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Refresh",
		pp: 20,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		onHit(pokemon) {
			if (['', 'slp', 'frz'].includes(pokemon.status)) return false;
			pokemon.cureStatus();
		},
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	rest: {
		num: 156,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Rest",
		pp: 10,
		priority: 0,
		flags: { snatch: 1, heal: 1, metronome: 1 },
		onTry(source, target, move) {
			// Sleep Talk calls its chosen move via useMove() with no explicit sourceEffect, which
			// falls back to Sleep Talk itself - so the called move's own sourceEffect ends up
			// 'sleeptalk', not its name (move.name here is always 'Rest', since this is Rest's own
			// onTry seeing itself as the active move, never the move that called it).
			if (move?.sourceEffect === 'sleeptalk') { return true; }
			if (source.hp === source.maxhp) {
				this.add('-fail', source, 'heal');
				return null;
			}
			if (source.hasAbility('insomnia')) {
				this.add('-fail', source, '[from] ability: Insomnia', `[of] ${source}`);
				return null;
			}
			if (source.hasAbility('vitalspirit')) {
				this.add('-fail', source, '[from] ability: Vital Spirit', `[of] ${source}`);
				return null;
			}
		},
		onHit(target, source, move) {
			// Comatose/Dreamer are always "asleep" but their own onSetStatus unconditionally blocks
			// setStatus('slp'), so Rest could never get past that gate to actually heal them.
			if (target.hasAbility('comatose') || target.hasAbility('dreamer')) {
				this.heal(target.maxhp);
				return;
			}
			// Already asleep (the normal case when called via Sleep Talk, which requires being
			// asleep to use at all) - setStatus('slp') would silently no-op on the same status, so
			// skip straight to refreshing the timer instead of treating that as a failure.
			if (target.status !== 'slp') {
				const result = target.setStatus('slp', source, move);
				if (!result) return result;
			}
			target.statusState.time = 3;
			target.statusState.startTime = 3;
			this.heal(target.maxhp);
		},
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	revivalblessing: {
		num: 863,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Revival Blessing",
		pp: 1,
		noPPBoosts: true,
		priority: 0,
		guardActionCD: 6,
		flags: { heal: 1, nosketch: 1 },
		onTryHit(source) { if (!source.side.pokemon.filter(ally => ally.fainted).length) { return false; } },
		slotCondition: 'revivalblessing',
		// No this not a real switchout move. This is needed to trigger a switch protocol to choose a fainted party member. Feel free to refactor
		selfSwitch: true,
		condition: { duration: 1, }, // reviving implemented in side.ts, kind of
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	roar: {
		num: 46,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Roar",
		pp: 20,
		priority: -6,
		flags: { launch: 1, reflectable: 1, mirror: 1, sound: 1, bypasssub: 1, allyanim: 1, metronome: 1, noassist: 1, failcopycat: 1 },
		forceSwitch: true,
		secondary: null,
		desc: "-6 priority. Forces target to switch out, and drags in a random teammate. If there are no teammates to switch to, Roar fails; SOUND: This move bypasses substitutes",
		shortDesc: "-6 priority. Phases target out; SOUND",
		target: "normal",
	},
	rockpolish: {
		num: 397,
		accuracy: true,
		basePower: 0,
		type: "Rock",
		category: "Status",
		name: "Rock Polish",
		pp: 20,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		boosts: {spe: 2, accuracy: 1},
		secondary: null,
		ignoreImmunity: true,
		desc: "Boosts user's Speed 2 stages, Accuracy 1 stage",
		shortDesc: "Boosts user's Speed 2 stages, Accuracy 1 stage",
		target: "self",
	},
	roleplay: {
		num: 272,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Role Play",
		pp: 16,
		priority: 0,
		flags: { bypasssub: 1, allyanim: 1, metronome: 1 },
		onTryHit(target, source) {
			if (target.ability1 === source.ability1 && target.ability2 === source.ability2) return false;

			const targetAbilities = [target.getAbility(1), target.getAbility(2)].filter(a => a.id);
			const sourceAbilities = [source.getAbility(1), source.getAbility(2)].filter(a => a.id);

			if (targetAbilities.some(a => a.flags['failroleplay'])) return false;
			if (sourceAbilities.some(a => a.flags['cantsuppress'])) return false;
		},
		onHit(target, source) {
			const oldAbility = source.setAbility(target.ability1, target, undefined, false, false, 1);
			if (target.ability2) source.setAbility(target.ability2, target, undefined, false, false, 2);
			if (!oldAbility) return oldAbility as false | null;
		},
		secondary: null,
		target: "normal",
	},
	roost: {
		num: 355,
		accuracy: true,
		basePower: 0,
		type: "Flying",
		category: "Status",
		name: "Roost",
		pp: 8,
		priority: 0,
		flags: { snatch: 1, heal: 1, metronome: 1 },
		heal: [1, 2],
		self: {volatileStatus: 'roost',},
		condition: {
			duration: 1,
			onResidualOrder: 25,
			onStart(target) {
				if (target.terastallized) {
					if (target.hasType('Flying')) { this.add('-hint', "If a Terastallized Pokemon uses Roost, it remains Flying type"); }
					return false;
				}
				this.add('-singleturn', target, 'move: Roost');
			},
			onTypePriority: -1,
			onType(types, pokemon) {
				this.effectState.typeWas = types;
				return types.filter(type => type !== 'Flying');
			},
		},
		secondary: null,
		target: "self",
	},
	roundhousekick: {
		num: 12002,
		accuracy: true,
		basePower: 0,
		type: "Fighting",
		category: "Status",
		name: "Roundhouse Kick",
		pp: 20,
		priority: 5,
		critRatio: 6,
		guardActionCD: 1,
		flags: { contact: 1, kick: 1, spin: 1, protect: 1, mirror: 1, metronome: 1, failinstruct: 1, cantusetwice: 1 },
		target: "self",
		self: { volatileStatus: 'roundhousekickfocus' }, // Different id from the move itself - cantusetwice removes a volatile named move.id on use.
		secondary: null,
		desc: "+5 priority. User braces itself, taking 1/8 damage this turn, and immediately returning a 90 BP Roundhouse Kick when hit by a physical or contact move.",
		shortDesc: "+5 priority. Focuses and counters damaging attacks.",
	},
	runaway: {
		num: 13102,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Run Away",
		pp: 6,
		priority: 0,
		guardActionCD: 2,
		flags: { snatch: 1, metronome: 1,},
		onTry(source) { return !!this.canSwitch(source.side); },
		selfSwitch: true,
		secondary: null,
		ignoreImmunity: true,
		desc: "Switches user out",
		shortDesc: "Switches user out",
		target: "self",
	},
	safeguard: {
		num: 219,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Safeguard",
		pp: 25,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		sideCondition: 'safeguard',
		condition: {
			duration: 5,
			durationCallback(target, source, effect) { return 5; },
			onSetStatus(status, target, source, effect) {
				if (!effect || !source) return;
				if (effect.effectType === 'Move' && effect.infiltrates && !target.isAlly(source)) return;
				if (target !== source) {
					this.debug('interrupting setStatus');
					if (effect.name === 'Synchronize' || (effect.effectType === 'Move' && !effect.secondaries)) { this.add('-activate', target, 'move: Safeguard'); }
					return null;
				}
			},
			onTryAddVolatile(status, target, source, effect) {
				if (!effect || !source) return;
				if (effect.effectType === 'Move' && effect.infiltrates && !target.isAlly(source)) return;
				if (status.id === 'confusion' && target !== source) {
					if (effect.effectType === 'Move' && !effect.secondaries) this.add('-activate', target, 'move: Safeguard');
					return null;
				}
			},
			onSideStart(side, source) { this.add('-sidestart', side, 'Safeguard'); },
			onSideResidualOrder: 26,
			onSideResidualSubOrder: 3,
			onSideEnd(side) { this.add('-sideend', side, 'Safeguard'); },
		},
		secondary: null,
		target: "allySide",
	},
	sandattack: {
		num: 28,
		accuracy: 70,
		basePower: 0,
		type: "Ground",
		category: "Status",
		name: "Sand Attack",
		pp: 6,
		priority: 0,
		flags: { throw: 1, protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		boosts: {accuracy: -1,},
		secondary: null,
		desc: "Lowers target's Accuracy [-1 stage]",
		shortDesc: "-1 ACC: Target",
		target: "normal",
	},
	sandstorm: {
		num: 201,
		accuracy: true,
		basePower: 0,
		type: "Rock",
		category: "Status",
		name: "Sandstorm",
		pp: 16,
		priority: 0,
		flags: { metronome: 1, wind: 1 },
		weather: 'Sandstorm',
		secondary: null,
		ignoreImmunity: true,
		desc: "Sets Sandstorm for 4 turns [11 with Smooth Rock]",
		shortDesc: "Sets Sandstorm for 4 turns [11 with Smooth Rock]",
		target: "all",
	},
	scaryface: {
		num: 184,
		accuracy: 90,
		basePower: 0,
		type: "Dark",
		category: "Status",
		name: "Scary Face",
		pp: 8,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, allyanim: 1, metronome: 1 },
		status: 'fear',
		secondary: null,
		desc: "Fears the target",
		shortDesc: "100% Fear",
		target: "normal",
	},
	screech: {
		num: 103,
		accuracy: 85,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Screech",
		pp: 40,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, sound: 1, bypasssub: 1, allyanim: 1, metronome: 1 },
		boosts: {def: -2,},
		secondary: null,
		desc: "Lowers target's Defense [-2 stages]; SOUND: This move bypasses substitutes",
		shortDesc: "Lowers target's Defense [-2 stages]; SOUND",
		target: "normal",
	},
	shadowclone: {
		num: 12014,
		accuracy: true,
		basePower: 0,
		type: "Ghost",
		category: "Status",
		name: "Shadow Clone",
		pp: 6,
		priority: 0,
		flags: { snatch: 1, metronome: 1, failencore: 1, noassist: 1, failcopycat: 1, failmimic: 1, failinstruct: 1, nosketch: 1 },
		onTryHit(target, source) {
			if (source.volatiles['substitute'] || source.volatiles['shadowclone']) {
				this.add('-fail', source, 'move: Shadow Clone');
				return this.NOT_FAIL;
			}
			if (source.hp <= source.maxhp / 4 || source.maxhp === 1) {
				this.add('-fail', source, 'move: Shadow Clone', '[weak]');
				return this.NOT_FAIL;
			}
			if (source === target) {
				this.add('-fail', source, 'move: Shadow Clone');
				return this.NOT_FAIL;
			}
		},
		onHit(target, source) {
			if (!source.transformInto(target)) return false;
			source.addVolatile('shadowclone', target);
			this.directDamage(source.maxhp / 4, source);
		},
		condition: {
			onStart(target, source, effect) {
				// [clonespecies] tells the client to show this species' own sprite as the "sub" instead of the generic Substitute doll
				this.add('-start', target, 'Substitute', '[from] move: Shadow Clone', `[clonespecies] ${target.species.name}`);
				this.effectState.hp = Math.floor(target.maxhp / 4);
				this.effectState.cloneTarget = source;
				if (target.volatiles['partiallytrapped']) {
					this.add('-end', target, target.volatiles['partiallytrapped'].sourceEffect, '[partiallytrapped]', '[silent]');
					delete target.volatiles['partiallytrapped'];
				}
			},
			onTryPrimaryHitPriority: -1,
			onTryPrimaryHit(target, source, move) {
				const shielded = target.hasItem?.('Ability Shield') || target.hasItem?.('abilityshield');
				if (target === source) return;
				if ((move.flags['bypasssub'] || move.infiltrates) && !shielded) return;
				if ((move.flags['bypasssub'] || move.infiltrates) && shielded) { this.add('-block', target, 'item: Ability Shield'); }
				let damage = this.actions.getDamage(source, target, move);
				if (!damage && damage !== 0) {
					this.add('-fail', source);
					this.attrLastMove('[still]');
					return null;
				}
				if (damage > target.volatiles['shadowclone'].hp) { damage = target.volatiles['shadowclone'].hp as number; }
				target.volatiles['shadowclone'].hp -= damage;
				source.lastDamage = damage;

				if (target.volatiles['shadowclone'].hp <= 0) {
					if (move.ohko) this.add('-ohko');
					target.removeVolatile('shadowclone');
				} 
				else { this.add('-activate', target, 'move: Shadow Clone', '[damage]'); }
				if (move.recoil || move.id === 'chloroblast') { this.damage(this.actions.calcRecoilDamage(damage, move, source), source, target, 'recoil'); }
				if (move.drain) { this.heal(Math.ceil(damage * move.drain[0] / move.drain[1]), source, target, 'drain'); }
				this.singleEvent('AfterSubDamage', move, null, target, source, move, damage);
				this.runEvent('AfterSubDamage', target, source, move, damage);
				return this.HIT_SUBSTITUTE;
			},
			onEnd(target) {
				this.add('-end', target, 'Shadow Clone');
				if (!target.transformed) return;
				target.setSpecies(target.baseSpecies);
				target.transformed = false;
				target.addedType = '';
				target.moveSlots = target.baseMoveSlots.slice();
				if (target.canTerastallize === false) target.canTerastallize = target.teraType;
				target.setAbility(target.baseAbility1, target, this.effect, true, true, 1);
				if (target.baseAbility2) { target.setAbility(target.baseAbility2, target, this.effect, true, true, 2); }
				else { target.ability2 = '' as ID; }
			},
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "User transforms into the target, then creates a Substitute at the cost of 1/4 max HP. When the clone breaks or ends, the transformation ends as well.",
		shortDesc: "Transforms into target, then makes a Substitute. Reverts when it breaks.",
		target: "normal",
	},
	sharpen: {
		num: 159,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Sharpen",
		pp: 30,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		boosts: {atk: 1, accuracy: 1, crit: 1,},
		secondary: null,
		self: { volatileStatus: 'sharpen' },
		condition: {
			noCopy: true,
			onStart(pokemon) {
				this.add('-start', pokemon, 'Sharpen');
				this.add('-message', `${pokemon.name} gained an affinity for Slice and Weapon moves!`);
			},
			onBasePowerPriority: 8,
			onBasePower(basePower, attacker, defender, move) {
				if (move.flags['slicing'] || move.flags['weapon']) {
					this.debug('Sharpen boost');
					return this.chainModify([4915, 4096]);
				}
			},
		},
		ignoreImmunity: true,
		desc: "Boosts user's Attack, Accuracy, and Crit Ratio +1 stage. Until user switches out, gain an affinity for Slice/Weapon moves.",
		shortDesc: "+1 Atk, +1 Acc, +1 Crit. Volatile: Slice/Weapon affinity",
		target: "self",
	},
	shatteredpsyche: {
		num: 648,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Shattered Psyche",
		pp: 8,
		priority: 0,
		flags: { aura: 1, protect: 1, reflectable: 1, allyanim: 1, metronome: 1 },
		onHit(target, source) {
			target.setStatus('aura', target, {
				auraAbility: 'migraine',
				auraName: 'Migraine',
				auraDuration: 5,
			} as any);
		},
		secondary: null,
		desc: "Inflictes target with 'Migraine' Aura for 5 turns",
		shortDesc: "Inflictes target with 'Migraine' Aura for 5 turns",
		target: "normal",
	},
	shedtail: {
		num: 880,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Shed Tail",
		pp: 6,
		priority: 0,
		guardActionCD: 1,
		flags: {},
		volatileStatus: 'substitute',
		onTryHit(source) {
			if (!this.canSwitch(source.side) || source.volatiles['commanded']) { 
				this.add('-fail', source);
				return this.NOT_FAIL;
			}
			if (source.volatiles['substitute']) { 
				this.add('-fail', source, 'move: Shed Tail');
				return this.NOT_FAIL;
			}
			if (source.hp <= Math.ceil(source.maxhp / 2)) { 
				this.add('-fail', source, 'move: Shed Tail', '[weak]');
				return this.NOT_FAIL;
			}
		},
		onHit(target) { this.directDamage(Math.ceil(target.maxhp / 2)); },
		self: { onHit(source) { source.skipBeforeSwitchOutEventFlag = true; }, },
		selfSwitch: 'shedtail',
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	shellsmash: {
		num: 504,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Shell Smash",
		pp: 6,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		boosts: {def: -2, spd: -2, atk: 2, spa: 2, spe: 2,},
		secondary: null,
		ignoreImmunity: true,
		desc: "Boosts user's Attack, Special Attack, Speed [+2 stages]. Lowers user's Defense, Special Defense [-2 stages]",
		shortDesc: "+2 ATK & Sp.ATK & SPE: User. -2 DEF & Sp.DEF: User",
		target: "self",
	},
	shelter: {
		num: 842,
		accuracy: true,
		basePower: 0,
		type: "Steel",
		category: "Status",
		name: "Shelter",
		pp: 28,
		priority: 0,
		guardActionCD: 0,
		flags: { snatch: 1, metronome: 1 },
		boosts: {def: 2},
		self: { volatileStatus: 'shelter', },
		condition: {
			noCopy: true,
			onStart(pokemon) {
				this.add('-start', pokemon, 'Shelter');
				this.add('-message', `${pokemon.name} raised its guard, becoming immune to critical hits and protection breaking effects!`);
			},
			onCriticalHit: false, // Immune to critical hits
			onTryBoost(boost, target, source, effect) { if (effect && effect.id === 'feint') { return null; } },
			onProtectionBreak: false,
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "Boosts user's Defense [+2 stages]. Volatile: User is immune to Critical hits, Pierce moves, and protection breaking effects",
		shortDesc: "+2 DEF: User. Volatile: User is immune to Critical hits, Pierce moves, and protection breaking effects",
		target: "self",
	},
	shiftgear: {
		num: 508,
		accuracy: true,
		basePower: 0,
		type: "Steel",
		category: "Status",
		name: "Shift Gear",
		pp: 10,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		boosts: {spe: 2, atk: 1,},
		secondary: null,
		ignoreImmunity: true,
		desc: "Boosts user's Speed [+2 stages], and Attack [+1 stage]",
		shortDesc: "+2 SPE: User, +1 ATK: User",
		target: "self",
	},
	shoreup: {
		num: 659,
		accuracy: true,
		basePower: 0,
		type: "Ground",
		category: "Status",
		name: "Shore Up",
		pp: 10,
		priority: 0,
		flags: { snatch: 1, heal: 1, metronome: 1 },
		onHit(pokemon) {
			let factor = 0.5;
			if (this.field.isWeather('sandstorm')) { factor = 0.667; }
			const success = !!this.heal(this.modify(pokemon.maxhp, factor));
			if (!success) { this.add('-fail', pokemon, 'heal');
				return this.NOT_FAIL;
			}
			return success;
		},
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	silktrap: {
		num: 852,
		accuracy: true,
		basePower: 0,
		type: "Bug",
		category: "Status",
		name: "Silk Trap",
		pp: 8,
		priority: 4,
		guardActionCD: 1,
		flags: {},
		stallingMove: true,
		volatileStatus: 'silktrap',
		onPrepareHit(pokemon) { return !!this.queue.willAct() && this.runEvent('StallMove', pokemon); },
		onHit(pokemon) { pokemon.addVolatile('stall'); },
		condition: {
			duration: 1,
			onStart(target) { this.add('-singleturn', target, 'Protect'); },
			onTryHitPriority: 3,
			onTryHit(target, source, move) {
				if (!move.flags['protect']) { return; }
				if (move.smartTarget) { move.smartTarget = false; } 
				else { this.add('-activate', target, 'move: Protect'); }
				const lockedmove = source.getVolatile('lockedmove');
				if (lockedmove) { if (source.volatiles['lockedmove'].duration === 2) { delete source.volatiles['lockedmove']; } }
				if (this.checkMoveMakesContact(move, source, target)) { this.boost({ spe: -2 }, source, target, this.dex.getActiveMove("Silk Trap")); }
				if (move.pierce) {
					target.getMoveHitData(move).pierced = move.pierce;
					return;
				}
				return this.NOT_FAIL;
			},
			onHit(target, source, move) { if (this.checkMoveMakesContact(move, source, target)) { this.boost({ spe: -2 }, source, target, this.dex.getActiveMove("Silk Trap")); } },
		},
		desc: "+4 priority. Protects user. If hit by a Contact move: Lower the attacker's Speed [-2 stages]",
		shortDesc: "+4 priority. Protects user. If hit by a Contact move: Lower the attacker's Speed [-2 stages]",
		target: "self",
	},
	silverpowder: {
		num: 600,
		accuracy: 100,
		basePower: 0,
		type: "Bug",
		category: "Status",
		name: "Silver Powder",
		pp: 20,
		priority: 0,
		flags: { infusible: 1, protect: 1, reflectable: 1, mirror: 1, metronome: 1, powder: 1 },
		onHit(target, source, move) {
			const handledSides: Set<string> = ((move as any).silverDustHandledSides ||= new Set());
			if (target.side.getSideCondition('silverdust') && !handledSides.has(target.side.id)) {
				this.add('-fail', source);
				this.add('-activate', target, 'move: Silver Dust'); // see magicpowder's onHit for why -activate, not -message
				return null;
			}
			const applied = target.side.addSideCondition('silverdust', source, move);
			if (applied) handledSides.add(target.side.id);
			return applied;
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "Applies Silver Powder to opposing side for 3 turns. Deals 1/8HP to Dragon/Fairy/Ghost types. Reduces Misty Terrain duration 2 turns. Clears and prevents Magic Dust. If hit by, or attempts to use a Fire type move, explodes, dealing 1/8HP",
		shortDesc: "Applies Silver Powder to opposing side for 3 turns",
		target: "allAdjacentFoes",
	},
	simplebeam: {
		num: 493,
		accuracy: 100,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Simple Beam",
		pp: 24,
		priority: 0,
		flags: { beam: 1, infusible: 1, protect: 1, reflectable: 1, mirror: 1, allyanim: 1, metronome: 1 },
		onTryHit(target) {
			const targetAbilities = [target.getAbility(1), target.getAbility(2)].filter(a => a.id);
			if (targetAbilities.some(a => a.flags['cantsuppress']) || target.hasAbility('simple') || target.hasAbility('truant')) {
				return false;
			}
		},
		onHit(target, source) {
			const oldAbility = target.getAbility(1).id;
			const oldAbilityName = target.getAbility(1).name;
			const changed = target.setAbility('simple', source, undefined, true, false, 1);
			// isFromFormeChange suppresses setAbility's own auto-message (see Trace's identical
			// comment) - send the reveal explicitly as a normal -ability swap instead of the
			// old -activate-with-bare-text-arg format, so it gets the same swap display as
			// every other ability-changing effect.
			if (changed && oldAbility && oldAbility !== 'simple') { this.add('-ability', target, 'Simple', oldAbilityName); }
			if (!oldAbility) return false;
		},
		secondary: null,
		target: "normal",
	},
	sing: {
		num: 47,
		accuracy: 55,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Sing",
		pp: 24,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, sound: 1, bypasssub: 1, metronome: 1 },
		status: 'slp',
		secondary: null,
		desc: "Puts target to Sleep; SOUND: This move bypasses substitutes",
		shortDesc: "Puts target to Sleep; SOUND",
		target: "normal",
	},
	sketch: {
		num: 166,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Sketch",
		pp: 1,
		noPPBoosts: true,
		priority: 0,
		flags: { bypasssub: 1, allyanim: 1, failencore: 1, nosleeptalk: 1, noassist: 1, failcopycat: 1, failmimic: 1, failinstruct: 1, nosketch: 1, },
		onHit(target, source) {
			const move = target.lastMove;
			if (source.transformed || !move || source.moves.includes(move.id)) return false;
			if (move.flags['nosketch']) return false;
			const sketchIndex = source.moves.indexOf('sketch');
			if (sketchIndex < 0) return false;
			const sketchedMove = {
				move: move.name,
				id: move.id,
				pp: move.pp,
				maxpp: move.pp,
				target: move.target,
				disabled: false,
				used: false,
			};
			source.moveSlots[sketchIndex] = sketchedMove;
			source.baseMoveSlots[sketchIndex] = sketchedMove;
			this.add('-activate', source, 'move: Sketch', move.name);
		},
		secondary: null,
		target: "normal",
	},
	skillswap: {
		num: 285,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Skill Swap",
		pp: 16,
		priority: 0,
		flags: { protect: 1, mirror: 1, bypasssub: 1, allyanim: 1, metronome: 1 },
		onTryHit(target, source) {
			const targetAbilities = [target.getAbility(1), target.getAbility(2)].filter(a => a.id);
			const sourceAbilities = [source.getAbility(1), source.getAbility(2)].filter(a => a.id);
			if (
				sourceAbilities.some(a => a.flags['failskillswap']) ||
				targetAbilities.some(a => a.flags['failskillswap']) ||
				target.volatiles['dynamax']
			) return false;

			for (const ability of targetAbilities) {
				const sourceCanBeSet = this.runEvent('SetAbility', source, source, this.effect, ability);
				if (!sourceCanBeSet) return sourceCanBeSet;
			}
			for (const ability of sourceAbilities) {
				const targetCanBeSet = this.runEvent('SetAbility', target, source, this.effect, ability);
				if (!targetCanBeSet) return targetCanBeSet;
			}
		},
		onHit(target, source, move) {
			const targetAbility1 = target.getAbility(1);
			const targetAbility2 = target.getAbility(2);
			const sourceAbility1 = source.getAbility(1);
			const sourceAbility2 = source.getAbility(2);
			if (target.isAlly(source)) { this.add('-activate', source, 'move: Skill Swap', '', '', `[of] ${target}`); } 
			else { this.add('-activate', source, 'move: Skill Swap', targetAbility1, sourceAbility1, `[of] ${target}`); }
			// End both abilities for both Pokemon
			this.singleEvent('End', sourceAbility1, source.abilityState1, source);
			this.singleEvent('End', sourceAbility2, source.abilityState2, source);
			this.singleEvent('End', targetAbility1, target.abilityState1, target);
			this.singleEvent('End', targetAbility2, target.abilityState2, target);
			// Swap abilities
			source.ability1 = targetAbility1.id;
			source.ability2 = targetAbility2.id;
			target.ability1 = sourceAbility1.id;
			target.ability2 = sourceAbility2.id;
			// Reinitialize ability states
			source.abilityState1 = this.initEffectState({ id: source.ability1, target: source });
			source.abilityState2 = this.initEffectState({ id: source.ability2, target: source });
			target.abilityState1 = this.initEffectState({ id: target.ability1, target });
			target.abilityState2 = this.initEffectState({ id: target.ability2, target });
			source.volatileStaleness = undefined;
			if (!target.isAlly(source)) target.volatileStaleness = 'external';
			// Start swapped abilities
			this.singleEvent('Start', targetAbility1, source.abilityState1, source);
			this.singleEvent('Start', targetAbility2, source.abilityState2, source);
			this.singleEvent('Start', sourceAbility1, target.abilityState1, target);
			this.singleEvent('Start', sourceAbility2, target.abilityState2, target);
		},
		secondary: null,
		target: "normal",
	},
	slackoff: {
		num: 303,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Slack Off",
		pp: 8,
		priority: 0,
		flags: { snatch: 1, heal: 1, metronome: 1 },
		heal: [1, 2],
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	sleeppowder: {
		num: 79,
		accuracy: 75,
		basePower: 0,
		type: "Grass",
		category: "Status",
		name: "Sleep Powder",
		pp: 24,
		priority: 0,
		flags: { infusible: 1, protect: 1, reflectable: 1, mirror: 1, metronome: 1, powder: 1 },
		status: 'slp',
		secondary: null,
		target: "normal",
	},
	sleeptalk: {
		num: 214,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Sleep Talk",
		pp: 16,
		priority: 0,
		flags: { failencore: 1, nosleeptalk: 1, noassist: 1, failcopycat: 1, failmimic: 1, },
		sleepUsable: true,
		onTry(source) { return source.status === 'slp' || source.hasAbility('comatose') || source.hasAbility('dreamer'); },
		onHit(pokemon) {
			const moves = [];
			for (const moveSlot of pokemon.moveSlots) {
				const moveid = moveSlot.id;
				if (!moveid) continue;
				const move = this.dex.moves.get(moveid);
				if (move.flags['nosleeptalk'] || move.flags['charge']) { continue; }
				moves.push(moveid);
			}
			let randomMove = '';
			if (moves.length) randomMove = this.sample(moves);
			if (!randomMove) { return false; }
			this.actions.useMove(randomMove, pokemon);
		},
		callsMove: true,
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	smokescreen: {
		num: 108,
		accuracy: 100,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Smokescreen",
		pp: 20,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		boosts: {accuracy: -1,},
		secondary: null,
		target: "normal",
	},
	snatch: {
		num: 289,
		accuracy: true,
		basePower: 0,
		type: "Dark",
		category: "Status",
		name: "Snatch",
		pp: 10,
		priority: 4,
		flags: { bypasssub: 1, mustpressure: 1, noassist: 1, failcopycat: 1 },
		volatileStatus: 'snatch',
		condition: {
			duration: 1,
			onStart(pokemon) { this.add('-singleturn', pokemon, 'Snatch'); },
			onAnyPrepareHitPriority: -1,
			onAnyPrepareHit(source, target, move) {
				const snatchUser = this.effectState.source;
				if (snatchUser.isSkyDropped()) return;
				if (!move || !move.flags['snatch'] || move.sourceEffect === 'snatch') { return; }
				snatchUser.removeVolatile('snatch');
				this.add('-activate', snatchUser, 'move: Snatch', `[of] ${source}`);
				this.actions.useMove(move.id, snatchUser);
				return null;
			},
		},
		secondary: null,
		desc: "+4 priority. After use, if another pokemon [including an ally] tries to use a beneficial Status move, use the move first, and prevent them from acting",
		shortDesc: "+4 priority. After use, if another pokemon tries to use a Status move, steal it",
		target: "self",
	},
	snowscape: {
		num: 883,
		accuracy: true,
		basePower: 0,
		type: "Ice",
		category: "Status",
		name: "Snowscape",
		pp: 16,
		priority: 0,
		flags: {},
		weather: 'snowscape',
		secondary: null,
		ignoreImmunity: true,
		desc: "Sets Snow for 7 turns [11 with Icy Rock]",
		shortDesc: "Sets Snow for 7 turns [11 with Icy Rock]",
		target: "all",
	},
	soak: {
		num: 487,
		accuracy: 100,
		basePower: 0,
		type: "Water",
		category: "Status",
		name: "Soak",
		pp: 20,
		priority: 0,
		flags: { infusible: 1, protect: 1, reflectable: 1, mirror: 1, allyanim: 1, metronome: 1 },
		onHit(target) {
			if (target.getTypes().join() === 'Water' || !target.setType('Water')) { // Soak should animate even when it fails. Returning false would suppress the animation.
				this.add('-fail', target);
				return null;
			}
			this.add('-start', target, 'typechange', 'Water');
		},
		secondary: null,
		target: "normal",
	},
	softboiled: {
		num: 135,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Soft-Boiled",
		pp: 8,
		priority: 0,
		flags: { snatch: 1, heal: 1, metronome: 1 },
		heal: [1, 2],
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	sparkofbrilliance: {
		num: 12015,
		accuracy: true,
		basePower: 0,
		type: "Electric",
		category: "Status",
		name: "Spark of Brilliance",
		pp: 6,
		priority: 0,
		flags: { nonsky: 1, metronome: 1 },
		priorityChargeCallback(source) { source.addVolatile('sparkofbrilliance'); },
		terrain: 'electricterrain',
		selfSwitch: true,
		secondary: null,
		condition: {
			duration: 1,
			onBeforeMovePriority: 100,
			onBeforeMove(source, target, move) {
				if (move.id !== 'sparkofbrilliance') return;
				this.add('-prepare', source, 'Spark of Brilliance', '[premajor]');
			},
		},
		ignoreImmunity: true,
		desc: "Sets Electric Terrain and switches the user out.",
		shortDesc: "Sets Electric Terrain, then switches out.",
		target: "all",
	},
	speedswap: {
		num: 683,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Speed Swap",
		pp: 16,
		priority: 0,
		flags: { protect: 1, mirror: 1, bypasssub: 1, allyanim: 1, metronome: 1 },
		onHit(target, source) {
			const targetSpe = target.storedStats.spe;
			target.storedStats.spe = source.storedStats.spe;
			source.storedStats.spe = targetSpe;
			this.add('-activate', source, 'move: Speed Swap', `[of] ${target}`);
		},
		secondary: null,
		target: "normal",
	},
	spikes: {
		num: 191,
		accuracy: true,
		basePower: 0,
		type: "Ground",
		category: "Status",
		name: "Spikes",
		pp: 20,
		priority: 0,
		flags: { reflectable: 1, nonsky: 1, metronome: 1, mustpressure: 1 },
		sideCondition: 'spikes',
		condition: {
			onSideStart(side) {
				this.add('-sidestart', side, 'Spikes');
				this.effectState.layers = 1;
			},
			onSideRestart(side) {
				if (this.effectState.layers >= 3) return false;
				this.add('-sidestart', side, 'Spikes');
				this.effectState.layers++;
			},
			onSwitchIn(pokemon) {
				if (!pokemon.isGrounded() || pokemon.hasItem('heavydutyboots') || pokemon.hasAbility('eartheater') || pokemon.hasType('Bug')) return;
				const damageAmounts = [0, 3, 4, 6]; // 1/8, 1/6, 1/4
				this.damage(damageAmounts[this.effectState.layers] * pokemon.maxhp / 24);
			},
		},
		secondary: null,
		target: "foeSide",
	},
	spikyshield: {
		num: 596,
		accuracy: true,
		basePower: 0,
		type: "Grass",
		category: "Status",
		name: "Spiky Shield",
		pp: 6,
		priority: 4,
		guardActionCD: 2,
		flags: { noassist: 1, failcopycat: 1 },
		stallingMove: true,
		volatileStatus: 'spikyshield',
		onPrepareHit(pokemon) { return !!this.queue.willAct() && this.runEvent('StallMove', pokemon); },
		onHit(pokemon) { pokemon.addVolatile('stall'); },
		condition: {
			duration: 1,
			onStart(target) { this.add('-singleturn', target, 'move: Protect'); },
			onTryHitPriority: 3,
			onTryHit(target, source, move) {
				if (!move.flags['protect']) { return; }
				if (move.smartTarget) { move.smartTarget = false; } 
				else { this.add('-activate', target, 'move: Protect'); }
				const lockedmove = source.getVolatile('lockedmove');
				if (lockedmove) { if (source.volatiles['lockedmove'].duration === 2) { delete source.volatiles['lockedmove']; } }
				if (this.checkMoveMakesContact(move, source, target)) { this.damage(source.baseMaxhp / 8, source, target); }
				if (move.pierce) {
					target.getMoveHitData(move).pierced = move.pierce;
					return;
				}
				return this.NOT_FAIL;
			},
			onHit(target, source, move) { if (this.checkMoveMakesContact(move, source, target)) { this.damage(source.baseMaxhp / 8, source, target); } },
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "+4 priority. Protects user. If hit by a Contact move: Deal 1/8HP to the attacker",
		shortDesc: "+4 priority. Protects user. If hit by a Contact move: Deal 1/8HP to the attacker",
		target: "self",
	},
	spite: {
		num: 180,
		accuracy: 100,
		basePower: 0,
		type: "Ghost",
		category: "Status",
		name: "Spite",
		pp: 12,
		priority: 0,
		flags: { magic: 1, protect: 1, reflectable: 1, mirror: 1, bypasssub: 1, metronome: 1 },
		onHit(target) {
			let move: Move | ActiveMove | null = target.lastMove;
			if (!move) return false;
			const ppDeducted = target.deductPP(move.id, 4);
			if (!ppDeducted) return false;
			this.add("-activate", target, 'move: Spite', move.name, ppDeducted);
		},
		secondary: null,
		desc: "Reduces the PP of the target's last used move by 4. MAGIC: Ignores Tera [on both sides]. Reduced STAB modifier [1.2x]; Target's Type based immunities become resistances (or neutral if Magic Dust is also active on their side)",
		shortDesc: "Cuts target's last move's PP by 4. MAGIC: Ignores Tera, reduced STAB.",
		target: "normal",
	},
	splash: {
		num: 150,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Splash",
		pp: 40,
		priority: 0,
		flags: { metronome: 1 },
		onTryHit(target, source) { this.add('-nothing'); },
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	spore: {
		num: 147,
		accuracy: 100,
		basePower: 0,
		type: "Grass",
		category: "Status",
		name: "Spore",
		pp: 6,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, metronome: 1, powder: 1 },
		status: 'slp',
		secondary: null,
		target: "normal",
	},
	stealthrock: {
		num: 446,
		accuracy: true,
		basePower: 0,
		type: "Rock",
		type2: "Psychic",
		category: "Status",
		name: "Stealth Rock",
		pp: 20,
		priority: 0,
		flags: { reflectable: 1, metronome: 1, mustpressure: 1 },
		sideCondition: 'stealthrock',
		condition: {
			onSideStart(side) { this.add('-sidestart', side, 'move: Stealth Rock'); },
			onSwitchIn(pokemon) {
				if (pokemon.hasItem('heavydutyboots')) return;
				const typeMod = this.clampIntRange(pokemon.runEffectiveness(this.dex.getActiveMove('stealthrock')), -6, 6);
				this.damage(pokemon.maxhp * (2 ** typeMod) / 8);
			},
		},
		secondary: null,
		target: "foeSide",
	},
	stickyweb: {
		num: 564,
		accuracy: true,
		basePower: 0,
		type: "Bug",
		category: "Status",
		name: "Sticky Web",
		pp: 12,
		priority: 0,
		flags: { reflectable: 1, metronome: 1 },
		sideCondition: 'stickyweb',
		condition: {
			onSideStart(side) { this.add('-sidestart', side, 'move: Sticky Web'); },
			onSwitchIn(pokemon) {
				if (!pokemon.isGrounded() || pokemon.hasItem('heavydutyboots')) return;
				this.add('-activate', pokemon, 'move: Sticky Web');
				this.boost({ spe: -1 }, pokemon, pokemon.side.foe.active[0], this.dex.getActiveMove('stickyweb'));
			},
		},
		secondary: null,
		target: "foeSide",
	},
	stockpile: {
		num: 254,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Stockpile",
		pp: 20,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		onTry(source) { if (source.volatiles['stockpile'] && source.volatiles['stockpile'].layers >= 6) return false; },
		volatileStatus: 'stockpile',
		condition: {
			noCopy: true,
			onStart(pokemon) {
				this.effectState.layers = 2;
				pokemon.m.stockpile = this.effectState.layers;
				this.add('-start', pokemon, 'stockpile' + this.effectState.layers);
				this.add('-stockpile', pokemon, `${this.effectState.layers}/6`);
			},
			onRestart(pokemon) {
				if (this.effectState.layers >= 6) return false;
				const oldLayers = this.effectState.layers;
				this.effectState.layers = Math.min(6, this.effectState.layers + 2);
				pokemon.m.stockpile = this.effectState.layers;
				this.add('-end', pokemon, 'stockpile' + oldLayers, '[silent]');
				this.add('-start', pokemon, 'stockpile' + this.effectState.layers);
				this.add('-stockpile', pokemon, `${this.effectState.layers}/6`);
			},
			onModifyDefPriority: 6,
			onModifyDef(def, pokemon) {
				const layers = pokemon.volatiles['stockpile']?.layers || 0;
				if (!layers) return;
				return this.chainModify(1 + 0.3 * layers);
			},
			onModifySpDPriority: 6,
			onModifySpD(spd, pokemon) {
				const layers = pokemon.volatiles['stockpile']?.layers || 0;
				if (!layers) return;
				return this.chainModify(1 + 0.3 * layers);
			},
			onEnd(pokemon) {
				pokemon.m.stockpile = 0;
				this.add('-end', pokemon, 'Stockpile');
				this.add('-stockpile', pokemon, '0/6');
			},
		},
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	strengthsap: {
		num: 668,
		accuracy: 100,
		basePower: 0,
		type: "Grass",
		category: "Status",
		name: "Strength Sap",
		pp: 8,
		priority: 0,
		flags: { drain: 1, protect: 1, reflectable: 1, mirror: 1, heal: 1, metronome: 1 },
		onHit(target, source) {
			if (target.boosts.atk === -6) return false;
			const atk = target.getStat('atk', false, true);
			const success = this.boost({ atk: -1 }, target, source, null, false, true);
			return !!(this.heal(atk, source, target) || success);
		},
		secondary: null,
		target: "normal",
	},
	stringshot: {
		num: 81,
		accuracy: 95,
		basePower: 0,
		type: "Bug",
		category: "Status",
		name: "String Shot",
		pp: 40,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		boosts: {spe: -2,},
		secondary: null,
		target: "allAdjacentFoes",
	},
	stuffcheeks: {
		num: 747,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Stuff Cheeks",
		pp: 16,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		onDisableMove(pokemon) { if (!pokemon.getItem().isBerry) pokemon.disableMove('stuffcheeks'); },
		onTry(source) { return source.getItem().isBerry; },
		onHit(pokemon) {
			if (!this.boost({ def: 2 })) return null;
			pokemon.eatItem(true);
		},
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	stunspore: {
		num: 78,
		accuracy: 85,
		basePower: 0,
		type: "Grass",
		category: "Status",
		name: "Stun Spore",
		pp: 48,
		priority: 0,
		flags: { infusible: 1, protect: 1, reflectable: 1, mirror: 1, metronome: 1, powder: 1 },
		status: 'par',
		secondary: null,
		target: "normal",
	},
	substitute: {
		num: 164,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Substitute",
		pp: 10,
		priority: 0,
		flags: { snatch: 1, nonsky: 1, metronome: 1 },
		volatileStatus: 'substitute',
		onTryHit(source) {
			if (source.volatiles['substitute']) {
				this.add('-fail', source, 'move: Substitute');
				return this.NOT_FAIL;
			}
			if (source.hp <= source.maxhp / 4 || source.maxhp === 1) { // Shedinja clause
				this.add('-fail', source, 'move: Substitute', '[weak]');
				return this.NOT_FAIL;
			}
		},
		onHit(target) { this.directDamage(target.maxhp / 4); },
		condition: {
			onStart(target, source, effect) {
				if (effect?.id === 'shedtail') { this.add('-start', target, 'Substitute', '[from] move: Shed Tail'); } 
				else { this.add('-start', target, 'Substitute'); }
				this.effectState.hp = Math.floor(target.maxhp / 4);
				if (target.volatiles['partiallytrapped']) {
					this.add('-end', target, target.volatiles['partiallytrapped'].sourceEffect, '[partiallytrapped]', '[silent]');
					delete target.volatiles['partiallytrapped'];
				}
			},
			onTryPrimaryHitPriority: -1,
			onTryPrimaryHit(target, source, move) {
				const shielded = target.hasItem?.('Ability Shield') || target.hasItem?.('abilityshield');
				if (target === source) return;
				if ((move.flags['bypasssub'] || move.infiltrates) && !shielded) { return; }
				if ((move.flags['bypasssub'] || move.infiltrates) && shielded) { this.add('-block', target, 'item: Ability Shield'); }
				let damage = this.actions.getDamage(source, target, move);
				if (!damage && damage !== 0) {
					this.add('-fail', source);
					this.attrLastMove('[still]');
					return null;
				}
				if (damage > target.volatiles['substitute'].hp) { damage = target.volatiles['substitute'].hp as number; }
				target.volatiles['substitute'].hp -= damage;
				source.lastDamage = damage;
				if (target.volatiles['substitute'].hp <= 0) {
					if (move.ohko) this.add('-ohko');
					target.removeVolatile('substitute');
				} else { this.add('-activate', target, 'move: Substitute', '[damage]'); }
				if (move.recoil || move.id === 'chloroblast') { this.damage(this.actions.calcRecoilDamage(damage, move, source), source, target, 'recoil'); }
				if (move.drain) { this.heal(Math.ceil(damage * move.drain[0] / move.drain[1]), source, target, 'drain'); }
				this.singleEvent('AfterSubDamage', move, null, target, source, move, damage);
				this.runEvent('AfterSubDamage', target, source, move, damage);
				return this.HIT_SUBSTITUTE;
			},
			onEnd(target) { this.add('-end', target, 'Substitute'); },
		},
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	sunnyday: {
		num: 241,
		accuracy: true,
		basePower: 0,
		type: "Fire",
		category: "Status",
		name: "Sunny Day",
		pp: 6,
		priority: 0,
		flags: { light: 1, solar: 1, metronome: 1 },
		weather: 'sunnyday',
		secondary: null,
		ignoreImmunity: true,
		desc: "Sets Sun for 5 turns [8 with Heat Rock]",
		shortDesc: "Sets Sun for 5 turns [8 with Heat Rock]",
		target: "all",
	},
	supersonic: {
		num: 48,
		accuracy: 55,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Supersonic",
		pp: 20,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, sound: 1, bypasssub: 1, metronome: 1 },
		volatileStatus: 'confusion',
		secondary: null,
		desc: "Confuses target; SOUND: This move bypasses substitutes",
		shortDesc: "Confuses target; SOUND",
		target: "normal",
	},
	swagger: {
		num: 207,
		accuracy: 85,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Swagger",
		pp: 24,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, allyanim: 1, metronome: 1 },
		volatileStatus: 'confusion',
		boosts: {atk: 2,},
		secondary: null,
		target: "normal",
	},
	swallow: {
		num: 256,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Swallow",
		pp: 16,
		priority: 0,
		guardActionCD: 0,
		flags: { snatch: 1, heal: 1, metronome: 1 },
		onTry(source, target, move) {
			if (move.sourceEffect === 'snatch') return;
			return !!source.volatiles['stockpile'];
		},
		onHit(pokemon) {
			const layers = pokemon.volatiles['stockpile']?.layers || 1;
			const healAmount = [1/8, 1/4, 3/8, 1/2, 3/4, 1];
			const success = !!this.heal(this.modify(pokemon.maxhp, healAmount[layers - 1]));
			if (!success) this.add('-fail', pokemon, 'heal');
			if (pokemon.volatiles['stockpile']) {
				pokemon.volatiles['stockpile'].layers--;
				if (pokemon.volatiles['stockpile'].layers <= 0) { pokemon.removeVolatile('stockpile'); }
				else {
					pokemon.m.stockpile = pokemon.volatiles['stockpile'].layers;
					this.add('-end', pokemon, 'stockpile' + (pokemon.volatiles['stockpile'].layers + 1));
					this.add('-start', pokemon, 'stockpile' + pokemon.volatiles['stockpile'].layers);
					this.add('-stockpile', pokemon, `${pokemon.volatiles['stockpile'].layers}/6`);
				}
			}
			return success || this.NOT_FAIL;
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "Heals based on # of Stockpile Stocks. After use, lose 1 Stock. Fails if user has 0 Stocks",
		shortDesc: "Heals based on # of Stockpile Stocks. After use, lose 1 Stock. Fails if user has 0 Stocks",
		target: "self",
	},
	sweetkiss: {
		num: 186,
		accuracy: 75,
		basePower: 0,
		type: "Fairy",
		category: "Status",
		name: "Sweet Kiss",
		pp: 16,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		volatileStatus: 'confusion',
		secondary: null,
		desc: "Confuses target",
		shortDesc: "Confuses target",
		target: "normal",
	},
	sweetscent: {
		num: 230,
		accuracy: 100,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Sweet Scent",
		pp: 20,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		boosts: {evasion: -2,},
		secondary: null,
		target: "allAdjacentFoes",
	},
	switcheroo: {
		num: 415,
		accuracy: 100,
		basePower: 0,
		type: "Dark",
		category: "Status",
		name: "Switcheroo",
		pp: 16,
		priority: 0,
		flags: { protect: 1, mirror: 1, allyanim: 1, noassist: 1, failcopycat: 1 },
		onTryImmunity(target) { return !target.hasAbility('stickyhold'); },
		onHit(target, source, move) {
			const yourItem = target.takeItem(source);
			const myItem = source.takeItem();
			if (target.item || source.item || (!yourItem && !myItem)) {
				if (yourItem) target.item = yourItem.id;
				if (myItem) source.item = myItem.id;
				return false;
			}
			if ((myItem && !this.singleEvent('TakeItem', myItem, source.itemState, target, source, move, myItem)) || (yourItem && !this.singleEvent('TakeItem', yourItem, target.itemState, source, target, move, yourItem))) {
				if (yourItem) target.item = yourItem.id;
				if (myItem) source.item = myItem.id;
				return false;
			}
			this.add('-activate', source, 'move: Trick', `[of] ${target}`);
			if (myItem) {
				target.setItem(myItem);
				this.add('-item', target, myItem, '[from] move: Switcheroo');
			} else { this.add('-enditem', target, yourItem, '[silent]', '[from] move: Switcheroo'); }
			if (yourItem) {
				source.setItem(yourItem);
				this.add('-item', source, yourItem, '[from] move: Switcheroo');
			} else { this.add('-enditem', source, myItem, '[silent]', '[from] move: Switcheroo'); }
		},
		secondary: null,
		target: "normal",
	},
	swordsdance: {
		num: 14,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Swords Dance",
		pp: 12,
		priority: 0,
		flags: { snatch: 1, dance: 1, metronome: 1 },
		boosts: {atk: 2,},
		secondary: null,
		ignoreImmunity: true,
		desc: "Boosts user's Attack [+2 stages]",
		shortDesc: "+2 ATK: User",
		target: "self",
	},
	synthesis: {
		num: 235,
		accuracy: true,
		basePower: 0,
		type: "Grass",
		category: "Status",
		name: "Synthesis",
		pp: 10,
		priority: 0,
		flags: { solar: 1, snatch: 1, heal: 1, metronome: 1 },
		onHit(pokemon) {
			let factor = 0.5;
			switch (pokemon.effectiveWeather()) {
			case 'sunnyday':
			case 'desolateland':
				factor = 0.667;
				break;
			case 'raindance':
			case 'primordialsea':
			case 'sandstorm':
			case 'hail':
			case 'snowscape':
				factor = 0.25;
				break;
			}
			const success = !!this.heal(this.modify(pokemon.maxhp, factor));
			if (!success) {
				this.add('-fail', pokemon, 'heal');
				return this.NOT_FAIL;
			}
			return success;
		},
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	tailglow: {
		num: 294,
		accuracy: true,
		basePower: 0,
		type: "Bug",
		category: "Status",
		name: "Tail Glow",
		pp: 20,
		priority: 0,
		flags: { light: 1, snatch: 1, metronome: 1 },
		boosts: {spa: 3,},
		secondary: null,
		ignoreImmunity: true,
		desc: "Boosts user's Special Attack [+3 stages]",
		shortDesc: "+3 Sp.ATK: User",
		target: "self",
	},
	tailwhip: {
		num: 39,
		accuracy: 100,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Tail Whip",
		pp: 30,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		boosts: {def: -1,},
		secondary: null,
		target: "allAdjacentFoes",
	},
	tailwind: {
		num: 366,
		accuracy: true,
		basePower: 0,
		type: "Flying",
		category: "Status",
		name: "Tailwind",
		pp: 6,
		priority: 0,
		flags: { snatch: 1, metronome: 1, wind: 1 },
		sideCondition: 'tailwind',
		condition: {
			duration: 4,
			durationCallback(target, source, effect) { return 4; },
			onSideStart(side, source) { this.add('-sidestart', side, 'move: Tailwind');  },
			onModifySpe(spe, pokemon) { return this.chainModify(2); },
			onSideResidualOrder: 26,
			onSideResidualSubOrder: 5,
			onSideEnd(side) { this.add('-sideend', side, 'move: Tailwind'); },
		},
		secondary: null,
		target: "allySide",
	},
	takeheart: {
		num: 850,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Take Heart",
		pp: 24,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		onHit(pokemon) {
			const success = !!this.boost({ spa: 1, spd: 1 });
			return pokemon.cureStatus() || success;
		},
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	tarshot: {
		num: 749,
		accuracy: 100,
		basePower: 0,
		type: "Rock",
		type2: "Fire",
		category: "Status",
		name: "Tar Shot",
		pp: 24,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		volatileStatus: 'tarshot',
		condition: {
			duration: 3,
			onStart(pokemon) {this.add('-start', pokemon, 'Tar Shot');},
			onTrapPokemon(pokemon) {if (!pokemon.trapped) {pokemon.tryTrap();}},
			onModifyPriority(priority, pokemon, target, move) {if (pokemon && pokemon.volatiles['tarshot']) {return priority - 0.1;}},
			onResidualOrder: 10,
			onResidualSubOrder: 2,
			onResidual(pokemon) { this.damage(pokemon.baseMaxhp / 10); },
			onDamagingHit(damage, target, source, move) {
				if (move.type === 'Fire') {
					this.add('-activate', target, 'ability: Tar Shot');
					this.add('-message', `A tar bubble exploded!`);
					const tarDamage = this.damage(target.baseMaxhp / 10, target, target);
				}
			},
			onEffectivenessPriority: -2,
			onEffectiveness(typeMod, target, type, move) {
				if (move.type !== 'Fire') return;
				if (!target) return;
				if (type !== target.getTypes()[0]) return;
				return typeMod + 1;
			},
		},
		secondary: null,
		desc: "Volatile: For 3 turns. Trap target, they are dealt 1/10HP per turn, Become 1 tier weaker to Fire type, and move last in their priority bracket. When hit by a Fire type move, they explode, dealing 1/10HP",
		shortDesc: "Volatile: For 3 turns. Trap target, they are dealt 1/10HP per turn, Become 1 tier weaker to Fire type, and move last in their priority bracket. When hit by a Fire type move, they explode, dealing 1/10HP",
		target: "normal",
	},
	taunt: {
		num: 269,
		accuracy: 100,
		basePower: 0,
		type: "Dark",
		category: "Status",
		name: "Taunt",
		pp: 20,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, bypasssub: 1, metronome: 1 },
		volatileStatus: 'taunt',
		condition: {
			duration: 3,
			onStart(target) {
				if (target.activeTurns && !this.queue.willMove(target)) { this.effectState.duration!++; }
				this.add('-start', target, 'move: Taunt');
			},
			onResidualOrder: 15,
			onEnd(target) { this.add('-end', target, 'move: Taunt'); },
			onDisableMove(pokemon) {
				for (const moveSlot of pokemon.moveSlots) {
					const move = this.dex.moves.get(moveSlot.id);
					if (move.category === 'Status' && move.id !== 'mefirst') { pokemon.disableMove(moveSlot.id); }
				}
			},
			onBeforeMovePriority: 5,
			onBeforeMove(attacker, defender, move) {
				if (move.category === 'Status' && move.id !== 'mefirst') {
					this.add('cant', attacker, 'move: Taunt', move);
					return false;
				}
			},
		},
		secondary: null,
		target: "normal",
	},
	tearfullook: {
		num: 715,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Tearful Look",
		pp: 20,
		priority: 0,
		flags: { reflectable: 1, mirror: 1, metronome: 1 },
		boosts: {atk: -1, spa: -1,},
		secondary: null,
		desc: "Lowers target's Attack and Special Attack [-1 stage]",
		shortDesc: "-1 ATK & Sp.ATK: Target",
		target: "normal",
	},
	teeterdance: {
		num: 298,
		accuracy: 100,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Teeter Dance",
		pp: 20,
		priority: 0,
		flags: { protect: 1, mirror: 1, dance: 1, metronome: 1 },
		volatileStatus: 'confusion',
		secondary: null,
		desc: "Confuses target",
		shortDesc: "Confuses target",
		target: "allAdjacent",
	},
	telekinesis: {
		num: 477,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Telekinesis",
		pp: 24,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, allyanim: 1, metronome: 1 },
		volatileStatus: 'discombobulated',
		onTryHit(target, source, move) { 
			if (this.field.getPseudoWeather('Gravity')) {
				this.attrLastMove('[still]');
				this.add('cant', source, 'move: Gravity', move);
				return null;
			}
		},
		onTryImmunity(target) {
			if (['Diglett', 'Dugtrio', 'Palossand', 'Sandygast'].includes(target.baseSpecies.baseSpecies) ||
				target.baseSpecies.name === 'Gengar-Mega') return false;
			if (target.volatiles['smackdown'] || target.volatiles['ingrain']) return false;
		},
		onModifyMove(move, source, target) {
			if (target && source.isAlly(target)) { move.target = 'allies'; }
			else { move.target = 'allAdjacentFoes'; }
		},
		// Discombobulate (the move) only lasts 2 turns, but Telekinesis's own version lasts 4 -
		// override the shared condition's default duration per-target after it's applied.
		onHit(target) { if (target.volatiles['discombobulated']) target.volatiles['discombobulated'].duration = 4; },
		onAfterMove(source, target, move) {
			const terrain = this.field.getTerrain();
			if (terrain && terrain.id === 'psychicterrain') {
				this.field.terrainState.boostedpsyparticle = true;
				this.add('-fieldactivate', 'Psychic Terrain particles amplified', `[of] ${source}`);
			}
		},
		secondary: null,
		desc: "Boosts weird particle of Psychic Terrain, allowing it to affect fliers. Discombobulates the user's side or the foe's side: for 4 turns, forces them airborne, prevents the use of Ground-type moves, and prevents attacks from missing them.",
		shortDesc: "Boosts weird particle of Psychic Terrain. Discombobulates user's or foe's side for 4 turns.",
		target: "normal",
	},
	teleport: {
		num: 100,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Teleport",
		pp: 20,
		priority: -6,
		flags: { metronome: 1 },
		onTry(source) { return !!this.canSwitch(source.side); },
		selfSwitch: true,
		secondary: null,
		ignoreImmunity: true,
		desc: "-6 priority. Switches user out",
		shortDesc: "-6 priority. Switches user out",
		target: "self",
	},
	throwshade: {
		num: 12016,
		accuracy: true,
		basePower: 0,
		type: "Rock",
		type2: "Dark",
		category: "Status",
		name: "Throw Shade",
		pp: 10,
		priority: 0,
		guardActionCD: 3,
		flags: {},
		priorityChargeCallback(source) { source.addVolatile('throwshade'); },
		selfSwitch: true,
		onHitField(target, source, move) {
			this.field.setWeather('sandstorm', source, move);
		},
		secondary: null,
		condition: {
			duration: 1,
			onBeforeMovePriority: 100,
			onBeforeMove(source, target, move) {
				if (move.id !== 'throwshade') return;
				this.add('-prepare', source, 'Throw Shade', '[premajor]');
			},
		},
		desc: "Sets Sandstorm for 5 turns, or 9 turns if the user holds a Smooth Rock, then switches the user out.",
		shortDesc: "Sets Sandstorm for 5 turns (9 with Smooth Rock), then switches out.",
		target: "all",
	},
	thunderwave: {
		num: 86,
		accuracy: 90,
		basePower: 0,
		type: "Electric",
		category: "Status",
		name: "Thunder Wave",
		pp: 8,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		status: 'par',
		ignoreImmunity: false,
		secondary: null,
		target: "normal",
	},
	tickle: {
		num: 321,
		accuracy: 100,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Tickle",
		pp: 20,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, allyanim: 1, metronome: 1 },
		boosts: {atk: -1, def: -1,},
		secondary: null,
		target: "normal",
	},
	tidyup: {
		num: 882,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Tidy Up",
		pp: 16,
		priority: 0,
		flags: {},
		onHit(pokemon) {
			let success = false;
			for (const active of this.getAllActive()) { if (active.removeVolatile('substitute')) success = true; }
			const removeAll = ['spikes', 'toxicspikes', 'stealthrock', 'stickyweb', 'caltrops', 'toxicthread'];
			const sides = [pokemon.side, ...pokemon.side.foeSidesWithConditions()];
			for (const side of sides) {
				for (const sideCondition of removeAll) {
					if (side.removeSideCondition(sideCondition)) {
						this.add('-sideend', side, this.dex.conditions.get(sideCondition).name);
						success = true;
					}
				}
			}
			if (success) this.add('-activate', pokemon, 'move: Tidy Up');
			return !!this.boost({ atk: 1, spe: 1 }, pokemon, pokemon, null, false, true) || success;
		},
		secondary: null,
		ignoreImmunity: true,
		target: "self",

	},
	topsyturvy: {
		num: 576,
		accuracy: true,
		basePower: 0,
		type: "Dark",
		category: "Status",
		name: "Topsy-Turvy",
		pp: 20,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, allyanim: 1, metronome: 1 },
		onHit(target) {
			let success = false;
			for (const i in target.boosts) {
				if (target.boosts[i as BoostID] === 0) continue;
				target.boosts[i as BoostID] = -target.boosts[i as BoostID];
				success = true;
			}
			if (!success) return false;
			this.add('-invertboost', target, '[from] move: Topsy-Turvy');
		},
		secondary: null,
		target: "normal",
	},
	torment: {
		num: 259,
		accuracy: 100,
		basePower: 0,
		type: "Dark",
		category: "Status",
		name: "Torment",
		pp: 24,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, bypasssub: 1, metronome: 1 },
		volatileStatus: 'torment',
		condition: {
			noCopy: true,
			onStart(pokemon, source, effect) {
				if (pokemon.volatiles['dynamax']) {
					delete pokemon.volatiles['torment'];
					return false;
				}
				this.add('-start', pokemon, 'Torment');
			},
			onEnd(pokemon) { this.add('-end', pokemon, 'Torment'); },
			onDisableMove(pokemon) { if (pokemon.lastMove && pokemon.lastMove.id !== 'struggle') pokemon.disableMove(pokemon.lastMove.id); },
		},
		secondary: null,
		target: "normal",
	},
	toxic: {
		num: 92,
		accuracy: 90,
		basePower: 0,
		type: "Poison",
		category: "Status",
		name: "Toxic",
		pp: 12,
		priority: 0,
		flags: { infusible: 1, protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		// No Guard-like effect for Poison type users implemented in Scripts#tryMoveHit
		status: 'tox',
		secondary: null,
		target: "normal",
	},
	toxicdiscourse: {
		num: 12017,
		accuracy: true,
		basePower: 0,
		type: "Poison",
		type2: "Dark",
		category: "Status",
		name: "Toxic Discourse",
		pp: 10,
		priority: 0,
		guardActionCD: 3,
		flags: { nonsky: 1, metronome: 1 },
		priorityChargeCallback(source) { source.addVolatile('toxicdiscourse'); },
		terrain: 'toxicterrain',
		selfSwitch: true,
		secondary: null,
		condition: {
			duration: 1,
			onBeforeMovePriority: 100,
			onBeforeMove(source, target, move) {
				if (move.id !== 'toxicdiscourse') return;
				this.add('-prepare', source, 'Toxic Discourse', '[premajor]');
			},
		},
		ignoreImmunity: true,
		desc: "Sets Toxic Terrain and switches the user out.",
		shortDesc: "Sets Toxic Terrain, then switches out.",
		target: "all",
	},
	toxicspikes: {
		num: 390,
		accuracy: true,
		basePower: 0,
		type: "Poison",
		category: "Status",
		name: "Toxic Spikes",
		pp: 20,
		priority: 0,
		flags: { reflectable: 1, nonsky: 1, metronome: 1, mustpressure: 1 },
		sideCondition: 'toxicspikes',
		condition: {
			// this is a side condition
			onSideStart(side) {
				this.add('-sidestart', side, 'move: Toxic Spikes');
				this.effectState.layers = 1;
			},
			onSideRestart(side) {
				if (this.effectState.layers >= 2) return false;
				this.add('-sidestart', side, 'move: Toxic Spikes');
				this.effectState.layers++;
			},
			onSwitchIn(pokemon) {
				if (!pokemon.isGrounded()) return;
				if (pokemon.hasType('Poison')) {
					this.add('-sideend', pokemon.side, 'move: Toxic Spikes', `[of] ${pokemon}`);
					pokemon.side.removeSideCondition('toxicspikes');
				} else if (pokemon.hasType('Steel') || pokemon.hasItem('heavydutyboots') || pokemon.hasType('Bug')) {
				} else if (this.effectState.layers >= 2) { pokemon.trySetStatus('tox', pokemon.side.foe.active[0]); } 
				else { pokemon.trySetStatus('psn', pokemon.side.foe.active[0]); }
			},
		},
		secondary: null,
		target: "foeSide",
	},
	toxicterrain: {
		num: 1273,
		accuracy: true,
		basePower: 0,
		type: "Poison",
		category: "Status",
		name: "Toxic Terrain",
		pp: 16,
		priority: 0,
		flags: { nonsky: 1, metronome: 1 },
		terrain: 'toxicterrain',
		secondary: null,
		ignoreImmunity: true,
		desc: "Sets Toxic Terrain for 4 turns [11 with Terrain Extender]",
		shortDesc: "Sets Toxic Terrain for 4 turns [11 with Terrain Extender]",
		target: "all",
	},
	toxicthread: {
		num: 672,
		accuracy: true,
		basePower: 0,
		type: "Bug",
		type2: "Poison",
		category: "Status",
		name: "Toxic Thread",
		pp: 8,
		priority: 0,
		flags: { reflectable: 1, nonsky: 1, metronome: 1 },
		sideCondition: 'toxicthread',
		condition: {
			onSideStart(side) { this.add('-sidestart', side, 'move: Toxic Thread'); },
			onSwitchIn(pokemon) {
				if (!pokemon.isGrounded() || pokemon.hasItem('heavydutyboots')) return;
				this.boost({spe: -1}, pokemon, pokemon.side.foe.active[0], this.dex.getActiveMove('toxicthread'));
				if (pokemon.hasType('Poison') || pokemon.hasType('Steel')) return;
				if (this.field.isTerrain('toxicterrain')) { pokemon.trySetStatus('tox', pokemon.side.foe.active[0]);
				} else { pokemon.trySetStatus('psn', pokemon.side.foe.active[0]); }
			},
			onSideResidualOrder: 26,
			onSideResidualSubOrder: 11,
		},
		secondary: null,
		desc: "Grounded Entry hazard that lowers Speed [-1 stage] and Poisons the target [Toxic Poison under Toxic Terrain]. Cannot be absorbed by Poison types",
		shortDesc: "Grounded Entry hazard that lowers Speed [-1 stage] and Poisons the target [Toxic Poison under Toxic Terrain]. Cannot be absorbed by Poison types",
		target: "foeSide",
	},
	transform: {
		num: 144,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Transform",
		pp: 16,
		priority: 0,
		flags: { allyanim: 1, failencore: 1, noassist: 1, failcopycat: 1, failmimic: 1, failinstruct: 1, nosketch: 1, },
		onHit(target, pokemon) { if (!pokemon.transformInto(target)) { return false; } },
		secondary: null,
		target: "normal",
	},
	trick: {
		num: 271,
		accuracy: 100,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Trick",
		pp: 16,
		priority: 0,
		flags: { protect: 1, mirror: 1, allyanim: 1, noassist: 1, failcopycat: 1 },
		onTryImmunity(target) { return !target.hasAbility('stickyhold'); },
		onHit(target, source, move) {
			const yourItem = target.takeItem(source);
			const myItem = source.takeItem();
			if (target.item || source.item || (!yourItem && !myItem)) {
				if (yourItem) target.item = yourItem.id;
				if (myItem) source.item = myItem.id;
				return false;
			}
			if ((myItem && !this.singleEvent('TakeItem', myItem, source.itemState, target, source, move, myItem)) || (yourItem && !this.singleEvent('TakeItem', yourItem, target.itemState, source, target, move, yourItem))) {
				if (yourItem) target.item = yourItem.id;
				if (myItem) source.item = myItem.id;
				return false;
			}
			this.add('-activate', source, 'move: Trick', `[of] ${target}`);
			if (myItem) {
				target.setItem(myItem);
				this.add('-item', target, myItem, '[from] move: Trick');
			} else { this.add('-enditem', target, yourItem, '[silent]', '[from] move: Trick'); }
			if (yourItem) {
				source.setItem(yourItem);
				this.add('-item', source, yourItem, '[from] move: Trick');
			} else { this.add('-enditem', source, myItem, '[silent]', '[from] move: Trick'); }
		},
		secondary: null,
		target: "normal",
	},
	trickroom: {
		num: 433,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Trick Room",
		pp: 6,
		priority: -7,
		flags: { mirror: 1, metronome: 1 },
		pseudoWeather: 'trickroom',
		condition: {
			duration: 5,
			// Shared by Roar of Time (2 turns) - sourceEffect is whichever move actually set the
			// room, since both moves' pseudoWeather field resolves to this same condition.
			durationCallback(source, effect, sourceEffect) { return sourceEffect?.id === 'roaroftime' ? 2 : 5; },
			onFieldStart(target, source) {
				this.add('-fieldstart', 'move: Trick Room', `[of] ${source}`, `[duration] ${this.effectState.duration}`);
			},
			onFieldRestart(target, source) { this.field.removePseudoWeather('trickroom'); },
			// Speed modification is changed in Pokemon.getActionSpeed() in sim/pokemon.js
			onFieldResidualOrder: 27,
			onFieldResidualSubOrder: 1,
			onFieldEnd() { this.add('-fieldend', 'move: Trick Room'); },
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "-7 priority. Sets Trick Room for 5 turns, reversing the speed order. Slower pokemon move first [priority is unaffected]",
		shortDesc: "-7 priority. Sets Trick Room for 5 turns",
		target: "all",
	},
	turbulentwinds: {
		num: 12003,
		accuracy: true,
		basePower: 0,
		type: "Flying",
		category: "Status",
		name: "Turbulent Winds",
		pp: 6,
		priority: 0,
		flags: { wind: 1, metronome: 1 },
		weather: 'turbulentwinds',
		secondary: null,
		ignoreImmunity: true,
		desc: "Sets Turbulent Winds for 7 turns [11 with Aeolic Rock]",
		shortDesc: "Sets Turbulent Winds for 7 turns [11 with Aeolic Rock]",
		target: "all",
	},
	victorydance: {
		num: 837,
		accuracy: true,
		basePower: 0,
		type: "Fighting",
		category: "Status",
		name: "Victory Dance",
		pp: 12,
		priority: 0,
		flags: { snatch: 1, dance: 1, metronome: 1 },
		boosts: {atk: 1, def: 1, spe: 1,},
		secondary: null,
		ignoreImmunity: true,
		desc: "Boosts user's Attack, Defense, and Speed [+2 stages]",
		shortDesc: "+2 ATK & DEF & SPE: User",
		target: "self",
	},
	whirlwind: {
		num: 18,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Whirlwind",
		pp: 20,
		priority: -6,
		flags: { launch: 1, wind: 1, reflectable: 1, mirror: 1, bypasssub: 1, allyanim: 1, metronome: 1, noassist: 1, failcopycat: 1 },
		forceSwitch: true,
		secondary: null,
		desc: "-6 priority. Forces target to switch out, and drags in a random teammate. If there are no teammates to switch to, Roar fails",
		shortDesc: "-6 priority. Phases target out",
		target: "normal",
	},
	wideguard: {
		num: 469,
		accuracy: true,
		basePower: 0,
		type: "Rock",
		category: "Status",
		name: "Wide Guard",
		pp: 16,
		priority: 3,
		flags: { snatch: 1 },
		sideCondition: 'wideguard',
		onTry() { return !!this.queue.willAct(); },
		onHitSide(side, source) { source.addVolatile('stall'); },
		condition: {
			duration: 1,
			onSideStart(target, source) { this.add('-singleturn', source, 'Wide Guard'); },
			onTryHitPriority: 4,
			onTryHit(target, source, move) {
				// Wide Guard blocks all spread moves
				if (move?.target !== 'allAdjacent' && move.target !== 'allAdjacentFoes') { return; }
				this.add('-activate', target, 'move: Wide Guard');
				const lockedmove = source.getVolatile('lockedmove');
				if (lockedmove) { if (source.volatiles['lockedmove'].duration === 2) { delete source.volatiles['lockedmove']; } }
				if (move.pierce) {
					target.getMoveHitData(move).pierced = move.pierce;
					return;
				}
				return this.NOT_FAIL;
			},
		},
		secondary: null,
		desc: "+3 priority. Protects user and ally from spread moves",
		shortDesc: "+3 priority. Protects user and ally from spread moves",
		target: "allySide",
	},
	willowisp: {
		num: 261,
		accuracy: 85,
		basePower: 0,
		type: "Ghost",
		category: "Status",
		name: "Will-O-Wisp",
		pp: 10,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		status: 'brn',
		secondary: null,
		target: "normal",
	},
	wish: {
		num: 273,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Wish",
		pp: 24,
		priority: 0,
		flags: { snatch: 1, heal: 1, metronome: 1 },
		slotCondition: 'Wish',
		condition: {
			onStart(pokemon, source) {
				this.effectState.hp = source.maxhp / 2;
				this.effectState.startingTurn = this.getOverflowedTurnCount();
				if (this.effectState.startingTurn === 255) { this.hint(`In Gen 8+, Wish will never resolve when used on the ${this.turn}th turn.`); }
			},
			onResidualOrder: 4,
			onResidualSubOrder: 2,
			onResidual(target: Pokemon) {
				if (this.getOverflowedTurnCount() <= this.effectState.startingTurn) return;
				target.side.removeSlotCondition(this.getAtSlot(this.effectState.sourceSlot), 'wish');
			},
			onEnd(target) {
				if (target && !target.fainted) {
					const damage = this.heal(this.effectState.hp, target, target);
					if (damage) { this.add('-heal', target, target.getHealth, '[from] move: Wish', '[wisher] ' + this.effectState.source.name); }
				}
			},
		},
		secondary: null,
		ignoreImmunity: true,
		target: "self",
	},
	withdraw: {
		num: 110,
		accuracy: true,
		basePower: 0,
		type: "Water",
		category: "Status",
		name: "Withdraw",
		pp: 48,
		priority: 0,
		guardActionCD: 0,
		flags: { snatch: 1, metronome: 1 },
		boosts: {def: 1,},
		onHit(target) {target.addVolatile('withdraw');},
		condition: {
			onStart(pokemon) {
				this.add('-start', pokemon, 'move: Withdraw');
				this.add('-message', `${pokemon.name} withdrew into its shell!`);
			},
			onDamage(damage, target, source, effect) {if (effect && effect.effectType === 'Move') {return this.chainModify(0.5);}},
			onEnd(target) {this.add('-end', target, 'Withdraw');},
		},
		secondary: null,
		ignoreImmunity: true,
		desc: "Boosts user's Defense [+1 stages]. Halves damage taken till end of turn",
		shortDesc: "+1 DEF: User. Halves damage taken till end of turn",
		target: "self",
	},
	wonderroom: {
		num: 472,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		name: "Wonder Room",
		pp: 16,
		priority: 0,
		flags: { mirror: 1, metronome: 1 },
		pseudoWeather: 'wonderroom',
		condition: {
			duration: 5,
			durationCallback(source, effect) { return 5; },
			onModifyMove(move, source, target) { // This code is for moves that use defensive stats as the attacking stat; see below for most of the implementation
				if (!move.overrideOffensiveStat) return;
				const statAndBoosts = move.overrideOffensiveStat;
				if (!['def', 'spd'].includes(statAndBoosts)) return;
				move.overrideOffensiveStat = statAndBoosts === 'def' ? 'spd' : 'def';
				this.hint(`${move.name} uses ${statAndBoosts === 'def' ? '' : 'Sp. '}Def boosts when Wonder Room is active.`);
			},
			onFieldStart(field, source) { this.add('-fieldstart', 'move: Wonder Room', `[of] ${source}`);  },
			onFieldRestart(target, source) { this.field.removePseudoWeather('wonderroom'); },
			// Swapping defenses partially implemented in sim/pokemon.js:Pokemon#calculateStat and Pokemon#getStat
			onFieldResidualOrder: 27,
			onFieldResidualSubOrder: 5,
			onFieldEnd() { this.add('-fieldend', 'move: Wonder Room'); },
		},
		secondary: null,
		ignoreImmunity: true,
		target: "all",
	},
	workup: {
		num: 526,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Work Up",
		pp: 30,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		boosts: {atk: 1, spa: 1,},
		secondary: null,
		ignoreImmunity: true,
		desc: "Boosts user's Attack and Special Attack [+1 stages]",
		shortDesc: "+1 ATK & Sp.ATK: User",
		target: "self",
	},
	worryseed: {
		num: 388,
		accuracy: 100,
		basePower: 0,
		type: "Grass",
		category: "Status",
		name: "Worry Seed",
		pp: 16,
		priority: 0,
		flags: { infusible: 1, protect: 1, reflectable: 1, mirror: 1, allyanim: 1, metronome: 1 },
		onTryImmunity(target) { if (target.hasAbility('truant') || target.hasAbility('insomnia')) { return false; } }, // Truant and Insomnia have special treatment; they fail before checking accuracy and will double Stomping Tantrum's BP
		onTryHit(target) {
			const targetAbilities = [target.getAbility(1), target.getAbility(2)].filter(a => a.id);
			if (targetAbilities.some(a => a.flags['cantsuppress'])) return false;
		},
		onHit(target, source) {
			const oldAbility = target.setAbility('insomnia');
			if (!oldAbility) return oldAbility as false | null;
			if (target.status === 'slp') target.cureStatus();
		},
		secondary: null,
		target: "normal",
	},
	yawn: {
		num: 281,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		name: "Yawn",
		pp: 16,
		priority: -2,
		flags: { breath: 1, protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		status: 'drowsy',
		secondary: null,
		desc: "Makes target Drowsy",
		shortDesc: "Makes target Drowsy",
		target: "normal",
	},
	//#region SYNTHETIC MOVES
	aftermath: {
		accuracy: true,
		basePower: 0,
		type: "Banal",
		category: "Physical",
		name: "Aftermath",
		pp: 1,
		priority: 0,
		flags: { explosive: 1, },
		willCrit: false,
		damageCallback(pokemon) { return Math.max(1, Math.floor(pokemon.maxhp / 4)); },
		desc: "This move is tied to an ability effect. If you're seeing this, something is wrong",
		shortDesc: "This move is tied to an ability effect. If you're seeing this, something is wrong",
		target: "allAdjacent",
	},
	fluxscraps: {
		num: -1096,
		accuracy: true,
		basePower: 0,
		type: "Steel",
		category: "Status",
		name: "Flux Scraps",
		pp: 1,
		priority: 0,
		flags: { metronome: 1 },
		sideCondition: 'fluxscraps',
		condition: {
			onSideStart(side) { this.add('-sidestart', side, 'move: Flux Scraps'); },
			onSideEnd(side) { this.add('-sideend', side, 'move: Flux Scraps'); },
			onSwitchIn(pokemon) {
				if (pokemon.hasItem('heavydutyboots')) return;
				const typeMod = this.clampIntRange(pokemon.runEffectiveness(this.dex.getActiveMove('fluxscraps')), -6, 6);
				this.damage(pokemon.maxhp * (2 ** typeMod) / 8);
			},
		},
		secondary: null,
		target: "foeSide",
	},
	pressurizedcell: {
		accuracy: true,
		basePower: 40,
		type: "Electric",
		category: "Special",
		name: "Pressurized Cell",
		pp: 1,
		priority: 0,
		critRatio: 4,
		flags: { explosive: 1, },
		willCrit: false,
		desc: "This move is tied to an ability effect. If you're seeing this, something is wrong",
		shortDesc: "This move is tied to an ability effect. If you're seeing this, something is wrong",
		target: "allAdjacent",
	},
	resonance: {
		accuracy: true,
		basePower: 0,
		type: "???",
		category: "Special",
		name: "Resonance",
		pp:1,
		priority: 0,
		flags: { sound: 1, },
		willCrit: false,
		desc: "This move is tied to an ability effect. If you're seeing this, something is wrong",
		shortDesc: "This move is tied to an ability effect. If you're seeing this, something is wrong",
		target: "allAdjacentFoes",
	},
	seismiccore: {
		accuracy: true,
		basePower: 55,
		type: "Fire",
		category: "Physical",
		name: "Seismic Core",
		pp:1,
		priority: 0,
		critRatio: 4,
		flags: { bomb: 1, },
		willCrit: false,
		onModifyMove(move, pokemon) { if (pokemon.getStat('spa', false, true) > pokemon.getStat('atk', false, true)) { move.category = 'Special'; } },
		desc: "This move is tied to an ability effect. If you're seeing this, something is wrong",
		shortDesc: "This move is tied to an ability effect. If you're seeing this, something is wrong",
		target: "normal",
	},
	//#region PAST GEN MOVES
	minimize: {
		num: 107,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		isNonstandard: "Past",
		name: "Minimize",
		pp: 10,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		volatileStatus: 'minimize',
		condition: {
			noCopy: true,
			onRestart: () => null,
			onSourceModifyDamage(damage, source, target, move) {
				const boostedMoves = [
					'stomp', 'steamroller', 'bodyslam', 'flyingpress', 'dragonrush', 'heatcrash', 'heavyslam', 'maliciousmoonsault', 'supercellslam',
				];
				if (boostedMoves.includes(move.id)) {
					return this.chainModify(2);
				}
			},
			onAccuracy(accuracy, target, source, move) {
				const boostedMoves = [
					'stomp', 'steamroller', 'bodyslam', 'flyingpress', 'dragonrush', 'heatcrash', 'heavyslam', 'maliciousmoonsault', 'supercellslam',
				];
				if (boostedMoves.includes(move.id)) {
					return true;
				}
				return accuracy;
			},
		},
		boosts: {evasion: 2,},
		secondary: null,
		target: "self",
	},
	fissure: {
		num: 90,
		accuracy: 30,
		basePower: 0,
		category: "Physical",
		isNonstandard: "Past",
		name: "Fissure",
		pp: 5,
		priority: 0,
		flags: { protect: 1, mirror: 1, nonsky: 1, metronome: 1 },
		ohko: true,
		target: "normal",
		type: "Ground",
		contestType: "Tough",
	},
	sheercold: {
		num: 329,
		accuracy: 30,
		basePower: 0,
		category: "Special",
		isNonstandard: "Past",
		name: "Sheer Cold",
		pp: 5,
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		ohko: 'Ice',
		target: "normal",
		type: "Ice",
		contestType: "Beautiful",
	},
	guillotine: {
		num: 12,
		accuracy: 30,
		basePower: 0,
		category: "Physical",
		isNonstandard: "Past",
		name: "Guillotine",
		pp: 5,
		priority: 0,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		ohko: true,
		target: "normal",
		type: "Normal",
		contestType: "Cool",
	},
	anchorshot: {
		num: 677,
		accuracy: 100,
		basePower: 80,
		type: "Steel",
		category: "Physical",
		isNonstandard: "Past",
		name: "Anchor Shot",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 100, onHit(target, source, move) { if (source.isActive) target.addVolatile('trapped', source, move, 'trapper'); } },
		target: "normal",
	},
	chipaway: {
		num: 498,
		accuracy: 100,
		basePower: 70,
		type: "Normal",
		category: "Physical",
		isNonstandard: "Past",
		name: "Chip Away",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		ignoreDefensive: true,
		ignoreEvasion: true,
		secondary: null,
		target: "normal",
	},
	cometpunch: {
		num: 4,
		accuracy: 85,
		basePower: 18,
		type: "Normal",
		category: "Physical",
		isNonstandard: "Past",
		name: "Comet Punch",
		pp: 15,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, punch: 1, metronome: 1 },
		multihit: [2, 5],
		secondary: null,
		target: "normal",
	},
	constrict: {
		num: 132,
		accuracy: 100,
		basePower: 10,
		type: "Normal",
		category: "Physical",
		isNonstandard: "Past",
		name: "Constrict",
		pp: 35,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 10, boosts: {spe: -1,}, },
		target: "normal",
	},
	dizzypunch: {
		num: 146,
		accuracy: 100,
		basePower: 70,
		type: "Normal",
		category: "Physical",
		isNonstandard: "Past",
		name: "Dizzy Punch",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, punch: 1, metronome: 1 },
		secondary: { chance: 20, volatileStatus: 'confusion', },
		target: "normal",
	},
	doubleironbash: {
		num: 742,
		accuracy: 100,
		basePower: 60,
		type: "Steel",
		category: "Physical",
		isNonstandard: "Past",
		name: "Double Iron Bash",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, punch: 1 },
		multihit: 2,
		secondary: { chance: 30, volatileStatus: 'flinch', },
		target: "normal",
	},
	doubleslap: {
		num: 3,
		accuracy: 85,
		basePower: 15,
		type: "Normal",
		category: "Physical",
		isNonstandard: "Past",
		name: "Double Slap",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		multihit: [2, 5],
		secondary: null,
		target: "normal",
	},
	dualchop: {
		num: 530,
		accuracy: 90,
		basePower: 40,
		type: "Dragon",
		category: "Physical",
		isNonstandard: "Past",
		name: "Dual Chop",
		pp: 15,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		multihit: 2,
		secondary: null,
		target: "normal",
	},
	dynamicpunch: {
		num: 223,
		accuracy: 20,
		basePower: 100,
		type: "Fighting",
		category: "Physical",
		isNonstandard: "Past",
		name: "Dynamic Punch",
		pp: 6,
		priority: 0,
		critRatio: 0,
		flags: { contact: 1, punch: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 100, volatileStatus: 'confusion', },
		desc: "Confuses the target",
		shortDesc: "100% Confuse",
		target: "normal",
	},
	feintattack: {
		num: 185,
		accuracy: true,
		basePower: 60,
		type: "Dark",
		category: "Physical",
		isNonstandard: "Past",
		name: "Feint Attack",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		target: "normal",
	},
	fishiousrend: {
		num: 755,
		accuracy: 100,
		basePower: 85,
		basePowerCallback(pokemon, target, move) {
			if (target.newlySwitched || this.queue.willMove(target)) {
				this.debug('Fishious Rend damage boost');
				return move.basePower * 2;
			}
			this.debug('Fishious Rend NOT boosted');
			return move.basePower;
		},
		type: "Water",
		category: "Physical",
		isNonstandard: "Past",
		name: "Fishious Rend",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1, bite: 1 },
		secondary: null,
		target: "normal",

	},
	frustration: {
		num: 218,
		accuracy: 100,
		basePower: 0,
		basePowerCallback(pokemon) { return Math.floor(((255 - pokemon.happiness) * 10) / 25) || 1; },
		type: "Normal",
		category: "Physical",
		isNonstandard: "Past",
		name: "Frustration",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		target: "normal",
	},
	heartstamp: {
		num: 531,
		accuracy: 100,
		basePower: 60,
		type: "Psychic",
		category: "Physical",
		isNonstandard: "Past",
		name: "Heart Stamp",
		pp: 25,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 30, volatileStatus: 'flinch', },
		target: "normal",
	},
	hyperfang: {
		num: 158,
		accuracy: 90,
		basePower: 80,
		type: "Normal",
		category: "Physical",
		isNonstandard: "Past",
		name: "Hyper Fang",
		pp: 15,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1, bite: 1 },
		secondary: { chance: 10, volatileStatus: 'flinch', },
		target: "normal",
	},
	iceball: {
		num: 301,
		accuracy: 90,
		basePower: 30,
		basePowerCallback(pokemon, target, move) {
			let bp = move.basePower;
			const iceballData = pokemon.volatiles['iceball'];
			if (iceballData?.hitCount) { bp *= 2 ** iceballData.contactHitCount; }
			if (iceballData && pokemon.status !== 'slp' && !pokemon.hasAbility('comatose') && !pokemon.hasAbility('dreamer')) {
				iceballData.hitCount++;
				iceballData.contactHitCount++;
				if (iceballData.hitCount < 5) { iceballData.duration = 2; }
			}
			if (pokemon.volatiles['defensecurl']) { bp *= 2; }
			this.debug(`BP: ${bp}`);
			return bp;
		},
		type: "Ice",
		category: "Physical",
		isNonstandard: "Past",
		name: "Ice Ball",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1, bullet: 1, noparentalbond: 1 },
		onModifyMove(move, pokemon, target) {
			if (pokemon.volatiles['iceball'] || pokemon.status === 'slp' || pokemon.hasAbility('comatose') || pokemon.hasAbility('dreamer') || !target) return;
			pokemon.addVolatile('iceball');
			if (move.sourceEffect) pokemon.lastMoveTargetLoc = pokemon.getLocOf(target);
		},
		onAfterMove(source, target, move) {
			const iceballData = source.volatiles["iceball"];
			if (
				iceballData &&
				iceballData.hitCount === 5 &&
				iceballData.contactHitCount < 5
				// this conditions can only be met in gen7 and gen8dlc1
				// see `disguise` and `iceface` abilities in the resp mod folders
			) {
				source.addVolatile("rolloutstorage");
				source.volatiles["rolloutstorage"].contactHitCount =
				iceballData.contactHitCount;
			}
		},

		condition: {
			duration: 1,
			onLockMove: 'iceball',
			onStart() {
				this.effectState.hitCount = 0;
				this.effectState.contactHitCount = 0;
			},
			onResidual(target) {
				if (target.lastMove && target.lastMove.id === 'struggle') {
					// don't lock
					delete target.volatiles['iceball'];
				}
			},
		},
		secondary: null,
		target: "normal",
	},
	karatechop: {
		num: 2,
		accuracy: 100,
		basePower: 50,
		type: "Fighting",
		category: "Physical",
		isNonstandard: "Past",
		name: "Karate Chop",
		pp: 25,
		priority: 0,
		flags: { contact: 1, crash: 1, protect: 1, mirror: 1, metronome: 1 },
		critRatio: 2,
		secondary: null,
		desc: "If this move misses, user takes recoil damage [In Indigo Starstorm, this includes damage that would have been dealt had the target not reached 0HP first]",
		shortDesc: "User takes recoil on miss",
		target: "normal",
	},
	landswrath: {
		num: 616,
		accuracy: 100,
		basePower: 90,
		type: "Ground",
		category: "Physical",
		isNonstandard: "Past",
		name: "Land's Wrath",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, nonsky: 1, metronome: 1 },
		secondary: null,
		target: "allAdjacentFoes",
	},
	meteorassault: {
		num: 794,
		accuracy: 100,
		basePower: 150,
		type: "Fighting",
		category: "Physical",
		isNonstandard: "Past",
		name: "Meteor Assault",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { recharge: 1, protect: 1, mirror: 1, failinstruct: 1 },
		self: {volatileStatus: 'mustrecharge',},
		secondary: null,
		desc: "User must recharge the turn after this move is used.",
		shortDesc: "User must recharge the turn after this move is used.",
		target: "normal",

	},
	multiattack: {
		num: 718,
		accuracy: 100,
		basePower: 120,
		type: "Normal",
		category: "Physical",
		isNonstandard: "Past",
		name: "Multi-Attack",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		onModifyType(move, pokemon) {
			if (pokemon.ignoringItem()) return;
			move.type = this.runEvent('Memory', pokemon, null, move, 'Normal');
		},
		secondary: null,
		target: "normal",
	},
	naturalgift: {
		num: 363,
		accuracy: 100,
		basePower: 0,
		type: "Normal",
		category: "Physical",
		isNonstandard: "Past",
		name: "Natural Gift",
		pp: 15,
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onModifyType(move, pokemon) {
			if (pokemon.ignoringItem()) return;
			const item = pokemon.getItem();
			if (!item.naturalGift) return;
			move.type = item.naturalGift.type;
		},
		onPrepareHit(target, pokemon, move) {
			if (pokemon.ignoringItem()) return false;
			const item = pokemon.getItem();
			if (!item.naturalGift) return false;
			move.basePower = item.naturalGift.basePower;
			this.debug(`BP: ${move.basePower}`);
			pokemon.setItem('');
			pokemon.lastItem = item.id;
			pokemon.usedItemThisTurn = true;
			this.runEvent('AfterUseItem', pokemon, null, null, item);
		},
		secondary: null,
		target: "normal",
	},
	plasmafists: {
		num: 721,
		accuracy: 100,
		basePower: 100,
		type: "Electric",
		category: "Physical",
		isNonstandard: "Past",
		name: "Plasma Fists",
		pp: 15,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, punch: 1 },
		pseudoWeather: 'iondeluge',
		secondary: null,
		target: "normal",
	},
	punishment: {
		num: 386,
		accuracy: 100,
		basePower: 0,
		basePowerCallback(pokemon, target) {
			let power = 60 + 20 * target.positiveBoosts();
			if (power > 200) power = 200;
			this.debug(`BP: ${power}`);
			return power;
		},
		type: "Dark",
		category: "Physical",
		isNonstandard: "Past",
		name: "Punishment",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		target: "normal",
	},
	rage: {
		num: 99,
		accuracy: 100,
		basePower: 20,
		type: "Normal",
		category: "Physical",
		isNonstandard: "Past",
		name: "Rage",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		self: {volatileStatus: 'rage',},
		condition: {
			onStart(pokemon) { this.add('-singlemove', pokemon, 'Rage'); },
			onHit(target, source, move) { if (target !== source && move.category !== 'Status') { this.boost({ atk: 1 }); } },
			onBeforeMovePriority: 100,
			onBeforeMove(pokemon) {
				this.debug('removing Rage before attack');
				pokemon.removeVolatile('rage');
			},
		},
		secondary: null,
		target: "normal",
	},
	return: {
		num: 216,
		accuracy: 100,
		basePower: 0,
		basePowerCallback(pokemon) { return Math.floor((pokemon.happiness * 10) / 25) || 1; },
		type: "Normal",
		category: "Physical",
		isNonstandard: "Past",
		name: "Return",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		target: "normal",
	},
	rollingkick: {
		num: 27,
		accuracy: 85,
		basePower: 60,
		type: "Fighting",
		category: "Physical",
		isNonstandard: "Past",
		name: "Rolling Kick",
		pp: 15,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 30, volatileStatus: 'flinch', },
		target: "normal",
	},
	secretpower: {
		num: 290,
		accuracy: 100,
		basePower: 70,
		type: "Normal",
		category: "Physical",
		isNonstandard: "Past",
		name: "Secret Power",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onModifyMove(move, pokemon) {
			if (this.field.isTerrain('')) return;
		move.secondaries = [];
			if (this.field.isTerrain('electricterrain')) { move.secondaries.push({ chance: 30, status: 'par', }); } 
			else if (this.field.isTerrain('grassyterrain')) { move.secondaries.push({ chance: 30, status: 'slp', }); } 
			else if (this.field.isTerrain('mistyterrain')) { move.secondaries.push({ chance: 30, boosts: {spa: -1,},}); } 
			else if (this.field.isTerrain('psychicterrain')) { move.secondaries.push({ chance: 30, boosts: { spe: -1, }, }); }
		},
		secondary: { chance: 30, status: 'par', },
		target: "normal",
	},
	skullbash: {
		num: 130,
		accuracy: 100,
		basePower: 130,
		type: "Normal",
		category: "Physical",
		isNonstandard: "Past",
		name: "Skull Bash",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, charge: 1, protect: 1, mirror: 1, metronome: 1, nosleeptalk: 1, failinstruct: 1 },
		onTryMove(attacker, defender, move) {
			if (attacker.removeVolatile(move.id)) { return; }
			this.add('-prepare', attacker, move.name);
			this.boost({ def: 1 }, attacker, attacker, move);
			if (!this.runEvent('ChargeMove', attacker, defender, move)) { return; }
			attacker.addVolatile('twoturnmove', defender);
			return null;
		},
		secondary: null,
		desc: "Charges up on first turn, attacks on the second turn",
		shortDesc: "Charges up turn 1. Hits turn 2",
		target: "normal",
	},
	smellingsalts: {
		num: 265,
		accuracy: 100,
		basePower: 70,
		basePowerCallback(pokemon, target, move) {
			if (target.status === 'par') {
				this.debug('BP doubled on Paralyzed target');
				return move.basePower * 2;
			}
			return move.basePower;
		},
		type: "Normal",
		category: "Physical",
		isNonstandard: "Past",
		name: "Smelling Salts",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		onHit(target) { if (target.status === 'par') target.cureStatus(); },
		secondary: null,
		target: "normal",
	},
	spectralthief: {
		num: 712,
		accuracy: 100,
		basePower: 90,
		type: "Ghost",
		category: "Physical",
		isNonstandard: "Past",
		name: "Spectral Thief",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, bypasssub: 1 },
		stealsBoosts: true,
		// Boost stealing implemented in scripts.js
		secondary: null,
		target: "normal",
	},
	stormthrow: {
		num: 480,
		accuracy: 100,
		basePower: 60,
		type: "Fighting",
		category: "Physical",
		isNonstandard: "Past",
		name: "Storm Throw",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		willCrit: true,
		secondary: null,
		target: "normal",
	},
	submission: {
		num: 66,
		accuracy: 80,
		basePower: 80,
		type: "Fighting",
		category: "Physical",
		isNonstandard: "Past",
		name: "Submission",
		pp: 20,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		recoil: [1, 4],
		secondary: null,
		target: "normal",
	},
	thousandarrows: {
		num: 614,
		accuracy: 100,
		basePower: 90,
		type: "Ground",
		category: "Physical",
		isNonstandard: "Past",
		name: "Thousand Arrows",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, nonsky: 1 },
		onEffectiveness(typeMod, target, type, move) {
			if (move.type !== 'Ground') return;
			if (!target) return; // avoid crashing when called from a chat plugin
			// ignore effectiveness if target is Flying type and immune to Ground
			if (!target.runImmunity('Ground')) { if (target.hasType('Flying')) return 0; }
		},
		volatileStatus: 'smackdown',
		ignoreImmunity: { 'Ground': true },
		secondary: null,
		target: "allAdjacentFoes",
	},
	thousandwaves: {
		num: 615,
		accuracy: 100,
		basePower: 90,
		type: "Ground",
		category: "Physical",
		isNonstandard: "Past",
		name: "Thousand Waves",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, nonsky: 1 },
		onHit(target, source, move) { if (source.isActive) target.addVolatile('trapped', source, move, 'trapper'); },
		secondary: null,
		target: "allAdjacentFoes",
	},
	wakeupslap: {
		num: 358,
		accuracy: 100,
		basePower: 70,
		basePowerCallback(pokemon, target, move) {
			if (target.status === 'slp' || target.hasAbility('comatose') || target.hasAbility('dreamer')) {
				this.debug('BP doubled on sleeping target');
				return move.basePower * 2;
			}
			return move.basePower;
		},
		type: "Fighting",
		category: "Physical",
		isNonstandard: "Past",
		name: "Wake-Up Slap",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		onHit(target) { if (target.status === 'slp') target.cureStatus(); },
		secondary: null,
		target: "normal",
	},
	coreenforcer: {
		num: 687,
		accuracy: 100,
		basePower: 100,
		type: "Dragon",
		category: "Special",
		isNonstandard: "Past",
		name: "Core Enforcer",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, metronome: 1, nosketch: 1, },
		onHit(target) {
			const targetAbilities = [target.getAbility(1), target.getAbility(2)].filter(a => a.id);
			if (targetAbilities.some(a => a.flags['cantsuppress'])) return;
			if (target.newlySwitched || this.queue.willMove(target)) return;
			target.addVolatile('gastroacid');
		},
		onAfterSubDamage(damage, target) {
			const targetAbilities = [target.getAbility(1), target.getAbility(2)].filter(a => a.id);
			if (targetAbilities.some(a => a.flags['cantsuppress'])) return;
			if (target.newlySwitched || this.queue.willMove(target)) return;
			target.addVolatile('gastroacid');
		},
		secondary: null,
		target: "allAdjacentFoes",
	},
	eternabeam: {
		num: 795,
		accuracy: 90,
		basePower: 160,
		type: "Dragon",
		category: "Special",
		isNonstandard: "Past",
		name: "Eternabeam",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { recharge: 1, protect: 1, mirror: 1 },
		self: {volatileStatus: 'mustrecharge',},
		secondary: null,
		desc: "User must recharge the turn after this move is used.",
		shortDesc: "User must recharge the turn after this move is used.",
		target: "normal",

	},
	lightofruin: {
		num: 617,
		accuracy: 90,
		basePower: 140,
		type: "Fairy",
		category: "Special",
		isNonstandard: "Past",
		name: "Light of Ruin",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, nosketch: 1, },
		recoil: [1, 2],
		secondary: null,
		target: "normal",
	},
	mindblown: {
		num: 720,
		accuracy: 100,
		basePower: 150,
		type: "Fire",
		category: "Special",
		isNonstandard: "Past",
		name: "Mind Blown",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1 },
		mindBlownRecoil: true,
		onAfterMove(pokemon, target, move) {
			if (move.mindBlownRecoil && !move.multihit) {
				const hpBeforeRecoil = pokemon.hp;
				this.damage(Math.round(pokemon.maxhp / 2), pokemon, pokemon, this.dex.conditions.get('Mind Blown'), true);
				if (pokemon.hp <= pokemon.maxhp / 2 && hpBeforeRecoil > pokemon.maxhp / 2) { this.runEvent('EmergencyExit', pokemon, pokemon); }
			}
		},
		secondary: null,
		target: "allAdjacent",
	},
	mirrorshot: {
		num: 429,
		accuracy: 85,
		basePower: 65,
		type: "Steel",
		category: "Special",
		isNonstandard: "Past",
		name: "Mirror Shot",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		secondary: { chance: 30, boosts: {accuracy: -1,}, },
		target: "normal",
	},
	naturesmadness: {
		num: 717,
		accuracy: 90,
		basePower: 0,
		damageCallback(pokemon, target) { return this.clampIntRange(Math.floor(target.getUndynamaxedHP() / 2), 1); },
		type: "Fairy",
		category: "Special",
		isNonstandard: "Past",
		name: "Nature's Madness",
		pp: 10,
		priority: 0,
		flags: { protect: 1, mirror: 1 },
		secondary: null,
		target: "normal",
	},
	oblivionwing: {
		num: 613,
		accuracy: 100,
		basePower: 80,
		type: "Flying",
		category: "Special",
		isNonstandard: "Past",
		name: "Oblivion Wing",
		pp: 10,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, distance: 1, heal: 1, metronome: 1 },
		drain: [3, 4],
		secondary: null,
		target: "normal",
	},
	razorwind: {
		num: 13,
		accuracy: 100,
		basePower: 80,
		type: "Normal",
		category: "Special",
		isNonstandard: "Past",
		name: "Razor Wind",
		pp: 10,
		priority: 0,
		flags: { charge: 1, protect: 1, mirror: 1, metronome: 1, nosleeptalk: 1, failinstruct: 1 },
		onTryMove(attacker, defender, move) {
			if (attacker.removeVolatile(move.id)) { return; }
			this.add('-prepare', attacker, move.name);
			if (!this.runEvent('ChargeMove', attacker, defender, move)) { return; }
			attacker.addVolatile('twoturnmove', defender);
			return null;
		},
		critRatio: 2,
		secondary: null,
		desc: "Charges up on first turn, attacks on the second turn",
		shortDesc: "Charges up turn 1. Hits turn 2",
		target: "allAdjacentFoes",
	},
	searingshot: {
		num: 545,
		accuracy: 100,
		basePower: 100,
		type: "Fire",
		category: "Special",
		isNonstandard: "Past",
		name: "Searing Shot",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { protect: 1, mirror: 1, metronome: 1, bullet: 1 },
		secondary: { chance: 30, status: 'brn', },
		target: "allAdjacent",
	},
	shelltrap: {
		num: 704,
		accuracy: 100,
		basePower: 150,
		type: "Fire",
		category: "Special",
		isNonstandard: "Past",
		name: "Shell Trap",
		pp: 6,
		priority: -2,
		critRatio: 4,
		flags: { protect: 1, failmefirst: 1, nosleeptalk: 1, noassist: 1, failcopycat: 1, failinstruct: 1 },
		priorityChargeCallback(pokemon) { pokemon.addVolatile('shelltrap'); },
		onTryMove(pokemon) {
			if (!pokemon.volatiles['shelltrap']?.gotHit) {
				this.attrLastMove('[still]');
				this.add('cant', pokemon, 'Shell Trap', 'Shell Trap');
				return null;
			}
		},
		condition: {
			duration: 1,
			onStart(pokemon) { this.add('-singleturn', pokemon, 'move: Shell Trap'); },
			onHit(pokemon, source, move) {
				if (!pokemon.isAlly(source) && move.category === 'Physical') {
					this.effectState.gotHit = true;
					const action = this.queue.willMove(pokemon);
					if (action) { this.queue.prioritizeAction(action); }
				}
			},
		},
		secondary: null,
		target: "allAdjacentFoes",
	},
	sonicboom: {
		num: 49,
		accuracy: 90,
		basePower: 0,
		damage: 20,
		type: "Normal",
		category: "Special",
		isNonstandard: "Past",
		name: "Sonic Boom",
		pp: 20,
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		target: "normal",
	},
	trumpcard: {
		num: 376,
		accuracy: true,
		basePower: 0,
		basePowerCallback(source, target, move) {
			const callerMoveId = move.sourceEffect || move.id;
			const moveSlot = callerMoveId === 'instruct' ? source.getMoveData(move.id) : source.getMoveData(callerMoveId);
			let bp;
			if (!moveSlot) { bp = 40; } 
			else {
				switch (moveSlot.pp) {
				case 0:
					bp = 200;
					break;
				case 1:
					bp = 80;
					break;
				case 2:
					bp = 60;
					break;
				case 3:
					bp = 50;
					break;
				default:
					bp = 40;
					break;
				}
			}
			this.debug(`BP: ${bp}`);
			return bp;
		},
		type: "Normal",
		category: "Special",
		isNonstandard: "Past",
		name: "Trump Card",
		pp: 6,
		noPPBoosts: true,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		target: "normal",
	},
	wringout: {
		num: 378,
		accuracy: 100,
		basePower: 0,
		basePowerCallback(pokemon, target, move) {
			const hp = target.hp;
			const maxHP = target.maxhp;
			const bp = Math.floor(Math.floor((120 * (100 * Math.floor(hp * 4096 / maxHP)) + 2048 - 1) / 4096) / 100) || 1;
			this.debug(`BP for ${hp}/${maxHP} HP: ${bp}`);
			return bp;
		},
		type: "Normal",
		category: "Special",
		isNonstandard: "Past",
		name: "Wring Out",
		pp: 6,
		priority: 0,
		critRatio: 4,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: null,
		target: "normal",
	},
	assist: {
		num: 274,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		isNonstandard: "Past",
		name: "Assist",
		pp: 20,
		priority: 0,
		flags: { failencore: 1, nosleeptalk: 1, noassist: 1, failcopycat: 1, failmimic: 1, failinstruct: 1 },
		onHit(target) {
			const moves = [];
			for (const pokemon of target.side.pokemon) {
				if (pokemon === target) continue;
				for (const moveSlot of pokemon.moveSlots) {
					const moveid = moveSlot.id;
					const move = this.dex.moves.get(moveid);
					if (move.flags['noassist']) { continue; }
					moves.push(moveid);
				}
			}
			let randomMove = '';
			if (moves.length) randomMove = this.sample(moves);
			if (!randomMove) { return false; }
			this.actions.useMove(randomMove, target);
		},
		callsMove: true,
		secondary: null,
		target: "self",
	},
	barrier: {
		num: 112,
		accuracy: true,
		basePower: 0,
		type: "Psychic",
		category: "Status",
		isNonstandard: "Past",
		name: "Barrier",
		pp: 20,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		boosts: {def: 2},
		secondary: null,
		target: "self",
	},
	bestow: {
		num: 516,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		isNonstandard: "Past",
		name: "Bestow",
		pp: 15,
		priority: 0,
		flags: { mirror: 1, bypasssub: 1, allyanim: 1, noassist: 1, failcopycat: 1 },
		onHit(target, source, move) {
			if (target.item) { return false; }
			const myItem = source.takeItem();
			if (!myItem) return false;
			if (!this.singleEvent('TakeItem', myItem, source.itemState, target, source, move, myItem) || !target.setItem(myItem)) {
				source.item = myItem.id;
				return false;
			}
			this.add('-item', target, myItem.name, '[from] move: Bestow', `[of] ${source}`);
		},
		secondary: null,
		target: "normal",
	},
	captivate: {
		num: 445,
		accuracy: 100,
		basePower: 0,
		type: "Normal",
		category: "Status",
		isNonstandard: "Past",
		name: "Captivate",
		pp: 20,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		onTryImmunity(pokemon, source) { return (pokemon.gender === 'M' && source.gender === 'F') || (pokemon.gender === 'F' && source.gender === 'M'); },
		boosts: {spa: -2,},
		secondary: null,
		target: "allAdjacentFoes",
	},
	craftyshield: {
		num: 578,
		accuracy: true,
		basePower: 0,
		type: "Fairy",
		category: "Status",
		isNonstandard: "Past",
		name: "Crafty Shield",
		pp: 6,
		priority: 3,
		flags: {},
		sideCondition: 'craftyshield',
		onTry() { return !!this.queue.willAct(); },
		condition: {
			duration: 1,
			onSideStart(target, source) { this.add('-singleturn', source, 'Crafty Shield'); },
			onTryHitPriority: 3,
			onTryHit(target, source, move) {
				if (['self', 'all'].includes(move.target) || move.category !== 'Status') return;
				this.add('-activate', target, 'move: Crafty Shield');
				return this.NOT_FAIL;
			},
		},
		secondary: null,
		desc: "+3 priority. Protects user and ally from Status moves",
		shortDesc: "+3 priority. Protects user and ally from Status moves",
		target: "allySide",
	},
	foresight: {
		num: 193,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		isNonstandard: "Past",
		name: "Foresight",
		pp: 40,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, bypasssub: 1, metronome: 1 },
		volatileStatus: 'foresight',
		onTryHit(target) { if (target.volatiles['miracleeye']) return false; },
		condition: {
			noCopy: true,
			onStart(pokemon) { this.add('-start', pokemon, 'Foresight'); },
			onNegateImmunity(pokemon, type) { if (pokemon.hasType('Ghost') && ['Normal', 'Fighting'].includes(type)) return false; },
			onModifyBoost(boosts) { if (boosts.evasion && boosts.evasion > 0) { boosts.evasion = 0; } },
		},
		secondary: null,
		target: "normal",
	},
	gearup: {
		num: 674,
		accuracy: true,
		basePower: 0,
		type: "Steel",
		category: "Status",
		isNonstandard: "Past",
		name: "Gear Up",
		pp: 20,
		priority: 0,
		flags: { snatch: 1, bypasssub: 1, metronome: 1 },
		onHitSide(side, source, move) {
			const targets = side.allies().filter(target => (target.hasAbility(['plus', 'minus']) && (!target.volatiles['maxguard'] || this.runEvent('TryHit', target, source, move))));
			if (!targets.length) return false;
			let didSomething = false;
			for (const target of targets) { didSomething = this.boost({ atk: 1, spa: 1 }, target, source, move, false, true) || didSomething; }
			return didSomething;
		},
		secondary: null,
		target: "allySide",
	},
	geomancy: {
		num: 601,
		accuracy: true,
		basePower: 0,
		type: "Fairy",
		category: "Status",
		isNonstandard: "Past",
		name: "Geomancy",
		pp: 1,
		priority: 0,
		flags: { charge: 1, nonsky: 1, metronome: 1, nosleeptalk: 1, failinstruct: 1 },
		onTryMove(attacker, defender, move) {
			if (attacker.removeVolatile(move.id)) { return; }
			this.add('-prepare', attacker, move.name);
			if (!this.runEvent('ChargeMove', attacker, defender, move)) { return; }
			attacker.addVolatile('twoturnmove', defender);
			return null;
		},
		boosts: {spa: 2, spd: 2, spe: 2,},
		secondary: null,
		desc: "Charges up on first turn, Boosts user's Attack, Special Attack, Speed +2 stages on the second turn",
		shortDesc: "Charges up turn 1. +2 ATK/Sp.ATK/SPE turn 2",
		target: "self",
	},
	iondeluge: {
		num: 569,
		accuracy: true,
		basePower: 0,
		type: "Electric",
		category: "Status",
		isNonstandard: "Past",
		name: "Ion Deluge",
		pp: 25,
		priority: 1,
		flags: { metronome: 1 },
		pseudoWeather: 'iondeluge',
		condition: {
			duration: 1,
			onFieldStart(target, source, sourceEffect) {
				this.add('-fieldactivate', 'move: Ion Deluge');
				this.hint(`Normal type moves become Electric type after using ${sourceEffect}.`);
			},
			onModifyTypePriority: -2,
			onModifyType(move) {
				if (move.type === 'Normal') {
					move.type = 'Electric';
					this.debug(move.name + "'s type changed to Electric");
				}
			},
		},
		secondary: null,
		desc: "+1 priority. All Normal type moves on the field become Electric type for the rest of the turn",
		shortDesc: "+1 priority. Till end of turn: Normal moves -> Electric moves",
		target: "all",
	},
	laserfocus: {
		num: 673,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		isNonstandard: "Past",
		name: "Laser Focus",
		pp: 30,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		volatileStatus: 'laserfocus',
		condition: {
			duration: 2,
			onStart(pokemon, source, effect) {
				if (effect && (['costar', 'imposter', 'psychup', 'transform'].includes(effect.id))) { this.add('-start', pokemon, 'move: Laser Focus', '[silent]'); } 
				else { this.add('-start', pokemon, 'move: Laser Focus'); }
			},
			onRestart(pokemon) {
				this.effectState.duration = 2;
				this.add('-start', pokemon, 'move: Laser Focus');
			},
			onModifyCritRatio(critRatio) { return 5; },
			onEnd(pokemon) { this.add('-end', pokemon, 'move: Laser Focus', '[silent]'); },
		},
		secondary: null,
		target: "self",
	},
	luckychant: {
		num: 381,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		isNonstandard: "Past",
		name: "Lucky Chant",
		pp: 30,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		sideCondition: 'luckychant',
		condition: {
			duration: 5,
			onSideStart(side) { this.add('-sidestart', side, 'move: Lucky Chant'); }, // "The Lucky Chant shielded [side.name]'s team from critical hits!"
			onCriticalHit: false,
			onSideResidualOrder: 26,
			onSideResidualSubOrder: 6,
			onSideEnd(side) { this.add('-sideend', side, 'move: Lucky Chant');  }, // "[side.name]'s team's Lucky Chant wore off!"
		},
		secondary: null,
		target: "allySide",
	},
	mindreader: {
		num: 170,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		isNonstandard: "Past",
		name: "Mind Reader",
		pp: 6,
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onTryHit(target, source) { if (source.volatiles['lockon']) return false; },
		onHit(target, source) {
			source.addVolatile('lockon', target);
			this.add('-activate', source, 'move: Mind Reader', `[of] ${target}`);
		},
		secondary: null,
		target: "normal",
	},
	mirrormove: {
		num: 119,
		accuracy: true,
		basePower: 0,
		type: "Flying",
		category: "Status",
		isNonstandard: "Past",
		name: "Mirror Move",
		pp: 20,
		priority: 0,
		flags: { failencore: 1, nosleeptalk: 1, noassist: 1, failcopycat: 1, failmimic: 1, failinstruct: 1 },
		onTryHit(target, pokemon) {
			const move = target.lastMove;
			if (!move?.flags['mirror']) { return false; }
			this.actions.useMove(move.id, pokemon, { target });
			return null;
		},
		callsMove: true,
		secondary: null,
		target: "normal",
	},
	mudsport: {
		num: 300,
		accuracy: true,
		basePower: 0,
		type: "Ground",
		category: "Status",
		isNonstandard: "Past",
		name: "Mud Sport",
		pp: 15,
		priority: 0,
		flags: { nonsky: 1, metronome: 1 },
		pseudoWeather: 'mudsport',
		condition: {
			duration: 5,
			onFieldStart(field, source) { this.add('-fieldstart', 'move: Mud Sport', `[of] ${source}`); },
			onBasePowerPriority: 1,
			onBasePower(basePower, attacker, defender, move) {
				if (move.type === 'Electric') {
					this.debug('mud sport weaken');
					return this.chainModify([1352, 4096]);
				}
			},
			onFieldResidualOrder: 27,
			onFieldResidualSubOrder: 4,
			onFieldEnd() { this.add('-fieldend', 'move: Mud Sport'); },
		},
		secondary: null,
		target: "all",
	},
	obstruct: {
		num: 792,
		accuracy: 100,
		basePower: 0,
		type: "Dark",
		category: "Status",
		isNonstandard: "Past",
		name: "Obstruct",
		pp: 6,
		priority: 4,
		flags: { failinstruct: 1 },
		stallingMove: true,
		volatileStatus: 'obstruct',
		onPrepareHit(pokemon) { return !!this.queue.willAct() && this.runEvent('StallMove', pokemon); },
		onHit(pokemon) { pokemon.addVolatile('stall'); },
		condition: {
			duration: 1,
			onStart(target) { this.add('-singleturn', target, 'Protect'); },
			onTryHitPriority: 3,
			onTryHit(target, source, move) {
				if (!move.flags['protect'] || move.category === 'Status') { return; }
				if (move.smartTarget) { move.smartTarget = false; } 
				else { this.add('-activate', target, 'move: Protect'); }
				const lockedmove = source.getVolatile('lockedmove');
				if (lockedmove) { if (source.volatiles['lockedmove'].duration === 2) { delete source.volatiles['lockedmove']; } } // Outrage counter is reset
				if (this.checkMoveMakesContact(move, source, target)) { this.boost({ def: -2 }, source, target, this.dex.getActiveMove("Obstruct")); }
				if (move.pierce) {
					target.getMoveHitData(move).pierced = move.pierce;
					return;
				}
				return this.NOT_FAIL;
			},
			onHit(target, source, move) { if (this.checkMoveMakesContact(move, source, target)) { this.boost({ def: -2 }, source, target, this.dex.getActiveMove("Obstruct")); } },
		},
		secondary: null,
		target: "self",
	},
	odorsleuth: {
		num: 316,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		isNonstandard: "Past",
		name: "Odor Sleuth",
		pp: 40,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, bypasssub: 1, allyanim: 1, metronome: 1 },
		volatileStatus: 'foresight',
		onTryHit(target) { if (target.volatiles['miracleeye']) return false; },
		secondary: null,
		target: "normal",
	},
	rototiller: {
		num: 563,
		accuracy: true,
		basePower: 0,
		type: "Ground",
		category: "Status",
		isNonstandard: "Past",
		name: "Rototiller",
		pp: 10,
		priority: 0,
		flags: { distance: 1, nonsky: 1, metronome: 1 },
		onHitField(target, source) {
			const targets: Pokemon[] = [];
			let anyAirborne = false;
			for (const pokemon of this.getAllActive()) {
				if (!pokemon.runImmunity('Ground')) {
					this.add('-immune', pokemon);
					anyAirborne = true;
					continue;
				}
				if (pokemon.hasType('Grass')) { targets.push(pokemon); } // This move affects every grounded Grass type Pokemon in play.
			}
			if (!targets.length && !anyAirborne) return false; // Fails when there are no grounded Grass types or airborne Pokemon
			for (const pokemon of targets) { this.boost({ atk: 1, spa: 1 }, pokemon, source); }
		},
		secondary: null,
		target: "all",
	},
	spiderweb: {
		num: 169,
		accuracy: true,
		basePower: 0,
		type: "Bug",
		category: "Status",
		isNonstandard: "Past",
		name: "Spider Web",
		pp: 10,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		onHit(target, source, move) { return target.addVolatile('trapped', source, move, 'trapper'); },
		secondary: null,
		target: "normal",
	},
	spotlight: {
		num: 671,
		accuracy: true,
		basePower: 0,
		type: "Normal",
		category: "Status",
		isNonstandard: "Past",
		name: "Spotlight",
		pp: 15,
		priority: 3,
		flags: { protect: 1, reflectable: 1, allyanim: 1, noassist: 1, failcopycat: 1 },
		volatileStatus: 'spotlight',
		onTryHit(target) { if (this.activePerHalf === 1) return false; },
		condition: {
			duration: 1,
			noCopy: true, // doesn't get copied by Baton Pass
			onStart(pokemon) { this.add('-singleturn', pokemon, 'move: Spotlight'); },
			onFoeRedirectTargetPriority: 2,
			onFoeRedirectTarget(target, source, source2, move) {
				if (this.validTarget(this.effectState.target, source, move.target)) {
					this.debug("Spotlight redirected target of move");
					return this.effectState.target;
				}
			},
		},
		secondary: null,
		desc: "+3 priority. Forces the field to target target for the rest of the turn",
		shortDesc: "+3 priority. Forces the field to target target for the rest of the turn",
		target: "normal",
	},
	trickortreat: {
		num: 567,
		accuracy: 100,
		basePower: 0,
		type: "Ghost",
		category: "Status",
		isNonstandard: "Past",
		name: "Trick-or-Treat",
		pp: 20,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, allyanim: 1, metronome: 1 },
		onHit(target) {
			if (target.hasType('Ghost')) return false;
			if (!target.addType('Ghost')) return false;
			this.add('-start', target, 'typeadd', 'Ghost', '[from] move: Trick-or-Treat');
			if (target.side.active.length === 2 && target.position === 1) {
				// Curse Glitch
				const action = this.queue.willMove(target);
				if (action && action.move.id === 'curse') { action.targetLoc = -1; }
			}
		},
		secondary: null,
		target: "normal",
	},
	venomdrench: {
		num: 599,
		accuracy: 100,
		basePower: 0,
		type: "Poison",
		category: "Status",
		isNonstandard: "Past",
		name: "Venom Drench",
		pp: 20,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		onHit(target, source, move) {
			if (target.status === 'psn' || target.status === 'tox') { return !!this.boost({ atk: -1, spa: -1, spe: -1 }, target, source, move); }
			return false;
		},
		secondary: null,
		target: "allAdjacentFoes",
	},
	watersport: {
		num: 346,
		accuracy: true,
		basePower: 0,
		type: "Water",
		category: "Status",
		isNonstandard: "Past",
		name: "Water Sport",
		pp: 15,
		priority: 0,
		flags: { nonsky: 1, metronome: 1 },
		pseudoWeather: 'watersport',
		condition: {
			duration: 5,
			onFieldStart(field, source) { this.add('-fieldstart', 'move: Water Sport', `[of] ${source}`); },
			onBasePowerPriority: 1,
			onBasePower(basePower, attacker, defender, move) {
				if (move.type === 'Fire') {
					this.debug('water sport weaken');
					return this.chainModify([1352, 4096]);
				}
			},
			onFieldResidualOrder: 27,
			onFieldResidualSubOrder: 3,
			onFieldEnd() { this.add('-fieldend', 'move: Water Sport'); },
		},
		secondary: null,
		target: "all",
	},
};