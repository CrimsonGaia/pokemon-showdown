(function (exports, $) {
	// Box card sprites: try the next sprite url, and when none are left show the icon-sheet icon instead of a broken image
	window.teamBoxSpriteNext = function (img) {
		var next = (img.dataset.fallbacks || '').split('|').filter(Boolean);
		if (next.length) {
			img.dataset.fallbacks = next.slice(1).join('|');
			img.src = next[0];
			return;
		}
		img.onerror = null;
		var icon = document.createElement('span');
		icon.className = 'picon';
		icon.style.cssText = img.dataset.icon || '';
		img.replaceWith(icon);
	};
	// this is a useful global
	var teams;
	// Box-type teams (created via "New Box" or imported as "-box") use a capacity well above any
	// real format's team size (max 10, for ISL formats) - anything bigger is a box, regardless of
	// which historical box capacity (24, 50, 200) it happens to carry.
	function isBoxCapacity(capacity) { return capacity > 10; }
	var isIndigoStarstorm = this.curTeam && this.curTeam.format && (this.curTeam.format.includes('indigostarstorm') || this.curTeam.format.includes('isl'));
	//region Affinity/Aversion
	exports.TypeAffinityAversion = {
		bug: { affinity: { binding: 5, bite: 5, claw: 5, dance: 5, drain: 5, sound: 5 },
			   aversion: { aura: 6, beam: 6, kick: 6 } },
		dark: { affinity: { aura: 5, magic: 5, pulse: 5, shadow: 5, weapon: 5 },
				aversion: { beam: 6, heal: 6, light: 6, solar: 6 } },
		dragon: { affinity: { aura: 5, bite: 5, bomb: 5, breath: 5, bullet: 5, claw: 5, magic: 5 },
				  aversion: { kick: 6, lunar: 6, weapon: 6 } },
		electric: { affinity: { beam: 5, explosive: 5, drain: 5, light: 5, pulse: 5, sound: 5 },
					aversion: { bomb: 6, powder: 6, slice: 6 } },
		fairy: { affinity: { heal: 5, lunar: 5, magic: 5, wing: 5 },
				 aversion: { beam: 6, bite: 6, breath: 6, claw: 6, crash: 6, shadow: 6, solar: 6 } },
		fighting: { affinity: { aura: 5, binding: 5, dance: 5, kick: 5, punch: 5, sweep: 5, throw: 5 },
					aversion: { bite: 6, magic: 6, weapon: 6 } },
		fire: { affinity: { aura: 5, bomb: 5, breath: 5, explosive: 5, light: 5, wind: 5 },
				aversion: { airborne: 6, beam: 6, crash: 6, pierce: 6, pulse: 6, shadow: 6, spin: 6, weapon: 6 } },
		flying: { affinity: { airborne: 5, bomb: 5, claw: 5, pierce: 5, wind: 5, wing: 5 },
				  aversion: { binding: 6, crush: 6, kick: 6, punch: 6, sweep: 6, weapon: 6 } },
		ghost: { affinity: { airborne: 5, magic: 5, shadow: 5, weapon: 5, wind: 5 },
				 aversion: { aura: 6, contact: 6, crash: 6, drain: 6, explosive: 6, heal: 6, pierce: 6, pulse: 6 } },
		grass: { affinity: { aura: 5, drain: 5, heal: 5, pierce: 5, solar: 5 },
				 aversion: { bite: 6, claw: 6, spin: 6, weapon: 6 } },
		ground: { affinity: { binding: 5, drain: 5, kick: 5, spin: 5 },
				  aversion: { airborne: 6, spin: 6, throw: 6, wind: 6, wing: 6 } },
		ice: { affinity: { beam: 5, light: 5, pierce: 5, spin: 5 },
			   aversion: { slice: 6, weapon: 6 } },
		normal: { affinity: { contact: 5, heal: 5, sound: 5, weapon: 5 },
				  aversion: { aura: 6, dance: 6, kick: 6, magic: 6, punch: 6, shadow: 6 } },
		poison: { affinity: { binding: 5, breath: 5, contact: 5, drain: 5, explosive: 5 },
				  aversion: { heal: 6 } },
		psychic: { affinity: { aura: 5, beam: 5, binding: 5, explosive: 5, heal: 5, light: 5, pulse: 5, throw: 5, weapon: 5 },
				   aversion: { dance: 6, kick: 6, punch: 6, sweep: 6 } },
		rock: { affinity: { airborne: 5, binding: 5, bomb: 5, bullet: 5, crash: 5, crush: 5, magic: 5, spin: 5, throw: 5, weapon: 5 },
				aversion: { aura: 6, bite: 6, dance: 6, pierce: 6 } },
		steel: { affinity: { beam: 5, bullet: 5, crash: 5, crush: 5, pierce: 5, slice: 5, weapon: 5 },
				 aversion: { aura: 6, dance: 6, explosive: 6, heal: 6, magic: 6, pulse: 6 } },
		stellar: { affinity: { aura: 5, beam: 5, light: 5, lunar: 5, magic: 5, solar: 5, spin: 5 },
				   aversion: {} },
		water: { affinity: { beam: 5, bomb: 5, heal: 5, magic: 5, wind: 5 },
				 aversion: { breath: 6, crash: 6, drain: 6, explosive: 6, pierce: 6, slice: 6, weapon: 6 } }	
	};
	var TypeAffinityAversion = exports.TypeAffinityAversion;
	//region Natural-type Tera Bans
	// Every type is banned from terastallizing into a specific other type.
	var NATURAL_TYPE_TERA_BANS = {
		bug: 'Dragon',
		dark: 'Fighting',
		dragon: 'Fairy',
		electric: 'Ice',
		fairy: 'Dark',
		fighting: 'Poison',
		fire: 'Water',
		flying: 'Ground',
		ghost: 'Normal',
		grass: 'Ghost',
		ground: 'Flying',
		ice: 'Rock',
		normal: 'Psychic',
		poison: 'Steel',
		psychic: 'Bug',
		rock: 'Electric',
		steel: 'Grass',
		water: 'Fire',
	};
	var randomDefaultTeraTypeCache = new WeakMap();
	//region Self-inflicted Aura Triggers
	// The Aura status replaces a Pokemon's 2nd ability slot while active. These are every move and ability that grants an Aura to its OWN user
	// used to build the "After successfully using X" / "After X activates" conditional ability sections, the same way Mega/Tera formes get one.
	var MOVE_AURA_TRIGGERS = {
		bonerush: {
			auraAbility: 'weaponconjuration',
			// Bone Rush's Aura-granting onTry check only fires for Lucario/Lucario-formes.
			speciesGate: function (species) { return species.name === 'Lucario' || species.baseSpecies === 'Lucario'; },
		},
		chistrike: { auraAbility: 'indomitablespirit' },
		fellstinger: { auraAbility: 'fellstinger' },
		focuspunch: { auraAbility: 'indomitablespirit' },
		ragingbull: { auraAbility: 'ragingbull' },
		dragonrage: { auraAbility: 'dragonsfury' },
		esperwing: { auraAbility: 'esperwing' },
	};
	var ABILITY_AURA_TRIGGERS = {
		firemane: { auraAbility: 'kinglyauthority' },
		flameemperor: { auraAbility: 'kinglyauthority' },
		seaguardianscurse: { auraAbility: 'mentalsurge' },
		slowstart: { auraAbility: 'craftergod' },
		dauntlessshield: { auraAbility: 'imperialbastion' },
		intrepidsword: { auraAbility: 'giantslayer' },
	};
	exports.TeambuilderRoom = exports.Room.extend({
		type: 'teambuilder',
		title: 'Teambuilder',
		bestWidth: 870,
		minWidth: 450,
		minMainWidth: 870,
		maxWidth: 870,
		preferredSideWidth: 870,
		initialize: function () {
			teams = Storage.teams;
			// left menu
			this.$el.addClass('ps-room-light').addClass('scrollable').addClass('fluid-room');
			if (!Storage.whenTeamsLoaded.isLoaded) { Storage.whenTeamsLoaded(this.update, this); }
			this.update();
			if (typeof Storage.prefs('uploadprivacy') !== 'undefined') { this.$('input[name=teamprivacy]').is('checked', Storage.prefs('uploadprivacy')); }
		},
		focus: function () {
			if (this.curTeam) {
				this.curTeam.iconCache = '!';
				this.curTeam.gen = this.getGen(this.curTeam.format);
				this.curTeam.dex = Dex.forGen(this.curTeam.gen);
				if (this.curTeam.format.includes('letsgo')) { this.curTeam.dex = Dex.mod('gen7letsgo'); }
				if (this.curTeam.format.includes('bdsp')) { this.curTeam.dex = Dex.mod('gen8bdsp'); }
				if (this.curTeam.format.includes('indigostarstorm') || this.curTeam.format.includes('isl')) { this.curTeam.dex = Dex.mod('gen9indigostarstorm'); }
				Storage.activeSetList = this.curSetList;
			}
		},
		blur: function () {
			if (this.saveFlag) {
				this.saveFlag = false;
				app.user.trigger('saveteams');
			}
		},
		events: {
			// team changes
			'change input.teamnameedit': 'teamNameChange',
			'click button.formatselect': 'selectFormat',
			'change input[name=nickname]': 'nicknameChange',
			// misc
			'click input[name=teamprivacy]': 'privacyChange',
			// details
			'change .detailsform input': 'detailsChange',
			'change .detailsform input': 'detailsChange',
			'change .detailsform select': 'detailsChange',
			'submit .detailsform': 'detailsChange',
			'blur .detailsform input[type=number]': 'detailsChange',
			'change input[name=level]': 'detailsChange',
			'blur input[name=level]': 'detailsChange',
			'change input[name=happiness]': 'detailsChange',
			'change input[name=shiny]': 'detailsChange',
			'blur input[name=happiness]': 'detailsChange',
			'change select[name=size]': 'sizeChange',
			'change input.shiny-checkbox': 'shinyChange',
			'click button[name=appearance]': 'appearanceSelect',
			'click button[name=altform]': 'altForm',
			'click .altform': 'altForm',
			'click button.teratype': 'teraTypeSelect',
			'click button.typechart': 'typeChartSelect',
			'click button.mega': 'megaSelect',
			'click a[data-aura-move]': 'auraMoveSelect',
			'click a[data-aura-ability]': 'auraAbilitySelect',
			'click button.infusion': 'infusionSelect',
			'click button.ultraburst': 'ultraBurstSelect',
			'click button.teraforme': 'teraFormeSelect',
			'click button[name=formeToggle]': 'formeToggleSelect',
			'click button[name=genderToggle]': 'genderToggleChange',
			'click button[name=viewModeToggle]': 'viewModeToggleChange',
			'click .gridcard-editlink': 'gridCardClick',
			// stats
			'keyup .statform input.numform': 'statChange',
			'input .statform input[type=number].numform': 'statChange',
			'change select[name=nature]': 'natureChange',
			'change .evslider': 'statSlided',
			'input .evslider': 'statSlide',
			// ability set
			'click button[name=abilitySetToggle]': 'abilitySetChange',
			'change select[name=teamsortmode]': 'teamSortChange',
			'click .team-card-status.clickable': 'teamStatusClick',
			'keydown input.team-card-nameedit': 'renameTeamKey',
			'focusout input.team-card-nameedit': 'renameTeamCommit',
			'click input.team-card-nameedit': function (e) { e.stopPropagation(); },
			'change input[name=teamsortreverse]': 'teamSortReverseChange',
			// guard action
			'click button[name=guardActionButton]': 'guardActionOpen',
			// affinity/aversion
			'click .affinity-flag-icon': 'affinityFlagClick',
			'click .aversion-flag-icon': 'aversionFlagClick',
			// teambuilder events
			'click .utilichart a': 'chartClick',
			'keydown .chartinput': 'chartKeydown',
			'keyup .chartinput': 'chartKeyup',
			'focus .chartinput': 'chartFocus',
			'blur .chartinput': 'chartChange',
			'keyup .searchinput': 'searchChange',
			// drag/drop
			'click .team': 'edit',
			'click .selectFolder': 'selectFolder',
			'mouseover .team': 'mouseOverTeam',
			'mouseout .team': 'mouseOutTeam',
			'mousedown .team': 'teamMouseDown',
			'dragenter .team': 'dragEnterTeam',
				'dragover .teampane': 'dragScrollTeamPane',
			'dragenter .folder .selectFolder': 'dragEnterFolder',
			'dragleave .folder .selectFolder': 'dragLeaveFolder',
			'dragexit .folder .selectFolder': 'dragExitFolder',
			// clipboard
			'click .teambuilder-clipboard-data .result': 'clipboardResultSelect',
			'click .teambuilder-clipboard-data': 'clipboardExpand',
			'blur .teambuilder-clipboard-data': 'clipboardShrink'
		},
		getInfusionFilter: function (type) {
			switch (type) {
			case 'Normal': return 'brightness(0) saturate(100%) invert(73%) sepia(10%) saturate(272%) hue-rotate(356deg) brightness(95%) contrast(88%)';
			case 'Fire': return 'brightness(0) saturate(100%) invert(55%) sepia(83%) saturate(1200%) hue-rotate(316deg) brightness(100%) contrast(95%)';
			case 'Water': return 'brightness(0) saturate(100%) invert(54%) sepia(57%) saturate(1700%) hue-rotate(184deg) brightness(98%) contrast(95%)';
			case 'Electric': return 'brightness(0) saturate(100%) invert(84%) sepia(140%) saturate(748%) hue-rotate(358deg) brightness(78%) contrast(102%)';
			case 'Grass': return 'brightness(0) saturate(100%) invert(55%) sepia(37%) saturate(1020%) hue-rotate(66deg) brightness(94%) contrast(92%)';
			case 'Ice': return 'brightness(0) saturate(100%) invert(78%) sepia(18%) saturate(623%) hue-rotate(146deg) brightness(103%) contrast(96%)';
			case 'Fighting': return 'brightness(0) saturate(100%) invert(31%) sepia(43%) saturate(1264%) hue-rotate(342deg) brightness(130%) contrast(96%)';
			case 'Poison': return 'brightness(0) saturate(100%) invert(43%) sepia(37%) saturate(1487%) hue-rotate(257deg) brightness(95%) contrast(92%)';
			case 'Ground': return 'brightness(0) saturate(100%) invert(69%) sepia(51%) saturate(563%) hue-rotate(0deg) brightness(84%) contrast(88%)';
			case 'Flying': return 'brightness(0) saturate(100%) invert(72%) sepia(25%) saturate(703%) hue-rotate(203deg) brightness(98%) contrast(92%)';
			case 'Psychic': return 'brightness(0) saturate(100%) invert(60%) sepia(66%) saturate(1448%) hue-rotate(297deg) brightness(99%) contrast(96%)';
			case 'Bug': return 'brightness(0) saturate(100%) invert(67%) sepia(60%) saturate(758%) hue-rotate(28deg) brightness(91%) contrast(90%)';
			case 'Rock': return 'brightness(0) saturate(100%) invert(66%) sepia(34%) saturate(612%) hue-rotate(16deg) brightness(91%) contrast(90%)';
			case 'Ghost': return 'brightness(0) saturate(100%) invert(45%) sepia(18%) saturate(923%) hue-rotate(223deg) brightness(89%) contrast(93%)';
			case 'Dragon': return 'brightness(0) saturate(100%) invert(32%) sepia(95%) saturate(1435%) hue-rotate(228deg) brightness(95%) contrast(101%)';
			case 'Dark': return 'brightness(0) saturate(100%) invert(24%) sepia(10%) saturate(528%) hue-rotate(356deg) brightness(92%) contrast(90%)';
			case 'Steel': return 'brightness(0) saturate(100%) invert(79%) sepia(8%) saturate(425%) hue-rotate(172deg) brightness(94%) contrast(89%)';
			case 'Fairy': return 'brightness(0) saturate(100%) invert(77%) sepia(33%) saturate(774%) hue-rotate(287deg) brightness(100%) contrast(97%)';
			default: return 'none';
			}
		},
		// Recomputes and redraws every infusion-slot icon for a set's chart row so
		// this stays correct whether a move was placed via the infusion popup or typed in directly.
		refreshInfusionIcons: function (chartIndex) {
			var set = (this.curSetLoc === chartIndex) ? this.curSet : this.curSetList[chartIndex];
			if (!set) return;
			var dex = this.curTeam.dex;
			var species = dex.species.get(set.species);
			var infusibleSlots = (species && species.infusibleSlots) || 0;
			if (!infusibleSlots) return;
			// Walk the actual move slots in order, collecting any that are flagged infusible.
			var infusedMoves = [];
			for (var m = 0; m < 4 && infusedMoves.length < infusibleSlots; m++) {
				var moveName = set.moves && set.moves[m];
				if (!moveName) continue;
				var move = dex.moves.get(moveName);
				if (move && move.exists && move.flags && move.flags.infusible && !this.speciesLearnsMoveNaturally(species, move.id)) infusedMoves.push(move);
			}
			var $teamchart = this.$('.teamchart li[value="' + chartIndex + '"]');
			for (var slot = 0; slot < infusibleSlots; slot++) {
				var $infusion = $teamchart.find('button.infusion[data-slot="' + slot + '"]');
				if (!$infusion.length) continue;
				var move = infusedMoves[slot] || null;
				$infusion.attr('value', move ? move.name : '');
				var infusionType = move ? move.type : '';
				var overlayHtml = '<span style="position:relative; display:block; width:22px; height:22px;">';
				overlayHtml += '<span style="position:absolute; left:1px; top:1px; width:20px; height:20px; border-radius:50%; background:#fff; z-index:1; pointer-events:none; box-shadow:0 1px 3px rgba(0,0,0,0.35);"></span>';
				if (infusionType) {
					overlayHtml += '<img src="' + Dex.resourcePrefix + 'sprites/misc/uno.png" alt="" style="position:absolute; left:10px; top:-2px; width:22px; height:20px; z-index:20; pointer-events:none;" />';
					overlayHtml += '<img src="' + Dex.resourcePrefix + 'sprites/misc/infusebw.png" alt="Infusion" style="position:absolute; left:1px; top:1px; z-index:3; width:20px; height:20px; object-fit:contain; display:block; pointer-events:none; filter:' + this.getInfusionFilter(infusionType) + ';" />';
				} else { overlayHtml += '<img src="' + Dex.resourcePrefix + 'sprites/misc/infuse.png" alt="Infusion" style="position:absolute; left:1px; top:1px; z-index:2; width:20px; height:20px; object-fit:contain; display:block; pointer-events:none;" />'; }
				overlayHtml += '</span>';
				$infusion.html(overlayHtml);
			}
		},
		speciesLearnsMoveNaturally: function (species, moveid) {
			var table = window.BattleTeambuilderTable && window.BattleTeambuilderTable['gen9indigostarstorm'];
			if (!table || !table.learnsets) return false;
			var dex = this.curTeam.dex;
			var learnsetid = species.id;
			if (!(learnsetid in table.learnsets)) {
				learnsetid = toID(species.baseSpecies);
				if (typeof species.battleOnly === 'string' && species.battleOnly !== species.baseSpecies) { learnsetid = toID(species.battleOnly); }
			}
			var seen = {};
			while (learnsetid && !seen[learnsetid]) {
				seen[learnsetid] = true;
				var learnset = table.learnsets[learnsetid];
				if (learnset && moveid in learnset && learnset[moveid].indexOf('9') > -1) return true;
				var lsetSpecies = dex.species.get(learnsetid);
				if (!lsetSpecies.exists) break;
				learnsetid = toID(lsetSpecies.battleOnly || lsetSpecies.changesFrom || lsetSpecies.prevo || '');
			}
			return false;
		},
		dispatchClick: function (e) {
			e.preventDefault();
			e.stopPropagation();
			if (this[e.currentTarget.value]) this[e.currentTarget.value](e);
		},
		back: function () {
			if (this.exportMode) { if (this.curTeam) {
					this.curTeam.team = Storage.packTeam(this.curSetList);
					Storage.saveTeam(this.curTeam);
				}
				this.exportMode = false;
			} else if (this.curSet) {
				this.curSet = null;
				Storage.saveTeam(this.curTeam);
			} else if (this.curTeam) {
				this.clearCachedUserSetsIfNecessary(this.curTeam.format);
				this.curTeam.team = Storage.packTeam(this.curSetList);
				this.curTeam.iconCache = '';
				var team = this.curTeam;
				this.curTeam = null;
				Storage.activeSetList = this.curSetList = null;
				Storage.saveTeam(team);
			} else { return; }
			app.user.trigger('saveteams');
			this.update();
		},
		// the teambuilder has three views:
		// - team list (curTeam falsy)
		// - team view (curTeam exists, curSet falsy)
		// - set view (curTeam exists, curSet exists)
		curTeam: null,
		curTeamLoc: 0,
		curSet: null,
		curSetLoc: 0,
		// curFolder will have '/' at the end if it's a folder, but
		// it will be alphanumeric (so guaranteed no '/') if it's a
		// format
		// Special values:
		// '' -     show all
		// 'gen9' - show teams with no format
		// '/' -    show teams with no folder
		curFolder: '',
		curFolderKeep: '',
		curSearchVal: '',
		teamSort: '',
		teamSortReverse: false,
		// Debounce value for searching in the teambuilder
		searchTimeout: null,
		exportMode: false,
		formatResources: {},
		update: function () {
			teams = Storage.teams;
			if (this.curTeam) {
				if (this.curTeam.format && !this.formatResources[this.curTeam.format]) { this.tryLoadFormatResource(this.curTeam.format); }
				if (this.curTeam.loaded === false || (this.curTeam.teamid && !this.curTeam.loaded)) { 
					this.loadTeam();
					return this.updateTeamView();
				}
				if (this.curSet) { return this.updateSetView(); }
				return this.updateTeamView();
			}
			return this.updateTeamInterface();
		},
		privacyChange: function (ev) { Storage.prefs('uploadprivacy', ev.currentTarget.checked); },
		loadTeam: function () {
			if (this.loadingTeam) return false;
			this.loadingTeam = true;
			var teambuilder = this;
			app.loadTeam(this.curTeam, function (team) {
				window.builderTeam = team;
				teambuilder.loadingTeam = false;
				teambuilder.curSetList = Storage.unpackTeam(team.team);
				for (var k = 0; k < teambuilder.curSetList.length; k++) {
					var s = teambuilder.curSetList[k];
					if (!s || !s.species) continue;
					var dex = teambuilder.curTeam.dex || Dex;
					var sp = dex.species.get(s.species);
					var ab = sp.abilities || {};
					var as = (s.abilitySet === 2 ? 2 : 1);
					if (as === 2) {
    					s.ability = ab.H || '';
    					s.ability2 = ab.S || '';
    					if (!s.ability && !s.ability2) { // fallback if set 2 doesn't exist
    						s.abilitySet = 1;
    						s.ability = ab['0'] || '';
    						s.ability2 = ab['1'] || '';
    					}
  					} else {
    					s.abilitySet = 1;
    					s.ability = ab['0'] || '';
    					s.ability2 = ab['1'] || '';
  					}
				}
				Storage.activeSetList = teambuilder.curSetList;
				teambuilder.curTeam.team = Storage.packTeam(teambuilder.curSetList);
				teambuilder.updateTeamView();
			});
		},
		tryLoadFormatResource: function (format) {
			var teambuilder = this;
			if (format in teambuilder.formatResources) {  return; } // already loading, bypass
			teambuilder.formatResources[format] = true; // true - loading, array - loaded
			$.get('https://www.smogon.com/dex/api/formats/by-ps-name/' + format, {}, function (data) { // if the data doesn't exist, set it to true so it stops trying to load it
				teambuilder.formatResources[format] = data || true;
				teambuilder.update();
			});
		},
		//region Team List View
		deletedTeam: null,
		deletedTeamLoc: -1,
		updateTeamInterface: function () {
			this.deletedSet = null;
			this.deletedSetLoc = -1;
			var buf = '';
			if (this.exportMode) {
				if (this.curFolder) {
					buf = '<div class="pad"><button name="back" class="button"><i class="fa fa-chevron-left"></i> List</button></div>';
					buf += '<div class="teamedit"><textarea readonly class="textbox" rows="17">' + BattleLog.escapeHTML(Storage.exportFolder(this.curFolder)) + '</textarea></div>';
				} else {
					buf = '<div class="pad"><button name="back" class="button"><i class="fa fa-chevron-left"></i> List</button> <button name="saveBackup" class="savebutton button"><i class="fa fa-floppy-o"></i> Save</button></div>';
					buf += '<div class="teamedit"><textarea class="textbox" rows="17">';
					if (Storage.teams.length > 350) { buf += BattleLog.escapeHTML(Storage.getPackedTeams()); } 
					else { buf += BattleLog.escapeHTML(Storage.exportAllTeams()); }
					buf += '</textarea></div>';
				}
				this.$el.html(buf);
				this.$('.teamedit textarea').focus().select();
				return;
			}
			if (!Storage.whenTeamsLoaded.isLoaded) {
				if (Storage.whenTeamsLoaded.error === 'stalled') {
					buf = '<div class="pad"><p class="message-error">We\'re having some trouble loading teams securely.</p>';
					buf += '<p>This is sometimes caused by antiviruses like Avast and BitDefender.</p>';
					buf += '<p><strong>If you\'re using Firefox and an antivirus:</strong> Your antivirus is trying to scan your teams, and a recent Firefox update doesn\'t let it. Turn off HTTPS scanning in your antivirus or uninstall your antivirus, and your teams will come back.</p>';
					buf += '<p>You can use the teambuilder insecurely, but any teams you\'ve saved securely won\'t be there.</p>';
					buf += '<p><button class="button" name="insecureUse">Use teambuilder insecurely</button></p></div>';
				} else if (Storage.whenTeamsLoaded.error) {
					buf = '<div class="pad"><p class="message-error">We got an error trying to load teams: ' + Storage.whenTeamsLoaded.error.message + '.</p>';
					buf += '<p>This might be because you didn\'t give us permission to load teams: on macOS, this is in System Preferences → Security &amp; Privacy → Privacy → Files and Folders → Pokemon Showdown</p></div>';
				} else {
					buf = '<div class="pad"><p>lol zarel this is a horrible teambuilder</p>';
					buf += '<p>that\'s because we\'re not done loading it...</p></div>';
				}
				this.$el.html(buf);
				return;
			}
			// folderpane
			buf = '<div class="folderpane">';
			buf += '</div>';
			// teampane
			buf += '<div class="teampane">';
			buf += '</div>';
			this.$el.html(buf);
			this.updateFolderList();
			this.updateTeamList();
		},
		insecureUse: function () {
			Storage.whenTeamsLoaded.load();
			this.updateTeamInterface();
		},
		updateFolderList: function () {
			var buf = '<div class="folderlist"><div class="folderlistbefore"></div>';
			buf += '<div class="folder' + (!this.curFolder ? ' cur"><div class="folderhack3"><div class="folderhack1"></div><div class="folderhack2"></div>' : '">') + '<div class="selectFolder" data-value="all"><em>(all)</em></div></div>' + (!this.curFolder ? '</div>' : '');
			var folderTable = {};
			var folders = [];
			if (Storage.teams) for (var i = -2; i < Storage.teams.length; i++) {
				if (i >= 0) {
					var folder = Storage.teams[i].folder;
					if (folder && !((folder + '/') in folderTable)) {
						folders.push('Z' + folder);
						folderTable[folder + '/'] = 1;
						if (!('/' in folderTable)) {
							folders.push('Z~');
							folderTable['/'] = 1;
						}
					}
				}
				var format;
				if (i === -2) { format = this.curFolderKeep; } 
				else if (i === -1) { format = this.curFolder; } 
				else {
					format = Storage.teams[i].format;
					if (!format) format = 'gen9';
				}
				if (!format) continue;
				if (format in folderTable) continue;
				folderTable[format] = 1;
				if (format.slice(-1) === '/') {
					folders.push('Z' + (format.slice(0, -1) || '~'));
					if (!('/' in folderTable)) {
						folders.push('Z~');
						folderTable['/'] = 1;
					}
					continue;
				}
				if (format === 'gen9') {
					folders.push('A~');
					continue;
				}
				switch (format.slice(0, 4)) {
				case 'gen1': format = 'I' + format.slice(4); break;
				case 'gen2': format = 'H' + format.slice(4); break;
				case 'gen3': format = 'G' + format.slice(4); break;
				case 'gen4': format = 'F' + format.slice(4); break;
				case 'gen5': format = 'E' + format.slice(4); break;
				case 'gen6': format = 'D' + format.slice(4); break;
				case 'gen7': format = 'C' + format.slice(4); break;
				case 'gen8': format = 'B' + format.slice(4); break;
				case 'gen9': format = 'A' + format.slice(4); break;
				default: format = 'X' + format; break;
				}
				folders.push(format);
			}
			folders.sort();
			var gen = '';
			var formatFolderBuf = '<div class="foldersep"></div>';
			formatFolderBuf += '<div class="folder"><div class="selectFolder" data-value="+"><i class="fa fa-plus"></i><em>(add format folder)</em></div></div>';
			for (var i = 0; i < folders.length; i++) {
				var format = folders[i];
				var newGen;
				switch (format.charAt(0)) {
				case 'I': newGen = '1'; break;
				case 'H': newGen = '2'; break;
				case 'G': newGen = '3'; break;
				case 'F': newGen = '4'; break;
				case 'E': newGen = '5'; break;
				case 'D': newGen = '6'; break;
				case 'C': newGen = '7'; break;
				case 'B': newGen = '8'; break;
				case 'A': newGen = '9'; break;
				case 'X': newGen = 'X'; break;
				case 'Z': newGen = '/'; break;
				}
				if (gen !== newGen) {
					gen = newGen;
					if (gen === '/') {
						buf += formatFolderBuf;
						formatFolderBuf = '';
						buf += '<div class="foldersep"></div>';
						buf += '<div class="folder"><h3>Folders</h3></div>';
					} else if (gen === 'X') { buf += '<div class="folder"><h3>???</h3></div>'; } 
					else { buf += '<div class="folder"><h3>Gen ' + gen + '</h3></div>'; }
				}
				var formatName;
				if (gen === '/') {
					formatName = format.slice(1);
					format = formatName + '/';
					if (formatName === '~') {
						formatName = '(uncategorized)';
						format = '/';
					} else { formatName = BattleLog.escapeHTML(formatName); }
					buf += '<div class="folder' + (this.curFolder === format ? ' cur"><div class="folderhack3"><div class="folderhack1"></div><div class="folderhack2"></div>' : '">') + '<div class="selectFolder" data-value="' + format + '"><i class="fa ' + (this.curFolder === format ? 'fa-folder-open' : 'fa-folder') + (format === '/' ? '-o' : '') + '"></i>' + formatName + '</div></div>' + (this.curFolder === format ? '</div>' : '');
					continue;
				}
				formatName = format.slice(1);
				if (formatName === '~') formatName = '';
				format = 'gen' + newGen + formatName;
				if (format.length === 4) formatName = '(uncategorized)';
				formatName = this.getIslFolderName(format) || formatName;
				// folders are <div>s rather than <button>s because in theory it has less weird interactions with HTML5 drag-and-drop
				buf += '<div class="folder' + (this.curFolder === format ? ' cur"><div class="folderhack3"><div class="folderhack1"></div><div class="folderhack2"></div>' : '">') + '<div class="selectFolder" data-value="' + format + '"><i class="fa ' + (this.curFolder === format ? 'fa-folder-open-o' : 'fa-folder-o') + '"></i>' + formatName + '</div></div>' + (this.curFolder === format ? '</div>' : '');
			}
			buf += formatFolderBuf;
			buf += '<div class="foldersep"></div>';
			buf += '<div class="folder"><div class="selectFolder" data-value="++"><i class="fa fa-plus"></i><em>(add folder)</em></div></div>';
			buf += '<div class="folderlistafter"></div></div>';
			this.$('.folderpane').html(buf);
		},
		updateTeamList: function (resetScroll) {
			var teams = Storage.teams;
			var buf = '';
			// teampane
			buf += this.clipboardHTML();
			var filterFormat = '';
			// filterFolder === undefined: show teams in any folder
			// filterFolder === '': show only teams that don't have a folder
			var filterFolder;
			var title = '';
			if (!this.curFolder) {
				title += '<h2>All teams <small style="font-weight: normal">(' + teams.length + ')</small></h2>';
			} else {
				if (this.curFolder.slice(-1) === '/') {
					filterFolder = this.curFolder.slice(0, -1);
					if (filterFolder) { title += '<h2><i class="fa fa-folder-open"></i> ' + filterFolder + ' <button class="button small" style="margin-left:5px" name="renameFolder"><i class="fa fa-pencil"></i> Rename</button> <button class="button small" style="margin-left:5px" name="promptDeleteFolder"><i class="fa fa-times"></i> Remove</button></h2>'; } 
					else { title += '<h2><i class="fa fa-folder-open-o"></i> Teams not in any folders</h2>'; }
				} else {
					filterFormat = this.curFolder;
					var func = function (team) { return team.format === filterFormat; };
					title += '<h2><i class="fa fa-folder-open-o"></i> ' + (this.getIslFolderName(filterFormat) || filterFormat) + ' <small style="font-weight: normal">(' + teams.filter(func).length + ')</small></h2>';
				}
			}
			var newTeamButtonText = "New Team";
			if (filterFolder) newTeamButtonText = "New Team in folder";
			if (filterFormat && filterFormat !== 'gen9') { newTeamButtonText = "New " + (this.getIslFolderName(filterFormat) || BattleLog.escapeFormat(filterFormat)) + " Team"; }
			var toolbar = '<p class="teampane-toolbar"><button name="openTeamViewOptions" class="button big" title="View mode" aria-label="View mode"><i class="fa fa-sliders"></i> View Mode</button> ' +
				'<button name="newTop" value="team" class="button big"><i class="fa fa-plus-circle"></i> ' + newTeamButtonText + '</button> ' +
				'<button name="newTop" value="box" class="button big"><i class="fa fa-archive"></i> New Box</button> ' +
				'<input type="text" id="teamSearchBar" name="search" class="textbox searchinput" value="' + this.curSearchVal + '" placeholder="search teams"/></p>';
			var clipboardBuf = buf;
			buf = '<ul class="teamlist">';
			var atLeastOne = false;
			var sortedCards = [];
			var teamSortValue = this.teamSort;
			try { if (!window.localStorage && !window.nodewebkit) buf += '<li>== CAN\'T SAVE ==<br /><small>Your browser doesn\'t support <code>localStorage</code> and can\'t save teams! Update to a newer browser.</small></li>'; } 
			catch (e) { buf += '<li>== CAN\'T SAVE ==<br /><small><code>Cookies</code> are disabled so you can\'t save teams! Enable them in your browser settings.</small></li>'; }
			if (Storage.cantSave) buf += '<li>== CAN\'T SAVE ==<br /><small>You hit your browser\'s limit for team storage! Please backup them and delete some of them. Your teams won\'t be saved until you\'re under the limit again.</small></li>';
			if (!teams.length) {
				buf += '<li><p><em>you don\'t have any teams lol</em></p></li>';
			} else { 
				for (var i = 0; i < teams.length + 1; i++) { 
					if (i === this.deletedTeamLoc) {
						if (!atLeastOne) atLeastOne = true;
					}
					if (i >= teams.length) break;
					var team = teams[i];
					if (team && !team.team && team.team !== '') { team = null; }
					if (!team) {
						buf += '<li>Error: A corrupted team was dropped</li>';
						teams.splice(i, 1);
						i--;
						if (this.deletedTeamLoc && this.deletedTeamLoc > i) this.deletedTeamLoc--;
						continue;
					}
					if (filterFormat && filterFormat !== (team.format || 'gen9')) continue;
					if (filterFolder !== undefined && filterFolder !== team.folder) continue;
					if (this.curSearchVal) {
						// If a Pokemon hasn't been given a nickname, species is omitted from the packed team.
						// team in favor of the name field since the name defaults to the species' display name.
						// While eliminating this redundancy between name and species helps with packed team size, 
						// the display name unfortunately won't match the ID search term and so we need to special case searching for Pokemon here
						var pokemon = team.team.split(']').map(function (el) { return toID(PSUtils.splitFirst(el, '|')[0]); });
						var searchVal = this.curSearchVal.split(',').map(function (el) { return toID(el); });
						var meetsCriteria = searchVal.every(function (el) { return team.team.indexOf(el) > -1 || pokemon.includes(el); });
						if (!meetsCriteria) continue;
					}
					if (!atLeastOne) atLeastOne = true;
					var formatText = '';
					if (team.format && !/^gen\d+$/.test(team.format)) { formatText = '[' + team.format + '] '; } // a bare "[gen9]" tells you nothing
					if (team.folder) formatText += team.folder + '/';
					// teams and boxes are <div>s rather than <button>s because Firefox doesn't support dragging and dropping buttons.
					var liStart = buf.length;
					var isBox = isBoxCapacity(team.capacity);
					var reg = this.getTeamRegulation(team);
					buf += '<li' + (isBox ? ' class="team-card-box-li"' : (team.trainer ? ' class="team-card-trainer-li"' : '')) + '><div name="edit" data-value="' + i + '" class="team team-card' + (isBox ? ' team-card-box' : ((Dex.prefs('teamcardsprite') || 'large') === 'large' ? ' team-card-large' : '') + (Dex.prefs('teamcardtypes') === true ? ' team-card-with-types' : '')) + (!isBox && team.trainer ? ' team-card-hastrainer' : '') + '"' + (reg ? ' style="--reg-color:' + reg.color + '"' : '') + '>';
					buf += '<span class="team-card-header"><strong class="team-card-name">' + BattleLog.escapeHTML((reg ? (team.folder ? team.folder + '/' : '') : formatText) + team.name) + '</strong>';
					// Boxes are never validated, so they get no status badge
					buf += '<span class="team-card-actions">' + (isBox ? '' : this.getTeamStatusHTML(team) + '<span class="team-card-divider"></span>') + '<button name="moveTeamUp" value="' + i + '" title="Move up" aria-label="Move up"><i class="fa fa-arrow-up"></i></button><button name="moveTeamDown" value="' + i + '" title="Move down" aria-label="Move down"><i class="fa fa-arrow-down"></i></button><button name="renameTeam" value="' + i + '" title="Rename" aria-label="Rename"><i class="fa fa-pencil"></i></button><button name="duplicate" value="' + i + '" title="Copy" aria-label="Copy"><i class="fa fa-clone"></i></button><button name="teamFolder" value="' + i + '" title="Folder" aria-label="Folder"><i class="fa fa-folder-o"></i></button><button name="delete" value="' + i + '" title="Delete" aria-label="Delete"><i class="fa fa-trash"></i></button></span></span><span class="team-card-main">';
					if (reg) { buf += this.getTeamRegTagHTML(team, reg); }
					buf += '<span class="team-card-body">' + (isBox ? this.getBoxCardSprites(team) : this.getTeamCardIcons(team)) + '</span>' + (!isBox && team.trainer ? this.getTeamTrainerHTML(team) : '') + '</span></div>' + (!isBox && team.trainer ? '<span class="team-card-trainer-spacer" aria-hidden="true">' + BattleLog.escapeHTML(team.trainer) + '</span>' : '');
					buf += '</li>';
					// Sorting only changes the display order of the teams being shown; the stored order is untouched
					if (this.teamSort) {
						var sortKey = this.getTeamSortKey(team, reg);
						sortKey.html = buf.slice(liStart);
						sortKey.index = sortedCards.length;
						sortedCards.push(sortKey);
						buf = buf.slice(0, liStart);
					}
				}
				sortedCards.sort(this.teamSortCompare(this.teamSort));
				if (this.teamSort && this.teamSortReverse) sortedCards.reverse();
				for (var sc = 0; sc < sortedCards.length; sc++) buf += sortedCards[sc].html;
				if (!atLeastOne) {
					if (filterFolder) { buf += '<li><p><em>you don\'t have any teams in this folder lol</em></p></li>'; } 
					else { buf += '<li><p><em>you don\'t have any ' + this.curFolder + ' teams lol</em></p></li>'; }
				}
			}
			buf += '</ul>';
			var sendButton = '<button class="button" name="send" value="/teams">View teams uploaded to server</button>';
			var backupButtons = '', warning = '', footer = '';
			if (window.nodewebkit) { backupButtons = '<button name="revealFolder" class="button"><i class="fa fa-folder-open"></i> Reveal teams folder</button> <button name="reloadTeamsFolder" class="button"><i class="fa fa-refresh"></i> Reload teams files</button> <button name="backup" class="button"><i class="fa fa-upload"></i> Backup/Restore all teams</button>'; }
			else if (this.curFolder) { backupButtons = '<button name="backup" class="button"><i class="fa fa-upload"></i> Backup all teams from this folder</button>'; }
			else if (atLeastOne) {
				warning = '<div class="teampane-warning"><p><strong>Clearing your cookies (specifically, <code>localStorage</code>) will delete your teams.</strong> ' +
					'<span class="storage-warning">Browsers sometimes randomly clear cookies - you should upload your teams to the Showdown database ' +
					'or make a backup yourself if you want to make sure you don\'t lose them.</span></p></div>';
				backupButtons = '<button name="backup" class="button"><i class="fa fa-upload"></i> Backup/Restore all teams</button>';
				var self = this;
				if (navigator.storage && navigator.storage.persisted) { navigator.storage.persisted().then(function (state) { self.updatePersistence(state); }); }
			} else { backupButtons = '<button name="backup" class="button"><i class="fa fa-upload"></i> Restore teams from backup</button>'; }
			// The title row, buttons and divider stay pinned to the top while the list scrolls.
			buf = clipboardBuf + '<div class="teampane-header"><div class="teampane-titlerow">' + title + '<div class="teampane-actions">' + warning + '<div class="teampane-actionbtns">' + sendButton + ' ' + backupButtons + '</div></div></div><hr class="teampane-divider" />' + toolbar + '<div class="teampane-sortbar">' + (this.teamSort ? '<label style="display:inline-flex;align-items:center;gap:4px;margin-right:10px;"><input type="checkbox" name="teamsortreverse"' + (this.teamSortReverse ? ' checked' : '') + ' /> Reverse Sort</label>' : '') + '<label>Sort by: <select name="teamsortmode">' + [['', 'None'], ['alpha', 'Alphabetical'], ['format', 'Format'], ['formatalpha', 'Format → Alphabetical']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === teamSortValue ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>' + (this.deletedTeamLoc >= 0 ? '<button class="button small" name="undoDelete" style="margin-left:10px;"><i class="fa fa-undo"></i> Undo Delete</button>' : '') + '</div></div>' + buf + footer;
			var $pane = this.$('.teampane');
			$pane.html(buf);
			this.updateTeamMoveButtons($pane);
			this.checkTeamStatuses();
			if (resetScroll) { $pane.scrollTop(0); } 
			else if (this.teamScrollPos) {
				$pane.scrollTop(this.teamScrollPos);
				this.teamScrollPos = 0;
			}
			// reset focus to searchbar
			var teamSearchBar = this.$("#teamSearchBar");
			var strLength = teamSearchBar.val().length;
			if (strLength) {
				teamSearchBar.focus();
				teamSearchBar[0].setSelectionRange(strLength, strLength);
			}
		},
		// "ISL Reg Iota" for Indigo Starstorm League formats, null for anything else
		getIslFolderName: function (format) {
			var reg = this.getTeamRegulation({ format: format });
			return reg ? (/islsingles/.test(toID(format)) ? 'ISL Singles Reg ' : 'ISL Reg ') + reg.name : null;
		},
		getTeamRegulation: function (team) {
			var fid = toID(team.format || '');
			if (fid.indexOf('isl') < 0) return null;
			for (var r = 0; r < Dex.islRegulations.length; r++) {
				var suffix = 'regulationset' + Dex.islRegulations[r].id;
				if (fid.slice(-suffix.length) === suffix) return Dex.islRegulations[r];
			}
			return null;
		},
		// Pixels to move a glyph so its ink, not its line box, sits at the vertical center (x-height letters like iota read low otherwise)
		getGlyphOffset: function (letter) {
			try {
				this.glyphOffsets = this.glyphOffsets || {};
				if (letter in this.glyphOffsets) return this.glyphOffsets[letter];
				var ctx = document.createElement('canvas').getContext('2d');
				ctx.font = 'bold 32px Verdana, sans-serif';
				var m = ctx.measureText(letter);
				var glyphCenter = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
				var lineCenter = (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
				var offset = isFinite(glyphCenter - lineCenter) ? Math.round((glyphCenter - lineCenter) * 10) / 10 : 0;
				return (this.glyphOffsets[letter] = offset);
			} catch (e) { return 0; }
		},
		// Left tag of a team card: regulation, mode, level and any limit in even rows, then the letter
		getTeamRegTagHTML: function (team, reg) {
			var info = { alpha: [20], delta: [30], iota: [40], beta: [50], zeta: [60, '3 Paradox'], gamma: [70], theta: [80], epsilon: [90, '2 Restricted', 'Paradox'], lambda: [100, '1 Restricted', 'Legend/Paradox'], psi: [100, '2 Restricted', 'Legend/Paradox'], nu: [100, '1 Restricted', 'Legend/Para/Myth'], phi: [100, '2 Restricted', 'Legend/Para/Myth'] }[reg.id] || [];
			var mode = /islsingles/.test(toID(team.format || '')) ? 'Singles' : 'Doubles';
			var buf = '<span class="team-card-reg" style="background:' + reg.color + '">';
			if (info[0]) buf += '<span class="team-card-reglimit">Lv. ' + info[0] + '</span>';
			if (info[1]) buf += '<span class="team-card-reglimit"><small class="team-card-reglimit-upto">Up to</small>' + info[1] + (info[2] ? '<span class="team-card-reglimit-kinds">' + info[2].replace(/\//g, '/<wbr>') + '</span>' : '') + '</span>';
			buf += '<span class="team-card-regtitle"><span class="team-card-regname">Reg ' + reg.name + '</span><span class="team-card-regmode">' + mode + '</span></span>';
			buf += '<span class="team-card-letter"><span style="transform:translateY(' + this.getGlyphOffset(reg.letter) + 'px)">' + reg.letter + '</span></span></span>';
			return buf;
		},
		// Faint/bright type tint for a card cell; self-contained because search.js loads after the teambuilder first renders
		getTypeCardBackground: function (types, mode) {
			if (mode === 'none' || !types || !types.length) return '';
			var colors = {
				normal: '#d9d7b3', fire: '#f6c19a', water: '#a9c9f7', electric: '#f7e08e', grass: '#b7e0a5', ice: '#bfeaf1', fighting: '#d9a08c', poison: '#c7a4d9',
				ground: '#dec9a2', flying: '#c7d6f5', psychic: '#f3adc3', bug: '#cfdb95', rock: '#cbb99c', ghost: '#b4acd9', dragon: '#a99cf0', dark: '#b6aca4',
				steel: '#cbd1de', fairy: '#f4c5e0'
			};
			var dark = document.documentElement.classList.contains('dark');
			var amount = mode === 'bright' ? (dark ? 0.65 : 0.70) : (dark ? 0.80 : 0.82);
			var mix = function (hex, toward) {
				var out = '#';
				for (var c = 0; c < 3; c++) {
					var v = parseInt(hex.substr(1 + c * 2, 2), 16);
					out += ('0' + Math.round(v + (toward[c] - v) * amount).toString(16)).slice(-2);
				}
				return out;
			};
			var tints = types.slice(0, 2).map(function (type) { return mix(colors[toID(type)] || '#e6e6e6', dark ? [0x28, 0x2c, 0x30] : [255, 255, 255]); });
			if (tints.length === 1) return tints[0];
			return 'linear-gradient(to bottom right, ' + tints[0] + ' 0%, ' + tints[0] + ' calc(50% - 15px), ' + tints[1] + ' calc(50% + 15px), ' + tints[1] + ' 100%)';
		},
		// Box cards: just the small dex sprites, 20 to a row
		getBoxCardSprites: function (team) {
			if (!window.BattlePokedex) {
				var self = this;
				if (!this.cardDataTimer) { this.cardDataTimer = setTimeout(function () { self.cardDataTimer = null; self.updateTeamList(); }, 250); }
				return '<span class="team-card-box-grid"></span>';
			}
			var packed = Storage.getPackedTeam(team);
			var cacheKey = 'box2~' + packed;
			if (team.cardIconsKey === cacheKey && team.cardIcons) return team.cardIcons;
			var sets = packed ? Storage.unpackTeam(packed) : [];
			var buf = '<span class="team-card-box-grid">';
			for (var si = 0; si < sets.length; si++) {
				var species = Dex.species.get(sets[si].species || sets[si].name);
				var urls = Dex.getDex2dUrls(species, { shiny: !!sets[si].shiny, appearance: sets[si].appearance || (sets[si].shiny ? 'shiny' : 'regular'), small: true });
				var iconStyle = BattleLog.escapeHTML(Dex.getPokemonIcon(species.name));
				buf += '<span class="team-card-box-cell" title="' + BattleLog.escapeHTML(species.name) + '"><img class="team-card-box-sprite" src="' + urls[0] + '" alt="" data-fallbacks="' + urls.slice(1).join('|') + '" data-icon="' + iconStyle + '" onerror="teamBoxSpriteNext(this)" /></span>';
			}
			buf += '</span>';
			if (!sets.length) buf = '<span class="team-card-box-empty"><em>(empty box)</em></span>';
			team.cardIconsKey = cacheKey;
			team.cardIcons = buf;
			return buf;
		},
		// Two rows of Pokemon with item and Tera icons, same markup as the battle topbar
		getTeamCardIcons: function (team) {
			if (!window.BattlePokedex) {
				var self = this;
				if (!this.cardDataTimer) { this.cardDataTimer = setTimeout(function () { self.cardDataTimer = null; self.updateTeamList(); }, 250); }
				return '<span class="team-card-icons"></span>';
			}
			var packed = Storage.getPackedTeam(team);
			var bgMode = Dex.prefs('teamcardbg') || 'bright';
			var spriteMode = Dex.prefs('teamcardsprite') || 'large';
			var showTypes = Dex.prefs('teamcardtypes') === true;
			var cacheKey = [packed, bgMode, spriteMode, showTypes, document.documentElement.classList.contains('dark')].join('~');
			if (team.cardIconsKey === cacheKey && team.cardIcons) return team.cardIcons;
			var sets = packed ? Storage.unpackTeam(packed) : [];
			var buf = '<span class="team-card-icons">';
			for (var si = 0; si < sets.length; si++) {
				var set = sets[si];
				var species = Dex.species.get(set.species || set.name);
				var itemHTML = '<span class="itemicon"' + (set.item ? ' style="' + Dex.getItemIcon(set.item, (!showTypes ? 24 : spriteMode === 'large' ? 20 : 16) / 96) + '"' : '') + '></span>';
				// A set with no Tera type chosen shows its default one, same as the teambuilder
				var teraType = /^gen[1-8]/.test(team.format || '') ? '' : this.getEffectiveTeraType(set, species);
				var teraHTML = '<span class="itemicon team-card-tera"' + (teraType ? ' style="background:transparent url(' + Dex.resourcePrefix + 'sprites/types/' + encodeURIComponent('Tera' + teraType) + '.png) no-repeat center center;background-size:contain;"' : '') + '></span>';
				var typesHTML = showTypes ? '<span class="team-card-types">' + Dex.getTypeIcon(species.types[0], false, species.types[1]) + '</span>' : '';
				var spriteHTML;
				var appearance = set.appearance || (set.shiny ? 'shiny' : 'regular');
				if (spriteMode === 'large') { spriteHTML = Dex.getDex2dImg(species, { shiny: !!set.shiny, appearance: appearance, className: 'team-card-dex2d' }); }
				else { spriteHTML = Dex.getDex2dImg(species, { shiny: !!set.shiny, appearance: appearance, small: true, className: 'team-card-dex2dsmall' }); }
				var bg = this.getTypeCardBackground(species.types, bgMode);
				buf += '<span class="team-card-slot"' + (bg ? ' style="background:' + bg + '"' : '') + '><span class="team-card-top">' + spriteHTML + '<span class="team-card-extras">' + itemHTML + teraHTML + '</span></span>' + typesHTML + '</span>';
			}
			if (!sets.length) buf += '<em>(empty team)</em>';
			buf += '</span>';
			team.cardIconsKey = cacheKey;
			team.cardIcons = buf;
			return buf;
		},
		getTeamSortKey: function (team, reg) {
			var fid = toID(team.format || 'gen9');
			return { name: toID(team.name), format: fid, reg: reg ? Dex.islRegulations.indexOf(reg) : -1, singles: /islsingles/.test(fid) ? 1 : 0 };
		},
		teamSortCompare: function (mode) {
			return function (a, b) {
				if (mode === 'format' || mode === 'formatalpha') {
					if ((a.reg >= 0) !== (b.reg >= 0)) return a.reg >= 0 ? -1 : 1;
					if (a.reg >= 0) { if (a.singles !== b.singles) return a.singles - b.singles; if (a.reg !== b.reg) return a.reg - b.reg; } 
					else if (a.format !== b.format) return a.format < b.format ? -1 : 1;
				}
				if ((mode === 'alpha' || mode === 'formatalpha') && a.name !== b.name) return a.name < b.name ? -1 : 1;
				return a.index - b.index;
			};
		},
		getTeamValidationFormat: function (team) {
			var format = team.format || 'gen9';
			if (!toID(format).startsWith('isl') && window.BattleFormats && BattleFormats[format] && BattleFormats[format].battleFormat) { format = BattleFormats[format].battleFormat; }
			return format;
		},
		getTeamStatusHTML: function (team) {
			var html = '<span class="team-card-status';
			if (isBoxCapacity(team.capacity) || !team.team) return html + '"></span>';
			var key = Storage.getPackedTeam(team) + '|' + this.getTeamValidationFormat(team);
			if (team.statusKey === key && team.statusCount >= 0) {
				return html + ' clickable' + (team.statusCount ? ' invalid" title="Click to see details">' + team.statusCount + ' issue' + (team.statusCount === 1 ? '' : 's') + '!' : ' valid" title="Click to see details">Valid') + '</span>';
			}
			if (Dex.prefs('teamautovalidate') === false) return html + '"></span>';
			if (team.statusFailedKey === key && Date.now() - team.statusFailedAt < 60000) { return html + ' pending" title="Could not check this team right now">?</span>'; }
			return html + ' pending" title="Checking...">...</span>';
		},
		// Quietly validates the shown teams on the server (a few at a time, with retries) and fills in the badges
		checkTeamStatuses: function (waited) {
			var self = this;
			if (Dex.prefs('teamautovalidate') === false) return;
			if (!app.socket || app.socket.readyState !== SockJS.OPEN || !app.user || !app.user.get('named')) {
				// The list renders before the connection/login finishes, so keep checking back instead of giving up
				if (!(waited > 60) && !this.statusWaitTimer) {
					this.statusWaitTimer = setTimeout(function () { self.statusWaitTimer = null; self.checkTeamStatuses((waited || 0) + 1); }, 1000);
				}
				return;
			}
			if (!this.statusJobs) {
				this.statusJobs = {};
				this.statusQueue = [];
				this.statusInFlight = 0;
				this.statusNextId = 1;
				app.on('response:vtmstatus', function (data) { self.statusResponse(data); });
			}
			this.$('.team-card-status.pending').each(function () {
				var team = teams[+$(this).closest('.team').data('value')];
				if (!team || isBoxCapacity(team.capacity)) return;
				var key = Storage.getPackedTeam(team) + '|' + self.getTeamValidationFormat(team);
				if (team.statusFailedKey === key && Date.now() - team.statusFailedAt < 60000) return;
				if (team.statusQueuedKey === key) return;
				team.statusQueuedKey = key;
				self.statusQueue.push({ team: team, key: key, tries: 0 });
			});
			this.statusPump();
		},
		statusPump: function () {
			var self = this;
			while (this.statusInFlight < 3 && this.statusQueue.length) {
				var job = this.statusQueue.shift();
				if (teams.indexOf(job.team) < 0) { job.team.statusQueuedKey = null; continue; }
				job.id = String(this.statusNextId++);
				job.tries++;
				this.statusJobs[job.id] = job;
				this.statusInFlight++;
				job.timer = setTimeout(function (j) { return function () { self.statusDone(j, false); }; }(job), 12000);
				var sep = job.key.lastIndexOf('|');
				app.send('/vtmstatus ' + job.id + '|' + job.key.slice(sep + 1) + '|' + job.key.slice(0, sep));
			}
		},
		statusResponse: function (data) {
			var job = data && this.statusJobs && this.statusJobs[data.id];
			if (!job) return;
			this.statusDone(job, true, data.count, data);
		},
		statusDone: function (job, answered, count, data) {
			if (!this.statusJobs[job.id]) return;
			clearTimeout(job.timer);
			delete this.statusJobs[job.id];
			this.statusInFlight--;
			var team = job.team;
			if (answered && count >= 0) {
				team.statusKey = job.key;
				team.statusCount = count;
				team.statusIssues = data.issues || [];
				team.statusFormatName = data.formatName || '';
				team.statusQueuedKey = null;
				var idx = teams.indexOf(team);
				if (idx >= 0) this.$('.team[data-value="' + idx + '"] .team-card-status').replaceWith(this.getTeamStatusHTML(team));
			} else if (answered && count === -1) {
				team.statusQueuedKey = null; // not a format the server knows; leave the badge blank
				var unknownIdx = teams.indexOf(team);
				if (unknownIdx >= 0) this.$('.team[data-value="' + unknownIdx + '"] .team-card-status').replaceWith('<span class="team-card-status"></span>');
			} else if (job.tries < 3) {
				// busy server, dropped request or slow connection: try again shortly
				var self = this;
				setTimeout(function () { self.statusQueue.push(job); self.statusPump(); }, answered ? 4000 : 1000);
			} else {
				team.statusQueuedKey = null;
				team.statusFailedKey = job.key;
				team.statusFailedAt = Date.now();
				var failIdx = teams.indexOf(team);
				if (failIdx >= 0) this.$('.team[data-value="' + failIdx + '"] .team-card-status').replaceWith(this.getTeamStatusHTML(team));
			}
			this.statusPump();
		},
		// Opens the team and runs the validator so the full result shows straight away
		teamStatusClick: function (e) {
			e.preventDefault();
			e.stopPropagation();
			var i = +$(e.currentTarget).closest('.team').data('value');
			if (!teams[i]) return;
			var team = teams[i];
			var cached = team.statusKey === Storage.getPackedTeam(team) + '|' + this.getTeamValidationFormat(team) && team.statusIssues;
			this.edit(i);
			if (cached) {
				// Reuse the result from the quick check instead of validating again
				var name = team.statusFormatName || team.format;
				app.addPopupMessage(team.statusIssues.length ? 'Your team was rejected for the following reasons:\n\n- ' + team.statusIssues.join('\n- ') : 'Your team is valid for ' + name + '.');
			} else if (this.curTeam && this.curSetList && this.curSetList.length) { this.validate(); }
		},
		// Turns the card's name into a field and selects it, without opening the team
		// Up/down arrows: hidden on the first/last shown team (they have nowhere to go), and everywhere while the list is sorted since the sort decides the order then
		updateTeamMoveButtons: function ($pane) {
			if (this.teamSort) {
				$pane.find('button[name=moveTeamUp], button[name=moveTeamDown]').hide();
				return;
			}
			$pane.find('button[name=moveTeamUp]').first().css('visibility', 'hidden');
			$pane.find('button[name=moveTeamDown]').last().css('visibility', 'hidden');
		},
		moveTeamUp: function (i, button) { this.moveTeamBy(+i, -1, button); },
		moveTeamDown: function (i, button) { this.moveTeamBy(+i, 1, button); },
		// Swaps the team with the shown team above/below it, then keeps the moved card under the pointer so the arrow can be clicked again right away
		moveTeamBy: function (i, direction, button) {
			var team = teams[i];
			var $li = $(button).closest('li');
			var $neighbor = (direction < 0 ? $li.prevAll('li') : $li.nextAll('li')).has('.team[data-value]').first();
			var newLoc = parseInt($neighbor.find('.team[data-value]').attr('data-value'), 10);
			if (!team || isNaN(newLoc) || newLoc === i) return;
			var pane = this.$('.teampane')[0];
			var cardTop = $li.find('.team')[0].getBoundingClientRect().top;
			var scrollTop = pane.scrollTop;
			teams.splice(i, 1);
			teams.splice(newLoc, 0, team);
			// Keep every room's selected team pointing at the same team
			this.forEachTeamSelection(function (obj, prop) {
				var cur = obj[prop];
				if (cur === i) { obj[prop] = newLoc; }
				else if (i > cur && newLoc <= cur) { obj[prop]++; }
				else if (i < cur && newLoc >= cur) { obj[prop]--; }
			});
			Storage.saveTeam(team);
			app.user.trigger('saveteams');
			this.exported = false;
			this.updateTeamList();
			var $newCard = this.$('.team[data-value=' + newLoc + ']');
			if ($newCard.length) {
				pane.scrollTop = scrollTop;
				pane.scrollTop += $newCard[0].getBoundingClientRect().top - cardTop;
			}
		},
		teamFolder: function (i, button) { app.addPopup(TeamFolderPopup, { room: this, index: +i, sourceEl: button }); },
		setTeamFolder: function (i, folder) {
			var team = teams[i];
			if (!team) return;
			team.folder = folder;
			Storage.saveTeam(team);
			app.user.trigger('saveteams');
			this.updateFolderList();
			this.updateTeamList();
		},
		renameTeam: function (i, target) {
			var $card = $(target).closest('.team');
			var $input = $('<input type="text" class="textbox team-card-nameedit" maxlength="50" />').val(teams[+i].name).data('index', +i);
			$card.find('.team-card-name').replaceWith($input);
			$card.attr('draggable', 'false');
			$input.focus().select();
		},
		renameTeamKey: function (e) {
			if (e.which === 13) { e.currentTarget.blur(); } 
			else if (e.which === 27) { $(e.currentTarget).data('cancel', true).blur(); }
		},
		renameTeamCommit: function (e) {
			var $input = $(e.currentTarget);
			var team = teams[$input.data('index')];
			var name = $.trim($input.val());
			if (team && name && !$input.data('cancel')) {
				if (name.indexOf('/') >= 0 || name.indexOf('\\') >= 0) { app.addPopupMessage("Names can't contain slashes, since they're used as a folder separator."); }
				if (name.indexOf('|') >= 0) { app.addPopupMessage("Names can't contain the character |, since they're used for storing teams."); }
				if (name.indexOf('[') >= 0 || name.indexOf(']') >= 0) { app.addPopupMessage("Names can't contain the characters [ or ], since they're used for storing team IDs."); }
				name = name.replace(/[\\/|\[\]]/g, '');
				if (name) {
					team.name = name;
					Storage.saveTeams();
					app.user.trigger('saveteams');
				}
			}
			this.updateTeamList();
		},
		openTeamViewOptions: function (value, target) { app.addPopup(TeamViewOptionsPopup, { room: this, sourceEl: target }); },
		teamSortReverseChange: function (e) {
			this.teamSortReverse = $(e.currentTarget).is(':checked');
			this.updateTeamList();
		},
		teamSortChange: function (e) {
			this.teamSort = $(e.currentTarget).val();
			this.updateTeamList();
		},
		updatePersistence: function (state) { if (state) { this.$('.storage-warning').html(''); } },
		background: function () { app.addPopup(CustomBackgroundPopup); },
		selectFolder: function (format) { 
			if (format && format.currentTarget) {
				var e = format;
				format = $(e.currentTarget).data('value');
				e.preventDefault();
				if (format === '+') {
					e.stopImmediatePropagation();
					var self = this;
					app.addPopup(FormatPopup, { format: '', sourceEl: e.currentTarget, selectType: 'teambuilder', onselect: function (newFormat) { self.selectFolder(newFormat); } });
					return;
				}
				if (format === '++') {
					e.stopImmediatePropagation();
					var self = this;
					// app.addPopupPrompt("Folder name:", "Create folder", function (newFormat) {
					// 	self.selectFolder(newFormat + '/'); });
					app.addPopup(PromptPopup, { message: "Folder name:", button: "Create folder", sourceEl: e.currentTarget, callback: function (name) {
						name = $.trim(name);
						if (name.indexOf('/') >= 0 || name.indexOf('\\') >= 0) {
							app.addPopupMessage("Names can't contain slashes, since they're used as a folder separator.");
							name = name.replace(/[\\\/]/g, '');
						}
						if (name.indexOf('|') >= 0) {
							app.addPopupMessage("Names can't contain the character |, since they're used for storing teams.");
							name = name.replace(/\|/g, '');
						}
						if (!name) return;
						self.selectFolder(name + '/');
					} });
					return;
				}
			} 
			else { this.curFolderKeep = format; }
			this.curFolder = (format === 'all' ? '' : format);
			this.updateFolderList();
			this.updateTeamList(true);
		},
		renameFolder: function () {
			if (!this.curFolder) return;
			if (this.curFolder.slice(-1) !== '/') return;
			var oldFolder = this.curFolder.slice(0, -1);
			var self = this;
			app.addPopup(PromptPopup, { message: "Folder name:", button: "Rename folder", value: oldFolder, callback: function (name) {
				name = $.trim(name);
				if (name.indexOf('/') >= 0 || name.indexOf('\\') >= 0) {
					app.addPopupMessage("Names can't contain slashes, since they're used as a folder separator.");
					name = name.replace(/[\\\/]/g, '');
				}
				if (name.indexOf('|') >= 0) {
					app.addPopupMessage("Names can't contain the character |, since they're used for storing teams.");
					name = name.replace(/\|/g, '');
				}
				if (!name) return;
				if (name === oldFolder) return;
				for (var i = 0; i < Storage.teams.length; i++) {
					var team = Storage.teams[i];
					if (team.folder !== oldFolder) continue;
					team.folder = name;
					if (window.nodewebkit) Storage.saveTeam(team);
				}
				if (!window.nodewebkit) Storage.saveTeams();
				self.selectFolder(name + '/');
			} });
		},
		promptDeleteFolder: function () { app.addPopup(DeleteFolderPopup, { folder: this.curFolder, room: this }); },
		deleteFolder: function (format, addName) {
			if (format.slice(-1) !== '/') return;
			var oldFolder = format.slice(0, -1);
			if (this.curFolderKeep === oldFolder) { this.curFolderKeep = ''; }
			for (var i = 0; i < Storage.teams.length; i++) {
				var team = Storage.teams[i];
				if (team.folder !== oldFolder) continue;
				team.folder = '';
				if (addName) team.name = oldFolder + ' ' + team.name;
				if (window.nodewebkit) Storage.saveTeam(team);
			}
			if (!window.nodewebkit) Storage.saveTeams();
			this.selectFolder('/');
		},
		show: function () {
			Room.prototype.show.apply(this, arguments);
			this.updateScale();
		},
		// The team editor is a fixed 870px layout, so shrink it to fit a narrower panel.
		updateScale: function () {
			var $teamwrapper = this.$('.teamwrapper');
			if (!$teamwrapper.length) return;
			var width = this.$el.width();
			if (width && width < this.maxWidth) {
				var scale = width / this.maxWidth;
				$teamwrapper.css({ transform: 'scale(' + scale + ')', width: this.maxWidth + 'px', height: (100 / scale) + '%' });
			} else {
				$teamwrapper.css({ transform: 'none', width: '', height: '' });
			}
		},
		//region Button Actions
		// Calls fn(obj, prop) once per room+side with a real team selected, so team-index shifts stay in sync everywhere (mainmenu/tournament's single curTeamIndex, and test battle's separate p1/p2TeamIndex).
		forEachTeamSelection: function (fn) {
			for (var room in app.rooms) {
				var curRoom = app.rooms[room];
				if (curRoom.type === 'testbattle') {
					var p1Selection = curRoom.$('button.teamselect[data-side=p1]').val();
					var p2Selection = curRoom.$('button.teamselect[data-side=p2]').val();
					if (p1Selection && p1Selection !== 'random') fn(curRoom, 'p1TeamIndex');
					if (p2Selection && p2Selection !== 'random') fn(curRoom, 'p2TeamIndex');
					continue;
				}
				var selection = curRoom.$('button.teamselect').val();
				if (!selection || selection === 'random') continue;
				var obj = curRoom.id === "" ? curRoom : curRoom.tournamentBox;
				if (obj) fn(obj, 'curTeamIndex');
			}
		},
		revealFolder: function () { Storage.revealFolder(); },
		reloadTeamsFolder: function () { Storage.nwLoadTeams(); },
		edit: function (i) {
			this.teamScrollPos = this.$('.teampane').scrollTop();
			if (i && i.currentTarget) { i = $(i.currentTarget).data('value'); }
			i = +i;
			this.curTeam = teams[i];
			this.curTeam.iconCache = '!';
			// Each time one opens: boxes start in grid view, teams in list view
			this.teamViewMode = isBoxCapacity(this.curTeam.capacity) ? 'grid' : 'list';
			this.curTeam.gen = this.getGen(this.curTeam.format);
			this.curTeam.dex = Dex.forGen(this.curTeam.gen);
			if (this.curTeam.format.includes('indigostarstorm') || this.curTeam.format.toLowerCase().includes('isl')) { this.curTeam.dex = Dex.mod('gen9indigostarstorm'); }
			if (!isBoxCapacity(this.curTeam.capacity)) {
				if ((this.curTeam.format.includes('indigostarstorm') || this.curTeam.format.toLowerCase().includes('isl')) && this.curTeam.capacity !== 10) { this.curTeam.capacity = 10; }
				else if (!(this.curTeam.format.includes('indigostarstorm') || this.curTeam.format.toLowerCase().includes('isl')) && this.curTeam.capacity !== 6) { this.curTeam.capacity = 6; }
			} else if (this.curTeam.capacity < 200) {
				// Older boxes (capacity 24 or 50, from before the box limit was raised) get bumped
				// up to the current limit the first time they're opened, instead of staying capped.
				this.curTeam.capacity = 200;
			}
			Storage.activeSetList = this.curSetList = Storage.unpackTeam(this.curTeam.team);
			for (var k = 0; k < this.curSetList.length; k++) {
				var s = this.curSetList[k];
				if (!s || !s.species) continue;
				var dex = this.curTeam.dex || Dex;
				var sp = dex.species.get(s.species);
				var ab = sp.abilities || {};
				var as = (s.abilitySet === 2 ? 2 : 1);
				if (as === 2) {
    				s.ability = ab.H || '';
    				s.ability2 = ab.S || '';
    				if (!s.ability && !s.ability2) { // fallback if set 2 doesn't exist
    					s.abilitySet = 1;
    					s.ability = ab['0'] || '';
    					s.ability2 = ab['1'] || '';
    				}
  				} else {
    				s.abilitySet = 1;
    				s.ability = ab['0'] || '';
    				s.ability2 = ab['1'] || '';
  				}
			}
			this.curTeamIndex = i;
			this.update();
		},
		"delete": function (i) {
			i = +i;
			this.deletedTeamLoc = i;
			this.deletedTeam = teams.splice(i, 1)[0];
			this.forEachTeamSelection(function (obj, prop) {
				if (i < obj[prop]) { obj[prop]--; }
				else if (i === obj[prop]) { obj[prop] = -1; }
			});
			Storage.deleteTeam(this.deletedTeam);
			app.user.trigger('saveteams');
			this.updateTeamList();
		},
		undoDelete: function () { 
			if (this.deletedTeamLoc >= 0) {
				teams.splice(this.deletedTeamLoc, 0, this.deletedTeam);
				var deletedTeamLoc = this.deletedTeamLoc;
				this.forEachTeamSelection(function (obj, prop) {
					if (deletedTeamLoc < obj[prop] + 1) { obj[prop]++; }
					else if (obj[prop] === -1) { obj[prop] = deletedTeamLoc; }
				});
				var undeletedTeam = this.deletedTeam;
				this.deletedTeam = null;
				this.deletedTeamLoc = -1;
				Storage.saveTeam(undeletedTeam);
				app.user.trigger('saveteams');
				this.update();
			}
		},
		saveBackup: function () {
			Storage.deleteAllTeams();
			Storage.importTeam(this.$('.teamedit textarea').val(), true);
			teams = Storage.teams;
			Storage.saveAllTeams();
			this.forEachTeamSelection(function (obj, prop) { obj[prop] = 0; });
			this.back();
		},
		"new": function (type) {
			var newTeam = this.createTeam(null, type === "box");
			teams.push(newTeam);
			this.edit(teams.length - 1);
		},
		newTop: function (type) {
			var newTeam = this.createTeam(null, type === "box");
			teams.unshift(newTeam);
			this.forEachTeamSelection(function (obj, prop) {
				obj[prop]++;
				if (typeof obj.updateTeams === "function") { obj.updateTeams(); }
				else if (typeof obj.update === "function") { obj.update(); }
			});
			this.edit(0);
		},
		duplicate: function (i) {
			var newTeam = this.createTeam(i ? teams[i] : null);
			teams.unshift(newTeam);
			this.forEachTeamSelection(function (obj, prop) { obj[prop]++; });
			this.edit(0);
		},
		createTeam: function (orig, isBox) {
			var newTeam;
			if (orig) { newTeam = {
					name: 'Copy of ' + orig.name,
					format: orig.format,
					team: orig.team,
					capacity: orig.capacity,
					folder: orig.folder,
						trainer: orig.trainer || '',
					iconCache: ''
				};
			} else {
				var format = this.curFolder || 'gen9';
				var folder = '';
				if (format && format.charAt(format.length - 1) === '/') {
					folder = format.slice(0, -1);
					format = 'gen9';
				}
				newTeam = {
					name: (isBox ? 'Box ' : 'Untitled ') + (teams.length + 1),
					format: format,
					team: '',
					capacity: isBox ? 200 : (format && (format.includes('indigostarstorm') || format.includes('isl')) ? 10 : 6),
					folder: folder,
					iconCache: ''
				};
			}
			// work around Opera 42-45 crashing when persist() is called
			if (navigator.storage && navigator.storage.persist && !/ OPR\/4[0-5]/.test(navigator.userAgent)) {
				var self = this;
				navigator.storage.persist().then(function (state) { self.updatePersistence(state); });
			}
			return newTeam;
		},
		"import": function () {
			if (this.exportMode) return this.back();
			this.exportMode = true;
			if (!this.curTeam) { this['new'](); } 
			else { this.update(); }
		},
		backup: function () {
			this.curTeam = null;
			this.curSetList = null;
			this.exportMode = true;
			this.update();
		},
		psExport: function () {
			var cmd = '/teams ';
			cmd += this.curTeam.teamid ? 'update' : 'save';
			// teamName, formatid, rawPrivacy, rawTeam
			var buf = [];
			if (this.curTeam.teamid) buf.push(this.curTeam.teamid);
			buf.push(this.curTeam.name);
			buf.push(this.curTeam.format);
			buf.push(this.$('input[name=teamprivacy]').get(0).checked ? 1 : 0);
			var team = Storage.exportTeam(this.curSetList, this.curTeam.gen, false);
			if (!team) return app.addPopupMessage("Add a Pokémon to your team before uploading it!");
			buf.push(team);
			app.send(cmd + " " + buf.join(', '));
			this.exported = true;
			$('button[name=psExport]').addClass('disabled');
			$('button[name=psExport]')[0].disabled = true;
			$('label[name=editMessage]').hide();
		},
		pokepasteExport: function (type) {
			var team = Storage.exportTeam(this.curSetList, this.curTeam.gen, type === 'openteamsheet');
			if (!team) return app.addPopupMessage("Add a Pokémon to your team before uploading it!");
			document.getElementById("pasteData").value = team;
			document.getElementById("pasteTitle").value = this.curTeam.name;
			if (type === 'openteamsheet') { document.getElementById("pasteTitle").value += " (OTS)"; }
			document.getElementById("pasteAuthor").value = app.user.get('name');
			if (this.curTeam.format !== 'gen9') { document.getElementById("pasteNotes").value = "Format: " + this.curTeam.format; }
			document.getElementById("pokepasteForm").submit();
		},
		// drag and drop
		// because of a bug in Chrome and Webkit:
		//   https://code.google.com/p/chromium/issues/detail?id=410328
		// we can't use CSS :hover
		mouseOverTeam: function (e) { if (!e.currentTarget.className.endsWith('team-hover')) e.currentTarget.className += ' team-hover'; },
		mouseOutTeam: function (e) { if (e.currentTarget.className.endsWith('team-hover')) e.currentTarget.className = e.currentTarget.className.slice(0, -11); },
		// Team reordering is driven by mouse events instead of native HTML5 drag-and-drop: browsers don't send scroll-wheel events during a native drag, so the list couldn't be wheel-scrolled mid-drag.
		teamMouseDown: function (e) {
			if (e.which !== 1 || app.dragging) return;
			if ($(e.target).closest('button, input, a, select, textarea, label, .team-card-status').length) return;
			var teamEl = e.currentTarget;
			if (isNaN(parseInt(teamEl.dataset.value, 10))) return;
			e.preventDefault(); // no text selection while dragging
			var self = this;
			var rect = teamEl.getBoundingClientRect();
			this.teamDrag = { el: teamEl, started: false, startX: e.clientX, startY: e.clientY, startPageX: e.pageX, startPageY: e.pageY, offX: e.clientX - rect.left, offY: e.clientY - rect.top, x: e.clientX, y: e.clientY, hoverEl: null, originalLoc: parseInt(teamEl.dataset.value, 10) };
			$(document).on('mousemove.teamdrag', function (ev) { self.teamDragMove(ev); })
				.on('mouseup.teamdrag', function (ev) { self.teamDragEnd(ev, false); })
				.on('keydown.teamdrag', function (ev) { if (ev.which === 27) self.teamDragEnd(ev, true); });
		},
		teamDragMove: function (ev) {
			var drag = this.teamDrag;
			if (!drag) return;
			drag.x = ev.clientX;
			drag.y = ev.clientY;
			if (!drag.started) {
				if (Math.abs(drag.x - drag.startX) + Math.abs(drag.y - drag.startY) < 6) return;
				this.teamDragStart();
			}
			this.teamDragUpdate();
		},
		teamDragStart: function () {
			var self = this;
			var drag = this.teamDrag;
			var el = drag.el;
			drag.started = true;
			app.dragging = el;
			app.draggingLoc = drag.originalLoc;
			var offset = $(el).offset();
			app.draggingOffsetX = drag.startPageX - offset.left;
			app.draggingOffsetY = drag.startPageY - offset.top;
			this.finalOffset = null;
			// A floating copy of the card follows the pointer; the real one is dimmed in place
			drag.$ghost = $('<li class="team-drag-ghost"></li>').append($(el).clone().removeAttr('data-value').css({ width: $(el).outerWidth() + 'px', margin: 0 }));
			this.$('.teamlist').append(drag.$ghost);
			$(el).parent().addClass('dragging');
			this.$('.teampane').addClass('team-dragging').on('scroll.teamdrag', function () { self.teamDragUpdate(); });
			drag.timer = setInterval(function () { self.teamDragTick(); }, 16);
		},
		teamDragUpdate: function () {
			var drag = this.teamDrag;
			if (!drag || !drag.started) return;
			drag.$ghost.css({ left: (drag.x - drag.offX) + 'px', top: (drag.y - drag.offY) + 'px' });
			var $under = $(document.elementFromPoint(drag.x, drag.y));
			var teamEl = $under.closest('.team')[0];
			var folderEl = teamEl ? null : $under.closest('.folder .selectFolder')[0];
			var target = teamEl || folderEl || null;
			if (target === drag.hoverEl) return;
			drag.hoverEl = target;
			if (teamEl) { this.dragEnterTeam({ currentTarget: teamEl, preventDefault: function () {} }); } 
			else if (folderEl) { this.dragEnterFolder({ currentTarget: folderEl }); } 
			else { this.dragLeaveFolder(); }
		},
		// Auto-scroll while the pointer is near the top or bottom edge of the list (the mouse wheel works too, since this isn't a native drag)
		teamDragTick: function () {
			var drag = this.teamDrag;
			var pane = this.$('.teampane')[0];
			if (!drag || !pane) return;
			var delta = this.teamPaneScrollDelta(pane, drag.x, drag.y);
			if (!delta) return;
			var before = pane.scrollTop;
			pane.scrollTop += delta;
			if (pane.scrollTop !== before) this.teamDragUpdate();
		},
		teamPaneScrollDelta: function (pane, clientX, clientY) {
			var rect = pane.getBoundingClientRect();
			if (clientX < rect.left || clientX > rect.right) return 0;
			var header = pane.querySelector('.teampane-header');
			var top = rect.top + (header ? header.offsetHeight : 0); // the pinned header covers the top of the list
			var zone = 60;
			if (clientY < top + zone) return -Math.ceil(Math.min(1, (top + zone - clientY) / zone) * 24);
			if (clientY > rect.bottom - zone) return Math.ceil(Math.min(1, (clientY - (rect.bottom - zone)) / zone) * 24);
			return 0;
		},
		teamDragEnd: function (ev, cancel) {
			var drag = this.teamDrag;
			this.teamDrag = null;
			$(document).off('.teamdrag');
			if (!drag || !drag.started) return;
			clearInterval(drag.timer);
			this.$('.teampane').off('scroll.teamdrag').removeClass('team-dragging');
			drag.$ghost.remove();
			// The mouseup would otherwise also count as a click on a card and open it
			var swallowClick = function (clickEvent) { clickEvent.stopPropagation(); clickEvent.preventDefault(); };
			document.addEventListener('click', swallowClick, true);
			setTimeout(function () { document.removeEventListener('click', swallowClick, true); }, 30);
			if (cancel) {
				this.dragLeaveFolder();
				app.draggingLoc = drag.originalLoc;
			} else { this.finalOffset = [ev.pageX - app.draggingOffsetX, ev.pageY - app.draggingOffsetY]; }
			this.finishDrop();
		},
		// Native drags (a .txt team file dragged in from outside) still need edge scrolling
		dragScrollTeamPane: function (e) {
			if (!app.dragging || typeof app.dragging === 'string') return; // only while reordering a team
			var pane = this.$('.teampane')[0];
			if (!pane) return;
			pane.scrollTop += this.teamPaneScrollDelta(pane, e.originalEvent.clientX, e.originalEvent.clientY);
		},
		finishDrop: function () {
			var teamEl = app.dragging;
			app.dragging = null;
			var originalLoc = parseInt(teamEl.dataset.value, 10);
			if (isNaN(originalLoc)) { throw new Error("drag failed"); }
			var newLoc = Math.floor(app.draggingLoc);
			if (app.draggingLoc < originalLoc) newLoc += 1;
			var team = Storage.teams[originalLoc];
			var edited = false;
			if (newLoc !== originalLoc) {
				Storage.teams.splice(originalLoc, 1);
				Storage.teams.splice(newLoc, 0, team);
				for (var room in app.rooms) {
					var selection = app.rooms[room].$('button.teamselect').val();
					if (!selection || selection === 'random') continue;
					var obj = app.rooms[room].id === "" ? app.rooms[room] : app.rooms[room].tournamentBox;
					if (originalLoc === obj.curTeamIndex) { obj.curTeamIndex = newLoc; } 
					else if (originalLoc > obj.curTeamIndex && newLoc <= obj.curTeamIndex) { obj.curTeamIndex++; } 
					else if (originalLoc < obj.curTeamIndex && newLoc >= obj.curTeamIndex) { obj.curTeamIndex--; }
				}
				edited = true;
			}
			// possibly half-works-around a hover issue in
			this.$('.teamlist').css('pointer-events', 'none');
			$(teamEl).parent().removeClass('dragging');
			if (app.draggingFolder) {
				var $folder = $(app.draggingFolder);
				app.draggingFolder = null;
				var $plusOneFolder = $folder.find('.plusonefolder');
				$folder.removeClass('active');
				if (!$plusOneFolder.length) { $folder.prepend('<strong style="float:right;margin-right:3px;padding:0 2px;border-radius:3px;background:#CC8500;color:white" class="plusonefolder">+1</strong>'); } 
				else {
					var count = Number($plusOneFolder.text().substr(1)) + 1;
					$plusOneFolder.text('+' + count);
				}
				var format = $folder.data('value');
				if (format.slice(-1) === '/') { team.folder = format.slice(0, -1); } 
				else { team.format = format; }
				edited = true;
			}
			this.updateTeamList();
			if (edited) {
				Storage.saveTeam(team);
				app.user.trigger('saveteams');
				this.exported = false;
				$('button[name=psExport]').removeClass('disabled');
				$('button[name=psExport]')[0].disabled = false;
				$('label[name=editMessage]').show();
			}
			// We're going to try to animate the team settling into its new position
			if (this.finalOffset) {
				// event.pageY and event.pageX are buggy on literally every browser:
				//   in Chrome:
				// event.pageX|pageY is the position of the bottom left corner of the draggable, instead of the mouse position
				//   in Safari:
				// window.innerHeight * 2 - window.outerHeight - event.pageY is the mouse position
				// No, I don't understand what's going on, either, but unsurprisingly this fails utterly
				// if the page is zoomed. in Firefox:
				// event.pageX|pageY are straight-up unsupported
				// if you don't believe me, uncomment and see for yourself:
				// console.log('x,y = ' + [e.originalEvent.x, e.originalEvent.y]);
				// console.log('screenX,screenY = ' + [e.originalEvent.screenX, e.originalEvent.screenY]);
				// console.log('clientX,clientY = ' + [e.originalEvent.clientX, e.originalEvent.clientY]);
				// console.log('pageX,pageY = ' + [e.originalEvent.pageX, e.originalEvent.pageY]);
				// Because of this, we're just going to steal the values from the drop event, where
				// everything is sane.
				var $newTeamEl = this.$('.team[data-value=' + newLoc + ']');
				if (!$newTeamEl.length) return;
				var finalPos = $newTeamEl.offset();
				$newTeamEl.css('transform', 'translate(' + (this.finalOffset[0] - finalPos.left) + 'px, ' + (this.finalOffset[1] - finalPos.top) + 'px)');
				setTimeout(function () {
					$newTeamEl.css('transition', 'transform 0.15s');
					// it's 2015 and Safari doesn't support unprefixed transition!!!
					$newTeamEl.css('-webkit-transition', '-webkit-transform 0.15s');
					$newTeamEl.css('transform', 'translate(0px, 0px)');
				});
			}
		},
		dragEnterTeam: function (e) {
			if (!app.dragging) return;
			var $draggingLi = $(app.dragging).parent();
			this.dragLeaveFolder();
			if (e.currentTarget === app.dragging) { 
				e.preventDefault();
				return;
			}
			var hoverLoc = parseInt(e.currentTarget.dataset.value, 10);
			if (app.draggingLoc > hoverLoc) { // dragging up
				$(e.currentTarget).parent().before($draggingLi);
				app.draggingLoc = parseInt(e.currentTarget.dataset.value, 10) - 0.5;
			} else { // dragging down
				$(e.currentTarget).parent().after($draggingLi);
				app.draggingLoc = parseInt(e.currentTarget.dataset.value, 10) + 0.5;
			}
		},
		dragEnterFolder: function (e) {
			if (!app.dragging) return;
			this.dragLeaveFolder();
			if (e.currentTarget === app.draggingFolder) { return; }
			var format = e.currentTarget.dataset.value;
			if (format === '+' || format === '++' || format === 'all' || format === this.curFolder) { return; }
			if (parseInt(app.dragging.dataset.value, 10) >= Storage.teams.length && format.slice(-1) !== '/') { return; } // dragging a team file, already has a known format
			app.draggingFolder = e.currentTarget;
			$(app.draggingFolder).addClass('active');
			// amusing note: using .detach() instead of .hide() will make `dragend` not fire
			$(app.dragging).parent().hide();
		},
		dragLeaveFolder: function (e) { // sometimes there's a race condition and dragEnter happens before dragLeave
			if (e && e.currentTarget !== app.draggingFolder) return;
			if (!app.dragging || !app.draggingFolder) return;
			$(app.draggingFolder).removeClass('active');
			app.draggingFolder = null;
			$(app.dragging).parent().show();
		},
		defaultDragEnterTeam: function (e) {
			var dataTransfer = e.originalEvent.dataTransfer;
			if (!dataTransfer) return;
			if (dataTransfer.types.indexOf && dataTransfer.types.indexOf('Files') === -1) return;
			if (dataTransfer.types.contains && !dataTransfer.types.contains('Files')) return;
			if (dataTransfer.files[0] && dataTransfer.files[0].name.slice(-4) !== '.txt') return;
			// We're dragging a file! It might be a team!
			if (app.curFolder && app.curFolder.slice(-1) !== '/') { this.selectFolder('all'); }
			this.$('.teamlist').append('<li class="dragging"><div class="team" data-value="' + Storage.teams.length + '"></div></li>');
			app.dragging = this.$('.dragging .team')[0];
			app.draggingRoom = this.id;
			app.draggingLoc = Storage.teams.length;
			app.draggingOffsetX = 180;
			app.draggingOffsetY = 25;
		},
		defaultDropTeam: function (e) {
			if (e.originalEvent.dataTransfer.files && e.originalEvent.dataTransfer.files[0]) {
				var file = e.originalEvent.dataTransfer.files[0];
				var name = file.name;
				if (name.slice(-4) !== '.txt') {
					app.dragging = null;
					this.updateTeamList();
					app.addPopupMessage("Your file is not a valid team. Team files are .txt files.");
					return;
				}
				var reader = new FileReader();
				var self = this;
				reader.onload = function (e) {
					var team, importedSets;
					try { importedSets = Storage.importTeam(e.target.result); team = Storage.packTeam(importedSets); }
					catch (err) {
						app.addPopupMessage("Your file is not a valid team.");
						self.updateTeamList();
						return;
					}
					var name = file.name;
					if (name.slice(name.length - 4).toLowerCase() === '.txt') { name = name.substr(0, name.length - 4); }
					var format = '';
					var bracketIndex = name.indexOf(']');
					var capacity = 6;
					if (bracketIndex >= 0) {
						format = name.substr(1, bracketIndex - 1);
						if (format && format.slice(0, 3) !== 'gen') format = 'gen9' + format;
						if (format && format.endsWith('-box')) {
							format = format.slice(0, -4);
							capacity = 200;
						} else if (format && (format.includes('indigostarstorm') || format.includes('isl'))) { capacity = 10; }
						name = $.trim(name.substr(bracketIndex + 1));
					}
					Storage.teams.push({
						name: name,
						format: format,
						team: team,
						trainer: importedSets.trainer || '',
						capacity: capacity,
						folder: '',
						iconCache: ''
					});
					self.finishDrop();
				};
				reader.readAsText(file);
			}
			this.finalOffset = [e.originalEvent.pageX - app.draggingOffsetX, e.originalEvent.pageY - app.draggingOffsetY];
		},
		//region Team View
		updateTeamView: function () {
			this.curChartName = '';
			this.curChartType = '';
			var buf = '';
			if (this.exportMode) {
				buf = '<div class="pad"><button name="back" class="button"><i class="fa fa-chevron-left"></i> List</button> <input class="textbox teamnameedit" type="text" class="teamnameedit" size="30" value="' + BattleLog.escapeHTML(this.curTeam.name) + '" /> <button name="saveImport" class="button"><i class="fa fa-upload"></i> Import/Export</button> <button name="saveImport" class="savebutton button"><i class="fa fa-floppy-o"></i> Save</button></div>';
				buf += '<div class="teamedit"><textarea class="textbox" rows="17">' + BattleLog.escapeHTML(Storage.exportTrainerLine(this.curTeam) ? Storage.exportTrainerLine(this.curTeam) + '\n' + Storage.exportTeam(this.curSetList, this.curTeam.gen) : Storage.exportTeam(this.curSetList, this.curTeam.gen)) + '</textarea></div>';
			} else {
				buf = '<div class="pad"><button name="back" class="button"><i class="fa fa-chevron-left"></i> List</button> ';
				buf += '<input class="textbox teamnameedit" type="text" class="teamnameedit" size="30" value="' + BattleLog.escapeHTML(this.curTeam.name) + '" /> ';
				buf += '<button name="import" class="button"><i class="fa fa-upload"></i> Import/Export</button> ';
				buf += '<div class="teamchartbox">';
				if (!isBoxCapacity(this.curTeam.capacity)) buf += this.renderTrainerControl(); // absolutely placed, so nothing else moves
				buf += '<ol class="teamchart">';
				buf += '<li>' + this.clipboardHTML() + '</li>';
				var i = 0;
				if (this.curSetList.length && !this.curSetList[this.curSetList.length - 1].species) { this.curSetList.splice(this.curSetList.length - 1, 1); }
				var isGenericFormat = function (formatName) {
					if (!formatName) return true;
					if (/^gen\d+$/.test(formatName)) return true;
					return false;
				};
				if (this.loadingTeam) buf += '<div style="message-error">Downloading team from server...</strong><br />';
				buf += '<label name="editMessage" style="display: none">';
				buf += 'Remember to click the upload button below to sync your changes to the server!</label><br />';
				if (exports.BattleFormats) {
					buf += '<li class="format-select">';
					buf += '<label class="label">Format:</label><button class="select formatselect teambuilderformatselect" name="format" value="' + this.curTeam.format + '">' + (isGenericFormat(this.curTeam.format) ? '<em>Select a format</em>' : BattleLog.escapeFormat(this.curTeam.format)) + '</button>';
					var btnClass = 'button' + (!this.curSetList.length || app.isDisconnected ? ' disabled' : '');
					buf += ' <button name="validate" class="' + btnClass + '"><i class="fa fa-check"></i> Validate</button>';					var viewMode = this.teamViewMode || 'list';
					buf += ' <span class="viewmodetoggle" style="float:right; display:inline-flex; align-items:center; border:1px solid #888; border-radius:4px; overflow:hidden; vertical-align:middle;">';
					buf += '<button type="button" name="viewModeToggle" data-value="list" style="padding:3px 10px; font-size:11px; font-weight:bold; border:none; cursor:pointer; ' + (viewMode === 'list' ? 'background:rgba(0,150,255,0.4);' : 'background:rgba(128,128,128,0.15);') + '"><i class="fa fa-list"></i> List</button>';
					buf += '<button type="button" name="viewModeToggle" data-value="grid" style="padding:3px 10px; font-size:11px; font-weight:bold; border:none; cursor:pointer; ' + (viewMode === 'grid' ? 'background:rgba(0,150,255,0.4);' : 'background:rgba(128,128,128,0.15);') + '"><i class="fa fa-th"></i> Grid</button>';
					buf += '</span></li>';
				}
				if (!this.curSetList.length) { buf += '<li><em>you have no pokemon lol</em></li>'; }
				if ((this.teamViewMode || 'list') === 'grid') {
					// Each card is a real <li value="i"> (nested ol inside one wrapper li) so all the
					// existing closest('li').attr('value')-based handlers (guard action, chart inputs,
					// ability set, etc.) work unmodified, same as List view.
					buf += '<li class="teamgrid-wrapper"><ol class="teamgrid" style="display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:4px; list-style:none; margin:0; padding:0;">';
					for (i = 0; i < this.curSetList.length; i++) { buf += this.renderSetGrid(this.curSetList[i], i); }
					buf += '</ol></li>';
				} else {
					for (i = 0; i < this.curSetList.length; i++) {
						if (this.curSetList.length < this.curTeam.capacity && this.deletedSet && i === this.deletedSetLoc) { buf += '<li><button name="undeleteSet" class="button"><i class="fa fa-undo"></i> Undo Delete</button></li>'; }
						buf += this.renderSet(this.curSetList[i], i);
					}
				}
				if (this.deletedSet && i === this.deletedSetLoc) { buf += '<li><button name="undeleteSet" class="button"><i class="fa fa-undo"></i> Undo Delete</button></li>'; }
				if (i === 0) { buf += '<li><button name="import" class="button big"><i class="fa fa-upload"></i> Import from text or URL</button></li>'; }
				if (i < this.curTeam.capacity) { buf += '<li><button name="addPokemon" class="button big"><i class="fa fa-plus"></i> Add Pok&eacute;mon</button></li>'; }
				buf += '</ol>';
				var formatInfo = this.formatResources[this.curTeam.format];
				// data's there and loaded
				if (formatInfo && formatInfo !== true) {
					if (formatInfo.resources.length || formatInfo.url) {
						buf += '<div style="padding-left: 5px"><h3 style="font-size: 12px">Teambuilding resources for this tier:</h3></div><ul>';
						for (var i = 0; i < formatInfo.resources.length; i++) {
							var resource = formatInfo.resources[i];
							buf += '<li><p><a href="' + resource.url + '" target="_blank">' + resource.resource_name + '</a></p></li>';
						}
					}
					buf += '</ul>';
					var desc = formatInfo.resources.length ? 'more ' : '';
					buf += '<div style="padding-left: 5px">Find ' + desc + 'helpful resources for this tier on <a href="' + formatInfo.url + '" target="_blank">the Smogon Dex</a>.</div>';
				}
				buf += '<form id="pokepasteForm" style="display:inline" method="post" action="https://pokepast.es/create" target="_blank">';
				buf += '<input type="hidden" name="title" id="pasteTitle">';
				buf += '<input type="hidden" name="paste" id="pasteData">';
				buf += '<input type="hidden" name="author" id="pasteAuthor">';
				buf += '<input type="hidden" name="notes" id="pasteNotes">';
				buf += '<p><button name="psExport" type="submit" class="button exportbutton"> <i class="fa fa-upload"></i> Upload to Showdown database (saves across devices)</button>';
				var privacy = (Storage.prefs('uploadprivacy') || typeof Storage.prefs('uploadprivacy') !== 'boolean') ? 'checked' : '';
				buf += ' <label><small>(Private:</small> <input type="checkbox" name="teamprivacy" ' + privacy + ' /><small>)</small></label>';
				buf += '</p>';
				buf += '<p><button name="pokepasteExport" type="submit" class="button exportbutton"><i class="fa fa-upload"></i> Upload to PokePaste</button></p>';
				if (this.curTeam.format.includes('vgc')) { buf += '<p><button name="pokepasteExport" value="openteamsheet" type="submit" class="button exportbutton"><i class="fa fa-upload"></i> Upload to PokePaste (Open Team Sheet)</button></p>'; }
				buf += '</form></div>';
			}
			this.$el.html('<div class="teamwrapper">' + buf + '</div>');
			this.$(".teamedit textarea").focus().select();
			this.updateScale();
		},
		//region Teambuilder Main Panel
		getAffinityAversionFlags: function (types) {
			var flagCounts = {};
			for (var i = 0; i < types.length; i++) {
				var typeID = types[i].toLowerCase();
				var typeData = TypeAffinityAversion[typeID];
				if (!typeData) continue;
				if (typeData.affinity) { for (var flag in typeData.affinity) { flagCounts[flag] = (flagCounts[flag] || 0) + 1; } }
				if (typeData.aversion) { for (var flag in typeData.aversion) { flagCounts[flag] = (flagCounts[flag] || 0) - 1; } }
			}
			// Separate into affinity (positive) and aversion (negative) arrays with their counts
			var affinityFlags = [];
			var aversionFlags = [];
			for (var flag in flagCounts) {
				if (flagCounts[flag] > 0) { affinityFlags.push({flag: flag, count: flagCounts[flag]}); } 
				else if (flagCounts[flag] < 0) { aversionFlags.push({flag: flag, count: Math.abs(flagCounts[flag])}); }
			}
			// Sort alphabetically for consistent display
			affinityFlags.sort(function(a, b) { return a.flag.localeCompare(b.flag); });
			aversionFlags.sort(function(a, b) { return a.flag.localeCompare(b.flag); });
			return { affinity: affinityFlags, aversion: aversionFlags };
		},
		renderSet: function (set, i) {
			var species = this.curTeam.dex.species.get(set.species);
			var isLetsGo = this.curTeam.format.includes('letsgo');
			var isBDSP = this.curTeam.format.includes('bdsp');
			var isNatDex = this.curTeam.format.includes('nationaldex') || this.curTeam.format.includes('natdex');
			var buf = '<li value="' + i + '">';
			if (!set.species) {
				if (this.deletedSet) { buf += '<div class="setmenu setmenu-left"><button name="undeleteSet" class="button"><i class="fa fa-undo"></i> Undo Delete</button></div>'; }
				buf += '<div class="setmenu"><button name="importSet"><i class="fa fa-upload"></i>Import</button></div>';
				buf += '<div class="setchart" style="background-image:url(' + Dex.resourcePrefix + 'sprites/gen5/0.png);"><div class="setcol setcol-icon"><div class="setcell-sprite"></div><div class="setcell setcell-pokemon"><label>Pok&eacute;mon</label><input type="text" name="pokemon" class="textbox chartinput" value="" autocomplete="off" /></div></div></div>';
				buf += '</li>';
				return buf;
			}
			buf += '<div style="clear: both"></div>';
			buf += '<div class="setchart-nickname" style="position: relative; padding-right: 330px;">';
			buf += '<label>Nickname</label><input type="text" name="nickname" class="textbox" value="' + BattleLog.escapeHTML(set.name || '') + '" placeholder="' + BattleLog.escapeHTML(species.baseSpecies) + '" />';
			// Copy/Import/Move/Delete row
			buf += '<div class="setmenu" style="position:absolute; left: 115px; top: -1px; white-space:nowrap; width:auto;">' +	
			'<button name="copySet" style="padding: 1px 4px; font-size: 11px;"><i class="fa fa-files-o"></i>Copy</button> ' +
			'<button name="importSet" style="padding: 1px 4px; font-size: 11px;"><i class="fa fa-upload"></i>Import/Export</button> ' +
			'<button name="moveSet" style="padding: 1px 4px; font-size: 11px;"><i class="fa fa-arrows"></i>Move</button> ' +
			'<button name="deleteSet" style="padding: 1px 4px; font-size: 11px;"><i class="fa fa-trash"></i>Delete</button>' +
			'</div>';
			var dex = this.curTeam.dex;
			var baseSpecies = dex.species.get(species.baseSpecies);
			var hasRealFormes = false;
			var eligibleAltCount = 0;
			// Forme/Form picker
			var cosmeticLookup = Object.create(null);
			if (baseSpecies.cosmeticFormes && baseSpecies.cosmeticFormes.length) { for (var c = 0; c < baseSpecies.cosmeticFormes.length; c++) { cosmeticLookup[toID(baseSpecies.cosmeticFormes[c])] = true; } }
			if (baseSpecies.otherFormes && baseSpecies.otherFormes.length) {
				for (var f = 0; f < baseSpecies.otherFormes.length; f++) {
					var formeName = baseSpecies.otherFormes[f];
					var formeId = toID(formeName);
					var sp = dex.species.get(formeName);
					if (!sp) continue;
					// EXCLUDE Mega ONLY for this forme UI
					if (sp.isMega || (sp.forme && sp.forme.indexOf('Mega') === 0)) { continue; }
					eligibleAltCount++;
					var isCosmetic = !!cosmeticLookup[formeId] || !!(sp && (sp.isCosmeticForme || sp.isCosmetic));
					if (!isCosmetic) { hasRealFormes = true; }
				}
			}
			var hasCosmeticForms = false;
			if (baseSpecies.cosmeticFormes && baseSpecies.cosmeticFormes.length) {
				for (var c2 = 0; c2 < baseSpecies.cosmeticFormes.length; c2++) {
					var cfName = baseSpecies.cosmeticFormes[c2];
					var cfSp = dex.species.get(cfName);
					if (!cfSp) continue;
					if (cfSp.isMega || (cfSp.forme && cfSp.forme.indexOf('Mega') === 0)) { continue; }
					hasCosmeticForms = true;
					eligibleAltCount++;
					break;
				}
			}
			var hasAlt = eligibleAltCount > 0; // Only show the button if there is at least one eligible (non-mega) alt
			buf += '<div style="position:absolute; left:115px; top:18px; z-index:10; display:flex; align-items:flex-end;">';
			buf += '<div style="display:flex; align-items:flex-end; gap:1px; transform:translateY(1px);">';
			buf += '<label style="font-size:10px; margin:0; height:18px; line-height:18px;">Level</label>';
			buf += '<input type="number" name="level" class="textbox" value="' + (set.level || 100) + '" min="1" max="100" ' + 'style="width:42px; height:18px; box-sizing:border-box; font-size:10px; padding:1px 4px;" />';
			buf += '</div>';
			var appearance = set.appearance || (set.shiny ? 'shiny' : 'regular');
			buf += '<div style="display:flex; align-items:flex-end; gap:1px;">';
			buf += '<label style="font-size:10px; margin:0; height:18px; line-height:18px;">Colors</label>';
			buf += '<button type="button" name="appearance" class="textbox" style="height:18px; min-width:54px; font-size:10px; padding:1px 5px; cursor:pointer;">' +
				(appearance === 'dull' ? 'Dull' : appearance === 'shiny' ? 'Shiny' : 'Regular') + '</button>';
			buf += '</div>';
			if (hasAlt) {
				// Label: Forme (real formes exist) vs Form (cosmetic-only)
				var ffLabel = hasRealFormes ? 'Forme' : 'Form';
				// Button text: everything after the first hyphen in set.species (e.g. "Poltchageist-Artisan" -> "Artisan")
				var dash = set.species.indexOf('-');
				var ffText = (dash >= 0 ? set.species.slice(dash + 1) : 'Base');
				buf += '<div style="display:flex; align-items:flex-end; gap:1px;">';
				buf += '<label style="font-size:10px; margin:0; height:18px; line-height:18px;">' + ffLabel + '</label>';
				buf += '<button type="button" class="textbox altform" name="altform" style="width:80px; height:18px; box-sizing:border-box; font-size:10px; padding:1px 4px; cursor:pointer; text-align:left;">' +
				BattleLog.escapeHTML(ffText) + '</button>';
				buf += '</div>';
			}
			buf += '</div>';
			buf += '<div class="setchart" style="' + this.getScaledTeambuilderSpriteStyle(set) + '">';
			// icon
			buf += '<div class="setcol setcol-icon" style="position: relative;">';
			// Size 
			buf += '<div class="size-in-sprite" style="position:absolute; bottom:32px; right: 0px; z-index:20; align-items:flex-end; gap:6px;">' +
				'<label style="font-size:10px; margin:0; position:relative; top:-1px;">Size</label>' +
				'<select name="size" class="textbox" style="width:24px; height:15px; padding-left:2px; font-size:9px; appearance:none; -webkit-appearance:none; -moz-appearance:none; padding-right:2px; text-align:center;">' +
				'<option value="XS"' + (set.size === 'XS' ? ' selected' : '') + '>XS</option>' +
				'<option value="S"' + (set.size === 'S' ? ' selected' : '') + '>S</option>' +
				'<option value="M"' + (!set.size || set.size === 'M' ? ' selected' : '') + '>M</option>' +
				'<option value="L"' + (set.size === 'L' ? ' selected' : '') + '>L</option>' +
				'<option value="XL"' + (set.size === 'XL' ? ' selected' : '') + '>XL</option>' +
				'</select></div>';
			buf += '<div class="setcell-sprite" style="margin-left: 10px;"></div>';	
			buf += '<div class="setcell setcell-pokemon"><label>Pok&eacute;mon</label><input type="text" name="pokemon" class="textbox chartinput" value="' + BattleLog.escapeHTML(set.species) + '" autocomplete="off" /></div></div>';
			// Height/Weight
			var baseWeight = species.weightkg || 0;
			var baseHeight = species.heightm || 0;
			var scaleFactor = species.scaleFactor !== undefined ? species.scaleFactor : 0.1;
			var sizeTiers = 0;
			var size = set.size || 'M';
			if (size === 'XS') sizeTiers = -2;
			else if (size === 'S') sizeTiers = -1;
			else if (size === 'L') sizeTiers = 1;
			else if (size === 'XL') sizeTiers = 2;
			var modifiedWeight = baseWeight * (1 + (sizeTiers * scaleFactor));
			var modifiedHeight = baseHeight * (1 + (sizeTiers * scaleFactor));
			//region Type, Item, Details
			buf += '<div class="setcol setcol-details"><div class="setrow">';
			buf += '<div class="setcell setcell-details"><label style="position: relative; top: 6px;">Type';
			// Type icons 
			var types = species.types;
			if (types) {
				buf += '<button type="button" class="typechart" name="typeChart" style="background: none; border: none; padding: 0; cursor: pointer; margin-left: 8px; vertical-align: middle; position: relative;" title="View type chart"><span>';
				for (var ti = 0; ti < types.length; ti++) buf += Dex.getTypeIcon(types[ti]);
				buf += '</span></button>';
				// Tera Type icon
				var teraType = this.getEffectiveTeraType(set, species);
				buf += '<br><button type="button" class="teratype" name="teraType" value="' + BattleLog.escapeHTML(teraType) + '" style="background: none; border: none; padding: 0; cursor: pointer; width: 20px; height: 20px; margin-left: 4px; position: relative; top: 4px;">';
				buf += '<img src="' + Dex.resourcePrefix + 'sprites/types/Tera' + teraType + '.png" alt="' + teraType + '" style="width: 20px; height: 20px; object-fit: contain; display: block; filter: drop-shadow(2px 2px 2px rgba(0,0,0,0.5));" />';
				buf += '</button>';
			}
			// Mega icons 
			buf += this.getMegaIconsHTML(set, species);
			// Ultra Burst
			buf += this.getUltraBurstIconHTML(set, species);
			// Tera Forme (Terapagos, Ogerpon)
			buf += this.getTeraFormeIconHTML(set, species);
			// Infusion
			var infusibleSlots = species.infusibleSlots || 0;
			var infusedMovesInit = [];
			for (var im = 0; im < 4 && infusedMovesInit.length < infusibleSlots; im++) {
				var candidateMoveName = set.moves && set.moves[im];
				if (!candidateMoveName) continue;
				var candidateMove = this.curTeam.dex.moves.get(candidateMoveName);
				if (candidateMove && candidateMove.exists && candidateMove.flags && candidateMove.flags.infusible && !this.speciesLearnsMoveNaturally(species, candidateMove.id)) infusedMovesInit.push(candidateMove);
			}
			for (var slot = 0; slot < infusibleSlots; slot++) {
				var move = infusedMovesInit[slot] || null;
				var infusionType = move ? move.type : '';
				buf += '<button type="button" class="infusion" data-slot="' + slot + '" name="infusion" value="' + BattleLog.escapeHTML(move ? move.name : '') + '" style="background: none; border: none; padding: 0; cursor: pointer; width: 22px; height: 22px; margin-left: 8px; position: relative; top: 4px;">'
				if (infusionType) {
					buf += '<span style="position:relative; display:block; width:22px; height:22px;">';
					buf += '<span style="position:absolute; left:1px; top:1px; width:20px; height:20px; border-radius:50%; background:#fff; z-index:1; pointer-events:none; box-shadow:0 1px 3px rgba(0,0,0,0.35);"></span>';
					buf += '<img src="' + Dex.resourcePrefix + 'sprites/misc/uno.png" alt="" style="position:absolute; left:10px; top:-2px; width:22px; height:20px; z-index:20; pointer-events:none;" />';
					buf += '<img src="' + Dex.resourcePrefix + 'sprites/misc/infusebw.png" alt="Infusion" style="position:absolute; left:1px; top:1px; z-index:3; width:20px; height:20px; object-fit:contain; display:block; pointer-events:none; filter:' + this.getInfusionFilter(infusionType) + ';" />';
					buf += '</span>';
				} else {
					buf += '<span style="position:relative; display:block; width:22px; height:22px;">';
					buf += '<span style="position:absolute; left:1px; top:1px; width:20px; height:20px; border-radius:50%; background:#fff; z-index:1; pointer-events:none; box-shadow:0 1px 3px rgba(0,0,0,0.35);"></span>';
					buf += '<img src="' + Dex.resourcePrefix + 'sprites/misc/infuse.png" alt="Infusion" style="position:absolute; left:1px; top:1px; z-index:2; width:20px; height:20px; object-fit:contain; display:block; pointer-events:none;" />';
					buf += '</span>';
				}
				buf += '</button>';
			}
			// Height/Weight
			buf += '<div style="margin-top: 11px; margin-left: 2px; font-size: 9px; line-height: 1.1; text-align: left;">' +
			'<span class="height-display" style="display:block;">' + modifiedHeight.toFixed(1) + ' m</span>' +
			'<span class="weight-display" style="display:block;">' + modifiedWeight.toFixed(1) + ' kg</span>' +
			'</div>';
			buf += '</label>';
			buf += '<div style="display: flex; gap: 8px; align-items: flex-start; flex-wrap: wrap;">';
			buf += '<div style="display: flex; flex-direction: column;">';
			buf += '</div></div></div></div>';
			// item icon
			buf += '<div class="setrow setrow-icons">';
			buf += '<div class="setcell" style="position: relative; left: 82px; top: 16px;">';
			var itemicon = '<span class="itemicon"></span>';
			var itemName = '';
			if (set.item) {
				var itemId = toID(set.item);
				if (itemId in BattleItems) {
					var item = BattleItems[itemId];
					itemicon = '<span class="itemicon" style="' + Dex.getItemIcon(item, 3 / 8) + '"></span>';
					itemName = item.name;
				} else { itemName = set.item; }
			}
			buf += itemicon;
			buf += '</div></div>';
			buf += '<div class="setrow">';
			if (this.curTeam.gen > 1 && !isLetsGo) buf += '<div class="setcell setcell-item"><label>Item</label><input type="text" name="item" class="textbox chartinput" value="' + BattleLog.escapeHTML(itemName) + '" autocomplete="off" /></div>';
			buf += '</div>';
			buf += '</div>';
			//region Ability, Gender, Guard
			buf += '<div class="setcol setcol-ability" style="align-content: end; position: relative; top: -5px;">'; ;
			// Gender 
			var speciesGender = species.gender; 
			var currentGender = set.gender || '';
			var genderButton = '';
			if (speciesGender === 'N') { genderButton = '<button type="button" class="textbox genderToggle" name="genderToggle" data-value="" style="width: 36px; font-weight: bold; font-size: 12px; pointer-events: none; padding: 1.5px 0; height: 18px; background: var(--ts-gender-n); text-align: center;"><span style="position: relative; top: -2px;">—</span></button>'; }
			else if (speciesGender === 'M') { genderButton = '<button type="button" class="textbox genderToggle" name="genderToggle" data-value="M" style="width: 36px; font-weight: bold; font-size: 12px; pointer-events: none; padding: 1.5px 0; height: 18px; background: var(--ts-gender-m); text-align: center;"><span style="position: relative; top: -0.75px; left: -1px; color: #0004ffff;">♂</span></button>'; }
			else if (speciesGender === 'F') { genderButton = '<button type="button" class="textbox genderToggle" name="genderToggle" data-value="F" style="width: 36px; font-weight: bold; font-size: 12px; pointer-events: none; padding: 1.5px 0; height: 18px; background: var(--ts-gender-f); text-align: center;"><span style="position: relative; top: -2px; left: -1px; color: #ff0055ff;">♀</span></button>'; }
			// Male or Female - toggleable
			else {
				var isMale = currentGender === 'M' || !currentGender;
				if (isMale) { genderButton = '<button type="button" class="textbox genderToggle" name="genderToggle" data-value="M" style="width: 36px; font-weight: bold; font-size: 12px; cursor: pointer; padding: 1.5px 0; height: 18px; background: linear-gradient(to right, var(--ts-gender-m) 50%, transparent 50%); text-align: left; padding-left: 6px;"><span style="position: relative; top: -0.75px; right: 2px; color: #0004ffff;">♂</span></button>'; }
				else { genderButton = '<button type="button" class="textbox genderToggle" name="genderToggle" data-value="F" style="width: 36px; font-weight: bold; font-size: 12px; cursor: pointer; padding: 1.5px 0; height: 18px; background: linear-gradient(to left, var(--ts-gender-f) 50%, transparent 50%); text-align: right; padding-right: 6px;"><span style="position: relative; top: -1.5px; left: 1px; color: #ff0055ff;">♀</span></button>'; }
			}
			buf += '<div style="display:flex; flex-direction:column; gap:3px; position:relative; margin-bottom: 4px; left: 16px;">';
			buf += '<div style="display: flex; align-items: center; gap: 7px; margin-bottom: 4px;"><label style="font-size: 10.5px;">Gender</label>' + genderButton + '</div>';
			buf += '</div>';
			// Guard Action 
			buf += '<div class="setcell" style="margin-bottom:8px; position: relative; display:flex; align-items:center;">';
			buf += '<label style="height:22px; width:36px; font-size:10px; line-height:11px; text-align:right; margin-right:5px;">Guard<br>Action</label>';
			buf += this.getGuardActionButtonHTML(set, species);
			buf += '</div>';
			// Ability Set 
			var abilitySet = set.abilitySet || 1;
			var hasabilityset2 = !!(species.abilities['H'] || species.abilities['S']);
			var buttonStyle, buttonClass, buttonName, buttonText;
			if (!hasabilityset2) { // 1 Ability Set - show centered gold button, not toggleable
				buttonStyle = 'width: 36px; font-weight: bold; font-size: 10.5px; padding: 1.5px 0; height: 18px; background: var(--ts-ability-gold); text-align: center; pointer-events: none; text-indent: -1px;';
				buttonClass = '';
				buttonName = '';
				buttonText = '1';
			} else { // 2 Sets - show toggleable button
				buttonStyle = abilitySet === 1
					? 'width: 36px; font-weight: bold; font-size: 10.5px; cursor: pointer; padding: 1.5px 0; height: 18px; background: linear-gradient(to right, var(--ts-ability-set1) 50%, transparent 50%); text-align: left; padding-left: 5.4px;'
					: 'width: 36px; font-weight: bold; font-size: 10.5px; cursor: pointer; padding: 1.5px 0; height: 18px; background: linear-gradient(to left, var(--ts-ability-set2) 50%, transparent 50%); text-align: right; padding-right: 5.4px;';
				buttonClass = ' abilitySetToggle';
				buttonName = ' name="abilitySetToggle" data-setindex="' + i + '"';
				buttonText = abilitySet;
			}
			buf += '<div class="setcell">';
			buf += '<div style="display: flex; align-items: end; gap: 4px;"><label style="margin: 0;">Ability Set</label><button type="button" class="textbox' + buttonClass + '"' + buttonName + ' data-value="' + abilitySet + '" style="' + buttonStyle + '">' + buttonText + '</button></div>';
			buf += '</div>';
			buf += '<div class="setcell">';
			buf += '<input type="text" name="ability" class="textbox chartinput" value="' + BattleLog.escapeHTML(set.ability) + '" autocomplete="off" style="margin: 0; height: 16px;" />';
			buf += '</div>';
			buf += '<div class="setcell">';
			buf += '<input type="text" name="ability2" class="textbox chartinput" value="' + BattleLog.escapeHTML(set.ability2 || '') + '" autocomplete="off" style="margin: 0; height: 16px;" />';
			buf += '</div>';
			buf += '</div>';
			// moves
			if (!set.moves) set.moves = [];
			buf += '<div class="setcol setcol-moves"><div class="setcell"><label>Moves</label>';
			buf += '<input type="text" name="move1" class="textbox chartinput" value="' + BattleLog.escapeHTML(set.moves[0]) + '" autocomplete="off" /></div>';
			buf += '<div class="setcell"><input type="text" name="move2" class="textbox chartinput" value="' + BattleLog.escapeHTML(set.moves[1]) + '" autocomplete="off" /></div>';
			buf += '<div class="setcell"><input type="text" name="move3" class="textbox chartinput" value="' + BattleLog.escapeHTML(set.moves[2]) + '" autocomplete="off" /></div>';
			buf += '<div class="setcell"><input type="text" name="move4" class="textbox chartinput" value="' + BattleLog.escapeHTML(set.moves[3]) + '" autocomplete="off" /></div>';
			buf += '</div>';
			// Affinity/Aversion column
			var affinityAversion = this.getAffinityAversionFlags(types);
			if (affinityAversion.affinity.length > 0 || affinityAversion.aversion.length > 0) {
				buf += '<div class="setcol setcol-affinity">';
				if (affinityAversion.affinity.length > 0) {
					var affinityHeight = 16;
					if (affinityAversion.affinity.length >= 16) affinityHeight = 66;
					else if (affinityAversion.affinity.length >= 13) affinityHeight = 56;
					else if (affinityAversion.affinity.length >= 10) affinityHeight = 46;
					else if (affinityAversion.affinity.length >= 7) affinityHeight = 36;
					else if (affinityAversion.affinity.length >= 4) affinityHeight = 26;
					buf += '<div class="setcell"><label style="font-size: 8px;">Affinity - <span style="background: rgba(0,0,0,0.8); padding: 1px 3px; border-radius: 2px;"><span style="color: #5BA3FF; font-weight: bold;">1.1x</span> - <span style="color: #00CED1; font-weight: bold;">1.2x</span></span></label>';
					buf += '<div style="display: inline-block; background: rgba(94, 161, 114, 0.4); padding: 3px 6px 3px 0px; border-radius: 3px; vertical-align: top; height: ' + affinityHeight + 'px; width: 164px;">';
					buf += '<div style="display: flex; flex-direction: row; flex-wrap: wrap; align-content: flex-start; gap: 10.5px; width: 417px; height: 128px; transform: scale(0.38); transform-origin: left top; line-height: 0;">';
					for (var af = 0; af < affinityAversion.affinity.length; af++) {
						var flagData = affinityAversion.affinity[af];
						var filter = '';
						// 2x affinity: cyan, 1x affinity: blue
						if (flagData.count >= 2) { filter = 'filter: sepia(100%) saturate(300%) hue-rotate(140deg) brightness(1.1);'; } 
						else { filter = 'filter: sepia(100%) saturate(400%) hue-rotate(180deg) brightness(0.9);'; }
						var style = 'position: relative;';
						if (af >= 15) style += ' top: -52px; left: 26px;';
						else if (af >= 12) style += ' top: -42px;';
						else if (af >= 9) style += ' top: -31px; left: 26px;';
						else if (af >= 6) style += ' top: -21px;';
						else if (af >= 3) style += ' top: -10px; left: 26px;';
						style += ' ' + filter + ' cursor: pointer;';
						buf += Dex.getFlagIcon(flagData.flag).replace('<img', '<img class="affinity-flag-icon" data-flag="' + BattleLog.escapeHTML(flagData.flag) + '" style="' + style + '"');
					}
					buf += '</div></div>';
					buf += '</div>';
				}
				if (affinityAversion.aversion.length > 0) {
					var aversionHeight = 16;
					if (affinityAversion.aversion.length >= 16) aversionHeight = 66;
					else if (affinityAversion.aversion.length >= 13) aversionHeight = 56;
					else if (affinityAversion.aversion.length >= 10) aversionHeight = 46;
					else if (affinityAversion.aversion.length >= 7) aversionHeight = 36;
					else if (affinityAversion.aversion.length >= 4) aversionHeight = 26;
					buf += '<div class="setcell" style="margin-top: 3px;"><label style="font-size: 8px;">Aversion - <span style="background: rgba(0,0,0,0.8); padding: 1px 3px; border-radius: 2px;"><span style="color: #FFD700; font-weight: bold;">0.9x</span> - <span style="color: #FF6B6B; font-weight: bold;">0.8x</span></span></label>';
					buf += '<div style="display: inline-block; background: rgba(161, 94, 94, 0.4); padding: 3px 6px 3px 0px; border-radius: 3px; vertical-align: top; height: ' + aversionHeight + 'px; width: 164px;">';
					buf += '<div style="display: flex; flex-direction: row; flex-wrap: wrap; align-content: flex-start; gap: 10.5px; width: 417px; height: 128px; transform: scale(0.38); transform-origin: left top; line-height: 0;">';
					for (var av = 0; av < affinityAversion.aversion.length; av++) {
						var flagData = affinityAversion.aversion[av];
						var filter = '';
						// 2x aversion: red, 1x aversion: orange
						if (flagData.count >= 2) { filter = 'filter: sepia(100%) saturate(1000%) hue-rotate(-50deg) brightness(0.9);'; } 
						else { filter = 'filter: sepia(100%) saturate(800%) hue-rotate(-5deg) brightness(1.1);'; }
						var style = 'position: relative;';
						if (av >= 15) style += ' top: -52px; left: 26px;';
						else if (av >= 12) style += ' top: -42px;';
						else if (av >= 9) style += ' top: -31px; left: 26px;';
						else if (av >= 6) style += ' top: -21px;';
						else if (av >= 3) style += ' top: -10px; left: 26px;';
						style += ' ' + filter + ' cursor: pointer;';
						buf += Dex.getFlagIcon(flagData.flag).replace('<img', '<img class="aversion-flag-icon" data-flag="' + BattleLog.escapeHTML(flagData.flag) + '" style="' + style + '"');
					}
					buf += '</div></div>';
					buf += '</div>';
				}
				buf += '</div>';
			}
			// stats (JV system, no IV column)
			if (!set.jvs) set.jvs = {};
			buf += '<div class="setcol setcol-stats"><div class="setrow"><label>Stats</label><button class="textbox setstats" name="stats">';
			buf += '<span class="statrow statrow-head">' + '<label></label><span class="statgraph"></span>' + '<ma></ma><ma>Base</ma>' + '<em></em><em></em>' + '<ma></ma><ma></ma><ma></ma><ma></ma><ma></ma>' + '<ma>' + (!isLetsGo ? 'JV' : 'AV') + '</ma>' + '</span>';
			var statOrder = [];
			for (var k in BattleStatNames) { statOrder.push(k); }
			var spacer = '<em></em>';
			var spacersmall = '<ma></ma>';
			var statData = {};
			var maxVal = -Infinity;
			for (var idx = 0; idx < statOrder.length; idx++) {
				var s = statOrder[idx];
				var v = this.getStat(s, set);
				statData[s] = {};
				statData[s].value = v;
				if (v > maxVal) maxVal = v;
				var baseStats = species.baseStats;
				statData[s].base = baseStats[s];
				statData[s].baseStatsBuf = '<em>' + statData[s].base + '<em></em>' + '</em>';
				var jv = (set.jvs[s] === undefined ? 0 : set.jvs[s]);
				var jvBuf = '<em>' + (jv ? jv : '') ;
				if (BattleNatures[set.nature] && BattleNatures[set.nature].plus === s) jvBuf += '<small>+</small>';
				else if (BattleNatures[set.nature] && BattleNatures[set.nature].minus === s) jvBuf += '<small>&minus;</small>';
				jvBuf += '</em>';
				statData[s].jvBuf = jvBuf;
				statData[s].width = v * 90 / 504;
				var color = Math.floor(v * (s === 'hp' ? 343 : 475) / 714);
				if (color > 360) color = 360;
				if (color <= 25) color = Math.floor(color * 0.5);
				else if (color >= 300) color = Math.floor(color * 1);
				else {
					var m = 0.5 + (color - 25) * (1 - 0.5) / (300 - 25);
					color = Math.floor(color * m);
				}
				statData[s].color = color;
				statData[s].statName = this.curTeam.gen === 1 && s === 'spa' ? 'Spc' : BattleStatNames[s];
			}
			// detect whether all stats are equal; if so, don't draw borders
			var _minStat = Infinity, _maxStat = -Infinity;
			for (var kk in statData) {
				if (statData[kk].value < _minStat) _minStat = statData[kk].value;
				if (statData[kk].value > _maxStat) _maxStat = statData[kk].value;
			}
			var allEqual = (_minStat === _maxStat);
			for (var idx2 = 0; idx2 < statOrder.length; idx2++) {
				var s2 = statOrder[idx2];
				var sd = statData[s2];
				var classFrag = (sd.value === maxVal ? ' class="statbar-highest"' : '');
				buf += '<span class="statrow">' +
					'<label>' + sd.statName + '</label> ' +
					'<span class="statgraph"><span' + classFrag +
						' style="width:' + sd.width + 'px;background:' +
						((s2 === 'hp' ? sd.value >= 700 : sd.value >= 500) ? "#fff" : ('hsl(' + sd.color + ',60%,75%)')) +
						';' + ((sd.value === maxVal && !allEqual) ? 'border:1px solid #000;' : ('border-color:' + ('hsl(' + sd.color + ',60%,65%)'))) +
					'"></span></span> ' +
					spacersmall + sd.baseStatsBuf + spacer + spacer + sd.jvBuf +
				'</span>';
			}
			buf += '</button></div></div>';
			buf += '</div></li>';
			return buf;
		},
		//region Import & Save
		saveImport: function () {
			var text = this.$('.teamedit textarea').val();
			var url = this.importableUrl(text);
			if (url) {
				this.$('.teamedit textarea, .teamedit .savebutton').attr('disabled', true);
				var self = this;
				$.ajax({
					type: 'GET',
					url: url,
					success: function (data) {
						if (/^https?:\/\/pokepast\.es\/.*\/json\s*$/.test(url)) {
							var notes = data.notes.split('\n');
							if (notes[0].startsWith('Format: ')) {
								var formatid = toID(notes[0].slice(8));
								var format = window.BattleFormats && window.BattleFormats[formatid];
								if (format) self.changeFormat(format.id);
								notes.shift();
							}
							// var teamNotes = notes.join('\n'); // Not implemented yet
							var title = data.title;
							if (title && !title.startsWith('Untitled')) {
								title = title.replace(/[\|\\\/]/g, '');
								self.$('.teamnameedit').val(title).change();
							}
							Storage.activeSetList = self.curSetList = self.importSets(data.paste);
						} else { Storage.activeSetList = self.curSetList = self.importSets(data); }
						self.$('.teamedit textarea, .teamedit .savebutton').attr('disabled', null);
						self.back();
					},
					error: function () {
						app.addPopupMessage("Could not fetch a team from this URL. Make sure you copied the full link, or paste the team in by hand.");
						self.$('.teamedit textarea, .teamedit .savebutton').attr('disabled', null);
					}
				});
			} else {
				Storage.activeSetList = this.curSetList = this.importSets(text);
				this.back();
			}
		},
		//region Trainer
		// Card box beside the team body: sprite with its name underneath, same as the avatar picker
		getTeamTrainerHTML: function (team) {
			var name = BattleLog.escapeHTML(team.trainer);
			return '<span class="team-card-trainer" title="Trainer: ' + name + '"><img class="pixelated" src="' + Dex.resolveAvatar(team.trainer) + '" alt="" /><span class="avatarname">' + name + '</span></span>';
		},
		renderTrainerControl: function () {
			var trainer = this.curTeam.trainer || '';
			var buf = '<span class="trainerpick"><button name="pickTrainer" class="button trainerpick-card" title="Avatar used when battling with this team">';
			if (trainer) { buf += '<img class="trainerpick-sprite pixelated" src="' + Dex.resolveAvatar(trainer) + '" alt="" /><span class="trainerpick-name">' + BattleLog.escapeHTML(trainer) + '</span>'; }
			else { buf += '<i class="fa fa-user"></i><span class="trainerpick-name">Trainer: none</span>'; }
			buf += '</button>';
			if (trainer) buf += '<button name="clearTrainer" class="button trainerpick-clear" title="Remove trainer" aria-label="Remove trainer"><i class="fa fa-times"></i></button>';
			return buf + '</span>';
		},
		pickTrainer: function (value, button) {
			var self = this;
			app.addPopup(AvatarsPopup, { current: this.curTeam.trainer || '', sourceEl: button, onselect: function (avatar) { self.setTrainer(avatar); } });
		},
		clearTrainer: function () { this.setTrainer(''); },
		setTrainer: function (avatar) {
			this.curTeam.trainer = ('' + avatar).replace(/[\\|\/\s]/g, '');
			this.save();
			this.update();
		},
		// Imported text only overwrites the team's Trainer when it has a Trainer line
		importSets: function (text) {
			var sets = Storage.importTeam(text);
			if (sets && sets.trainer) this.curTeam.trainer = sets.trainer;
			return sets;
		},
		importableUrl: function (value) {
			var match = value.match(/^https?:\/\/(pokepast\.es|gist\.github(?:usercontent)?\.com)\/(.*)\s*$/);
			if (!match) return;
			var host = match[1];
			var path = match[2];
			switch (host) {
			case 'pokepast.es': return 'https://pokepast.es/' + path.replace(/\/.*/, '') + '/json';
			default: // gist
				var split = path.split('/');
				return split.length < 2 ? undefined : 'https://gist.githubusercontent.com/' + split[0] + '/' + split[1] + '/raw';
			}
		},
		addPokemon: function () {
			// Ensure curTeam.dex exists (some code paths call addPokemon before focus() runs)
			if (this.curTeam && !this.curTeam.dex) {
				this.curTeam.gen = this.getGen(this.curTeam.format);
				this.curTeam.dex = Dex.forGen(this.curTeam.gen);
				if (this.curTeam.format.includes('indigostarstorm') || this.curTeam.format.includes('isl')) { this.curTeam.dex = Dex.mod('gen9indigostarstorm'); }
			}
			if (!this.curTeam) return;
			var team = this.curSetList;
			if (!team.length || team[team.length - 1].species) {
				var newPokemon = {
					name: '',
					species: '',
					item: '',
					nature: '',
					level: this.getISLTeambuilderLevel(this.curTeam.format),    
					evs: {},
					ivs: {},
					moves: []
				};
				team.push(newPokemon);
			}
			this.curSet = team[team.length - 1];
			this.curSetLoc = team.length - 1;
			this.curChartName = '';
			this.update();
			this.$('input[name=pokemon]').select();
			var formatid = this.curTeam.format;
		},
		//region Box Fill & Team Details
		// Adds one blank set per species matching the pokemon search's current filter(s), up to however many empty slots the box has left.
		fillBoxWith: function (speciesNames) {
			var dex = this.curTeam.dex;
			for (var j = 0; j < speciesNames.length; j++) {
				var species = dex.species.get(speciesNames[j]);
				this.curSetList.push({
					name: '', species: species.name, item: '', nature: '',
					level: this.getISLTeambuilderLevel(this.curTeam.format),
					evs: {}, ivs: {}, moves: []
				});
			}
			this.update();
		},
		fillBox: function () {
			if (!this.curTeam || !isBoxCapacity(this.curTeam.capacity)) return;
			var engine = this.search && this.search.engine;
			if (!engine || !engine.typedSearch || engine.typedSearch.searchType !== 'pokemon') {
				app.addPopupMessage("Focus the species field and pick a filter first, then Fill Box.");
				return;
			}
			var results = engine.typedSearch.getResults(engine.filters, null, false) || [];
			var illegalReasons = engine.typedSearch.illegalReasons || {};
			var seen = {};
			var speciesNames = [];
			for (var i = 0; i < results.length; i++) {
				var row = results[i];
				if (row[0] !== 'pokemon' || seen[row[1]] || illegalReasons[row[1]]) continue;
				seen[row[1]] = true;
				speciesNames.push(row[1]);
			}
			if (!speciesNames.length) { app.addPopupMessage("No Pokémon match the current filter(s)."); return; }
			var emptySlots = this.curTeam.capacity - this.curSetList.length;
			if (emptySlots <= 0) { app.addPopupMessage("This box is already full."); return; }
			if (speciesNames.length > emptySlots) {
				app.addPopup(FillBoxConfirmPopup, { room: this, total: speciesNames.length, emptySlots: emptySlots, speciesNames: speciesNames.slice(0, emptySlots) });
				return;
			}
			this.fillBoxWith(speciesNames);
		},
		pastePokemon: function (i, btn) {
			if (!this.curTeam) return;
			var team = this.curSetList;
			if (team.length >= this.curTeam.capacity) return;
			if (!this.clipboardCount()) return;
			if (team.push($.extend(true, {}, this.clipboard[0])) >= 6) { $(btn).css('display', 'none'); }
			this.update();
			this.save();
		},
		saveFlag: false,
		save: function () {
			this.saveFlag = true;
			if (this.curTeam) { Storage.saveTeam(this.curTeam); }
			else { Storage.saveTeams(); }
		},
		validate: function () {
			if (this.curTeam.teamid && !this.curTeam.loaded) { return app.loadTeam(this.curTeam, this.validate.bind(this)); }
			var format = this.curTeam.format || 'gen7anythinggoes';
			if (!this.curSetList.length) {app.addPopupMessage("You need at least one Pokémon to validate.");
				return;
			}
			var formatid = toID(format);
			if (!formatid.startsWith('isl') && window.BattleFormats && BattleFormats[format] && BattleFormats[format].battleFormat) { format = BattleFormats[format].battleFormat; }
			app.sendTeam(this.curTeam, function () { app.send('/vtm ' + format); });
		},
		teamNameChange: function (e) {
			var name = ($.trim(e.currentTarget.value) || 'Untitled ' + (this.curTeamLoc + 1));
			if (name.indexOf('/') >= 0 || name.indexOf('\\') >= 0) {
				app.addPopupMessage("Names can't contain slashes, since they're used as a folder separator.");
				name = name.replace(/[\\\/]/g, '');
			}
			if (name.indexOf('|') >= 0) {
				app.addPopupMessage("Names can't contain the character |, since they're used for storing teams.");
				name = name.replace(/\|/g, '');
			}
			if (name.indexOf('[') >= 0 || name.indexOf(']') >= 0) {
				app.addPopupMessage("Names can't contain the characters [ or ], since they're used for storing team IDs.");
				name = name.replace(/\[/g, '');
				name = name.replace(/\]/g, '');
			}
			this.curTeam.name = name;
			e.currentTarget.value = name;
			this.save();
		},
		format: function (format, button) { if (!window.BattleFormats) { return; }
			var self = this;
			app.addPopup(FormatPopup, { format: format, sourceEl: button, selectType: 'teambuilder', onselect: function (newFormat) { self.changeFormat(newFormat); } });
		},
		changeFormat: function (format) {
			this.curTeam.format = format;
			this.curTeam.gen = this.getGen(this.curTeam.format);
			this.curTeam.dex = Dex.forGen(this.curTeam.gen);
			if (this.curTeam.format.includes('letsgo')) { this.curTeam.dex = Dex.mod('gen7letsgo'); }
			if (this.curTeam.format.includes('bdsp')) { this.curTeam.dex = Dex.mod('gen8bdsp'); }
			if (this.curTeam.format.includes('indigostarstorm') || this.curTeam.format.toLowerCase().includes('isl')) { this.curTeam.dex = Dex.mod('gen9indigostarstorm'); }
			if (!isBoxCapacity(this.curTeam.capacity)) {
				if (format.includes('indigostarstorm') || format.includes('isl')) { this.curTeam.capacity = 10; } 
				else { this.curTeam.capacity = 6; }
			}
			this.save();
			this.update();
		},
		nicknameChange: function (e) {
			var i = +$(e.currentTarget).closest('li').attr('value');
			var set = this.curSetList[i];
			var name = $.trim(e.currentTarget.value).replace(/\|/g, '');
			e.currentTarget.value = set.name = name;
			this.save();
		},
		//region Grid View
		// Compact grid-view card for one set: same fields and editability as List view, packed tight, Dex2D sprite.
		// This is a real <li value="i">, same as List view's own <li>, so all the existing
		// closest('li').attr('value')-based handlers (level, gender, ability set, guard action,
		// chart inputs) work completely unmodified.
		renderSetGrid: function (set, i) {
			var dex = this.curTeam.dex;
			var buf = '<li value="' + i + '" class="griditem" style="box-sizing:border-box; width:100%; min-width:0; list-style:none; border:1px solid #888; border-radius:4px; padding:3px; background: #DAE5F0 no-repeat scroll 10px 5px none;; font-size:8.5px; text-align: right; line-height:1.2; overflow:visible;">';
			if (!set.species) {
				buf += '<div style="width:100%; height:68px; display:flex; align-items:center; justify-content:center; color:#888;">Empty</div></li>';
				return buf;
			}
			var species = dex.species.get(set.species);
			var spriteName = species.spriteid;
			// Special icons overlay the top of the sprite - exact same HTML as List view (Type row's Tera/Mega/Ultra Burst/Tera Forme/Infusion block), just relocated into the overlay instead of the Type row.
			var specialIcons = '';
			var teraType = this.getEffectiveTeraType(set, species);
			specialIcons += '<button type="button" class="teratype" name="teraType" value="' + BattleLog.escapeHTML(teraType) + '" style="background: none; border: none; padding: 0; cursor: pointer; width: 20px; height: 20px; position: relative;">';
			specialIcons += '<img src="' + Dex.resourcePrefix + 'sprites/types/Tera' + teraType + '.png" alt="' + teraType + '" style="width: 20px; height: 20px; object-fit: contain; display: block; filter: drop-shadow(2px 2px 2px rgba(0,0,0,0.5));" />';
			specialIcons += '</button>';
			specialIcons += this.getMegaIconsHTML(set, species);
			specialIcons += this.getUltraBurstIconHTML(set, species);
			specialIcons += this.getTeraFormeIconHTML(set, species);
			var infusibleSlots = species.infusibleSlots || 0;
			var infusedMovesInit = [];
			for (var im = 0; im < 4 && infusedMovesInit.length < infusibleSlots; im++) {
				var candidateMoveName = set.moves && set.moves[im];
				if (!candidateMoveName) continue;
				var candidateMove = dex.moves.get(candidateMoveName);
				if (candidateMove && candidateMove.exists && candidateMove.flags && candidateMove.flags.infusible && !this.speciesLearnsMoveNaturally(species, candidateMove.id)) infusedMovesInit.push(candidateMove);
			}
			for (var slot = 0; slot < infusibleSlots; slot++) {
				var infuseMove = infusedMovesInit[slot] || null;
				var infusionType = infuseMove ? infuseMove.type : '';
				specialIcons += '<button type="button" class="infusion" data-slot="' + slot + '" name="infusion" value="' + BattleLog.escapeHTML(infuseMove ? infuseMove.name : '') + '" style="background: none; border: none; padding: 0; cursor: pointer; width: 22px; height: 22px; margin-left: 8px; position: relative;">';
				if (infusionType) {
					specialIcons += '<span style="position:relative; display:block; width:22px; height:22px;">';
					specialIcons += '<span style="position:absolute; left:1px; top:1px; width:20px; height:20px; border-radius:50%; background:#fff; z-index:1; pointer-events:none; box-shadow:0 1px 3px rgba(0,0,0,0.35);"></span>';
					specialIcons += '<img src="' + Dex.resourcePrefix + 'sprites/misc/uno.png" alt="" style="position:absolute; left:10px; top:-2px; width:22px; height:20px; z-index:20; pointer-events:none;" />';
					specialIcons += '<img src="' + Dex.resourcePrefix + 'sprites/misc/infusebw.png" alt="Infusion" style="position:absolute; left:1px; top:1px; z-index:3; width:20px; height:20px; object-fit:contain; display:block; pointer-events:none; filter:' + this.getInfusionFilter(infusionType) + ';" />';
					specialIcons += '</span>';
				} else {
					specialIcons += '<span style="position:relative; display:block; width:22px; height:22px;">';
					specialIcons += '<span style="position:absolute; left:1px; top:1px; width:20px; height:20px; border-radius:50%; background:#fff; z-index:1; pointer-events:none; box-shadow:0 1px 3px rgba(0,0,0,0.35);"></span>';
					specialIcons += '<img src="' + Dex.resourcePrefix + 'sprites/misc/infuse.png" alt="Infusion" style="position:absolute; left:1px; top:1px; z-index:2; width:20px; height:20px; object-fit:contain; display:block; pointer-events:none;" />';
					specialIcons += '</span>';
				}
				specialIcons += '</button>';
			}
			var baseWeight = species.weightkg || 0;
			var baseHeight = species.heightm || 0;
			var scaleFactor = species.scaleFactor !== undefined ? species.scaleFactor : 0.1;
			var sizeTiers = 0;
			var size = set.size || 'M';
			if (size === 'XS') sizeTiers = -2;
			else if (size === 'S') sizeTiers = -1;
			else if (size === 'L') sizeTiers = 1;
			else if (size === 'XL') sizeTiers = 2;
			var modifiedWeight = baseWeight * (1 + (sizeTiers * scaleFactor));
			var modifiedHeight = baseHeight * (1 + (sizeTiers * scaleFactor));
			// Stat bars, underlaid behind the sprite (and extending down under the name) - same width scale
			// as List view's statgraph bars but faint, labels running down the left edge starting 4px below
			// the Tera icon (which is 20px tall). Contiguous rows, no gaps between them.
			var statKeys = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];
			var statBarsHTML = '';
			for (var si = 0; si < statKeys.length; si++) {
				var sKey = statKeys[si];
				var sVal = this.getStat(sKey, set);
				var barWidthPct = Math.min(100, sVal * 100 / 504);
				var barColorNum = Math.floor(sVal * (sKey === 'hp' ? 343 : 475) / 714);
				if (barColorNum > 360) barColorNum = 360;
				if (barColorNum <= 25) barColorNum = Math.floor(barColorNum * 0.5);
				else if (barColorNum >= 300) barColorNum = Math.floor(barColorNum * 1);
				else { var colorM = 0.5 + (barColorNum - 25) * (1 - 0.5) / (300 - 25); barColorNum = Math.floor(barColorNum * colorM); }
				var barColor = ((sKey === 'hp' ? sVal >= 700 : sVal >= 500) ? 'rgba(255,255,255,0.73)' : ('hsla(' + barColorNum + ',48%,78%,0.78)'));
				var jv = (set.jvs && set.jvs[sKey]) || 0;
				var baseStatVal = (species.baseStats && species.baseStats[sKey]) || 0;
				statBarsHTML += '<div style="display:flex; align-items:center; gap:2px; height:12px;">';
				statBarsHTML += '<span style="font-size:6pt; font-weight: bold; width:16px; flex-shrink:0; color:#555;">' + BattleStatNames[sKey] + '</span>';
				statBarsHTML += '<span style="position:relative; flex:1; height:9px; background:rgba(0,0,0,0.10); border-radius:2px; overflow:hidden;">';
				statBarsHTML += '<span style="display:block; height:100%; width:' + barWidthPct + '%; background:' + barColor + ';"></span>';
				statBarsHTML += '<span style="position:absolute; left:2px; top:calc(50% - 1px); transform:translateY(-50%); font-size:7px; font-weight:900; line-height:1; color:#333; text-shadow:0 0 2px #fff, 0 0 2px #fff, 0 0 2px #fff;">' + baseStatVal + '</span>';
				if (jv) { statBarsHTML += '<span style="position:absolute; right:2px; top:calc(50% - 1px); transform:translateY(-50%); font-size:7px; font-weight:900; line-height:1; color:#333; text-shadow:0 0 2px #fff, 0 0 2px #fff, 0 0 2px #fff;">' + jv + '</span>'; }
				statBarsHTML += '</span>';
				statBarsHTML += '</div>';
			}
			buf += '<div style="position:relative; width:100%; height:82px; margin-bottom:1px;">';
			buf += '<div style="position:absolute; top:36px; left:0; width:100%; height:72px; z-index:0; display:flex; flex-direction:column;">' + statBarsHTML + '</div>';
			buf += '<div style="position:absolute; top:0; left:0; right:0; z-index:2; display:flex; align-items:center; justify-content:flex-start; flex-wrap:wrap;">' + specialIcons + '</div>';
			var gridAppearance = set.appearance || (set.shiny ? 'shiny' : 'regular');
			buf += '<div class="gridcard-editlink" style="position:relative; z-index:3; text-align:center; cursor:pointer;" title="Click to edit Pok&eacute;mon/Item/Colors/Forme in List view">' + Dex.getDex2dImg(species, { shiny: !!set.shiny, appearance: gridAppearance, alt: species.name, style: 'position:relative; top:-14px; width:96px; height:96px; object-fit:contain;' }) + '</div>';
			// Size toggle (top-right), Height/Weight directly below it - same stacked-line style as List view
			buf += '<div style="position:absolute; top:0; right:0; z-index:3; text-align:right;">';
			buf += '<select name="size" class="textbox" style="width:30px; height:15px; padding-left:2px; font-size:9px; appearance:none; -webkit-appearance:none; -moz-appearance:none; padding-right:2px; text-align:center;">' +
				'<option value="XS"' + (set.size === 'XS' ? ' selected' : '') + '>XS</option>' +
				'<option value="S"' + (set.size === 'S' ? ' selected' : '') + '>S</option>' +
				'<option value="M"' + (!set.size || set.size === 'M' ? ' selected' : '') + '>M</option>' +
				'<option value="L"' + (set.size === 'L' ? ' selected' : '') + '>L</option>' +
				'<option value="XL"' + (set.size === 'XL' ? ' selected' : '') + '>XL</option>' +
				'</select>';
			buf += '<div style="font-size: 9px; line-height: 1.1; color:#888;"><span class="height-display" style="display:block;">' + modifiedHeight.toFixed(1) + ' m</span><span class="weight-display" style="display:block;">' + modifiedWeight.toFixed(1) + ' kg</span></div>';
			buf += '</div>';
			buf += '</div>';
			var displayName = set.name || species.baseSpecies;
			buf += '<div class="gridcard-editlink" style="position:relative; z-index:2; cursor:pointer; font-weight:bold; text-align:center; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" title="Click to edit Nickname in List view">' + BattleLog.escapeHTML(displayName) + (set.shiny ? ' <i class="fa fa-star" style="color:#e5b90a;"></i>' : '') + '</div>';
			if (species.forme && species.baseSpecies !== species.name) { buf += '<div style="position:relative; z-index:2; text-align:center; color:#888; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + BattleLog.escapeHTML(species.forme) + '</div>'; }
			// Types, centered, own row
			var types = species.types || [];
			buf += '<div style="position:relative; z-index:2; text-align:center; margin-top:1px;">';
			for (var ti = 0; ti < types.length; ti++) { buf += Dex.getTypeIcon(types[ti]); }
			buf += '</div>';
			// Level (editable) + Gender toggle, same row - exact genderToggle HTML/mechanism as List view
			var speciesGender = species.gender;
			var currentGender = set.gender || '';
			var genderButton = '';
			if (speciesGender === 'N') { genderButton = '<button type="button" class="textbox genderToggle" name="genderToggle" data-value="" style="width: 36px; font-weight: bold; font-size: 12px; pointer-events: none; padding: 1.5px 0; height: 18px; background: var(--ts-gender-n); text-align: center;"><span style="position: relative; top: -2px;">&mdash;</span></button>'; }
			else if (speciesGender === 'M') { genderButton = '<button type="button" class="textbox genderToggle" name="genderToggle" data-value="M" style="width: 36px; font-weight: bold; font-size: 12px; pointer-events: none; padding: 1.5px 0; height: 18px; background: var(--ts-gender-m); text-align: center;"><span style="position: relative; top: -0.75px; left: -1px; color: #0004ffff;">&#9794;</span></button>'; }
			else if (speciesGender === 'F') { genderButton = '<button type="button" class="textbox genderToggle" name="genderToggle" data-value="F" style="width: 36px; font-weight: bold; font-size: 12px; pointer-events: none; padding: 1.5px 0; height: 18px; background: var(--ts-gender-f); text-align: center;"><span style="position: relative; top: -2px; left: -1px; color: #ff0055ff;">&#9792;</span></button>'; }
			else {
				var isMale = currentGender === 'M' || !currentGender;
				if (isMale) { genderButton = '<button type="button" class="textbox genderToggle" name="genderToggle" data-value="M" style="width: 36px; font-weight: bold; font-size: 12px; cursor: pointer; padding: 1.5px 0; height: 18px; background: linear-gradient(to right, var(--ts-gender-m) 50%, transparent 50%); text-align: left; padding-left: 6px;"><span style="position: relative; top: -0.75px; right: 2px; color: #0004ffff;">&#9794;</span></button>'; }
				else { genderButton = '<button type="button" class="textbox genderToggle" name="genderToggle" data-value="F" style="width: 36px; font-weight: bold; font-size: 12px; cursor: pointer; padding: 1.5px 0; height: 18px; background: linear-gradient(to left, var(--ts-gender-f) 50%, transparent 50%); text-align: right; padding-right: 6px;"><span style="position: relative; top: -1.5px; left: 1px; color: #ff0055ff;">&#9792;</span></button>'; }
			}
			buf += '<div style="position:relative; z-index:2; display:flex; align-items:center; justify-content:space-between; gap:3px; margin-top:3px;">';
			buf += '<span style="display:flex; align-items:center; gap:3px; flex-shrink:0;"><label style="margin:0;">Lv</label><input type="number" name="level" class="textbox" value="' + (set.level || 100) + '" min="1" max="100" style="width:34px; height:16px; font-size:10px; padding:1px 4px;" /></span>';
			buf += genderButton;
			buf += '</div>';
			// Item, own row, proper editable text field like List view
			var itemName = '';
			if (set.item) { var itemId = toID(set.item); itemName = (itemId in BattleItems) ? BattleItems[itemId].name : set.item; }
			if (this.curTeam.gen > 1) {
				buf += '<div style="display:flex; align-items:center; gap:3px; margin-top:1px;">';
				buf += '<label style="font-size:7px; color:#888; flex-shrink:0;">Item:</label>';
				buf += '<span style="position:relative; flex:1; min-width:0;">';
				buf += '<input type="text" name="item" class="textbox chartinput" value="' + BattleLog.escapeHTML(itemName) + '" autocomplete="off" style="width:100%; box-sizing:border-box; height:16px; font-size:8.5px; text-align: right; padding:1px 2px;" />';
				if (itemName) { buf += '<span class="itemicon" style="position:absolute; top:-24px; right:60px; width:32px; height:32px; pointer-events:none; ' + Dex.getItemIcon(itemName, 1 / 3) + '"></span>'; }
				buf += '</span>';
				buf += '</div>';
			}
			// Ability Set, divided into Set 1 (0/1) and Set 2 (H/S) - clicking either toggles via the exact same abilitySetToggle mechanism List view uses
			var abilitySet = set.abilitySet || 1;
			var a0 = species.abilities && species.abilities['0'];
			var a1 = species.abilities && species.abilities['1'];
			var aH = species.abilities && species.abilities['H'];
			var aS = species.abilities && species.abilities['S'];
			var hasSet2 = !!(aH || aS);
			buf += '<button type="button" name="abilitySetToggle" data-setindex="' + i + '" style="all:unset; box-sizing:border-box; display:flex; gap:2px; margin-top:2px; width:100%; cursor:pointer;">';
			buf += '<div style="flex:1; min-width:0; border-radius:2px; height: 28px; padding:1px 2px; text-align:center; background:' + (abilitySet === 1 ? 'var(--ts-ability-set1-card)' : 'var(--ts-ability-inactive-card)') + ';">';
			buf += '<div style="font-weight:bold; font-size:7px;">Set 1</div>';
			if (a0) buf += '<div style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + BattleLog.escapeHTML(a0) + '</div>';
			if (a1) buf += '<div style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + BattleLog.escapeHTML(a1) + '</div>';
			buf += '</div>';
			if (hasSet2) {
				buf += '<div style="flex:1; min-width:0; border-radius:2px; height: 28px; padding:1px 2px; text-align:center; background:' + (abilitySet === 2 ? 'var(--ts-ability-set2-card)' : 'var(--ts-ability-inactive-card)') + ';">';
				buf += '<div style="font-weight:bold; font-size:7px;">Set 2</div>';
				if (aH) buf += '<div style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + BattleLog.escapeHTML(aH) + '</div>';
				if (aS) buf += '<div style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + BattleLog.escapeHTML(aS) + '</div>';
				buf += '</div>';
			}
			buf += '</button>';
			// Guard Action - same clickable button as List view (opens the guard action picker), with a CD badge overlaying it like the item icon overlays the item field in List view
			var guardActionHTML = this.getGuardActionButtonHTML(set, species);
			var guardMove = set.guardAction ? dex.moves.get(set.guardAction) : null;
			var guardCD = (guardMove && guardMove.exists) ? (guardMove.guardActionCD || 0) : null;
			buf += '<div style="display:flex; align-items:center; gap:3px; margin-top:2px;">';
			buf += '<label style="font-size:7px; color:#888; flex-shrink:0;">Guard Action:</label>';
			buf += '<span style="position:relative; flex:1; min-width:0;">';
			buf += guardActionHTML.replace('width:65px;', 'width:100%; box-sizing:border-box;');
			if (guardCD !== null) {
				buf += '<span style="position:absolute; top:-1px; right:4px; width:16px; height:16px; pointer-events:none;" title="Guard Action Cooldown: ' + guardCD + '">' +
					'<img src="' + Dex.resourcePrefix + 'sprites/misc/GuardIcon.png" style="width:16px; height:16px; display:block;" />' +
					'<span style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; font-size:9px; font-weight:bold; color:#fff; text-shadow:0 0 2px #000, 0 0 2px #000;">' + guardCD + '</span>' +
					'</span>';
			}
			buf += '</span>';
			buf += '</div>';
			// Moves, header on the left (vertically centered against the 2x2 grid), 2x2 grid of the exact same editable chart inputs List view uses
			var moves = set.moves || [];
			buf += '<div style="display:flex; align-items:center; gap:3px; margin-top:2px;">';
			buf += '<label style="font-size:7px; color:#888; flex-shrink:0; text-align:left;">Moves</label>';
			buf += '<div style="display:grid; grid-template-columns:1fr 1fr; gap:1px; flex:1; min-width:0;">';
			for (var mi = 0; mi < 4; mi++) { buf += '<input type="text" name="move' + (mi + 1) + '" class="textbox chartinput" value="' + BattleLog.escapeHTML(moves[mi]) + '" autocomplete="off" style="width:100%; box-sizing:border-box; font-size:8px; height:16px; padding:1px 2px;" />'; }
			buf += '</div>';
			buf += '</div>';
			buf += '</li>';
			return buf;
		},
		gridCardClick: function (e) {
			var i = +$(e.currentTarget).closest('li').attr('value');
			this.teamViewMode = 'list';
			this.update();
			var self = this;
			setTimeout(function () { self.$('.teamchart > li[value="' + i + '"]')[0] && self.$('.teamchart > li[value="' + i + '"]')[0].scrollIntoView({ block: 'center' }); }, 0);
		},
		getScaledTeambuilderSpriteStyle: function (set) {
			// Base sprite CSS (image + default positioning) from PS/Dex
			var css = Dex.getTeambuilderSprite(set, this.curTeam.dex) || '';
			// Ensure css ends with a semicolon so concatenation can't break
			css = css.trim();
			if (css && css[css.length - 1] !== ';') css += ';';
			// REMOVE anything that would fight us
			// (Dex sometimes outputs background-position, or background-position-x/y, and background-size)
			css = css
				.replace(/background-position\s*:[^;]*;?/ig, '')
				.replace(/background-position-x\s*:[^;]*;?/ig, '')
				.replace(/background-position-y\s*:[^;]*;?/ig, '')
				.replace(/background-size\s*:[^;]*;?/ig, '')
				.replace(/background-repeat\s*:[^;]*;?/ig, '');
			// Size tier -> 10% scale per step (XS..XL)
			var size = set.size || 'M';
			var tierMap = {XS: -2, S: -1, M: 0, L: 1, XL: 2};
			var tier = (tierMap[size] !== undefined) ? tierMap[size] : 0;
			var basePx = 96;
			var spritePx = Math.round(basePx * (1 + tier * 0.10));
			// Treat the sprite as living in a fixed 96x96 "frame" whose top-left is (baseX, baseY)
			// These match what your UI is already laid out for.
			var baseX = 5;
			var baseY = 0;
			var delta = Math.round((basePx - spritePx) / 2);
			var spriteX = baseX + delta;  
			var spriteY = baseY + delta; 
			return css +
			'background-position:' + spriteX + 'px ' + spriteY + 'px; ' +
			'background-position-x:' + spriteX + 'px; ' +
			'background-position-y:' + spriteY + 'px; ' +
			'background-size:' + spritePx + 'px ' + spritePx + 'px; ' +
			'background-repeat:no-repeat; ' +
			'overflow:hidden;';
		},
		appearanceSelect: function (e) {
			e.preventDefault();
			e.stopPropagation();
			var set, i;
			if (this.curSet) {
				set = this.curSet;
				i = this.curSetLoc;
			} else {
				i = +$(e.currentTarget).closest('li').attr('value');
				set = this.curSetList[i];
			}
			if (!set) return;
			app.addPopup(AppearancePopup, { curSet: set, index: i, room: this });
		},
		shinyChange: function (e) {
			var $target = $(e.currentTarget);
			var $li = $target.closest('li');
			var set, $scope;
			if ($li.length) {
				var i = +$li.attr('value');
				set = this.curSetList[i];
				$scope = $li;
			} else {
				set = this.curSet;
				$scope = this.$el;
			}
			if (!set) return;
			var value = $target.val();
			set.appearance = value === 'dull' || value === 'shiny' || value === 'regular' ? value : 'regular';
			if (set.appearance === 'shiny') set.shiny = true;
			else delete set.shiny;
			this.save();
			var $setchart = $scope.find('.setchart').first();
			if ($setchart.length) $setchart.attr('style', this.getScaledTeambuilderSpriteStyle(set));
		},
		sizeChange: function (e) {
			var $target = $(e.currentTarget);
			var $li = $target.closest('li');
			var set, $scope;
			if ($li.length) {
				var i = +$li.attr('value');
				set = this.curSetList[i];
				$scope = $li;
			} else {
				set = this.curSet;
				$scope = this.$el; 
			}
			if (!set) return;
			var size = $target.val();
			if (!size || !['XS', 'S', 'M', 'L', 'XL'].includes(size)) return;
			if (size !== 'M') set.size = size;
			else delete set.size;
			this.save();
			// Update height/weight display (same math you already use)
			var species = this.curTeam.dex.species.get(set.species);
			var baseWeight = species.weightkg || 0;
			var baseHeight = species.heightm || 0;
			var scaleFactor = (species.scaleFactor !== undefined ? species.scaleFactor : 0.1);
			var sizeTiers = {XS: -2, S: -1, M: 0, L: 1, XL: 2}[size] || 0;
			var modifiedWeight = baseWeight * (1 + (sizeTiers * scaleFactor));
			var modifiedHeight = baseHeight * (1 + (sizeTiers * scaleFactor));
			$scope.find('.height-display').first().text(modifiedHeight.toFixed(1) + ' m');
			$scope.find('.weight-display').first().text(modifiedWeight.toFixed(1) + ' kg');
			// Reapply sprite style (this is the scaling feature)
			var $setchart = $scope.find('.setchart').first();
			if ($setchart.length) $setchart.attr('style', this.getScaledTeambuilderSpriteStyle(set));
		},
		// clipboard
		clipboard: [],
		//region Clipboard
		clipboardCount: function () { return this.clipboard.length; },
		clipboardVisible: function () { return !!this.clipboardCount(); },
		clipboardHTML: function () {
			var buf = '';
			buf += '<div class="teambuilder-clipboard-container" style="display: ' + (this.clipboardVisible() ? 'block' : 'none') + ';">';
			buf += '<div class="teambuilder-clipboard-title">Clipboard:</div>';
			buf += '<div class="teambuilder-clipboard-data" tabindex="-1">' + this.clipboardInnerHTML() + '</div>';
			buf += '<div class="teambuilder-clipboard-buttons">';
			if (this.curTeam && this.curSetList.length < this.curTeam.capacity) { buf += '<button name="pastePokemon" class="teambuilder-clipboard-button-left button"><i class="fa fa-clipboard"></i> Paste!</button>'; }
			buf += '<button name="clipboardRemoveAll" class="teambuilder-clipboard-button-right button"><i class="fa fa-trash"></i> Clear clipboard</button>';
			buf += '</div>';
			buf += '</div>';
			return buf;
		},
		clipboardInnerHTMLCache: '',
		clipboardInnerHTML: function () {
			if (this.clipboardInnerHTMLCache) { return this.clipboardInnerHTMLCache; }
			var buf = '';
			for (var i = 0; i < this.clipboardCount(); i++) {
				var res = this.clipboard[i];
				var species = Dex.species.get(res.species);
				buf += '<div class="result" data-id="' + i + '">';
				buf += '<div class="section"><span class="icon" style="' + Dex.getPokemonIcon(species.name) + '"></span>';
				buf += '<span class="species">' + (species.name === species.baseSpecies ? BattleLog.escapeHTML(species.name) : (BattleLog.escapeHTML(species.baseSpecies) + '-<small>' + BattleLog.escapeHTML(species.name.substr(species.baseSpecies.length + 1)) + '</small>')) + '</span></div>';
				buf += '<div class="section"><span class="ability-item">' + (BattleLog.escapeHTML(res.ability) || '<i>No ability</i>') + '<br />' + (BattleLog.escapeHTML(res.item) || '<i>No item</i>') + '</span></div>';
				buf += '<div class="section no-border">';
				for (var j = 0; j < 4; j++) {
					if (!(j & 1)) { buf += '<span class="moves">'; }
					buf += (BattleLog.escapeHTML(res.moves[j]) || '<i>No move</i>') + (!(j & 1) ? '<br />' : '');
					if (j & 1) { buf += '</span>'; }
				}
				buf += '</div>';
				buf += '</div>';
			}
			this.clipboardInnerHTMLCache = buf;
			return buf;
		},
		clipboardUpdate: function () {
			this.clipboardInnerHTMLCache = '';
			$('.teambuilder-clipboard-data').html(this.clipboardInnerHTML());
		},
		clipboardExpanded: false,
		clipboardExpand: function () {
			var $clipboard = $('.teambuilder-clipboard-data');
			$clipboard.animate({ height: this.clipboardCount() * 34 }, 500, function () { setTimeout(function () { $clipboard.focus(); }, 100); });
			setTimeout(function () { this.clipboardExpanded = true; }.bind(this), 10);
		},
		clipboardShrink: function () {
			var $clipboard = $('.teambuilder-clipboard-data');
			$clipboard.animate({ height: 32 }, 500);
			setTimeout(function () { this.clipboardExpanded = false; }.bind(this), 10);
		},
		clipboardResultSelect: function (e) {
			if (!this.clipboardExpanded) return;
			e.preventDefault();
			e.stopPropagation();
			var target = +($(e.target).closest('.result').data('id'));
			if (target === -1) {
				this.clipboardShrink();
				this.clipboardRemoveAll();
				return;
			}
			this.clipboard.unshift(this.clipboard.splice(target, 1)[0]);
			this.clipboardUpdate();
			this.clipboardShrink();
		},
		clipboardAdd: function (set) {
			if (this.clipboard.unshift(set) > 6) { this.clipboard.pop(); }
			this.clipboardUpdate();
			if (this.clipboardCount() === 1) {
				var $clipboard = $('.teambuilder-clipboard-container').css('opacity', 0);
				$clipboard.slideDown(250, function () { $clipboard.animate({ opacity: 1 }, 250); });
			}
		},
		clipboardRemoveAll: function () {
			this.clipboard = [];
			var self = this;
			var $clipboard = $('.teambuilder-clipboard-container');
			$clipboard.animate({ opacity: 0 }, 250, function () { $clipboard.slideUp(250, function () { self.clipboardUpdate(); }); });
		},
		//region Set Import & Sample Sets
		// copy/import/export/move/delete
		copySet: function (i, button) {
			i = +($(button).closest('li').attr('value'));
			this.clipboardAdd($.extend(true, {}, this.curSetList[i]));
			button.blur();
		},
		wasViewingPokemon: false,
		importSet: function (i, button) {
			i = +($(button).closest('li').attr('value'));
			this.wasViewingPokemon = true;
			if (!this.curSet) {
				this.wasViewingPokemon = false;
				this.selectPokemon(i);
			}
			this.$('li').find('input, button').prop('disabled', true);
			this.$chart.hide();
			this.$('.teambuilder-pokemon-import')
			.show()
			.find('textarea')
			.val(Storage.exportTeam([this.curSet], this.curTeam.gen).trim())
			.focus()
			.select();
			this.getSmogonSets();
		},
		getSmogonSets: function () {
			this.$('.teambuilder-pokemon-import .teambuilder-import-smogon-sets').empty();
			this.$('.teambuilder-pokemon-import .teambuilder-import-user-sets').empty();
			var format = this.curTeam.format;
			// If we don't have a specific format, don't try and guess which sets to use.
			if (format.match(/gen\d$/)) return;
			var self = this;
			this.smogonSets = this.smogonSets || {};
			this.updateCachedUserSets(format);
			this.importSetButtons();
			if (this.smogonSets[format] !== undefined) { return; }
			// We fetch this as 'text' and JSON.parse it ourserves in order to have consistent behavior between the localdev CORS helper and the real jQuery.get function, which would already parse this into an object based on the content-type header.
			$.get('https://' + Config.routes.client + '/data/sets/' + format + '.json', {}, function (data) {
				try { self.smogonSets[format] = JSON.parse(data); } 
				catch (e) { self.smogonSets[format] = false; } // An error occured. Mark this as false, so that we don't try to reimport sets for this format in the future.
				self.importSetButtons();
			}, 'text');
		},
		updateCachedUserSets: function (format) {
			if (this.userSets && this.userSets[format]) return;
			this.userSets = this.userSets || {};
			this.userSets[format] = {};
			var duplicateNameIndices = {};
			for (var i = 0; i < teams.length; i++) {
				var team = teams[i];
				if (team.format !== format || !isBoxCapacity(team.capacity)) continue;
				var setList = Storage.unpackTeam(team.team);
				for (var j = 0; j < setList.length; j++) {
					var set = setList[j];
					var name = set.name + " " + (duplicateNameIndices[set.name] || "");
					var sets = this.userSets[format][set.species] || {};
					sets[name] = set;
					this.userSets[format][set.species] = sets;
					duplicateNameIndices[set.name] = 1 + (duplicateNameIndices[set.name] || 0);
				}
			}
		},
		clearCachedUserSetsIfNecessary: function (format) {
			if (!this.curTeam || !this.userSets) return;
			// clear cached user sets if we have just been in a box for given format
			if (isBoxCapacity(this.curTeam.capacity) && this.userSets[format]) { this.userSets[format] = undefined; }
		},
		importSetButtons: function () {
			var format = this.curTeam.format;
			var smogonFormatSets = this.smogonSets[format];
			var userFormatSets = this.userSets[format];
			var species = this.curSet.species;
			var $smogonSetDiv = this.$('.teambuilder-pokemon-import .teambuilder-import-smogon-sets');
			$smogonSetDiv.empty();
			var $userSetDiv = this.$('.teambuilder-pokemon-import .teambuilder-import-user-sets');
			$userSetDiv.empty();
			if (smogonFormatSets && smogonFormatSets['dex']) {
				var smogonSets = $.extend({}, smogonFormatSets['dex'][species], (smogonFormatSets['stats'] || {})[species]);
				$smogonSetDiv.text('Sample sets: ');
				for (var set in smogonSets) { $smogonSetDiv.append('<button name="importSmogonSet" class="button smogon">' + BattleLog.escapeHTML(set) + '</button>'); }
				$smogonSetDiv.append(' <small>(<a target="_blank" href="' + this.smogdexLink(species) + '">Smogon&nbsp;analysis</a>)</small>');
			}
			$userSetDiv.text('Box sets: ');
			if (userFormatSets && userFormatSets[species]) { for (var set in userFormatSets[species]) { $userSetDiv.append('<button name="importSmogonSet" class="button box">' + BattleLog.escapeHTML(set) + '</button>'); } } 
			else { $userSetDiv.append('<small>(Sets from your boxes in this format will be available here)</small>'); }
		},
		importSmogonSet: function (i, button) {
			var species = this.curSet.species;
			var setName = this.$(button).text();
			var sampleSet;
			if (this.$(button).hasClass('smogon')) {
				var smogonFormatSets = this.smogonSets[this.curTeam.format];
				sampleSet = smogonFormatSets['dex'][species][setName] || smogonFormatSets['stats'][species][setName];
			}
			if (this.$(button).hasClass('box')) {
				var userFormatSets = this.userSets[this.curTeam.format];
				sampleSet = userFormatSets[species][setName];
			}
			if (!sampleSet) return;
			var curSet = $.extend({}, this.curSet, sampleSet);
			// smogon samples don't usually have sample names, box samples usually do; either way, don't use them
			curSet.name = this.curSet.name || undefined;
			// never preserve current set tera, even if smogon set used default
			curSet.teraType = this.getEffectiveTeraType(sampleSet, species);
			var text = Storage.exportTeam([curSet], this.curTeam.gen);
			this.$('.teambuilder-pokemon-import .pokemonedit').val(text);
		},
		closePokemonImport: function (force) {
			if (!this.wasViewingPokemon) return this.back();
			var $li = this.$('li');
			var i = +($li.attr('value'));
			this.$('.teambuilder-pokemon-import').hide();
			this.$chart.show();
			if (force === true) return this.selectPokemon(i);
			$li.find('input, button').prop('disabled', false);
		},
		savePokemonImport: function (i) {
			i = +(this.$('li').attr('value'));
			var curSet = Storage.importTeam(this.$('.pokemonedit').val())[0];
			if (curSet) {
				this.curSet = curSet;
				this.curSetList[i] = curSet;
			}
			this.closePokemonImport(true);
		},
		//region Set Move & Delete
		moveSet: function (i, button) {
			i = +($(button).closest('li').attr('value'));
			app.addPopup(MoveSetPopup, { i: i, team: this.curSetList });
		},
		deleteSet: function (i, button) {
			i = +($(button).closest('li').attr('value'));
			this.deletedSetLoc = i;
			this.deletedSet = this.curSetList.splice(i, 1)[0];
			if (this.curSet) { this.addPokemon(); } 
			else { this.update(); }
			this.save();
		},
		undeleteSet: function () {
			if (this.deletedSet) {
				var loc = this.deletedSetLoc;
				this.curSetList.splice(loc, 0, this.deletedSet);
				this.deletedSet = null;
				this.deletedSetLoc = -1;
				this.save();
				if (this.curSet) {
					this.curSetLoc = loc;
					this.curSet = this.curSetList[loc];
					this.curChartName = '';
					this.update();
					this.updateChart();
				} else { this.update(); }
			}
		},
		//region Set View
		updateSetView: function () {
			// pokemon
			var buf = '<div class="pad">';
			buf += '<button name="back" class="button"><i class="fa fa-chevron-left"></i> Team</button></div>';
			buf += '<div class="teambar">';
			buf += this.renderTeambar();
			buf += '</div>';
			// pokemon
			buf += '<div class="teamchartbox individual">';
			buf += '<ol class="teamchart">';
			buf += this.renderSet(this.curSet, this.curSetLoc);
			buf += '</ol>';
			buf += '</div>';
			// results
			this.chartPrevSearch = '[init]';
			buf += '<div class="teambuilder-results"></div>';
			// import/export
			buf += '<div class="teambuilder-pokemon-import">';
			buf += '<div class="pokemonedit-buttons"><button name="closePokemonImport" class="button"><i class="fa fa-chevron-left"></i> Back</button> <button name="savePokemonImport" class="button"><i class="fa fa-floppy-o"></i> Save</button></div>';
			buf += '<textarea class="pokemonedit textbox" rows="14"></textarea>';
			buf += '<div class="teambuilder-import-smogon-sets"></div>';
			buf += '<div class="teambuilder-import-user-sets"></div>';
			buf += '</div>';
			this.$el.html('<div class="teamwrapper">' + buf + '</div>');
			this.updateScale();
			this.$chart = this.$('.teambuilder-results');
			this.search = new BattleSearch(this.$chart, this.$chart);
			if (isBoxCapacity(this.curTeam.capacity)) {
				this.search.extraFilterRowHTML = '<button name="fillBox" class="button"><i class="fa fa-magic"></i> Fill Box with all Pokémon that match current filter(s)</button>';
			}
			var self = this;
			// fun fact: Backbone DOM events don't support scroll... I guess scroll doesn't bubble like other events
			this.$chart.on('scroll', function () { if (self.curChartType in self.searchChartTypes) { self.search.updateScroll(); } });
		},
		updateSetTop: function () {
			this.$('.teambar').html(this.renderTeambar());
			this.$('.teamchart').first().html(this.renderSet(this.curSet, this.curSetLoc));
		},
		renderTeambar: function () {
			var buf = '';
			var isAdd = false;
			if (this.curSetList.length && !this.curSetList[this.curSetList.length - 1].species && this.curSetLoc !== this.curSetList.length - 1) { this.curSetList.splice(this.curSetList.length - 1, 1); }
			// if in a box, try to show at least 2 and up to 4 other pokemon in each direction but don't step outside the array bounds (obviously)
			var start = 0;
			var end = this.curSetList.length;
			if (end > 10 || (end > 6 && this.curTeam.capacity > 10)) {
				start = this.curSetLoc - 2;
				if (start < 0) start = 0;
				if (start + 5 > end) start = end - 5;
				end = start + 5;
			}
			for (var i = start; i < end; i++) {
				var set = this.curSetList[i];
				var pokemonicon = '<span class="picon pokemonicon-' + i + '" style="' + Dex.getPokemonIcon(set) + '"></span>';
				if (!set.species) {
					buf += '<button disabled class="addpokemon" aria-label="Add Pok&eacute;mon"><i class="fa fa-plus"></i></button> ';
					isAdd = true;
				} else if (i === this.curSetLoc) { buf += '<button disabled class="pokemon">' + pokemonicon + BattleLog.escapeHTML(set.name || this.curTeam.dex.species.get(set.species).baseSpecies || '<i class="fa fa-plus"></i>') + '</button> '; } 
				else { buf += '<button name="selectPokemon" value="' + i + '" class="pokemon">' + pokemonicon + BattleLog.escapeHTML(set.name || this.curTeam.dex.species.get(set.species).baseSpecies) + '</button> '; }
			}
			if (this.curSetList.length < this.curTeam.capacity && !isAdd) { buf += '<button name="addPokemon"><i class="fa fa-plus"></i></button> '; }
			return buf;
		},
		updatePokemonSprite: function () {
			var set = this.curSet;
			if (!set) return;
			this.$('.setchart').attr('style', this.getScaledTeambuilderSpriteStyle(set));
			this.$('.pokemonicon-' + this.curSetLoc).css('background', Dex.getPokemonIcon(set).substr(11));
			var item = this.curTeam.dex.items.get(set.item);
			if (item.exists) { this.$('.setrow-icons .itemicon').attr('style', Dex.getItemIcon(item, 3 / 8)); }
			else { this.$('.setrow-icons .itemicon').removeAttr('style'); }
			this.updateStatGraph();
		},
		updateStatGraph: function () {
			var set = this.curSet;
			if (!set) return;
			if (!set.jvs) set.jvs = {};
			var stats = { hp: '', atk: '', def: '', spa: '', spd: '', spe: '' };
			var supportsEVs = !this.curTeam.format.includes('letsgo'); // keep the existing letsgo behavior if you want
			var species = this.curTeam.dex.species.get(set.species);
			var buf =
				'<span class="statrow statrow-head">' + '<label></label>' +
					'<span class="statgraph"></span>' + '<ma></ma><ma>Base</ma>' +
					'<em></em><em></em>' + '<ma></ma><ma></ma><ma></ma><ma></ma><ma></ma>' +
					'<ma>' + (supportsEVs ? 'JV' : 'AV') + '</ma>' + '<ma></ma><ma></ma>' +
				'</span>';
			var defaultJV = 0;
			// build a stat list, find the highest, then bold it
			var statList = [];
			var maxVal = -Infinity;
			var minVal = Infinity;
			for (var s in stats) {
				var v = this.getStat(s, set);
				stats[s] = v;
				statList.push(s);
				if (v > maxVal) maxVal = v;
				if (v < minVal) minVal = v;
			}
			var allEqual = (minVal === maxVal);
			for (var ii = 0; ii < statList.length; ii++) {
				var st = statList[ii];
				var jv = (set.jvs[st] === undefined ? defaultJV : set.jvs[st]);
				var jvBuf = '<em' + (jv !== defaultJV && jv >= 100 ? ' class="ev-3"' : '') + '>' + (jv === defaultJV ? '' : jv);
				if (BattleNatures[set.nature] && BattleNatures[set.nature].plus === st) jvBuf += '<small>+</small>';
				else if (BattleNatures[set.nature] && BattleNatures[set.nature].minus === st) jvBuf += '<small>&minus;</small>';
				jvBuf += '</em>';
				var width = stats[st] * 90 / 504;
				var color = Math.floor(stats[st] * (st === 'hp' ? 343 : 475) / 714);
				if (color > 360) color = 360;
				if (color <= 25) color = Math.floor(color * 0.5);
				else if (color >= 300) color = Math.floor(color * 1);
				else {
					var m = 0.5 + (color - 25) * (1 - 0.5) / (300 - 25);
					color = Math.floor(color * m);
				}
				var statName = this.curTeam.gen === 1 && st === 'spa' ? 'Spc' : BattleStatNames[st];
				var classFrag = (stats[st] === maxVal ? ' class="statbar-highest"' : '');
				buf +=
					'<span class="statrow">' +
						'<label>' + statName + '</label> ' +
						'<span class="statgraph"><span' + classFrag +
							' style="width:' + width + 'px;background:' +
							((st === 'hp' ? stats[st] > 699 : stats[st] > 499) ? "#fff" : ('hsl(' + color + ',40%,75%)')) +
							';' + ((stats[st] === maxVal && !allEqual) ? 'border:1px solid #000;' : ('border-color:' + ('hsl(' + color + ',40%,65%)'))) +
						'"></span></span> ' + '<ma></ma>' +
						('<em>' + (species && species.baseStats ? species.baseStats[st] : '') + '<em></em>' + '</em>') +
						'<em></em><em></em>' +
						jvBuf +
					'</span>';
			}
			this.$('button[name=stats]').html(buf);
			if (this.curChartType !== 'stats') return;
			// left stats column (numbers)
			buf = '<div></div>';
			for (var stat in stats) {
				if (stat === 'spd' && this.curTeam.gen === 1) continue;
				buf += '<div><b>' + stats[stat] + '</b></div>';
			}
			this.$chart.find('.statscol').html(buf);
			// right graph column + Remaining
			buf = '<div></div>';
			var totalJV = 0;
			for (var stat2 in stats) {
				if (stat2 === 'spd' && this.curTeam.gen === 1) continue;
				var w = stats[stat2] * 180 / 504;
				var c = Math.floor(stats[stat2] * (stat2 === 'hp' ? 343 : 475) / 714);
				if (c > 360) c = 360;
				if (c <= 25) c = Math.floor(c * 0.5);
				else if (c >= 300) c = Math.floor(c * 1);
				else {
					var m2 = 0.5 + (c - 25) * (1 - 0.5) / (300 - 25);
					c = Math.floor(c * m2);
				}
				buf += '<div><em><span style="width:' + Math.floor(w) + 'px;background:' +
					((stat2 === 'hp' ? stats[stat2] > 699 : stats[stat2] > 499) ? "#fff" : ('hsl(' + c + ',85%,45%)')) +
					';"></span></em></div>';
				totalJV += (set.jvs[stat2] || 0);
			}
			if (this.curTeam.gen > 2 && supportsEVs) buf += '<div><em>Remaining:</em></div>';
			this.$chart.find('.graphcol').html(buf);
			if (this.curTeam.gen <= 2) return;
			// Remaining for JVs (TOTAL = 130)
			if (supportsEVs) {
				var maxJV = 130;
				if (totalJV <= maxJV) this.$chart.find('.totalev').html('<em>' + (maxJV - totalJV) + '</em>');
				else this.$chart.find('.totalev').html('<b>' + (maxJV - totalJV) + '</b>');
			}
			this.$chart.find('select[name=nature]').val(set.nature || 'Serious');
		},
		curChartType: '',
		curChartName: '',
		// 'ability' is intentionally excluded: updateAbilitySetsForm renders straight into $chart and
		// never routes through this.search, so including it here made scroll events call
		// search.updateScroll() against stale resultSet/renderedIndex state left over from
		// whatever chart (e.g. items) last used the real search engine.
		searchChartTypes: {
			pokemon: 'pokemon',
			move: 'moves',
			item: 'items',
			flag: 'flag',
		},
		isDualAbilityFormat: function () {
			var f = (this.curTeam && this.curTeam.format) || '';
			f = ('' + f).toLowerCase();
			return f.includes('indigostarstorm') || f.includes('isl');
		},
		updateChart: function (pokemonChanged, wasIncomplete) {
			var type = this.curChartType;
			if (type === 'stats') {
				this.search.qType = null;
				this.search.qName = null;
				this.updateStatForm();
				return;
			}
			if (type === 'details') {
				this.search.qType = null;
				this.search.qName = null;
				this.updateDetailsForm();
				return;
			}
			if (type === 'ability') {
				this.search.qType = null;
				this.search.qName = null;
				this.updateAbilitySetsForm();
				return;
			}
			if (type === 'guardAction') {
				this.search.qType = null;
				this.search.qName = null;
				this.updateGuardActionForm();
				return;
			}
			var $inputEl = this.$('input[name=' + this.curChartName + ']');
			var q = $inputEl.val();
			if (pokemonChanged || this.search.qName !== this.curChartName) {
				var cur = {};
				cur[toID(q)] = 1; // make sure selected one is first
				if (type === 'move') {
					cur[toID(this.$('input[name=move' + (this.slot + 1) + ']').val())] = 1;
					cur[toID(this.$('input[name=move2]').val())] = 1;
					cur[toID(this.$('input[name=move3]').val())] = 1;
					cur[toID(this.$('input[name=move4]').val())] = 1;
				}
				if (type !== this.search.qType) { this.$chart.scrollTop(0); }
				this.search.$inputEl = $inputEl;
				this.search.setType(type, this.curTeam.format || 'gen9', this.curSet, cur);
				this.qInitial = q;
				this.search.qName = this.curChartName;
				var refocused = !!this.lastBlur && this.lastBlur.filtered && this.lastBlur.name === this.curChartName && this.lastBlur.value === q;
				if (wasIncomplete || refocused) { if (this.search.find(q)) { if (this.search.q) this.$chart.find('a').first().addClass('hover'); } }
			} else if (q !== this.qInitial) {
				this.qInitial = undefined;
				if (this.search.find(q)) { if (this.search.q) this.$chart.find('a').first().addClass('hover'); }
			}
		},
		selectPokemon: function (i) {
			i = +i;
			var set = this.curSetList[i];
			if (set) {
				this.curSet = set;
				this.curSetLoc = i;
				if (!this.curChartName) {
					this.curChartName = 'details';
					this.curChartType = 'details';
				}
				if (this.curChartType in this.searchChartTypes) {
					this.update();
					this.updateChart(true);
					this.$('input[name=' + this.curChartName + ']').select();
				} else {
					this.update();
					this.updateChart(true);
				}
			}
		},
		stats: function (i, button) {
			if (!this.curSet) this.selectPokemon($(button).closest('li').val());
			this.curChartName = 'stats';
			this.curChartType = 'stats';
			this.updateChart();
		},
		details: function (i, button) {
			if (!this.curSet) this.selectPokemon($(button).closest('li').val());
			this.curChartName = 'details';
			this.curChartType = 'details';
			this.updateChart();
		},
		//region Set Stat Form
		plus: '',
		minus: '',
		smogdexLink: function (s) {
			var species = this.curTeam.dex.species.get(s);
			var format = this.curTeam && this.curTeam.format;
			var smogdexid = toID(species.baseSpecies);
			if (species.id === 'meowstic') { smogdexid = 'meowstic-m'; } 
			else if (species.forme) {
				switch (species.baseSpecies) {
				case 'Alcremie': case 'Basculin': case 'Burmy': case 'Castform': case 'Cherrim': case 'Deerling': case 'Flabebe': 
				case 'Floette': case 'Florges': case 'Furfrou': case 'Gastrodon': case 'Genesect': case 'Keldeo':  case 'Mimikyu': 
				case 'Minior': case 'Pikachu': case 'Polteageist': case 'Sawsbuck': case 'Shellos': case 'Sinistea': case 'Tatsugiri': case 'Vivillon':
					break;
				default:
					smogdexid += '-' + toID(species.forme);
					break;
				}
			}
			var generationNumber = 9;
			if (format.substr(0, 3) === 'gen') {
				var number = parseInt(format.charAt(3), 10);
				if (1 <= number && number <= 8) { generationNumber = number; }
				format = format.substr(4);
			}
			var generation = ['rb', 'gs', 'rs', 'dp', 'bw', 'xy', 'sm', 'ss', 'sv'][generationNumber - 1];
			if (format === 'battlespotdoubles') { smogdexid += '/vgc15'; } 
			else if (format === 'doublesou' || format === 'doublesuu') { smogdexid += '/doubles'; } 
			else if (format === 'anythinggoes') { smogdexid += '/ag'; } 
			return 'http://smogon.com/dex/' + generation + '/pokemon/' + smogdexid + '/';
		},
		//region Tera Type
		getEffectiveTeraType: function (set, species) {
			if (set.teraType) return set.teraType;
			if (species.requiredTeraType) return species.requiredTeraType;
			// The random-fallback branch of getDefaultTeraType (Ground/Flying, Fire/Water) must be
			// rolled once and remembered per set, not re-rolled on every render - otherwise the shown
			// default would change every time the set re-renders (e.g. reselecting the Pokemon).
			var speciesId = toID(species.id || species.name);
			var cached = randomDefaultTeraTypeCache.get(set);
			if (cached && cached.speciesId === speciesId) return cached.value;
			var value = this.getDefaultTeraType(species);
			randomDefaultTeraTypeCache.set(set, { speciesId: speciesId, value: value });
			return value;
		},
		getDefaultTeraType: function (species) {
			// Default Tera type: the Pokemon's 1st type (Banal substitutes to Normal), unless that's
			// barred by one of its own types' Tera bans, then its 2nd type, and if that's barred too
			// (e.g. Ground/Flying, where each type bars the other), a random legal, non-Banal type.
			var restriction = this.getTeraTypeRestriction(species);
			var speciesTypes = species.types || [];
			for (var i = 0; i < speciesTypes.length; i++) {
				var candidate = toID(speciesTypes[i]) === 'banal' ? 'Normal' : speciesTypes[i];
				if (this.isTeraTypeLegal(species, candidate, restriction)) return candidate;
			}
			var self = this;
			var legalTypes = Dex.types.all().filter(function (type) {
				return type.name !== 'Banal' && self.isTeraTypeLegal(species, type.name, restriction);
			});
			return legalTypes.length ? legalTypes[Math.floor(Math.random() * legalTypes.length)].name : 'Normal';
		},
		getTeraTypeRestriction: function (species) {
			// Some Pokemon can only Terastallize into one specific type (Ogerpon's masks, Terapagos),
			// while others are naturally banned from one or more types: Banal-typed Pokemon can't go
			// Stellar, and every other natural type has one Tera type it's barred from (see
			// NATURAL_TYPE_TERA_BANS) - a dual-type Pokemon collects a ban from each of its types.
			if (species.requiredTeraType) return { mode: 'only', type: species.requiredTeraType };
			var bannedTypes = [];
			var speciesTypes = species.types || [];
			for (var i = 0; i < speciesTypes.length; i++) {
				var id = toID(speciesTypes[i]);
				if (id === 'banal') { bannedTypes.push('Stellar'); continue; }
				var banned = NATURAL_TYPE_TERA_BANS[id];
				if (banned) bannedTypes.push(banned);
			}
			if (!bannedTypes.length) return null;
			return { mode: 'banned', types: bannedTypes };
		},
		isTeraTypeLegal: function (species, typeName, restriction) {
			if (restriction === undefined) restriction = this.getTeraTypeRestriction(species);
			if (!restriction) return true;
			if (restriction.mode === 'only') return toID(typeName) === toID(restriction.type);
			if (restriction.mode === 'banned') {
				var id = toID(typeName);
				return !restriction.types.some(function (t) { return toID(t) === id; });
			}
			return true;
		},
		//region Ability Sets
		getFormeAbilityList: function (formeSpecies) {
			// Always report both slots (not just the one(s) that change) so the section reads as a
			// complete before/after picture, even when a slot is shared with the current ability set.
			var table = (formeSpecies && formeSpecies.abilities) || {};
			return [table['0'], table['1']].filter(Boolean);
		},
		conditionalAbilitySectionIconStyle: 'width:16px; height:16px; vertical-align:middle; margin-left:5px; object-fit:contain;',
		getConditionalAbilitySections: function (set, species) {
			var dex = this.curTeam.dex;
			var sections = [];
			var megaIconHtml = '<img src="' + Dex.resourcePrefix + 'sprites/misc/mega.png" alt="Mega" width="16" height="16" style="' + this.conditionalAbilitySectionIconStyle + '" />';
			// A forme's own ability can itself be one of the ABILITY_AURA_TRIGGERS (e.g. a Mega whose
			// ability happens to be Intrepid Sword) - checked wherever a forme's ability list is
			// already being read below, so that nested case ("after Mega Evolution, THEN after its
			// ability activates") isn't missed. These compound sections stay informational (like the
			// forme section they extend), since there's no ability-set choice to make once you've
			// mega evolved / terastallized into a forme with a fixed ability. The Aura always
			// replaces ability slot 2 specifically, not "whichever slot happens to hold the trigger"
			// - abilityNames[0] (the forme's own slot 1) is what survives regardless of whether the
			// trigger itself was in slot 1 or slot 2 (e.g. Mega Emboar is {0: Friend Guard, 1: Flame
			// Emperor} - Flame Emperor triggering Kingly Authority replaces ITSELF, leaving Friend
			// Guard, not "Flame Emperor + Kingly Authority" as if both were kept).
			var pushFormeAuraSections = function (abilityNames, headerPrefix) {
				for (var k = 0; k < abilityNames.length; k++) {
					var formeAuraTrigger = ABILITY_AURA_TRIGGERS[toID(abilityNames[k])];
					if (!formeAuraTrigger) continue;
					var formeTriggerInfo = dex.abilities.get(abilityNames[k]);
					sections.push({
						label: headerPrefix + ', then after ' + formeTriggerInfo.name + ' activates',
						abilityNames: [abilityNames[0], formeAuraTrigger.auraAbility].filter(Boolean),
					});
				}
			};
			// After Mega Evolution: only shown while the matching stone is actually equipped. Some megas
			// (e.g. Baxcalibur, Glimmora) also have a Stellar upgrade reached by then Terastallizing into
			// Stellar - when that's active too, show both the mega and mega+stellar sections together.
			var megaGroups = this.getMegaFormeGroups(species);
			for (var i = 0; i < megaGroups.length; i++) {
				var megaSpecies = megaGroups[i].species;
				var requiredItem = (megaSpecies.requiredItems && megaSpecies.requiredItems[0]) || '';
				var stoneEquipped = !!requiredItem && toID(set.item) === toID(requiredItem);
				if (!stoneEquipped) continue;
				var megaAbilities = this.getFormeAbilityList(megaSpecies);
				if (megaAbilities.length) {
					sections.push({ label: 'After Mega Evolution', iconHtml: megaIconHtml, abilityNames: megaAbilities });
					pushFormeAuraSections(megaAbilities, 'After Mega Evolution');
				}
				var stellarSpecies = megaGroups[i].stellarSpecies;
				if (stellarSpecies && toID(set.teraType || '') === 'stellar') {
					var megaStellarAbilities = this.getFormeAbilityList(stellarSpecies);
					if (megaStellarAbilities.length) {
						sections.push({
							label: 'After Mega Evolution, then Terastallization into Stellar Type',
							iconHtml: '<img src="' + Dex.resourcePrefix + 'sprites/types/TeraStellar.png" alt="Tera-Stellar" width="16" height="16" style="' + this.conditionalAbilitySectionIconStyle + '" />',
							abilityNames: megaStellarAbilities,
						});
						pushFormeAuraSections(megaStellarAbilities, 'After Mega Evolution, then Terastallization into Stellar Type');
					}
				}
			}
			// After Terastallization: only shown while holding any required mask/item and Tera Type matches.
			var baseSpecies = species.baseSpecies ? dex.species.get(species.baseSpecies) : species;
			// Special case: Terapagos's base forme is never actually battled with - Tera Shift makes it
			// present as Terapagos-Terastal (the only forme setPokemon/setSpecies will ever assign) the
			// instant it switches in, so Terapagos-Stellar's battleOnly ("Terapagos") is matched against
			// that base name here instead of literally requiring species.name to be "Terapagos".
			var battleOnlyMatchName = species.name;
			if (toID(baseSpecies.name) === 'terapagos') battleOnlyMatchName = baseSpecies.name;
			var otherFormes = baseSpecies.otherFormes || [];
			var effectiveTeraType = this.getEffectiveTeraType(set, species);
			for (var j = 0; j < otherFormes.length; j++) {
				var teraSpecies = dex.species.get(otherFormes[j]);
				if (!teraSpecies.exists || !teraSpecies.requiredTeraType) continue;
				if (toID(teraSpecies.battleOnly || '') !== toID(battleOnlyMatchName)) continue;
				var teraItem = (teraSpecies.requiredItems && teraSpecies.requiredItems[0]) || '';
				if (teraItem && toID(set.item) !== toID(teraItem)) continue;
				if (toID(effectiveTeraType) !== toID(teraSpecies.requiredTeraType)) continue;
				var teraAbilities = this.getFormeAbilityList(teraSpecies);
				if (teraAbilities.length) {
					sections.push({
						label: 'After Terastallization',
						iconHtml: '<img src="' + Dex.resourcePrefix + 'sprites/types/Tera' + teraSpecies.requiredTeraType + '.png" alt="Tera-' + teraSpecies.requiredTeraType + '" width="16" height="16" style="' + this.conditionalAbilitySectionIconStyle + '" />',
						abilityNames: teraAbilities,
					});
					pushFormeAuraSections(teraAbilities, 'After Terastallization');
				}
			}
			// Self-inflicted Auras: shown for any move/ability the species can actually have, not just
			// ones already on the set - clicking the Aura ability row in a move section equips that
			// move (the Aura is a side effect of using it, not a choice in the ability set), and
			// clicking the trigger-ability row in an ability section selects whichever ability-set
			// (1 = slots 0/1, 2 = slots H/S) contains that ability - same "set 1 vs set 2" mechanism
			// abilitySetToggle uses, kept as the current selection if it already satisfies it. Only
			// the actionable row (actionableAbilityId) is clickable, not the header, matching how the
			// main Set 1/Set 2 ability rows are the interactive part rather than their header. Each
			// section previews the resulting ability pair (the species' currently-effective ability
			// alongside the Aura it grants, since the Aura only ever replaces the 2nd ability slot).
			// See MOVE_AURA_TRIGGERS/ABILITY_AURA_TRIGGERS for why only some Aura sources appear here
			// (self-inflicted with a fixed Aura type).
			var abilTable = species.abilities || {};
			var speciesAbilitySet1 = [abilTable['0'], abilTable['1']].filter(Boolean);
			var speciesAbilitySet2 = [abilTable['H'], abilTable['S']].filter(Boolean);
			var speciesAbilityNames = speciesAbilitySet1.concat(speciesAbilitySet2);
			for (var moveKey in MOVE_AURA_TRIGGERS) {
				var moveTrigger = MOVE_AURA_TRIGGERS[moveKey];
				if (!this.speciesLearnsMoveNaturally(species, moveKey)) continue;
				if (moveTrigger.speciesGate && !moveTrigger.speciesGate(species)) continue;
				var moveInfo = dex.moves.get(moveKey);
				var currentAbility = set.ability || speciesAbilityNames[0] || '';
				sections.push({
					label: 'After successfully using ' + moveInfo.name,
					abilityNames: [currentAbility, moveTrigger.auraAbility].filter(Boolean),
					actionableAbilityId: moveTrigger.auraAbility,
					moveTrigger: moveInfo.name,
				});
			}
			for (var abilityKey in ABILITY_AURA_TRIGGERS) {
				var abilityTrigger = ABILITY_AURA_TRIGGERS[abilityKey];
				// The Aura always replaces ability slot 2 specifically, not "whichever slot holds the
				// trigger" - so the preview uses slot 1 of whichever set (1 = 0/1, 2 = H/S) actually
				// contains the trigger, which survives unchanged whether the trigger itself was in
				// slot 1 (stays put) or slot 2 (gets replaced by the Aura, same as any other slot-2
				// ability would).
				var triggerAbilitySet = null;
				if (speciesAbilitySet1.some(function (n) { return toID(n) === abilityKey; })) triggerAbilitySet = speciesAbilitySet1;
				else if (speciesAbilitySet2.some(function (n) { return toID(n) === abilityKey; })) triggerAbilitySet = speciesAbilitySet2;
				if (!triggerAbilitySet) continue;
				var triggerAbilityInfo = dex.abilities.get(abilityKey);
				sections.push({
					label: 'After ' + triggerAbilityInfo.name + ' activates',
					abilityNames: [triggerAbilitySet[0], abilityTrigger.auraAbility].filter(Boolean),
					actionableAbilityId: abilityKey,
					abilityTrigger: abilityKey,
				});
			}
			return sections;
		},
		renderConditionalAbilitySectionsHTML: function (sections) {
			var dex = this.curTeam.dex;
			var buf = '';
			for (var i = 0; i < sections.length; i++) {
				var section = sections[i];
				buf += '<li class="result"><h3 style="margin:10px 0 6px">' + BattleLog.escapeHTML(section.label) + '</h3></li>';
				for (var j = 0; j < section.abilityNames.length; j++) {
					var abilityNameOrId = section.abilityNames[j];
					var ability = dex.abilities.get(abilityNameOrId);
					var desc = ability.shortDesc || ability.desc || '';
					var abilityDisplayName = ability.name || abilityNameOrId;
					var isActionable = section.actionableAbilityId && toID(abilityNameOrId) === toID(section.actionableAbilityId);
					if (isActionable && section.moveTrigger) {
						buf += (
							'<li class="result abilityrow">' +
							'<a class="cur" style="cursor:pointer;" data-aura-move="' + BattleLog.escapeHTML(section.moveTrigger) + '" title="Click to add ' + BattleLog.escapeHTML(section.moveTrigger) + ' to this set">' +
								'<span class="col abilitynamecol">' + BattleLog.escapeHTML(abilityDisplayName) + '</span> ' +
								'<span class="col abilitydesccol">' + BattleLog.escapeHTML(desc) + '</span>' +
							'</a>' +
							'</li>'
						);
					} else if (isActionable && section.abilityTrigger) {
						buf += (
							'<li class="result abilityrow">' +
							'<a class="cur" style="cursor:pointer;" data-aura-ability="' + BattleLog.escapeHTML(section.abilityTrigger) + '" title="Click to select the ability set containing this ability">' +
								'<span class="col abilitynamecol">' + BattleLog.escapeHTML(abilityDisplayName) + '</span> ' +
								'<span class="col abilitydesccol">' + BattleLog.escapeHTML(desc) + '</span>' +
							'</a>' +
							'</li>'
						);
					} else {
						buf += (
							'<li class="result abilityrow">' +
							'<span style="display:block; padding:4px 6px; opacity:0.85; cursor:default;">' +
								'<span class="col abilitynamecol">' + BattleLog.escapeHTML(abilityDisplayName) + '</span> ' +
								'<span class="col abilitydesccol">' + BattleLog.escapeHTML(desc) + '</span>' +
							'</span>' +
							'</li>'
						);
					}
				}
			}
			return buf;
		},
		updateAbilitySetsForm: function () {
			var set = this.curSet;
			if (!set) return;
			var dex = this.curTeam.dex;
			var format = (this.curTeam && this.curTeam.format) || '';
			var isISL = (format.includes('indigostarstorm') || format.toLowerCase().includes('isl'));
			// Always use the CURRENT TEAM DEX (modded when in ISL) to decide ability sets.
			var species = dex.species.get(set.species);
			var abilTable = (species && species.abilities) || {};
			// In ISL: interpret abilities as 2 "ability sets": set1: 0+1	set2: H+S
			if (!isISL) {
				var abil1 = set.ability || '';
				var abil2 = set.ability2 || '';
				var buf = '';
				buf += '<div class="resultheader"><h3>Abilities</h3></div>';
				buf += '<ul class="utilichart">';
				function renderAbilityRow(name) {
				if (!name) return '';
				var id = toID(name);
				var ability = dex.abilities.get(name);
				var desc = ability.shortDesc || ability.desc || '';
				return (
					'<li class="result abilityrow">' +
					'<a class="cur" data-entry="ability|' + BattleLog.escapeHTML(name) + '">' +
						'<span class="col abilitynamecol">' + BattleLog.escapeHTML(ability.name || name) + '</span> ' +
						'<span class="col abilitydesccol">' + BattleLog.escapeHTML(desc) + '</span>' +
					'</a>' +
					'</li>'
				);
				}
				buf += renderAbilityRow(abil1);
				if (abil2 && abil2 !== abil1) buf += renderAbilityRow(abil2);
				buf += this.renderConditionalAbilitySectionsHTML(this.getConditionalAbilitySections(set, species));
				buf += '</ul>';
				this.$chart.html(buf);
				this.$('input[name=ability]').val(abil1);
				this.$('input[name=ability2]').val(abil2);
				return;
			}
			function cleanAbilityName(x) {
				if (!x) return '';
				if (typeof x !== 'string') return '';
				if (x === 'None') return '';
				return x;
			}
			var set1 = [cleanAbilityName(abilTable['0']), cleanAbilityName(abilTable['1'])].filter(Boolean);
			var set2 = [cleanAbilityName(abilTable['H']), cleanAbilityName(abilTable['S'])].filter(Boolean);
			var hasSet2 = !!set2.length; // Decide if Set 2 exists (any H/S ability)
			var curSetNum = (set.abilitySet === 2 || set.abilitySet === '2') ? 2 : 1;
			if (!hasSet2) curSetNum = 1;
			// If stored abilities don't match the selected set, sync them from the species table. This guarantees both slots update together.
			function applySetNum(n) {
				var chosen = (n === 2 ? set2 : set1);
				set.abilitySet = n;
				set.ability = chosen[0] || '';
				set.ability2 = chosen[1] || '';
				this.$('input[name=ability]').val(set.ability);
				this.$('input[name=ability2]').val(set.ability2);
				this.$('input[name=abilitySet]').val('' + n);
				this.$('button[name=abilitySetToggle]').text('' + n);
			}
			var expected = (curSetNum === 2 ? set2 : set1);
			var mismatch =
				(set.ability || '') !== (expected[0] || '') ||
				(set.ability2 || '') !== (expected[1] || '');
			if (mismatch) { applySetNum.call(this, curSetNum); this.refreshGuardActionForAbility(); }
			var buf = '';
			buf += '<div class="resultheader"><h3>Abilities</h3></div>';
			buf += '<ul class="utilichart">';
			function renderAbilityRow(name, setNum) {
				if (!name) return '';
				var id = toID(name);
				var ability = dex.abilities.get(name);
				var desc = ability.shortDesc || ability.desc || '';
				var curClass = (set.abilitySet === setNum) ? 'cur' : '';
				return (
				'<li class="result abilityrow">' +
					'<a class="' + curClass + '" data-entry="ability|' + BattleLog.escapeHTML(name) + '" data-abilityset="' + setNum + '">' +
					'<span class="col abilitynamecol">' + BattleLog.escapeHTML(ability.name || name) + '</span> ' +
					'<span class="col abilitydesccol">' + BattleLog.escapeHTML(desc) + '</span>' +
					'</a>' +
				'</li>'
				);
			}
			buf += '<li class="result"><h3 style="margin:6px 0">Set 1</h3></li>';
			if (set1.length) { for (var i = 0; i < set1.length; i++) buf += renderAbilityRow(set1[i], 1); } 
			else { buf += '<li class="result"><em>(none)</em></li>'; }
			if (hasSet2) {
				buf += '<li class="result"><h3 style="margin:10px 0 6px">Set 2</h3></li>';
				for (var j = 0; j < set2.length; j++) buf += renderAbilityRow(set2[j], 2);
			}
			buf += this.renderConditionalAbilitySectionsHTML(this.getConditionalAbilitySections(set, species));
			buf += '</ul>';
			this.$chart.html(buf);
			this.$('button[name=abilitySetToggle]').text('' + (set.abilitySet || 1));
		},
		//region Stats & Nature
		updateStatForm: function (setGuessed) {
			var buf = '';
			var set = this.curSet;
			if (!set) return;
			if (!set.jvs) set.jvs = {};
			var species = this.curTeam.dex.species.get(set.species);
			var baseStats = species.baseStats;
			// JV header
			buf += '<div class="resultheader"><h3>JVs</h3></div>';
			buf += '<div class="statform">';
			var guess = new BattleStatGuesser(this.curTeam.format).guess(set);
			var role = guess.role;
			var guessed = guess.evs;
			var guessedPlus = guess.plusStat;
			var guessedMinus = guess.minusStat;
			buf += '<p class="suggested"><small>Guessed spread:';
			if (role === '?') { buf += ' (Please choose 4 moves to get a guessed spread) (<a target="_blank" href="' + this.smogdexLink(species) + '">Smogon&nbsp;analysis</a>)</small></p>'; } 
			else {
				buf += ' </small><button name="setStatFormGuesses" class="button">' + role + ': ';
				for (var i in BattleStatNames) {
					if (guessed[i]) {
						var statName = this.curTeam.gen === 1 && i === 'spa' ? 'Spc' : BattleStatNames[i];
						buf += '' + guessed[i] + ' ' + statName + ' / ';
					}
				}
				if (guessedPlus && guessedMinus) buf += ' (+' + BattleStatNames[guessedPlus] + ', -' + BattleStatNames[guessedMinus] + ')';
				else buf = buf.slice(0, -3);
				buf += '</button><small> (<a target="_blank" href="' + this.smogdexLink(species) + '">Smogon&nbsp;analysis</a>)</small></p>';
			}
			if (setGuessed) {
				var jvs = {hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0};
				if (this.curTeam.gen === 1) delete jvs.spd;
				for (var s in jvs) {
					var v = (guessed && guessed[s]) ? guessed[s] : 0;
					v = Math.max(0, Math.min(64, v | 0));
					jvs[s] = v;
				}
				var order = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];
				if (this.curTeam.gen === 1) order = ['hp', 'atk', 'def', 'spa', 'spe'];
				var total = 0;
				for (var k in jvs) total += jvs[k];
				while (total > 130) {
					var reduced = false;
					for (var oi = 0; oi < order.length && total > 130; oi++) {
						var key = order[oi];
						if (jvs[key] > 0) {
							jvs[key]--;
							total--;
							reduced = true;
						}
					}
					if (!reduced) break;
				}
				set.jvs = jvs;
				this.plus = guessedPlus || '';
				this.minus = guessedMinus || '';
				this.updateNature();
				this.save();
				this.updateStatGraph();
				this.natureChange();
				return;
			}
			var stats = { hp: '', atk: '', def: '', spa: '', spd: '', spe: '' };
			if (this.curTeam.gen === 1) delete stats.spd;
			var nature = BattleNatures[set.nature || 'Serious'];
			if (!nature) nature = {};
			var defaultJV = 0;
			var maxJV = 64;
			var stepJV = 1;
			// label column
			buf += '<div class="col labelcol"><div></div>';
			buf += '<div><label>HP</label></div><div><label>Attack</label></div><div><label>Defense</label></div><div>';
			if (this.curTeam.gen === 1) buf += '<label>Special</label></div>';
			else buf += '<label>Sp. Atk.</label></div><div><label>Sp. Def.</label></div>';
			buf += '<div><label>Speed</label></div></div>';
			// base stats column
			buf += '<div class="col basestatscol"><div><em>Base</em></div>';
			for (var i in stats) buf += '<div><b>' + baseStats[i] + '</b></div>';
			buf += '</div>';
			// graph column
			buf += '<div class="col graphcol"><div></div>';
			for (var i in stats) {
				stats[i] = this.getStat(i);
				var width = stats[i] * 180 / 504;
				var color = Math.floor(stats[i] * (i === 'hp' ? 343 : 475) / 714);
				if (color > 360) color = 360;
				if (color <= 25) color = Math.floor(color * 0.5);
				else if (color >= 300) color = Math.floor(color * 1);
				else {
					var m = 0.5 + (color - 25) * (1 - 0.5) / (300 - 25);
					color = Math.floor(color * m);
				}
				buf += '<div><em><span style="width:' + Math.floor(width) + 'px;background:' +
					((i === 'hp' ? stats[i] >= 700 : stats[i] >= 500) ? "#fff" : ('hsl(' + color + ',85%,45%)')) +
					';' + ((i === 'hp' ? color >= 340 : color >= 332) ? 'border:1px solid #000;' : ('border-color:' + ('hsl(' + color + ',85%,35%)'))) +
					'"></span></em></div>';
			}
			buf += '<div><em>Remaining:</em></div>';
			buf += '</div>';
			// JV input column
			buf += '<div class="col evcol"><div><strong>JVs</strong></div>';
			var totaljv = 0;
			this.plus = '';
			this.minus = '';
			for (var i in stats) {
				var v = (set.jvs[i] === undefined ? defaultJV : set.jvs[i]) || 0;
				var text = '' + (v ? v : '');
				if (nature.plus === i) { text += '+'; this.plus = i; }
				if (nature.minus === i) { text += '-'; this.minus = i; }
				buf += '<div><input type="text" name="stat-' + i + '" value="' + BattleLog.escapeHTML(text) + '" class="textbox inputform numform" /></div>';
				totaljv += (v || 0);
			}
			var maxTotalJV = 130;
			if (totaljv <= maxTotalJV) buf += '<div class="totalev"><em>' + (maxTotalJV - totaljv) + '</em></div>';
			else buf += '<div class="totalev"><b>' + (maxTotalJV - totaljv) + '</b></div>';
			buf += '</div>';
			buf += '<div class="col evslidercol"><div></div>';
			for (var i in stats) {
				if (i === 'spd' && this.curTeam.gen === 1) continue;
				var sv = (set.jvs[i] === undefined ? defaultJV : set.jvs[i]) || 0;
				buf += '<div><input type="range" name="evslider-' + i + '" value="' + BattleLog.escapeHTML('' + sv) +
					'" min="0" max="' + maxJV + '" step="' + stepJV + '" class="evslider" tabindex="-1" aria-hidden="true" /></div>';
			}
			buf += '</div>';
			// Stats column (final stats)
			buf += '<div class="col statscol"><div></div>';
			for (var i in stats) buf += '<div><b>' + stats[i] + '</b></div>';
			buf += '</div>';
			// Nature UI 
			if (this.curTeam.gen > 2) {
				buf += '<p style="clear:both">Nature: <select name="nature" class="button">';
				for (var n in BattleNatures) {
					var curNature = BattleNatures[n];
					buf += '<option value="' + n + '"' + (curNature === nature ? 'selected="selected"' : '') + '>' + n;
					if (curNature.plus) buf += ' (+' + BattleStatNames[curNature.plus] + ', -' + BattleStatNames[curNature.minus] + ')';
					buf += '</option>';
				}
				buf += '</select></p>';
				buf += '<p><small><em>Protip:</em> You can also set natures by typing <kbd>+</kbd> and <kbd>-</kbd> next to a stat.</small></p>';
			}
			buf += '</div>';
			this.$chart.html(buf);
			this.$chart.find('#statoptimizer').hide();
		},
		setStatFormOptimization: function () {
			if (this.$chart) this.$chart.find('#statoptimizer').hide();
			return;
		},
		checkStatOptimizations: function () { if (this.$chart) this.$chart.find('#statoptimizer').hide(); },
		setSlider: function (stat, val) { this.$chart.find('input[name=evslider-' + stat + ']').val(val || 0); },
		updateNature: function () {
			var set = this.curSet;
			if (!set) return;
			if (this.plus === '' || this.minus === '') { set.nature = 'Serious'; } 
			else { for (var i in BattleNatures) { 
				if (BattleNatures[i].plus === this.plus && BattleNatures[i].minus === this.minus) {
						set.nature = i;
						break;
					}
				}
			}
		},
		statChange: function (e) {
			var inputName = e.currentTarget.name;
			var raw = '' + e.currentTarget.value;
			var set = this.curSet;
			if (!set) return;
			if (inputName.substr(0, 5) !== 'stat-') {
				this.save();
				return;
			}
			if (!set.jvs) set.jvs = {};
			var stat = inputName.substr(5);
			// Detect +/- nature markers
			var lastchar = raw.charAt(raw.length - 1);
			var firstchar = raw.charAt(0);
			var natureChange = false;
			if ((lastchar === '+' || firstchar === '+') && stat !== 'hp') {
				if (this.plus && this.plus !== stat) this.$chart.find('input[name=stat-' + this.plus + ']').val(set.jvs[this.plus] || '');
				this.plus = stat;
				natureChange = true;
			} else if ((lastchar === '-' || lastchar === "\u2212" || firstchar === '-' || firstchar === "\u2212") && stat !== 'hp') {
				if (this.minus && this.minus !== stat) this.$chart.find('input[name=stat-' + this.minus + ']').val(set.jvs[this.minus] || '');
				this.minus = stat;
				natureChange = true;
			} else if (this.plus === stat) {
				this.plus = '';
				natureChange = true;
			} else if (this.minus === stat) {
				this.minus = '';
				natureChange = true;
			}
			if (natureChange) this.updateNature();
			var val = Math.abs(parseInt(raw, 10));
			if (isNaN(val) || val < 0) val = 0;
			if (val > 64) val = 64;
			var total = 0;
			for (var k in set.jvs) total += (k === stat ? val : (set.jvs[k] || 0));
			if (total > 130) {
				var overflow = total - 130;
				val = val - overflow;
				if (val < 0) val = 0;
			}
			if ((set.jvs[stat] || 0) !== val || natureChange) {
				set.jvs[stat] = val;
				this.setSlider(stat, val);
				var disp = '' + (val || '') + (this.plus === stat ? '+' : '') + (this.minus === stat ? '-' : '');
				this.$chart.find('input[name=stat-' + stat + ']').val(disp);
				this.updateStatGraph();
			}
			this.save();
		},
		statSlide: function (e) {
			var slider = e.currentTarget;
			var stat = slider.name.substr(9);
			var set = this.curSet;
			if (!set) return;
			if (!set.jvs) set.jvs = {};
			var val = +slider.value;
			var originalVal = val;
			if (val < 0) val = 0;
			if (val > 64) val = 64; //per stat JV cap
			if (!this.ignoreEVLimits) {
				var total = 0;
				for (var i in set.jvs) { total += (i === stat ? val : (set.jvs[i] || 0)); }
				if (total > 130) {
					var overflow = total - 130; //total JV cap
					val = val - overflow;
					if (val < 0) val = 0;
				}
			}
			if (val !== originalVal) slider.value = val;
			set.jvs[stat] = val;
			var disp = '' + (val || '') + (this.plus === stat ? '+' : '') + (this.minus === stat ? '-' : '');
			this.$('input[name=stat-' + stat + ']').val(disp);
			this.updateStatGraph();
		},
		statSlided: function (e) {
			this.statSlide(e);
			this.save();
		},
		natureChange: function (e) {
			var set = this.curSet;
			if (!set) return;
			if (e) { set.nature = e.currentTarget.value; }
			this.plus = '';
			this.minus = '';
			var nature = BattleNatures[set.nature || 'Serious'];
			for (var i in BattleStatNames) {
				var val = '' + (set.jvs[i] || '');
				if (nature.plus === i) {
					this.plus = i;
					val += '+';
				}
				if (nature.minus === i) {
					this.minus = i;
					val += '-';
				}
				this.$chart.find('input[name=stat-' + i + ']').val(val);
				if (!e) this.setSlider(i, set.jvs[i]);
			}
			this.save();
			this.updateStatGraph();
		},
		genderToggleChange: function (e) {
			console.log('genderToggleChange called!');
			var $btn = $(e.currentTarget);
			var currentGender = $btn.attr('data-value');
			console.log('Current gender:', currentGender);
			var $li = $btn.closest('li');
			var i = +$li.attr('value');
			var set = this.curSetList[i];
			if (!set) {
				console.log('No set found');
				return;
			}
			var species = this.curTeam.dex.species.get(set.species);
			var speciesGender = species.gender; 
			console.log('Species gender:', speciesGender);
			if (speciesGender) { 
				console.log('Fixed gender - not toggling');
				return;
			}
			// Toggle between M and F
			var newGender = currentGender === 'M' ? 'F' : 'M';
			set.gender = newGender;
			console.log('New gender:', newGender);
			// Update button display and styling
			$btn.attr('data-value', newGender);
			if (newGender === 'M') {
				$btn.html('<span style="position: relative; top: -0.75px; right: 2px; color: #0004ffff;">♂</span>').css({
					'background': 'linear-gradient(to right, var(--ts-gender-m) 50%, transparent 50%)',
					'text-align': 'left', 'padding-left': '6px', 'padding-right': '0'
				});
			} else {
				$btn.html('<span style="position: relative; top: -1.5px; left: 1px; color: #ff0055ff;">♀</span>').css({
					'background': 'linear-gradient(to left, var(--ts-gender-f) 50%, transparent 50%)',
					'text-align': 'right', 'padding-right': '6px', 'padding-left': '0'
				});
			}
			this.save();
		},
		viewModeToggleChange: function (e) {
			var newMode = $(e.currentTarget).attr('data-value');
			if (newMode === this.teamViewMode) return;
			this.teamViewMode = newMode;
			this.update();
		},
		formeToggleSelect: function (e) {
			e.preventDefault();
			e.stopPropagation();
			var set = this.curSet;
			var i = 0;
			if (!set) {
				i = +$(e.currentTarget).closest('li').attr('value');
				set = this.curSetList[i];
			}
			if (!set) return;
			// Open the dedicated forme picker popup
			app.addPopup(FormePopup, { curSet: set, index: i, room: this });
		},
		abilitySetChange: function (e) {
			e.preventDefault();
			e.stopPropagation();
			var dex = this.curTeam && this.curTeam.dex;
			if (!dex) return;
			// Which set are we editing?
			// - In set view: this.curSet exists
			// - In team view: use data-setindex on the clicked button
			var set = this.curSet;
			var setIndex = null;
			if (!set) {
				setIndex = parseInt(e.currentTarget.getAttribute('data-setindex') || '', 10);
				if (!isNaN(setIndex) && this.curSetList && this.curSetList[setIndex]) { set = this.curSetList[setIndex]; }
			}
			if (!set) return;
			var species = dex.species.get(set.species);
			var abilTable = (species && species.abilities) ? species.abilities : {};
			function cleanAbilityName(x) {
				if (!x) return '';
				if (typeof x !== 'string') return '';
				if (x === 'None') return '';
				return x;
			}
			// IMPORTANT: H/S must be uppercase
			var set1 = [cleanAbilityName(abilTable['0']), cleanAbilityName(abilTable['1'])].filter(Boolean);
			var set2 = [cleanAbilityName(abilTable['H']), cleanAbilityName(abilTable['S'])].filter(Boolean);
			var hasSet2 = !!set2.length;
			var cur = (set.abilitySet === 2 || set.abilitySet === '2') ? 2 : 1;
			var next = (cur === 1 && hasSet2) ? 2 : 1;
			var chosen = (next === 2 ? set2 : set1);
			set.abilitySet = next;
			set.ability = chosen[0] || '';
			set.ability2 = chosen[1] || '';
			function applyAbilitySetButtonStyle(btnEl, which) {
				if (!btnEl) return;
				if (which === 2) {
					btnEl.style.background = 'linear-gradient(to left, var(--ts-ability-set2) 50%, transparent 50%)';
					btnEl.style.textAlign = 'right';
					btnEl.style.paddingRight = '5.4px';
					btnEl.style.paddingLeft = '';
				} else {
					btnEl.style.background = 'linear-gradient(to right, var(--ts-ability-set1) 50%, transparent 50%)';
					btnEl.style.textAlign = 'left';
					btnEl.style.paddingLeft = '5.4px';
					btnEl.style.paddingRight = '';
				}
			}
			e.currentTarget.textContent = '' + next;
			applyAbilitySetButtonStyle(e.currentTarget, next);
			if (this.curSet === set) {
				this.$('input[name=ability]').val(set.ability);
				this.$('input[name=ability2]').val(set.ability2);
				var btns = this.$('button[name=abilitySetToggle]');
				for (var i = 0; i < btns.length; i++) {
					btns[i].textContent = '' + next;
					applyAbilitySetButtonStyle(btns[i], next);
				}
				this.updateAbilitySetsForm();
				this.refreshGuardActionForAbility();
			}
			else { this.updateTeamView(); }
			this.curTeam.iconCache = '!';
			this.save();
		},
		//region Guard Action
		getGuardActionSource: function (set) {
			// 3-tier priority mirroring the server (sim/pokemon.ts getGuardActionMove): Item -> Ability1 -> Ability2.
			var dex = this.curTeam.dex;
			var candidates = [dex.items.get(set.item), dex.abilities.get(set.ability), dex.abilities.get(set.ability2)];
			for (var i = 0; i < candidates.length; i++) {
				if (candidates[i].blocksGuardAction || candidates[i].forcedGuardAction) return candidates[i];
			}
			return null;
		},
		getGuardActionButtonHTML: function (set, species) {
			var dex = this.curTeam.dex;
			var source = this.getGuardActionSource(set);
			var pool = species.guardAction || [];
			if (source && source.blocksGuardAction) {
				set.guardAction = '';
				return '<span class="guardActionCell" style="color:#d33; font-size:8.5px; text-align: right; line-height:11px; display:inline-block; max-width:70px;">Blocked by ' + BattleLog.escapeHTML(source.name) + '</span>';
			}
			if (source && source.forcedGuardAction) {
				var forcedMove = dex.moves.get(source.forcedGuardAction);
				set.guardAction = forcedMove.name;
				return '<button type="button" class="textbox guardActionCell" style="pointer-events:none; height:18px; width:65px; font-size:7pt; background:rgba(128,128,128,0.3); text-align:left; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + BattleLog.escapeHTML(forcedMove.name) + '</button>';
			}
			if (!pool.length) {
				set.guardAction = '';
				return '<span class="guardActionCell" style="color:#d33; font-size:8.5px; text-align: right; line-height:11px; display:inline-block; max-width:70px;">No Guard Action</span>';
			}
			if (!set.guardAction || pool.map(function (m) { return toID(m); }).indexOf(toID(set.guardAction)) === -1) { set.guardAction = dex.moves.get(pool[0]).name; }
			return '<button type="button" name="guardActionButton" class="textbox guardActionCell" style="height:18px; width:65px; font-size:7pt; cursor:pointer; text-align:left; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + BattleLog.escapeHTML(set.guardAction) + '</button>';
		},
		guardActionOpen: function (e) {
			e.preventDefault();
			var $target = $(e.currentTarget);
			if (!this.curSet) {
				var i = +$target.closest('li').prop('value');
				this.curSet = this.curSetList[i];
				this.curSetLoc = i;
				this.update();
			}
			this.curChartName = 'guardAction';
			this.curChartType = 'guardAction';
			this.updateChart();
		},
		updateGuardActionForm: function () {
			var set = this.curSet;
			if (!set) return;
			var dex = this.curTeam.dex;
			var species = dex.species.get(set.species);
			var source = this.getGuardActionSource(set);
			var pool = species.guardAction || [];
			function renderMoveRow(move, isCur) {
				var acc = move.accuracy === true ? '—' : (move.accuracy + '%');
				var bp = move.basePower || '—';
				var cd = move.guardActionCD || 0;
				var cdBadge =
				'<span style="position:relative; display:inline-block; width:20px; height:20px; flex-shrink:0; cursor:help;" title="Guard Action Cooldown only goes down when the user acts during a turn. Switching, or being flinched, paralyzed, afraid etc do not count.">' +
					'<img src="' + Dex.resourcePrefix + 'sprites/misc/GuardIcon.png" style="width:20px; height:20px; display:block;" />' +
					'<span style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; bottom: 1px; font-size:12px; font-weight:bold; color:#fff; text-shadow:0 0 2px #000, 0 0 2px #000, 1px 1px 0 #000;">' + cd + '</span>' +
				'</span>';
				var desc = move.shortDesc || move.desc || '';
				return (
					'<li class="result" style="list-style:none;">' +
					'<a class="' + (isCur ? 'cur' : '') + '" data-entry="guardAction|' + BattleLog.escapeHTML(move.name) + '" style="display:block; height: 60px; padding:4px 6px;">' +
						'<div style="display:flex; align-items:center; gap:6px;">' +
							'<span style="font-size: 13pt; font-weight:bold;">' + BattleLog.escapeHTML(move.name) + '</span>' +
							Dex.getTypeIcon(move.type) +
							Dex.getCategoryIcon(move.category) +
							'<span style="font-size:10px; opacity:0.8;">' + bp + ' BP</span>' +
							'<span style="font-size:10px; opacity:0.8;">' + acc + ' ACC</span>' +
							cdBadge +
						'</div>' +
						(desc ? '<div style="font-size:10pt; opacity:0.7; margin-top:2px;">' + BattleLog.escapeHTML(desc) + '</div>' : '') +
					'</a>' +
					'</li>'
				);
			}
			var buf = '';
			buf += '<div class="resultheader"><h3 class="has-tooltip" data-tooltip="guardactioninfo">Guard Action</h3></div>';
			buf += '<ul class="utilichart">';
			if (source && source.blocksGuardAction) {
				buf += '<li class="result"><em style="color:#d33;">No Guard Action - blocked by ' + BattleLog.escapeHTML(source.name) + '</em></li>';
				set.guardAction = '';
			} else if (source && source.forcedGuardAction) {
				var forcedMove = dex.moves.get(source.forcedGuardAction);
				buf += '<li class="result"><em>Forced by ' + BattleLog.escapeHTML(source.name) + ':</em></li>';
				buf += renderMoveRow(forcedMove, true);
				set.guardAction = forcedMove.name;
			} else if (!pool.length) {
				buf += '<li class="result"><em style="color:#d33;">This Pokémon has no Guard Action.</em></li>';
				set.guardAction = '';
			} else {
				if (!set.guardAction || pool.map(function (m) { return toID(m); }).indexOf(toID(set.guardAction)) === -1) { set.guardAction = dex.moves.get(pool[0]).name; }
				var curId = toID(set.guardAction);
				for (var i = 0; i < pool.length; i++) {
					var move = dex.moves.get(pool[i]);
					buf += renderMoveRow(move, toID(move.name) === curId);
				}
			}
			buf += '</ul>';
			this.$chart.html(buf);
			this.$('.guardActionCell').text(set.guardAction || ((source && source.blocksGuardAction) ? 'Blocked' : (!pool.length ? 'None' : set.guardAction)));
		},
		refreshGuardActionForAbility: function () {
			var set = this.curSet;
			if (!set) return;
			var species = this.curTeam.dex.species.get(set.species);
			this.$('.guardActionCell').replaceWith(this.getGuardActionButtonHTML(set, species));
			if (this.curChartType === 'guardAction') this.updateGuardActionForm();
		},
		//region Type Chart
		computeStepMultiplier: function (typeMod) {
			typeMod = Math.max(-6, Math.min(typeMod, 6));
			var multiplier = 1;
			if (typeMod > 0) {
				var fullSteps = Math.floor(typeMod);
				var halfStep = typeMod % 1 >= 0.5;
				for (var i = 0; i < fullSteps; i++) multiplier *= 2;
				if (halfStep) multiplier *= 1.5;
			} else if (typeMod < 0) {
				var absTypeMod = Math.abs(typeMod);
				var fullSteps2 = Math.floor(absTypeMod);
				var halfStep2 = absTypeMod % 1 >= 0.5;
				for (var j = 0; j < fullSteps2; j++) multiplier /= 2;
				if (halfStep2) multiplier /= 1.5;
			}
			return multiplier;
		},
		// Same named tiers/thresholds as the real effectiveness message (sim/battle-actions.ts getDamage,
		// mirrored client-side in battle-tooltips.ts showEffectivenessTooltip).
		effectivenessTierLabel: function (multiplier) {
			if (multiplier > 1) {
				if (multiplier >= Math.sqrt(4 * 5)) return 'Supremely Effective';
				if (multiplier >= Math.sqrt(3 * 4)) return 'Extremely Effective';
				if (multiplier >= Math.sqrt(2 * 3)) return 'Severely Effective';
				if (multiplier >= Math.sqrt(1.5 * 2)) return 'Super Effective';
				return 'Very Effective';
			}
			if (multiplier < 1) {
				if (multiplier <= Math.sqrt(0.2 * 0.25)) return 'Ineffective';
				if (multiplier <= Math.sqrt(0.25 * (1 / 3))) return 'Barely Effective';
				if (multiplier <= Math.sqrt((1 / 3) * 0.5)) return 'Hardly Effective';
				if (multiplier <= Math.sqrt(0.5 * (1 / 1.5))) return 'Not Very Effective';
				return 'Mostly Effective';
			}
			return 'Neutral';
		},
		computeTypeChart: function (types) {
			var allTypeNames = Dex.types.names().filter(function (t) { return t !== 'Banal'; });
			var defTypes = types.filter(function (t) { return t; });
			function getEffectivenessStep(attackType, defendType) {
				var defendTypeData = Dex.types.get(defendType);
				var val = defendTypeData.damageTaken ? defendTypeData.damageTaken[attackType] : undefined;
				if (val === 1) return 1;
				if (val === 2) return -1;
				return 0;
			}
			var defense = [];
			var immunities = [];
			allTypeNames.forEach(function (attackType) {
				var typeMod = 0;
				var immune = false;
				defTypes.forEach(function (defendType) {
					var defendTypeData = Dex.types.get(defendType);
					var val = defendTypeData.damageTaken ? defendTypeData.damageTaken[attackType] : undefined;
					if (val === 3) immune = true;
					typeMod += getEffectivenessStep(attackType, defendType);
				});
				if (immune) { immunities.push({ kind: 'type', name: attackType }); } 
				else { defense.push({ kind: 'type', name: attackType, typeMod: typeMod, thick: true }); }
			});
			var flagSet = {};
			defTypes.forEach(function (defendType) {
				var defendTypeData = Dex.types.get(defendType);
				if (!defendTypeData.damageTaken) return;
				for (var key in defendTypeData.damageTaken) {
					if (allTypeNames.indexOf(key) !== -1 || key === 'Stellar' || key === 'Banal') continue; 
					if (key === 'trapped' || key === 'flinch' ) continue; 
					flagSet[key] = true;
				}
			});
			Object.keys(flagSet).sort().forEach(function (flag) {
				var steps = 0;
				var immune = false;
				defTypes.forEach(function (defendType) {
					var defendTypeData = Dex.types.get(defendType);
					var val = defendTypeData.damageTaken ? defendTypeData.damageTaken[flag] : undefined;
					if (val === 3) { immune = true; }
					// Matches sim/pokemon.ts runEffectiveness: each flag weakness is +0.585 and each resistance -0.585 on the log2 typeMod.
					else if (val === 1) { steps += 1; }
					else if (val === 2) { steps -= 1; }
				});
				if (immune) { immunities.push({ kind: 'flag', name: flag }); } 
				else if (steps !== 0) { defense.push({ kind: 'flag', name: flag, multiplier: Math.pow(2, 0.585 * steps), thick: false }); }
			});
			var offense = [];
			// One Single-type STAB entry per type the user has, not just the first - a dual-type user gets 1.5x for either of its own types.
			defTypes.forEach(function (t) { offense.push({ kind: 'stab', name: 'Single-type STAB', multiplier: 1.5, thick: true, type1: t }); });
			if (defTypes.length === 2) { offense.push({ kind: 'stab', name: 'Dual-type STAB', multiplier: 1.7, thick: true, type1: defTypes[0], type2: defTypes[1] }); }
			var offenseFlagSet = {};
			defTypes.forEach(function (atkType) {
				var atkTypeData = Dex.types.get(atkType);
				if (atkTypeData.affinity) { for (var f in atkTypeData.affinity) { if (atkTypeData.affinity[f] === 5) offenseFlagSet[f] = true; } }
				if (atkTypeData.aversion) { for (var g in atkTypeData.aversion) { if (atkTypeData.aversion[g] === 6) offenseFlagSet[g] = true; } }
			});
			Object.keys(offenseFlagSet).sort().forEach(function (flag) {
				var modifier = 0;
				defTypes.forEach(function (atkType) {
					var atkTypeData = Dex.types.get(atkType);
					if (atkTypeData.affinity && atkTypeData.affinity[flag] === 5) modifier += 0.1;
					if (atkTypeData.aversion && atkTypeData.aversion[flag] === 6) modifier -= 0.1;
				});
				if (modifier !== 0) { offense.push({ kind: 'flag', name: flag, multiplier: 1 + modifier, thick: false }); }
			});
			return { defense: defense, immunities: immunities, offense: offense };
		},
		buildTypeChart: function (entry) {
			var height = (typeof entry.typeMod === 'number') ? entry.typeMod : Math.log2(entry.multiplier);
			var multiplier = (typeof entry.typeMod === 'number') ? this.computeStepMultiplier(entry.typeMod) : entry.multiplier;
			var iconHtml, iconWidth, iconHeight;
			// Every 'flag' entry here is a move flag from the type chart - isStatusName wrongly matched 'aura' against the unrelated "Aura" status.
			if (entry.kind === 'flag') {
				iconHtml = Dex.getFlagIcon(entry.name);
				iconWidth = 66; iconHeight = 16;
			}
			else if (entry.kind === 'stab') {
				if (entry.type2) {
					iconHtml = Dex.getTypeIcon(entry.type1 || null) + '<span style="display:inline-block; font-weight:bold; font-size:11px; margin:0 3px; vertical-align:middle;">+</span>' + Dex.getTypeIcon(entry.type2 || null);
					iconWidth = 78; iconHeight = 14;
				} else {
					iconHtml = Dex.getTypeIcon(entry.type1 || null);
					iconWidth = 32; iconHeight = 14;
				}
			} 
			else {
				iconHtml = Dex.getTypeIcon(entry.name);
				iconWidth = 32; iconHeight = 14;
			}
			var label = entry.name.charAt(0).toUpperCase() + entry.name.slice(1);
			return { iconHtml: iconHtml, label: label, height: height, iconWidth: iconWidth, iconHeight: iconHeight, multiplier: multiplier };
		},
		renderTypeChartAxis: function (items, opts) {
			opts = opts || {};
			var immunities = opts.immunities || [];
			var tiers = {};
			var tierKeys = [];
			for (var i = 0; i < items.length; i++) {
				var multiplier = items[i].multiplier;
				var key = Math.round(multiplier * 100) / 100;
				if (!tiers[key]) {
					tiers[key] = [];
					tierKeys.push(key);
				}
				tiers[key].push(items[i]);
			}
			tierKeys.sort(function (a, b) { return b - a; });
			var dividerStyle = 'border-top:1px dotted #bbb; padding-top:8px;';
			function renderLabel(label) {
				var match = label.match(/^(.*?)\s*(\[.*\])$/);
				if (match) {
					return '<div style="white-space:nowrap;">' + match[1] + '</div><div style="white-space:nowrap;">' + match[2] + '</div>';
				}
				return '<div style="white-space:nowrap;">' + label + '</div>';
			}
			var buf = '<div class="typechart-groups" style="display:flex; flex-direction:column; gap:8px; width:100%;">';
			for (var t = 0; t < tierKeys.length; t++) {
				var multiplier = tierKeys[t];
				var rowItems = tiers[multiplier];
				var label;
				if ((opts.offense) && (multiplier >= 1.5)) { label = (Math.round(multiplier * 100) / 100) + 'x Damage [STAB]'; }
				else if ((opts.offense) && (multiplier > 1)) { label = (Math.round(multiplier * 100) / 100) + 'x Damage [Affinity]'; }
				else if ((opts.offense) && (multiplier < 1)) { label = (Math.round(multiplier * 100) / 100) + 'x Damage [Aversion]'; }
				else { label = (Math.round(multiplier * 100) / 100) + 'x [' + this.effectivenessTierLabel(multiplier) + ']'; }
				buf += '<div class="typechart-group" style="display:flex; align-items:center; gap:8px;' + (t > 0 ? dividerStyle : '') + '">';
				buf += '<div style="flex:1 1 auto; display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:4px;">';
				for (var k = 0; k < rowItems.length; k++) {
					var item = rowItems[k];
					var title = item.label + ' (' + (Math.round(item.multiplier * 100) / 100) + 'x)';
					buf += '<div class="typechart-icon-wrap" style="width:' + item.iconWidth + 'px; height:' + item.iconHeight + 'px; display:inline-flex; align-items:center; white-space:nowrap;" title="' + BattleLog.escapeHTML(title) + '">';
					buf += item.iconHtml;
					buf += '</div>';
				}
				buf += '</div>';
				buf += '<div style="flex:0 0 50px; font-size:10px; font-weight:bold; text-align:right; display:flex; flex-direction:column; align-items:flex-end;">' + renderLabel(label) + '</div>';
				buf += '</div>';
			}
			// Immunities
			if (immunities.length) {
				buf += '<div class="typechart-group typechart-immunity-group" style="display:flex; align-items:center; gap:8px;' + (tierKeys.length ? dividerStyle : '') + '">';
				buf += '<div style="flex:1 1 auto; display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap: 3px;">';
				for (var j = 0; j < immunities.length; j++) {
					var immunity = immunities[j];
					var isFlag = immunity.kind === 'flag';
					var isStatus = isFlag && Dex.isStatusName(immunity.name);
					var isFieldEffect = isFlag && !isStatus && Dex.isFieldEffectName(immunity.name);
					var iconHtml = isStatus ? Dex.getStatusIcon(immunity.name) : (isFieldEffect ? Dex.getFieldEffectIcon(immunity.name) : (isFlag ? Dex.getFlagIcon(immunity.name) : Dex.getTypeIcon(immunity.name)));
					var iconWidth = isStatus ? 60 : (isFieldEffect ? 16 : (isFlag ? 66 : 32));
					var iconHeight = isStatus ? 14 : (isFieldEffect ? 16 : (isFlag ? 16 : 14));
					var label = immunity.name.charAt(0).toUpperCase() + immunity.name.slice(1);
					buf += '<div class="typechart-icon-wrap" style="width:' + iconWidth + 'px; height:' + iconHeight + 'px; display:inline-flex; align-items:center; white-space:nowrap;" title="' + BattleLog.escapeHTML(label) + ' (0x)">';
					buf += iconHtml;
					buf += '</div>';
				}
				buf += '</div>';
				buf += '<div style="flex:0 0 50px; font-size:10px; font-weight:bold; text-align:right; display:flex; flex-direction:column; align-items:flex-end;">' + renderLabel('0x [Immune]') + '</div>';
				buf += '</div>';
			}
			if (!tierKeys.length && !immunities.length) { buf += '<div style="text-align:center; opacity:0.6; font-size:11px; padding:8px;">None</div>'; }
			buf += '</div>';
			return buf;
		},
		renderTypeChartSection: function (chart, opts) {
			opts = opts || {};
			var room = this;
			var colWidth = opts.colWidth || 300;
			var defenseItems = chart.defense.map(function (e) { return room.buildTypeChart(e); });
			var offenseItems = chart.offense.map(function (e) { return room.buildTypeChart(e); });
			var buf = '<div style="display:flex; align-items:flex-start; flex-wrap:wrap; justify-content:center;">';
			// Defense
			buf += '<div class="typechart-col" style="flex:1 1 ' + colWidth + 'px; min-width:' + colWidth + 'px; padding-right: 6px;">';
			buf += '<p style="text-align:center; font-weight:bold; margin-bottom:4px;">Defense</p>';
			buf += room.renderTypeChartAxis(defenseItems, { width: colWidth, immunities: chart.immunities });
			buf += '</div>';
			// Offense
			buf += '<div class="typechart-col" style="flex:1 1 ' + colWidth + 'px; min-width:' + colWidth + 'px; padding-left: 6px; border-left:1px solid #bbb;">';
			buf += '<p style="text-align:center; font-weight:bold; margin-bottom:4px;">Offense</p>';
			buf += room.renderTypeChartAxis(offenseItems, { width: colWidth, offense: true });
			buf += '</div>';
			buf += '</div>';
			return buf;
		},
		//region Mega, Ultra Burst & Tera Forme Icons
		getMegaFormeGroups: function (species) {
			var dex = this.curTeam.dex;
			var baseSpecies = species.baseSpecies ? dex.species.get(species.baseSpecies) : species;
			var otherFormes = baseSpecies.otherFormes || [];
			var megaByLetter = {};
			for (var j = 0; j < otherFormes.length; j++) {
				var megaSpecies = dex.species.get(otherFormes[j]);
				if (!megaSpecies.exists) continue;
				var forme = megaSpecies.forme || "";
				var megaLetter = null;
				["X", "Y", "Z", "A", "Q"].some(function (letter) {
					if (forme.includes("Mega-" + letter)) { megaLetter = letter; return true; }
					return false;
				});
				if (!megaLetter) continue;
				var isStellar = /-Stellar$/.test(forme);
				if (!megaByLetter[megaLetter]) { megaByLetter[megaLetter] = {}; }
				if (isStellar) { megaByLetter[megaLetter].stellarSpecies = megaSpecies; }
				else { megaByLetter[megaLetter].species = megaSpecies; }
			}
			var groups = [];
			["X", "Y", "Z", "A", "Q"].forEach(function (letter) {
				var entry = megaByLetter[letter];
				if (!entry || !entry.species) return; // needs a non-Stellar base forme to anchor the entry
				groups.push({ letter: letter, species: entry.species, stellarSpecies: entry.stellarSpecies || null });
			});
			return groups;
		},
		ensureMegaRainbowStyle: function () {
			if (document.getElementById('megaRainbowStyle')) return;
			var style = document.createElement('style');
			style.id = 'megaRainbowStyle';
			style.textContent =
				'@keyframes megaRainbowGlow {' +
				'0% { filter: drop-shadow(0 0 4px #ff4d4d) hue-rotate(0deg); }' +
				'100% { filter: drop-shadow(0 0 4px #ff4d4d) hue-rotate(360deg); }' +
				'}';
			document.head.appendChild(style);
		},
		getMegaIconsHTML: function (set, species) {
			this.ensureMegaRainbowStyle();
			var groups = this.getMegaFormeGroups(species);
			var buf = '<span class="mega-icons">';
			groups.forEach(function (group) {
				var megaSpecies = group.species;
				var requiredItem = (megaSpecies.requiredItems && megaSpecies.requiredItems[0]) || '';
				var stoneEquipped = toID(set.item) === toID(requiredItem);
				var stellarActive = !!group.stellarSpecies && stoneEquipped && toID(set.teraType) === 'stellar';
				var imgStyle = 'width:30px;height:30px;object-fit:contain; position: relative; top: -7px; right: 7px;display:block;opacity:' + (stoneEquipped ? '1' : '0.4') + ';';
				if (stellarActive) { imgStyle += 'animation:megaRainbowGlow 2s linear infinite;'; }
				buf += '<button type="button" class="mega" data-mega="' + megaSpecies.id + '" data-letter="' + group.letter + '" style="background:none;border:none;padding:0;cursor:pointer;width:20px;height:20px;margin-left:8px;position:relative;top:4px;">';
				buf += '<img src="' + Dex.resourcePrefix + 'sprites/misc/MegaSymbol' + group.letter + '.png" alt="' + megaSpecies.name + '" class="mega-icon-img" style="' + imgStyle + '" />';
				buf += '</button>';
			});
			buf += '</span>';
			return buf;
		},
		refreshMegaIcons: function (set, $scope) {
			set = set || this.curSet;
			if (!set) return;
			var species = this.curTeam.dex.species.get(set.species);
			var $target = $scope ? $scope.find('.mega-icons') : this.$('.mega-icons');
			$target.replaceWith(this.getMegaIconsHTML(set, species));
		},
		getUltraBurstSpecies: function (species) {
			var dex = this.curTeam.dex;
			var baseSpecies = species.baseSpecies ? dex.species.get(species.baseSpecies) : species;
			if (baseSpecies.name !== 'Necrozma') return null;
			var otherFormes = baseSpecies.otherFormes || [];
			for (var j = 0; j < otherFormes.length; j++) {
				var forme = dex.species.get(otherFormes[j]);
				if (forme.exists && forme.forme === 'Ultra') return forme;
			}
			return null;
		},
		getUltraBurstIconHTML: function (set, species) {
			var ultraSpecies = this.getUltraBurstSpecies(species);
			if (!ultraSpecies) return '<span class="ultraburst-icon"></span>';
			var imgStyle = 'width:30px;height:30px;object-fit:contain; position: relative; top: -5px; right: 5px;display:block;';
			var buf = '<span class="ultraburst-icon">';
			buf += '<button type="button" class="ultraburst" style="background:none;border:none;padding:0;cursor:pointer;width:20px;height:20px;margin-left:8px;position:relative;top:4px;">';
			buf += '<img src="' + Dex.resourcePrefix + 'sprites/misc/UltraBurstSymbol.png" alt="' + ultraSpecies.name + '" class="ultraburst-icon-img" style="' + imgStyle + '" />';
			buf += '</button>';
			buf += '</span>';
			return buf;
		},
		refreshUltraBurstIcon: function (set, $scope) {
			set = set || this.curSet;
			if (!set) return;
			var species = this.curTeam.dex.species.get(set.species);
			var $target = $scope ? $scope.find('.ultraburst-icon') : this.$('.ultraburst-icon');
			$target.replaceWith(this.getUltraBurstIconHTML(set, species));
		},
		// Regular (non-Mega) Tera-triggered forme changes: Terapagos (Terastal -> Stellar) and
		// Ogerpon (each mask -> its own -Tera forme). Mega+Stellar combo formes stay in the Mega
		// popup - this is only for Pokemon whose Tera Forme doesn't require Mega Evolving first.
		getTeraFormeSpecies: function (species) {
			var dex = this.curTeam.dex;
			var baseSpecies = species.baseSpecies ? dex.species.get(species.baseSpecies) : species;
			if (baseSpecies.name === 'Terapagos') { return dex.species.get('Terapagos-Stellar'); }
			if (baseSpecies.name === 'Ogerpon') {
				var otherFormes = baseSpecies.otherFormes || [];
				for (var j = 0; j < otherFormes.length; j++) {
					var forme = dex.species.get(otherFormes[j]);
					if (forme.exists && toID(forme.battleOnly || '') === toID(species.name) && /-Tera$/.test(forme.forme || '')) return forme;
				}
			}
			return null;
		},
		ensureTeraRainbowStyle: function () {
			if (document.getElementById('teraRainbowStyle')) return;
			var style = document.createElement('style');
			style.id = 'teraRainbowStyle';
			// Unlike the Mega icon's glow (which only needs to add a glow, since the outline is
			// baked into that sprite), this one must keep the icon's own outline drop-shadows present
			// at every keyframe too - animating `filter` replaces the whole property, so a keyframe
			// that only listed the glow would wipe out the outline while it plays.
			style.textContent =
				'@keyframes teraRainbowGlow {' +
				'0% { filter: drop-shadow(2px 0 0 #000) drop-shadow(-2px 0 0 #000) drop-shadow(0 2px 0 #000) drop-shadow(0 -2px 0 #000) drop-shadow(0 0 3px rgba(0,0,0,0.6)) drop-shadow(0 0 4px #ff4d4d) hue-rotate(0deg); }' +
				'100% { filter: drop-shadow(2px 0 0 #000) drop-shadow(-2px 0 0 #000) drop-shadow(0 2px 0 #000) drop-shadow(0 -2px 0 #000) drop-shadow(0 0 3px rgba(0,0,0,0.6)) drop-shadow(0 0 4px #ff4d4d) hue-rotate(360deg); }' +
				'}';
			document.head.appendChild(style);
		},
		getTeraFormeIconHTML: function (set, species) {
			var teraFormeSpecies = this.getTeraFormeSpecies(species);
			if (!teraFormeSpecies) return '<span class="teraforme-icon"></span>';
			this.ensureTeraRainbowStyle();
			var requiredTeraType = teraFormeSpecies.requiredTeraType || '';
			var conditionMet = !!requiredTeraType && toID(set.teraType || '') === toID(requiredTeraType);
			// TeraIcon.png has no baked-in contrast the way the MegaSymbol sprites do (a dark
			// outline drawn into the artwork itself) - simulate one here with layered drop-shadows
			// (a solid stroke, since a single shadow doesn't read well against light backgrounds),
			// plus a soft shadow behind it.
			var outlineFilter = 'drop-shadow(2px 0 0 #000) drop-shadow(-2px 0 0 #000) drop-shadow(0 2px 0 #000) drop-shadow(0 -2px 0 #000) drop-shadow(0 0 3px rgba(0,0,0,0.6))';
			var imgStyle = 'width:22px;height:22px;object-fit:contain; position: relative; top: -3px; display:block; opacity:' + (conditionMet ? '1' : '0.4') + '; filter:' + outlineFilter + ';';
			if (conditionMet) { imgStyle += 'animation:teraRainbowGlow 2s linear infinite;'; }
			var titleText = conditionMet ?
				BattleLog.escapeHTML(species.name) + ' will become ' + BattleLog.escapeHTML(teraFormeSpecies.name) + ' when Terastallized' :
				BattleLog.escapeHTML(species.name) + ' has a Tera Forme (needs ' + BattleLog.escapeHTML(requiredTeraType) + ' Tera type)';
			var buf = '<span class="teraforme-icon">';
			buf += '<button type="button" class="teraforme" style="background:none;border:none;padding:0;cursor:pointer;width:20px;height:20px;margin-left:8px;position:relative;top:4px;" title="' + titleText + '">';
			buf += '<img src="' + Dex.resourcePrefix + 'sprites/misc/TeraIcon.png" alt="' + BattleLog.escapeHTML(teraFormeSpecies.name) + '" class="teraforme-icon-img" style="' + imgStyle + '" />';
			buf += '</button>';
			buf += '</span>';
			return buf;
		},
		refreshTeraFormeIcon: function (set, $scope) {
			set = set || this.curSet;
			if (!set) return;
			var species = this.curTeam.dex.species.get(set.species);
			var $target = $scope ? $scope.find('.teraforme-icon') : this.$('.teraforme-icon');
			$target.replaceWith(this.getTeraFormeIconHTML(set, species));
		},
		//region Set Detail Form
		updateDetailsForm: function () {
			var buf = '';
			var set = this.curSet;
			var isLetsGo = this.curTeam.format.includes('letsgo');
			var isBDSP = this.curTeam.format.includes('bdsp');
			var isNatDex = this.curTeam.format.includes('nationaldex') || this.curTeam.format.includes('natdex');
			var isHackmons = this.curTeam.format.includes('hackmons') || this.curTeam.format.endsWith('bh');
			var species = this.curTeam.dex.species.get(set.species);
			if (!set) return;
			buf += '<div class="resultheader"><h3>Details</h3></div>';
			buf += '<form class="detailsform">';
			buf += '<div class="formrow"><label class="formlabel">Level:</label><div><input type="number" min="1" max="100" step="1" name="level" value="' + (typeof set.level === 'number' ? set.level : 100) + '" class="textbox inputform numform" /></div></div>';
			if (this.curTeam.gen > 1) {
				buf += '<div class="formrow"><label class="formlabel">Gender:</label><div>';
				if (species.gender && !isHackmons) {
					var genderTable = { 'M': "Male", 'F': "Female", 'N': "Genderless" };
					buf += genderTable[species.gender];
				} else {
					buf += '<label class="checkbox inline"><input type="radio" name="gender" value="M"' + (set.gender === 'M' ? ' checked' : '') + ' /> Male</label> ';
					buf += '<label class="checkbox inline"><input type="radio" name="gender" value="F"' + (set.gender === 'F' ? ' checked' : '') + ' /> Female</label> ';
					if (!isHackmons) { buf += '<label class="checkbox inline"><input type="radio" name="gender" value="N"' + (!set.gender ? ' checked' : '') + ' /> Random</label>'; } 
					else { buf += '<label class="checkbox inline"><input type="radio" name="gender" value="N"' + (set.gender === 'N' ? ' checked' : '') + ' /> Genderless</label>'; }
				}
				buf += '</div></div>';
				if (isLetsGo) { buf += '<div class="formrow"><label class="formlabel">Happiness:</label><div><input type="number" name="happiness" value="70" class="textbox inputform numform" /></div></div>'; } 
				else { if (this.curTeam.gen < 8 || isNatDex) buf += '<div class="formrow"><label class="formlabel">Happiness:</label><div><input type="number" min="0" max="255" step="1" name="happiness" value="' + (typeof set.happiness === 'number' ? set.happiness : 255) + '" class="textbox inputform numform" /></div></div>'; }
				buf += '<div class="formrow"><label class="formlabel">Colors:</label><div>';
				var appearance = set.appearance || (set.shiny ? 'shiny' : 'regular');
				buf += '<label class="checkbox inline"><input type="radio" name="shiny" value="dull"' + (appearance === 'dull' ? ' checked' : '') + ' /> Dull</label> ';
				buf += '<label class="checkbox inline"><input type="radio" name="shiny" value="regular"' + (appearance === 'regular' ? ' checked' : '') + ' /> Regular</label> ';
				buf += '<label class="checkbox inline"><input type="radio" name="shiny" value="shiny"' + (appearance === 'shiny' ? ' checked' : '') + ' /> Shiny</label>';
				buf += '</div></div>';
			}
			if (this.curTeam.gen === 9) {
				buf += '<div class="formrow"><label class="formlabel" title="Tera Type">Tera Type:</label><div>';
				buf += '<select name="teratype" class="button">';
				var types = Dex.types.all();
				var teraType = this.getEffectiveTeraType(set, species);
				for (var i = 0; i < types.length; i++) { buf += '<option value="' + types[i].name + '"' + (teraType === types[i].name ? ' selected="selected"' : '') + '>' + types[i].name + '</option>'; }
				buf += '</select></div></div>';
			}
			buf += '</form>';
			if (species.cosmeticFormes) { buf += '<button class="altform button">Change sprite</button>'; }
			this.$chart.html(buf);
		},
		detailsChange: function (e) {
			console.log('detailsChange called, target:', e.currentTarget.name, 'value:', e.currentTarget.value);
			e.preventDefault();
			e.stopPropagation();
			var set = this.curSet;
			var i = 0;
			var fieldName = e.currentTarget.name;
			if (!set) {
				i = +$(e.currentTarget).closest('li').attr('value');
				set = this.curSetList[i];
				console.log('Getting set from list, index:', i, 'set:', set);
				// Don't set curSet or update when editing level/happiness from team view. This prevents focusing the Pokemon field
			}
			if (!set) {
				console.log('No set found in detailsChange');
				return;
			}
			var species = this.curTeam.dex.species.get(set.species);
			var isLetsGo = this.curTeam.format.includes('letsgo');
			var isBDSP = this.curTeam.format.includes('bdsp');
			var isNatDex = this.curTeam.format.includes('nationaldex') || this.curTeam.format.includes('natdex');
			// level
			var $container = $(e.currentTarget).closest('li');
			console.log('Container found:', $container.length, 'Level input found:', $container.find('input[name=level]').length);
			var level = parseInt($container.find('input[name=level]').val(), 10);
			console.log('Level value:', level, 'from input:', $container.find('input[name=level]').val());
			if (!level || level < 1) return;   // ignore invalid input instead of forcing 100
			if (level > 100) level = 100;
			if (fieldName === 'level') { if (level !== 100 || set.level) set.level = level; }
			// happiness
			var happiness = parseInt($container.find('input[name=happiness]').val(), 10);
			if (isNaN(happiness) || happiness > 255 || happiness < 0) happiness = 255;
			set.happiness = happiness;
			if (set.happiness === 255) delete set.happiness;
			// appearance
			var appearance = $container.find('input[name=shiny]:checked').val();
			set.appearance = appearance === 'dull' || appearance === 'shiny' || appearance === 'regular' ? appearance : 'regular';
			if (set.appearance === 'shiny') set.shiny = true;
			else delete set.shiny;
			// gender
			var gender = $container.find('select[name=gender]').val() || $container.find('input[name=gender]:checked').val();
			if (gender === 'M' || gender === 'F') { set.gender = gender; } 
			else { delete set.gender; }
			// pokeball
			var pokeball = $container.find('select[name=pokeball]').val();
			if (pokeball && this.curTeam.dex.items.get(pokeball).isPokeball) { set.pokeball = pokeball; } 
			else { delete set.pokeball; }
			// HP type
			var hpType = $container.find('select[name=hptype]').val();
			if (Dex.types.isName(hpType)) { set.hpType = hpType; } 
			else { delete set.hpType; }
			// Tera type
			var teraType = $container.find('select[name=teratype]').val();
			if (Dex.types.isName(teraType) && teraType !== this.getEffectiveTeraType({}, species)) { set.teraType = teraType; }
			else { delete set.teraType; }
			// Size
			var size = $container.find('select[name=size]').val();
			if (size && ['XS', 'S', 'M', 'L', 'XL'].includes(size)) { 
				if (size !== 'M') set.size = size; 
				else delete set.size;
			} else { delete set.size; }
			// Update weight display when size changes
			if (fieldName === 'size') {
				var baseWeight = species.weightkg || 0;
				var scaleFactor = species.scaleFactor !== undefined ? species.scaleFactor : 0.1;
				var sizeTiers = 0;
				var selectedSize = size || 'M';
				if (selectedSize === 'XS') sizeTiers = -2;
				else if (selectedSize === 'S') sizeTiers = -1;
				else if (selectedSize === 'L') sizeTiers = 1;
				else if (selectedSize === 'XL') sizeTiers = 2;
				var modifiedWeight = baseWeight * (1 + (sizeTiers * scaleFactor));
				$container.find('.weight-display').text(modifiedWeight.toFixed(1) + ' kg');
			}
			// Only set curSet if we're already viewing a specific Pokemon. Don't set it when editing from team view to preserve focus behavior
			if (this.curSet) { this.curSet = set; }
			this.curSetList[i] = set;
			this.save();
			// Don't call this.update() - it causes re-rendering and focus issues
			// Instead, just update the details display
			// update details cell
			var buf = '';
			var GenderChart = {
				'M': 'Male',
				'F': 'Female',
				'N': '&mdash;'
			};
			buf += '<span class="detailcell detailcell-first"><label>Level</label>' + (set.level || 100) + '</span>';
			if (this.curTeam.gen > 1) {
				buf += '<span class="detailcell"><label>Gender</label>' + GenderChart[set.gender || 'N'] + '</span>';
				if (isLetsGo) { buf += '<span class="detailcell"><label>Happiness</label>70</span>'; }
				var appearance = set.appearance || (set.shiny ? 'shiny' : 'regular');
				buf += '<span class="detailcell"><label>Colors</label>' + (appearance === 'dull' ? 'Dull' : appearance === 'shiny' ? 'Shiny' : 'Regular') + '</span>';
				if (this.curTeam.gen === 9) { buf += '<span class="detailcell"><label>Tera Type</label>' + this.getEffectiveTeraType(set, species) + '</span>'; }
			}
			this.$('button[name=details]').html(buf);
			this.save();
			var $li = $container;
			var $setchart = $li.find('.setchart');
			$setchart.attr('style', this.getScaledTeambuilderSpriteStyle(set));
		},
		altForm: function (e) {
			e.preventDefault();
			e.stopPropagation();
			var set, i;
			if (this.curSet) { // focused (set) view
				set = this.curSet;
				i = this.curSetLoc;
			} else { // team list view
				i = +$(e.currentTarget).closest('li').attr('value');
				set = this.curSetList[i];
			}
			if (!set) return;
			app.addPopup(FormePopup, {curSet: set, index: i, room: this});
		},
		formeToggleSelect: function (e) {
			e.preventDefault();
			e.stopPropagation();
			var set, i;
			if (this.curSet) {
				set = this.curSet;
				i = this.curSetLoc;
			} else {
				i = +$(e.currentTarget).closest('li').attr('value');
				set = this.curSetList[i];
			}
			if (!set) return;
			app.addPopup(FormePopup, { curSet: set, index: i, room: this });
		},
		teraTypeSelect: function (e) {
			var set, i;
			if (this.curSet) {
				set = this.curSet;
				i = this.curSetLoc;
			} else {
				i = +$(e.currentTarget).closest('li').attr('value');
				set = this.curSetList[i];
			}
			if (!set) return;
			app.addPopup(TeraTypePopup, { curSet: set, index: i, room: this });
		},
		typeChartSelect: function (e) {
			var set, i;
			if (this.curSet) {
				set = this.curSet;
				i = this.curSetLoc;
			} else {
				i = +$(e.currentTarget).closest('li').attr('value');
				set = this.curSetList[i];
			}
			if (!set) return;
			var species = this.curTeam.dex.species.get(set.species);
			app.addPopup(TypePopup, { curSet: set, index: i, room: this, species: species });
		},
		megaSelect: function (e) {
			var set, i;
			if (this.curSet) {
				set = this.curSet;
				i = this.curSetLoc;
			} else {
				i = +$(e.currentTarget).closest('li').attr('value');
				set = this.curSetList[i];
			}
			if (!set) return;
			var species = this.curTeam.dex.species.get(set.species);
			var groups = this.getMegaFormeGroups(species);
			app.addPopup(MegaPopup, { curSet: set, index: i, room: this, species: species, groups: groups, });
		},
		// Equips a self-inflicted Aura's triggering move (see MOVE_AURA_TRIGGERS) into the first
		// empty move slot, since the Aura is a side effect of using the move rather than a choice
		// made in the ability set - mirrors InfusibleMovePopup.selectMove's minimal grant pattern
		// (direct slot assignment, no move-search chooseMove/unChooseMove bookkeeping) since this is
		// the same kind of "grant a move from outside the move-search chart" action.
		auraMoveSelect: function (e) {
			var set, i;
			if (this.curSet) {
				set = this.curSet;
				i = this.curSetLoc;
			} else {
				i = +$(e.currentTarget).closest('li').attr('value');
				set = this.curSetList[i];
			}
			if (!set) return;
			var moveName = $(e.currentTarget).attr('data-aura-move');
			var move = this.curTeam.dex.moves.get(moveName);
			if (!move.exists) return;
			if (!set.moves) set.moves = ['', '', '', ''];
			if (set.moves.indexOf(move.name) !== -1) return;
			var moveSlotIndex = -1;
			for (var idx = 0; idx < 4; idx++) { if (!set.moves[idx]) { moveSlotIndex = idx; break; } }
			if (moveSlotIndex === -1) return;
			set.moves[moveSlotIndex] = move.name;
			this.save();
			if (this.curSet === set) {
				this.$('input[name=move' + (moveSlotIndex + 1) + ']').val(move.name);
				this.updateAbilitySetsForm();
			}
		},
		// Equips a self-inflicted Aura's triggering ability (see ABILITY_AURA_TRIGGERS) by selecting
		// whichever ability-set (1 = ability slots 0/1, 2 = slots H/S) contains that ability - the
		// same set1/set2 + abilitySet mechanism abilitySetToggle/applySetNum use, kept unchanged if
		// the currently-selected set already contains the ability (including the edge case where
		// both sets happen to contain it).
		auraAbilitySelect: function (e) {
			var set, i;
			if (this.curSet) {
				set = this.curSet;
				i = this.curSetLoc;
			} else {
				i = +$(e.currentTarget).closest('li').attr('value');
				set = this.curSetList[i];
			}
			if (!set) return;
			var abilityId = $(e.currentTarget).attr('data-aura-ability');
			var dex = this.curTeam.dex;
			var species = dex.species.get(set.species);
			var abilTable = (species && species.abilities) || {};
			var set1 = [abilTable['0'], abilTable['1']].filter(Boolean);
			var set2 = [abilTable['H'], abilTable['S']].filter(Boolean);
			var inSet1 = set1.some(function (n) { return toID(n) === abilityId; });
			var inSet2 = set2.some(function (n) { return toID(n) === abilityId; });
			if (!inSet1 && !inSet2) return;
			var targetSet;
			if (inSet1 && inSet2) { targetSet = (set.abilitySet === 2) ? 2 : 1; }
			else { targetSet = inSet1 ? 1 : 2; }
			if (set.abilitySet === targetSet) return;
			var chosen = (targetSet === 2 ? set2 : set1);
			set.abilitySet = targetSet;
			set.ability = chosen[0] || '';
			set.ability2 = chosen[1] || '';
			this.save();
			if (this.curSet === set) {
				this.$('input[name=ability]').val(set.ability);
				this.$('input[name=ability2]').val(set.ability2);
				this.$('input[name=abilitySet]').val('' + targetSet);
				this.$('button[name=abilitySetToggle]').text('' + targetSet);
				this.updateAbilitySetsForm();
			}
		},
		ultraBurstSelect: function (e) {
			var set, i;
			if (this.curSet) {
				set = this.curSet;
				i = this.curSetLoc;
			} else {
				i = +$(e.currentTarget).closest('li').attr('value');
				set = this.curSetList[i];
			}
			if (!set) return;
			var species = this.curTeam.dex.species.get(set.species);
			var ultraSpecies = this.getUltraBurstSpecies(species);
			if (!ultraSpecies) return;
			app.addPopup(UltraBurstPopup, { curSet: set, room: this, species: species, ultraSpecies: ultraSpecies, });
		},
		teraFormeSelect: function (e) {
			var set, i;
			if (this.curSet) {
				set = this.curSet;
				i = this.curSetLoc;
			} else {
				i = +$(e.currentTarget).closest('li').attr('value');
				set = this.curSetList[i];
			}
			if (!set) return;
			var species = this.curTeam.dex.species.get(set.species);
			var teraFormeSpecies = this.getTeraFormeSpecies(species);
			if (!teraFormeSpecies) return;
			app.addPopup(TeraFormePopup, { curSet: set, index: i, room: this, species: species, teraFormeSpecies: teraFormeSpecies, });
		},
		infusionSelect: function (e) {
			var set, i;
			if (this.curSet) {
				set = this.curSet;
				i = this.curSetLoc;
			} else {
				i = +$(e.currentTarget).closest('li').attr('value');
				set = this.curSetList[i];
			}
			if (!set) return;
			var slot = +$(e.currentTarget).data('slot');
			app.addPopup(InfusionPopup,{ curSet: set, index:i, room:this, slot:slot });
		},
		affinityFlagClick: function (e) {
			e.preventDefault();
			e.stopPropagation();
			var flagId = $(e.currentTarget).data('flag');
			if (!flagId) return;
			this.filterMovesByFlag(flagId);
		},
		aversionFlagClick: function (e) {
			e.preventDefault();
			e.stopPropagation();
			var flagId = $(e.currentTarget).data('flag');
			if (!flagId) return;
			this.filterMovesByFlag(flagId);
		},
		filterMovesByFlag: function (flagId) { 
			var $moveInput = null;
			for (var i = 1; i <= 4; i++) {
				var $input = this.$('input[name=move' + i + ']');
				if (!$input.val() || $input.val().trim() === '') {
					$moveInput = $input;
					break;
				}
			}
			if (!$moveInput) { $moveInput = this.$('input[name=move' + (this.slot + 1) + ']'); }
			$moveInput.focus();
			var self = this;
			setTimeout(function () {
				if (self.search.engine.filters) {
					var newFilters = [];
					for (var i = 0; i < self.search.engine.filters.length; i++) { if (self.search.engine.filters[i][0] !== 'flag') { newFilters.push(self.search.engine.filters[i]); } }
					self.search.engine.filters = newFilters;
					self.search.filters = newFilters;
				}
				self.search.engine.addFilter(['flag', flagId]);
				self.search.filters = self.search.engine.filters;
				self.search.find('');
			}, 50);
		},
		//region Set Charts
		chartTypes: {
			pokemon: 'pokemon',
			item: 'item',
			itemclass: 'itemclass',
			ability: 'ability',
			ability2: 'ability',
			move1: 'move',
			move2: 'move',
			move3: 'move',
			move4: 'move',
			stats: 'stats',
			details: 'details',
			teraType: 'type'
		},
		chartClick: function (e) {
			console.log('[CHART CLICK] Starting, target:', e.currentTarget);
			if (this.search.addFilter(e.currentTarget)) {
				var curChart = this.$('input[name=' + this.curChartName + ']');
				if (this.search.q) curChart.val('');
				curChart.select();
				this.search.find('');
				return;
			}
			var entry = $(e.currentTarget).data('entry');
			var val = entry.slice(entry.indexOf("|") + 1);
			console.log('[CHART CLICK] Entry:', entry, 'Val:', val);
			var slot = $(e.currentTarget).data('slot');
			console.log('[CHART CLICK] Slot:', slot);
			if (entry && entry.slice(0, 8) === 'ability|') {
				var abilitySetClicked = $(e.currentTarget).data('abilityset');
				var format = (this.curTeam && this.curTeam.format) || '';
				var isISL = (format.includes('indigostarstorm') || format.toLowerCase().includes('isl'));
				if (isISL && abilitySetClicked) {
					var setNum = Number(abilitySetClicked) || 1;
					var dex = this.curTeam.dex;
					var species = dex.species.get(this.curSet.species);
					var abilTable = (species && species.abilities) || {};
					function cleanAbilityName(x) {
						if (!x) return '';
						if (typeof x !== 'string') return '';
						if (x === 'None') return '';
						return x;
					}
					var set1 = [cleanAbilityName(abilTable['0']), cleanAbilityName(abilTable['1'])].filter(Boolean);
					var set2 = [cleanAbilityName(abilTable['H']), cleanAbilityName(abilTable['S'])].filter(Boolean);
					if (!set2.length) setNum = 1; // If set 2 doesn't exist, force set 1
					var chosen = (setNum === 2 ? set2 : set1);
					this.curSet.abilitySet = setNum;
					this.curSet.ability = chosen[0] || '';
					this.curSet.ability2 = chosen[1] || '';
					// Sync inputs
					this.$('input[name=ability]').val(this.curSet.ability);
					this.$('input[name=ability2]').val(this.curSet.ability2);
					this.$('button[name=abilitySetToggle]').text('' + setNum);
					this.curTeam.iconCache = '!';
					this.updateAbilitySetsForm();
					this.refreshGuardActionForAbility();
					this.save();
					return;
				}
			}
			if (this.curChartType === 'move' && e.currentTarget.className === 'cur') {
				// clicked a move, remove it if we already have it
				var moves = [];
				for (var i = 0; i < this.curSet.moves.length; i++) {
					var curVal = this.curSet.moves[i];
					if (curVal === val) {
						this.unChooseMove(curVal);
						delete this.search.cur[toID(val)];
					} else if (curVal) { moves.push(curVal); }
				}
				if (moves.length < this.curSet.moves.length) {
					this.$('input[name=move' + (this.slot + 1) + ']').val(moves[0] || '');
					this.$('input[name=move2]').val(moves[1] || '');
					this.$('input[name=move3]').val(moves[2] || '');
					this.$('input[name=move4]').val(moves[3] || '');
					this.$('input[name=move' + Math.min(moves.length + 1, 4) + ']').focus();
					this.curSet.moves = moves;
					this.search.find('');
					return;
				}
			}
			this.chartSet(val, true);
		},
		chartKeydown: function (e) {
			var modifier = (e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || e.cmdKey);
			if (e.keyCode === 13 || (e.keyCode === 9 && !modifier)) { // enter/tab
				if (!(this.curChartType in this.searchChartTypes)) return;
				this.updateChart();
				var $firstResult = this.$chart.find('a.hover');
				e.stopPropagation();
				e.preventDefault();
				if (!$firstResult.length) { 
					this.chartChange(e, true);
					return;
				}

				if (this.search.addFilter($firstResult[0])) {
					$(e.currentTarget).val('').select();
					this.search.find('');
					return;
				}
				var entry = $firstResult.data('entry');
				var val = entry.slice(entry.indexOf("|") + 1);
				this.chartSet(val, true);
			} else if (e.keyCode === 38) { // up
				e.preventDefault();
				e.stopPropagation();
				var $active = this.$chart.find('a.hover');
				if (!$active.length) return this.$chart.find('a').first().addClass('hover');
				var $li = $active.parent().prev();
				while ($li[0] && $li[0].firstChild.tagName !== 'A') $li = $li.prev();
				if ($li[0] && $li.children()[0]) {
					$active.removeClass('hover');
					$active = $li.children();
					$active.addClass('hover');
				}
			} else if (e.keyCode === 40) { // down
				e.preventDefault();
				e.stopPropagation();
				var $active = this.$chart.find('a.hover');
				if (!$active.length) return this.$chart.find('a').first().addClass('hover');
				var $li = $active.parent().next();
				while ($li[0] && $li[0].firstChild.tagName !== 'A') $li = $li.next();
				if ($li[0] && $li.children()[0]) {
					$active.removeClass('hover');
					$active = $li.children();
					$active.addClass('hover');
				}
			} else if (e.keyCode === 27 || e.keyCode === 8) { if (!e.currentTarget.value && this.search.removeFilter()) { this.search.find(''); } // esc, backspace
			} else if (e.keyCode === 188) {
				var $firstResult = this.$chart.find('a').first();
				if (!this.search.q) return;
				if (this.search.addFilter($firstResult[0])) {
					e.preventDefault();
					e.stopPropagation();
					$(e.currentTarget).val('').select();
					this.search.find('');
				}
			}
		},
		chartKeyup: function () { this.updateChart(); },
		chartFocus: function (e) {
			var $target = $(e.currentTarget);
			var name = e.currentTarget.name;
			// Only allow focus for pokemon, item, ability, and move fields
			if (name !== 'pokemon' && name !== 'item' && name !== 'ability' && name !== 'ability2' && name !== 'move1' && name !== 'move2' && name !== 'move3' && name !== 'move4' && name !== 'itemclass') { return; }
			var type = this.chartTypes[name];
			var wasIncomplete = false;
			if ($target.hasClass('incomplete')) {
				wasIncomplete = true;
				$target.removeClass('incomplete');
			}
			if (!this.curSet) {
				var i = +$target.closest('li').prop('value');
				this.curSet = this.curSetList[i];
				this.curSetLoc = i;
				this.update();
				if (type === 'stats' || type === 'details') { this.$('button[name=' + name + ']').click(); } 
				else { this.$('input[name=' + name + ']').select(); }
				return;
			}
			this.curChartName = name;
			this.curChartType = type;
			this.updateChart(false, wasIncomplete);
			this.lastBlur = null;
		},
		chartChange: function (e, selectNext) {
			var name = e.currentTarget.name;
			if (this.curChartName !== name) return;
			this.lastBlur = { name: name, value: e.currentTarget.value, filtered: !!(this.search && this.search.q) }; // lets a same-field refocus restore the filtered list
			// Clear qName on blur to force refresh when refocusing
			this.search.qName = null;
			var id = toID(e.currentTarget.value);
			if (id in BattleAliases) id = toID(BattleAliases[id]);
			var val = '';
			var format = this.curTeam.format;
			switch (name) {
			case 'pokemon': val = (id in BattlePokedex ? this.curTeam.dex.species.get(e.currentTarget.value).name : '');
				break;
			case 'ability':
			case 'ability2':
				if (id in BattleItems && format && format.endsWith("dualwielding")) { val = BattleItems[id].name; } 
				else if (id in BattleMovedex && format && format.endsWith("trademarked")) { val = BattleMovedex[id].name; } 
				else { val = (id in BattleAbilities ? BattleAbilities[id].name : ''); }
				break;
			case 'item':
				if (id in BattleMovedex && format && format.endsWith("fortemons")) { val = BattleMovedex[id].name; } 
				else if (id in BattleAbilities && format && format.endsWith("multibility")) { val = BattleAbilities[id].name; } 
				else { val = (id ? this.curTeam.dex.items.get(id).name : ''); }
				break;
			case 'move1': case 'move2': case 'move3': case 'move4':
				if (id in BattlePokedex && format && format.endsWith("pokemoves")) { val = BattlePokedex[id].name; } 
				else { val = (id ? this.curTeam.dex.moves.get(id).name : ''); }
				break;
			}
			if (!val) { 
				if (name === 'pokemon' || name === 'ability' || id) { 
					$(e.currentTarget).addClass('incomplete');
					return;
				}
			}
			this.chartSet(val, selectNext);
		},
		searchChange: function (e) {
			var DEBOUNCE_THRESHOLD_TEAMS = 500;
			var searchVal = e.currentTarget.value;
			var self = this;
			function updateTeamList() { // 91 for right CMD / 93 for left CMD / 17 for CTL
				if (e.keyCode !== 91 && e.keyCode !== 93 && e.keyCode !== 17) { self.curSearchVal = searchVal; }
				self.updateTeamList();
			}
			// If the user has a lot of teams, search is debounced to ensure this isn't called too frequently while typing
			if (Storage.teams.length > DEBOUNCE_THRESHOLD_TEAMS) {
				if (this.searchTimeout) clearTimeout(this.searchTimeout);
				this.searchTimeout = setTimeout(updateTeamList, 400);
			} else updateTeamList();
		},
		chartSetCustom: function (val) { val = toID(val); },
		chartSet: function (val, selectNext) {
			var inputName = this.curChartName;
			var input = this.$('input[name=' + inputName + ']');
			if (this.chartSetCustom(input.val())) return;
			// Normalize IDs -> display names (vanilla behavior)
			// Some callers pass IDs (e.g. "covertcloak"), but the textbox should show names ("Covert Cloak").
			var format = this.curTeam && this.curTeam.format || '';
			var id = toID(val);
			if (inputName === 'pokemon') { if (id in BattlePokedex) val = this.curTeam.dex.species.get(id).name; } 
			else if (inputName === 'item') {
				// Handle special formats (mirrors chartChange behavior)
				if (id in BattleMovedex && format && format.endsWith("fortemons")) val = BattleMovedex[id].name;
				else if (id in BattleAbilities && format && format.endsWith("multibility")) val = BattleAbilities[id].name;
				else if (inputName.startsWith('move')) {
					if (id in BattlePokedex && format && format.endsWith("pokemoves")) val = this.curTeam.dex.species.get(id).name;
					else val = this.curTeam.dex.moves.get(id).name;
				}
			}
			else if (inputName === 'ability' || inputName === 'ability2') {
				if (id in BattleItems && format && format.endsWith("dualwielding")) val = BattleItems[id].name;
				else if (id in BattleMovedex && format && format.endsWith("trademarked")) val = BattleMovedex[id].name;
				else if (id in BattleAbilities) val = BattleAbilities[id].name;
			}
			input.val(val);
			input.removeClass('incomplete');
			if (inputName === 'ability' || inputName === 'ability2') {
				this.$('input[name=ability]').removeClass('incomplete');
				this.$('input[name=ability2]').removeClass('incomplete');
			}
			switch (inputName) {
			case 'pokemon': this.setPokemon(val, selectNext);
				break;
			case 'item':
				this.curSet.item = val;
				this.updatePokemonSprite();
				this.refreshMegaIcons();
				this.refreshUltraBurstIcon();
				this.refreshTeraFormeIcon();
				this.refreshGuardActionForAbility();
				if (selectNext) this.$(this.$('input[name=ability]').length ? 'input[name=ability]' : 'input[name=move' + (this.slot + 1) + ']').select();
				break;
			case 'ability':
				this.curSet.ability = val;
				this.curTeam.iconCache = '!';
				this.refreshGuardActionForAbility();
				if (selectNext) this.$('input[name=move' + (this.slot + 1) + ']').select();
				break;
			case 'ability2':
				this.curSet.ability2 = val;
				this.curTeam.iconCache = '!';
				this.refreshGuardActionForAbility();
				if (selectNext) this.$('input[name=move' + (this.slot + 1) + ']').select();
				break;
			case 'guardAction':
				this.curSet.guardAction = val;
				this.curTeam.iconCache = '!';
				this.updateGuardActionForm();
				if (selectNext) {
					this.stats();
					this.$('button.setstats').focus();
				}
				break;
			case 'move1':
				this.unChooseMove(this.curSet.moves[0]);
				this.curSet.moves[0] = val;
				this.chooseMove(val);
				if (selectNext) this.$('input[name=move2]').select();
				break;
			case 'move2':
				if (!this.curSet.moves[0]) this.curSet.moves[0] = '';
				this.unChooseMove(this.curSet.moves[1]);
				this.curSet.moves[1] = val;
				this.chooseMove(val);
				if (selectNext) this.$('input[name=move3]').select();
				break;
			case 'move3':
				if (!this.curSet.moves[0]) this.curSet.moves[0] = '';
				if (!this.curSet.moves[1]) this.curSet.moves[1] = '';
				this.unChooseMove(this.curSet.moves[2]);
				this.curSet.moves[2] = val;
				this.chooseMove(val);
				if (selectNext) this.$('input[name=move4]').select();
				break;
			case 'move4':
				if (!this.curSet.moves[0]) this.curSet.moves[0] = '';
				if (!this.curSet.moves[1]) this.curSet.moves[1] = '';
				if (!this.curSet.moves[2]) this.curSet.moves[2] = '';
				this.unChooseMove(this.curSet.moves[3]);
				this.curSet.moves[3] = val;
				this.chooseMove(val);
				if (selectNext) {
					this.curChartName = 'guardAction';
					this.curChartType = 'guardAction';
					this.updateChart();
					this.$('button[name=guardActionButton]').focus();
				}
				break;
			}
			if (inputName.indexOf('move') === 0) { this.refreshInfusionIcons(this.curSetLoc); }
			this.save();
		},
		unChooseMove: function (moveName) {
			var set = this.curSet;
			if (!moveName || !set || this.curTeam.format === 'gen7hiddentype') return;
			if (moveName.substr(0, 13) === 'Hidden Power ') {
				if (set.ivs) { for (var i in set.ivs) {
						if (set.ivs[i] === 30) set.ivs[i] = 31;
						if (set.ivs[i] <= 3) set.ivs[i] = 0;
					}
				}
			}
			var resetSpeed = false;
			if (moveName === 'Gyro Ball') { resetSpeed = true; }
			this.chooseMove('', resetSpeed);
		},
		chooseMove: function (moveName, resetSpeed) {
			var set = this.curSet;
			if (!set) return;
			var gen = this.curTeam.gen;
			var minSpe;
			if (resetSpeed) minSpe = false;
			else if (moveName === 'Return') { this.curSet.happiness = 255; } 
			else if (moveName === 'Frustration') { this.curSet.happiness = 0; } 
			else if (moveName === 'Gyro Ball') { minSpe = true; }
			// only available through an event with 31 Spe IVs
			if (set.species.startsWith('Terapagos')) minSpe = false;
			if (this.curTeam.format === 'gen7hiddentype') return;
			var minAtk = true;
			// only available through an event with 31 Atk IVs
			if (set.ability === 'Battle Bond' || ['Koraidon', 'Miraidon', 'Gimmighoul-Roaming'].includes(set.species)) minAtk = false;
			var hpModulo = (this.curTeam.gen >= 6 ? 2 : 4);
			var hasHiddenPower = false;
			var moves = set.moves;
			for (var i = 0; i < moves.length; ++i) {
				if (!moves[i]) continue;
				if (moves[i].substr(0, 13) === 'Hidden Power ') hasHiddenPower = true;
				var move = this.curTeam.dex.moves.get(moves[i]);
				if (move.id === 'transform') {
					hasHiddenPower = true; // A Pokemon with Transform can copy another Pokemon that knows Hidden Power
					var hasMoveBesidesTransform = false;
					for (var j = 0; j < moves.length; ++j) { if (j !== i && moves[j]) {
							hasMoveBesidesTransform = true;
							break;
						}
					}
					if (!hasMoveBesidesTransform) minAtk = false;
				} else if (move.category === 'Physical' && !move.damage && !move.ohko && !['foulplay', 'endeavor', 'counter', 'bodypress', 'seismictoss', 'bide', 'metalburst', 'superfang'].includes(move.id) && !(this.curTeam.gen < 8 && move.id === 'rapidspin')) { minAtk = false; } 
				else if (['metronome', 'assist', 'copycat', 'mefirst', 'photongeyser', 'shellsidearm', 'terablast'].includes(move.id) || (this.curTeam.gen === 5 && move.id === 'naturepower')) { minAtk = false; }
				if (minSpe === false && moveName === 'Gyro Ball') { minSpe = undefined; }
			}
			if (!set.ivs) {
				if (minSpe === undefined && (!minAtk || gen < 3)) return;
				set.ivs = {};
			}
			if (!set.ivs['spe'] && set.ivs['spe'] !== 0) set.ivs['spe'] = 31;
			if (minSpe) { set.ivs['spe'] = (hasHiddenPower ? set.ivs['spe'] % hpModulo : 0); } // min Spe
			else if (minSpe === false) { set.ivs['spe'] = (hasHiddenPower ? 30 + (set.ivs['spe'] % 2) : 31); } // max Spe
			if (!set.ivs['atk'] && set.ivs['atk'] !== 0) set.ivs['atk'] = 31;
			if (minAtk) { 
				if (['Gouging Fire', 'Iron Boulder', 'Iron Crown', 'Raging Bolt'].includes(set.species)) { set.ivs['atk'] = 20; }
				else if (set.species.startsWith('Terapagos')) { set.ivs['atk'] = 15; } 
				else { set.ivs['atk'] = (hasHiddenPower ? set.ivs['atk'] % hpModulo : 0); }
			} else { set.ivs['atk'] = (hasHiddenPower ? 30 + (set.ivs['atk'] % 2) : 31); } // max Atk
		},
		getISLTeambuilderLevel: function (formatid) {
			formatid = toID(formatid);
			// only handle ISL formats
			if (!formatid.includes('isl') && !formatid.includes('indigostarstorm')) return 100;
			// Each ISL Regulation's actual name is "ISL Regulation Set <Greek letter> [<English name>]"
			// (config/formats.ts) - toID() strips the Greek letter (non a-z0-9) but keeps the bracketed
			// English name, so e.g. "ISL Regulation Set α [Alpha]" becomes
			// "islregulationsetalpha". Matched against that English name rather than any invented
			// format id, since these don't have explicit ids or a client-side teambuilderLevel field.
			if (formatid.includes('alpha')) return 20; // Reg α
			if (formatid.includes('delta')) return 30; // Reg Δ
			if (formatid.includes('iota')) return 40; // Reg ι
			if (formatid.includes('beta')) return 50; // Reg β
			if (formatid.includes('zeta')) return 60; // Reg ζ
			if (formatid.includes('gamma')) return 70; // Reg γ
			if (formatid.includes('theta')) return 80; // Reg Θ
			if (formatid.includes('epsilon')) return 90; // Reg ε
			// λ/ψ/ν/φ (lambda/psi/nu/phi) and anything else default to 100
			return 100;
		},
		setPokemon: function (val, selectNext) {
			var set = this.curSet;
			var species = this.curTeam.dex.species.get(val);
			var isHackmons = !!(this.curTeam && this.curTeam.format && (this.curTeam.format.includes('hackmons') || this.curTeam.format.endsWith('bh')));
			var megaRequiredItem = '';
			if (species.exists && toID(species.baseSpecies || species.name) === 'terapagos') {
				// Terapagos never actually battles in its base forme - Tera Shift makes it present as
				// Terapagos-Terastal instantly on switch-in - so that's the only forme worth configuring
				// here; Terapagos-Stellar is reached later by Terastallizing from Terastal, not by
				// picking it directly from Dex.
				species = this.curTeam.dex.species.get('Terapagos-Terastal');
				val = species.name;
			} else if (species.exists && species.battleOnly && species.battleOnly === species.baseSpecies) {
				// Picking a Mega/Primal forme directly (e.g. from Dex search) should equip the base
				// species + its required stone/orb, not switch the set's species to the battle-only forme.
				megaRequiredItem = species.requiredItems[0] || '';
				species = this.curTeam.dex.species.get(species.baseSpecies);
				val = species.name;
			}
			if (!species.exists || set.species === species.name) {
				if (!isHackmons && megaRequiredItem) set.item = megaRequiredItem;
				if (selectNext) this.$('input[name=item]').select();
				return;
			}
			set.name = "";
			set.species = val;
			if (set.level) delete set.level;
			if (this.curTeam && this.curTeam.format) {
				var baseFormat = toID(this.curTeam.format);
				var baseFormatNoGen = baseFormat;
				if (baseFormatNoGen.substr(0, 3) === 'gen') baseFormatNoGen = baseFormatNoGen.substr(4);
				if (baseFormatNoGen.substr(0, 4) === 'bdsp') baseFormatNoGen = baseFormatNoGen.substr(4);
				if (baseFormatNoGen.substr(0, 8) === 'pokebank') baseFormatNoGen = baseFormatNoGen.substr(8);
				if (baseFormatNoGen.substr(0, 6) === 'natdex') baseFormatNoGen = baseFormatNoGen.substr(6);
				if (baseFormatNoGen.substr(0, 11) === 'nationaldex') baseFormatNoGen = baseFormatNoGen.substr(11);
				if (baseFormatNoGen.substr(-5) === 'draft') baseFormatNoGen = baseFormatNoGen.substr(0, baseFormatNoGen.length - 5);
				if (!baseFormatNoGen) baseFormatNoGen = 'ou';
				var format = window.BattleFormats && BattleFormats[baseFormatNoGen];
				if (this.curTeam && this.curTeam.format) {
				if (baseFormat.substr(0, 10) === 'battlespot' && baseFormat.substr(0, 19) !== 'battlespotspecial13' || baseFormat.substr(0, 3) === 'vgc' || baseFormat.substr(0, 14) === 'battlefestival') set.level = 50;
				if (baseFormatNoGen.startsWith('lc') || baseFormatNoGen.endsWith('lc')) set.level = 5;
				// ISL formats: we don't have BattleFormats entries client-side, so derive from the format id
				if (baseFormatNoGen.startsWith('isl')) set.level = this.getISLTeambuilderLevel(this.curTeam.format);
				if (baseFormat.substr(0, 19) === 'battlespotspecial17') set.level = 1;
				if (format && format.teambuilderLevel) { set.level = format.teambuilderLevel; }
				}
			}
			if (set.gender) delete set.gender;
			if (species.gender && species.gender !== 'N') set.gender = species.gender;
			if (set.happiness) delete set.happiness;
			if (set.shiny) delete set.shiny;
			if (set.appearance) delete set.appearance;
			if (set.teraType) delete set.teraType;
			if (!isHackmons && species.requiredItems.length === 1) { set.item = species.requiredItems[0]; }
			else if (!isHackmons && megaRequiredItem) { set.item = megaRequiredItem; }
			else { set.item = ''; }
			set.abilitySet = 1;
			set.ability = species.abilities['0'];
			set.ability2 = species.abilities['1'] || '';
			set.moves = [];
			set.jvs = {};
			set.ivs = {};
			set.nature = '';
			this.updateSetTop();
			// ISL: ability boxes should behave like pickers only (no typing)
			var formatid = (this.curTeam && this.curTeam.format) || '';
			var isISL = formatid.includes('indigostarstorm') || toID(formatid).includes('isl');
			var $abil1 = this.$('input[name=ability]');
			var $abil2 = this.$('input[name=ability2]');
			$abil1.add($abil2).off('.islreadonly');
			if (isISL) {
			// readonly keeps click/focus behavior (so chart/search still opens), but prevents typing
			$abil1.add($abil2)
				.prop('readonly', true)
				.attr('autocomplete', 'off')
				.on('keydown.islreadonly paste.islreadonly drop.islreadonly', function (e) {
				e.preventDefault();
				});
			} 
			else { $abil1.add($abil2).prop('readonly', false); } // restore normal behavior outside ISL
			if (selectNext) this.$(set.item || !this.$('input[name=item]').length ? (this.$('input[name=ability]').length ? 'input[name=ability]' : 'input[name=move' + (this.slot + 1) + ']') : 'input[name=item]').select();
		},
		//region Stat Calculator
		getStat: function (stat, set, jvOverride, natureOverride) { // JVs replace EV/IV system
			if (!set) set = this.curSet;
			if (!set) return 0;
			if (!set.jvs) set.jvs = {};
			var species = this.curTeam.dex.species.get(set.species);
			if (!species.exists) return 0;
			if (!set.level) set.level = 100;
			var jv = set.jvs[stat];
			if (jvOverride !== undefined) jv = jvOverride;
			if (jv === undefined) jv = 0;
			jv = Math.max(0, Math.min(64, jv | 0));
			var nature = BattleNatures[set.nature] || {};
			var natureMult = natureOverride || (nature.plus === stat ? 1.1 : nature.minus === stat ? 0.9 : 1);
			return indigoStat(stat, species.baseStats[stat], set.level, jv, natureMult);
		},
		// initialization
		getGen: function (format) {
			format = '' + format;
			if (!format) return 7;
			if (format.substr(0, 3) !== 'gen') return 6;
			return parseInt(format.substr(3, 1), 10) || 6;
		}
	});
	//region Move Set, Delete Folder & Fill Box Popups
	var MoveSetPopup = exports.MoveSetPopup = Popup.extend({
		initialize: function (data) {
			var buf = '<ul class="popupmenu">';
			this.i = data.i;
			this.team = data.team;
			for (var i = 0; i < data.team.length; i++) {
				var set = data.team[i];
				if (i !== data.i && i !== data.i + 1) { buf += '<li><button name="moveHere" value="' + i + '" class="option"><i class="fa fa-arrow-right"></i> Move here</button></li>'; }
				buf += '<li' + (i === data.i ? ' style="opacity:.3"' : ' style="opacity:.6"') + '><span class="picon" style="display:inline-block;vertical-align:middle;' + Dex.getPokemonIcon(set) + '"></span> ' + BattleLog.escapeHTML(set.name || set.species) + '</li>';
			}
			if (i !== data.i && i !== data.i + 1) { buf += '<li><button name="moveHere" value="' + i + '" class="option"><i class="fa fa-arrow-right"></i> Move here</button></li>'; }
			buf += '</ul>';
			this.$el.html(buf);
		},
		moveHere: function (i) {
			this.close();
			i = +i;
			var movedSet = this.team.splice(this.i, 1)[0];
			if (i > this.i) i--;
			this.team.splice(i, 0, movedSet);
			app.rooms['teambuilder'].save();
			if (app.rooms['teambuilder'].curSet) {
				app.rooms['teambuilder'].curSetLoc = i;
				app.rooms['teambuilder'].update();
				app.rooms['teambuilder'].updateChart();
			} else { app.rooms['teambuilder'].update(); }
		}
	});
	// Pick the folder a team lives in; shows which one it's in now
	var TeamFolderPopup = this.TeamFolderPopup = Popup.extend({
		type: 'semimodal',
		initialize: function (data) {
			this.room = data.room;
			this.index = data.index;
			this.sourceEl = data.sourceEl;
			var team = Storage.teams[this.index];
			var cur = team.folder || '';
			var folders = [];
			for (var j = 0; j < Storage.teams.length; j++) {
				var f = Storage.teams[j].folder;
				if (f && folders.indexOf(f) < 0) folders.push(f);
			}
			folders.sort(function (a, b) { return a.toLowerCase() < b.toLowerCase() ? -1 : (a.toLowerCase() > b.toLowerCase() ? 1 : 0); });
			var buf = '<p><strong>' + BattleLog.escapeHTML(team.name) + '</strong></p>';
			if (cur) { buf += '<p>Currently in the folder <strong><i class="fa fa-folder-open"></i> ' + BattleLog.escapeHTML(cur) + '</strong></p>'; }
			else { buf += '<p><em>Not in a folder.</em></p>'; }
			buf += '<p>Move to:</p><ul class="popupmenu" style="list-style:none;padding:0;">';
			for (var k = 0; k < folders.length; k++) {
				var isCur = folders[k] === cur;
				buf += '<li><button name="pickFolder" value="' + BattleLog.escapeHTML(folders[k]) + '" class="option' + (isCur ? ' cur' : '') + '"><i class="fa fa-folder' + (isCur ? '-open' : '') + '"></i> ' + BattleLog.escapeHTML(folders[k]) + (isCur ? ' <small>(current)</small>' : '') + '</button></li>';
			}
			if (cur) buf += '<li><button name="pickFolder" value="" class="option"><i class="fa fa-times"></i> Remove from folder</button></li>';
			buf += '<li><button name="newFolder" class="option"><i class="fa fa-plus"></i> New folder...</button></li></ul>';
			this.$el.html(buf).css('min-width', 200);
		},
		pickFolder: function (folder) {
			this.room.setTeamFolder(this.index, folder);
			this.close();
		},
		newFolder: function () {
			var room = this.room;
			var index = this.index;
			var sourceEl = this.sourceEl;
			this.close();
			app.addPopup(PromptPopup, { message: "Folder name:", button: "Create folder", sourceEl: sourceEl, callback: function (name) {
				name = $.trim(name);
				if (name.indexOf('/') >= 0 || name.indexOf('\\') >= 0) {
					app.addPopupMessage("Names can't contain slashes, since they're used as a folder separator.");
					name = name.replace(/[\\\/]/g, '');
				}
				if (name.indexOf('|') >= 0) {
					app.addPopupMessage("Names can't contain the character |, since they're used for storing teams.");
					name = name.replace(/\|/g, '');
				}
				if (!name) return;
				room.setTeamFolder(index, name);
			} });
		}
	});
	var DeleteFolderPopup = this.DeleteFolderPopup = Popup.extend({
		type: 'semimodal',
		initialize: function (data) {
			this.room = data.room;
			this.folder = data.folder;
			var buf = '<form><p>Remove "' + data.folder.slice(0, -1) + '"?</p><p><label><input type="checkbox" name="addname" /> Add "' + BattleLog.escapeHTML(this.folder.slice(0, -1)) + '" before team names</label></p>';
			buf += '<p><button type="submit"><strong>Remove (keep teams)</strong></button> <!--button name="removeDelete"><strong>Remove (delete teams)</strong></button--> <button type="button" name="close" class="autofocus">Cancel</button></p></form>';
			this.$el.html(buf);
		},
		submit: function (data) {
			this.room.deleteFolder(this.folder, !!this.$('input[name=addname]')[0].checked);
			this.close();
		}
	});
	var TeamViewOptionsPopup = this.TeamViewOptionsPopup = Popup.extend({
		initialize: function (data) {
			this.room = data.room;
			var bg = Dex.prefs('teamcardbg') || 'bright';
			var sprite = Dex.prefs('teamcardsprite') || 'large';
			var opt = function (value, label, cur) { return '<option value="' + value + '"' + (cur === value ? ' selected' : '') + '>' + label + '</option>'; };
			var buf = '<p><label class="optlabel">Type background:</label> <select name="teamcardbg">' + opt('none', 'None', bg) + opt('faint', 'Faint', bg) + opt('bright', 'Bright', bg) + '</select></p>';
			buf += '<p><label class="optlabel">Sprites:</label> <select name="teamcardsprite">' + opt('small', 'Small', sprite) + opt('large', 'Large', sprite) + '</select></p>';
			buf += '<p><label class="checkbox"><input type="checkbox" name="teamcardtypes"' + (Dex.prefs('teamcardtypes') === true ? ' checked' : '') + ' /> Type icons</label></p>';
			buf += '<p><label class="checkbox"><input type="checkbox" name="teamautovalidate"' + (Dex.prefs('teamautovalidate') !== false ? ' checked' : '') + ' /> Auto Validator</label></p>';
			this.$el.html(buf).css('min-width', 160);
		},
		events: {
			'change select[name=teamcardbg]': 'setBg',
			'change select[name=teamcardsprite]': 'setSprite',
			'change input[name=teamcardtypes]': 'setTypeIcons',
			'change input[name=teamautovalidate]': 'setAutoValidate'
		},
		setBg: function (e) { Storage.prefs('teamcardbg', e.currentTarget.value); this.room.updateTeamList(); },
		setTypeIcons: function (e) { Storage.prefs('teamcardtypes', !!e.currentTarget.checked); this.room.updateTeamList(); },
		setSprite: function (e) { Storage.prefs('teamcardsprite', e.currentTarget.value); this.room.updateTeamList(); },
		setAutoValidate: function (e) { Storage.prefs('teamautovalidate', !!e.currentTarget.checked); this.room.updateTeamList(); }
	});
	var FillBoxConfirmPopup = this.FillBoxConfirmPopup = Popup.extend({
		type: 'semimodal',
		initialize: function (data) {
			this.room = data.room;
			this.speciesNames = data.speciesNames;
			var buf = '<form><p>This filter matches <strong>' + data.total + '</strong> Pokémon, but this box only has <strong>' + data.emptySlots + '</strong> free slot' + (data.emptySlots === 1 ? '' : 's') + '.</p>';
			buf += '<p>Only the first ' + data.emptySlots + ' will be added - not all results will fit. Continue?</p>';
			buf += '<p><button type="submit"><strong>Fill Box</strong></button> <button type="button" name="close" class="autofocus">Cancel</button></p></form>';
			this.$el.html(buf);
		},
		submit: function () {
			this.room.fillBoxWith(this.speciesNames);
			this.close();
		}
	});
	//region Appearance Popup
	var AppearancePopup = this.AppearancePopup = Popup.extend({
		type: 'semimodal',
		initialize: function (data) {
			this.room = data.room;
			this.curSet = data.curSet;
			this.chartIndex = data.index;
			var current = this.curSet.appearance || (this.curSet.shiny ? 'shiny' : 'regular');
			var dex = this.room.curTeam.dex;
			var species = dex.species.get(this.curSet.species);
			var baseId = toID(species.baseSpecies || species.name);
			var formeId = species.forme ? toID(species.forme) : '';
			var assetName = formeId ? baseId + '-' + formeId : baseId;
			var dullUrl = Dex.resourcePrefix + 'sprites/indigostarstorm-anim/front/Battle Idle/' + assetName + '_1-dull.gif';
			var regularUrl = Dex.resourcePrefix + 'sprites/indigostarstorm-anim/front/Battle Idle/' + assetName + '_0-regular.gif';
			var shinyUrl = Dex.resourcePrefix + 'sprites/indigostarstorm-anim/front/Battle Idle/' + assetName + '_2-shiny.gif';
			var options = [
				{ value: 'dull', label: 'Dull', url: dullUrl },
				{ value: 'regular', label: 'Regular', url: regularUrl },
				{ value: 'shiny', label: 'Shiny', url: shinyUrl },
			];
			var cardWidth = 140;
			var buf = '<p>Pick a color set or <button name="close" class="button">Cancel</button></p>';
			buf += '<h2 style="margin:6px 0 8px;">Colors</h2>';
			buf += '<div style="display:flex;gap:8px;justify-content:center;padding:4px;">';
			for (var i = 0; i < options.length; i++) {
				var option = options[i];
				var isCur = current === option.value;
				var border = isCur ? '#4CAF50' : '#888';
				buf += '<button name="selectAppearance" value="' + option.value + '" style="width:' + cardWidth + 'px;background:none;border:3px solid ' + border + ';border-radius:10px;cursor:pointer;padding:6px;display:flex;flex-direction:column;align-items:center;overflow:hidden;">';
				buf += '<img class="idle-color-frame" src="' + BattleLog.escapeHTML(option.url) + '" data-src="' + BattleLog.escapeHTML(option.url) + '" alt="' + option.label + ' ' + BattleLog.escapeHTML(species.name) + '" style="width:128px;height:128px;object-fit:contain;" />';
				buf += '<span style="font-size:12px;font-weight:bold;margin-top:4px;">' + option.label + '</span>';
				buf += '</button>';
			}
			buf += '</div>';
			this.$el.html(buf).css({ width: ((cardWidth + 8) * 3 + 16) + 'px', maxWidth: '95vw', boxSizing: 'border-box' });
			this.$el.find('img.idle-color-frame').each(function () {
				var img = this;
				var src = img.dataset.src;
				var setFallback = function () { /* Leave the Battle Idle GIF as the only source; no Dex2D fallback. */ };
				if (window.ImageDecoder) {
					fetch(src).then(function (res) {
						if (!res.ok) throw new Error('Battle Idle GIF unavailable');
						return res.arrayBuffer();
					}).then(function (buf) {
						var decoder = new ImageDecoder({ data: buf, type: 'image/gif' });
						return decoder.tracks.ready.then(function () {
							return decoder.decode({ frameIndex: 0 });
						});
					}).then(function (res) {
						var canvas = document.createElement('canvas');
						canvas.width = res.image.displayWidth || 128;
						canvas.height = res.image.displayHeight || 128;
						canvas.getContext('2d').drawImage(res.image, 0, 0);
						res.image.close();
						canvas.toBlob(function (blob) {
							if (!blob) { setFallback(); return; }
							img.src = URL.createObjectURL(blob);
						}, 'image/png');
					}).catch(setFallback);
				} else if (window.createImageBitmap) {
					fetch(src).then(function (res) {
						if (!res.ok) throw new Error('Battle Idle GIF unavailable');
						return res.blob();
					}).then(createImageBitmap).then(function (bitmap) {
						var canvas = document.createElement('canvas');
						canvas.width = bitmap.width || 128;
						canvas.height = bitmap.height || 128;
						canvas.getContext('2d').drawImage(bitmap, 0, 0);
						bitmap.close();
						canvas.toBlob(function (blob) {
							if (!blob) { setFallback(); return; }
							img.src = URL.createObjectURL(blob);
						}, 'image/png');
					}).catch(setFallback);
				} else {
					setFallback();
				}
			});
		},
		selectAppearance: function (value) {
			this.curSet.appearance = value === 'dull' || value === 'shiny' || value === 'regular' ? value : 'regular';
			if (this.curSet.appearance === 'shiny') this.curSet.shiny = true;
			else delete this.curSet.shiny;
			this.close();
			var room = this.room;
			var idx = room.curSet ? room.curSetLoc : this.chartIndex;
			if (typeof idx !== 'number' || idx < 0 || idx >= room.curSetList.length) return;
			room.curSetList[idx] = this.curSet;
			room.update();
			room.curTeam.team = Storage.packTeam(room.curSetList);
			Storage.saveTeam(room.curTeam);
			app.user.trigger('saveteams');
		},
	});
	//region Forme Popup
	var FormePopup = this.FormePopup = Popup.extend({
		type: 'semimodal',
		initialize: function (data) {
			this.room = data.room;
			this.curSet = data.curSet;
			this.chartIndex = data.index;
			var dex = this.room.curTeam.dex;
			// Current species and its base species
			var curSpecies = dex.species.get(this.curSet.species);
			var baseSpecies = dex.species.get(curSpecies.baseSpecies);
			var baseId = toID(baseSpecies.name);
			// Build a full list:
			// - base species
			// - real formes (otherFormes)
			// - cosmetic forms (cosmeticFormes)
			var formeIds = [toID(baseSpecies.name)];
			if (baseSpecies.otherFormes) {
				for (var i = 0; i < baseSpecies.otherFormes.length; i++) {
					var formeName = baseSpecies.otherFormes[i];
					var sp = dex.species.get(formeName);
					if (!sp) continue;
					if (
						sp.isPrimal || sp.isUltra || sp.forme === 'Primal' || sp.forme === 'Ultra' ||
						sp.isMega || (sp.forme && sp.forme.indexOf('Mega') === 0)
					) { continue; }
					formeIds.push(toID(formeName));
				}
			}
			if (baseSpecies.cosmeticFormes) { for (var j = 0; j < baseSpecies.cosmeticFormes.length; j++) { formeIds.push(toID(baseSpecies.cosmeticFormes[j])); } }
			// Dedupe while preserving order
			var seen = {};
			var allIds = [];
			for (var k = 0; k < formeIds.length; k++) {
				var id = formeIds[k];
				if (seen[id]) continue;
				seen[id] = true;
				allIds.push(id);
			}
			// Label header: "Formes" if real formes exist, else "Forms" (cosmetic-only)
			var cosmeticLookup = Object.create(null);
			if (baseSpecies.cosmeticFormes && baseSpecies.cosmeticFormes.length) { for (var c = 0; c < baseSpecies.cosmeticFormes.length; c++) { cosmeticLookup[toID(baseSpecies.cosmeticFormes[c])] = true; } }
			var hasRealFormes = false;
			if (baseSpecies.otherFormes && baseSpecies.otherFormes.length) {
				for (var f = 0; f < baseSpecies.otherFormes.length; f++) {
					var formeName = baseSpecies.otherFormes[f];
					var sp = dex.species.get(formeName);
					if (!sp) continue;
					if (
						sp.isMega ||
						sp.isPrimal ||
						sp.isUltra ||
						(sp.forme && sp.forme.indexOf('Mega') === 0) ||
						sp.forme === 'Primal' ||
						sp.forme === 'Ultra' ||
						sp.battleOnly
					) { continue; }
					var formeId = toID(formeName);
					var isCosmetic =
						!!cosmeticLookup[formeId] || !!(sp && (sp.isCosmeticForme || sp.isCosmetic));
					if (!isCosmetic) {
						hasRealFormes = true;
						break;
					}
				}
			}
		var headerLabel = hasRealFormes ? 'Formes' : 'Forms';
			var maxSpriteSize = 96;
			var buf = '';
			buf += '<p>Pick a ' + (hasRealFormes ? 'forme' : 'form') + ' or <button name="close" class="button">Cancel</button></p>';
			buf += '<h2 style="margin: 6px 0 8px;">' + headerLabel + '</h2>';
			buf += '<div class="formlist">';
			for (var n = 0; n < allIds.length; n++) {
				var sid = allIds[n];
				var sp = dex.species.get(sid);
				var formeTypes = sp.types || [];
				var typeIcons = '';
				for (var ti = 0; ti < formeTypes.length; ti++) { typeIcons += Dex.getTypeIcon(formeTypes[ti]); }
				var requiredItem = (sp.requiredItems && sp.requiredItems.length) ? sp.requiredItems[0] : '';
				var requiredItemDisplay = '';
				if (requiredItem) {
					requiredItemDisplay =
						'<div style="position:absolute; bottom:-2px; left:-10px; width:calc(100% + 20px); height:25px; z-index:3; text-align:center; pointer-events:none; color:#fff; font-weight:bold; white-space:nowrap; background:rgba(0,0,0,0.4);">' +
							'<div style="position:absolute; top:2px; left:0; width:100%; font-size:9px; line-height:10px;">Requires</div>' +
							'<div style="position:absolute; bottom:-1px; left:0; width:100%; font-size:10px; line-height:12px; display:flex; align-items:center; justify-content:center; gap:2px;">' +
								'<span style="position:relative; top:3px;">' + BattleLog.escapeHTML(requiredItem) + '</span>' +
								'<span style="display:inline-block; flex:0 0 24px; position: relative; bottom: 3px; left: 2px; width:24px; height:24px; ' + Dex.getItemIcon(requiredItem) + ' background-size:24px 24px;"></span>' +
							'</div>' +
						'</div>';
				}
				var dash = sp.name.indexOf('-');
				var spid = toID(sp.name);
				var suffix = (spid.startsWith(baseId) ? spid.slice(baseId.length) : '');
				var spriteId = baseId + (suffix ? '-' + suffix : '');
				var spriteData = Dex.getTeambuilderSpriteData(spriteId, dex);
				var spriteSize = (spriteData.spriteDir === 'sprites/dex' ? 120 : 96);
				maxSpriteSize = Math.max(maxSpriteSize, spriteSize);
				var spriteDim = 'width:' + spriteSize + 'px;height:' + spriteSize + 'px;';
				var resize = (spriteData.h ? 'background-size:' + spriteData.h + 'px;' : '');
				var displayName = (sp.forme ? sp.forme : (sp.name.includes('-') ? sp.name.split('-').slice(1).join('-') : 'Base'));
				var isCur = (toID(curSpecies.name) === toID(sp.name));
				buf += '<div style="float:left; width:' + (spriteSize + 12) + 'px; margin: 3px; text-align:center;">';
				buf += '<div style="position:relative; width:' + spriteSize + 'px; height:' + spriteSize + 'px; margin:0 auto;">';
				buf += '<div style="position:absolute; top:2px; left:2px; z-index:2; display:flex; flex-direction:column; gap:1px;">' + typeIcons + '</div>';
				buf += requiredItemDisplay;
				buf += '<button name="setSpecies" value="' + BattleLog.escapeHTML(sp.name) + '" class="option' + (isCur ? ' cur' : '') + '" style="';
				buf += 'background-image:url(' + Dex.resourcePrefix + spriteData.spriteDir + '/' + spriteId + '.png);' + spriteDim + resize + '"></button>';
				buf += '</div>';
				buf += '<div style="display:block; width:100%; font-size:11px; line-height:12px; margin-top: 4px; text-align:center;">' +
					BattleLog.escapeHTML(displayName) + '</div>';
				buf += '</div>';
			}
			buf += '<div style="clear:both"></div>';
			buf += '</div>';
			this.$el.html(buf).css({ 'max-width': (4 + maxSpriteSize) * 7 });
		},
		setSpecies: function (speciesName) {
			var dex = this.room.curTeam.dex;
			var oldSpecies = dex.species.get(this.curSet.species);
			var oldSpeciesName = oldSpecies.name;
			var newSpecies = dex.species.get(speciesName);
			var megaRequiredItem = '';
			if (newSpecies.exists && toID(newSpecies.baseSpecies || newSpecies.name) === 'terapagos') {
				// Terapagos never actually battles in its base forme - Tera Shift makes it present as
				// Terapagos-Terastal instantly on switch-in - so that's the only forme worth configuring
				// here; Terapagos-Stellar is reached later by Terastallizing from Terastal, not by
				// picking it directly.
				newSpecies = dex.species.get('Terapagos-Terastal');
			} else if (newSpecies.exists && newSpecies.battleOnly && newSpecies.battleOnly === newSpecies.baseSpecies) {
				// Picking a Mega/Primal forme directly should equip the base species + its required
				// stone/orb, not switch the set's species to the battle-only forme itself.
				megaRequiredItem = (newSpecies.requiredItems && newSpecies.requiredItems[0]) || '';
				newSpecies = dex.species.get(newSpecies.baseSpecies);
			}
			this.curSet.species = newSpecies.name;
			// If nickname is blank OR was effectively the old species name, update it to match the new species
			if (!this.curSet.name || toID(this.curSet.name) === toID(oldSpeciesName)) { this.curSet.name = newSpecies.name; }
			if (megaRequiredItem) { this.curSet.item = megaRequiredItem; }
			else if (newSpecies.requiredItems && newSpecies.requiredItems.length === 1) { this.curSet.item = newSpecies.requiredItems[0]; }
			this.close();
			var room = this.room;
			// In focused view, the correct slot is curSetLoc.
			// In team view, use the index passed into the popup.
			var idx = (room.curSet ? room.curSetLoc : this.chartIndex);
			if (typeof idx !== 'number' || idx < 0 || idx >= room.curSetList.length) return;
			// Ensure the room's set references match
			if (room.curSet) room.curSet = this.curSet;
			room.curSetList[idx] = this.curSet;
			room.update();
			room.curTeam.team = Storage.packTeam(room.curSetList);
			Storage.saveTeam(room.curTeam);
			app.user.trigger('saveteams');
		}
	});
	//region Alt Form Popup
	var AltFormPopup = this.AltFormPopup = Popup.extend({
		type: 'semimodal',
		initialize: function (data) {
			this.room = data.room;
			this.curSet = data.curSet;
			this.chartIndex = data.index;
			var dex = this.room.curTeam.dex;
			var species = dex.species.get(this.curSet.species);
			var baseid = toID(species.baseSpecies);
			var forms = [baseid].concat((species.cosmeticFormes || []).map(toID));
			var maxSpriteSize = 96;
			var buf = '';
			var baseSpecies = dex.species.get(species.baseSpecies);
			var hasFormes = baseSpecies.otherFormes && baseSpecies.otherFormes.length;
			var title = hasFormes ? 'Pick a forme' : 'Pick a form';
			buf += '<p>' + title + ' or <button name="close" class="button">Cancel</button></p>';
			buf += '<div class="formlist">';
			var formCount = forms.length;
			for (var i = 0; i < formCount; i++) {
				var formid = forms[i].substring(baseid.length);
				var form = (formid ? formid[0].toUpperCase() + formid.slice(1) : '');
				var spriteid = baseid + (form ? '-' + formid : '');
				var data = Dex.getTeambuilderSpriteData(spriteid, dex);
				var spriteSize = data.spriteDir === 'sprites/dex' ? 120 : 96;
				maxSpriteSize = Math.max(maxSpriteSize, spriteSize);
				var spriteDim = 'width: ' + spriteSize + 'px; height: ' + spriteSize + 'px;';
				var resize = (data.h ? 'background-size:' + data.h + 'px;' : '');
				buf += '<button name="setForm" value="' + form + '" style="';
				buf += 'background-image: url(' + Dex.resourcePrefix + data.spriteDir + '/' + spriteid + '.png); ' + spriteDim + resize + '" class="option';
				buf += (form === (species.forme || '') ? ' cur' : '') + '"></button>';
			}
			buf += '<div style="clear:both"></div>';
			buf += '</div>';
			this.$el.html(buf).css({ 'max-width': (4 + maxSpriteSize) * 7 });
		},
		setForm: function (form) {
			var species = Dex.species.get(this.curSet.species);
			if (form && form !== species.form) { this.curSet.species = Dex.species.get(species.baseSpecies + form).name; } 
			else if (!form) { this.curSet.species = species.baseSpecies; }
			this.close();
			if (this.room.curSet) { this.room.updatePokemonSprite(); } 
			else { this.room.update(); }
			this.room.curTeam.team = Storage.packTeam(this.room.curSetList);
			Storage.saveTeam(this.room.curTeam);
		}
	});
	//region Infusion Popup
	var InfusionPopup = this.InfusionPopup = Popup.extend({
		type: 'semimodal',
		initialize: function (data) {
			this.room = data.room;
			this.curSet = data.curSet;
			this.chartIndex = data.index;
			this.slot = data.slot;
			var dex = this.room.curTeam.dex;
			var species = dex.species.get(this.curSet.species);
			var infusibleSlots = (species && species.infusibleSlots) || 0;
			var infusibleMoves = dex.moves.all().filter(function (m) { return m.flags && m.flags.infusible; });
			// Split out moves the species already learns naturally ,they get shown separately and can't be selected from here 
			var trueInfusibleMoves = [];
			var naturalInfusibleMoves = [];
			for (var i = 0; i < infusibleMoves.length; i++) {
				var move = infusibleMoves[i];
				if (this.room.speciesLearnsMoveNaturally(species, move.id)) { naturalInfusibleMoves.push(move); }
				else { trueInfusibleMoves.push(move); }
			}
			var buf = '';
			buf += '<div style="width: 400px; max-width: 90vw; margin-bottom: 10px;">';
			buf += '<p><strong>Infusible Moves</strong> <button name="close" class="button">Cancel</button></p>';
			buf += '<p>This Pokémon can learn ' + infusibleSlots + ' infusible move' + (infusibleSlots === 1 ? '' : 's') + '.</p>';
			buf += '<p>When an infusible Pokémon evolves, they learn the infusible move they have been hit by the most over their life, so they can have one for each evolution stage.</p>';
			buf += '<hr />';
			buf += '<div style="max-height: 420px; overflow-y: auto;">';
			buf += '<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px;">';
			for (var j = 0; j < trueInfusibleMoves.length; j++) {
				var tMove = trueInfusibleMoves[j];
				buf += '<button name="selectMove" value="' + tMove.id + '" class="button" style="text-align:left;">' + tMove.name + '</button>';
			}
			buf += '</div>';
			if (naturalInfusibleMoves.length) {
				buf += '<hr />';
				buf += '<p style="color: #888; font-size: 11px;">These moves are infusible, but ' + species.name + ' can learn them naturally, so they\'ve been separated.</p>';
				buf += '<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px;">';
				for (var k = 0; k < naturalInfusibleMoves.length; k++) {
					var nMove = naturalInfusibleMoves[k];
					buf += '<button disabled="disabled" class="button disabled" style="text-align:left; cursor: default; opacity: 0.5;">' + nMove.name + '</button>';
				}
				buf += '</div>';
			}
			buf += '</div>';
			buf += '</div>';
			this.$el.html(buf).appendTo('body');
		},
		selectMove: function (moveid) {
			var dex = this.room.curTeam.dex;
			var move = dex.moves.get(moveid);
			if (!move || !move.exists) return;
			if (!this.curSet.moves) this.curSet.moves = ['', '', '', ''];
			var moveSlotIndex = -1;
			for (var idx = 0; idx < 4; idx++) { if (!this.curSet.moves[idx]) { moveSlotIndex = idx; break; } }
			if (moveSlotIndex === -1) return;
			this.curSet.moves[moveSlotIndex] = move.name;
			this.close();
			this.room.save();
			var $teamchart = this.room.$('.teamchart li[value="' + this.chartIndex + '"]');
			$teamchart.find('input[name=move' + (moveSlotIndex + 1) + ']').val(move.name);
			this.room.refreshInfusionIcons(this.chartIndex);
		}
	});
	//region Mega Explanation Popup
	var MegaExplanationPopup = this.MegaExplanationPopup = Popup.extend({
		type: 'normal',
		initialize: function () {
			var buf = '<div style="width:520px; max-width:90vw;">';
			buf += '<p style="font-size:20px;">' + '<strong>Mega Evolution</strong> ' + '<button name="close" class="button">Cancel</button>' + '</p>';
			buf += '<p style="width:unset;">Mega Evolution is a powerful mid battle transformation that can alter type, abilities, and boosts stats, but requires a certain Mega Stone to be held, and 100 Mega Charge to activate. 20 charge is gained per turn. Drain rates depend on the letter associated with that Mega Evolution. While Terastallized, your Mega Charge does not drain. Mega stones cannot be destroyed or knocked off.</p>';
			buf += '</div>';
			this.$el.html(buf).appendTo('body');
			this.$el.css({ width: '520px', maxWidth: '90vw', boxSizing: 'border-box' });
		}
	});
	//region Mega Popup
	var MegaPopup = this.MegaPopup = Popup.extend({
		type: 'semimodal',
		initialize: function (data) {
			this.room = data.room;
			this.curSet = data.curSet;
			this.chartIndex = data.index;
			this.species = data.species;
			this.groups = data.groups || [];
			var dex = this.room.curTeam.dex;
			var set = this.curSet;
			var species = this.species;
			var cardWidth = 300;
			var cardCount = Math.max(this.groups.length, 1);
			var popupWidth = cardCount * cardWidth;
			this.$el.addClass('mega-popup');
			function formatMegaDisplayName(rawName) {
				var name = rawName
					.replace('-Mega-X', ' X')
					.replace('-Mega-Y', ' Y')
					.replace('-Mega-Z', ' Z')
					.replace('-Mega-A', ' A')
					.replace('-Mega-Q', ' Q')
					.replace('-Mega', '')
					.replace('-Stellar', ' (Stellar)');
				return 'Mega ' + name;
			}
			function renderMegaCard(letter, formeSpecies, selectName, isActive, compareSpecies) {
				var requiredItem = formeSpecies.requiredItems && formeSpecies.requiredItems[0];
				var stoneItem = requiredItem ? dex.items.get(requiredItem) : null;
				var baseForCompare = compareSpecies || dex.species.get(formeSpecies.baseSpecies || species.baseSpecies || species.name);
				var formeStats = formeSpecies.baseStats || {};
				var baseStatsForCompare = baseForCompare.baseStats || {};
				var spriteName = formeSpecies.spriteid;
				var displayName = formatMegaDisplayName(formeSpecies.name);
				var isIllegal = formeSpecies.tier === 'Illegal';
				var borderColor = '#4CAF50';
				if (isIllegal) { borderColor = '#dc2626'; }
				var turnsByLetter = { X: 5, Y: 5, A: 5, Q: 4, Z: 3 };
				var letterColors = { X: '#3d6f96', Y: '#6e2f2a', Z: '#5c9a3c', A: '#cf87ab', Q: '#c19a4b' };
				var drainTurns = turnsByLetter[letter] || 5;
				var drainRate = Math.ceil(100 / drainTurns);
				var letterColor = letterColors[letter] || '#555';
				var cardBuf = '';
				cardBuf += '<div style="width:' + cardWidth + 'px; flex-shrink:0;">';
				cardBuf += '<div style="display:flex; align-items:center; gap:6px; margin-bottom:4px; color:' + letterColor + ';">';
				cardBuf += '<div style="font-weight:900; font-size:15px; line-height:1; white-space:nowrap;">' + letter + ' MEGA</div>';
				cardBuf += '<div style="display:flex; flex-direction:column; font-size:9px; font-weight:bold; line-height:1.3; white-space:nowrap;">';
				cardBuf += '<span>DRAINS ' + drainRate + ' MEGA CHARGE PER TURN</span>';
				cardBuf += '<span>LASTS ' + drainTurns + ' TURNS</span>';
				cardBuf += '</div>';
				cardBuf += '</div>';
				var equipTooltip = selectName === 'selectStellarForme' ?
					'Click to equip the stone and set Tera type to Stellar' : 'Click to equip the stone';
				cardBuf += '<div style="display:flex; width:100%; gap:0;">';
				cardBuf += '<button name="' + selectName + '" value="' + letter + '" title="' + BattleLog.escapeHTML(equipTooltip) + '" style="background:none; border:3px solid ' + borderColor + '; border-radius:10px 0 0 10px; cursor:pointer; padding-bottom:6px; display:flex; flex-direction:column; width:140px; overflow:hidden;">';
				cardBuf += '<div style="position:relative; width:128px; height:128px; right:4px; margin:0 auto;">';
				cardBuf += '<div style="position:absolute; top:4px; left:4px; z-index:2; display:flex; flex-direction:column; gap:1px;">';
				var formeTypes = formeSpecies.types || [];
				for (var ti = 0; ti < formeTypes.length; ti++) { cardBuf += Dex.getTypeIcon(formeTypes[ti]); }
				cardBuf += '</div>';
				cardBuf += Dex.getDex2dImg(formeSpecies, { shiny: !!set.shiny, appearance: set.appearance || (set.shiny ? 'shiny' : 'regular'), alt: formeSpecies.name, style: 'width:128px; height:128px; position: relative; top: 6px; object-fit:contain;' + (isIllegal ? ' filter:saturate(0.2);' : '') });
				cardBuf += '<img src="' + Dex.resourcePrefix + 'sprites/misc/MegaSymbol' + letter + '.png" ' + 'alt="" ' + 'style="position:absolute; top:-4px; right:-4px; width:40px; height:40px; object-fit:contain; z-index:2;" />';
				if (isIllegal) { cardBuf += '<div style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; pointer-events:none;">' + '<span style="font-weight:900; font-size:16px; letter-spacing:1px; color:#fff; text-shadow:0 0 3px #000, 0 0 3px #000, 1px 1px 0 #000; text-transform:uppercase;">ILLEGAL</span>' + '</div>'; }
				cardBuf += '</div>';
				cardBuf += '<span style="font-size: 12px; text-align:center; margin-top:6px; margin-bottom:2px;">' + BattleLog.escapeHTML(displayName) + '</span>';
				cardBuf += '<div style="background:#111; width:calc(100% + 16px); margin:0px 0px -8px -8px; display:flex; align-items:center; gap:2px;">';
				if (stoneItem) {
					cardBuf += '<span style="width:32px; height:32px; display:inline-block; ' + Dex.getItemIcon(stoneItem, 3 / 8) + '"></span>';
					cardBuf += '<span style="font-size:14px; color:white;">' + BattleLog.escapeHTML(stoneItem.name) + '</span>';
				} 
				else { cardBuf += '<span style="font-size:14px; color:white;">Unknown</span>'; }
				cardBuf += '</div>';
				cardBuf += '</button>';
				cardBuf += '<div class="mega-sidebar" style="background:#e5e5e5; width:110px; gap:2px;">';
				var statList = [ ['HP', 'hp'], ['Atk', 'atk'], ['Def', 'def'], ['SpA', 'spa'], ['SpD', 'spd'], ['Spe', 'spe'],];
				for (var st = 0; st < statList.length; st++) {
					var label = statList[st][0];
					var key = statList[st][1];
					var oldValue = baseStatsForCompare[key] || 0;
					var newValue = formeStats[key] || 0;
					var color = '#888';
					if (newValue > oldValue) color = '#3b82f6';
					if (newValue < oldValue) color = '#dc2626';
					// underlaid stat bar: same hue/color formula as the teambuilder statgraph bars,
					// scaled against 255 (max possible base stat) instead of 504 (max calculated
					// battle stat) since these are raw base stats, not final in-battle stats
					var barWidth = Math.min(100, newValue * 100 / 255);
					var barHue = Math.floor(newValue * (key === 'hp' ? 343 : 475) / 714);
					if (barHue > 360) barHue = 360;
					if (barHue <= 25) barHue = Math.floor(barHue * 0.5);
					else if (barHue >= 300) barHue = Math.floor(barHue * 1);
					else { var barM = 0.5 + (barHue - 25) * (1 - 0.5) / (300 - 25); barHue = Math.floor(barHue * barM); }
					var barColor = 'hsl(' + barHue + ',60%,75%)';
					cardBuf += '<div style="display:flex; align-items:center; border-radius:4px; padding:0px 1px; font-size:12px; gap:2px; background:linear-gradient(to right, ' + barColor + ' 0, ' + barColor + ' ' + barWidth + 'px, transparent ' + barWidth + 'px, transparent 100%);">';
					cardBuf += '<span style="font-weight:bold; width:28px;">' + label + '</span>';
					cardBuf += '<span style="width:25px; text-align:center;">' + oldValue + '</span>';
					cardBuf += '→ ';
					cardBuf += '<span style="color:' + color + '; width:25px; text-align:center; font-weight:bold;">' + newValue + '</span>';
					cardBuf += '</div>';
				}
				// Guard action
				cardBuf += '<div style="border-radius:4px; padding:1px; font-size:12px;">';
				cardBuf += '<b>Guard Action</b>';
				var guardActions = formeSpecies.guardAction || [];
				if (!Array.isArray(guardActions)) guardActions = [guardActions];
				if (guardActions.length) {
					for (var ga = 0; ga < guardActions.length; ga++) {
						var guardMove = dex.moves.get(guardActions[ga]);
						if (guardMove && guardMove.exists) { cardBuf += '<div>' + BattleLog.escapeHTML(guardMove.name) + '</div>'; }
					}
				} 
				else { cardBuf += '<div style="margin-top:2px;">None</div>'; }
				cardBuf += '</div>';
				// Abilities
				cardBuf += '<div style="border-radius:4px; padding:1px; font-size:12px;">';
				cardBuf += '<b>Ability Set</b>';
				var primaryAbility = (formeSpecies.abilities && formeSpecies.abilities['0']) || '&mdash;';
				var secondaryAbility = (formeSpecies.abilities && formeSpecies.abilities['1']) || '&mdash;';
				cardBuf += '<div style="margin-top:2px;">' + BattleLog.escapeHTML(primaryAbility || 'Unknown') + '</div>';
				cardBuf += '<div style="margin-top:1px;">' + BattleLog.escapeHTML(secondaryAbility || 'Unknown') + '</div>';
				cardBuf += '</div>';
				cardBuf += '</div>'; // sidebar
				cardBuf += '</div>'; // card wrapper
				// Stellar combo formes swap a signature move for a unique one (see
				// Pokemon#formeChange's stellarComboMoves map) - explain that here.
				var stellarComboMoves = { Glimmora: ['teracannon', 'meteorbeam'], Baxcalibur: ['terasever', 'glaiverush'] };
				var comboPair = /-Stellar$/.test(formeSpecies.forme || '') ?
					stellarComboMoves[formeSpecies.baseSpecies || species.baseSpecies || species.name] : null;
				if (comboPair) {
					var comboMove = dex.moves.get(comboPair[0]);
					var baseMove = dex.moves.get(comboPair[1]);
					cardBuf += '<div style="width:100%; box-sizing:border-box; font-size:11px; margin-top:6px; padding:4px 6px; background:#e5e5e5; border-radius:6px;">';
					cardBuf += '<b>Unique Move:</b> If this Pokémon knows ' + BattleLog.escapeHTML(baseMove.name) +
						', it becomes ' + BattleLog.escapeHTML(comboMove.name) + '.';
					cardBuf += '</div>';
				}
				cardBuf += '</div>'; // outer wrapper (drain rate + card)
				return cardBuf;
			}
			var buf = '';
			buf += '<div style="width:100%; max-width:95vw;">';
			buf += '<p style="font-size:20px;">' + '<strong>Mega Evolution</strong> ' + '<button name="close" class="button">Cancel</button>' + '</p>';
			if (!this.groups.length) { buf += '<p style="opacity:0.75; width:unset;">' + BattleLog.escapeHTML(this.species.name) + ' has no Mega Evolutions.</p>'; }
			else { // Normal Mega cards
				buf += '<div style="display:flex; flex-direction:row; flex-wrap:nowrap; gap:0; padding-bottom:8px; width:100%;">';
				for (var i = 0; i < this.groups.length; i++) {
					var group = this.groups[i];
					var megaSpecies = group.species;
					var mainRequiredItem = megaSpecies.requiredItems && megaSpecies.requiredItems[0];
					var mainIsActive = toID(set.item) === toID(mainRequiredItem);
					buf += renderMegaCard( group.letter, megaSpecies, 'selectForme', mainIsActive);
				}
				buf += '</div>';
				// Stellar upgrades
				var stellarGroups = this.groups.filter(function (g) { return !!g.stellarSpecies; });
				if (stellarGroups.length) {
					buf += '<hr />';
					buf += '<p style="opacity:0.8; width:unset;">' + BattleLog.escapeHTML(species.name) + '\'s Mega forme has a Stellar upgrade. To use, first Mega Evolve, then while in the mega forme, Terastallize into the Stellar type.</p>';
					buf += '<div style="display:flex; flex-direction:row; flex-wrap:nowrap; gap:0; padding-bottom:8px; width:100%;">';
					for (var s = 0; s < stellarGroups.length; s++) {
						var sGroup = stellarGroups[s];
						var stellarSpecies = sGroup.stellarSpecies;
						var stellarRequiredItem = stellarSpecies.requiredItems && stellarSpecies.requiredItems[0];
						var stellarActive = toID(set.item) === toID(stellarRequiredItem) && toID(set.teraType) === 'stellar';
						buf += renderMegaCard( sGroup.letter, stellarSpecies, 'selectStellarForme', stellarActive, sGroup.species);
					}
					buf += '</div>';
				}
			}
			buf += '<p style="width:unset;"><button type="button" name="seeExplanation" class="button">See Explanation</button></p>';
			buf += '</div>';
			this.$el.html(buf).appendTo('body');
			this.$el.css({ width: popupWidth + 'px', maxWidth: '95vw', boxSizing: 'border-box'	});
		},
		seeExplanation: function () {
			this.explanationPopup = app.addPopup(MegaExplanationPopup, {});
		},
		close: function () {
			if (this.explanationPopup) {
				var idx = app.popups.indexOf(this.explanationPopup);
				if (idx !== -1) { app.popups.splice(idx, 1); this.explanationPopup.remove(); }
				this.explanationPopup = null;
			}
			app.closePopup();
		},
		selectForme: function (letter) {
			var group = this.groups.filter(function (g) { return g.letter === letter; })[0];
			if (!group) return;
			this.curSet.item = (group.species.requiredItems && group.species.requiredItems[0]) || '';
			this.close();
			this.applyChanges();
		},
		selectStellarForme: function (letter) {
			var group = this.groups.filter(function (g) { return g.letter === letter; })[0];
			if (!group || !group.stellarSpecies) return;
			this.curSet.item = (group.stellarSpecies.requiredItems && group.stellarSpecies.requiredItems[0]) || '';
			this.curSet.teraType = 'Stellar';
			this.close();
			this.applyChanges();
		},
		applyChanges: function () {
			this.room.save();
			var species = this.room.curTeam.dex.species.get(this.curSet.species);
			var $teamchart = this.room.$('.teamchart li[value="' + this.chartIndex + '"]');
			$teamchart.find('input[name=item]').val(this.curSet.item);
			// Grid view's item icon overlay (an itemicon span, absent from List view) isn't covered by
			// the surgical DOM patches below, so refresh its background image here too.
			var $itemIcon = $teamchart.find('.itemicon');
			if ($itemIcon.length) {
				var newItemName = this.curSet.item ? (Dex.items.get(this.curSet.item).name || this.curSet.item) : '';
				if (newItemName) {
					var iconCSS = Dex.getItemIcon(newItemName, 1 / 3);
					var bgMatch = /background:([^;]*);/.exec(iconCSS);
					var sizeMatch = /background-size:([^;]*);/.exec(iconCSS);
					$itemIcon.css('background', bgMatch ? bgMatch[1] : '').css('background-size', sizeMatch ? sizeMatch[1] : '').attr('title', 'Item: ' + newItemName).show();
				} else { $itemIcon.hide(); }
			}
			var teraType = this.room.getEffectiveTeraType(this.curSet, species);
			$teamchart.find('button.teratype').attr('value', teraType);
			$teamchart.find('button.teratype img')
				.attr('src', Dex.resourcePrefix + 'sprites/types/Tera' + teraType + '.png')
				.attr('alt', teraType);
			this.room.refreshMegaIcons(this.curSet, $teamchart);
			this.room.refreshTeraFormeIcon(this.curSet, $teamchart);
			this.room.refreshGuardActionForAbility();
			var $topTeraBtn = this.room.$('button.teratype[name=teraType]');
			$topTeraBtn.attr('value', teraType);
			$topTeraBtn.find('img').attr('src', Dex.resourcePrefix + 'sprites/types/Tera' + teraType + '.png').attr('alt', teraType);
			if (this.room.curSet === this.curSet) { this.room.refreshTeraFormeIcon(this.curSet); }
			if (this.room.curSet === this.curSet && this.room.curChartType === 'ability') { this.room.updateAbilitySetsForm(); }
		}
	});
	//region Ultra Burst Popup
	var UltraBurstPopup = this.UltraBurstPopup = Popup.extend({
		type: 'semimodal',
		initialize: function (data) {
			this.room = data.room;
			this.curSet = data.curSet;
			this.species = data.species;
			this.ultraSpecies = data.ultraSpecies;
			var dex = this.room.curTeam.dex;
			var species = this.species;
			var ultraSpecies = this.ultraSpecies;
			var cardWidth = 500;
			this.$el.addClass('mega-popup');
			var requiredItem = 'Ultranecrozium Z';
			var stoneItem = dex.items.get(requiredItem);
			var baseForCompare = dex.species.get(species.baseSpecies || species.name);
			var formeStats = ultraSpecies.baseStats || {};
			var baseStatsForCompare = baseForCompare.baseStats || {};
			var spriteName = ultraSpecies.spriteid;
			var cardBuf = '';
			cardBuf += '<div style="display:flex; width:' + 'px; flex-shrink:0; gap:0;">';
			cardBuf += '<div style="border:3px solid #7c3aed; border-radius:10px 0 0 10px; padding-bottom:6px; display:flex; flex-direction:column; height: 145px; width:140px; overflow:hidden;">';
			cardBuf += '<div style="position:relative; width:128px; height:128px; right:4px; margin:0 auto;">';
			cardBuf += '<div style="position:absolute; top:4px; left:4px; z-index:2; display:flex; flex-direction:column; gap:1px;">';
			var formeTypes = ultraSpecies.types || [];
			for (var ti = 0; ti < formeTypes.length; ti++) { cardBuf += Dex.getTypeIcon(formeTypes[ti]); }
			cardBuf += '</div>';
			cardBuf += Dex.getDex2dImg(ultraSpecies, { shiny: !!this.curSet.shiny, appearance: this.curSet.appearance || (this.curSet.shiny ? 'shiny' : 'regular'), alt: ultraSpecies.name, style: 'width:150px; height:150px; position: relative; top: 6px; object-fit:contain;' });
			cardBuf += '<img src="' + Dex.resourcePrefix + 'sprites/misc/UltraBurstSymbol.png" ' + 'alt="" ' + 'style="position:absolute; top:0px; right:-12px; width:40px; height:40px; object-fit:contain; z-index:2;" />';
			cardBuf += '</div>';
			cardBuf += '<span style="font-size: 14px; font-weight: bold; text-align:center;">' + 'Ultra Necrozma' + '</span>';
			cardBuf += '</div>';
			cardBuf += '</div>'; // card (no button — nothing to select)
			cardBuf += '<div class="mega-sidebar" style="background:#e5e5e5; width:110px; gap:2px;">';
			var statList = [ ['HP', 'hp'], ['Atk', 'atk'], ['Def', 'def'], ['SpA', 'spa'], ['SpD', 'spd'], ['Spe', 'spe'],];
			for (var st = 0; st < statList.length; st++) {
				var label = statList[st][0];
				var key = statList[st][1];
				var oldValue = baseStatsForCompare[key] || 0;
				var newValue = formeStats[key] || 0;
				var color = '#888';
				if (newValue > oldValue) color = '#3b82f6';
				if (newValue < oldValue) color = '#dc2626';
				cardBuf += '<div style="display:flex; align-items:center; border-radius:4px; padding:0px 1px; font-size:12px; gap:2px;">';
				cardBuf += '<span style="font-weight:bold; width:28px;">' + label + '</span>';
				cardBuf += '<span style="width:25px; text-align:center;">' + oldValue + '</span>';
				cardBuf += '→ ';
				cardBuf += '<span style="color:' + color + '; width:25px; text-align:center; font-weight:bold;">' + newValue + '</span>';
				cardBuf += '</div>';
			}
			cardBuf += '<div style="border-radius:4px; padding:1px; font-size:12px;">';
			cardBuf += '<b>Guard Action</b>';
			var guardActions = ultraSpecies.guardAction || [];
			if (!Array.isArray(guardActions)) guardActions = [guardActions];
			if (guardActions.length) {
				for (var ga = 0; ga < guardActions.length; ga++) {
					var guardMove = dex.moves.get(guardActions[ga]);
					if (guardMove && guardMove.exists) { cardBuf += '<div>' + BattleLog.escapeHTML(guardMove.name) + '</div>'; }
				}
			} else { cardBuf += '<div style="margin-top:2px;">None</div>'; }
			cardBuf += '</div>';
			cardBuf += '<div style="border-radius:4px; padding:1px; font-size:12px;">';
			cardBuf += '<b>Ability Set</b>';
			var primaryAbility = (ultraSpecies.abilities && ultraSpecies.abilities['0']) || '&mdash;';
			var secondaryAbility = (ultraSpecies.abilities && ultraSpecies.abilities['1']) || '&mdash;';
			cardBuf += '<div style="margin-top:2px;">' + BattleLog.escapeHTML(primaryAbility || 'Unknown') + '</div>';
			cardBuf += '<div style="margin-top:1px;">' + BattleLog.escapeHTML(secondaryAbility || 'Unknown') + '</div>';
			cardBuf += '</div>';
			cardBuf += '</div>'; // sidebar
			cardBuf += '</div>'; // card wrapper
			var buf = '';
			buf += '<div style="width:100%; max-width:95vw;">';
			buf += '<p style="font-size:20px;">' + '<strong>Ultra Burst</strong> ' + '<button name="close" class="button">Close</button>' + '</p>';
			buf += '<p style="width:unset;">Necrozma can regain its true form by performing Ultra Burst.</p>';
			buf += '<p style="width:unset;">If Necrozma, Necrozma-Dawn-Wings, or Necrozma-Dusk-Mane are hit with a light move, their Ultra Burst Counter will go down. After (surviving) the 3rd hit over the course of a battle, Necrozma will Ultra Burst automatically.</p>';
			buf += '<div style="display:flex; flex-direction:row; flex-wrap:nowrap; gap:0; padding-bottom:8px; width:100%;">';
			buf += cardBuf;
			buf += '</div>';
			buf += '</div>';
			this.$el.html(buf).appendTo('body');
			this.$el.css({ width: cardWidth + 'px', maxWidth: '95vw', boxSizing: 'border-box' });
		}
	});
	//region Tera Forme Popup
	var TeraFormePopup = this.TeraFormePopup = Popup.extend({
		type: 'semimodal',
		initialize: function (data) {
			this.room = data.room;
			this.curSet = data.curSet;
			this.chartIndex = data.index;
			this.species = data.species;
			this.teraFormeSpecies = data.teraFormeSpecies;
			var dex = this.room.curTeam.dex;
			var set = this.curSet;
			var species = this.species;
			var teraFormeSpecies = this.teraFormeSpecies;
			var cardWidth = 300;
			this.$el.addClass('mega-popup');
			var requiredTeraType = teraFormeSpecies.requiredTeraType || '';
			var isActive = toID(set.teraType || '') === toID(requiredTeraType);
			var baseForCompare = dex.species.get(species.baseSpecies || species.name);
			var formeStats = teraFormeSpecies.baseStats || {};
			var baseStatsForCompare = baseForCompare.baseStats || {};
			var spriteName = teraFormeSpecies.spriteid;
			var borderColor = isActive ? '#4CAF50' : '#888';
			var equipTooltip = 'Click to set Tera type to ' + requiredTeraType;
			var cardBuf = '';
			cardBuf += '<div style="width:' + cardWidth + 'px; flex-shrink:0;">';
			cardBuf += '<div style="display:flex; width:100%; gap:0;">';
			cardBuf += '<button name="selectTeraForme" title="' + BattleLog.escapeHTML(equipTooltip) + '" style="background:none; border:3px solid ' + borderColor + '; border-radius:10px 0 0 10px; cursor:pointer; padding-bottom:6px; display:flex; flex-direction:column; width:140px; overflow:hidden;">';
			cardBuf += '<div style="position:relative; width:128px; height:128px; right:4px; margin:0 auto;">';
			cardBuf += '<div style="position:absolute; top:4px; left:4px; z-index:2; display:flex; flex-direction:column; gap:1px;">';
			var formeTypes = teraFormeSpecies.types || [];
			for (var ti = 0; ti < formeTypes.length; ti++) { cardBuf += Dex.getTypeIcon(formeTypes[ti]); }
			cardBuf += '</div>';
			cardBuf += Dex.getDex2dImg(teraFormeSpecies, { shiny: !!this.curSet.shiny, appearance: this.curSet.appearance || (this.curSet.shiny ? 'shiny' : 'regular'), alt: teraFormeSpecies.name, style: 'width:128px; height:128px; position: relative; top: 6px; object-fit:contain;' });
			cardBuf += '<img src="' + Dex.resourcePrefix + 'sprites/types/Tera' + requiredTeraType + '.png" ' + 'alt="" ' + 'style="position:absolute; top:-4px; right:-4px; width:36px; height:36px; object-fit:contain; z-index:2; filter:drop-shadow(2px 2px 2px rgba(0,0,0,0.5));" />';
			cardBuf += '</div>';
			cardBuf += '<span style="font-size: 12px; text-align:center; margin-top:6px; margin-bottom:2px;">' + BattleLog.escapeHTML(teraFormeSpecies.name) + '</span>';
			cardBuf += '<div style="background:#111; width:calc(100% + 16px); margin:auto 0 -8px -8px; display:flex; align-items:center; justify-content:center; gap:4px;">';
			cardBuf += '<span style="width:20px; height:20px; display:inline-block; background:transparent url(' + Dex.resourcePrefix + 'sprites/types/Tera' + requiredTeraType + '.png) no-repeat center center; background-size:20px 20px;"></span>';
			cardBuf += '<span style="font-size:14px; color:white;">' + BattleLog.escapeHTML(requiredTeraType) + ' Tera Type</span>';
			cardBuf += '</div>';
			cardBuf += '</button>';
			cardBuf += '<div class="mega-sidebar" style="background:#e5e5e5; width:110px; gap:2px;">';
			var statList = [ ['HP', 'hp'], ['Atk', 'atk'], ['Def', 'def'], ['SpA', 'spa'], ['SpD', 'spd'], ['Spe', 'spe'],];
			for (var st = 0; st < statList.length; st++) {
				var label = statList[st][0];
				var key = statList[st][1];
				var oldValue = baseStatsForCompare[key] || 0;
				var newValue = formeStats[key] || 0;
				var color = '#888';
				if (newValue > oldValue) color = '#3b82f6';
				if (newValue < oldValue) color = '#dc2626';
				var barWidth = Math.min(100, newValue * 100 / 255);
				var barHue = Math.floor(newValue * (key === 'hp' ? 343 : 475) / 714);
				if (barHue > 360) barHue = 360;
				if (barHue <= 25) barHue = Math.floor(barHue * 0.5);
				else if (barHue >= 300) barHue = Math.floor(barHue * 1);
				else { var barM = 0.5 + (barHue - 25) * (1 - 0.5) / (300 - 25); barHue = Math.floor(barHue * barM); }
				var barColor = 'hsl(' + barHue + ',60%,75%)';
				cardBuf += '<div style="display:flex; align-items:center; border-radius:4px; padding:0px 1px; font-size:12px; gap:2px; background:linear-gradient(to right, ' + barColor + ' 0, ' + barColor + ' ' + barWidth + 'px, transparent ' + barWidth + 'px, transparent 100%);">';
				cardBuf += '<span style="font-weight:bold; width:28px;">' + label + '</span>';
				cardBuf += '<span style="width:25px; text-align:center;">' + oldValue + '</span>';
				cardBuf += '→ ';
				cardBuf += '<span style="color:' + color + '; width:25px; text-align:center; font-weight:bold;">' + newValue + '</span>';
				cardBuf += '</div>';
			}
			cardBuf += '<div style="border-radius:4px; padding:1px; font-size:12px;">';
			cardBuf += '<b>Guard Action</b>';
			var guardActions = teraFormeSpecies.guardAction || [];
			if (!Array.isArray(guardActions)) guardActions = [guardActions];
			if (guardActions.length) {
				for (var ga = 0; ga < guardActions.length; ga++) {
					var guardMove = dex.moves.get(guardActions[ga]);
					if (guardMove && guardMove.exists) { cardBuf += '<div>' + BattleLog.escapeHTML(guardMove.name) + '</div>'; }
				}
			} else { cardBuf += '<div style="margin-top:2px;">None</div>'; }
			cardBuf += '</div>';
			cardBuf += '<div style="border-radius:4px; padding:1px; font-size:12px;">';
			cardBuf += '<b>Ability Set</b>';
			var primaryAbility = (teraFormeSpecies.abilities && teraFormeSpecies.abilities['0']) || '&mdash;';
			var secondaryAbility = (teraFormeSpecies.abilities && teraFormeSpecies.abilities['1']) || '&mdash;';
			cardBuf += '<div style="margin-top:2px;">' + BattleLog.escapeHTML(primaryAbility || 'Unknown') + '</div>';
			cardBuf += '<div style="margin-top:1px;">' + BattleLog.escapeHTML(secondaryAbility || 'Unknown') + '</div>';
			cardBuf += '</div>';
			cardBuf += '</div>'; // sidebar
			cardBuf += '</div>'; // card wrapper
			cardBuf += '</div>'; // outer wrapper
			var buf = '';
			buf += '<div style="width:100%; max-width:95vw;">';
			buf += '<p style="font-size:20px;">' + '<strong>Tera Forme</strong> ' + '<button name="close" class="button">Cancel</button>' + '</p>';
			buf += '<p style="width:unset;">' + BattleLog.escapeHTML(species.name) + ' changes forme when Terastallized into its required Tera type.</p>';
			buf += '<div style="display:flex; flex-direction:row; flex-wrap:nowrap; gap:0; padding-bottom:8px; width:100%;">';
			buf += cardBuf;
			buf += '</div>';
			buf += '</div>';
			this.$el.html(buf).appendTo('body');
			this.$el.css({ width: (cardWidth + 40) + 'px', maxWidth: '95vw', boxSizing: 'border-box' });
		},
		selectTeraForme: function () {
			this.curSet.teraType = this.teraFormeSpecies.requiredTeraType || '';
			this.close();
			this.applyChanges();
		},
		applyChanges: function () {
			this.room.save();
			var species = this.room.curTeam.dex.species.get(this.curSet.species);
			var teraType = this.room.getEffectiveTeraType(this.curSet, species);
			var $teamchart = this.room.$('.teamchart li[value="' + this.chartIndex + '"]');
			$teamchart.find('button.teratype').attr('value', teraType);
			$teamchart.find('button.teratype img')
				.attr('src', Dex.resourcePrefix + 'sprites/types/Tera' + teraType + '.png')
				.attr('alt', teraType);
			var $topTeraBtn = this.room.$('button.teratype[name=teraType]');
			$topTeraBtn.attr('value', teraType);
			$topTeraBtn.find('img').attr('src', Dex.resourcePrefix + 'sprites/types/Tera' + teraType + '.png').attr('alt', teraType);
			this.room.refreshMegaIcons(this.curSet, $teamchart);
			this.room.refreshTeraFormeIcon(this.curSet, $teamchart);
			if (this.room.curSet === this.curSet) {
				this.room.refreshMegaIcons(this.curSet);
				this.room.refreshTeraFormeIcon(this.curSet);
			}
			if (this.room.curSet === this.curSet && this.room.curChartType === 'ability') { this.room.updateAbilitySetsForm(); }
		}
	});
	//region Type Popup
	var TypePopup = this.TypePopup = Popup.extend({
		type: 'semimodal',
		initialize: function (data) {
			this.room = data.room;
			this.curSet = data.curSet;
			this.chartIndex = data.index;
			this.species = data.species;
			this.$el.addClass('type-popup');
			var room = this.room;
			var species = this.species;
			var types = species.types || [];
			var chart = room.computeTypeChart(types);
			var buf = '';
			buf += '<div>';
			buf += '<p style="font-size:20px;"><strong>' + BattleLog.escapeHTML(species.name) + ' Type Chart</strong> <button name="close" class="button">Cancel</button></p>';
			buf += room.renderTypeChartSection(chart, {});
			if (types.length === 2) {
				buf += '<div style="margin-top:10px;">';
				buf += '<button type="button" name="toggleDetails" class="button" style="width:100%;">Show details &#9662;</button>';
				buf += '<div class="typechart-details-section" style="display:none; margin-top:14px;">';
				for (var ti = 0; ti < types.length; ti++) {
					var typeChart = room.computeTypeChart([types[ti]]);
					buf += '<p style="text-align:center; font-weight:bold; text-decoration:underline; margin-bottom:6px;">' + BattleLog.escapeHTML(types[ti]) + ' only</p>';
					buf += room.renderTypeChartSection(typeChart, { colWidth: 220, immWidth: 150 });
					if (ti < types.length - 1) buf += '<hr style="margin:14px 0;" />';
				}
				buf += '</div>';
				buf += '</div>';
			}
			buf += '</div>';
			this.$el.html(buf).appendTo('body');
		},
		toggleDetails: function () {
			var $section = this.$el.find('.typechart-details-section');
			var $button = this.$el.find('button[name=toggleDetails]');
			var isOpen = $section.is(':visible');
			$section.css('display', isOpen ? 'none' : 'block');
			$button.html(isOpen ? 'Show details &#9662;' : 'Hide details &#9652;');
		}
	});
	//region Tera Type Popup
	var TeraTypePopup = this.TeraTypePopup = Popup.extend({
		type: 'semimodal',
		initialize: function (data) {
			this.room = data.room;
			this.curSet = data.curSet;
			this.chartIndex = data.index;
			var species = this.room.curTeam.dex.species.get(this.curSet.species);
			var currentTeraType = this.room.getEffectiveTeraType(this.curSet, species);
			var restriction = this.room.getTeraTypeRestriction(species);
			var types = Dex.types.all().filter(function (t) { return t.name !== 'Banal'; });
			var buf = '';
			buf += '<p>Select Tera Type or <button name="close" class="button">Cancel</button></p>';
			buf += '<div style="display: grid; grid-template-columns: repeat(5, 1fr);">';
			for (var i = 0; i < types.length; i++) {
				var type = types[i];
				var isSelected = (currentTeraType === type.name);
				var isLegal = this.room.isTeraTypeLegal(species, type.name, restriction);
				buf += '<button name="selectType" value="' + type.name + '" style="';
				buf += 'position: relative; border: 2px solid ' + (isLegal ? (isSelected ? '#4CAF50' : '#ddd') : '#dc2626') + '; ';
				buf += (isSelected && !isLegal ? 'box-shadow: 0 0 0 2px #4CAF50 inset; ' : '');
				buf += 'border-radius: 4px; cursor: pointer; display: flex; flex-direction: column; align-items: center;';
				buf += (isLegal ? '' : ' opacity: 0.55;');
				buf += '" title="' + type.name + (isLegal ? '' : ' (illegal on ' + species.name + ')') + '">';
				buf += '<div style="position:relative; width:32px; height:32px;">';
				buf += '<img src="' + Dex.resourcePrefix + 'sprites/types/Tera' + type.name + '.png" alt="' + type.name + '" style="width: 32px; height: 32px; object-fit: contain;' + (isLegal ? '' : ' filter: grayscale(1) saturate(0);') + '" />';
				if (!isLegal) {
					buf += '<div style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; pointer-events:none;">';
					buf += '<span style="border: 1.5px solid #dc2626; border-radius: 4px; background: rgba(0,0,0,0.65); padding: 1px 3px; font-weight:900; font-size:6.5px; line-height:1.4; letter-spacing:0.2px; color:#fff; text-transform:uppercase;">ILLEGAL</span>';
					buf += '</div>';
				}
				buf += '</div>';
				buf += '<span style="font-size: 10px; text-align: center;' + (isLegal ? '' : ' color:#dc2626;') + '">' + type.name + '</span>';
				buf += '</button>';
			}
			buf += '</div>';
			if (restriction) {
				buf += '<hr style="margin:10px 0; border:none; border-top:1px solid #ddd;" />';
				var explanation = restriction.mode === 'only'
					? BattleLog.escapeHTML(species.name) + ' can only Terastallize into the ' + BattleLog.escapeHTML(restriction.type) + ' type.'
					: BattleLog.escapeHTML(species.name) + ' cannot Terastallize into the ' + BattleLog.escapeHTML(restriction.types.join(' or ')) + ' type' + (restriction.types.length > 1 ? 's' : '') + '.';
				buf += '<p style="text-align:center; font-size:12px; opacity:0.85; margin:0;">' + explanation + '</p>';
			}
			this.$el.html(buf).appendTo('body');
		},
		selectType: function (value) {
			var species = this.room.curTeam.dex.species.get(this.curSet.species);
			var defaultTeraType = this.room.getEffectiveTeraType({}, species);
			if (value === defaultTeraType) { delete this.curSet.teraType; }
			else { this.curSet.teraType = value; }
			this.close();
			this.room.save();
			// Update the tera type icon without focusing/updating the whole view
			var teraType = this.room.getEffectiveTeraType(this.curSet, species);
			var $teamchart = this.room.$('.teamchart li[value="' + this.chartIndex + '"]');
			$teamchart.find('button.teratype').attr('value', teraType);
			$teamchart.find('button.teratype img').attr('src', Dex.resourcePrefix + 'sprites/types/Tera' + teraType + '.png').attr('alt', teraType);
			this.room.refreshMegaIcons(this.curSet, $teamchart);
			if (this.room.curSet === this.curSet) {
				// Also refresh the always-visible top-form Tera Type button (outside .teamchart) and any
				// currently-open ability chart, since mega/tera-conditional ability sections depend on it.
				var $topTeraBtn = this.room.$('button.teratype[name=teraType]');
				$topTeraBtn.attr('value', teraType);
				$topTeraBtn.find('img').attr('src', Dex.resourcePrefix + 'sprites/types/Tera' + teraType + '.png').attr('alt', teraType);
				this.room.refreshMegaIcons(this.curSet);
				this.room.refreshGuardActionForAbility();
				if (this.room.curChartType === 'ability') this.room.updateAbilitySetsForm();
			}
		}
	});
})(window, jQuery);