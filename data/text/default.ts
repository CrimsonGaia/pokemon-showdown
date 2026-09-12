export const DefaultText: { [id: IDEntry]: DefaultText } = {
	default: {
		startBattle: "Battle started between [TRAINER] and [TRAINER]!",
		winBattle: "**[TRAINER]** won the battle!",
		tieBattle: "Tie between [TRAINER] and [TRAINER]!",

		pokemon: "[NICKNAME]",
		opposingPokemon: "the opposing [NICKNAME]",
		team: "your team",
		opposingTeam: "the opposing team",
		party: "your ally Pok\u00E9mon",
		opposingParty: "the opposing Pok\u00E9mon",

		turn: "== Turn [NUMBER] ==",
		switchIn: "[TRAINER] sent out [FULLNAME]!",
		switchInOwn: "Go! [FULLNAME]!",
		switchOut: "[TRAINER] withdrew [NICKNAME]!",
		switchOutOwn: "[NICKNAME], come back!",
		drag: "[FULLNAME] was dragged out!",
		faint: "[POKEMON] fainted!",
		swap: "[POKEMON] and [TARGET] switched places!",
		swapCenter: "[POKEMON] moved to the center!",

		// Multi Battles only
		canDynamax: "  [TRAINER] can dynamax now!",
		canDynamaxOwn: "  Dynamax Energy gathered around [TRAINER]!",

		zEffect: "  [POKEMON] unleashes its full-force Z-Move!",
		move: "[POKEMON] used **[MOVE]**!",
		abilityActivation: "[[POKEMON]'s [ABILITY]]",
		abilitySwapActivation: "[[POKEMON]'s ~~[OLDABILITY]~~ -> [ABILITY]]",

		mega: "  [POKEMON]'s [ITEM] is reacting to the Key Stone!",
		megaNoItem: "  [POKEMON] is reacting to [TRAINER]'s Key Stone!",
		megaGen6: "  [POKEMON]'s [ITEM] is reacting to [TRAINER]'s Mega Bracelet!",
		transformMega: "[POKEMON] has Mega Evolved into Mega [SPECIES]!",
		primal: "[POKEMON]'s Primal Reversion! It reverted to its primal state!",
		zPower: "  [POKEMON] surrounded itself with its Z-Power!",
		zBroken: "  [POKEMON] couldn't fully protect itself and got hurt!",
		terastallize: "  [POKEMON] has Terastallized into the [TYPE]-type!", // filler

		// in case the different default messages didn't make it obvious, the difference
		// is that the `cant` message REPLACES "Pokemon used Move!", while the `fail`
		// message happens AFTER "Pokemon used Move!"
		cant: "[POKEMON] can't use [MOVE]!",
		cantNoMove: "[POKEMON] can't move!",
		fail: "  But it failed!",

		// n.b. this is the default message for in-battle forme changes
		// for the move Transform and ability Imposter, see the entry for the move Transform
		transform: "[POKEMON] transformed!",
		typeChange: "  [POKEMON]'s type changed to [TYPE]!",
		typeChangeFromEffect: "  [POKEMON]'s [EFFECT] made it the [TYPE] type!",
		typeAdd: "  [TYPE] type was added to [POKEMON]!",

		start: "  ([EFFECT] started on [POKEMON]!)",
		end: "  [POKEMON] was freed from [EFFECT]!",
		activate: "  ([EFFECT] activated!)",
		startTeamEffect: "  ([EFFECT] started on [TEAM]!)",
		endTeamEffect: "  ([EFFECT] ended on [TEAM]!)",
		startFieldEffect: "  ([EFFECT] started!)",
		endFieldEffect: "  ([EFFECT] ended!)",

		changeAbility: "  [POKEMON] acquired [ABILITY]!",
		addItem: "  [POKEMON] obtained one [ITEM].", // Trick, Switcheroo
		takeItem: "  [POKEMON] stole [SOURCE]'s [ITEM]!", // Thief, Covet, Magician, Pickpocket
		eatItem: "  ([POKEMON] ate its [ITEM]!)",
		useGem: "  The [ITEM] strengthened [POKEMON]'s power!",
		eatItemWeaken: "  The [ITEM] weakened damage to [POKEMON]!",
		removeItem: "  [POKEMON] lost its [ITEM]!",
		activateItem: "  ([POKEMON] used its [ITEM]!)",
		activateWeaken: "  The [ITEM] weakened the damage to [POKEMON]!",

		damage: "  ([POKEMON] was hurt!)",
		damagePercentage: "  ([POKEMON] lost [PERCENTAGE] of its health!)",
		damageFromPokemon: "  [POKEMON] was hurt by [SOURCE]'s [ITEM]!", // Jaboca/Rowap Berry
		damageFromItem: "  [POKEMON] was hurt by its [ITEM]!", // Sticky Barb
		damageFromPartialTrapping: "  [POKEMON] is hurt by [MOVE]!",
		heal: "  [POKEMON] had its HP restored.",
		healFromZEffect: "  [POKEMON] restored its HP using its Z-Power!",
		healFromEffect: "  [POKEMON] restored HP using its [EFFECT]!",

		boost: "  [POKEMON]'s [STAT] rose!",
		boost2: "  [POKEMON]'s [STAT] rose sharply!",
		boost3: "  [POKEMON]'s [STAT] rose drastically!",
		boost0: "  [POKEMON]'s [STAT] won't go any higher!",
		boostFromItem: "  The [ITEM] raised [POKEMON]'s [STAT]!",
		boost2FromItem: "  The [ITEM] sharply raised [POKEMON]'s [STAT]!",
		boost3FromItem: "  The [ITEM] drastically raised [POKEMON]'s [STAT]!",
		boostFromZEffect: "  [POKEMON] boosted its [STAT] using its Z-Power!",
		boost2FromZEffect: "  [POKEMON] boosted its [STAT] sharply using its Z-Power!",
		boost3FromZEffect: "  [POKEMON] boosted its [STAT] drastically using its Z-Power!",
		boostMultipleFromZEffect: "  [POKEMON] boosted its stats using its Z-Power!",

		unboost: "  [POKEMON]'s [STAT] fell!",
		unboost2: "  [POKEMON]'s [STAT] fell harshly!",
		unboost3: "  [POKEMON]'s [STAT] fell severely!",
		unboost0: "  [POKEMON]'s [STAT] won't go any lower!",
		unboostFromItem: "  The [ITEM] lowered [POKEMON]'s [STAT]!",
		unboost2FromItem: "  The [ITEM] harshly lowered [POKEMON]'s [STAT]!",
		unboost3FromItem: "  The [ITEM] drastically lowered [POKEMON]'s [STAT]!",

		swapBoost: "  [POKEMON] switched stat changes with its target!",
		swapOffensiveBoost: "  [POKEMON] switched all changes to its Attack and Sp. Atk with its target!",
		swapDefensiveBoost: "  [POKEMON] switched all changes to its Defense and Sp. Def with its target!",
		copyBoost: "  [POKEMON] copied [TARGET]'s stat changes!",
		clearBoost: "  [POKEMON]'s stat changes were removed!",
		clearBoostFromZEffect: "  [POKEMON] returned its decreased stats to normal using its Z-Power!",
		invertBoost: "  [POKEMON]'s stat changes were inverted!",
		clearAllBoost: "  All stat changes were eliminated!",

		superEffective: "  It's super effective!",
		superEffectiveSpread: "  It's super effective on [POKEMON]!",
		extremelyEffective: "  It's extremely effective!",
		extremelyEffectiveSpread: "  It's extremely effective on [POKEMON]!",
		resisted: "  It's not very effective...",
		resistedSpread: "  It's not very effective on [POKEMON].",
		mostlyIneffective: "  It's mostly ineffective...",
		mostlyIneffectiveSpread: "  It's mostly ineffective on [POKEMON].",
		crit: "  A critical hit!",
		critSpread: "  A critical hit on [POKEMON]!",
		immune: "  It doesn't affect [POKEMON]...",
		immuneNoPokemon: "  It had no effect!", // old gens
		immuneOHKO: "  [POKEMON] is unaffected!",
		miss: "  [POKEMON] avoided the attack!",
		missNoPokemon: "  [SOURCE]'s attack missed!", // old gens

		center: "  Automatic center!",
		noTarget: "  But there was no target...", // gen 5 and earlier
		ohko: "  It's a one-hit KO!",
		combine: "  The two moves have become one! It's a combined move!",
		hitCount: "  The Pok\u00E9mon was hit [NUMBER] times!",
		hitCountSingular: "  The Pok\u00E9mon was hit 1 time!",
	},

	// A Mega Evolution reshaping further into its Mega+Stellar-Tera combo forme when Terastallized
	// (e.g. Baxcalibur-Mega-Q -> Baxcalibur-Mega-Q-Stellar) - matched letter/species-agnostically in
	// the client's battle-text-parser.ts, so this single entry covers every current and future combo.
	megastellarcombo: {
		// Leading two spaces (matching "terastallize" above) render this as a <small> sub-line
		// in the battle log instead of a full-size message.
		transform: "  [POKEMON]'s Mega Evolution resonates with the power of the Stellar type!",
	},

	// region stats
	hp: {
		statName: "HP",
		statShortName: "HP",
	},
	atk: {
		statName: "Attack",
		statShortName: "Atk",
	},
	def: {
		statName: "Defense",
		statShortName: "Def",
	},
	spa: {
		statName: "Sp. Atk",
		statShortName: "SpA",
	},
	spd: {
		statName: "Sp. Def",
		statShortName: "SpD",
	},
	spe: {
		statName: "Speed",
		statShortName: "Spe",
	},
	accuracy: {
		statName: "accuracy",
	},
	evasion: {
		statName: "evasiveness",
	},
	spc: {
		statName: "Special",
		statShortName: "Spc",
	},
	crit: {
		statName: "Crit Ratio",
		statShortName: "Crit",
	},
	stats: {
		statName: "stats",
	},

	// region statuses
	brn: {
		start: "  [POKEMON] was burned!",
		startFromItem: "  [POKEMON] was burned by the [ITEM]!",
		alreadyStarted: "  [POKEMON] is already burned!",
		end: "  [POKEMON]'s burn was healed!",
		endFromItem: "  [POKEMON]'s [ITEM] healed its burn!",
		damage: "  [POKEMON] was hurt by its burn!",
	},
	frz: {
		start: "  [POKEMON] was frozen solid!",
		alreadyStarted: "  [POKEMON] is already frozen solid!",
		end: "  [POKEMON] thawed out!",
		endFromItem: "  [POKEMON]'s [ITEM] defrosted it!",
		endFromMove: "  [POKEMON]'s [MOVE] melted the ice!",
		cant: "[POKEMON] is frozen solid!",
	},
	par: {
		start: "  [POKEMON] is paralyzed! It may be unable to move!",
		alreadyStarted: "  [POKEMON] is already paralyzed!",
		end: "  [POKEMON] was cured of paralysis!",
		endFromItem: "  [POKEMON]'s [ITEM] cured its paralysis!",
		cant: "[POKEMON] is paralyzed! It can't move!",
	},
	psn: {
		start: "  [POKEMON] was poisoned!",
		alreadyStarted: "  [POKEMON] is already poisoned!",
		end: "  [POKEMON] was cured of its poisoning!",
		endFromItem: "  [POKEMON]'s [ITEM] cured its poison!",
		damage: "  [POKEMON] was hurt by poison!",
	},
	tox: {
		start: "  [POKEMON] was badly poisoned!",
		startFromItem: "  [POKEMON] was badly poisoned by the [ITEM]!",
		end: "#psn",
		endFromItem: "#psn",
		alreadyStarted: "#psn",
		damage: "#psn",
	},
	slp: {
		start: "  [POKEMON] fell asleep!",
		startFromRest: "  [POKEMON] slept and became healthy!",
		alreadyStarted: "  [POKEMON] is already asleep!",
		end: "  [POKEMON] woke up!",
		endFromItem: "  [POKEMON]'s [ITEM] woke it up!",
		cant: "[POKEMON] is fast asleep.",
	},

	// misc effects
	aura: {
		start: "  [POKEMON] became surrounded by an aura!",
		end: "  [POKEMON]'s aura faded away!",
	},
	confusion: {
		start: "  [POKEMON] became confused!",
		startFromFatigue: "  [POKEMON] became confused due to fatigue!",
		end: "  [POKEMON] snapped out of its confusion!",
		endFromItem: "  [POKEMON]'s [ITEM] snapped it out of its confusion!",
		alreadyStarted: "  [POKEMON] is already confused!",
		activate: "  [POKEMON] is confused!",
		damage: "It hurt itself in its confusion!",
	},
	drain: {
		heal: "  [SOURCE] had its energy drained!",
	},
	flinch: {
		cant: "[POKEMON] flinched and couldn't move!",
	},
	heal: {
		fail: "  [POKEMON]'s HP is full!",
	},
	healreplacement: {
		activate: "  [POKEMON] will restore its replacement's HP using its Z-Power!",
	},
	nopp: {
		cant: "[POKEMON] used [MOVE]!\n  But there was no PP left for the move!",
	},
	recharge: {
		cant: "[POKEMON] must recharge!",
	},
	recoil: {
		damage: "  [POKEMON] was damaged by the recoil!",
	},
	unboost: {
		fail: "  [POKEMON]'s stats were not lowered!",
		failSingular: "  [POKEMON]'s [STAT] was not lowered!",
	},
	struggle: {
		activate: "  [POKEMON] has no moves left!",
	},
	trapped: {
		start: "  [POKEMON] can no longer escape!",
	},
	dynamax: {
		start: "  ([POKEMON]'s Dynamax!)",
		end: "  ([POKEMON] returned to normal!)",
		block: "  The move was blocked by the power of Dynamax!",
		fail: "  [POKEMON] shook its head. It seems like it can't use this move...",
	},

	// region weather
	sandstorm: {
		weatherName: "Sandstorm",
		start: "  A sandstorm kicked up!",
		end: "  The sandstorm subsided.",
		upkeep: "  (The sandstorm is raging.)",
		damage: "  [POKEMON] is buffeted by the sandstorm!",
	},
	sunnyday: {
		weatherName: "Sun",
		start: "  The sunlight turned harsh!",
		end: "  The harsh sunlight faded.",
		upkeep: "  (The sunlight is strong.)",
	},
	raindance: {
		weatherName: "Rain",
		start: "  It started to rain!",
		end: "  The rain stopped.",
		upkeep: "  (Rain continues to fall.)",
	},
	hail: {
		weatherName: "Hail",
		start: "  It started to hail!",
		end: "  The hail stopped.",
		upkeep: "  (The hail is crashing down.)",
		damage: "  [POKEMON] is buffeted by the hail!",
	},
	snowscape: {
		weatherName: "Snow",
		start: "  It started to snow!",
		end: "  The snow stopped.",
		upkeep: "  (The snow is falling down.)",
	},
	desolateland: {
		weatherName: "Intense Sun",
		start: "  The sunlight turned extremely harsh!",
		end: "  The extremely harsh sunlight faded.",
		block: "  The extremely harsh sunlight was not lessened at all!",
		blockMove: "  The Water-type attack evaporated in the harsh sunlight!",
	},
	primordialsea: {
		weatherName: "Heavy Rain",
		start: "  A heavy rain began to fall!",
		end: "  The heavy rain has lifted!",
		block: "  There is no relief from this heavy rain!",
		blockMove: "  The Fire-type attack fizzled out in the heavy rain!",
	},
	deltastream: {
		weatherName: "Strong Winds",
		start: "  Mysterious strong winds are protecting Flying-type Pok\u00E9mon!",
		end: "  The mysterious strong winds have dissipated!",
		activate: "  The mysterious strong winds weakened the attack!",
		block: "  The mysterious strong winds blow on regardless!",
	},
	eclipse: {
		weatherName: "Eclipse",
		start: "  The sky went dark as an eclipse began!",
		end: "  The eclipse ended, and light returned to the sky.",
		upkeep: "  (The eclipse continues.)",
	},
	turbulentwinds: {
		weatherName: "Turbulent Winds",
		start: "  Savage winds are thrashing the battlefield!",
		end: "  The turbulent winds have died down.",
		upkeep: "  (Turbulent winds continue to rage.)",
	},

	// terrain
	electricterrain: {
		start: "  An electric current ran across the battlefield!",
		end: "  The electricity disappeared from the battlefield.",
		block: "  [POKEMON] is protected by the Electric Terrain!",
	},
	grassyterrain: {
		start: "  Grass grew to cover the battlefield!",
		end: "  The grass disappeared from the battlefield.",
		heal: "  [POKEMON]'s HP was restored.",
	},
	mistyterrain: {
		start: "  Mist swirled around the battlefield!",
		end: "  The mist disappeared from the battlefield.",
		block: "  [POKEMON] surrounds itself with a protective mist!",
	},
	psychicterrain: {
		start: "  The battlefield got weird!",
		end: "  The weirdness disappeared from the battlefield!",
		block: "  [POKEMON] is protected by the Psychic Terrain!",
		activate: "  [POKEMON] is protected by the Psychic Terrain!",
	},
	toxicterrain: {
		start: "  Poisonous vapors spread across the battlefield!",
		end: "  The poisonous vapors disappeared from the battlefield.",
	},

	// region field effects
	escaperoom: {
		start: "  The battlefield opened up - nothing here can be held in place!",
		end: "  The battlefield's open space closed back up.",
	},
	gravity: {
		start: "  Gravity intensified!",
		end: "  Gravity returned to normal!",
		cant: "[POKEMON] can't use [MOVE] because of gravity!",
		activate: "[POKEMON] fell from the sky due to the gravity!",
	},
	inverseroom: {
		start: "  [POKEMON] twisted the battlefield's type matchups inside out!",
		end: "  The inverted type matchups returned to normal!",
	},
	magicroom: {
		start: "  It created a bizarre area in which Pok\u00E9mon's held items lose their effects!",
		end: "  Magic Room wore off, and held items' effects returned to normal!",
	},
	magnetrise: {
		start: "  A strange magnetic field lifted grounded Pok\u00E9mon into the air!",
		end: "  The magnetic field faded, and Pok\u00E9mon settled back to the ground.",
	},
	mudsport: {
		start: "  Electricity's power was weakened!",
		end: "  The effects of Mud Sport have faded.",
	},
	rageroom: {
		start: "  The battlefield turned hostile - there's no room here for anything but a fight!",
		end: "  The battlefield's hostility faded.",
		cant: "[POKEMON] can't focus on anything but the fight!",
	},
	psychicterrainparticlesboosted: {
		activate: "  [POKEMON]'s aura boosts the strength of the psychic particles. They now reach high into the air!",
	},
	psychicterrainparticlesamplified: {
		activate: "  [POKEMON] amplifies the psychic particles, and they now reach high into the air!",
	},
	trickroom: {
		start: "  [POKEMON] twisted the dimensions!",
		end: "  The twisted dimensions returned to normal!",
	},
	magicdust: {
		start: "  Magic Dust was spread over [TEAM]!",
		end: "  The Magic Dust dissipated!",
	},
	silverdust: {
		start: "  Silver Dust was spread over [TEAM]!",
		end: "  The Silver Dust dissipated!",
		// Used when Silver Dust blocks Magic Dust from taking hold on the same side (Magic
		// Powder failing, or Silver Powder itself re-cast while already up) - 'silverdust' is in
		// battle-text-parser's -activate -> -block whitelist (same list mistyterrain/
		// psychicterrain are in for their own protection messages), so this renders through the
		// same "block" template path, not a raw unstyled string.
		block: "  Silver Dust already coats [POKEMON]'s side of the field!",
		activate: "  Silver Dust already coats [POKEMON]'s side of the field!",
	},
	// The powder igniting on contact with a Fire move - either the afflicted side's own Pokemon
	// using one, or getting hit by one. Distinct from silverdust's own block/activate text above
	// (a different event with a different meaning), and in the same -activate->-block whitelist
	// for the same "reads like a real reaction, not a raw log line" treatment.
	silverpowderexplosion: {
		block: "  The Silver Dust on [POKEMON]'s side exploded!",
		activate: "  The Silver Dust on [POKEMON]'s side exploded!",
	},
	// Custom volatiles/statuses/pseudo-weathers whose id has no real move/ability name behind it
	// (so they'd otherwise fall back to the generic "([EFFECT] started on [POKEMON]!)" template
	// with the raw lowercase id leaking through).
	allured: {
		start: "  [POKEMON] was allured!",
		// end: silent - rest-of-turn effect (duration: 1), see conditions.ts
	},
	jealous: {
		start: "  [POKEMON] became jealous!",
		// end: silent - rest-of-turn effect (duration: 1), see conditions.ts
	},
	bubbleblight: {
		start: "  [POKEMON] is covered in bubbles!",
		end: "  [POKEMON]'s bubbles popped!",
	},
	dragonblight: {
		start: "  [POKEMON] is afflicted with dragonblight!",
		end: "  [POKEMON]'s dragonblight faded!",
	},
	fear: {
		start: "  [POKEMON] is afraid!",
		end: "  [POKEMON] composed themselves!",
	},
	frostbite: {
		start: "  [POKEMON] got frostbite!",
		end: "  [POKEMON] recovered from its frostbite.",
	},
	drowsy: {
		start: "  [POKEMON] became drowsy!",
		end: "  [POKEMON] is no longer drowsy.",
	},
	migraine: {
		start: "  [POKEMON] developed a migraine!",
		end: "  [POKEMON]'s migraine subsided.",
	},
	rainboweffect: {
		start: "  A rainbow appeared, doubling the chance of secondary effects!",
		end: "  The rainbow faded.",
	},
	luckeffect: {
		start: "  [POKEMON] is feeling lucky!",
		end: "  [POKEMON]'s luck ran out.",
	},
	teraempowered: {
		start: "  [POKEMON] is empowered by its Tera Type!",
		// end: silent - rest-of-turn effect (duration: 1), see conditions.ts
	},
	lagging: {
		start: "  [POKEMON] became sluggish!",
		// end: silent - self-removes the same turn, see conditions.ts
	},
	pepped: {
		start: "  [POKEMON] got pepped up!",
		// end: silent - self-removes the same turn, see conditions.ts
	},
	tripped: {
		start: "  [POKEMON] stumbled!",
		cant: "[POKEMON] tripped and couldn't move!",
		// end already passes '[silent]' in conditions.ts, no key needed
	},
	windswept: {
		start: "  [POKEMON] was swept into the air!",
		end: "  [POKEMON] settled back onto the ground.",
	},
	discombobulate: {
		start: "  [POKEMON] was sent tumbling through the air!",
		end: "  [POKEMON] regained its bearings.",
		cant: "[POKEMON] can't use Ground-type moves while discombobulated!",
	},
	timebreak: {
		start: "  Time seems to freeze in place!",
		end: "  Time has begun to move again.",
	},
	wildfyre: {
		start: "  Wildfyre rages across the field!",
		end: "  The wildfyre fizzles out.",
	},
	rainbow: {
		start: "  A rainbow appeared in the sky!",
		end: "  The rainbow disappeared.",
	},
	seaoffire: {
		start: "  A sea of fire engulfed the battlefield!",
		end: "  The sea of fire fizzled out.",
	},
	swamp: {
		start: "  A swamp enveloped the battlefield!",
		end: "  The swamp dried up.",
	},
	watersport: {
		start: "  Fire's power was weakened!",
		end: "  The effects of Water Sport have faded.",
	},
	wonderroom: {
		start: "  It created a bizarre area in which Defense and Sp. Def stats are swapped!",
		end: "  Wonder Room wore off, and Defense and Sp. Def stats returned to normal!",
	},

	// misc
	crash: {
		damage: "  [POKEMON] kept going and crashed!",
	},
};
