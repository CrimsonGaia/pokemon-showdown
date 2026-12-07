/**
 * Search
 * Basically just an improved version of utilichart
 * Dependencies: jQuery, battledata, search-index
 * Optional dependencies: pokedex, moves, items, abilities
 * @author Guangcong Luo <guangcongluo@gmail.com>
 */
(function (exports, $) {
	'use strict';
	function Search(elem, viewport) {
		this.$el = $(elem);
		this.el = this.$el[0];
		this.$viewport = (viewport ? $(viewport) : $(window));
		this.urlRoot = '';
		this.q = undefined; // uninitialized
		this.exactMatch = false;
		this.resultSet = null;
		this.filters = null;
		this.sortCol = null;
		this.renderedIndex = 0;
		this.renderingDone = true;
		this.externalFilter = false;
		this.cur = {};
		this.$inputEl = null;
		this.gen = 9;
		this.mod = null;
		this.engine = new DexSearch();
		window.search = this;
		var self = this;
		this.$el.on('click', '.more button', function (e) {
			e.preventDefault();
			self.updateScroll(true);
		});
		this.$el.on('click', '.filter', function (e) {
			e.preventDefault();
			self.removeFilter(e);
			if (self.$inputEl) self.$inputEl.focus();
		});
		this.$el.on('click', '.itemclasschip[data-tag]', function (e) {
			e.preventDefault();
			e.stopPropagation();
			e.stopImmediatePropagation();
			var itemClass = e.currentTarget.dataset.tag;
			self.engine.addFilter(['itemclass', itemClass]);
			self.filters = self.engine.filters;
			self.find('');
			if (self.$inputEl) self.$inputEl.focus();
			return false;
		});
		this.$el.on('click', '.sortcol', function (e) {
			e.preventDefault();
			e.stopPropagation();
			if (e.currentTarget.name === 'openViewMode' || e.currentTarget.name === 'openOtherFilters') return;
			var sortCol = e.currentTarget.dataset.sort;
			self.engine.toggleSort(sortCol);
			self.sortCol = self.engine.sortCol;
			self.find('');
		});
		this.$el.on('click', 'button[name=openViewMode]', function (e) {
			e.preventDefault();
			var searchType = self.engine && self.engine.typedSearch && self.engine.typedSearch.searchType;
			var popupClass = searchType === 'move' ? MoveViewModePopup : (searchType === 'item' ? ItemViewModePopup : PokemonViewModePopup);
			app.addPopup(popupClass, { search: self, sourceEl: e.currentTarget });
		});
		this.$el.on('click', 'button[name=openOtherFilters]', function (e) {
			e.preventDefault();
			app.addPopup(OtherFiltersPopup, { search: self, sourceEl: e.currentTarget });
		});
	}
	Search.prototype.refreshDisplay = function () {
		this.renderedIndex = 0;
		this.renderingDone = false;
		this.updateScroll();
	};
	Search.prototype.$ = function (query) { return this.$el.find(query); };
	var POKEMON_GRID_TYPE_COLORS = {
		normal: '#d9d7b3',
		fire: '#f6c19a',
		water: '#a9c9f7',
		electric: '#f7e08e',
		grass: '#b7e0a5',
		ice: '#bfeaf1',
		fighting: '#d9a08c',
		poison: '#c7a4d9',
		ground: '#dec9a2',
		flying: '#c7d6f5',
		psychic: '#f3adc3',
		bug: '#cfdb95',
		rock: '#cbb99c',
		ghost: '#b4acd9',
		dragon: '#a99cf0',
		dark: '#b6aca4',
		steel: '#cbd1de',
		fairy: '#f4c5e0'
	};
	function blendHexWithWhite(hex, amount) {
		hex = (hex || '#e6e6e6').replace('#', '');
		if (hex.length !== 6) return '#e6e6e6';
		var r = parseInt(hex.substr(0, 2), 16);
		var g = parseInt(hex.substr(2, 2), 16);
		var b = parseInt(hex.substr(4, 2), 16);
		r = Math.round(r + (255 - r) * amount);
		g = Math.round(g + (255 - g) * amount);
		b = Math.round(b + (255 - b) * amount);
		var rr = r.toString(16).padStart(2, '0');
		var gg = g.toString(16).padStart(2, '0');
		var bb = b.toString(16).padStart(2, '0');
		return '#' + rr + gg + bb;
	}
	function blendHexWithDark(hex, amount) {
		hex = (hex || '#e6e6e6').replace('#', '');
		if (hex.length !== 6) return '#282c30';
		var r = parseInt(hex.substr(0, 2), 16);
		var g = parseInt(hex.substr(2, 2), 16);
		var b = parseInt(hex.substr(4, 2), 16);
		var dr = 0x28, dg = 0x2c, db = 0x30;
		r = Math.round(r + (dr - r) * amount);
		g = Math.round(g + (dg - g) * amount);
		b = Math.round(b + (db - b) * amount);
		var rr = r.toString(16).padStart(2, '0');
		var gg = g.toString(16).padStart(2, '0');
		var bb = b.toString(16).padStart(2, '0');
		return '#' + rr + gg + bb;
	}
	function isDarkTheme() { return !!(document.documentElement && document.documentElement.classList.contains('dark')); }
	function hashLabelColor(label) {
		var hash = 0;
		for (var i = 0; i < label.length; i++) { hash = (hash * 31 + label.charCodeAt(i)) | 0; }
		var hue = Math.abs(hash) % 360;
		return 'hsl(' + hue + ', 32%, 90%)';
	}
	Search.prototype.getCategoryDisplay = function (category) {
		var displayMode = Dex.prefs('categorydisplay') || 'icons';
		var icon = Dex.getCategoryIcon(category);
		var text = category ? category.charAt(0).toUpperCase() + category.slice(1) : '';
		// Color mapping for categories
		var categoryColors = { 'Physical': '#F08030', 'Special': '#4DB8A8', 'Status': '#A8A878' };
		var color = categoryColors[text] || '#000';
		if (displayMode === 'text') { return '<span style="font-size: 10px; font-weight: bold; color: ' + color + ';">' + text + '</span>'; } 
		else if (displayMode === 'both') {
			// Remove the hidden span from the icon and show text below
			var iconOnly = icon.replace(/<span[^>]*>.*?<\/span>/g, '');
			return '<div style="display: inline-block; text-align: center;">' + iconOnly + '<div style="font-size: 8px; font-weight: bold; line-height: 1; margin-top: -1px; color: ' + color + ';">' + text + '</div></div>';
		} else { return icon; } // icons (default)
	};
	Search.prototype.getCategoryFlagFilter = function (category) {
		var cat = category ? category.charAt(0).toUpperCase() + category.slice(1) : '';
		switch (cat) {
			case 'Physical': return 'sepia(100%) saturate(300%) hue-rotate(-10deg) brightness(0.9)'; // Orange tint for physical moves
			case 'Special': return 'sepia(100%) saturate(345%) hue-rotate(85deg) brightness(1.0)'; // Greenish tint for special moves with deeper coloration
			case 'Status': return 'sepia(100%) saturate(50%) hue-rotate(30deg) brightness(0.85)'; // Olive/gray tint for status moves
			default: return 'none';
		}
	};
	Search.prototype.getCritChance = function (critRatio) {
		const chances = [
			'1/96',  // 0  (-4)
			'1/64',  // 1  (-3)
			'1/48',  // 2  (-2)
			'1/32',  // 3  (-1)
			'1/24',  // 4  (+0)
			'1/16',  // 5  (+1)
			'1/12',  // 6  (+2)
			'1/8',   // 7  (+3)
			'1/6',   // 8  (+4)
			'1/4',   // 9  (+5)
			'1/3',   // 10 (+6)
			'1/2',   // 11 (+7)
			'2/3',   // 12 (+8)
			'3/4',   // 13 (+9)
			'5/6',   // 14 (+10)
			'Always' // 15 (+11)
		];
		let stage = Math.max(0, critRatio || 0);
		if (stage >= chances.length) return 'Always';
		return chances[stage];
	};
	Search.prototype.getCategoryTextColor = function (category) {
		var cat = category ? category.charAt(0).toUpperCase() + category.slice(1) : '';
		switch (cat) {
			case 'Physical':
				return '#F08030';
			case 'Special':
				return '#4DB8A8';
			case 'Status':
				return '#A8A878';
			default:
				return '#000';
		}
	};
	// Search functions
	Search.prototype.find = function (query, firstElem) {
		if (!this.engine.find(query)) return; // nothing changed
		this.exactMatch = this.engine.exactMatch;
		this.q = this.engine.query;
		this.resultSet = this.engine.results;
		if (firstElem) {
			this.resultSet = [[this.engine.typedSearch.searchType, firstElem]].concat(this.resultSet);
			if (this.resultSet.length > 1 && ['sortpokemon', 'sortmove', 'sortitem'].includes(this.resultSet[1][0])) {
				var sortRow = this.resultSet[1];
				this.resultSet[1] = this.resultSet[0];
				this.resultSet[0] = sortRow;
			}
		}
		if (this.filters) { this.resultSet = [['html', this.getFilterText()]].concat(this.resultSet); }
		this.renderedIndex = 0;
		this.renderingDone = false;
		this.updateScroll();
		return true;
	};
	Search.prototype.addFilter = function (node) {
		if (!node.dataset.entry) return false;
		var entry = node.dataset.entry.split('|');
		var result = this.engine.addFilter(entry);
		this.filters = this.engine.filters;
		return result;
	};
	Search.prototype.removeFilter = function (e) {
		var result;
		if (e) { result = this.engine.removeFilter(e.currentTarget.value.split(':')); } 
		else { result = this.engine.removeFilter(); }
		this.filters = this.engine.filters;
		this.find('');
		return result;
	};
	Search.prototype.getFilterText = function (q) {
		var buf = '<p>Filters: ';
		for (var i = 0; i < this.filters.length; i++) {
			var text = this.filters[i][1];
			if (this.filters[i][0] === 'move') text = Dex.moves.get(text).name;
			if (this.filters[i][0] === 'pokemon') text = Dex.species.get(text).name;
			if (this.filters[i][0] === 'itemclass') text = ITEM_CLASS_LABELS[this.filters[i][1]] || this.filters[i][1];
			if (this.filters[i][0] === 'range') text = Search.getRangeLabel(text);
			if (this.filters[i][0] === 'typecount') text = (text === '1' ? 'Mono-type' : 'Dual-type');
			if (DexSearch.matchupKinds.indexOf(this.filters[i][0]) >= 0) text = this.getMatchupSubject(this.filters[i][1]).name + ' ' + this.filters[i][0];
			buf += '<button class="filter" value="' + BattleLog.escapeHTML(this.filters[i].join(':')) + '">' + text + ' <i class="fa fa-times-circle"></i></button> ';
		}
		if (!q) buf += '<small style="color: #888">(backspace = delete filter)</small>';
		if (this.extraFilterRowHTML) buf += '<span style="float:right">' + this.extraFilterRowHTML + '</span>';
		return buf + '</p>';
	};
	Search.prototype.updateScroll = function (forceAdd) {
		if (this.renderingDone) return;
		var resultSet = this.resultSet;
		var isPokemonGrid = this.isPokemonGridMode();
		var isItemGrid = this.isItemGridMode();
		var isMoveGrid = this.isMoveGridMode();
		if (isPokemonGrid || isItemGrid || isMoveGrid) {
			var i = this.renderedIndex;
			var finalIndex = i + (forceAdd ? 255 : 255);
			if (finalIndex > resultSet.length) finalIndex = resultSet.length;
			var buf = '';
			var sectionRowOpen = false;
			var beforeFirstHeader = true;
			while (i < finalIndex) {
				var row = resultSet[i];
				var errorMessage = '';
				var label;
				if ((label = this.engine.filterLabel(row[0]))) { errorMessage = '<span class="col filtercol"><em>' + label + '</em></span>'; }
				else if ((label = this.engine.illegalLabel(row[1]))) { errorMessage = '<span class="col illegalcol"><em>' + label + '</em></span>'; }
				var mStart = 0;
				var mEnd = 0;
				if (row.length > 3) {
					mStart = row[2];
					mEnd = row[3];
				}
				if (row[0] === 'header') { beforeFirstHeader = false; }
				if (isMoveGrid && beforeFirstHeader && row[0] === 'move') {
					var selectedMoveDivisor = this.getMoveGridIconDivisor(2);
					var selectedMoveStatsLayout = this.getMoveGridStatsLayout(2);
					var selectedMoveTypeStack = this.getMoveGridTypeStack(2);
					buf += '<li class="result move-grid-section-wrapper"><div class="move-grid-section-row" style="--move-grid-cols:2;--move-grid-icon-divisor:' + selectedMoveDivisor + ';--move-grid-stats-inline-display:' + selectedMoveStatsLayout.inline + ';--move-grid-stats-below-display:' + selectedMoveStatsLayout.below + ';--move-grid-name-gap:' + this.getMoveGridNameGap(2) + 'px;--move-grid-type-1st-position:' + selectedMoveTypeStack.firstIconPosition + ';--move-grid-type-2nd-position:' + selectedMoveTypeStack.secondIconPosition + '">';
					buf += this.renderRow(row[1], row[0], mStart, mEnd, errorMessage, row[1] in this.cur ? ' class="cur"' : '', true);
					buf += '</div></li>';
					i++;
					continue;
				}
				if ((isItemGrid || isMoveGrid) && row[0] === 'header') {
					if (sectionRowOpen) { buf += '</div></li>'; sectionRowOpen = false; }
					buf += this.renderRow(row[1], row[0], mStart, mEnd, errorMessage, '');
					// force small trailing sections (fewer than a full row of columns) into 1 row,
					// instead of stretching across the full grid width
					var sectionCount = 0;
					for (var j = i + 1; j < resultSet.length && resultSet[j][0] !== 'header'; j++) sectionCount++;
					if (isItemGrid) {
						var itemColumnCount = Dex.prefs('itemcolumns') || 4;
						if (sectionCount > 0 && sectionCount < itemColumnCount) {
							buf += '<li class="result item-grid-section-wrapper"><div class="item-grid-section-row" style="--item-grid-cols:' + itemColumnCount + '">';
							sectionRowOpen = true;
						}
					} else {
						var moveColumnCount = this.getMoveGridColumns();
						// A section of exactly 4 also gets forced (into 2 columns/2 rows), since moveColumnCount
						// tops out at 3 and would otherwise leave a 4-move section to uneven column-count balancing.
						if (sectionCount > 0 && (sectionCount <= moveColumnCount || sectionCount === 4)) {
							var sectionColumnCount = sectionCount === 4 ? 2 : Math.max(sectionCount, 2);
							var sectionDivisor = this.getMoveGridIconDivisor(sectionColumnCount);
							var sectionStatsLayout = this.getMoveGridStatsLayout(sectionColumnCount);
							var sectionTypeStack = this.getMoveGridTypeStack(sectionColumnCount);
							buf += '<li class="result move-grid-section-wrapper"><div class="move-grid-section-row" style="--move-grid-cols:' + sectionColumnCount + ';--move-grid-icon-divisor:' + sectionDivisor + ';--move-grid-stats-inline-display:' + sectionStatsLayout.inline + ';--move-grid-stats-below-display:' + sectionStatsLayout.below + ';--move-grid-name-gap:' + this.getMoveGridNameGap(sectionColumnCount) + 'px;--move-grid-type-1st-position:' + sectionTypeStack.firstIconPosition + ';--move-grid-type-2nd-position:' + sectionTypeStack.secondIconPosition + '">';
							sectionRowOpen = true;
						}
					}
					i++;
					continue;
				}
				buf += this.renderRow( row[1], row[0], mStart, mEnd, errorMessage, row[1] in this.cur ? ' class="cur"' : '', sectionRowOpen);
				i++;
			}
			if (sectionRowOpen) buf += '</div></li>';
			if (!this.renderedIndex) {
				var ambientMoveDivisor = this.getMoveGridIconDivisor(this.getMoveGridColumns());
				var ambientMoveStatsLayout = this.getMoveGridStatsLayout(this.getMoveGridColumns());
				var ambientMoveTypeStack = this.getMoveGridTypeStack(this.getMoveGridColumns());
				var pokemonColumns = isPokemonGrid ? this.getPokemonGridColumns() : 0;
				var gridColumnStyle = isItemGrid ? ' style="column-count:' + (Dex.prefs('itemcolumns') || 4) + '"' :
					isMoveGrid ? ' style="column-count:' + this.getMoveGridColumns() + ';--move-grid-cols:' + this.getMoveGridColumns() + ';--move-grid-icon-divisor:' + ambientMoveDivisor + ';--move-grid-stats-inline-display:' + ambientMoveStatsLayout.inline + ';--move-grid-stats-below-display:' + ambientMoveStatsLayout.below + ';--move-grid-name-gap:' + this.getMoveGridNameGap(this.getMoveGridColumns()) + 'px;--move-grid-type-1st-position:' + ambientMoveTypeStack.firstIconPosition + ';--move-grid-type-2nd-position:' + ambientMoveTypeStack.secondIconPosition + '"' :
					isPokemonGrid ? ' style="--pokemon-grid-cols:' + pokemonColumns + '"' : '';
				var gridClass = isPokemonGrid ? 'pokemon-grid-view' : (isItemGrid ? 'item-grid-view' : 'move-grid-view');
				this.el.innerHTML = '<ul class="utilichart ' + gridClass + '"' + gridColumnStyle + '>' + buf + (i < resultSet.length ? '<li class="result more"><p><button class="button big">More</button></p></li>' : '') + '</ul>';
				this.moreVisible = i < resultSet.length;
			} else {
				if (this.moreVisible) {
					this.$el.find('.more').remove();
					this.moreVisible = false;
				}
				$(this.el.firstChild).append(buf + (i < resultSet.length ? '<li class="result more"><p><button class="button big">More</button></p></li>' : ''));
				this.moreVisible = i < resultSet.length;
			}
			this.renderedIndex = i;
			this.renderingDone = i >= resultSet.length;
			return;
		}
		var top = this.$viewport.scrollTop();
		var bottom = top + this.$viewport.height();
		var windowHeight = $(window).height();
		var i = this.renderedIndex;
		var finalIndex = Math.floor(bottom / 33) + 1;
		if (!forceAdd && finalIndex <= i) return;
		if (finalIndex < i + 20) finalIndex = i + 20;
		if (bottom - top > windowHeight && !i) finalIndex = 20;
		if (forceAdd && finalIndex > i + 40) finalIndex = i + 40;
		var buf = '';
		while (i < finalIndex) {
			if (!resultSet[i]) {
				this.renderingDone = true;
				break;
			}
			var row = resultSet[i];
			var errorMessage = '';
			var label;
			if ((label = this.engine.filterLabel(row[0]))) { errorMessage = '<span class="col filtercol"><em>' + label + '</em></span>'; } 
			else if ((label = this.engine.illegalLabel(row[1]))) { errorMessage = '<span class="col illegalcol"><em>' + label + '</em></span>'; }
			var mStart = 0;
			var mEnd = 0;
			if (row.length > 3) {
				mStart = row[2];
				mEnd = row[3];
			}
			buf += this.renderRow(row[1], row[0], mStart, mEnd, errorMessage, row[1] in this.cur ? ' class="cur"' : '');
			i++;
		}
		if (!this.renderedIndex) {
			this.el.innerHTML = '<ul class="utilichart" style="height:' + (resultSet.length * 33) + 'px">' + buf + (!this.renderingDone ? '<li class="result more"><p><button class="button big">More</button></p></li>' : '') + '</ul>';
			this.moreVisible = true;
		} else {
			if (this.moreVisible) {
				this.$el.find('.more').remove();
				if (!forceAdd) this.moreVisible = false;
			}
			$(this.el.firstChild).append(buf + (forceAdd && !this.renderingDone ? '<li class="result more"><p><button class="button big">More</button></p></li>' : ''));
		}
		this.renderedIndex = i;
	};
	Search.prototype.setType = function (qType, format, set, cur) {
		this.engine.setType(qType, format, set);
		this.filters = this.engine.filters;
		this.sortCol = this.engine.sortCol;
		this.cur = cur || {};
		var firstElem;
		for (var id in cur) {
			firstElem = id;
			break;
		}
		this.find('', firstElem);
	};
	Search.prototype.isPokemonGridMode = function () { return this.engine && this.engine.typedSearch && this.engine.typedSearch.searchType === 'pokemon' && (Dex.prefs('dexdisplay') || 'grid') === 'grid'; };
	Search.prototype.isItemGridMode = function () { return this.engine && this.engine.typedSearch && this.engine.typedSearch.searchType === 'item'; };
	Search.prototype.isMoveGridMode = function () { return this.engine && this.engine.typedSearch && this.engine.typedSearch.searchType === 'move' && (Dex.prefs('movedisplay') || 'grid') === 'grid'; };
	Search.prototype.getMoveGridColumns = function () { return Math.min(Math.max(Dex.prefs('movecolumns') || 3, 2), 3); };
	Search.prototype.getPokemonGridColumns = function () { return Math.min(Math.max(Dex.prefs('dexcolumns') || 4, 2), 6); };
	// Flag icons are shown at a fixed fraction (1/2) of their native 132x32 size, regardless of
	// column count.
	Search.prototype.getMoveGridIconDivisor = function () { return 2; };
	Search.prototype.getMoveGridStatsLayout = function (columnCount) { return { inline: 'none', below: 'grid' }; };
	Search.prototype.getMoveGridTypeStack = function (columnCount) { return columnCount === 2 ? { firstIconPosition: 'relative', secondIconPosition: 'absolute' } : { firstIconPosition: 'static', secondIconPosition: 'static' }; };
	Search.prototype.getMoveGridNameGap = function () { return 2; };
	// region Rendering functions
	// These all have static versions
	Search.prototype.renderRow = function (id, type, matchStart, matchLength, errorMessage, attrs, forceDiv) {
		// errorMessage = '<span class="col illegalcol"><em>' + errorMessage + '</em></span>';
		switch (type) {
			case 'html':
				return '<li class="result">' + id + '</li>';
			case 'header':
				return '<li class="result"><h3>' + id + '</h3></li>';
			case 'sortpokemon':
				return this.renderPokemonSortRow();
			case 'sortmove':
				return this.renderMoveSortRow();
			case 'sortitem':
				return this.renderItemSortRow();
			case 'pokemon':
				var pokemon = this.engine.dex.species.get(id);
				if (this.isPokemonGridMode()) { return this.renderPokemonGridRow(pokemon, matchStart, matchLength, errorMessage, attrs); }
				return this.renderPokemonRow(pokemon, matchStart, matchLength, errorMessage, attrs);
			case 'move':
				var move = this.engine.dex.moves.get(id);
				if (this.isMoveGridMode()) { return this.renderMoveGridRow(move, matchStart, matchLength, errorMessage, attrs, forceDiv); }
				return this.renderMoveRow(move, matchStart, matchLength, errorMessage, attrs);
			case 'item':
				var item = this.engine.dex.items.get(id);
				return this.renderItemGridRow(item, matchStart, matchLength, errorMessage, attrs, forceDiv);
			case 'ability':
				var ability = this.engine.dex.abilities.get(id);
				return this.renderAbilityRow(ability, matchStart, matchLength, errorMessage, attrs);
			case 'type':
				var type = { name: id[0].toUpperCase() + id.substr(1) };
				return this.renderTypeRow(type, matchStart, matchLength, errorMessage);
				//RETURN TO THIS
			case 'typecount':
				return this.renderTypeCountRow(id);
			case 'range':
				return this.renderRangeRow(id, errorMessage);
			case 'egggroup':
				// very hardcode
				var egName;
				if (id === 'humanlike') egName = 'Human-Like';
				else if (id === 'water1') egName = 'Water 1';
				else if (id === 'water2') egName = 'Water 2';
				else if (id === 'water3') egName = 'Water 3';
				if (egName) { if (matchLength > 5) matchLength++; } 
				else { egName = id[0].toUpperCase() + id.substr(1); }
				var egggroup = { name: egName };
				return this.renderEggGroupRow(egggroup, matchStart, matchLength, errorMessage);
			case 'tier':
			var tierTable = {
				'Reg α': "Reg α",
				'Reg Δ': "Reg Δ",
				'Reg ι': "Reg ι",
				'Reg β': "Reg β",
				'Reg ζ': "Reg ζ",
				'Reg γ': "Reg γ",
				'Reg Θ': "Reg Θ",
				'Reg ε': "Reg ε",
				'Reg λ': "Reg λ",
				'Reg ψ': "Reg ψ",
				'Reg ν': "Reg ν",
				'Reg φ': "Reg φ"
			};
			var tier = { name: tierTable[id] || id };
			return this.renderTierRow(tier, matchStart, matchLength, errorMessage);
			case 'category':
				var category = { name: id[0].toUpperCase() + id.substr(1), id: id };
				return this.renderCategoryRow(category, matchStart, matchLength, errorMessage);
			case 'weak':
			case 'resist':
			case 'immune':
				return this.renderMatchupRow(type, id, matchStart, matchLength, errorMessage);
			case 'flag':
				var flag = { name: id[0].toUpperCase() + id.substr(1), id: id };
				return this.renderFlagRow(flag, matchStart, matchLength, errorMessage);
			case 'tag':
				var tagName = (window.BattleTags && BattleTags[id] && BattleTags[id].name) || (id[0].toUpperCase() + id.substr(1));
				var tag = { name: tagName, id: id };
				return this.renderTagRow(tag, matchStart, matchLength, errorMessage);
			case 'guardaction':
				var gaMove = this.engine.dex.moves.get(id);
				return this.renderGuardActionRow(gaMove, matchStart, matchLength, errorMessage);
			case 'tier':
				var tierEntry = { name: id, id: id };
				return this.renderCategoryRow(tierEntry, matchStart, matchLength, errorMessage);
			case 'itemclass':
				var itemclass = {name: ITEM_CLASS_LABELS[id] || id[0].toUpperCase() + id.substr(1), id: id};
				return this.renderItemClassRow(itemclass, matchStart, matchLength, errorMessage);
			case 'article':
				var articleTitle = (window.BattleArticleTitles && BattleArticleTitles[id]) || (id[0].toUpperCase() + id.substr(1));
				var article = { name: articleTitle, id: id };
				return this.renderArticleRow(article, matchStart, matchLength, errorMessage);
		}
		return 'Error: not found';
	};
	Search.prototype.renderPokemonSortRow = function () {
		var buf = '<li class="result"><div class="sortrow">';
		buf += '<button class="sortcol numsortcol' + (this.sortCol === 'tier' ? ' cur' : '') + '" data-sort="tier">Tier</button>';
		buf += '<button class="sortcol pnamesortcol' + (this.sortCol === 'name' ? ' cur' : '') + '" data-sort="name">Name</button>';
		buf += '<button class="sortcol typesortcol' + (this.sortCol === 'type' ? ' cur' : '') + '" data-sort="type">Types</button>';
		buf += '<button class="sortcol abilitysortcol' + (this.sortCol === 'ability' ? ' cur' : '') + '" data-sort="ability">Abilities</button>';
		buf += '<button class="sortcol guardactionsortcol' + (this.sortCol === 'guardaction' ? ' cur' : '') + '" data-sort="guardaction">Guard Action</button>';
		buf += '<button class="sortcol statsortcol' + (this.sortCol === 'hp' ? ' cur' : '') + '" data-sort="hp">HP</button>';
		buf += '<button class="sortcol statsortcol' + (this.sortCol === 'atk' ? ' cur' : '') + '" data-sort="atk">Atk</button>';
		buf += '<button class="sortcol statsortcol' + (this.sortCol === 'def' ? ' cur' : '') + '" data-sort="def">Def</button>';
		if (this.engine.dex.gen >= 2) {
			buf += '<button class="sortcol statsortcol' + (this.sortCol === 'spa' ? ' cur' : '') + '" data-sort="spa">SpA</button>';
			buf += '<button class="sortcol statsortcol' + (this.sortCol === 'spd' ? ' cur' : '') + '" data-sort="spd">SpD</button>';
		} 
		else { buf += '<button class="sortcol statsortcol' + (this.sortCol === 'spa' ? ' cur' : '') + '" data-sort="spa">Spc</button>'; }
		buf += '<button class="sortcol statsortcol' + (this.sortCol === 'spe' ? ' cur' : '') + '" data-sort="spe">Spe</button>';
		buf += '<button class="sortcol statsortcol' + (this.sortCol === 'bst' ? ' cur' : '') + '" data-sort="bst">BST</button>';
		buf += '<button class="sortcol" name="openViewMode" style="float: right; width: auto; padding: 0 6px; border-left: 1px solid #999;"><i class="fa fa-sliders"></i> View Mode</button>';
		buf += '</div></li>';
		return buf;
	};
	Search.prototype.renderMoveSortRow = function () {
		var buf = '<li class="result"><div class="sortrow">';
		buf += '<button class="sortcol movenamecol' + (this.sortCol === 'name' ? ' cur' : '') + '" data-sort="name">Name</button>';
		buf += '<button class="sortcol typecol' + (this.sortCol === 'type' ? ' cur' : '') + '" data-sort="type">Type</button>';
		buf += '<button class="sortcol catcol' + (this.sortCol === 'category' ? ' cur' : '') + '" data-sort="category">Category</button>';
		buf += '<button class="sortcol flagssortcol' + (this.sortCol === 'flag' ? ' cur' : '') + '" data-sort="flag" style="margin-left: 12px;">Flags</button>';
		buf += '<button class="sortcol labelcol' + (this.sortCol === 'power' ? ' cur' : '') + '" data-sort="power" style="margin-left: 0;">Power</button>';
		buf += '<button class="sortcol widelabelcol' + (this.sortCol === 'accuracy' ? ' cur' : '') + '" data-sort="accuracy">Accuracy</button>';
		buf += '<button class="sortcol labelcol' + (this.sortCol === 'crit' ? ' cur' : '') + '" data-sort="crit" style="margin-left: 0;">Crit</button>';
		buf += '<button class="sortcol pplabelcol' + (this.sortCol === 'pp' ? ' cur' : '') + '" data-sort="pp" style="margin-left: 0;">PP</button>';
		buf += '<button class="sortcol" name="openOtherFilters" style="float: right; width: auto; padding: 0 6px; border-left: 1px solid #999;"><i class="fa fa-filter"></i> Other Filters</button>';
		buf += '<button class="sortcol" name="openViewMode" style="float: right; width: auto; padding: 0 6px; border-left: 1px solid #999;"><i class="fa fa-sliders"></i> View Mode</button>';
		buf += '</div></li>';
		return buf;
	};
	Search.prototype.renderItemSortRow = function () {
		var buf = '<li class="result"><div class="sortrow">';
		buf += '<button class="sortcol itemnamecol' + (this.sortCol === 'itemclass' ? ' cur' : '') + '" data-sort="itemclass">Class</button>';
		buf += '<button type="button" class="sortcol" name="openViewMode" style="float: right; width: auto; padding: 0 6px; border-left: 1px solid #999;"><i class="fa fa-sliders"></i> View Mode</button>';
		buf += '</div></li>';
		return buf;
	};
	// #region dex list search
	Search.prototype.renderPokemonRow = function (pokemon, matchStart, matchLength, errorMessage, attrs) {
		if (!attrs) attrs = '';
		if (!pokemon) return '<li class="result">Unrecognized pokemon</li>';
		var id = toID(pokemon.name);
		if (Search.urlRoot) attrs += ' href="' + Search.urlRoot + 'pokemon/' + id + '" data-target="push"';
		var buf = '<li class="result"><a' + attrs + ' data-entry="pokemon|' + BattleLog.escapeHTML(pokemon.name) + '">';
		// number
		var tier = this.engine ? this.engine.getTier(pokemon) : pokemon.num;
		// buf += '<span class="col numcol">' + (pokemon.num >= 0 ? pokemon.num : 'CAP') + '</span> ';
		buf += '<span class="col numcol">' + tier + '</span> ';
		// icon
		buf += '<span class="col iconcol">';
		buf += '<span style="' + Dex.getPokemonIcon(pokemon.name) + '"></span>';
		buf += '</span> ';
		// name
		var name = pokemon.name;
		var tagStart = (pokemon.forme ? name.length - pokemon.forme.length - 1 : 0);
		if (tagStart) name = name.substr(0, tagStart);
		if (matchLength) { name = name.substr(0, matchStart) + '<b>' + name.substr(matchStart, matchLength) + '</b>' + name.substr(matchStart + matchLength); }
		if (tagStart) {
			if (matchLength && matchStart + matchLength > tagStart) {
				if (matchStart < tagStart) {
					matchLength -= tagStart - matchStart;
					matchStart = tagStart;
				}
				name += '<small>' + pokemon.name.substr(tagStart, matchStart - tagStart) + '<b>' + pokemon.name.substr(matchStart, matchLength) + '</b>' + pokemon.name.substr(matchStart + matchLength) + '</small>';
			} 
			else { name += '<small>' + pokemon.name.substr(tagStart) + '</small>'; }
		}
		buf += '<span class="col pokemonnamecol">' + name + '</span> ';
		// error
		if (errorMessage) {
			buf += errorMessage + '</a></li>';
			return buf;
		}
		var gen = this.engine ? this.engine.dex.gen : 9;
		// type
		buf += '<span class="col typecol">';
		var types = pokemon.types;
		for (var i = 0; i < types.length; i++) { buf += Dex.getTypeIcon(types[i]); }
		buf += '</span> ';
		// abilities
		if (gen >= 3 && !(this.engine && this.engine.dex.modid === 'gen7letsgo')) {
			var abilities = pokemon.abilities;
			if (gen >= 5) {
				if (abilities['1']) { buf += '<span class="col twoabilitycol">' + abilities['0'] + '<br />' + abilities['1'] + '</span>'; } 
				else { buf += '<span class="col abilitycol">' + abilities['0'] + '</span>'; }
				var unreleasedHidden = pokemon.unreleasedHidden;
				if (unreleasedHidden === 'Past' && (this.mod === 'natdex' || gen < 8)) unreleasedHidden = false;
				if (abilities['S']) {
					if (abilities['H']) { buf += '<span class="col twoabilitycol' + (unreleasedHidden ? ' unreleasedhacol' : '') + '">' + (abilities['H'] || '') + '<br />' + abilities['S'] + '</span>'; } 
					else { buf += '<span class="col abilitycol">' + abilities['S'] + '</span>'; }
				} 
				else if (abilities['H']) { buf += '<span class="col abilitycol' + (unreleasedHidden ? ' unreleasedhacol' : '') + '">' + abilities['H'] + '</span>'; } 
				else { buf += '<span class="col abilitycol"></span>'; }
			} else {
				buf += '<span class="col abilitycol">' + abilities['0'] + '</span>';
				buf += '<span class="col abilitycol">' + (abilities['1'] ? abilities['1'] : '') + '</span>';
			}
		} else {
			buf += '<span class="col abilitycol"></span>';
			buf += '<span class="col abilitycol"></span>';
		}
		// guard action
		var guardAction = pokemon.guardAction || [];
		var gaNames = guardAction.map(function (id) { return this.engine.dex.moves.get(id).name; }, this);
		if (gaNames.length > 1) { buf += '<span class="col twoguardactioncol">' + gaNames[0] + '<br />' + gaNames[1] + '</span>'; } 
		else if (gaNames.length === 1) { buf += '<span class="col guardactioncol">' + gaNames[0] + '</span>'; } 
		else { buf += '<span class="col guardactioncol">\u2014</span>'; }
		buf += '<span class="col guardactioncol">' + (gaNames.length > 2 ? gaNames[2] : '') + '</span>';
		// base stats
		var stats = pokemon.baseStats;
		buf += '<span class="col statcol"><em>HP</em><br />' + stats.hp + '</span> ';
		buf += '<span class="col statcol"><em>Atk</em><br />' + stats.atk + '</span> ';
		buf += '<span class="col statcol"><em>Def</em><br />' + stats.def + '</span> ';
		if (gen >= 2) {
			buf += '<span class="col statcol"><em>SpA</em><br />' + stats.spa + '</span> ';
			buf += '<span class="col statcol"><em>SpD</em><br />' + stats.spd + '</span> ';
		} 
		else { buf += '<span class="col statcol"><em>Spc</em><br />' + stats.spa + '</span> '; }
		buf += '<span class="col statcol"><em>Spe</em><br />' + stats.spe + '</span> ';
		var bst = 0;
		for (i in stats) {
			if (i === 'spd' && gen === 1) continue;
			bst += stats[i];
		}
		buf += '<span class="col bstcol"><em>BST<br />' + bst + '</em></span> ';
		buf += '</a></li>';
		return buf;
	};
	// #region dex grid search
	Search.prototype.renderPokemonGridRow = function (pokemon, matchStart, matchLength, errorMessage, attrs) {
		if (!attrs) attrs = '';
		if (!pokemon) return '<li class="result pokemon-grid-card">Unrecognized pokemon</li>';
		var id = toID(pokemon.name);
		if (Search.urlRoot) attrs += ' href="' + Search.urlRoot + 'pokemon/' + id + '" data-target="push"';
		var buf = '<li class="result pokemon-grid-card' + (errorMessage ? ' pokemon-grid-illegal' : '') + '">';
		var types = pokemon.types || [];
		var type1 = toID(types[0] || 'normal');
		var type2 = toID(types[1] || '');
		var cardClasses = 'pokemon-grid-link';
		var bgMode = Dex.prefs('dexgridbg') || 'faint';
		var baseColor1 = POKEMON_GRID_TYPE_COLORS[type1] || '#e6e6e6';
		var baseColor2 = type2 ? (POKEMON_GRID_TYPE_COLORS[type2] || '#e6e6e6') : '';
		var color1 = baseColor1;
		var color2 = baseColor2;
		var dexGridDark = isDarkTheme();
		if (bgMode === 'faint') {
			color1 = dexGridDark ? blendHexWithDark(baseColor1, 0.80) : blendHexWithWhite(baseColor1, 0.82);
			if (type2) color2 = dexGridDark ? blendHexWithDark(baseColor2, 0.80) : blendHexWithWhite(baseColor2, 0.82);
		} else if (bgMode === 'bright') {
			color1 = dexGridDark ? blendHexWithDark(baseColor1, 0.65) : blendHexWithWhite(baseColor1, 0.70);
			if (type2) color2 = dexGridDark ? blendHexWithDark(baseColor2, 0.65) : blendHexWithWhite(baseColor2, 0.70);
		}
		var cardStyle = '';
		if (bgMode !== 'none') {
			if (type2) { cardStyle = ' style="background: linear-gradient(to bottom right, ' + color1 + ' 0%, ' + color1 + ' calc(50% - 15px), ' + color2 + ' calc(50% + 15px), ' + color2 + ' 100%);"'; } 
			else { cardStyle = ' style="background: ' + color1 + ';"'; }
		}
		buf += '<a class="' + cardClasses + '"' + cardStyle + attrs + ' data-entry="pokemon|' + BattleLog.escapeHTML(pokemon.name) + '">';				var name = pokemon.name;
		var tagStart = (pokemon.forme ? name.length - pokemon.forme.length - 1 : 0);
		if (tagStart) name = name.substr(0, tagStart);
		if (matchLength) { name = name.substr(0, matchStart) + '<b>' + name.substr(matchStart, matchLength) + '</b>' + name.substr(matchStart + matchLength); }
		if (tagStart) {
			if (matchLength && matchStart + matchLength > tagStart) {
				if (matchStart < tagStart) {
					matchLength -= tagStart - matchStart;
					matchStart = tagStart;
				}
				name += '<small>' + pokemon.name.substr(tagStart, matchStart - tagStart) + '<b>' + pokemon.name.substr(matchStart, matchLength) + '</b>' + pokemon.name.substr(matchStart + matchLength) + '</small>';
			} 
			else { name += '<small>' + pokemon.name.substr(tagStart) + '</small>'; }
		}
		var gen = this.engine ? this.engine.dex.gen : 9;
		var tier = this.engine ? this.engine.getTier(pokemon) : pokemon.num;
		var stats = pokemon.baseStats || {};
		var abilities = pokemon.abilities || {};
		var types = pokemon.types || [];
		var height = pokemon.heightm ? pokemon.heightm + ' m' : '&mdash;';
		var weight = pokemon.weightkg ? pokemon.weightkg + ' kg' : '&mdash;';
		var primaryAbility = abilities['0'] || '&mdash;';
		var secondaryAbility = abilities['1'] || '&mdash;';
		var hiddenAbility = abilities['H'] || '&mdash;';
		var specialAbility = abilities['S'] || '&mdash;';
		var baseSpecies = pokemon;
		if (this.engine && pokemon.baseSpecies) { baseSpecies = this.engine.dex.species.get(pokemon.baseSpecies || pokemon.name); }
		var tags = [];
		if (baseSpecies && baseSpecies.tags && baseSpecies.tags.length) { tags = baseSpecies.tags.slice(); }
		if (pokemon.tags && pokemon.tags.length) { for (var t = 0; t < pokemon.tags.length; t++) { if (tags.indexOf(pokemon.tags[t]) < 0) tags.push(pokemon.tags[t]); } }
		var specialCategory = '&nbsp;';
		if (tier === 'Reg λ' || tier === 'Reg ψ' || tags.includes('Restricted Legendary')) { specialCategory = 'Restricted Legendary'; } 
		else if (tier === 'Reg ε' || tags.includes('Restricted Paradox')) { specialCategory = 'Restricted Paradox'; } 
		else if (tier === 'Reg ν' || tier === 'Reg φ' || tags.includes('Restricted Mythical')) { specialCategory = 'Restricted Mythical'; } 
		else if ((tier === 'Reg Θ' && !tags.includes('Mythical')) || tags.includes('Legendary')) { specialCategory = 'Legendary'; } 
		else if (tier === 'Reg Θ' || tier === 'Reg ν' || tier === 'Reg φ' || tags.includes('Mythical')) { specialCategory = 'Mythical'; } 
		else if (tags.includes('Paradox')) { specialCategory = 'Paradox'; } 
		else if (tags.includes('Powerhouse')) { specialCategory = 'Powerhouse'; } 
		else if (tags.length) { specialCategory = tags[0]; }
		buf += '<div class="pokemon-grid-main">';
		buf += '<div class="pokemon-grid-name"><span class="pokemon-grid-name-dex">#' + (pokemon.num >= 0 ? pokemon.num : 'CAP') + '</span><span class="pokemon-grid-name-text">' + name + '</span></div>';
		buf += '<div class="pokemon-grid-left">';
		buf += '<div class="pokemon-grid-type">';
		for (var i = 0; i < types.length; i++) { buf += Dex.getTypeIcon(types[i]); }
		buf += '</div>';
				buf += '<div class="pokemon-grid-icon"><span style="' + Dex.getPokemonIcon(pokemon.name) + '"></span>' + (errorMessage ? '<div class="pokemon-grid-illegal-tag">' + errorMessage + '</div>' : '') + '</div>';
		buf += '<div class="pokemon-grid-measure"><span>' + height + '</span><span>' + weight + '</span></div>';
		buf += '<div class="pokemon-grid-meta pokemon-grid-tags"><span>' + specialCategory + '</span></div>';
		buf += '</div>';
		buf += '<div class="pokemon-grid-right">';
		buf += '<div class="pokemon-grid-abilities">';
		buf += '<div class="pokemon-grid-abilitygroup">';
		buf += '<div class="pokemon-grid-abilityhead">Ability Set 1</div>';
		buf += '<div class="pokemon-grid-abilityslots">';
		buf += '<div class="pokemon-grid-abilityslot">' + primaryAbility + '</div>';
		buf += '<div class="pokemon-grid-abilityslot">' + secondaryAbility + '</div>';
		buf += '</div>';
		buf += '</div>';
		buf += '<div class="pokemon-grid-abilitygroup">';
		buf += '<div class="pokemon-grid-abilityhead">Ability Set 2</div>';
		buf += '<div class="pokemon-grid-abilityslots">';
		buf += '<div class="pokemon-grid-abilityslot">' + hiddenAbility + '</div>';
		buf += '<div class="pokemon-grid-abilityslot">' + specialAbility + '</div>';
		buf += '</div>';
		buf += '</div>';
		buf += '</div>';
		buf += '</div>'; // close .pokemon-grid-right
		buf += '<div class="pokemon-grid-guardaction">';
		buf += '<div class="pokemon-grid-guardaction-header">Guard Action</div>';
		buf += '<div class="pokemon-grid-guardaction-divider"></div>';
		buf += '<div class="pokemon-grid-guardaction-row">';
		for (var gaIdx = 0; gaIdx < 3; gaIdx++) {
			if (pokemon.guardAction && pokemon.guardAction[gaIdx]) { buf += '<span class="pokemon-grid-guardaction-move">' + this.engine.dex.moves.get(pokemon.guardAction[gaIdx]).name + '</span>'; } 
			else { buf += '<span class="pokemon-grid-guardaction-move">\u2014</span>'; }
		}
		buf += '</div></div>'; // close .pokemon-grid-guardaction
		buf += '<div class="pokemon-grid-stats">';
		buf += '<div class="pokemon-grid-stat"><label>HP</label><span>' + (stats.hp || 0) + '</span></div>';
		buf += '<div class="pokemon-grid-stat"><label>ATK</label><span>' + (stats.atk || 0) + '</span></div>';
		buf += '<div class="pokemon-grid-stat"><label>DEF</label><span>' + (stats.def || 0) + '</span></div>';
		buf += '<div class="pokemon-grid-stat"><label>' + (gen >= 2 ? 'SP ATK' : 'SPC') + '</label><span>' + (stats.spa || 0) + '</span></div>';
		buf += '<div class="pokemon-grid-stat"><label>' + (gen >= 2 ? 'SP DEF' : 'SPC') + '</label><span>' + (gen >= 2 ? (stats.spd || 0) : (stats.spa || 0)) + '</span></div>';
		buf += '<div class="pokemon-grid-stat"><label>SPEED</label><span>' + (stats.spe || 0) + '</span></div>';
		buf += '</div>';
		buf += '</div>'; // close .pokemon-grid-main
		buf += '</a></li>';
		return buf;
	};
	Search.prototype.renderTaggedPokemonRowInner = function (pokemon, tag, errorMessage) {
		var attrs = '';
		if (Search.urlRoot) attrs = ' href="' + Search.urlRoot + 'pokemon/' + toID(pokemon.name) + '" data-target="push"';
		var buf = '<a' + attrs + ' data-entry="pokemon|' + BattleLog.escapeHTML(pokemon.name) + '">';
		// tag
		buf += '<span class="col tagcol shorttagcol">' + tag + '</span> ';
		// icon
		buf += '<span class="col iconcol">';
		buf += '<span style="' + Dex.getPokemonIcon(pokemon.name) + '"></span>';
		buf += '</span> ';
		// name
		var name = pokemon.name;
		var tagStart = (pokemon.forme ? name.length - pokemon.forme.length - 1 : 0);
		if (tagStart) name = name.substr(0, tagStart) + '<small>' + pokemon.name.substr(tagStart) + '</small>';
		buf += '<span class="col shortpokemonnamecol">' + name + '</span> ';
		// error
		if (errorMessage) {
			buf += errorMessage + '</a></li>';
			return buf;
		}
		// type
		buf += '<span class="col typecol">';
		for (var i = 0; i < pokemon.types.length; i++) { buf += Dex.getTypeIcon(pokemon.types[i]); }
		buf += '</span> ';
		// abilities
		buf += '<span style="float:left;min-height:26px">';
		if (pokemon.abilities['1']) { buf += '<span class="col twoabilitycol">'; } 
		else { buf += '<span class="col abilitycol">'; }
		for (var i in pokemon.abilities) {
			var ability = pokemon.abilities[i];
			if (!ability) continue;
			if (i === '1') buf += '<br />';
			if (i === 'H') ability = '</span><span class="col abilitycol"><em>' + pokemon.abilities[i] + '</em>';
			buf += ability;
		}
		if (!pokemon.abilities['H']) buf += '</span><span class="col abilitycol">';
		buf += '</span>';
		buf += '</span>';
		// base stats
		buf += '<span style="float:left;min-height:26px">';
		buf += '<span class="col statcol"><em>HP</em><br />' + pokemon.baseStats.hp + '</span> ';
		buf += '<span class="col statcol"><em>Atk</em><br />' + pokemon.baseStats.atk + '</span> ';
		buf += '<span class="col statcol"><em>Def</em><br />' + pokemon.baseStats.def + '</span> ';
		buf += '<span class="col statcol"><em>SpA</em><br />' + pokemon.baseStats.spa + '</span> ';
		buf += '<span class="col statcol"><em>SpD</em><br />' + pokemon.baseStats.spd + '</span> ';
		buf += '<span class="col statcol"><em>Spe</em><br />' + pokemon.baseStats.spe + '</span> ';
		var bst = 0;
		for (i in pokemon.baseStats) bst += pokemon.baseStats[i];
		buf += '<span class="col bstcol"><em>BST<br />' + bst + '</em></span> ';
		buf += '</span>';
		buf += '</a>';
		return buf;
	};
	// #region item search
	const ITEM_CLASS_LABELS = {
		fragile: 'Fragile',
		volatile: 'Volatile',
		berry: 'Berry',
		consumable: 'Consumable',
		evolution: 'Evolution',
		tradeevo: 'Trade Evolution',
		pokeball: 'Poké Ball',
		healing: 'Healing',
		statboost: 'Stat Boost',
		statuscure: 'Status Cure',
		resist: 'Resist',
		reactive: 'Reactive',
		utility: 'Utility',
		species: 'Species-specific',
		megastone: 'Mega Stone',
		typeboost: 'Type Boost',
		zcrystals: 'Z-Crystals',
		evostones: 'Evo Stones',
		weather: 'Weather',
		terrain: 'Terrain',
	};
	function normalizeItemClass(tag) {
		var id = toID(tag || '');
		var aliases = {
			tradeevolution: 'tradeevo',
			tradeevo: 'tradeevo',
			pokeball: 'pokeball',
			pokeballs: 'pokeball',
			speciesspecific: 'species',
			typeplate: 'typeplates',
			typeplates: 'typeplates',
			zcrystal: 'zcrystals',
			zcrystals: 'zcrystals',
			evostone: 'evostones',
			evostones: 'evostones',
			megastone: 'megastone',
			statboost: 'statboost',
			statuscure: 'statuscure',
		};
		return aliases[id] || id;
	}
	function getItemClassList(item) {
		var raw = item && item.itemClass;
		if (Array.isArray(raw)) { return raw.map(normalizeItemClass).filter(function (classId, i, arr) { return ITEM_CLASS_LABELS[classId] && arr.indexOf(classId) === i; }).slice(0, 6); }
		if (typeof raw === 'string' && raw) {
			var classId = normalizeItemClass(raw);
			return ITEM_CLASS_LABELS[classId] ? [classId] : [];
		}
		return [];
	}
	function getItemClasses(item, id) {
		var classIds = getItemClassList(item);
		return classIds.map(function (classId) { return {label: ITEM_CLASS_LABELS[classId], className: classId}; });
	}
	Search.prototype.renderItemRow = function (item, matchStart, matchLength, errorMessage, attrs) {
		if (!attrs) attrs = '';
		if (!item) return '<li class="result">Unrecognized item</li>';
		var id = toID(item.name);
		var itemClasses = getItemClasses(item, id);
		if (Search.urlRoot) attrs += ' href="' + Search.urlRoot + 'items/' + id + '" data-target="push"';
		var buf = '<li class="result itemrow"><a' + attrs + ' data-entry="item|' + BattleLog.escapeHTML(item.name) + '">';
		// icon
		buf += '<span class="col itemiconcol">';
		buf += '<span class="itemrow-icon" style="' + Dex.getItemIcon(item) + '"></span>';
		buf += '</span> ';
		// name
		var name = item.name;
		if (matchLength) { name = name.substr(0, matchStart) + '<b>' + name.substr(matchStart, matchLength) + '</b>' + name.substr(matchStart + matchLength); }
		buf += '<span class="col itemnamecol">' + name + '</span> ';
		// tag grid
		buf += '<span class="col itemclasscontainer">';
		for (var i = 0; i < 6; i++) {
			if (i < itemClasses.length) { buf += '<span class="itemclasschip itemclasschip-' + itemClasses[i].className + '" data-tag="' + itemClasses[i].className + '">' + itemClasses[i].label + '</span>'; }
			else { buf += '<span class="itemclasschip itemclasschip-empty"></span>'; }
		}
		buf += '</span> ';
		// error
		if (errorMessage) {
			buf += errorMessage + '</a></li>';
			return buf;
		}
		// desc - split into main and fragile descriptions
		var fullDesc = item.shortDesc || item.desc || '';
		var mainDesc = fullDesc;
		var fragileDesc = '';
		// Extract fragility-related text
		var fragileMatch = fullDesc.match(/\. (Fragile[^.]*\.|Volatile[^.]*\.)/);
		if (fragileMatch) {
			fragileDesc = fragileMatch[1];
			mainDesc = fullDesc.replace(fragileMatch[0], '.');
		}
		buf += '<span class="col itemdesccol">' + BattleLog.escapeHTML(mainDesc) + '</span> ';
		buf += '<span class="col fragiledesccol">' + BattleLog.escapeHTML(fragileDesc) + '</span> ';
		buf += '</a></li>';
		return buf;
	};
	// #region item grid search
	Search.prototype.renderItemGridRow = function (item, matchStart, matchLength, errorMessage, attrs, forceDiv) {
		if (!attrs) attrs = '';
		var tag = forceDiv ? 'div' : 'li';
		if (!item) return '<' + tag + ' class="result item-grid-card">Unrecognized item</' + tag + '>';
		var id = toID(item.name);
		var itemClasses = getItemClasses(item, id);
		if (Search.urlRoot) attrs += ' href="' + Search.urlRoot + 'items/' + id + '" data-target="push"';
		var buf = '<' + tag + ' class="result item-grid-card' + (errorMessage ? ' item-grid-illegal' : '') + '"><a' + attrs + ' data-entry="item|' + BattleLog.escapeHTML(item.name) + '">';
		var name = item.name;
		if (matchLength) { name = name.substr(0, matchStart) + '<b>' + name.substr(matchStart, matchLength) + '</b>' + name.substr(matchStart + matchLength); }
		var fullDesc = item.shortDesc || item.desc || '';
		var mainDesc = fullDesc;
		var fragileDesc = '';
		var fragileMatch = fullDesc.match(/\. (Fragile[^.]*\.|Volatile[^.]*\.)/);
		if (fragileMatch) {
			fragileDesc = fragileMatch[1];
			mainDesc = fullDesc.replace(fragileMatch[0], '.');
		}
		var barClasses = 'item-grid-fragilebar';
		if (/Fragile/i.test(fragileDesc)) barClasses += ' fragile';
		if (/Volatile/i.test(fragileDesc)) barClasses += ' volatile';
		buf += '<div class="item-grid-main">';
		buf += '<div class="item-grid-icon"><span class="itemrow-icon" style="' + Dex.getItemIcon(item) + '"></span>' + (errorMessage ? '<div class="item-grid-illegal-tag">' + errorMessage + '</div>' : '') + '</div>';
		buf += '<div class="item-grid-top">';
		buf += '<div class="item-grid-name">' + name + '</div>';
		buf += '</div>';
		if (itemClasses.length) {
			buf += '<div class="item-grid-classes">';
			for (var i = 0; i < itemClasses.length && i < 6; i++) { buf += '<span class="itemclasschip itemclasschip-' + itemClasses[i].className + '" data-tag="' + itemClasses[i].className + '">' + itemClasses[i].label + '</span>'; }
			buf += '</div>';
		}
		buf += '<div class="item-grid-desc">' + BattleLog.escapeHTML(mainDesc) + '</div>';
		buf += '</div>';
		if (fragileDesc) { buf += '<div class="' + barClasses + '">' + BattleLog.escapeHTML(fragileDesc) + '</div>'; }
		buf += '</a></' + tag + '>';
		return buf;
	};
	// #region ability search
	Search.prototype.renderAbilityRow = function (ability, matchStart, matchLength, errorMessage, attrs) {
		if (!attrs) attrs = '';
		if (!ability) return '<li class="result">Unrecognized ability</li>';
		var id = toID(ability.name);
		if (Search.urlRoot) attrs += ' href="' + Search.urlRoot + 'abilities/' + id + '" data-target="push"';
		var buf = '<li class="result"><a' + attrs + ' data-entry="ability|' + BattleLog.escapeHTML(ability.name) + '">';
		// name
		var name = ability.name;
		if (matchLength) { name = name.substr(0, matchStart) + '<b>' + name.substr(matchStart, matchLength) + '</b>' + name.substr(matchStart + matchLength); }
		buf += '<span class="col abilitynamecol">' + name + '</span> ';
		// error
		if (errorMessage) {
			buf += errorMessage + '</a></li>';
			return buf;
		}
		buf += '<span class="col abilitydesccol">' + BattleLog.escapeHTML(ability.shortDesc) + '</span> ';
		buf += '</a></li>';
		return buf;
	};
	// #region move list search
	// Shared per-field HTML computation used by both the list (renderMoveRow) and grid
	// (renderMoveGridRow) move renderers, so the two stay in sync as move-display prefs evolve.
	Search.prototype.getMoveFields = function (move) {
		var fullMove = Dex.moves.get(move.id);
		var isDualType = !!fullMove.type2;
		var typeIconHtml = Dex.getTypeIcon(move.type, false, fullMove.type2);
		var categoryHtml = this.getCategoryDisplay(move.category);
		// render flags as textual labels (escaped), showing truthy keys from move.flags but exclude implementation/internal flags from display.
		var HIDDEN_FLAGS = new Set(['allyanim', 'bypasssub', 'cantusetwice', 'charge', 'defrost', 'distance', 'failcopycat', 'failencore', 'failinstruct', 'failmefirst', 'failmimic', 'futuremove', 'gravity', 'infusible', 'metronome', 'mirror', 'mustpressure', 'noassist', 'noparentalbond', 'nonsky', 'nosketch', 'nosleeptalk', 'pledgecombo', 'protect', 'recharge', 'reflectable', 'snatch']);
		var flagsHtml = '';
		var flagCount = 0;
		if (move.flags && typeof move.flags === 'object') {
			var flagKeys = Object.keys(move.flags).filter(function (k) { return move.flags[k]; });
			flagKeys = flagKeys.filter(function (k) { return !HIDDEN_FLAGS.has(k); });
			flagCount = flagKeys.length;
			if (flagKeys.length) {
				var useFlagIcons = Dex.prefs('flagicons') !== false;
				var flagTintPref = Dex.prefs('flagtint') || 'both';
				var shouldTintText = flagTintPref === 'text' || flagTintPref === 'both';
				var textColor = shouldTintText ? this.getCategoryTextColor(move.category) : '';
				flagsHtml = flagKeys.map(function (k) {
					if (useFlagIcons) {
						var icon = Dex.getFlagIcon(k);
						if (icon && icon !== '\u2014') return '<div>' + icon + '</div>';
					}
					var s = k.charAt(0).toUpperCase() + k.slice(1);
					if (textColor) { return '<div style="color: ' + textColor + ';">' + BattleLog.escapeHTML(s) + '</div>'; }
					return '<div>' + BattleLog.escapeHTML(s) + '</div>';
				}).join('');
			}
		} else if (typeof move.flags === 'string') {
			var singleFlag = move.flags;
			if (!HIDDEN_FLAGS.has(singleFlag)) {
				flagCount = 1;
				var useFlagIcons2 = Dex.prefs('flagicons') !== false;
				var flagTintPref2 = Dex.prefs('flagtint') || 'both';
				var shouldTintText2 = flagTintPref2 === 'text' || flagTintPref2 === 'both';
				var textColor2 = shouldTintText2 ? this.getCategoryTextColor(move.category) : '';
				if (useFlagIcons2) {
					var icon2 = Dex.getFlagIcon(singleFlag);
					if (icon2 && icon2 !== '\u2014') { flagsHtml = '<div>' + icon2 + '</div>'; }
					else {
						var sf = singleFlag.charAt(0).toUpperCase() + singleFlag.slice(1);
						flagsHtml = textColor2 ? '<div style="color: ' + textColor2 + ';">' + BattleLog.escapeHTML(sf) + '</div>' : '<div>' + BattleLog.escapeHTML(sf) + '</div>';
					}
				} else {
					var sf2 = singleFlag.charAt(0).toUpperCase() + singleFlag.slice(1);
					flagsHtml = textColor2 ? '<div style="color: ' + textColor2 + ';">' + BattleLog.escapeHTML(sf2) + '</div>' : '<div>' + BattleLog.escapeHTML(sf2) + '</div>';
				}
			}
		}
		var flagClass = flagCount >= 3 ? 'col flagcol multi-flag' : 'col flagcol';
		var flagTintPref3 = Dex.prefs('flagtint') || 'both';
		var shouldTintIcons = flagTintPref3 === 'icons' || flagTintPref3 === 'both';
		var categoryFilter = shouldTintIcons ? this.getCategoryFlagFilter(move.category) : 'none';
		var pp = move.pp;
		if (this.engine && this.engine.dex.gen < 3) pp = Math.min(61, pp);
		var powerHtml = move.category !== 'Status' ? ('<em>Power</em><br />' + (move.basePower || '&mdash;')) : '';
		var accuracyHtml = '<em>Accuracy</em><br />' + (move.accuracy && move.accuracy !== true ? move.accuracy + '%' : '&mdash;');
		var isInvalidCrit = (move.critRatio === -1 || move.critRatio === -5);
		var critValue = !isInvalidCrit ? '<span style="position: relative; top: -0.5px;">' + ((move.critRatio - 4) >= 0 ? '+' + (move.critRatio - 4) : (move.critRatio - 4)) + '</span>' : '&mdash;';
		return {
			typeIconHtml: typeIconHtml,
			isDualType: isDualType,
			categoryHtml: categoryHtml,
			flagsHtml: flagsHtml,
			flagClass: flagClass,
			categoryFilter: categoryFilter,
			powerHtml: powerHtml,
			accuracyHtml: accuracyHtml,
			critValue: critValue,
			isInvalidCrit: isInvalidCrit,
			critTitle: !isInvalidCrit ? this.getCritChance(move.critRatio) : '',
			rangeHtml: Dex.getMoveRangeHtml(move, move.target, undefined, false),
			pp: pp,
			descHtml: BattleLog.escapeHTML(move.shortDesc || ''),
		};
	};
	Search.prototype.getMoveGridName = function (move, matchStart, matchLength) {
		var name = move.name;
		var tagStart = (name.substr(0, 12) === 'Hidden Power' ? 12 : 0);
		if (tagStart) name = name.substr(0, tagStart);
		if (matchLength) { name = name.substr(0, matchStart) + '<b>' + name.substr(matchStart, matchLength) + '</b>' + name.substr(matchStart + matchLength); }
		if (tagStart) {
			if (matchLength && matchStart + matchLength > tagStart) {
				if (matchStart < tagStart) {
					matchLength -= tagStart - matchStart;
					matchStart = tagStart;
				}
				name += '<small>' + move.name.substr(tagStart, matchStart - tagStart) + '<b>' + move.name.substr(matchStart, matchLength) + '</b>' + move.name.substr(matchStart + matchLength) + '</small>';
			}
			else { name += '<small>' + move.name.substr(tagStart) + '</small>'; }
		}
		return name;
	};
	Search.prototype.getMoveFlagClauses = function (move) {
		var fullDesc = move.shortDesc || move.desc || '';
		var segments = fullDesc.split(/;\s*/);
		var mainParts = [];
		var clauses = [];
		for (var i = 0; i < segments.length; i++) {
			var seg = segments[i];
			if (!seg) continue;
			var m = seg.match(/^([A-Z][A-Z]*(?:\s[A-Z]+)*):\s*(.+)$/);
			if (m) { clauses.push({ label: m[1], text: m[2] }); }
			else { mainParts.push(seg); }
		}
		clauses.sort(function (a, b) { return a.label < b.label ? -1 : a.label > b.label ? 1 : 0; });
		return { mainDesc: mainParts.join('; '), clauses: clauses };
	};
	Search.prototype.renderRareLearnersTag = function (move) {
			var info = this.engine && this.engine.getRareLearners ? this.engine.getRareLearners(move.id) : null;
			if (!info) return '';
			var maxTier = {extreme: 1, rare: 2, uncommon: 3}[Dex.prefs('rareusers')] || 2;
			if (info.tier > maxTier) return '';
			return '<span class="rare-learners" title="Users: ' + BattleLog.escapeHTML(info.label) + '">Users: ' + BattleLog.escapeHTML(info.label) + '</span>';
		};
		Search.prototype.renderMoveRow = function (move, matchStart, matchLength, errorMessage, attrs) {
		if (!attrs) attrs = '';
		if (!move) return '<li class="result">Unrecognized move</li>';
		var id = toID(move.name);
		if (Search.urlRoot) attrs += ' href="' + Search.urlRoot + 'moves/' + id + '" data-target="push"';
		var rareTag = this.renderRareLearnersTag ? this.renderRareLearnersTag(move) : '';
		var buf = '<li class="result has-moverange' + (rareTag ? ' rare-learners-card' : '') + '">' + rareTag + '<a' + attrs + ' data-entry="move|' + BattleLog.escapeHTML(move.name) + '">';
		buf += '<span class="col movenamecol">' + this.getMoveGridName(move, matchStart, matchLength) + '</span> ';
		if (errorMessage) {
			buf += errorMessage + '</a></li>';
			return buf;
		}
		var f = this.getMoveFields(move);
		buf += '<span class="col typecol">' + f.typeIconHtml + '</span> ';
		buf += '<span class="col catcol">' + f.categoryHtml + '</span> ';
		buf += '<span class="' + f.flagClass + '" style="text-align:center; margin-left: 6px; filter: ' + f.categoryFilter + ';">' + f.flagsHtml + '</span> ';
		buf += '<span class="col labelcol" style="margin-left: 6px;">' + f.powerHtml + '</span> ';
		buf += '<span class="col widelabelcol">' + f.accuracyHtml + '</span> ';
		buf += '<span class="col labelcol"' + (!f.isInvalidCrit ? ' style="cursor: help;" title="Crit Chance: ' + f.critTitle + '"' : '') + '><em>Crit</em><br />' + f.critValue + '</span> ';
		buf += '<span class="col pplabelcol"><em>PP</em><br />' + f.pp + '</span> ';
		buf += '<span class="col movedesccol">' + f.descHtml + '</span> ';
		buf += '<span class="moverangecol">' + f.rangeHtml + '</span>';
		buf += '</a></li>';
		return buf;
	};
	Search.prototype.renderMoveGridRow = function (move, matchStart, matchLength, errorMessage, attrs, forceDiv) {
		if (!attrs) attrs = '';
		var tag = forceDiv ? 'div' : 'li';
		if (!move) return '<' + tag + ' class="result move-grid-card">Unrecognized move</' + tag + '>';
		var id = toID(move.name);
		if (Search.urlRoot) attrs += ' href="' + Search.urlRoot + 'moves/' + id + '" data-target="push"';
		var rareTag = this.renderRareLearnersTag ? this.renderRareLearnersTag(move) : '';
		var buf = '<' + tag + ' class="result move-grid-card' + (errorMessage ? ' move-grid-illegal' : '') + (rareTag ? ' rare-learners-card' : '') + '">' + rareTag;
		// Type-based background, same system as the dex grid's pokemon-grid-link (POKEMON_GRID_TYPE_COLORS/
		// blendHexWithWhite), including the diagonal split for dual-type moves.
		var fullMoveForBg = Dex.moves.get(move.id);
		var moveType1 = toID(move.type || 'normal');
		var moveType2 = toID(fullMoveForBg.type2 || '');
		var moveBgMode = Dex.prefs('movegridbg') || 'faint';
		var moveBaseColor1 = POKEMON_GRID_TYPE_COLORS[moveType1] || '#e6e6e6';
		var moveBaseColor2 = moveType2 ? (POKEMON_GRID_TYPE_COLORS[moveType2] || '#e6e6e6') : '';
		var moveColor1 = moveBaseColor1;
		var moveColor2 = moveBaseColor2;
		var moveGridDark = isDarkTheme();
		if (moveBgMode === 'faint') {
			moveColor1 = moveGridDark ? blendHexWithDark(moveBaseColor1, 0.80) : blendHexWithWhite(moveBaseColor1, 0.82);
			if (moveType2) moveColor2 = moveGridDark ? blendHexWithDark(moveBaseColor2, 0.80) : blendHexWithWhite(moveBaseColor2, 0.82);
		} else if (moveBgMode === 'bright') {
			moveColor1 = moveGridDark ? blendHexWithDark(moveBaseColor1, 0.65) : blendHexWithWhite(moveBaseColor1, 0.70);
			if (moveType2) moveColor2 = moveGridDark ? blendHexWithDark(moveBaseColor2, 0.65) : blendHexWithWhite(moveBaseColor2, 0.70);
		}
		var moveCardStyle = '';
		if (moveBgMode !== 'none') {
			if (moveType2) { moveCardStyle = ' style="background: linear-gradient(to bottom right, ' + moveColor1 + ' 0%, ' + moveColor1 + ' calc(50% - 15px), ' + moveColor2 + ' calc(50% + 15px), ' + moveColor2 + ' 100%);"'; }
			else { moveCardStyle = ' style="background: ' + moveColor1 + ';"'; }
		}
		buf += '<a class="move-grid-link"' + moveCardStyle + attrs + ' data-entry="move|' + BattleLog.escapeHTML(move.name) + '">';
		buf += '<div class="move-grid-main">';
		buf += '<div class="move-grid-name">' + this.getMoveGridName(move, matchStart, matchLength) + '</div>';
		if (errorMessage) {
			buf += '<div class="move-grid-illegal-tag">' + errorMessage + '</div>';
			buf += '</div></a></' + tag + '>';
			return buf;
		}
		var f = this.getMoveFields(move);
		var statsHtml = '<div class="move-grid-stat">' + f.powerHtml + '</div>';
		statsHtml += '<div class="move-grid-stat">' + f.accuracyHtml + '</div>';
		statsHtml += '<div class="move-grid-stat"' + (!f.isInvalidCrit ? ' style="cursor:help;" title="Crit Chance: ' + f.critTitle + '"' : '') + '><em>Crit</em><br />' + f.critValue + '</div>';
		statsHtml += '<div class="move-grid-stat"><em>PP</em><br />' + f.pp + '</div>';
		statsHtml += '<div class="move-grid-stat move-grid-range"><em>Range</em>' + f.rangeHtml + '</div>';
		buf += '<div class="move-grid-top">';
		buf += '<span class="move-grid-typecat"><span class="move-grid-type' + (f.isDualType ? ' move-grid-type-dual' : '') + '">' + f.typeIconHtml + '</span><span class="move-grid-cat">' + f.categoryHtml + '</span></span>';
		buf += '<div class="move-grid-stats move-grid-stats-inline">' + statsHtml + '</div>';
		if (f.flagsHtml) { buf += '<span class="move-grid-flags" style="filter: ' + f.categoryFilter + ';">' + f.flagsHtml + '</span>'; }
		buf += '</div>';
		buf += '<div class="move-grid-stats move-grid-stats-below">' + statsHtml + '</div>';
		var flagInfo = this.getMoveFlagClauses(move);
		buf += '<div class="move-grid-desc">' + BattleLog.escapeHTML(flagInfo.mainDesc) + '</div>';
		buf += '</div>'; // close move-grid-main
		for (var ci = 0; ci < flagInfo.clauses.length; ci++) {
			var clause = flagInfo.clauses[ci];
			buf += '<div class="move-grid-flagbar" style="background:' + hashLabelColor(clause.label) + ';">';
			buf += '<strong>' + BattleLog.escapeHTML(clause.label) + ':</strong> ' + BattleLog.escapeHTML(clause.text);
			buf += '</div>';
		}
		buf += '</a></' + tag + '>';
		return buf;
	};
	Search.prototype.renderMoveRowInner = function (move, errorMessage) {
		var attrs = '';
		if (Search.urlRoot) attrs = ' href="' + Search.urlRoot + 'moves/' + toID(move.name) + '" data-target="push"';
		var buf = '<a' + attrs + ' data-entry="move|' + BattleLog.escapeHTML(move.name) + '">';
		// name
		var name = move.name;
		var tagStart = (name.substr(0, 12) === 'Hidden Power' ? 12 : 0);
		if (tagStart) name = name.substr(0, tagStart) + '<small>' + move.name.substr(tagStart) + '</small>';
		buf += '<span class="col movenamecol">' + name + '</span> ';
		// error
		if (errorMessage) {
			buf += errorMessage + '</a></li>';
			return buf;
		}
		// type
		buf += '<span class="col typecol">';
		const fullMove = Dex.moves.get(move.id);
		buf += Dex.getTypeIcon(move.type, false, fullMove.type2);;
		buf += this.getCategoryDisplay(move.category);
		buf += '</span> ';
		// flags
		var innerFlagsHtml = '';
		if (move.flags && typeof move.flags === 'object') {
			var innerFlagKeys = Object.keys(move.flags).filter(function (k) { return move.flags[k]; });
			innerFlagKeys = innerFlagKeys.filter(function (k) { return !HIDDEN_FLAGS.has(k); });
			if (innerFlagKeys.length) {
				var useFlagIconsInner = Dex.prefs('flagicons') !== false;
				var flagTintPrefInner = Dex.prefs('flagtint') || 'both';
				var shouldTintTextInner = flagTintPrefInner === 'text' || flagTintPrefInner === 'both';
				var textColorInner = shouldTintTextInner ? this.getCategoryTextColor(move.category) : '';
				var self = this;
				innerFlagsHtml = innerFlagKeys.map(function (k) {
					if (useFlagIconsInner) {
						var iconInner = Dex.getFlagIcon(k);
						if (iconInner && iconInner !== '\u2014') return '<div>' + iconInner + '</div>';
					}
					var s = k.charAt(0).toUpperCase() + k.slice(1);
					if (textColorInner) { return '<div style="color: ' + textColorInner + ';">' + BattleLog.escapeHTML(s) + '</div>'; }
					return '<div>' + BattleLog.escapeHTML(s) + '</div>';
				}).join('');
			}
		} else if (typeof move.flags === 'string') {
			var singleInnerFlag = move.flags;
			if (!HIDDEN_FLAGS.has(singleInnerFlag)) {
				var useFlagIconsInner2 = Dex.prefs('flagicons') !== false;
				var flagTintPrefInner2 = Dex.prefs('flagtint') || 'both';
				var shouldTintTextInner2 = flagTintPrefInner2 === 'text' || flagTintPrefInner2 === 'both';
				var textColorInner2 = shouldTintTextInner2 ? this.getCategoryTextColor(move.category) : '';
				if (useFlagIconsInner2) {
					var iconInner2 = Dex.getFlagIcon(singleInnerFlag);
					if (iconInner2 && iconInner2 !== '\u2014') { innerFlagsHtml = '<div>' + iconInner2 + '</div>'; } 
					else {
						var sif = singleInnerFlag.charAt(0).toUpperCase() + singleInnerFlag.slice(1);
						if (textColorInner2) { innerFlagsHtml = '<div style="color: ' + textColorInner2 + ';">' + BattleLog.escapeHTML(sif) + '</div>'; } 
						else { innerFlagsHtml = '<div>' + BattleLog.escapeHTML(sif) + '</div>'; }
					}
				} else {
					var sif = singleInnerFlag.charAt(0).toUpperCase() + singleInnerFlag.slice(1);
					if (textColorInner2) { innerFlagsHtml = '<div style="color: ' + textColorInner2 + ';">' + BattleLog.escapeHTML(sif) + '</div>'; } 
					else { innerFlagsHtml = '<div>' + BattleLog.escapeHTML(sif) + '</div>'; }
				}
			}
		}
		var flagTintPrefInner = Dex.prefs('flagtint') || 'both';
		var shouldTintIconsInner = flagTintPrefInner === 'icons' || flagTintPrefInner === 'both';
		var categoryFilterInner = shouldTintIconsInner ? this.getCategoryFlagFilter(move.category) : 'none';
		buf += '<span class="col flagcol" style="margin-left: 6px; filter: ' + categoryFilterInner + ';">' + innerFlagsHtml + '</span> ';
		// power, accuracy, pp, crit
		var pp = (move.pp === 1 || move.noPPBoosts ? move.pp : move.pp * 8 / 5);
		if (this.engine && this.engine.dex.gen < 3) pp = Math.min(61, pp);
		buf += '<span class="col labelcol" style="margin-left: 6px;">' + (move.category !== 'Status' ? ('<em>Power</em><br />' + (move.basePower || '&mdash;')) : '') + '</span> ';
		buf += '<span class="col widelabelcol"><em>Accuracy</em><br />' + (move.accuracy && move.accuracy !== true ? move.accuracy + '%' : '&mdash;') + '</span> ';
		var critValue = (move.critRatio === -5) ? '&mdash;' : '<span style="position: relative; top: -0.5px;">' + ((move.critRatio - 4) >= 0 ? '+' + (move.critRatio - 4) : (move.critRatio - 4)) + '</span>';		
		buf += '<span class="col labelcol"' +
		(move.critRatio === -5 ? '' : ' style="cursor: help;" title="Crit Chance: ' + this.getCritChance(move.critRatio) + '"') + '><em>Crit</em><br />' + critValue + '</span> ';
  		buf += '<span class="col pplabelcol"><em>PP</em><br />' + pp + '</span> ';
		// desc
		buf += '<span class="col movedesccol">' + BattleLog.escapeHTML(move.shortDesc || move.desc) + '</span> ';
		buf += '</a>';
		return buf;
	};
	Search.prototype.renderTaggedMoveRow = function (move, tag, errorMessage) {
		var attrs = '';
		if (Search.urlRoot) attrs = ' href="' + Search.urlRoot + 'moves/' + toID(move.name) + '" data-target="push"';
		var buf = '<li class="result"><a' + attrs + ' data-entry="move|' + BattleLog.escapeHTML(move.name) + '">';
		// tag
		buf += '<span class="col tagcol">' + tag + '</span> ';
		// name
		var name = move.name;
		if (name.substr(0, 12) === 'Hidden Power') name = 'Hidden Power';
		buf += '<span class="col shortmovenamecol">' + name + '</span> ';
		// error
		if (errorMessage) {
			buf += errorMessage + '</a></li>';
			return buf;
		}
		// type
		buf += '<span class="col typecol">';
		const fullMove = Dex.moves.get(move.id);
		buf += Dex.getTypeIcon(move.type, false, fullMove.type2);;
		buf += this.getCategoryDisplay(move.category);
		buf += '</span> ';
		// power, accuracy, pp
		buf += '<span class="col powercol">' + (move.category !== 'Status' ? ('<em>Power</em><br />' + (move.basePower || '&mdash;')) : '') + '</span> ';
		buf += '<span class="col widelabelcol"><em>Accuracy</em><br />' + (move.accuracy && move.accuracy !== true ? move.accuracy + '%' : '&mdash;') + '</span> ';
		buf += '<span class="col pplabelcol"><em>PP</em><br />' + move.pp + '</span> ';
		// desc
		buf += '<span class="col movedesccol">' + BattleLog.escapeHTML(move.shortDesc || move.desc) + '</span> ';
		buf += '</a></li>';
		return buf;
	};
	Search.prototype.renderTypeRow = function (type, matchStart, matchLength, errorMessage) {
		var attrs = '';
		if (Search.urlRoot) attrs = ' href="' + Search.urlRoot + 'types/' + toID(type.name) + '" data-target="push"';
		var buf = '<li class="result"><a' + attrs + ' data-entry="type|' + BattleLog.escapeHTML(type.name) + '">';
		// name
		var name = type.name;
		if (matchLength) { name = name.substr(0, matchStart) + '<b>' + name.substr(matchStart, matchLength) + '</b>' + name.substr(matchStart + matchLength); }
		buf += '<span class="col namecol">' + name + '</span> ';
		// type
		buf += '<span class="col typecol">';
		buf += Dex.getTypeIcon(type.name);
		buf += '</span> ';
		// error
		if (errorMessage) {
			buf += errorMessage + '</a></li>';
			return buf;
		}
		buf += '</a></li>';
		return buf;
	};
	Search.getRangeLabel = function (id) {
		for (var i = 0; i < Dex.moveRangeLabels.length; i++) { if (Dex.moveRangeLabels[i][0] === id) return Dex.moveRangeLabels[i][1]; }
		return id;
	};
	Search.prototype.renderRangeRow = function (id, errorMessage) {
		var buf = '<li class="result"><a data-entry="range|' + id + '">';
		buf += '<span class="col namecol">' + BattleLog.escapeHTML(Search.getRangeLabel(id)) + '</span> ';
		buf += '<span class="col typecol">' + Dex.getMoveRangeHtml({}, id, undefined, false) + '</span> ';
		if (errorMessage) buf += errorMessage;
		return buf + '</a></li>';
	};
	Search.prototype.renderTypeCountRow = function (value) {
		var name = value === '1' ? 'Mono-type' : 'Dual-type';
		var buf = '<li class="result"><a data-entry="typecount|' + value + '">';
		buf += '<span class="col namecol">' + name + '</span> ';
		buf += '</a></li>';
		return buf;
	};
	Search.prototype.renderCategoryRow = function (category, matchStart, matchLength, errorMessage) {
		var attrs = '';
		if (Search.urlRoot) attrs = ' href="' + Search.urlRoot + 'categories/' + category.id + '" data-target="push"';
		var buf = '<li class="result"><a' + attrs + ' data-entry="category|' + BattleLog.escapeHTML(category.name) + '">';
		// name
		var name = category.name;
		if (matchLength) { name = name.substr(0, matchStart) + '<b>' + name.substr(matchStart, matchLength) + '</b>' + name.substr(matchStart + matchLength); }
		buf += '<span class="col namecol">' + name + '</span> ';
		// category
		buf += '<span class="col catcol">' + this.getCategoryDisplay(category.name) + '</span> ';
		// error
		if (errorMessage) {
			buf += errorMessage + '</a></li>';
			return buf;
		}
		buf += '</a></li>';
		return buf;
	};
	Search.prototype.renderGuardActionRow = function (move, matchStart, matchLength, errorMessage) {
		var attrs = '';
		if (Search.urlRoot) attrs = ' href="' + Search.urlRoot + 'moves/' + move.id + '" data-target="push"';
		var buf = '<li class="result"><a' + attrs + ' data-entry="guardaction|' + BattleLog.escapeHTML(move.name) + '">';
		// name
		var name = move.name;
		if (matchLength) { name = name.substr(0, matchStart) + '<b>' + name.substr(matchStart, matchLength) + '</b>' + name.substr(matchStart + matchLength); }
		buf += '<span class="col movenamecol">' + name + '</span> ';
		// cooldown
		var cd = move.guardActionCD || 0;
		var cdBadge =
			'<span style="position:relative; display:inline-block; width:20px; height:20px; flex-shrink:0; cursor:help;" title="Guard Action Cooldown only goes down when the user acts during a turn. Switching, or being flinched, paralyzed, afraid etc do not count.">' +
				'<img src="' + Dex.resourcePrefix + 'sprites/misc/GuardIcon.png" style="width:20px; height:20px; display:block;" />' +
				'<span style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; bottom:1px; font-size:12px; font-weight:bold; color:#fff; text-shadow:0 0 2px #000, 0 0 2px #000, 1px 1px 0 #000;">' + cd + '</span>' +
			'</span>';
		buf += '<span class="col guardactionlabelcol">' + cdBadge + '</span> ';
		// error
		if (errorMessage) {
			buf += errorMessage + '</a></li>';
			return buf;
		}
		buf += '</a></li>';
		return buf;
	};
	Search.prototype.getMatchupSubject = function (id) {
		var subjects = DexSearch.getMatchupSubjects();
		for (var i = 0; i < subjects.length; i++) { if (subjects[i].id === id) return subjects[i]; }
		return { id: id, name: id.charAt(0).toUpperCase() + id.slice(1), isType: false };
	};
	Search.prototype.renderMatchupRow = function (kind, id, matchStart, matchLength, errorMessage) {
		var subject = this.getMatchupSubject(id);
		var buf = '<li class="result"><a data-entry="' + kind + '|' + BattleLog.escapeHTML(id) + '">';
		var name = subject.name;
		if (matchLength) { name = name.substr(0, matchStart) + '<b>' + name.substr(matchStart, matchLength) + '</b>' + name.substr(matchStart + matchLength); }
		buf += '<span class="col namecol">' + name + ' ' + kind + '</span> ';
		buf += '<span class="col ' + (subject.isType ? 'typecol' : 'flagcol') + '" style="margin-left: 6px;">' + (subject.isType ? Dex.getTypeIcon(subject.name) : Dex.getFlagIcon(subject.id)) + '</span> ';
		if (errorMessage) { buf += errorMessage; }
		return buf + '</a></li>';
	};
	Search.prototype.renderFlagRow = function (flag, matchStart, matchLength, errorMessage) {
		var attrs = '';
		if (Search.urlRoot) attrs = ' href="' + Search.urlRoot + 'categories/' + flag.id + '" data-target="push"';
		var buf = '<li class="result"><a' + attrs + ' data-entry="flag|' + BattleLog.escapeHTML(flag.name) + '">';
		// name
		var name = flag.name;
		if (matchLength) { name = name.substr(0, matchStart) + '<b>' + name.substr(matchStart, matchLength) + '</b>' + name.substr(matchStart + matchLength); }
		buf += '<span class="col namecol">' + name + '</span> ';
		// flag icon
		buf += '<span class="col flagcol" style="margin-left: 6px;">' + Dex.getFlagIcon(flag.id) + '</span> ';
		// error
		if (errorMessage) {
			buf += errorMessage + '</a></li>';
			return buf;
		}
		buf += '</a></li>';
		return buf;
	};
	Search.prototype.renderArticleRow = function (article, matchStart, matchLength, errorMessage) {
		var attrs = '';
		if (Search.urlRoot) attrs = ' href="' + Search.urlRoot + 'articles/' + article.id + '" data-target="push"';
		var isSearchType = (article.id === 'pokemon' || article.id === 'moves');
		if (isSearchType) attrs = ' href="' + article.id + '/" data-target="replace"';
		var buf = '<li class="result"><a' + attrs + ' data-entry="article|' + BattleLog.escapeHTML(article.name) + '">';
		// name
		var name = article.name;
		if (matchLength) { name = name.substr(0, matchStart) + '<b>' + name.substr(matchStart, matchLength) + '</b>' + name.substr(matchStart + matchLength); }
		buf += '<span class="col namecol">' + name + '</span> ';
		// article
		if (isSearchType) { buf += '<span class="col movedesccol">(search type)</span> '; } 
		else { buf += '<span class="col movedesccol">(article)</span> '; }
		// error
		if (errorMessage) {
			buf += errorMessage + '</a></li>';
			return buf;
		}
		buf += '</a></li>';
		return buf;
	};
	Search.prototype.renderEggGroupRow = function (egggroup, matchStart, matchLength, errorMessage) {
		var attrs = '';
		if (Search.urlRoot) attrs = ' href="' + Search.urlRoot + 'egggroups/' + toID(egggroup.name) + '" data-target="push"';
		var buf = '<li class="result"><a' + attrs + ' data-entry="egggroup|' + BattleLog.escapeHTML(egggroup.name) + '">';
		// name
		var name = egggroup.name;
		if (matchLength) { name = name.substr(0, matchStart) + '<b>' + name.substr(matchStart, matchLength) + '</b>' + name.substr(matchStart + matchLength); }
		buf += '<span class="col namecol">' + name + '</span> ';
		// error
		if (errorMessage) {
			buf += errorMessage + '</a></li>';
			return buf;
		}
		buf += '</a></li>';
		return buf;
	};
	Search.prototype.renderTagRow = function (tag, matchStart, matchLength, errorMessage) {
		var attrs = '';
		if (Search.urlRoot) attrs = ' href="' + Search.urlRoot + 'tags/' + tag.id + '" data-target="push"';
		var buf = '<li class="result"><a' + attrs + ' data-entry="tag|' + BattleLog.escapeHTML(tag.name) + '">';
		// name
		var name = tag.name;
		if (matchLength) { name = name.substr(0, matchStart) + '<b>' + name.substr(matchStart, matchLength) + '</b>' + name.substr(matchStart + matchLength); }
		buf += '<span class="col namecol">' + name + '</span> ';
		// error
		if (errorMessage) {
			buf += errorMessage + '</a></li>';
			return buf;
		}
		buf += '</a></li>';
		return buf;
	};
	Search.prototype.renderTierRow = function (tier, matchStart, matchLength, errorMessage) {
		var attrs = '';
		if (Search.urlRoot) attrs = ' href="' + Search.urlRoot + 'tiers/' + toID(tier.name) + '" data-target="push"';
		var buf = '<li class="result"><a' + attrs + ' data-entry="tier|' + BattleLog.escapeHTML(tier.name) + '">';
		// name
		var name = tier.name;
		if (matchLength) { name = name.substr(0, matchStart) + '<b>' + name.substr(matchStart, matchLength) + '</b>' + name.substr(matchStart + matchLength); }
		buf += '<span class="col namecol">' + name + '</span> ';
		// error
		if (errorMessage) {
			buf += errorMessage + '</a></li>';
			return buf;
		}
		buf += '</a></li>';
		return buf;
	};
	Search.prototype.renderItemClassRow = function (itemclass, matchStart, matchLength, errorMessage) {
		var attrs = '';
		var buf = '<li class="result"><a' + attrs + ' data-entry="itemclass|' + BattleLog.escapeHTML(itemclass.name) + '">';
		// name
		var name = itemclass.name;
		if (matchLength) { name = name.substr(0, matchStart) + '<b>' + name.substr(matchStart, matchLength) + '</b>' + name.substr(matchStart + matchLength); }
		buf += '<span class="col namecol">' + name + '</span> ';
		// error
		if (errorMessage) {
			buf += errorMessage + '</a></li>';
			return buf;
		}
		buf += '</a></li>';
		return buf;
	};
	Search.gen = 9;
	Search.renderRow = Search.prototype.renderRow;
	Search.renderPokemonRow = Search.prototype.renderPokemonRow;
	Search.renderTaggedPokemonRowInner = Search.prototype.renderTaggedPokemonRowInner;
	Search.renderItemRow = Search.prototype.renderItemRow;
	Search.renderAbilityRow = Search.prototype.renderAbilityRow;
	Search.renderMoveRow = Search.prototype.renderMoveRow;
	Search.renderMoveRowInner = Search.prototype.renderMoveRowInner;
	Search.renderTaggedMoveRow = Search.prototype.renderTaggedMoveRow;
	Search.renderTypeRow = Search.prototype.renderTypeRow;
	Search.renderCategoryRow = Search.prototype.renderCategoryRow;
	Search.renderFlagRow = Search.prototype.renderFlagRow;
	Search.renderTagRow = Search.prototype.renderTagRow;
	Search.renderEggGroupRow = Search.prototype.renderEggGroupRow;
	Search.renderTierRow = Search.prototype.renderTierRow;
		Search.renderItemClassRow = Search.prototype.renderItemClassRow;
	var PokemonViewModePopup = exports.PokemonViewModePopup = Popup.extend({
		initialize: function (data) {
			this.search = data.search;
			var dexDisplay = Dex.prefs('dexdisplay') || 'grid';
			var dexColumns = Math.min(Math.max(Dex.prefs('dexcolumns') || 4, 2), 6);
			var dexGridBg = Dex.prefs('dexgridbg') || 'faint';
			var buf = '';
			buf += '<p><label class="optlabel">View:</label> <select name="dexdisplay">';
			buf += '<option value="list"' + (dexDisplay === 'list' ? ' selected' : '') + '>List</option>';
			buf += '<option value="grid"' + (dexDisplay === 'grid' ? ' selected' : '') + '>Grid</option>';
			buf += '</select></p>';
			buf += '<p><label class="optlabel">Grid columns:</label> <select name="dexcolumns">';
			for (var n = 2; n <= 6; n++) { buf += '<option value="' + n + '"' + (dexColumns === n ? ' selected' : '') + '>' + n + '</option>'; }
			buf += '</select></p>';
			buf += '<p><label class="optlabel">Grid background:</label> <select name="dexgridbg">';
			buf += '<option value="none"' + (dexGridBg === 'none' ? ' selected' : '') + '>None</option>';
			buf += '<option value="faint"' + (dexGridBg === 'faint' ? ' selected' : '') + '>Faint</option>';
			buf += '<option value="bright"' + (dexGridBg === 'bright' ? ' selected' : '') + '>Bright</option>';
			buf += '</select></p>';
			this.$el.html(buf).css('min-width', 160);
		},
		events: { 'change select[name=dexdisplay]': 'setDexDisplay', 'change select[name=dexcolumns]': 'setDexColumns', 'change select[name=dexgridbg]': 'setDexGridBg' },
		setDexDisplay: function (e) {
			Storage.prefs('dexdisplay', e.currentTarget.value);
			if (this.search) this.search.refreshDisplay();
		},
		setDexColumns: function (e) {
			Storage.prefs('dexcolumns', Number(e.currentTarget.value));
			if (this.search) this.search.refreshDisplay();
		},
		setDexGridBg: function (e) {
			Storage.prefs('dexgridbg', e.currentTarget.value);
			if (this.search) this.search.refreshDisplay();
		}
	});
	var MoveViewModePopup = exports.MoveViewModePopup = Popup.extend({
		initialize: function (data) {
			this.search = data.search;
			var moveDisplay = Dex.prefs('movedisplay') || 'grid';
			var moveColumns = Math.min(Math.max(Dex.prefs('movecolumns') || 3, 2), 3);
			var moveGridBg = Dex.prefs('movegridbg') || 'faint';
			var categoryDisplay = Dex.prefs('categorydisplay') || 'icons';
			var flagIconsChecked = Dex.prefs('flagicons') !== false;
			var flagTint = Dex.prefs('flagtint') || 'both';
			var rareUsers = Dex.prefs('rareusers') || 'rare';
			var buf = '';
			buf += '<p><label class="optlabel">View:</label> <select name="movedisplay">';
			buf += '<option value="list"' + (moveDisplay === 'list' ? ' selected' : '') + '>List</option>';
			buf += '<option value="grid"' + (moveDisplay === 'grid' ? ' selected' : '') + '>Grid</option>';
			buf += '</select></p>';
			buf += '<p><label class="optlabel">Grid columns:</label> <select name="movecolumns">';
			for (var n = 2; n <= 3; n++) { buf += '<option value="' + n + '"' + (moveColumns === n ? ' selected' : '') + '>' + n + '</option>'; }
			buf += '</select></p>';
			buf += '<p><label class="optlabel">Grid background:</label> <select name="movegridbg">';
			buf += '<option value="none"' + (moveGridBg === 'none' ? ' selected' : '') + '>None</option>';
			buf += '<option value="faint"' + (moveGridBg === 'faint' ? ' selected' : '') + '>Faint</option>';
			buf += '<option value="bright"' + (moveGridBg === 'bright' ? ' selected' : '') + '>Bright</option>';
			buf += '</select></p>';
			buf += '<p><label class="optlabel">Category icons:</label> <select name="categorydisplay">';
			buf += '<option value="icons"' + (categoryDisplay === 'icons' ? ' selected' : '') + '>Icons</option>';
			buf += '<option value="text"' + (categoryDisplay === 'text' ? ' selected' : '') + '>Text</option>';
			buf += '<option value="both"' + (categoryDisplay === 'both' ? ' selected' : '') + '>Both</option>';
			buf += '</select></p>';
			buf += '<p><label class="checkbox"><input type="checkbox" name="flagicons"' + (flagIconsChecked ? ' checked' : '') + ' /> Flag icons</label></p>';
			buf += '<p><label class="optlabel">Flag tint:</label> <select name="flagtint">';
			buf += '<option value="none"' + (flagTint === 'none' ? ' selected' : '') + '>None</option>';
			buf += '<option value="icons"' + (flagTint === 'icons' ? ' selected' : '') + '>Icons</option>';
			buf += '<option value="text"' + (flagTint === 'text' ? ' selected' : '') + '>Text</option>';
			buf += '<option value="both"' + (flagTint === 'both' ? ' selected' : '') + '>Both</option>';
			buf += '</select></p>';
			buf += '<p><label class="optlabel">Rare Move Users:</label> <select name="rareusers">';
			buf += '<option value="extreme"' + (rareUsers === 'extreme' ? ' selected' : '') + '>Extremely Rare only</option>';
			buf += '<option value="rare"' + (rareUsers === 'rare' ? ' selected' : '') + '>Rare + Extremely Rare</option>';
			buf += '<option value="uncommon"' + (rareUsers === 'uncommon' ? ' selected' : '') + '>Uncommon + Rare + Extremely Rare</option>';
			buf += '</select></p>';
			this.$el.html(buf).css('min-width', 160);
		},
		events: {
			'change select[name=movedisplay]': 'setMoveDisplay',
			'change select[name=movecolumns]': 'setMoveColumns',
			'change select[name=movegridbg]': 'setMoveGridBg',
			'change select[name=categorydisplay]': 'setCategoryDisplay',
			'change input[name=flagicons]': 'setFlagIcons',
			'change select[name=flagtint]': 'setFlagTint',
			'change select[name=rareusers]': 'setRareUsers'
		},
		setMoveDisplay: function (e) {
			Storage.prefs('movedisplay', e.currentTarget.value);
			if (this.search) this.search.refreshDisplay();
		},
		setMoveColumns: function (e) {
			Storage.prefs('movecolumns', Number(e.currentTarget.value));
			if (this.search) this.search.refreshDisplay();
		},
		setMoveGridBg: function (e) {
			Storage.prefs('movegridbg', e.currentTarget.value);
			if (this.search) this.search.refreshDisplay();
		},
		setCategoryDisplay: function (e) {
			Storage.prefs('categorydisplay', e.currentTarget.value);
			if (this.search) this.search.refreshDisplay();
		},
		setFlagIcons: function (e) {
			Storage.prefs('flagicons', !!e.currentTarget.checked);
			if (this.search) this.search.refreshDisplay();
		},
		setFlagTint: function (e) {
			Storage.prefs('flagtint', e.currentTarget.value);
			if (this.search) this.search.refreshDisplay();
		},
		setRareUsers: function (e) {
			Storage.prefs('rareusers', e.currentTarget.value);
			if (this.search) this.search.refreshDisplay();
		}
	});
	// Move filters that have no column in the sort row: Range and Learned by.
	var OtherFiltersPopup = exports.OtherFiltersPopup = Popup.extend({
		initialize: function (data) {
			this.search = data.search;
			var buf = '<p><label class="optlabel">Range:</label></p>';
			buf += '<div style="display: flex; flex-wrap: wrap; gap: 4px; max-width: 340px;">';
			for (var i = 0; i < Dex.moveRangeLabels.length; i++) {
				var range = Dex.moveRangeLabels[i];
				buf += '<button type="button" class="movefilterchip movefilterchip-range" data-fvalue="' + range[0] + '" title="' + BattleLog.escapeHTML(range[1]) + '">' +
					Dex.getMoveRangeHtml({}, range[0], undefined, false) + '<span>' + BattleLog.escapeHTML(range[1]) + '</span></button>';
			}
			buf += '</div>';
			buf += '<p><label class="optlabel">Learned by:</label></p>';
			buf += '<span class="calc-searchwrap"><input type="text" class="textbox calc-searchbox" name="learnedby" autocomplete="off" placeholder="Pokémon" /><div class="calc-search-results" hidden></div></span>';
			this.$el.html(buf).css('min-width', 160);
			this.updateChips();
		},
		events: {
			'click .movefilterchip': 'toggleRange',
			'input input[name=learnedby]': 'renderResults',
			'focus input[name=learnedby]': 'renderResults',
			'blur input[name=learnedby]': 'hideResults',
			'keydown input[name=learnedby]': 'resultKey',
			'mousedown .calc-search-result': 'pickResult'
		},
		updateChips: function () {
			var filters = this.search.engine.filters || [];
			this.$('.movefilterchip').each(function () {
				var on = false;
				for (var i = 0; i < filters.length; i++) { if (filters[i][0] === 'range' && filters[i][1] === this.dataset.fvalue) on = true; }
				$(this).toggleClass('sel', on);
			});
		},
		applyFilters: function () {
			this.search.filters = this.search.engine.filters;
			this.search.find('');
		},
		toggleRange: function (e) {
			var engine = this.search.engine;
			var value = e.currentTarget.dataset.fvalue;
			var existing = null;
			var filters = engine.filters || [];
			for (var i = 0; i < filters.length; i++) { if (filters[i][0] === 'range' && filters[i][1] === value) existing = filters[i]; }
			if (existing) engine.removeFilter(existing);
			else engine.addFilter(['range', value]);
			this.applyFilters();
			this.updateChips();
		},
		getSpeciesNames: function () {
			if (!OtherFiltersPopup.speciesNames) {
				var names = [];
				for (var id in BattlePokedex) { if (BattlePokedex[id].name && BattlePokedex[id].num > 0 && !BattlePokedex[id].battleOnly) names.push(BattlePokedex[id].name); }
				OtherFiltersPopup.speciesNames = names;
			}
			return OtherFiltersPopup.speciesNames;
		},
		renderResults: function (e) {
			var input = e.currentTarget;
			var query = toID(input.value);
			var names = this.getSpeciesNames();
			var prefix = [], inner = [];
			for (var i = 0; i < names.length; i++) {
				var id = toID(names[i]);
				if (!query || id.indexOf(query) === 0) prefix.push(names[i]);
				else if (id.indexOf(query) > 0) inner.push(names[i]);
			}
			var matches = prefix.concat(inner).slice(0, 50);
			var buf = '';
			for (var m = 0; m < matches.length; m++) {
				buf += '<div class="calc-search-result' + (m === 0 && query ? ' cur' : '') + '" data-value="' + BattleLog.escapeHTML(matches[m]) + '"><span class="picon" style="' + Dex.getPokemonIcon(matches[m]) + '"></span><span>' + BattleLog.escapeHTML(matches[m]) + '</span></div>';
			}
			var results = input.parentNode.querySelector('.calc-search-results');
			results.innerHTML = buf || '<div class="calc-search-empty">No matches</div>';
			results.hidden = false;
		},
		hideResults: function (e) {
			var results = e.currentTarget.parentNode.querySelector('.calc-search-results');
			setTimeout(function () { results.hidden = true; }, 150);
		},
		resultKey: function (e) {
			var results = e.currentTarget.parentNode.querySelector('.calc-search-results');
			if (!results || results.hidden) return;
			var rows = results.querySelectorAll('.calc-search-result');
			if (!rows.length) return;
			var cur = results.querySelector('.calc-search-result.cur');
			var idx = Array.prototype.indexOf.call(rows, cur);
			if (e.keyCode === 40 || e.keyCode === 38) {
				e.preventDefault();
				if (cur) cur.classList.remove('cur');
				idx = e.keyCode === 40 ? Math.min(rows.length - 1, idx + 1) : Math.max(0, idx - 1);
				rows[idx].classList.add('cur');
				rows[idx].scrollIntoView({ block: 'nearest' });
			} else if (e.keyCode === 13 && cur) {
				e.preventDefault();
				this.pickSpecies(e.currentTarget, cur.dataset.value);
			}
		},
		// mousedown fires before the input's blur hides the list.
		pickResult: function (e) {
			e.preventDefault();
			this.pickSpecies(this.$('input[name=learnedby]')[0], e.currentTarget.dataset.value);
		},
		pickSpecies: function (input, name) {
			var id = toID(name);
			var filters = this.search.engine.filters || [];
			var exists = false;
			for (var i = 0; i < filters.length; i++) { if (filters[i][0] === 'pokemon' && filters[i][1] === id) exists = true; }
			if (!exists) this.search.engine.addFilter(['pokemon', id]);
			input.value = '';
			input.parentNode.querySelector('.calc-search-results').hidden = true;
			this.applyFilters();
		}
	});
	var ItemViewModePopup = exports.ItemViewModePopup = Popup.extend({
		initialize: function (data) {
			this.search = data.search;
			var itemColumns = Dex.prefs('itemcolumns') || 4;
			var buf = '';
			buf += '<p><label class="optlabel">Columns:</label> <select name="itemcolumns">';
			for (var n = 1; n <= 4; n++) { buf += '<option value="' + n + '"' + (itemColumns === n ? ' selected' : '') + '>' + n + '</option>'; }
			buf += '</select></p>';
			this.$el.html(buf).css('min-width', 160);
		},
		events: { 'change select[name=itemcolumns]': 'setItemColumns' },
		setItemColumns: function (e) {
			Storage.prefs('itemcolumns', Number(e.currentTarget.value));
			if (this.search) this.search.refreshDisplay();
		}
	});
	exports.BattleSearch = Search;
})(window, jQuery);