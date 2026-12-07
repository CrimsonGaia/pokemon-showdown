/**
 * Pokemon Showdown Battle Animations
 * There are the specific resource files and scripts for misc animations
 * Licensing note: PS's client has complicated licensing:
 * - The client as a whole is AGPLv3
 * - The battle replay/animation engine (battle-*.ts) by itself is MIT
 * @author Guangcong Luo <guangcongluo@gmail.com>
 * @license MIT
 */
import type { Battle, Pokemon, Side, WeatherState } from './battle';
import type { BattleSceneStub } from './battle-scene-stub';
import { BattleMoveAnims } from './battle-animations-moves';
import { BattleLog } from './battle-log';
import { type BattleBGM, BattleSound } from './battle-sound';
import { Dex, toID, type ID, type SpriteData } from './battle-dex';
import { BattleNatures } from './battle-dex-data';
import { BattleTooltips } from './battle-tooltips';
import { BattleTextParser, type Args, type KWArgs } from './battle-text-parser';

// Additional opponent-side reduction beyond the existing near/far perspective scale.
const FAR_SIDE_POKEMON_SCALE = 0.75;

/*
Most of this file is: CC0 (public domain)
  <http://creativecommons.org/publicdomain/zero/1.0/>
This license DOES extend to all images in the fx/ folder, with the exception of icicle.png, lightning.png, and bone.png.
icicle.png and lightning.png by Clint Bellanger are triple-licensed GPLv2/GPLv3/CC-BY-SA-3.0.
  <http://opengameart.org/content/icicle-spell>
  <http://opengameart.org/content/lightning-shock-spell>
rocks.png, rock1.png, rock2.png by PO user "Gilad" is licensed GPLv3.
This license DOES NOT extend to any images in the sprites/ folder.
This license DOES NOT extend to any other files in this repository.
*/
// Shared particle-building helpers for the wisp.png-based dust effects (Magic Dust/Silver Dust
// in BattleScene#addSideCondition below, and the single-Pokemon Sky Attack glow in
// PokemonSprite#addEffect) - factored out here so both can build randomized wisp/glint particles
// with the same technique instead of duplicating it.
function dustRand(min: number, max: number) { return min + Math.random() * (max - min); }
function dustDriftOffset(distance: number) {
	const phi = (Math.random() + Math.random() - 1) * 150;
	const rad = phi * Math.PI / 180;
	return { dx: Math.sin(rad) * distance, dy: -Math.cos(rad) * distance };
}
// Overdrive arcs are drawn vertically in their own local frame (see midpointDisplace below) and
// then rotated to face wherever they'll appear on screen. A plain +-70deg triangular spread
// around 0/180 (straight up/down) peaks at *no* tilt, so most arcs came out looking near-vertical
// - the opposite of what an arc should look like. This instead guarantees a real minimum tilt off
// vertical (18deg) and peaks in the middle of its range (18-80deg) rather than at either end.
function arcRotation() {
	const base = Math.random() < 0.5 ? 0 : 180;
	const sign = Math.random() < 0.5 ? -1 : 1;
	const tilt = 18 + (Math.random() + Math.random()) * 31;
	return base + sign * tilt;
}
// Bands guarantee full coverage of the particle area (no barren patch from bad luck), banded by
// position i within a 0-95% span. `power` skews band WIDTH, not the jitter within a band.
function dustBandPos(i: number, count: number, power: number) {
	const t0 = Math.pow(i / count, power) * 95;
	const t1 = Math.pow((i + 1) / count, power) * 95;
	return t0 + dustRand(0, Math.max(1, t1 - t0));
}
function buildDustWisps(count: number, cls: string, sizeMin: number, sizeMax: number, distMin: number, distMax: number, durMin: number, durMax: number, leftPower = 1) {
	let html = '';
	for (let i = 0; i < count; i++) {
		const size = dustRand(sizeMin, sizeMax);
		const { dx, dy } = dustDriftOffset(dustRand(distMin, distMax));
		const left = dustBandPos(i, count, leftPower);
		html += `<span class="dustwisp ${cls}" style="left:${left.toFixed(1)}%;top:${dustRand(8, 72).toFixed(1)}%;` +
			`width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;background-image:url(${Dex.fxPrefix}wisp.png);` +
			`--dx:${dx.toFixed(1)}px;--dy:${dy.toFixed(1)}px;` +
			`animation-duration:${dustRand(durMin, durMax).toFixed(2)}s;animation-delay:${dustRand(0, 3).toFixed(2)}s;"></span>`;
	}
	return html;
}
// Sampled around a sprite's rectangular perimeter, each drifting outward along its edge's normal.
function buildEdgeWisps(count: number, cls: string, sizeMin: number, sizeMax: number, distMin: number, distMax: number, durMin: number, durMax: number) {
	let html = '';
	for (let i = 0; i < count; i++) {
		const perim = ((i + Math.random() * 0.6) / count) * 4;
		let left: number, top: number, nx: number, ny: number;
		if (perim < 1) { left = perim * 96 + 2; top = 2; nx = 0; ny = -1; }
		else if (perim < 2) { left = 98; top = (perim - 1) * 96 + 2; nx = 1; ny = 0; }
		else if (perim < 3) { left = 98 - (perim - 2) * 96; top = 98; nx = 0; ny = 1; }
		else { left = 2; top = 98 - (perim - 3) * 96; nx = -1; ny = 0; }
		const size = dustRand(sizeMin, sizeMax);
		const dist = dustRand(distMin, distMax);
		const jitter = dustRand(-0.4, 0.4) * dist;
		const dx = nx * dist + (nx === 0 ? jitter : 0);
		const dy = ny * dist + (ny === 0 ? jitter : 0);
		html += `<span class="dustwisp ${cls}" style="left:${left.toFixed(1)}%;top:${top.toFixed(1)}%;` +
			`width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;background-image:url(${Dex.fxPrefix}wisp.png);` +
			`--dx:${dx.toFixed(1)}px;--dy:${dy.toFixed(1)}px;` +
			`animation-duration:${dustRand(durMin, durMax).toFixed(2)}s;animation-delay:${dustRand(0, 3).toFixed(2)}s;"></span>`;
	}
	return html;
}
// A few huge, blurred glow blobs spread across the field - full coverage through their own overlap, not a flat tint.
/** Overdrive's heat: staggered rings of heat pressure expanding out of the Turboblaze holder, plus a pulsing core. */
/** Screen y (px) the heat rings' far edges recede toward: just behind where the far side's Pokemon stand. */
const OVERDRIVE_HORIZON_Y = 140;
/**
 * Where each Overdrive species' tail sits, as a fraction of its own sprite box - front vs back,
 * separately for the 3D ('ani') and pixel-art ('gen5') sprite sets. Only feeds the heat-ring
 * origin point and the ambient-arc cluster point (see abilityHolderCenter). The glow on the
 * sprite itself comes from the battle-only '<Species>-Overdrive' formes (see battle-dex.ts).
 */
const OVERDRIVE_TAIL_POS: {
	[speciesid: string]: { gen5: { front: [number, number], back: [number, number] }, ani: { front: [number, number], back: [number, number] } },
} = {
	reshiram: { gen5: { front: [0.70, 0.66], back: [0.28, 0.75] }, ani: { front: [0.64, 0.66], back: [0.37, 0.67] } },
	zekrom: { gen5: { front: [0.75, 0.57], back: [0.42, 0.75] }, ani: { front: [0.66, 0.70], back: [0.44, 0.63] } },
	kyuremwhite: { gen5: { front: [0.70, 0.66], back: [0.35, 0.72] }, ani: { front: [0.58, 0.76], back: [0.53, 0.62] } },
	kyuremblack: { gen5: { front: [0.80, 0.62], back: [0.25, 0.75] }, ani: { front: [0.73, 0.68], back: [0.40, 0.66] } },
};
/** Which OVERDRIVE_TAIL_POS sprite set a sprite URL belongs to. */
function overdriveSpriteSet(url: string): 'gen5' | 'ani' | null {
	if (/\/gen5(ani)?(-back)?(-shiny)?\//.test(url)) return 'gen5';
	if (/\/ani(-back)?(-shiny)?\//.test(url)) return 'ani';
	return null;
}
/** Tail position for the sprite at this URL (the file is exactly what's drawn, even under Illusion/Transform). */
function overdriveTailPos(url: string, isFrontSprite: boolean) {
	const set = overdriveSpriteSet(url);
	const species = OVERDRIVE_TAIL_POS[toID(url.split('/').pop()!.replace(/\.\w+$/, ''))];
	if (!set || !species) return null;
	const [x, y] = species[set][isFrontSprite ? 'front' : 'back'];
	return { x, y };
}
function buildOverdriveHeatWaves(source: { x: number, y: number, ringX: number, ringY: number }) {
	const ringCount = 3;
	const duration = 10;
	let html = `<span class="overdrive-heatcore" style="left:${source.x.toFixed(1)}px;top:${source.y.toFixed(1)}px;"></span>`;
	for (let i = 0; i < ringCount; i++) {
		html += `<span class="overdrive-heatwave" style="left:${source.ringX.toFixed(1)}px;top:${source.ringY.toFixed(1)}px;` +
			`animation-duration:${duration}s;animation-delay:${(-duration * i / ringCount).toFixed(2)}s;"></span>`;
	}
	return html;
}
function buildDustGlints(count: number, topMin = 5, topMax = 85) {
	let html = '';
	for (let i = 0; i < count; i++) {
		const size = dustRand(3, 4);
		const left = dustBandPos(i, count, 1);
		html += `<span class="dustglint" style="left:${left.toFixed(1)}%;top:${dustRand(topMin, topMax).toFixed(1)}%;` +
			`width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;` +
			`animation-duration:${dustRand(1.6, 2.4).toFixed(2)}s;animation-delay:${dustRand(0, 3).toFixed(2)}s;"></span>`;
	}
	return html;
}
// Midpoint displacement: starts as a straight line from (x1,y1) to (x2,y2), then recursively
// splits each segment at its midpoint and nudges that point sideways by a shrinking random
// amount - the standard technique for a procedural lightning-bolt path.
function midpointDisplace(x1: number, y1: number, x2: number, y2: number, iterations: number, jitter: number) {
	let points = [{ x: x1, y: y1 }, { x: x2, y: y2 }];
	for (let iter = 0; iter < iterations; iter++) {
		const amount = jitter * Math.pow(0.55, iter);
		const next = [points[0]];
		for (let i = 0; i < points.length - 1; i++) {
			const a = points[i];
			const b = points[i + 1];
			const dx = b.x - a.x;
			const dy = b.y - a.y;
			const len = Math.hypot(dx, dy) || 1;
			const offset = (Math.random() * 2 - 1) * amount;
			next.push({ x: (a.x + b.x) / 2 - (dy / len) * offset, y: (a.y + b.y) / 2 + (dx / len) * offset });
			next.push(b);
		}
		points = next;
	}
	return points;
}
function boltPathData(points: { x: number, y: number }[]) {
	let d = `M${points[0].x.toFixed(2)},${points[0].y.toFixed(2)}`;
	let length = 0;
	for (let i = 1; i < points.length; i++) {
		d += ` L${points[i].x.toFixed(2)},${points[i].y.toFixed(2)}`;
		length += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
	}
	return { d, length };
}
// Teravolt/Turboblaze Overdrive's ambient electric arcs - small procedurally-jagged bolts that
// strike into view and flicker out at random spots, each rotated to point along its own
// arcRotation() direction (weighted away from vertical). Every bolt is a fresh midpoint-
// displacement path (see above) with its own random reach and raggedness, not a fixed shape or
// fixed length, so no two arcs (and no two flashes of the same arc) look alike; about a third
// also spawn a short branching fork partway down, like real lightning.
function buildOverdriveArcs(
	count: number, cluster: { x: number, y: number } | null,
	// How much of the way toward the holder each arc is pulled, and the screen-Y band (% of
	// field height) it's drawn from before that pull is applied - defaults exactly match the
	// original close-in tier, so that tier's own call site is untouched by these extra params.
	pullRange: [number, number] = [0.35, 0.75], topRange: [number, number] = [10, 80]
) {
	let html = '';
	for (let i = 0; i < count; i++) {
		const size = dustRand(14, 24);
		const deg = arcRotation();
		// Each arc's random spot is pulled part of the way toward the Teravolt holder.
		const pull = cluster ? dustRand(pullRange[0], pullRange[1]) : 0;
		const fieldX = dustBandPos(i, count, 1) * 6.4;
		const fieldY = dustRand(topRange[0], topRange[1]) * 3.6;
		const left = (fieldX + ((cluster?.x ?? fieldX) - fieldX) * pull) / 6.4;
		const top = (fieldY + ((cluster?.y ?? fieldY) - fieldY) * pull) / 3.6;
		const duration = dustRand(1.75, 3.25);
		const delay = dustRand(0, 4);
		// The bolt only spans a random fraction of its own box (instead of always edge-to-edge),
		// so its actual reach - not just the box it's drawn in - varies from arc to arc.
		const spanFrac = dustRand(0.75, 3);
		const y1 = dustRand(0, 16 * (1 - spanFrac));
		const y2 = y1 + 16 * spanFrac;
		const points = midpointDisplace(5 + dustRand(-1, 1), y1, 5 + dustRand(-1.5, 1.5), y2, 2, dustRand(2.6, 3.8) * spanFrac);
		const bolt = boltPathData(points);
		let fork = '';
		if (Math.random() < 0.35) {
			const from = points[1 + Math.floor(Math.random() * (points.length - 2))];
			const angle = Math.random() * Math.PI * 2;
			const forkLen = dustRand(3, 6);
			const forkPoints = midpointDisplace(
				from.x, from.y, from.x + Math.cos(angle) * forkLen, from.y + Math.sin(angle) * forkLen * 0.6, 2, 1.3
			);
			const forkPath = boltPathData(forkPoints);
			fork = `<path class="overdrive-arc-fork" d="${forkPath.d}" style="--len:${forkPath.length.toFixed(1)};` +
				`animation-duration:${duration.toFixed(2)}s;animation-delay:${(delay + duration * 0.03).toFixed(2)}s;" />`;
		}
		html += `<svg class="overdrive-arc" viewBox="0 0 10 16" style="left:${left.toFixed(1)}%;top:${top.toFixed(1)}%;` +
			`width:${size.toFixed(1)}px;height:${(size * 1.6).toFixed(1)}px;--rot:${deg.toFixed(1)}deg;">` +
			`<path class="overdrive-arc-bolt" d="${bolt.d}" style="--len:${bolt.length.toFixed(1)};` +
			`animation-duration:${duration.toFixed(2)}s;animation-delay:${delay.toFixed(2)}s;" />${fork}</svg>`;
	}
	return html;
}
function buildMagnetRiseParticles(count: number, riseMin: number, riseMax: number) {
	const centerLeft = 50, centerTop = 84, radiusX = 40, radiusY = 15;
	let streaks = '';
	let sparks = '';
	for (let i = 0; i < count; i++) {
		const angle = (i / count) * 2 * Math.PI + dustRand(-0.25, 0.25);
		const jitter = dustRand(0.85, 1.05);
		const left = centerLeft + Math.cos(angle) * radiusX * jitter;
		const top = centerTop + Math.sin(angle) * radiusY * jitter;
		const rise = dustRand(riseMin, riseMax);
		const height = dustRand(10, 16);
		const duration = dustRand(0.7, 1.1);
		const delay = dustRand(0, 1.5);
		streaks += `<span class="magnetrise-streak" style="left:${left.toFixed(1)}%;top:${top.toFixed(1)}%;height:${height.toFixed(1)}px;` +
			`--rise:${rise.toFixed(1)}px;animation-duration:${duration.toFixed(2)}s;animation-delay:${delay.toFixed(2)}s;"></span>`;
		sparks += `<span class="magnetrise-spark" style="left:${left.toFixed(1)}%;top:${top.toFixed(1)}%;` +
			`animation-duration:${duration.toFixed(2)}s;animation-delay:${delay.toFixed(2)}s;"></span>`;
	}
	return streaks + sparks;
}
//region Battle Music track table
/** The normal random battle-music pool (rollBgm's bgmNum 1-15) - also read by the client-topbar.js Battle Music settings popup. */
export interface BattleBGMTrackData { id: string, name: string, url: string, loopstart: number, loopend: number }
export const BattleBGMTracks: BattleBGMTrackData[] = [
	{ id: 'dpp-trainer', name: 'DPP Trainer', url: 'audio/dpp-trainer.mp3', loopstart: 13440, loopend: 96959 },
	{ id: 'dpp-barry', name: 'DPP Barry', url: 'audio/dpp-barry.mp3', loopstart: 13888, loopend: 66352 },
	{ id: 'hgss-johto-trainer', name: 'HGSS Johto Trainer', url: 'audio/hgss-johto-trainer.mp3', loopstart: 23731, loopend: 125086 },
	{ id: 'hgss-kanto-trainer', name: 'HGSS Kanto Trainer', url: 'audio/hgss-kanto-trainer.mp3', loopstart: 13003, loopend: 94656 },
	{ id: 'bw-trainer', name: 'BW Trainer', url: 'audio/bw-trainer.mp3', loopstart: 14629, loopend: 110109 },
	{ id: 'bw-rival', name: 'BW Rival', url: 'audio/bw-rival.mp3', loopstart: 19180, loopend: 57373 },
	{ id: 'bw-subway-trainer', name: 'BW Subway Trainer', url: 'audio/bw-subway-trainer.mp3', loopstart: 15503, loopend: 110984 },
	{ id: 'bw2-kanto-gym-leader', name: 'BW2 Kanto Gym Leader', url: 'audio/bw2-kanto-gym-leader.mp3', loopstart: 14626, loopend: 58986 },
	{ id: 'bw2-rival', name: 'BW2 Rival', url: 'audio/bw2-rival.mp3', loopstart: 7152, loopend: 68708 },
	{ id: 'xy-trainer', name: 'XY Trainer', url: 'audio/xy-trainer.mp3', loopstart: 7802, loopend: 82469 },
	{ id: 'xy-rival', name: 'XY Rival', url: 'audio/xy-rival.mp3', loopstart: 7802, loopend: 58634 },
	{ id: 'oras-trainer', name: 'ORAS Trainer', url: 'audio/oras-trainer.mp3', loopstart: 13579, loopend: 91548 },
	{ id: 'oras-rival', name: 'ORAS Rival', url: 'audio/oras-rival.mp3', loopstart: 14303, loopend: 69149 },
	{ id: 'sm-trainer', name: 'SM Trainer', url: 'audio/sm-trainer.mp3', loopstart: 8323, loopend: 89230 },
	{ id: 'sm-hau', name: 'SM Hau', url: 'audio/sm-hau.mp3', loopstart: 11389, loopend: 62158 },
];
/** bgmNum for the dedicated Ultra Necrozma theme - outside the normal 1-15 random pool. */
export const NECROZMA_ULTRA_BGM_NUM = 20;
/** bgmNum for the between-game waiting track, once one exists (see BattleScene#waitingBgmTrack). */
export const WAITING_BGM_NUM = 21;
/** Mid-battle track swaps: the outgoing track fades out, and a resumed track joins partway through (a J cut). */
const BGM_FADE_OUT_MS = 3000;
const BGM_FADE_IN_DELAY_MS = 1500;
const BGM_FADE_IN_MS = 3000;
//region BattleScene start
export class BattleScene implements BattleSceneStub {
	battle: Battle;
	animating = true;
	acceleration = 1;
	/** Note: Not the actual generation of the battle, but the gen of the sprites/background */
	gen = 7;
	mod = '';
	/** 1 = singles, 2 = doubles, 3 = rotation */
	activeCount = 1;
	numericId = 0;
	$frame: JQuery;
	$battle: JQuery = null!;
	$options: JQuery = null!;
	log: BattleLog;
	$terrain: JQuery = null!;
	$weather: JQuery = null!;
	$psychicWisps: JQuery = null!;
	$mistyWisps: JQuery = null!;
	$overdriveFilter: JQuery = null!;
	$shadowShieldFilter: JQuery = null!;
	$overdriveFx: JQuery = null!;
	/** The farthest, sparsest tier of Overdrive's electric arcs - behind every sprite, so it reads as reaching past the far/enemy side. */
	$overdriveFxBack: JQuery = null!;
	$overdriveHaze: JQuery = null!;
	/** Overdrive's heat rings, on the ground below the sprites so Pokemon standing on them cover them. */
	$overdriveGround: JQuery = null!;
	$bgEffect: JQuery = null!;
	$bg: JQuery = null!;
	$sprite: JQuery = null!;
	$sprites: [JQuery, JQuery] = [null!, null!];
	$spritesFront: [JQuery, JQuery] = [null!, null!];
	$stat: JQuery = null!;
	$fx: JQuery = null!;
	$leftbar: JQuery = null!;
	$rightbar: JQuery = null!;
	$battleteambar: JQuery = null!;
	$turn: JQuery = null!;
	$messagebar: JQuery = null!;
	$messagebarP1: JQuery = null!;
	$messagebarP2: JQuery = null!;
	$messagebars: JQuery = null!;
	$delay: JQuery = null!;
	$hiddenMessage: JQuery = null!;
	$tooltips: JQuery = null!;
	tooltips: BattleTooltips;
	sideConditions: [{ [id: string]: Sprite[] }, { [id: string]: Sprite[] }] = [{}, {}];
	preloadDone = 0;
	preloadNeeded = 0;
	bgm: BattleBGM | null = null;
	backdropImage = '';
	bgmNum = 0;
	/** bgmNum to restore once no Ultra Necrozma is left on the field; null = not overridden. */
	preNecrozmaBgmNum: number | null = null;
	/** Music time this game, in ms; only advances while music would be playing. */
	musicElapsedMs = 0;
	musicPlayingSince: number | null = null;
	/** Music time at which each bgmNum first started, so a track swapped back in resumes where it would have been. */
	bgmStartedAt: { [bgmNum: number]: number } = {};
	/** bgmNum to restore once the between-game wait ends; null = not currently in a wait. */
	preWaitBgmNum: number | null = null;
	/** No waiting-music track exists yet, so waits are silent - set this once one does. */
	waitingBgmTrack: BattleBGMTrackData | null = null;
	lastRolledBgmNum: number | null = null;
	preloadCache: { [url: string]: HTMLImageElement } = {};
	messagebarOpen = false;
	teamItemsMessageIndex = 0;
	customControls = false;
	interruptionCount = 1;
	curWeather = '';
	curTerrain = '';
	curTerrainBoosted = false;
	teamBarRefreshScheduled = false;
	teamBarPoolOrder: { p1: number[] | null, p2: number[] | null } = { p1: null, p2: null };
	// Animation state
	timeOffset = 0;
	pokemonTimeOffset = 0;
	minDelay = 0;
	/** jQuery objects that need to finish animating */
	activeAnimations = $();
	constructor(battle: Battle, $frame: JQuery, $logFrame: JQuery) {
		this.battle = battle;
		this.mod = battle.dex.modid || '';
		$frame.addClass('battle');
		this.$frame = $frame;
		this.log = new BattleLog($logFrame[0] as HTMLDivElement, this);
		{
			const logAny = this.log as any;
			const origAdd = logAny.add?.bind(this.log);
			if (origAdd) {
				logAny.add = (...args: any[]) => {
					const ret = origAdd(...args);
					Promise.resolve().then(() => this.updateTeamBar());
					return ret;
				};
			}
			const origAddDiv = logAny.addDiv?.bind(this.log);
			if (origAddDiv) {
				logAny.addDiv = (...args: any[]) => {
					const ret = origAddDiv(...args);
					this.scheduleTeamBarRefresh();
					return ret;
				};
			}
		}
		this.log.battleParser!.pokemonName = (pokemonId: string) => {
			if (!pokemonId) return '';
			if (battle.ignoreNicks || battle.ignoreOpponent) {
				const pokemon = battle.getPokemon(pokemonId);
				if (pokemon) return pokemon.speciesForme;
			}
			if (!pokemonId.startsWith('p')) return '???pokemon:' + pokemonId + '???';
			if (pokemonId.charAt(3) === ':') return BattleTextParser.escapeReplace(pokemonId.slice(4).trim());
			else if (pokemonId.charAt(2) === ':') return BattleTextParser.escapeReplace(pokemonId.slice(3).trim());
			return '???pokemon:' + pokemonId + '???';
		};
		let numericId = 0;
		if (battle.id) {
			numericId = parseInt(battle.id.slice(battle.id.lastIndexOf('-') + 1), 10);
			if (this.battle.id.includes('digimon')) this.mod = 'digimon';
		}
		if (!numericId) { numericId = Math.floor(Math.random() * 1000000); }
		this.numericId = numericId;
		this.tooltips = new BattleTooltips(battle);
		this.tooltips.listen($frame[0]);
		this.preloadEffects();
		// reset() is called during battle initialization, so it doesn't need to be called here
	}
	reset() {
		this.updateGen();
		// Log frame
		if (this.$options) { this.log.reset(); } 
		else {
			this.$options = $('<div class="battle-options"></div>');
			$(this.log.elem).prepend(this.$options);
		}
		// Battle frame
		this.$frame.empty();
		this.$battleteambar = $('<div class="battleteambar" role="complementary" aria-label="Team Preview"></div>');
		this.$battle = $('<div class="innerbattle"></div>');
		this.$frame.append(this.$battleteambar);
		this.$frame.append(this.$battle);
		this.$bg = $('<div class="backdrop" style="background-image:url(' + Dex.resourcePrefix + this.backdropImage + ');display:block;opacity:0.8"></div>');
		this.$terrain = $('<div class="weather terrainbox"></div>');
		this.$weather = $('<div class="weather weatherbox"></div>');
		this.$psychicWisps = $('<div class="psychicwisps">' + '<i class="wisp"></i>'.repeat(14) + '</div>');
		// Starting pool covers the vanilla 8-turn max (see updateMistyParticleCount's anchor);
		// it grows on demand for longer durations, so this isn't a hard cap.
		this.$mistyWisps = $('<div class="mistywisps">' + '<i class="cloud"></i>'.repeat(32) + '</div>');
		// Teravolt/Turboblaze Overdrive: heat-warps the whole field, not one sprite - see $overdriveHaze.
		this.$overdriveFilter = $(
			'<svg style="position:absolute;width:0;height:0" aria-hidden="true">' +
			// Used as a backdrop-filter, so it warps whatever's rendered behind $overdriveHaze.
			'<filter id="overdrive-air-distortion" x="-20%" y="-20%" width="140%" height="140%">' +
			'<feTurbulence type="fractalNoise" baseFrequency="0.007 0.026" numOctaves="2" seed="11" result="overdrive-air-noise">' +
			'<animate attributeName="baseFrequency" dur="6s" values="0.006 0.022;0.010 0.030;0.006 0.022" repeatCount="indefinite" />' +
			'</feTurbulence>' +
			'<feDisplacementMap in="SourceGraphic" in2="overdrive-air-noise" scale="4.76" xChannelSelector="R" yChannelSelector="G" />' +
			'</filter>' +
			'</svg>'
		);
		// Shadow Shield: displaces the silhouette image itself for a shadowy, unstable outline.
		this.$shadowShieldFilter = $(
			'<svg style="position:absolute;width:0;height:0" aria-hidden="true">' +
			'<filter id="shadowshield-distortion" x="-15%" y="-15%" width="130%" height="130%">' +
			'<feTurbulence type="fractalNoise" baseFrequency="0.06 0.09" numOctaves="2" seed="7" result="shadowshield-noise">' +
			'<animate attributeName="baseFrequency" dur="2.4s" values="0.05 0.08;0.08 0.11;0.05 0.08" repeatCount="indefinite" />' +
			'</feTurbulence>' +
			'<feDisplacementMap in="SourceGraphic" in2="shadowshield-noise" scale="4.8" xChannelSelector="R" yChannelSelector="G" />' +
			'</filter>' +
			'</svg>'
		);
		this.$overdriveFx = $('<div class="overdrivefx"></div>');
		this.$overdriveFxBack = $('<div class="overdrivefx"></div>');
		this.$overdriveHaze = $('<div class="overdrivehaze"></div>');
		this.$overdriveGround = $('<div class="overdriveground"></div>');
		this.overdriveShown = false;
		this.$bgEffect = $('<div></div>');
		this.$sprite = $('<div></div>');
		this.$sprites = [$('<div></div>'), $('<div></div>')];
		this.$spritesFront = [$('<div></div>'), $('<div></div>')];
		this.sideConditions = [{}, {}];
		this.$sprite.append(this.$sprites[1]);
		this.$sprite.append(this.$spritesFront[1]);
		this.$sprite.append(this.$spritesFront[0]);
		this.$sprite.append(this.$sprites[0]);
		this.$stat = $('<div role="complementary" aria-label="Active Pokemon"></div>');
		this.$fx = $('<div></div>');
		const hideSidebars = !this.battle.tier || this.isISLFormat();
		const sidebarDisplay = hideSidebars ? 'none' : '';
		this.$leftbar = $('<div class="leftbar" role="complementary" aria-label="Your Team"></div>').css('display', sidebarDisplay);
		this.$rightbar = $('<div class="rightbar" role="complementary" aria-label="Opponent\'s Team"></div>').css('display', sidebarDisplay);
		this.$turn = $('<div></div>');
		this.$messagebar = $('<div class="messagebar message"></div>');
		this.$messagebarP1 = $('<div class="messagebar message messagebar-p1"></div>');
		this.$messagebarP2 = $('<div class="messagebar message messagebar-p2"></div>');
		this.$messagebars = this.$messagebar.add(this.$messagebarP1).add(this.$messagebarP2);
		this.$delay = $('<div></div>');
		this.$hiddenMessage = $('<div class="message" style="position:absolute;display:block;visibility:hidden"></div>');
		this.$tooltips = $('<div class="tooltips"></div>');
		this.$battle.append(this.$bg);
		this.$battle.append(this.$terrain);
		this.$battle.append(this.$psychicWisps);
		this.$battle.append(this.$mistyWisps);
		this.$battle.append(this.$overdriveFilter);
		this.$battle.append(this.$shadowShieldFilter);
		this.$battle.append(this.$bgEffect);
		this.$battle.append(this.$overdriveGround);
		this.$battle.append(this.$overdriveFxBack);
		this.$battle.append(this.$sprite);
		// Must stay here: below $stat so its backdrop-filter warps bg/sprites but leaves the UI crisp.
		this.$battle.append(this.$overdriveHaze);
		// $weather is the field-effect text - must also render above $overdriveHaze, unwarped.
		this.$battle.append(this.$weather);
		this.$battle.append(this.$stat);
		this.$battle.append(this.$fx);
		this.$battle.append(this.$overdriveFx);
		this.$battle.append(this.$leftbar);
		this.$battle.append(this.$rightbar);
		this.$battle.append(this.$turn);
		this.$battle.append(this.$messagebars);
		this.$battle.append(this.$delay);
		this.$battle.append(this.$hiddenMessage);
		this.$battle.append(this.$tooltips);
		if (!this.animating) { this.$battle.append('<div class="seeking"><strong>seeking...</strong></div>'); }
		this.messagebarOpen = false;
		this.teamItemsMessageIndex = 0;
		this.timeOffset = 0;
		this.pokemonTimeOffset = 0;
		this.curTerrain = '';
		this.curTerrainBoosted = false;
		this.curWeather = '';
		this.log.battleParser!.perspective = this.battle.mySide.sideid;
		this.resetSides(true);
	}
	animationOff() {
		this.$battle.append('<div class="seeking"><strong>seeking...</strong></div>');
		this.$frame.find('div.playbutton').remove();
		this.stopAnimation();
		this.animating = false;
		this.$messagebars.empty().css({ display: 'none', opacity: 0, height: 0 });
	}
	stopAnimation() {
		this.interruptionCount++;
		this.$battle.find(':animated').finish();
		this.$fx.empty();
	}
	animationOn() {
		if (this.animating) return;
		$.fx.off = false;
		this.animating = true;
		this.$battle.find('.seeking').remove();
		this.updateSidebars();
		for (const side of this.battle.sides) { for (const pokemon of side.pokemon) { pokemon.sprite.reset(pokemon); } }
		this.updateWeather(true);
		this.resetTurn();
		this.resetSideConditions();
	}
	pause() {
		this.stopAnimation();
		this.updateBgm();
		if (!this.battle.started) {
			this.$frame.append('<div class="playbutton"><button name="play" class="button"><i class="fa fa-play" aria-hidden="true"></i> Play</button><br /><br /><button name="play-muted" class="startsoundchooser button" style="font-size:10pt">Play (sound off)</button></div>');
			this.$frame.find('div.playbutton button[name=play-muted]').click(() => {
				this.setMute(true);
				this.battle.play();
			});
		}
		this.$frame.find('div.playbutton button[name=play]').click(() => this.battle.play());
	}
	resume() {
		this.$frame.find('div.playbutton').remove();
		this.updateBgm();
	}
	setMute(muted: boolean) { BattleSound.setMute(muted); }
	wait(time: number) {
		if (!this.animating) return;
		this.timeOffset += time;
	}
	// Sprite handling
	addSprite(sprite: PokemonSprite) { if (sprite.$el) this.$sprites[+sprite.isFrontSprite].append(sprite.$el); }
	showEffect(effect: string | SpriteData, start: ScenePos, end: ScenePos, transition: string, after?: string, additionalCss?: JQuery.PlainObject) {
		if (typeof effect === 'string') effect = BattleEffects[effect];
		let $effect = $(`<img src="${effect.url!}" style="display:block;position:absolute" />`);
		this.$fx.append($effect);
		if (additionalCss) $effect.css(additionalCss);
		$effect = this.$fx.children().last();
		return this.animateEffect($effect, effect, start, end, transition, after);
	}
	animateEffect($effect: JQuery, effect: string | SpriteData, start: ScenePos, end: ScenePos, transition: string, after?: string, additionalCss?: JQuery.PlainObject) {
		if (typeof effect === 'string') effect = BattleEffects[effect];
		if (!start.time) start.time = 0;
		if (!end.time) end.time = start.time + 500;
		start.time += this.timeOffset;
		end.time += this.timeOffset;
		if (!end.scale && end.scale !== 0 && start.scale) end.scale = start.scale;
		if (!end.xscale && end.xscale !== 0 && start.xscale) end.xscale = start.xscale;
		if (!end.yscale && end.yscale !== 0 && start.yscale) end.yscale = start.yscale;
		end = { ...start, ...end };
		let startpos = this.pos(start, effect);
		let endpos = this.posT(end, effect, transition, start);
		if (start.time) {
			$effect.css({ ...startpos, opacity: 0 });
			$effect.delay(start.time).animate({ opacity: startpos.opacity, }, 1);
		} else if ($effect.queue().length) { $effect.animate(startpos, 0); } 
		else { $effect.css(startpos); }
		$effect.animate(endpos, end.time! - start.time);
		if (after === 'fade') { $effect.animate({ opacity: 0, }, 100); }
		if (after === 'explode') {
			if (end.scale) end.scale *= 3;
			if (end.xscale) end.xscale *= 3;
			if (end.yscale) end.yscale *= 3;
			end.opacity = 0;
			let endendpos = this.pos(end, effect);
			$effect.animate(endendpos, 200);
		}
		this.waitFor($effect);
		return $effect;
	}
	backgroundEffect(bg: string, duration: number, opacity = 1, delay = 0) {
		let $effect = $('<div class="background"></div>');
		$effect.css({ background: bg, display: 'block', opacity: 0, });
		this.$bgEffect.append($effect);
		$effect.delay(delay).animate({ opacity, }, 
		250).delay(duration - 250);
		$effect.animate({ opacity: 0, }, 250);
	}
	// Converts a PS location (x, y, z, scale, xscale, yscale, opacity) to a jQuery position (top, left, width, height, opacity) suitable for passing into `jQuery#css` or `jQuery#animate`. The display property is passed through if it exists.
	pos(loc: ScenePos, obj: SpriteData) { loc = { x: 0, y: 0, z: 0, scale: 1, opacity: 1, ...loc, };
		if (!loc.xscale && loc.xscale !== 0) loc.xscale = loc.scale;
		if (!loc.yscale && loc.yscale !== 0) loc.yscale = loc.scale;
		let left = 210;
		let top = 245;
		let scale = (obj.gen === 5 ?
			2.0 - ((loc.z!) / 200) :
			1.5 - 0.5 * ((loc.z!) / 200));
		if (scale < 0.1) scale = 0.1;
		left += (410 - 190) * ((loc.z!) / 200);
		top += (135 - 245) * ((loc.z!) / 200);
		left += Math.floor(loc.x! * scale);
		top -= Math.floor(loc.y! * scale /* - loc.x * scale / 4 */);
		let width = Math.floor(obj.w * scale * loc.xscale!);
		let height = Math.floor(obj.h * scale * loc.yscale!);
		let hoffset = Math.floor((obj.h - (obj.y || 0) * 2) * scale * loc.yscale!);
		left -= Math.floor(width / 2);
		top -= Math.floor(hoffset / 2);
		let pos: JQuery.PlainObject = { left, top, width, height, opacity: loc.opacity, };
		if (loc.display) pos.display = loc.display;
		return pos;
	}
	// Converts a PS location to a jQuery transition map (see `pos`) suitable for passing into `jQuery#animate`. oldLoc is required for ballistic (jumping) animations.
	posT(loc: ScenePos, obj: SpriteData, transition?: string, oldLoc?: ScenePos): JQuery.PlainObject {
		const pos = this.pos(loc, obj);
		const oldPos = (oldLoc ? this.pos(oldLoc, obj) : null);
		let transitionMap = { left: 'linear', top: 'linear', width: 'linear', height: 'linear', opacity: 'linear', };
		if (transition === 'ballistic') { transitionMap.top = (pos.top < oldPos!.top ? 'ballisticUp' : 'ballisticDown'); }
		if (transition === 'ballisticUnder') { transitionMap.top = (pos.top < oldPos!.top ? 'ballisticDown' : 'ballisticUp'); }
		if (transition === 'ballistic2') { transitionMap.top = (pos.top < oldPos!.top ? 'quadUp' : 'quadDown'); }
		if (transition === 'ballistic2Back') { transitionMap.top = (loc.z! > 0 ? 'quadUp' : 'quadDown'); } // This _should_ be the same as ballistic2. Unfortunately, oldLoc is the original loc, rather than the previous loc, so when you're "going back", loc === oldLoc, and the direction has to instead be inferred from the destination.
		if (transition === 'ballistic2Under') { transitionMap.top = (pos.top < oldPos!.top ? 'quadDown' : 'quadUp'); }
		if (transition === 'swing') {
			transitionMap.left = 'swing';
			transitionMap.top = 'swing';
			transitionMap.width = 'swing';
			transitionMap.height = 'swing';
		}
		if (transition === 'accel') {
			transitionMap.left = 'quadDown';
			transitionMap.top = 'quadDown';
			transitionMap.width = 'quadDown';
			transitionMap.height = 'quadDown';
		}
		if (transition === 'decel') {
			transitionMap.left = 'quadUp';
			transitionMap.top = 'quadUp';
			transitionMap.width = 'quadUp';
			transitionMap.height = 'quadUp';
		}
		return {
			left: [pos.left, transitionMap.left],
			top: [pos.top, transitionMap.top],
			width: [pos.width, transitionMap.width],
			height: [pos.height, transitionMap.height],
			opacity: [pos.opacity, transitionMap.opacity],
		};
	}
	waitFor(elem: JQuery) { this.activeAnimations = this.activeAnimations.add(elem); }
	startAnimations() {
		this.$fx.empty();
		this.activeAnimations = $();
		this.timeOffset = 0;
		this.minDelay = 0;
	}
	finishAnimations() {
		if (this.minDelay || this.timeOffset) {
			this.$delay.delay(Math.max(this.minDelay, this.timeOffset));
			this.activeAnimations = this.activeAnimations.add(this.$delay);
		}
		if (!this.activeAnimations.length) return undefined;
		return this.activeAnimations.promise();
	}
	preemptCatchup() { this.log.preemptCatchup(); }
	getMessagebar(message: string) {
		if (!/\bteam items:/i.test(message)) return this.$messagebar;
		const p2Name = this.battle.sides[1]?.name;
		const p1Name = this.battle.sides[0]?.name;
		const p1Matches = !!p1Name && (message.includes(p1Name) || message.includes(BattleLog.escapeHTML(p1Name)));
		const p2Matches = !!p2Name && (message.includes(p2Name) || message.includes(BattleLog.escapeHTML(p2Name)));
		if (p1Matches && p2Matches) {
			if (p1Name && p2Name && p1Name.length !== p2Name.length) {
				return p1Name.length > p2Name.length ? this.$messagebarP1 : this.$messagebarP2;
			}
			return this.teamItemsMessageIndex++ % 2 === 0 ? this.$messagebarP1 : this.$messagebarP2;
		}
		if (p1Matches) return this.$messagebarP1;
		if (p2Matches) return this.$messagebarP2;
		return this.$messagebar;
	}
	message(message: string) {
		const $messagebar = this.getMessagebar(message);
		if (!this.messagebarOpen) {
			this.log.addSpacer();
			if (this.animating) {
				this.$messagebars.empty().css({ display: 'none', opacity: 0, height: 0 });
				$messagebar.css({ display: 'block', opacity: 0, height: 'auto' });
				$messagebar.animate({ opacity: 1 }, this.battle.messageFadeTime / this.acceleration);
			}
		} else if (this.animating && $messagebar.css('display') === 'none') {
			$messagebar.css({ display: 'block', opacity: 0, height: 'auto' });
			$messagebar.animate({ opacity: 1 }, this.battle.messageFadeTime / this.acceleration);
		}
		if (this.battle.hardcoreMode && message.startsWith('<small>(')) { message = ''; }
		if (message && this.animating) {
			this.$hiddenMessage.append('<p></p>');
			let $message = this.$hiddenMessage.children().last();
			$message.html(message);
			$message.css({ display: 'block', opacity: 0 });
			$message.animate(
				{ height: 'hide' },
				1,
				() => {
					$message.appendTo($messagebar);
					$message.animate(
						{ height: 'show', 'padding-bottom': 4, opacity: 1 },
						this.battle.messageFadeTime / this.acceleration
					);
				}
			);
			this.waitFor($message);
		}
		this.messagebarOpen = true;
	}
	maybeCloseMessagebar(args: Args, kwArgs: KWArgs) {
		if (this.log.battleParser!.sectionBreak(args, kwArgs)) {
			if (!this.messagebarOpen) return false;
			this.closeMessagebar();
			return true;
		}
		return false;
	}
	closeMessagebar() {
		if (this.messagebarOpen) {
			this.messagebarOpen = false;
			if (this.animating) {
				this.$messagebars.delay(this.battle.messageShownTime / this.acceleration).animate(
					{ opacity: 0 },
					this.battle.messageFadeTime / this.acceleration
				);
				this.waitFor(this.$messagebars);
			}
			return true;
		}
		return false;
	}
	//region General updating
	runMoveAnim(moveid: ID, participants: Pokemon[]) {
		if (!this.animating) return;
		let animEntry = BattleMoveAnims[moveid];
		if (this.acceleration >= 3) {
			const targetsSelf = !participants[1] || participants[0] === participants[1];
			const isSpecial = !targetsSelf && this.battle.dex.moves.get(moveid).category === 'Special';
			animEntry = BattleOtherAnims[targetsSelf ? 'fastanimself' : isSpecial ? 'fastanimspecial' : 'fastanimattack'];
		} else if (!animEntry) { animEntry = BattleMoveAnims['tackle']; }
		animEntry.anim(this, participants.map(p => p.sprite));
	}
	runOtherAnim(moveid: ID, participants: Pokemon[]) {
		if (!this.animating) return;
		BattleOtherAnims[moveid].anim(this, participants.map(p => p.sprite));
	}
	runStatusAnim(moveid: ID, participants: Pokemon[]) {
		if (!this.animating) return;
		BattleStatusAnims[moveid].anim(this, participants.map(p => p.sprite));
	}
	runResidualAnim(moveid: ID, pokemon: Pokemon) {
		if (!this.animating) return;
		BattleMoveAnims[moveid].residualAnim!(this, [pokemon.sprite]);
	}
	runPrepareAnim(moveid: ID, attacker: Pokemon, defender: Pokemon) {
		if (!this.animating || this.acceleration >= 3) return;
		const moveAnim = BattleMoveAnims[moveid];
		if (!moveAnim || !moveAnim.prepareAnim) return;
		moveAnim.prepareAnim(this, [attacker.sprite, defender.sprite]);
	}
	updateGen() {
		let gen = this.battle.gen;
		if (Dex.prefs('nopastgens')) gen = 6;
		if (Dex.prefs('bwgfx') && gen > 5) gen = 5;
		this.gen = gen;
		this.activeCount = this.battle.nearSide?.active.length || 1;
		const rated = this.battle.rated;
		let bg: string;
		if (typeof rated === 'string' && rated.startsWith("Smogon Premier League")) {
			if (gen <= 1) bg = 'fx/bg-gen1-spl.png';
			else if (gen <= 2) bg = 'fx/bg-gen2-spl.png';
			else if (gen <= 3) bg = 'fx/bg-gen3-spl.png';
			else if (gen <= 4) bg = 'fx/bg-gen4-spl.png';
			else bg = 'fx/bg-spl.png';
			this.setBgm(-101);
		} else if (typeof rated === 'string' && rated.startsWith('National Pokemon Association')) {
			bg = 'fx/bg-npa.png';
			this.setBgm(-101);
		} else if (typeof rated === 'string' && rated.startsWith('Smogon Champions League')) {
			bg = 'fx/bg-scl.png';
			this.setBgm(-101);
		} else {
			if (gen <= 1) bg = 'fx/bg-gen1.png?';
			else if (gen <= 2) bg = 'fx/bg-gen2.png?';
			else if (gen <= 3) bg = `fx/${BattleBackdropsThree[this.numericId % BattleBackdropsThree.length]}?`;
			else if (gen <= 4) bg = `fx/${BattleBackdropsFour[this.numericId % BattleBackdropsFour.length]}`;
			else if (gen <= 5) bg = `fx/${BattleBackdropsFive[this.numericId % BattleBackdropsFive.length]}`;
			else bg = `sprites/gen6bgs/${BattleBackdrops[this.numericId % BattleBackdrops.length]}`;
		}
		this.backdropImage = bg;
		if (this.$bg) { this.$bg.css('background-image', `url(${Dex.resourcePrefix}${this.backdropImage})`); }
	}
	getDetailsText(pokemon: Pokemon) {
		let name = pokemon.side?.isFar && (this.battle.ignoreOpponent || this.battle.ignoreNicks) ? pokemon.speciesForme : pokemon.name;
		if (name !== pokemon.speciesForme) { name += ' (' + pokemon.speciesForme + ')'; }
		if (pokemon === pokemon.side.active[0]) { name += ' (active)'; } 
		else if (pokemon.fainted) { name += ' (fainted)'; } 
		else {
			let statustext = '';
			if (pokemon.hp !== pokemon.maxhp) { statustext += pokemon.getHPText(); }
			if (pokemon.status) {
				if (statustext) statustext += '|';
				statustext += pokemon.status;
			}
			if (statustext) { name += ' (' + statustext + ')'; }
		}
		return BattleLog.escapeHTML(name);
	}
	//region Battle Topbar
	private isISLFormat(): boolean {
		const tier = this.battle.tier?.toLowerCase() || '';
		return this.mod === 'gen9indigostarstorm' || tier.includes('indigostarstorm') || tier.includes('isl');
	}
	getTeamBarHTML(side: Side, isP1: boolean): string { //teambar is the canonical source of info revealed over a set. NOTHING is omniscient here
		let html = '';
		const s = side as any;
		const fullTeam: Pokemon[] = (s.fullTeam?.length ? s.fullTeam : null) ||
			(s.sidebarPokemon?.length ? s.sidebarPokemon : null) || side.pokemon || [];
		const revealedSlots = new Set<number>();
		for (let i = 0; i < side.pokemon.length; i++) { if (side.pokemon[i]?.searchid || side.pokemon[i]?.fainted) revealedSlots.add(i); }
		for (let i = 0; i < fullTeam.length; i++) {
			const pokemon = fullTeam[i];
			if (!pokemon) continue;
			const revealed = revealedSlots.has(i);
			const status = pokemon.fainted ? ' fainted' : (pokemon.status ? ' status' : '');
			const iconStyle = Dex.getPokemonIcon(pokemon);
			const opacityStyle = revealed ? '' : 'opacity:0.35;';
			const currentItem = side.pokemon[i]?.item;
			const heldItemKnown = !!currentItem && currentItem !== '(exists)';
			// A destroyed or consumed item still needs to count as revealed in tooltips even if they are only revealed during consumption
			const knownItem = heldItemKnown ? currentItem : side.pokemon[i]?.prevItem;
			let itemIconHTML = '';
			if (knownItem) {
				const itemFadeStyle = heldItemKnown ? '' : 'opacity:0.5;';
				itemIconHTML = `<span class="itemicon" data-teambar-item="${isP1 ? 'p1' : 'p2'}-${i}" style="${Dex.getItemIcon(knownItem, 24 / 96)}${itemFadeStyle}"></span>`;
			} else { itemIconHTML = `<span class="itemicon itemicon-unknown" data-teambar-item="${isP1 ? 'p1' : 'p2'}-${i}">?</span>`; }
			const knownTeraType = side.pokemon[i]?.teraType;
			let teraIconHTML = '';
			if (knownTeraType) {
				const isCurrentlyTera = !!side.pokemon[i]?.terastallized;
				const teraFile = encodeURIComponent(`Tera${knownTeraType}`);
				const teraOpacityStyle = isCurrentlyTera ? '' : 'opacity:0.5;';
				teraIconHTML = `<span class="itemicon teraicon" data-teambar-tera="${isP1 ? 'p1' : 'p2'}-${i}" style="background:transparent url(${Dex.resourcePrefix}sprites/types/${teraFile}.png) no-repeat center center;background-size:20px 20px;${teraOpacityStyle}"></span>`;
			}
			html += `<span class="picon has-tooltip battleteambar-sprite${status}" data-tooltip="teambar|${side.n}|${i}" style="${iconStyle};${opacityStyle}">${itemIconHTML}${teraIconHTML}</span>`;		}
		return html;
	}
	getTeamBarPoolHTML(side: Side, isP1: boolean): string {
		const pooled = (side as any).teamsheetItems as (string | null)[] | undefined;
		const key = isP1 ? 'p1' : 'p2';
		const itemSize = 20;
		const hGap = 14; //gap between items in the row
		const rowSizes = [2, 3];
		const rowOverlap = 6;
		const rowOffset = (itemSize / 2) - 8;
		let html = `<div class="battleteambar-pool battleteambar-pool-${key}" style="display:flex;flex-direction:column;">`;
		if (pooled?.length) {
			const order = this.getStablePoolOrder(key, pooled);
			const icons = order.map(j => (pooled[j] ? { j, item: pooled[j] as string } : null)).filter(x => x !== null) as { j: number, item: string }[];
			let i = 0, rowIndex = 0;
			while (i < icons.length) {
				const rowSize = rowSizes[rowIndex % rowSizes.length];
				const row = icons.slice(i, i + rowSize);
				const offset = rowIndex % 2 === 1 ? rowOffset : 0;
				html += `<div class="battleteambar-poolrow" style="display:flex;gap:${hGap}px;margin-left:${offset}px;${rowIndex > 0 ? `margin-top:-${rowOverlap}px;` : ''}">`;
				for (const { j, item } of row) { html += `<span class="itemicon battleteambar-poolicon has-tooltip" data-tooltip="itemcard|${item}" data-teambar-pool="${key}-${j}" style="${Dex.getItemIcon(item, itemSize / 96)};width:${itemSize}px;height:${itemSize}px;"></span>`; }
				html += '</div>';
				i += rowSize;
				rowIndex++;
			}
		}
		html += '</div>';
		return html;
	}
	updateTeamBar() {
		const isISLFormat = this.isISLFormat();
		const hideSidebars = !this.battle.tier || isISLFormat;
		this.$battle.toggleClass('isl-layout', isISLFormat);
		this.$battleteambar.toggleClass('isl-layout', isISLFormat);
		this.$leftbar.toggleClass('isl-layout', isISLFormat);
		this.$rightbar.toggleClass('isl-layout', isISLFormat);
		this.$leftbar.css('display', hideSidebars ? 'none' : '');
		this.$rightbar.css('display', hideSidebars ? 'none' : '');
		const p1Side = this.battle.nearSide;
		const p2Side = this.battle.farSide;
		const sidesWithKeys: [Side, string][] = [[p1Side, 'p1'], [p2Side, 'p2']];
		const newlyAttributedKeys: string[] = [];
		const flyItems = new Map<string, string>();
		for (const [side, key] of sidesWithKeys) {
			const pooled = (side as any).teamsheetItems as (string | null)[] | undefined;
			if (!pooled?.length) continue;
			for (let i = 0; i < side.pokemon.length; i++) {
				const revealed = side.pokemon[i]?.searchid || side.pokemon[i]?.fainted;
				// A single-use item consumed the moment it's revealed (Booster Energy's own onUpdate
				// calls useItem() straight away) never actually sends a separate -item reveal message -
				// only -enditem, which clears .item but sets .prevItem instead. Without also checking
				// prevItem here, this attribution (and the fly-in animation it drives below) would
				// never fire for it at all, leaving it stuck showing in the pool forever alongside the
				// Pokemon's own icon (which does fall back to prevItem) - a permanent duplicate.
				const currentlyKnown = side.pokemon[i]?.item || side.pokemon[i]?.prevItem;
				if (currentlyKnown && pooled[i]) {
					pooled[i] = null;
					if (revealed) {
						newlyAttributedKeys.push(`${key}-${i}`);
						if (side.pokemon[i]?.flyItem) { flyItems.set(`${key}-${i}`, side.pokemon[i].flyItem); side.pokemon[i].flyItem = ''; }
					}
				}
			}
		}
		const preRects = new Map<string, DOMRect>();
		for (const slotKey of newlyAttributedKeys) {
			const el = this.$battleteambar.find(`[data-teambar-pool="${slotKey}"]`)[0];
			if (el) preRects.set(slotKey, el.getBoundingClientRect());
		}
		const p1HTML = this.getTeamBarHTML(p1Side, true);
		const p2HTML = this.getTeamBarHTML(p2Side, false);
		const p1PoolHTML = this.getTeamBarPoolHTML(p1Side, true);
		const p2PoolHTML = this.getTeamBarPoolHTML(p2Side, false);
		if (isISLFormat) {
			const p1Name = BattleLog.escapeHTML(p1Side.name || '');
			const p2Name = BattleLog.escapeHTML(p2Side.name || '');
			const p1Rating = p1Side.rating ? ` title="Rating: ${BattleLog.escapeHTML(p1Side.rating)}"` : '';
			const p2Rating = p2Side.rating ? ` title="Rating: ${BattleLog.escapeHTML(p2Side.rating)}"` : '';
			const p1Trainer = [
				`<div class="battleteambar-trainer battleteambar-trainer-p1"${p1Rating}`,
				`style="background-image:url(${Dex.resolveAvatar(p1Side.avatar)})" aria-hidden="true"></div>`,
			].join(' ');
			const p2Trainer = [
				`<div class="battleteambar-trainer battleteambar-trainer-p2"${p2Rating}`,
				`style="background-image:url(${Dex.resolveAvatar(p2Side.avatar)})" aria-hidden="true"></div>`,
			].join(' ');
			const teamBarHTML = [
				`<div class="battleteambar-side battleteambar-side-p1">`,
				p1Trainer,
				`<div class="battleteambar-player">`,
				`<div class="battleteambar-p1">${p1HTML}</div>`,
				`<div class="battleteambar-playername" title="${p1Name}">${p1Name}</div>`,
				`</div>`,
				p1PoolHTML,
				`</div>`,
				`<div class="battleteambar-center">${this.getGameCenterHTML(false)}`,
				`</div>`,
				`<div class="battleteambar-side battleteambar-side-p2">`,
				p2PoolHTML,
				`<div class="battleteambar-player">`,
				`<div class="battleteambar-p2">${p2HTML}</div>`,
				`<div class="battleteambar-playername" title="${p2Name}">${p2Name}</div>`,
				`</div>`,
				p2Trainer,
				`</div>`,
			].join('');
			this.$battleteambar.html(teamBarHTML);
		} else {
			this.$battleteambar.html(
				`<div class="battleteambar-p1">${p1HTML}</div>` +
				`<div class="battleteambar-pools" style="display: flex;flex-direction: row;gap: 70px;">${p1PoolHTML}${p2PoolHTML}</div>` +
				`<div class="battleteambar-p2">${p2HTML}</div>` +
				this.getGameCenterHTML()
			);
		}
		preRects.forEach((fromRect, slotKey) => {
			const $target = this.$battleteambar.find(`[data-teambar-item="${slotKey}"]`);
			if (!$target.length) return;
			const toRect = ($target[0] as HTMLElement).getBoundingClientRect();
			const $clone = $target.clone().css({
				position: 'fixed', margin: 0, zIndex: 999, pointerEvents: 'none', transition: 'none',
				left: fromRect.left, top: fromRect.top, width: fromRect.width, height: fromRect.height, backgroundSize: '100% 100%',
			}).appendTo('body');
			const flyItem = flyItems.get(slotKey);
			if (flyItem) $clone.css('background-image', `url(${Dex.resourcePrefix}sprites/itemicons/${encodeURIComponent(Dex.items.get(flyItem).name)}.png)`);
			requestAnimationFrame(() => { $clone.css({ transition: 'left 0.4s ease, top 0.4s ease, width 0.4s ease, height 0.4s ease', left: toRect.left, top: toRect.top, width: toRect.width, height: toRect.height, }); });
			setTimeout(() => $clone.remove(), 450);
		});
	}
	getStablePoolOrder(key: 'p1' | 'p2', pooled: (string | null)[]): number[] {
		const liveIndices = new Set(pooled.map((v, j) => (v ? j : -1)).filter(j => j >= 0));
		let order = this.teamBarPoolOrder[key];
		if (!order) {
			order = Array.from(liveIndices);
			for (let k = order.length - 1; k > 0; k--) {
				const swapIdx = Math.floor(Math.random() * (k + 1));
				[order[k], order[swapIdx]] = [order[swapIdx], order[k]];
			}
		} 
		else { order = order.filter(j => liveIndices.has(j)); }
		this.teamBarPoolOrder[key] = order;
		return order;
	}
	//region Battle Sidebar
	getSidebarHTML(side: Side, posStr: string): string {
		let noShow = this.battle.hardcoreMode && this.battle.gen < 7;
		const isISLFormat = this.isISLFormat();
		if (isISLFormat) {
			const sidebarCount = 6;
			const sidebarIcons: (Pokemon | null)[] = [];
			let pokemonToShow: Pokemon[] = [];
			if (this.battle.started) {
				if (!side.isFar) { pokemonToShow = side.sidebarPokemon || []; } // Your side: omniscient
				else { pokemonToShow = (side.pokemon || []).filter(p => !!p?.searchid); } // Opponent side: only revealed info
			}
			for (let i = 0; i < sidebarCount; i++) { sidebarIcons.push(pokemonToShow[i] || null); }
			let pokemonhtml = '<div class="teamicons">';
			for (let i = 0; i < sidebarIcons.length; i++) {
				const poke = sidebarIcons[i];
				if (!poke) { pokemonhtml += `<span class="picon" style="${Dex.getPokemonIcon('pokeball')}" title="Not revealed" aria-label="Not revealed"></span>`; } 
				else {
					const fainted = poke.fainted ? ' fainted' : '';
					const status = !poke.fainted && poke.status ? ' status' : '';
					const details = this.getDetailsText(poke);
					pokemonhtml += `<span class="picon has-tooltip${fainted}${status}" data-tooltip="pokemon|${side.n}|${i}" style="${Dex.getPokemonIcon(poke, !side.isFar)}" aria-label="${details}"></span>`;
				}
				if (i % 3 === 2 && i !== sidebarIcons.length - 1) { pokemonhtml += `</div><div class="teamicons">`; }
			}
			pokemonhtml += `</div>`;
			const ratinghtml = side.rating ? ` title="Rating: ${BattleLog.escapeHTML(side.rating)}"` : ``;
			const faded = side.name ? `` : ` style="opacity: 0.4"`;
			let badgehtml = '';
			if (side.badges.length) {
				badgehtml = '<span class="badges">';
				for (const badgeData of side.badges.slice(0, 3)) {
					const [type, format, details] = badgeData.split('|');
					const [threshold] = details.split('-');
					const hover = `User is Top ${threshold} on the ${format} Ladder`;
					let formatType = format.split(/gen\d+/)[1] || 'none';
					if (!['ou', 'randombattle'].includes(formatType)) formatType = 'rotating';
					badgehtml += `<img src="${Dex.resourcePrefix}/sprites/misc/${formatType}_${type}.png" style="padding: 0px 1px 0px 1px" width="16px" height="16px" title="${hover}" />`;
				}
				badgehtml += '</span>';
			}
			return (`<div class="trainer trainer-${posStr}"${faded}>` + `<div class="trainersprite"${ratinghtml} style="background-image:url(${Dex.resolveAvatar(side.avatar)})">` + `</div>${badgehtml}${pokemonhtml}</div>`);
		}
		const sidebarCount = side.totalPokemon;
		const pokemonToShow = side.pokemon;
		let speciesOverage = this.battle.speciesClause? Infinity: Math.max(pokemonToShow.length - sidebarCount, 0);
		const sidebarIcons: (['pokemon' | 'pokemon-illusion', number] | ['unrevealed' | 'empty' | 'pseudo-zoroark', null])[] = [];
		const speciesTable: string[] = [];
		let zoroarkRevealed = false;
		let hasIllusion = false;
		if (speciesOverage) {
			for (let i = 0; i < pokemonToShow.length; i++) {
				const species = pokemonToShow[i].getBaseSpecies().baseSpecies;
				if (speciesOverage && speciesTable.includes(species)) {
					for (const sidebarIcon of sidebarIcons) { if (sidebarIcon[1] !== null && side.pokemon[sidebarIcon[1]]?.getBaseSpecies().baseSpecies === species) { sidebarIcon[0] = 'pokemon-illusion'; } }
					hasIllusion = true;
					speciesOverage--;
				} else {
					const actualIndex = side.pokemon.indexOf(pokemonToShow[i]);
					sidebarIcons.push(['pokemon', actualIndex]);
					speciesTable.push(species);
					if (['Zoroark', 'Zorua'].includes(species)) zoroarkRevealed = true;
				}
			}
		} else {
			for (let i = 0; i < pokemonToShow.length; i++) {
				const actualIndex = side.pokemon.indexOf(pokemonToShow[i]);
				sidebarIcons.push(['pokemon', actualIndex]);
			}
		}
		if (!zoroarkRevealed && hasIllusion && sidebarIcons.length < sidebarCount) { sidebarIcons.push(['pseudo-zoroark', null]); }
		while (sidebarIcons.length < sidebarCount) { sidebarIcons.push(['unrevealed', null]); }
		while (sidebarIcons.length < 6) { sidebarIcons.push(['empty', null]); }
		let pokemonhtml = '';
		for (let i = 0; i < sidebarIcons.length; i++) {
			const [iconType, pokeIndex] = sidebarIcons[i];
			const poke = pokeIndex !== null ? side.pokemon[pokeIndex] : null;
			const tooltipCode = ` class="picon has-tooltip" data-tooltip="pokemon|${side.n}|${pokeIndex!}${iconType === 'pokemon-illusion' ? '|illusion' : ''}"`;
			if (iconType === 'empty') { pokemonhtml += `<span class="picon" style="${Dex.getPokemonIcon('pokeball-none')}"></span>`; } 
			else if (iconType === 'unrevealed') { pokemonhtml += `<span class="picon" style="${Dex.getPokemonIcon('pokeball')}" title="Not revealed" aria-label="Not revealed"></span>`; } 
			else if (noShow) {
				if (poke?.fainted) { pokemonhtml += `<span${tooltipCode} style="${Dex.getPokemonIcon('pokeball-fainted')}" aria-label="Fainted"></span>`; } 
				else if (poke?.status) { pokemonhtml += `<span${tooltipCode} style="${Dex.getPokemonIcon('pokeball-statused')}" aria-label="Statused"></span>`; } 
				else { pokemonhtml += `<span${tooltipCode} style="${Dex.getPokemonIcon('pokeball')}" aria-label="Non-statused"></span>`; }
			} 
			else if (iconType === 'pseudo-zoroark') { pokemonhtml += `<span class="picon" style="${Dex.getPokemonIcon('zoroark')}" title="Unrevealed Illusion user" aria-label="Unrevealed Illusion user"></span>`; } 
			else if (!poke) { pokemonhtml += `<span class="picon" style="${Dex.getPokemonIcon('pokeball')}" title="Not revealed" aria-label="Not revealed"></span>`; } 
			else {
				const details = this.getDetailsText(poke);
				pokemonhtml += `<span${tooltipCode} style="${Dex.getPokemonIcon(poke, !side.isFar)}" aria-label="${details}"></span>`;
			}
			if (i % 3 === 2 && i !== sidebarIcons.length - 1) { pokemonhtml += `</div><div class="teamicons">`; }
		}
		pokemonhtml = '<div class="teamicons">' + pokemonhtml + '</div>';
		const ratinghtml = side.rating ? ` title="Rating: ${BattleLog.escapeHTML(side.rating)}"` : ``;
		const faded = side.name ? `` : ` style="opacity: 0.4"`;
		let badgehtml = '';
		if (side.badges.length) {
			badgehtml = '<span class="badges">';
			for (const badgeData of side.badges.slice(0, 3)) {
				const [type, format, details] = badgeData.split('|');
				const [threshold] = details.split('-');
				const hover = `User is Top ${threshold} on the ${format} Ladder`;
				let formatType = format.split(/gen\d+/)[1] || 'none';
				if (!['ou', 'randombattle'].includes(formatType)) formatType = 'rotating';
				badgehtml += `<img src="${Dex.resourcePrefix}/sprites/misc/${formatType}_${type}.png" style="padding: 0px 1px 0px 1px" width="16px" height="16px" title="${hover}" />`;
			}
			badgehtml += '</span>';
		}
		return (`<div class="trainer trainer-${posStr}"${faded}><strong>${BattleLog.escapeHTML(side.name)}</strong>` + `<div class="trainersprite"${ratinghtml} style="background-image:url(${Dex.resolveAvatar(side.avatar)})">` + `</div>${badgehtml}${pokemonhtml}</div>`);
	}
	updateLeftSidebar() {
		const side = this.battle.nearSide;
		if (side.ally) {
			const side2 = side.ally;
			this.$leftbar.html(this.getSidebarHTML(side, 'near2') + this.getSidebarHTML(side2, 'near'));
		} else if (this.battle.sides.length > 2) { // FFA
			const side2 = this.battle.sides[side.n === 0 ? 3 : 2];
			this.$leftbar.html(this.getSidebarHTML(side2, 'near2') + this.getSidebarHTML(side, 'near'));
		} else { this.$leftbar.html(this.getSidebarHTML(side, 'near')); }
	}
	updateRightSidebar() {
		const side = this.battle.farSide;
		if (side.ally) {
			const side2 = side.ally;
			this.$rightbar.html(this.getSidebarHTML(side, 'far2') + this.getSidebarHTML(side2, 'far'));
		} else if (this.battle.sides.length > 2) { // FFA
			const side2 = this.battle.sides[side.n === 0 ? 3 : 2];
			this.$rightbar.html(this.getSidebarHTML(side2, 'far2') + this.getSidebarHTML(side, 'far'));
		} else { this.$rightbar.html(this.getSidebarHTML(side, 'far')); }
	}
	updateSidebars() {
		this.updateLeftSidebar();
		this.updateRightSidebar();
		this.updateTeamBar();
	}
	scheduleTeamBarRefresh() {
		if (this.teamBarRefreshScheduled) return;
		this.teamBarRefreshScheduled = true;
		Promise.resolve().then(() => {
			this.teamBarRefreshScheduled = false;
			this.updateTeamBar();
		});
	}
	getGameCenterHTML(includePlayerNames = true): string {
		const gameNumber = this.battle.gameNumber || 1;
		const bestOf = this.battle.bestOf || 1;
		let html = `<div class="battleteambar-gamecenter">`;
		html += `<div class="battleteambar-gamecenter-game">Game ${gameNumber}</div>`;
		html += `<div class="battleteambar-gamecenter-bestof">Best of ${bestOf}</div>`;
		const p1Name = BattleLog.escapeHTML(this.battle.p1.name || '');
		const p2Name = BattleLog.escapeHTML(this.battle.p2.name || '');
		if (includePlayerNames && (p1Name || p2Name)) html += `<div class="battleteambar-playernames">${p1Name}${p1Name && p2Name ? ' / ' : ''}${p2Name}</div>`;
		if (!this.battle.inTeamPreview) {
			const formatWins = (n: number) => n === 0 ? '—' : `${n}`;
			const nearIsP1 = this.battle.nearSide.sideid === 'p1';
			const nearWins = nearIsP1 ? this.battle.p1wins : this.battle.p2wins;
			const farWins = nearIsP1 ? this.battle.p2wins : this.battle.p1wins;
			html += `<div class="battleteambar-gamecenter-alive">${formatWins(nearWins)} | ${formatWins(farWins)}</div>`;
		}
		html += `</div>`;
		return html;
	}
	updateStatbars() {
		for (const side of this.battle.sides) { for (const active of side.active) { if (active) active.sprite.updateStatbar(active); } }
		this.updateTeamBar();
	}
	resetSides(skipEmpty?: boolean) {
		this.teamBarPoolOrder = { p1: null, p2: null };
		if (!skipEmpty) { for (const $spritesContainer of this.$sprites) { $spritesContainer.empty(); }}
		for (const side of this.battle.sides) {
			side.z = (side.isFar ? 200 : 0);
			side.missedPokemon?.sprite?.destroy();
			side.missedPokemon = { sprite: new PokemonSprite(null, { x: side.leftof(this.battle.gameType === 'freeforall' ? -50 : -100), y: side.y, z: side.z, opacity: 0, }, this, side.isFar), } as any;
			side.missedPokemon.sprite.isMissedPokemon = true;
		}
		if (this.battle.sides.length > 2 && this.sideConditions.length === 2) { this.sideConditions.push({}, {}); }
		this.rebuildTooltips();
	}
	rebuildTooltips() {
		let tooltipBuf = '';
		const tooltips = this.battle.gameType === 'freeforall' ? { // FFA battles are visually rendered as triple battle with the center slots empty so we swap the 2nd and 3rd tooltips on each side
			p2b: { top: 70, left: 250, width: 80, height: 100, tooltip: 'activepokemon|1|1' },
			p2a: { top: 90, left: 390, width: 100, height: 100, tooltip: 'activepokemon|1|0' },
			p1a: { top: 200, left: 130, width: 120, height: 160, tooltip: 'activepokemon|0|0' },
			p1b: { top: 200, left: 350, width: 150, height: 160, tooltip: 'activepokemon|0|1' },
		} : {
			p2c: { top: 70, left: 250, width: 80, height: 100, tooltip: 'activepokemon|1|2' },
			p2b: { top: 85, left: 320, width: 90, height: 100, tooltip: 'activepokemon|1|1' },
			p2a: { top: 90, left: 390, width: 100, height: 100, tooltip: 'activepokemon|1|0' },
			p1a: { top: 200, left: 130, width: 120, height: 160, tooltip: 'activepokemon|0|0' },
			p1b: { top: 200, left: 250, width: 150, height: 160, tooltip: 'activepokemon|0|1' },
			p1c: { top: 200, left: 350, width: 150, height: 160, tooltip: 'activepokemon|0|2' },
		};
		for (const id in tooltips) {
			let layout = tooltips[id as 'p1a'];
			tooltipBuf += `<div class="has-tooltip" style="position:absolute;`;
			tooltipBuf += `top:${layout.top}px;left:${layout.left}px;width:${layout.width}px;height:${layout.height}px;`;
			tooltipBuf += `" data-id="${id}" data-tooltip="${layout.tooltip}" data-ownheight="1"></div>`;
		}
		this.$tooltips.html(tooltipBuf);
	}
	teamPreview() {
		this.teamItemsMessageIndex = 0;
		let newBGNum = 0;
		const fieldHeight = this.$battle.height() || 540;
		const teamCenterY = fieldHeight / 2;
		const teamHalfGapY = fieldHeight / 6;
		const teamPreviewSpacing = 63;
		const teamPreviewLeftShift = 40;
		const teamPreviewOpponentRightShift = this.mod === 'gen9indigostarstorm' ? 60 : 0;
		for (let siden = 0; siden < 2 || (this.battle.gameType === 'multi' && siden < 4); siden++) {
			let side = this.battle.sides[siden];
			side.fullTeam = side.pokemon.slice();
			const spriteIndex = +this.battle.viewpointSwitched ^ (siden % 2);
			const p1TeamShift = siden === 0 ? (this.battle.viewpointSwitched ? 60 : -60) : 0;
			let textBuf = '';
			let buf = '';
			let buf2 = '';
			this.$sprites[spriteIndex].empty();
			let ludicoloCount = 0;
			let lombreCount = 0;
			for (let i = 0; i < side.pokemon.length; i++) {
				let pokemon = side.pokemon[i];
				if (pokemon.speciesForme === 'Xerneas-*') { pokemon.speciesForme = 'Xerneas-Neutral'; }
				if (pokemon.speciesForme === 'Ludicolo') ludicoloCount++;
				if (pokemon.speciesForme === 'Lombre') lombreCount++;
				let spriteData = Dex.getSpriteData(pokemon, !!spriteIndex, { gen: this.gen, mod: this.mod, });
				let y = 0;
				let x = 0;
				if (spriteIndex) {
					y = teamCenterY - teamHalfGapY + 3 * (i + 6 - side.pokemon.length);
					x = 48 + 180 - teamPreviewLeftShift + teamPreviewSpacing * (i + 6 - side.pokemon.length) + p1TeamShift + teamPreviewOpponentRightShift;
				} else {
					y = teamCenterY + teamHalfGapY + 3 * i;
					x = 48 + 100 - teamPreviewLeftShift + teamPreviewSpacing * i + p1TeamShift;
				}
				if (textBuf) textBuf += ' / ';
				textBuf += pokemon.speciesForme;
				let url = spriteData.url;
				const farSideScale = this.mod === 'gen9indigostarstorm' && spriteIndex ? FAR_SIDE_POKEMON_SCALE : 1;
				let previewWidth = Math.round(spriteData.w * farSideScale);
				let previewHeight = Math.round(spriteData.h * farSideScale);
				if (this.mod === 'gen9indigostarstorm') {
					const baseHeightm = pokemon.getSpecies().heightm || 0;
					const sizeInfo = (window as any).BattleIndigoSizePlan?.[String(pokemon.getSpecies().num)];
					const planScale = sizeInfo?.scale;
					const tiny = baseHeightm > 0 && baseHeightm < 0.5;
					const modifier = tiny && typeof planScale === 'number'
						? 1 / Math.max(0.75, Math.min(1.25, planScale))
						: 1;
					previewWidth = Math.round(96 * baseHeightm / 1.6674 * modifier * farSideScale);
					previewHeight = Math.round(96 * baseHeightm / 1.6674 * modifier * farSideScale);
				}
				// if (this.paused) url.replace('/xyani', '/xy').replace('.gif', '.png');
				const indigoUrlAttr = this.mod === 'gen9indigostarstorm' && url?.includes('/indigostarstorm-anim/') ? ` data-indigowidth="${previewWidth}" data-indigoheight="${previewHeight}" data-previewy="${y}" data-previewx="${x}"` : '';
				buf += `<img src="${url}" width="${previewWidth}" height="${previewHeight}"${indigoUrlAttr} style="position:absolute;top:${Math.floor(y - previewHeight / 2)}px;left:${Math.floor(x - previewWidth / 2)}px" />`;
				buf2 += `<div style="position:absolute;top:${y + 45}px;left:${x - 40}px;width:80px;font-size:10px;text-align:center;color:#FFF;">`;
				const gender = pokemon.gender;
				if (gender === 'M' || gender === 'F') { buf2 += `<img src="${Dex.fxPrefix}gender-${gender.toLowerCase()}.png" alt="${gender}" width="7" height="10" class="pixelated" style="margin-bottom:-1px" /> `; }
				if (pokemon.level !== 100) { buf2 += `<span style="text-shadow:#000 1px 1px 0,#000 1px -1px 0,#000 -1px 1px 0,#000 -1px -1px 0"><small>L</small>${pokemon.level}</span>`; }
				if (pokemon.item === '(mail)') {  buf2 += ` <img src="${Dex.resourcePrefix}fx/mail.png" width="8" height="10" alt="F" style="margin-bottom:-1px" />`; } 
				else if (pokemon.item) { buf2 += ` <img src="${Dex.resourcePrefix}fx/item.png" width="8" height="10" alt="F" style="margin-bottom:-1px" />`; }
				buf2 += '</div>';
			}
			side.totalPokemon = side.pokemon.length;
			if (textBuf) { this.log.addDiv('chat battle-history', `<strong>${BattleLog.escapeHTML(side.name)}'s team:</strong> <em style="color:#445566;display:block;">${BattleLog.escapeHTML(textBuf)}</em>`); }
			this.$sprites[spriteIndex].html(buf + buf2);
			if (this.mod === 'gen9indigostarstorm') {
				this.$sprites[spriteIndex].find('img[data-indigowidth]').each((_i, el) => {
					const $img = $(el);
					const applyNaturalSize = () => {
						const img = el as HTMLImageElement;
						if (!img.naturalWidth || !img.naturalHeight) return;
						const targetHeight = Number($img.attr('data-indigoheight')) || img.naturalHeight;
						const targetWidth = Math.max(1, Math.round(targetHeight * img.naturalWidth / img.naturalHeight));
						const y = Number($img.attr('data-previewy')) || 0;
						const x = Number($img.attr('data-previewx')) || 0;
						$img.attr({ width: targetWidth, height: targetHeight });
						$img.css({ top: `${Math.floor(y - targetHeight / 2)}px`, left: `${Math.floor(x - targetWidth / 2)}px` });
					};
					$img.on('load', applyNaturalSize);
					if ((el as HTMLImageElement).complete) applyNaturalSize();
				});
			}
			if (!newBGNum) {
				if (ludicoloCount >= 2) { newBGNum = -3; } 
				else if (ludicoloCount + lombreCount >= 2) { newBGNum = -2; }
			}
		}
		if (newBGNum !== 0) { this.setBgm(newBGNum); }
		this.wait(1000);
		this.updateSidebars();
	}
	showJoinButtons() {
		if (!this.battle.joinButtons) return;
		if (this.battle.ended || this.battle.rated) return;
		if (!this.battle.p1.name) { this.$battle.append('<div class="playbutton1"><button name="joinBattle">Join Battle</button></div>'); }
		if (!this.battle.p2.name) { this.$battle.append('<div class="playbutton2"><button name="joinBattle">Join Battle</button></div>'); }
	}
	hideJoinButtons() {
		if (!this.battle.joinButtons) return;
		this.$battle.find('.playbutton1, .playbutton2').remove();
	}
	//region Field Effects
	pseudoWeatherLeft(pWeather: WeatherState) {
		let buf = `<br />${Dex.moves.get(pWeather[0]).name}`;
		if (!pWeather[1] && pWeather[2]) {
			pWeather[1] = pWeather[2];
			pWeather[2] = 0;
		}
		if (this.battle.gen < 7 && this.battle.hardcoreMode) return buf;
		if (pWeather[2]) { return `${buf} <small>(${pWeather[1]} or ${pWeather[2]} turns)</small>`; }
		if (pWeather[1]) { return `${buf} <small>(${pWeather[1]} turn${pWeather[1] === 1 ? '' : 's'})</small>`; }
		return buf; // weather not found
	}
	sideConditionLeft(cond: Side['sideConditions'][string], isFoe: boolean, all?: boolean) {
		if (!cond[2] && !cond[3] && !all) return '';
		let buf = `<br />${isFoe && !all ? "Foe's " : ""}${Dex.moves.get(cond[0]).name}`;
		if (this.battle.gen < 7 && this.battle.hardcoreMode) return buf;
		if (!cond[2] && !cond[3]) return buf;
		if (!cond[2] && cond[3]) {
			cond[2] = cond[3];
			cond[3] = 0;
		}
		if (!cond[3]) { return `${buf} <small>(${cond[2]} turn${cond[2] === 1 ? '' : 's'})</small>`; }
		return `${buf} <small>(${cond[2]} or ${cond[3]} turns)</small>`;
	}
	weatherLeft() {
		let weatherhtml = ``;
		if (this.battle.weather) {
			const weatherNameTable: { [id: string]: string } = {
				   sunnyday: 'Sun', desolateland: 'Intense Sun',
				   raindance: 'Rain', primordialsea: 'Heavy Rain',
				   sandstorm: 'Sandstorm',
				   hail: 'Hail', snowscape: 'Snow',
				   turbulentwinds: 'Turbulent Winds', deltastream: 'Intense Winds',
				   eclipse: 'Eclipse',
			};
			weatherhtml = `${weatherNameTable[this.battle.weather] || this.battle.weather}`;
			if (this.battle.weatherTimeLeft !== 0) { weatherhtml += ` <small>(${this.battle.weatherTimeLeft} turn${this.battle.weatherTimeLeft === 1 ? '' : 's'})</small>`; }
			const nullifyWeather = this.battle.abilityActive(['Air Lock', 'Cloud Nine']);
			weatherhtml = `${nullifyWeather ? '<s>' : ''}${weatherhtml}${nullifyWeather ? '</s>' : ''}`;
		}
		return weatherhtml;
	}
	sideConditionsLeft(side: Side, all?: boolean) {
		let buf = ``;
		for (const id in side.sideConditions) { buf += this.sideConditionLeft(side.sideConditions[id], side.isFar, all); }
		return buf;
	}
	upkeepWeather() {
		const isIntense = ['desolateland', 'primordialsea', 'deltastream', 'eclipse'].includes(this.curWeather);
		this.$weather.animate({ opacity: 1.0, }, 300)
		.animate({ opacity: isIntense ? 0.9 : 0.5, }, 300);
		this.updateWeather();
	}
	terrainLeft() {
		if (!this.battle.terrain) return ``;
		const terrainNameTable: { [id: string]: string } = { electricterrain: 'Electric Terrain', grassyterrain: 'Grassy Terrain', mistyterrain: 'Misty Terrain', psychicterrain: 'Psychic Terrain', toxicterrain: 'Toxic Terrain', };
		let terrainName = terrainNameTable[this.battle.terrain] || this.battle.terrain;
		if (this.battle.terrainBoosted && this.battle.terrain === 'psychicterrain') { terrainName = 'Boosted ' + terrainName; }
		let buf = `<br />${terrainName}`;
		if (this.battle.terrainTimeLeft) { buf += ` <small>(${this.battle.terrainTimeLeft} turn${this.battle.terrainTimeLeft === 1 ? '' : 's'})</small>`; }
		return buf;
	}
	randomizePsychicWisps() {
		const $wisps = this.$psychicWisps.children('.wisp');
		const count = $wisps.length;
		$wisps.each((i, el) => {
			const size = 14 + Math.random() * 14; // 14-28px
			const bandWidth = 96 / count;
			const left = i * bandWidth + Math.random() * bandWidth;
			const bottom = -20 + Math.random() * 120;
			const duration = 5 + Math.random() * 2.5;
			const delay = Math.random() * 4;
			$(el).css({ width: size, height: size, left: left + '%', bottom, 'animation-duration': duration + 's', 'animation-delay': delay + 's', });
		});
	}
	randomizeMistyWisps($targets?: JQuery) {
		const $clouds = this.$mistyWisps.children('.cloud');
		const count = $clouds.length;
		($targets || $clouds).each((_j, el) => {
			const i = $clouds.index(el);
			const size = 80 + Math.random() * 80; // 80-160px
			const bandWidth = 96 / count;
			const left = i * bandWidth + Math.random() * bandWidth;
			// Unlike the psychic wisps (which travel the whole field height via their rise animation), these clouds only drift a short distance - 
			// so they read as gas filling the air rather than spawning from the ground
			const bottom = Math.random() * 280;
			const duration = 7 + Math.random() * 4;
			const delay = Math.random() * 5;
			const dx = -40 + Math.random() * 80;
			$(el).css({ width: size, height: size, left: left + '%', bottom, 'animation-duration': duration + 's', 'animation-delay': delay + 's', '--dx': dx + 'px', });
		});
	}
	// Adjusts Misty terrain clouds by amount of turns left
	updateMistyParticleCount() {
		const timeLeft = this.battle.terrain === 'mistyterrain' ? this.battle.terrainTimeLeft : 0;
		const desired = timeLeft > 0 ? Math.max(1, Math.round(timeLeft * 12 / 3)) : 0;
		let $clouds = this.$mistyWisps.children('.cloud');
		if (desired > $clouds.length) {
			const $newClouds = $('<i class="cloud"></i>'.repeat(desired - $clouds.length));
			this.$mistyWisps.append($newClouds);
			this.randomizeMistyWisps($newClouds);
			$clouds = this.$mistyWisps.children('.cloud');
		}
		const poolSize = $clouds.length;
		const shown = new Set<number>();
		for (let k = 0; k < desired; k++) shown.add(Math.floor(k * poolSize / desired));
		$clouds.each((i, el) => { $(el).toggleClass('shown', shown.has(i)); });
	}
	/** Body center and heat-ring origin (px within the 640x360 field) of the active Pokemon with this ability, if one is known. */
	abilityHolderCenter(abilityId: ID): { x: number, y: number, ringX: number, ringY: number } | null {
		for (const side of this.battle.sides) {
			for (const pokemon of side.active) {
				if (!pokemon || pokemon.fainted) continue;
				if (toID(pokemon.ability) !== abilityId && toID(pokemon.ability2) !== abilityId) continue;
				const sprite = pokemon.sprite;
				const pos = this.pos({ x: sprite.x, y: sprite.y, z: sprite.z }, sprite.sp);
				// The tail turbine when the species has one mapped, otherwise the feet.
				const tail = overdriveTailPos(sprite.sp?.url || '', sprite.isFrontSprite);
				const [fx, fy] = tail ? [tail.x, tail.y] : [0.5, 0.9];
				return {
					x: pos.left + pos.width / 2, y: pos.top + pos.height / 2,
					ringX: pos.left + pos.width * fx, ringY: pos.top + pos.height * fy,
				};
			}
		}
		return null;
	}
	/** Whether Overdrive's visuals are (or are scheduled to be) on; see updateWeather. */
	overdriveShown = false;
	applyOverdriveVisuals() {
		const on = this.overdriveShown;
		if (on && !this.$overdriveFx.hasClass('active')) this.randomizeOverdrive();
		this.$overdriveFx.toggleClass('active', on);
		this.$overdriveFxBack.toggleClass('active', on);
		this.$overdriveHaze.toggleClass('active', on);
		this.$overdriveGround.toggleClass('active', on);
	}
	randomizeOverdrive() {
		const heatSource = this.abilityHolderCenter('turboblaze' as ID) || { x: 320, y: 180, ringX: 320, ringY: 230 };
		this.$overdriveGround.html(buildOverdriveHeatWaves(heatSource));
		// Vanishing point straight above the source at the far side's ground line, so rings recede instead of climbing.
		this.$overdriveGround.css('perspective-origin', `${heatSource.ringX.toFixed(1)}px ${OVERDRIVE_HORIZON_Y}px`);
		const teravolt = this.abilityHolderCenter('teravolt' as ID);
		// Close in on the Teravolt holder - unchanged from before.
		let frontArcs = buildOverdriveArcs(10, teravolt);
		// Middle distance: fewer, pulled toward the holder much less, still in front of every sprite.
		frontArcs += buildOverdriveArcs(6, teravolt, [0.10, 0.28]);
		this.$overdriveFx.html(frontArcs);
		// Farthest reach: sparsest of all, barely pulled toward the holder, and drawn behind every
		// sprite (see the DOM order in reset()) - biased toward the far side's screen band, so they
		// read as passing beyond the opponent rather than just floating oddly close to the player.
		this.$overdriveFxBack.html(buildOverdriveArcs(4, teravolt, [0, 0.08], [3, 50]));
	}
	updateWeather(instant?: boolean) {
		if (!this.animating) return;
		let isIntense = false;
		let weather = this.battle.weather;
		let terrain = this.battle.terrain;
		if (!weather) {
			const Rooms = ['gravity', 'magicroom', 'trickroom', 'wonderroom', 'escaperoom', 'inverseroom', 'rageroom',];
			const activeVisual = this.battle.pseudoWeather.find(pw => Rooms.includes(toID(pw[0])));
			if (activeVisual) weather = toID(activeVisual[0]);
		}
		if (this.battle.abilityActive(['Air Lock', 'Cloud Nine'])) { weather = '' as ID; }
		if (weather === 'desolateland' || weather === 'primordialsea' || weather === 'deltastream' || weather === 'eclipse') { isIntense = true; }
		let weatherhtml = this.weatherLeft();
		weatherhtml += this.terrainLeft();
		for (const pseudoWeather of this.battle.pseudoWeather) { weatherhtml += this.pseudoWeatherLeft(pseudoWeather); }
		for (const side of this.battle.sides) { weatherhtml += this.sideConditionsLeft(side); }
		if (weatherhtml) weatherhtml = `<br />` + weatherhtml;
		const showWisps = terrain === 'psychicterrain' && this.battle.terrainBoosted;
		const showWeakWisps = terrain === 'psychicterrain' && !this.battle.terrainBoosted;
		const wispsWereOff = !this.$psychicWisps.hasClass('active') && !this.$psychicWisps.hasClass('weak');
		if ((showWisps || showWeakWisps) && wispsWereOff) { this.randomizePsychicWisps(); }
		this.$psychicWisps.toggleClass('active', showWisps);
		this.$psychicWisps.toggleClass('weak', showWeakWisps);
		const showMistyClouds = terrain === 'mistyterrain';
		const mistyWereOff = !this.$mistyWisps.hasClass('active');
		if (showMistyClouds && mistyWereOff) { this.randomizeMistyWisps(); }
		this.$mistyWisps.toggleClass('active', showMistyClouds);
		this.updateMistyParticleCount();
		const showOverdrive = this.battle.pseudoWeather.some(pw => toID(pw[0]) === 'overdrive');
		if (showOverdrive !== this.overdriveShown) {
			this.overdriveShown = showOverdrive;
			// Lands on the step's timeline, so it starts with the ability pop-up announcing it rather than ahead of it.
			if (instant || !this.timeOffset) { this.applyOverdriveVisuals(); }
			else { this.$overdriveFx.delay(this.timeOffset).queue(next => { this.applyOverdriveVisuals(); next(); }); }
		}
		const terrainClass = () => terrain ? 'weather terrainbox ' + terrain + 'weather' + (this.battle.terrainBoosted ? ' terrainboosted' : '') : 'weather terrainbox';
		const applyFreshTerrainClass = () => {
			this.$terrain.css('transition', 'none');
			this.$terrain.attr('class', terrainClass());
			void this.$terrain[0]?.offsetHeight; // force layout so transition:none actually applies before it's cleared
			this.$terrain.css('transition', '');
		};
		if (instant) {
			this.$weather.html('<em>' + weatherhtml + '</em>');
			if (this.curWeather === weather && this.curTerrain === terrain && this.curTerrainBoosted === this.battle.terrainBoosted) return;
			applyFreshTerrainClass();
			this.$terrain.css('opacity', terrain ? 0.5 : 0);
			this.curTerrain = terrain;
			this.curTerrainBoosted = this.battle.terrainBoosted;
			this.$weather.attr('class', weather ? 'weather weatherbox ' + weather + 'weather' : 'weather weatherbox');
			this.$weather.css('opacity', isIntense || !weather ? 0.9 : 0.5);
			this.curWeather = weather;
			return;
		}
		if (weather !== this.curWeather) {
			this.$weather.animate({ opacity: 0, },
			this.curWeather ? 300 : 100, () => {
				this.$weather.html('<em>' + weatherhtml + '</em>');
				this.$weather.attr('class', weather ? 'weather weatherbox ' + weather + 'weather' : 'weather weatherbox');
				this.$weather.animate({ opacity: isIntense || !weather ? 0.9 : 0.5 }, 300);
			});
			this.curWeather = weather;
		} 
		else { this.$weather.html('<em>' + weatherhtml + '</em>'); }
		if (terrain !== this.curTerrain) {
			this.$terrain.animate({ opacity: 0, }, this.curTerrain ? 300 : 100, () => {
				applyFreshTerrainClass();
				this.$terrain.animate({ opacity: terrain ? 0.5 : 0 }, 300);
			});
			this.curTerrain = terrain;
			this.curTerrainBoosted = this.battle.terrainBoosted;
		} else if (this.battle.terrainBoosted !== this.curTerrainBoosted) {
			this.$terrain.attr('class', terrainClass());
			this.curTerrainBoosted = this.battle.terrainBoosted;
		}
	}
	addSideCondition(siden: number, id: ID, instant?: boolean, returning?: boolean) {
		if (!this.animating) return;
		const side = this.battle.sides[siden];
		const spriteIndex = +side.isFar;
		let x = side.x;
		let y = side.y;
		if (this.battle.gameType === 'freeforall') {
			x += side.isFar ? 20 : -20;
			if (side.n > 1) {
				x += (side.isFar ? -140 : 140);
				y += side.isFar ? 14 : -20;
			}
		}
		switch (id) {
		case 'auroraveil':
			const auroraveil = new Sprite(BattleEffects.auroraveil, { display: 'block', x, y, z: side.behind(-14), xscale: 1, yscale: 0, opacity: 0.1, }, this);
			this.$spritesFront[spriteIndex].append(auroraveil.$el);
			this.sideConditions[siden][id] = [auroraveil];
			auroraveil.anim({ opacity: 0.7, time: instant ? 0 : 400, }).anim({ opacity: 0.3, time: instant ? 0 : 300, });
			break;
		case 'reflect':
			const reflect = new Sprite(BattleEffects.reflect, { display: 'block', x, y, z: side.behind(-17), xscale: 1, yscale: 0, opacity: 0.1, }, this);
			this.$spritesFront[spriteIndex].append(reflect.$el);
			this.sideConditions[siden][id] = [reflect];
			reflect.anim({ opacity: 0.7, time: instant ? 0 : 400, }).anim({ opacity: 0.3, time: instant ? 0 : 300, });
			break;
		case 'safeguard':
			const safeguard = new Sprite(BattleEffects.safeguard, { display: 'block', x, y, z: side.behind(-20), xscale: 1, yscale: 0, opacity: 0.1, }, this);
			this.$spritesFront[spriteIndex].append(safeguard.$el);
			this.sideConditions[siden][id] = [safeguard];
			safeguard.anim({ opacity: 0.7, time: instant ? 0 : 400, }).anim({ opacity: 0.3, time: instant ? 0 : 300, });
			break;
		case 'lightscreen':
			const lightscreen = new Sprite(BattleEffects.lightscreen, { display: 'block', x, y, z: side.behind(-23), xscale: 1, yscale: 0, opacity: 0.1, }, this);
			this.$spritesFront[spriteIndex].append(lightscreen.$el);
			this.sideConditions[siden][id] = [lightscreen];
			lightscreen.anim({ opacity: 0.7, time: instant ? 0 : 400, }).anim({ opacity: 0.3, time: instant ? 0 : 300, });
			break;
		case 'mist':
			const mist = new Sprite(BattleEffects.mist, { display: 'block', x, y, z: side.behind(-27), xscale: 1, yscale: 0, opacity: 0.1, }, this);
			this.$spritesFront[spriteIndex].append(mist.$el);
			this.sideConditions[siden][id] = [mist];
			mist.anim({ opacity: 0.7, time: instant ? 0 : 400, }).anim({ opacity: 0.3, time: instant ? 0 : 300, });
			break;
		case 'magicdust':
		case 'silverdust': {
			const bodyWisps = buildDustWisps(18, 'dustwisp-body', 97, 128, 16, 26, 4, 6.5, 1.6);
			const concentrationWisps = buildDustWisps(id === 'magicdust' ? 30 : 20, '', 16, 30, 14, 24, 2.6, 3.8);
			const glints = buildDustGlints(id === 'silverdust' ? 17 : 11);
			const rawHTML = `<div class="sidecondition-dust sidecondition-${id}" style="display:none;position:absolute">${bodyWisps}${concentrationWisps}${glints}</div>`;
			const dust = new Sprite({ rawHTML, w: 220, h: 130, }, { display: 'block', x, y, z: side.behind(-30), xscale: 1, yscale: 1, opacity: 0.01, }, this);
			this.$spritesFront[spriteIndex].append(dust.$el);
			this.sideConditions[siden][id] = [dust];
			dust.anim({ opacity: 1, time: instant ? 0 : 400, });
			break;
		}
		case 'stealthrock': {
			const settlePos = [
				{ x: x + side.leftof(-90), y: y - 5, scale: 0.22 },
				{ x: x + side.leftof(-35), y: y - 30, scale: 0.23 },
				{ x: x + side.leftof(35), y: y - 15, scale: 0.23 },
				{ x: x + side.leftof(90), y: y - 30, scale: 0.22 },
			];
			const liftedPos = [
				{ x: x + side.leftof(-110), y: y + 80, scale: 0.28 },
				{ x: x + side.leftof(-55), y: y + 105, scale: 0.28 },
				{ x: x + side.leftof(55), y: y + 80, scale: 0.28 },
				{ x: x + side.leftof(110), y: y + 100, scale: 0.28 },
			];
			const startPos = returning ? liftedPos : settlePos;
			const startOpacity = returning ? 0.075 : 0.8;
			const rock1 = new Sprite(BattleEffects.rock1, { display: 'block', x: startPos[0].x, y: startPos[0].y, z: side.z, opacity: startOpacity, scale: startPos[0].scale, }, this);
			const rock2 = new Sprite(BattleEffects.rock2, { display: 'block', x: startPos[1].x, y: startPos[1].y, z: side.z, opacity: startOpacity, scale: startPos[1].scale, }, this);
			const rock3 = new Sprite(BattleEffects.rock1, { display: 'block', x: startPos[2].x, y: startPos[2].y, z: side.z, opacity: startOpacity, scale: startPos[2].scale, }, this);
			const rock4 = new Sprite(BattleEffects.rock2, { display: 'block', x: startPos[3].x, y: startPos[3].y, z: side.z, opacity: startOpacity, scale: startPos[3].scale, }, this);
			this.$spritesFront[spriteIndex].append(rock1.$el);
			this.$spritesFront[spriteIndex].append(rock2.$el);
			this.$spritesFront[spriteIndex].append(rock3.$el);
			this.$spritesFront[spriteIndex].append(rock4.$el);
			this.sideConditions[siden][id] = [rock1, rock2, rock3, rock4];
			if (returning) { [rock1, rock2, rock3, rock4].forEach((rock, i) => { rock.anim({ x: settlePos[i].x, y: settlePos[i].y, scale: settlePos[i].scale, opacity: 0.8, time: 1200 }, 'swing'); }); }
			break;
		}
		case 'fluxscraps':
			const rocks1 = new Sprite(BattleEffects.rocks, {display: 'block', x: x + side.leftof(-90), y: y + 30, z: side.z, opacity: 1, scale: 0.5}, this);
			const rocks2 = new Sprite(BattleEffects.rocks, {display: 'block', x: x + side.leftof(-55), y: y + 40, z: side.z, opacity: 1, scale: 0.5}, this);
			const rocks3 = new Sprite(BattleEffects.rocks, {display: 'block', x: x + side.leftof(25), y: y + 35, z: side.z, opacity: 1, scale: 0.5}, this);
			const rocks4 = new Sprite(BattleEffects.rocks, {display: 'block', x: x + side.leftof(-5), y: y + 45, z: side.z, opacity: 1, scale: 0.5}, this);
			[rocks1, rocks2, rocks3, rocks4].forEach(rock => { rock.$el.css('filter', 'brightness(1.8) grayscale(0.3)'); });
			this.$spritesFront[spriteIndex].append(rocks1.$el);
			this.$spritesFront[spriteIndex].append(rocks2.$el);
			this.$spritesFront[spriteIndex].append(rocks3.$el);
			this.$spritesFront[spriteIndex].append(rocks4.$el);
			this.sideConditions[siden][id] = [rocks1, rocks2, rocks3, rocks4];
			break;
		case 'caltrops':
			const surge1 = new Sprite(BattleEffects.greenmetal1, { display: 'block', x: x + side.leftof(-45), y: y - 25, z: side.z, opacity: 0.5, scale: 0.8, }, this);
			const surge2 = new Sprite(BattleEffects.greenmetal2, { display: 'block', x: x + side.leftof(45), y: y - 5, z: side.z, opacity: 0.5, scale: 0.8, }, this);
			const surge3 = new Sprite(BattleEffects.greenmetal1, { display: 'block', x: x + side.leftof(30), y: y - 40, z: side.z, opacity: 0.5, scale: 0.8, }, this);
			this.$spritesFront[spriteIndex].append(surge1.$el);
			this.$spritesFront[spriteIndex].append(surge2.$el);
			this.$spritesFront[spriteIndex].append(surge3.$el);
			this.sideConditions[siden][id] = [surge1, surge2, surge3];
			break;
		case 'spikes':
			let spikeArray = this.sideConditions[siden]['spikes'];
			if (!spikeArray) {
				spikeArray = [];
				this.sideConditions[siden]['spikes'] = spikeArray;
			}
			let levels = this.battle.sides[siden].sideConditions['spikes'][1];
			if (spikeArray.length < 1 && levels >= 1) {
				const spike1 = new Sprite(BattleEffects.caltrop, { display: 'block', x: x - 25, y: y - 40, z: side.z, scale: 0.3, }, this);
				this.$spritesFront[spriteIndex].append(spike1.$el);
				spikeArray.push(spike1);
			}
			if (spikeArray.length < 2 && levels >= 2) {
				const spike2 = new Sprite(BattleEffects.caltrop, { display: 'block', x: x + 30, y: y - 45, z: side.z, scale: 0.3, }, this);
				this.$spritesFront[spriteIndex].append(spike2.$el);
				spikeArray.push(spike2);
			}
			if (spikeArray.length < 3 && levels >= 3) {
				const spike3 = new Sprite(BattleEffects.caltrop, { display: 'block', x: x + 50, y: y - 40, z: side.z, scale: 0.3, }, this);
				this.$spritesFront[spriteIndex].append(spike3.$el);
				spikeArray.push(spike3);
			}
			break;
		case 'toxicspikes':
			let tspikeArray = this.sideConditions[siden]['toxicspikes'];
			if (!tspikeArray) {
				tspikeArray = [];
				this.sideConditions[siden]['toxicspikes'] = tspikeArray;
			}
			let tspikeLevels = this.battle.sides[siden].sideConditions['toxicspikes'][1];
			if (tspikeArray.length < 1 && tspikeLevels >= 1) {
				const tspike1 = new Sprite(BattleEffects.poisoncaltrop, { display: 'block', x: x + 5, y: y - 40, z: side.z, scale: 0.3, }, this);
				this.$spritesFront[spriteIndex].append(tspike1.$el);
				tspikeArray.push(tspike1);
			}
			if (tspikeArray.length < 2 && tspikeLevels >= 2) {
				const tspike2 = new Sprite(BattleEffects.poisoncaltrop, { display: 'block', x: x - 15, y: y - 35, z: side.z, scale: 0.3, }, this);
				this.$spritesFront[spriteIndex].append(tspike2.$el);
				tspikeArray.push(tspike2);
			}
			break;
		case 'stickyweb':
			const web = new Sprite(BattleEffects.web, { display: 'block', x: x + 30, y: y - 40, z: side.z, opacity: 0.6, scale: 0.7, }, this);
			this.$spritesFront[spriteIndex].append(web.$el);
			this.sideConditions[siden][id] = [web];
			break;
		case 'toxicthread':
			const toxicWeb = new Sprite(BattleEffects.web, { display: 'block', x: x, y: y - 25, z: side.z, opacity: 0.6, scale: 0.7, }, this);
			toxicWeb.$el.css('filter', 'brightness(0) saturate(100%) invert(31%) sepia(85%) saturate(2454%) hue-rotate(259deg) brightness(85%) contrast(95%)');
			this.$spritesFront[spriteIndex].append(toxicWeb.$el);
			this.sideConditions[siden][id] = [toxicWeb];
			break;
		}
	}
	removeSideCondition(siden: number, id: ID, instant?: boolean) {
		if (!this.animating) return;
		if (this.sideConditions[siden][id]) {
			const sprites = this.sideConditions[siden][id];
			if (instant) {
				for (const sprite of sprites) sprite.destroy();
				delete this.sideConditions[siden][id];
				return;
			}
			if (id === 'stealthrock') {
				const side = this.battle.sides[siden];
				const liftedPos = [
					{ x: (x: number) => x + side.leftof(-110), y: side.y + 80 },
					{ x: (x: number) => x + side.leftof(-55), y: side.y + 105 },
					{ x: (x: number) => x + side.leftof(55), y: side.y + 80 },
					{ x: (x: number) => x + side.leftof(110), y: side.y + 100 },
				];
				const sideX = side.x;
				for (let i = 0; i < sprites.length; i++) {
					const sprite = sprites[i];
					const pos = liftedPos[i];
					sprite.anim({ x: pos.x(sideX), y: pos.y, scale: 0.28, opacity: 0.15, time: 1200, }, 'swing');
					setTimeout(((spriteToDestroy: Sprite) => { return () => { spriteToDestroy.$el.css('opacity', 0.075); }; })(sprite), 700);
				}
				delete this.sideConditions[siden][id];
				return;
			}
			if (id === 'magicdust' || id === 'silverdust') { //Fades out particles instead of hard cut to nothing
				for (const sprite of sprites) sprite.anim({ opacity: 0, time: 500 });
				setTimeout(() => { for (const sprite of sprites) sprite.destroy(); }, 500);
				delete this.sideConditions[siden][id];
				return;
			}
			for (const sprite of sprites) sprite.destroy();
			delete this.sideConditions[siden][id];
		}
	}
	clearFieldForNewGame() {
		for (const conditions of this.sideConditions) { for (const id in conditions) { for (const sprite of conditions[id]) sprite.destroy(); } }
		this.sideConditions = this.sideConditions.map(() => ({})) as typeof this.sideConditions;
		// Also sweeps orphaned lifted Stealth Rock sprites, which removeSideCondition leaves on screen.
		for (const $layer of this.$spritesFront) $layer.empty();
		this.updateWeather(true);
	}
	resetSideConditions() {
		for (let siden = 0; siden < this.sideConditions.length; siden++) {
			for (const id in this.sideConditions[siden]) { this.removeSideCondition(siden, id as ID); }
			for (const id in this.battle.sides[siden].sideConditions) { this.addSideCondition(siden, id as ID, true); }
		}
	}
	resetTurn() {
		if (this.battle.turn <= 0) {
			this.$turn.html('');
			return;
		}
		this.$turn.html(`<div class="turn has-tooltip" data-tooltip="field" data-ownheight="1">Turn ${this.battle.turn}</div>`);
	}
	incrementTurn() {
		if (!this.animating) return;
		const turn = this.battle.turn;
		if (turn <= 0) return;
		const $prevTurn = this.$turn.children();
		const $newTurn = $(`<div class="turn has-tooltip" data-tooltip="field" data-ownheight="1">Turn ${turn}</div>`);
		$newTurn.css({ opacity: 0, });
		this.$turn.append($newTurn);
		$newTurn.animate({ opacity: 1, }, 500).animate({ opacity: 0.4, }, 1500);
		$prevTurn.animate({ opacity: 0, }, 500, () => { $prevTurn.remove(); });
		this.updateAcceleration();
		this.wait(500 / this.acceleration);
	}
	updateAcceleration() {
		if (this.battle.turnsSinceMoved > 2) { this.acceleration = (this.battle.messageFadeTime < 150 ? 2 : 1) * Math.min(this.battle.turnsSinceMoved - 1, 3); } 
		else {
			this.acceleration = (this.battle.messageFadeTime < 150 ? 2 : 1);
			if (this.battle.messageFadeTime < 50) this.acceleration = 3;
		}
	}
	addPokemonSprite(pokemon: Pokemon) {
		const sprite = new PokemonSprite(Dex.getSpriteData(pokemon, pokemon.side.isFar, { gen: this.gen, mod: this.mod, }), { x: pokemon.side.x, y: pokemon.side.y, z: pokemon.side.z, opacity: 0, }, this, pokemon.side.isFar);
		if (sprite.$el) this.$sprites[+pokemon.side.isFar].append(sprite.$el);
		return sprite;
	}
	typeAnim(pokemon: Pokemon, types: string) {
		const result = BattleLog.escapeHTML(types).split('/').map(type => `<img src="${Dex.resourcePrefix}sprites/types/${encodeURIComponent(type)}.png" alt="${type}" class="pixelated" />`).join(' ');
		this.resultAnim(pokemon, result, 'neutral');
	}
	resultAnim(pokemon: Pokemon, result: string, type: 'bad' | 'good' | 'neutral' | Dex.StatusName) {
		if (!this.animating) return;
		let $effect = $('<div class="result ' + type + 'result"><strong>' + result + '</strong></div>');
		this.$fx.append($effect);
		$effect.delay(this.timeOffset).css({ display: 'block', opacity: 0, top: pokemon.sprite.top - 5, left: pokemon.sprite.left - 75, }).animate({ opacity: 1, }, 1);
		$effect.animate({ opacity: 0, top: pokemon.sprite.top - 65, }, 1000, 'swing');
		this.wait(this.acceleration < 2 ? 350 : 250);
		pokemon.sprite.updateStatbar(pokemon);
		if (this.acceleration < 3) this.waitFor($effect);
	}
	abilityActivateAnim(pokemon: Pokemon, result: string, isCounter?: boolean) {
		if (!this.animating) return;
		BattleSound.playEffect(isCounter ? 'audio/sfx/counter_ability_activation.wav' : 'audio/sfx/ability_activation.wav');
		this.$fx.append(`<div class="result abilityresult"><strong>${result}</strong></div>`);
		let $effect = this.$fx.children().last();
		$effect.delay(this.timeOffset).css({ display: 'block', opacity: 0, top: pokemon.sprite.top + 15, left: pokemon.sprite.left - 75, }).animate({ opacity: 1, }, 1);
		$effect.delay(800).animate({ opacity: 0, }, 400, 'swing');
		this.wait(100);
		pokemon.sprite.updateStatbar(pokemon);
		if (this.acceleration < 3) this.waitFor($effect);
	}
	damageAnim(pokemon: Pokemon, damage: number | string) {
		if (!this.animating) return;
		if (!pokemon.sprite.$statbar) return;
		pokemon.sprite.updateHPText(pokemon);
		let $hp = pokemon.sprite.$statbar.find('div.hp');
		let w = pokemon.hpWidth(150);
		let hpcolor = BattleScene.getHPColor(pokemon);
		let callback;
		if (hpcolor === 'y') { callback = () => { $hp.addClass('hp-yellow'); }; }
		if (hpcolor === 'r') { callback = () => { $hp.addClass('hp-yellow hp-red'); };}
		if (damage === '100%' && pokemon.hp > 0) damage = '99%';
		this.resultAnim(pokemon, this.battle.hardcoreMode ? 'Damage' : `&minus;${damage}`, 'bad');
		$hp.animate({ width: w, 'border-right-width': w ? 1 : 0, }, 350, callback);
	}
	healAnim(pokemon: Pokemon, damage: number | string) {
		if (!this.animating) return;
		if (!pokemon.sprite.$statbar) return;
		pokemon.sprite.updateHPText(pokemon);
		let $hp = pokemon.sprite.$statbar.find('div.hp');
		let w = pokemon.hpWidth(150);
		let hpcolor = BattleScene.getHPColor(pokemon);
		let callback;
		if (hpcolor === 'g') { callback = () => { $hp.removeClass('hp-yellow hp-red'); }; }
		if (hpcolor === 'y') { callback = () => { $hp.removeClass('hp-red'); }; }
		this.resultAnim(pokemon, this.battle.hardcoreMode ? 'Heal' : `+${damage}`, 'good');
		$hp.animate({ width: w, 'border-right-width': w ? 1 : 0, }, 350, callback);
	}
	//region Sprite methods
	removeEffect(pokemon: Pokemon, id: ID, instant?: boolean) {
		pokemon.sprite.removeEffect(id, instant);
		pokemon.sprite.updateAirborneIdle(pokemon, instant);
	}
	addEffect(pokemon: Pokemon, id: ID, instant?: boolean) {
		pokemon.sprite.updateAirborneIdle(pokemon, instant);
		pokemon.sprite.addEffect(id, instant);
	}
	animSummon(pokemon: Pokemon, slot: number, instant?: boolean) { return pokemon.sprite.animSummon(pokemon, slot, instant); }
	animUnsummon(pokemon: Pokemon, instant?: boolean) { return pokemon.sprite.animUnsummon(pokemon, instant); }
	animDragIn(pokemon: Pokemon, slot: number) { return pokemon.sprite.animDragIn(pokemon, slot); }
	animDragOut(pokemon: Pokemon) { return pokemon.sprite.animDragOut(pokemon); }
	resetStatbar(pokemon: Pokemon, startHidden?: boolean) { return pokemon.sprite.resetStatbar(pokemon, startHidden); }
	updateStatbar(pokemon: Pokemon, updatePrevhp?: boolean, updateHp?: boolean) { return pokemon.sprite.updateStatbar(pokemon, updatePrevhp, updateHp); }
	updateStatbarIfExists(pokemon: Pokemon, updatePrevhp?: boolean, updateHp?: boolean) { return pokemon.sprite.updateStatbarIfExists(pokemon, updatePrevhp, updateHp); }
	updateHeightScale(pokemon: Pokemon) { return pokemon.sprite.updateHeightScale(pokemon); }
	animTransform(pokemon: Pokemon, useSpeciesAnim?: boolean, isPermanent?: boolean) { return pokemon.sprite.animTransform(pokemon, useSpeciesAnim, isPermanent); }
	// PLACEHOLDER (custom forme shift animation scrapped for now: the Ride formes use the standard forme change animation). animFormeShift(pokemon: Pokemon, fromName: string, toName: string) { return pokemon.sprite.animFormeShift(pokemon, fromName, toName); }
	clearEffects(pokemon: Pokemon) { return pokemon.sprite.clearEffects(); }
	removeTransform(pokemon: Pokemon) { return pokemon.sprite.removeTransform(); }
	animFaint(pokemon: Pokemon) { return pokemon.sprite.animFaint(pokemon);}
	animReset(pokemon: Pokemon) { return pokemon.sprite.animReset(); }
	anim(pokemon: Pokemon, end: ScenePos, transition?: string) { return pokemon.sprite.anim(end, transition); }
	beforeMove(pokemon: Pokemon) { return pokemon.sprite.beforeMove(); }
	afterMove(pokemon: Pokemon) { return pokemon.sprite.afterMove(); }
	setFrameHTML(html: any) {
		this.customControls = true;
		this.$frame.html(html);
	}
	setControlsHTML(html: any) {
		this.customControls = true;
		let $controls = this.$frame.parent().children('.battle-controls');
		$controls.html(html);
	}
	preloadImage(url: string) {
		let token = url.replace(/\.(gif|png)$/, '').replace(/\//g, '-');
		if (this.preloadCache[token]) { return; }
		this.preloadNeeded++;
		this.preloadCache[token] = new Image();
		this.preloadCache[token].onload = () => { this.preloadDone++; };
		this.preloadCache[token].src = url;
	}
	preloadEffects() {
		for (let i in BattleEffects) {
			if (i === 'alpha' || i === 'omega') continue;
			const url = BattleEffects[i].url;
			if (url) this.preloadImage(url);
		}
		this.preloadImage(Dex.resourcePrefix + 'sprites/ani/substitute.gif');
		this.preloadImage(Dex.resourcePrefix + 'sprites/ani-back/substitute.gif');
	}
	//region Battle Music
	/** Track ids the user has toggled off in the Battle Music settings popup won't be rolled. */
	disabledBgmIds(): { [id: string]: boolean } { return Dex.prefs('disabledbgm') || {}; }
	rollBgm() {
		const disabled = this.disabledBgmIds();
		const pool = BattleBGMTracks.map((_, i) => i + 1).filter(n => !disabled[BattleBGMTracks[n - 1].id]);
		if (!pool.length) { this.setBgm(0); return; }
		// Salt by gameNumber too (numericId alone is constant for the whole room in a best-of set).
		const gameNum = this.battle?.gameNumber || 1;
		let idx = (this.numericId + gameNum * 7919) % pool.length;
		if (pool.length > 1 && pool[idx] === this.lastRolledBgmNum) idx = (idx + 1) % pool.length;
		this.lastRolledBgmNum = pool[idx];
		this.setBgm(pool[idx]);
	}
	setBgm(bgmNum: number) {
		if (this.bgmNum === bgmNum) return;
		this.bgmNum = bgmNum;
		const fadeOutMs = this.musicPlayingSince !== null ? BGM_FADE_OUT_MS : 0;
		const track = this.getBgmTrack(bgmNum);
		if (!track) {
			if (this.bgm && fadeOutMs) { this.bgm.fadeOut(fadeOutMs); }
			else if (this.bgm) { this.bgm.destroy(); }
			this.bgm = null;
		} else {
			this.bgm = BattleSound.loadBgm(track.url, track.loopstart, track.loopend, this.bgm, fadeOutMs);
			const elapsed = this.musicElapsed();
			if (bgmNum in this.bgmStartedAt) { this.bgm.seekTo(elapsed - this.bgmStartedAt[bgmNum], BGM_FADE_IN_MS, BGM_FADE_IN_DELAY_MS); } 
			else { this.bgmStartedAt[bgmNum] = elapsed; }
		}
		this.updateBgm();
	}
	musicElapsed() { return this.musicElapsedMs + (this.musicPlayingSince !== null ? Date.now() - this.musicPlayingSince : 0); }
	/** File and loop points (ms) for a bgmNum; null means silence. */
	getBgmTrack(bgmNum: number): { url: string, loopstart: number, loopend: number } | null {
		if (bgmNum >= 1 && bgmNum <= BattleBGMTracks.length) return BattleBGMTracks[bgmNum - 1];
		switch (bgmNum) {
		case 0: return null; // all pool tracks disabled, or a wait with no waiting music yet
		case 16: return { url: 'audio/sv-star-barrage.mp3', loopstart: 34969, loopend: 434964 };
		case 17: return { url: 'audio/PLACEHOLDER.mp3', loopstart: 8323, loopend: 89230 };
		case 18: return { url: 'audio/svtm-carmine.mp3', loopstart: 7744, loopend: 13100 };
		case 19: return { url: 'audio/PLACEHOLDER.mp3', loopstart: 8323, loopend: 89230 };
		// Loop points are an untuned placeholder - adjust by ear.
		case NECROZMA_ULTRA_BGM_NUM: return { url: 'audio/usum-ultra-necrozma.mp3', loopstart: 8323, loopend: 89230 };
		case WAITING_BGM_NUM: return this.waitingBgmTrack;
		default: return { url: 'audio/PLACEHOLDER.mp3', loopstart: 11389, loopend: 62158 };
		}
	}
	updateBgm() {
		/**
		 * - not playing in non-battle RoomGames before `|start` (turn -1)
		 * - not playing at team preview in replays (paused)
		 * - playing at team preview in games (turn 0)
		 * - playing during the game (turn 1+)
		 * - not playing while paused
		 * - playing while waiting for players to choose moves (atQueueEnd && !ended)
		 * - not playing after the game has ended
		 */
		const nowPlaying = ( this.battle.turn >= 0 && !this.battle.ended && !this.battle.paused );
		if (nowPlaying) {
			if (this.musicPlayingSince === null) this.musicPlayingSince = Date.now();
			if (!this.bgm) this.rollBgm();
			if (this.bgm) this.bgm.resume();
		} else {
			if (this.musicPlayingSince !== null) {
				this.musicElapsedMs += Date.now() - this.musicPlayingSince;
				this.musicPlayingSince = null;
			}
			if (this.bgm) this.bgm.pause();
		}
	}
	resetBgm() { if (this.bgm) this.bgm.stop(); }
	/** Plays the Ultra Necrozma theme while any Necrozma-Ultra is on the field, restoring the prior track once none is. */
	updateNecrozmaBgm() {
		const ultraActive = this.battle.sides.some(side => side?.active.some(poke =>
			poke && !poke.fainted && toID(poke.getSpeciesForme()) === 'necrozmaultra'));
		if (ultraActive && this.preNecrozmaBgmNum === null) {
			this.preNecrozmaBgmNum = this.bgmNum;
			this.setBgm(NECROZMA_ULTRA_BGM_NUM);
		} else if (!ultraActive && this.preNecrozmaBgmNum !== null) {
			const restoreBgmNum = this.preNecrozmaBgmNum;
			this.preNecrozmaBgmNum = null;
			this.setBgm(restoreBgmNum);
		}
	}
	/** Called between games so a stale Necrozma/waiting track can't carry over and a fresh one gets rolled. */
	resetBgmForNewGame() {
		this.preNecrozmaBgmNum = null;
		this.musicElapsedMs = 0;
		this.musicPlayingSince = null;
		this.bgmStartedAt = {};
		this.preWaitBgmNum = null;
		this.bgmNum = 0;
		if (this.bgm) { this.bgm.destroy(); this.bgm = null; }
	}
	/** No waiting-music track exists yet (waitingBgmTrack is null), so this is silent until one's added. */
	setWaitingMusic(active: boolean) {
		if (active) {
			if (this.preWaitBgmNum !== null) return;
			this.preWaitBgmNum = this.bgmNum;
			this.setBgm(this.waitingBgmTrack ? WAITING_BGM_NUM : 0);
		} else {
			if (this.preWaitBgmNum === null) return;
			this.setBgm(this.preWaitBgmNum);
			this.preWaitBgmNum = null;
		}
	}
	destroy() {
		this.log.destroy();
		if (this.$frame) {
			this.$frame.empty();
			// listeners set by BattleTooltips
			this.$frame.off();
		}
		if (this.bgm) {
			this.bgm.destroy();
			this.bgm = null;
		}
		this.battle = null!;
	}
	static getHPColor(pokemon: { hp: number, maxhp: number }) {
		let ratio = pokemon.hp / pokemon.maxhp;
		if (ratio > 0.5) return 'g';
		if (ratio > 0.2) return 'y';
		return 'r';
	}
}
export interface ScenePos {
	/** - left, + right */
	x?: number;
	/** - down, + up */
	y?: number;
	/** - player, + opponent */
	z?: number;
	scale?: number;
	xscale?: number;
	yscale?: number;
	opacity?: number;
	time?: number;
	display?: string;
}
interface InitScenePos {
	x: number; y: number; z: number;
	scale?: number; xscale?: number; yscale?: number;
	opacity?: number; time?: number; display?: string;
}
// PLACEHOLDER (custom forme shift animation scrapped for now: the Ride formes use the standard forme change animation). 
// /** How long (ms) the battle waits on a forme shift GIF before the new forme is swapped in (the GIFs are 24 game frames, about 0.4 s). */
// const FORMESHIFT_MS = 500;

export class Sprite {
	scene: BattleScene; $el: JQuery = null!; sp: SpriteData;
	x: number; y: number; z: number;
	constructor(spriteData: SpriteData | null, pos: InitScenePos, scene: BattleScene) {
		this.scene = scene;
		let sp = null;
		if (spriteData) {
			sp = spriteData;
			const fallbackAttr = sp.fallbackUrls?.length ? ` data-fallbacks="${sp.fallbackUrls.join('|')}" onerror="Dex.spriteNext(this)"` : '';
			let rawHTML = sp.rawHTML || `<img src="${sp.url!}" style="display:none;position:absolute"${sp.pixelated ? ' class="pixelated"' : ''}${fallbackAttr} />`;
			this.$el = $(rawHTML);
		} 
		else { sp = { w: 0, h: 0, url: '', }; }
		this.sp = sp;
		this.x = pos.x;
		this.y = pos.y;
		this.z = pos.z;
		if (pos.opacity !== 0 && spriteData) this.$el.css(scene.pos(pos, sp));
		if (!spriteData) {
			this.delay = function () { return this; };
			this.anim = function () { return this; };
		}
	}
	destroy() {
		if (this.$el) this.$el.remove();
		this.$el = null!;
		this.scene = null!;
	}
	delay(time: number) {
		this.$el.delay(time);
		return this;
	}
	anim(end: ScenePos, transition?: string) {
		end = { x: this.x, y: this.y, z: this.z, scale: 1, opacity: 1, time: 500, ...end, };
		if (end.time === 0) {
			this.$el.css(this.scene.pos(end, this.sp));
			return this;
		}
		this.$el.animate(this.scene.posT(end, this.sp, transition, this), end.time!);
		return this;
	}
}
//region Pokemon Sprite
export class PokemonSprite extends Sprite { // HTML strings are constructed from this table and stored back in it to cache them
	protected static statusTable: { [id: string]: [string, 'good' | 'bad' | 'neutral'] | null | string } = {
		formechange: null,
		typechange: null,
		typeadd: null,
		trapped: null, // linked volatiles are not implemented yet
		throatchop: ['Throat Chop', 'bad'],
		confusion: ['Confused', 'bad'],
		healblock: ['Heal Block', 'bad'],
		flashfire: ['Flash Fire', 'good'],
		imprison: ['Imprisoning foe', 'good'],
		autotomize: ['Lightened', 'neutral'],
		miracleeye: ['Miracle Eye', 'bad'],
		foresight: ['Foresight', 'bad'],
		discombobulate: ['Discombobulate', 'neutral'],
		transform: ['Transformed', 'neutral'],
		powertrick: ['Power Trick', 'neutral'],
		curse: ['Curse', 'bad'],
		nightmare: ['Nightmare', 'bad'],
		attract: ['Infatuation', 'bad'],
		torment: ['Torment', 'bad'],
		taunt: ['Taunt', 'bad'],
		disable: ['Disable', 'bad'],
		embargo: ['Embargo', 'bad'],
		ingrain: ['Ingrain', 'good'],
		aquaring: ['Aqua Ring', 'good'],
		stockpile1: ['Stockpile', 'good'],
		stockpile2: ['Stockpile&times;2', 'good'],
		stockpile3: ['Stockpile&times;3', 'good'],
		stockpile4: ['Stockpile&times;4', 'good'],
		stockpile5: ['Stockpile&times;5', 'good'],
		stockpile6: ['Stockpile&times;6', 'good'],
		perish0: ['Perish now', 'bad'],
		perish1: ['Perish next turn', 'bad'],
		perish2: ['Perish in 2', 'bad'],
		perish3: ['Perish in 3', 'bad'],
		airballoon: ['Balloon', 'good'],
		leechseed: ['Leech Seed', 'bad'],
		encore: ['Encore', 'bad'],
		mustrecharge: ['Must recharge', 'bad'],
		bide: ['Bide', 'good'],
		magnetrise: ['Magnet Rise', 'good'],
		smackdown: ['Smack Down', 'bad'],
		focusenergy: ['Critical Hit Boost', 'good'],
		dragoncheer: ['Dragon Cheer', 'good'],
		slowstart: ['Slow Start', 'bad'],
		protosynthesisatk: ['Protosynthesis: Atk', 'good'],
		protosynthesisdef: ['Protosynthesis: Def', 'good'],
		protosynthesisspa: ['Protosynthesis: SpA', 'good'],
		protosynthesisspd: ['Protosynthesis: SpD', 'good'],
		protosynthesisspe: ['Protosynthesis: Spe', 'good'],
		quarkdriveatk: ['Quark Drive: Atk', 'good'],
		quarkdrivedef: ['Quark Drive: Def', 'good'],
		quarkdrivespa: ['Quark Drive: SpA', 'good'],
		quarkdrivespd: ['Quark Drive: SpD', 'good'],
		quarkdrivespe: ['Quark Drive: Spe', 'good'],
		fallen1: ['Fallen: 1', 'good'],
		fallen2: ['Fallen: 2', 'good'],
		fallen3: ['Fallen: 3', 'good'],
		fallen4: ['Fallen: 4', 'good'],
		fallen5: ['Fallen: 5', 'good'],
		noretreat: ['No Retreat', 'bad'],
		octolock: ['Octolock', 'bad'],
		tarshot: ['Tar Shot', 'bad'],
		saltcure: ['Salt Cure', 'bad'],
		syrupbomb: ['Syrupy', 'bad'],
		doomdesire: null,
		futuresight: null,
		mimic: ['Mimic', 'good'],
		watersport: ['Water Sport', 'good'],
		mudsport: ['Mud Sport', 'good'],
		substitute: null,
		allured: ['Allured', 'bad'],
		// sub graphics are handled elsewhere, see Battle.Sprite.animSub()
		uproar: null,
		rage: ['Rage', 'neutral'],
		roost: ['Landed', 'neutral'],
		protect: ['Protect', 'good'],
		guard: ['Guard', 'good'],
		guardlv2: ['GuardLv2', 'good'],
		mirrorshield: ['Mirror Shield', 'good'],
		quickguard: ['Quick Guard', 'good'],
		wideguard: ['Wide Guard', 'good'],
		craftyshield: ['Crafty Shield', 'good'],
		matblock: ['Mat Block', 'good'],
		maxguard: ['Max Guard', 'good'],
		helpinghand: ['Helping Hand', 'good'],
		magiccoat: ['Magic Coat', 'good'],
		destinybond: ['Destiny Bond', 'good'],
		snatch: ['Snatch', 'good'],
		grudge: ['Grudge', 'good'],
		charge: ['Charge', 'good'],
		endure: ['Endure', 'good'],
		focuspunch: ['Focusing', 'neutral'],
		shelltrap: ['Trap set', 'neutral'],
		powder: ['Powder', 'bad'],
		electrify: ['Electrify', 'bad'],
		glaiverush: ['Glaive Rush', 'bad'],
		ragepowder: ['Rage Powder', 'good'],
		followme: ['Follow Me', 'good'],
		instruct: ['Instruct', 'neutral'],
		beakblast: ['Beak Blast', 'neutral'],
		laserfocus: ['Laser Focus', 'good'],
		spotlight: ['Spotlight', 'neutral'],
		itemremoved: null,
		// partial trapping
		bind: ['Bind', 'bad'],
		clamp: ['Clamp', 'bad'],
		firespin: ['Fire Spin', 'bad'],
		infestation: ['Infestation', 'bad'],
		magmastorm: ['Magma Storm', 'bad'],
		sandtomb: ['Sand Tomb', 'bad'],
		snaptrap: ['Snap Trap', 'bad'],
		thundercage: ['Thunder Cage', 'bad'],
		whirlpool: ['Whirlpool', 'bad'],
		wrap: ['Wrap', 'bad'],
		//region IS volatile tags
		bubbletrap: ['Bubble Trap', 'bad'],
		burrow: ['Burrowed', 'good'],
		coil: ['Coiled', 'good'],
		defeathered: ['Defeathered', 'bad'],
		disperse: ['Dispersed', 'good'],
		fairylockfree: ['Freed', 'good'],
		harden: ['Hardened', 'good'],
		hitchhiking: ['Hitchhiking', 'good'],
		hyperspacebarrier: ['Hyperspace Barrier', 'good'],
		lagging: ['Lagging', 'bad'],
		leap: ['Sky High', 'good'],
		liquify: ['Liquified', 'good'],
		needles: ['Needles', 'bad'],
		shadowshielded: ['Obscured', 'good'],
		shelter: ['Shelter', 'good'],
		spent: ['Spent', 'bad'],
		tripped: ['Tripped', 'bad'],
		skyattack: ['Sky Attack', 'good'],
		windswept: ['Windswept', 'good'],
		revealed: ['Revealed', 'bad'],
		rainboweffect: ['Rainbow', 'good'],
		luckeffect: ['Luck', 'good'],
		airborne: ['Airborne', 'good'],
	};
	forme = '';
	cryurl: string | undefined = undefined;
	subsp: SpriteData | null = null;
	$sub: JQuery | null = null;
	isSubActive = false;
	/** Shadow Shield's recolored silhouette overlay (a duplicate of the Pokemon's own sprite) and its wisp particle sprite - see animShadowShield/animShadowShieldFade. */
	$shadowShield: JQuery | null = null;
	shadowShieldWisp: Sprite | null = null;
	/**
	 * Persistent "resting" scale from this Pokemon's live height (Size tier + any in-battle
	 * change, e.g. Dynamax Cannon/Bulk Up/Growth) relative to its species' own base height - see
	 * updateHeightScale(). Used as anim()'s default scale (instead of a flat 1) so it survives
	 * every other transient animation that doesn't explicitly set its own scale.
	 */
	heightScale = 1;
	/** This Pokemon's y before Magnet Rise lifted it - null while not currently risen. Lets removeEffect restore the exact resting position instead of guessing back the raise amount. */
	magnetRiseBaseY: number | null = null;
	/** Last rendered Indigo airborne idle state and the resting y used by the generic airborne rise. */
	airborneIdleActive: boolean | null = null;
	airborneIdleBaseY: number | null = null;
	airborneIdleCheck = 0;
	$statbar: JQuery | null = null;
	isFrontSprite: boolean;
	isMissedPokemon = false;
	/**
	 * If the pokemon is transformed, sprite.sp will be the transformed
	 * SpriteData and sprite.oldsp will hold the original form's SpriteData
	 */
	oldsp: SpriteData | null = null;
	// PLACEHOLDER (custom forme shift animation scrapped for now: the Ride formes use the standard forme change animation). 
	// /** Set by animFormeShift: the |detailschange| that follows swaps the sprite in without the generic transform animation. */
	// skipTransformAnim = false;
	statbarLeft = 0;
	statbarTop = 0;
	left = 0;
	top = 0;
	effects: { [id: string]: Sprite[] } = {};
	constructor(spriteData: SpriteData | null, pos: InitScenePos, scene: BattleScene, isFrontSprite: boolean) {
		super(spriteData, pos, scene);
		this.cryurl = this.sp.cryurl;
		this.isFrontSprite = isFrontSprite;
		this.applyFarSideScale(this.sp);
	}
	private static indigoAssetCache = new Map<string, Promise<boolean>>();
	private applyFarSideScale(sp: SpriteData) {
		if (this.scene.mod !== 'gen9indigostarstorm' || !this.isFrontSprite) return;
		sp.w = Math.round(sp.w * FAR_SIDE_POKEMON_SCALE);
		sp.h = Math.round(sp.h * FAR_SIDE_POKEMON_SCALE);
		if (sp.y !== undefined) sp.y = Math.round(sp.y * FAR_SIDE_POKEMON_SCALE);
	}
	private setSpriteData(sp: SpriteData) {
		this.applyFarSideScale(sp);
		this.sp = sp;
		const $el = this.isSubActive ? this.$sub! : this.$el;
		if (!$el) return;
		$el.attr('src', sp.url!);
		$el.css('object-fit', sp.url?.includes('/indigostarstorm-anim/') ? 'contain' : '');
		const el = $el[0] as HTMLImageElement;
		el.dataset.fallbacks = (sp.fallbackUrls || []).join('|');
		if (sp.fallbackUrls?.length) el.setAttribute('onerror', 'Dex.spriteNext(this)');
		else el.removeAttribute('onerror');
	}
	private updateIndigoFrameSize(pokemon: Pokemon, sp: SpriteData) {
		if (this.scene.mod !== 'gen9indigostarstorm') return;
		if (!sp.url?.includes('/indigostarstorm-anim/')) return;
		const $el = this.isSubActive ? this.$sub! : this.$el;
		if (!$el) return;
		$el.css('object-fit', 'contain');
		const expectedSrc = sp.url;
		const applyNaturalSize = () => {
			const el = $el[0] as HTMLImageElement;
			const currentEl = this.isSubActive ? this.$sub?.[0] : this.$el[0];
			if (this.sp !== sp || currentEl !== el) return;
			if (el.getAttribute('src') !== expectedSrc || !el.src.includes('/indigostarstorm-anim/')) return;
			if (!el.naturalWidth || !el.naturalHeight) return;
			const baseHeightm = pokemon.getSpecies().heightm || 0;
			if (!baseHeightm) return;
			const tinySpecies = baseHeightm < 0.5;
			const sizeInfo = (window as any).BattleIndigoSizePlan?.[String(pokemon.getSpecies().num)];
			const planScale = sizeInfo?.scale;
			let sizeModifier = 1;
			if (tinySpecies && typeof planScale === 'number') { sizeModifier = 1 / Math.max(0.75, Math.min(1.25, planScale)); }
			const referenceHeight = 96 * baseHeightm / 1.6674 * sizeModifier;
			const farSideScale = this.isFrontSprite ? FAR_SIDE_POKEMON_SCALE : 1;
			sp.w = Math.max(1, Math.round(referenceHeight * el.naturalWidth / el.naturalHeight * farSideScale));
			sp.h = Math.max(1, Math.round(referenceHeight * farSideScale));
			sp.pixelated = false;
			const opacity = parseFloat($el.css('opacity') || '1');
			$el.css(this.scene.pos({ x: this.x, y: this.y, z: this.z, scale: this.heightScale, opacity: Number.isFinite(opacity) ? opacity : 1, }, sp));
		};
		const el = $el[0] as HTMLImageElement;
		$el.off('load.indigo-size');
		const onLoad = () => {
			if ($el.queue('fx').length) {
				$el.promise('fx').done(applyNaturalSize);
				return;
			}
			applyNaturalSize();
		};
		$el.on('load.indigo-size', onLoad);
		if (el.complete) onLoad();
	}
	protected animIdleTransition(from: 'ground' | 'air', to: 'ground' | 'air', instant?: boolean) {
		// Reserved for future ground-air and air-ground idle transition assets.
	}
	private indigoAssetAvailable(url: string): Promise<boolean> {
		let result = PokemonSprite.indigoAssetCache.get(url);
		if (!result) {
			result = fetch(url, { cache: 'force-cache' }).then(response => response.ok).catch(() => false);
			PokemonSprite.indigoAssetCache.set(url, result);
		}
		return result;
	}
	updateAirborneIdle(pokemon: Pokemon, instant?: boolean) {
		if (this.scene.mod !== 'gen9indigostarstorm') return;
		const isAirborne = !pokemon.isGrounded();
		const sp = Dex.getSpriteData(pokemon, this.isFrontSprite, {
			gen: this.scene.gen,
			mod: this.scene.mod,
			airborne: isAirborne,
		});
		this.setSpriteData(sp);
		this.updateIndigoFrameSize(pokemon, sp);

		if (isAirborne && pokemon.hasVolatile('magnetrise' as ID) && this.airborneIdleBaseY !== null) {
			this.y = this.airborneIdleBaseY;
			this.airborneIdleBaseY = null;
		}
		if (isAirborne && this.airborneIdleActive === isAirborne &&
			!pokemon.hasVolatile('magnetrise' as ID) && this.airborneIdleBaseY === null &&
			this.magnetRiseBaseY === null) {
				this.airborneIdleCheck++;
				const check = this.airborneIdleCheck;
				void this.indigoAssetAvailable(sp.url!).then(available => {
					if (!available || check !== this.airborneIdleCheck || !this.airborneIdleActive) return;
					if (this.airborneIdleBaseY !== null || pokemon.hasVolatile('magnetrise' as ID)) return;
					this.airborneIdleBaseY = this.y;
					this.y += 30;
					this.anim({ scale: this.heightScale, time: instant ? 0 : 500 }, 'decel');
				});
			}
		if (this.airborneIdleActive === isAirborne) return;
		this.airborneIdleActive = isAirborne;
		this.airborneIdleCheck++;
		const check = this.airborneIdleCheck;
		if (isAirborne) {
			this.animIdleTransition('ground', 'air', instant);
			void this.indigoAssetAvailable(sp.url!).then(available => {
				if (!available || check !== this.airborneIdleCheck || !this.airborneIdleActive) return;
				if (pokemon.hasVolatile('magnetrise' as ID) || this.magnetRiseBaseY !== null) return;
				if (this.airborneIdleBaseY !== null) return;
				this.airborneIdleBaseY = this.y;
				this.y += 30;
				this.anim({ scale: this.heightScale, time: instant ? 0 : 500 }, 'decel');
			});
		} else {
			this.animIdleTransition('air', 'ground', instant);
			if (this.airborneIdleBaseY !== null) {
				this.y = this.airborneIdleBaseY;
				this.airborneIdleBaseY = null;
				this.anim({ scale: this.heightScale, time: instant ? 0 : 500 }, 'decel');
			}
		}
	}
	override destroy() {
		if (this.$el) this.$el.remove();
		this.$el = null!;
		if (this.$statbar) this.$statbar.remove();
		this.$statbar = null;
		if (this.$sub) this.$sub.remove();
		this.$sub = null;
		this.scene = null!;
	}
	override delay(time: number) {
		this.$el.delay(time);
		if (this.$sub) this.$sub.delay(time);
		return this;
	}
	override anim(end: ScenePos, transition?: string) {
		end = { x: this.x, y: this.y, z: this.z, scale: this.heightScale, opacity: 1, time: 500, ...end, };
		const [$el, sp] = (this.isSubActive ? [this.$sub!, this.subsp!] : [this.$el, this.sp]);
		$el.animate(this.scene.posT(end, sp, transition, this), end.time!);
		return this;
	}
	behindx(offset: number) { return this.x + (this.isFrontSprite ? 1 : -1) * offset; }
	behindy(offset: number) { return this.y + (this.isFrontSprite ? -1 : 1) * offset; }
	leftof(offset: number) { return this.x + (this.isFrontSprite ? 1 : -1) * offset; }
	behind(offset: number) { return this.z + (this.isFrontSprite ? 1 : -1) * offset; }
	removeTransform() {
		if (!this.scene.animating) return;
		if (!this.oldsp) return;
		let sp = this.oldsp;
		this.cryurl = sp.cryurl;
		this.sp = sp;
		this.oldsp = null;
		const $el = this.isSubActive ? this.$sub! : this.$el;
		$el.attr('src', sp.url!);
		const el = $el[0] as HTMLImageElement;
		el.dataset.fallbacks = (sp.fallbackUrls || []).join('|');
		if (sp.fallbackUrls?.length) el.setAttribute('onerror', 'Dex.spriteNext(this)');
		else el.removeAttribute('onerror');
		$el.css(this.scene.pos({ x: this.x, y: this.y, z: (this.isSubActive ? this.behind(30) : this.z), opacity: (this.$sub ? 0.3 : 1), }, sp));
	}
	// cloneSpecies (Shadow Clone) shows that species' own sprite in the "sub" role instead of the
	// generic Substitute doll - everything else about the fade/reveal is identical.
	animSub(instant?: boolean, noAnim?: boolean, cloneSpecies?: string) {
		if (!this.scene.animating) return;
		if (this.$sub) return;
		const subsp = Dex.getSpriteData(cloneSpecies || 'substitute', this.isFrontSprite, { gen: this.scene.gen, mod: this.scene.mod, });
		this.subsp = subsp;
		this.$sub = $('<img src="' + subsp.url + '" style="display:block;opacity:0;position:absolute"' + (subsp.pixelated ? ' class="pixelated"' : '') + ' />');
		this.scene.$spritesFront[+this.isFrontSprite].append(this.$sub);
		this.isSubActive = true;
		if (instant) {
			if (!noAnim) this.animReset();
			return;
		}
		this.$el.animate(this.scene.pos({ x: this.x, y: this.y, z: this.behind(30), opacity: 0.3, }, this.sp), 500);
		this.$sub.css(this.scene.pos({ x: this.x, y: this.y + 50, z: this.z, opacity: 0, }, subsp));
		this.$sub.animate(this.scene.pos({ x: this.x, y: this.y, z: this.z, }, subsp), 500);
		this.scene.waitFor(this.$sub);
	}
	animSubFade(instant?: boolean) {
		if (!this.$sub || !this.scene.animating) return;
		this.isSubActive = false;
		if (instant) {
			this.$sub.remove();
			this.$sub = null;
			this.animReset();
			return;
		}
		if (this.scene.timeOffset) {
			this.$el.delay(this.scene.timeOffset);
			this.$sub.delay(this.scene.timeOffset);
		}
		this.$sub.animate(this.scene.pos({ x: this.x, y: this.y - 50, z: this.z, opacity: 0, }, this.subsp!), 500);
		this.$sub = null;
		this.anim({ time: 500 });
		if (this.scene.animating) this.scene.waitFor(this.$el);
	}
	// Recolored, edge-distorted silhouette + wisps fade in over the real sprite; fades out 2x as fast.
	animShadowShield(instant?: boolean) {
		if (!this.scene.animating) return;
		if (this.$shadowShield) return;
		const silhouetteFilter = 'brightness(0) saturate(100%) invert(20%) sepia(45%) saturate(1500%) hue-rotate(230deg) brightness(70%) contrast(105%) url(#shadowshield-distortion) blur(0.6px)';
		this.$shadowShield = $('<img src="' + this.sp.url + '" style="display:block;opacity:0;position:absolute;filter:' + silhouetteFilter + ';"' + (this.sp.pixelated ? ' class="pixelated"' : '') + ' />');
		this.scene.$spritesFront[+this.isFrontSprite].append(this.$shadowShield);
		const wisps = buildDustWisps(12, 'dustwisp-shadowshield', 10, 20, 14, 32, 2.4, 3.8) +
			buildEdgeWisps(28, 'dustwisp-shadowshield-edge', 6, 12, 6, 14, 1.6, 2.6);
		const rawHTML = `<div class="pokemoneffect-shadowshield" style="display:none;position:absolute">${wisps}</div>`;
		const wispSprite = new Sprite({ rawHTML, w: 96, h: 96, }, { display: 'block', x: this.x, y: this.y, z: this.behind(-5), xscale: 1, yscale: 1, opacity: 0.01, }, this.scene);
		this.scene.$spritesFront[+this.isFrontSprite].append(wispSprite.$el);
		this.shadowShieldWisp = wispSprite;
		if (instant) {
			this.$shadowShield.css(this.scene.pos({ x: this.x, y: this.y, z: this.z, opacity: 1, }, this.sp));
			this.$el.css('opacity', 0);
			wispSprite.$el.css({ display: 'block', opacity: 1, });
			return;
		}
		this.$shadowShield.css(this.scene.pos({ x: this.x, y: this.y, z: this.z, opacity: 0, }, this.sp));
		this.$shadowShield.animate(this.scene.pos({ x: this.x, y: this.y, z: this.z, opacity: 1, }, this.sp), 600);
		this.$el.animate({ opacity: 0, }, 600);
		wispSprite.anim({ opacity: 1, time: 600, });
		this.scene.waitFor(this.$shadowShield);
	}
	animShadowShieldFade(instant?: boolean) {
		if (!this.$shadowShield) return;
		const $shield = this.$shadowShield;
		const wisp = this.shadowShieldWisp;
		this.$shadowShield = null;
		this.shadowShieldWisp = null;
		if (instant || !this.scene.animating) {
			$shield.remove();
			this.$el.css('opacity', 1);
			if (wisp) wisp.destroy();
			return;
		}
		// Half the fade-in duration - breaking the shield fades it out twice as fast.
		$shield.animate({ opacity: 0, }, 300, () => { $shield.remove(); });
		this.$el.animate({ opacity: 1, }, 300);
		if (wisp) {
			wisp.anim({ opacity: 0, time: 300, });
			setTimeout(() => { wisp.destroy(); }, 300);
		}
	}
	beforeMove() {
		if (!this.scene.animating) return false;
		if (!this.isSubActive) return false;
		this.isSubActive = false;
		this.anim({ time: 300 });
		this.$sub!.animate(this.scene.pos({ x: this.leftof(-50), y: this.y, z: this.z, opacity: 0.5, }, this.subsp!), 300);
		for (const side of this.scene.battle.sides) { for (const active of side.active) { if (active && active.sprite !== this) { active.sprite.delay(300); } } }
		this.scene.wait(300);
		this.scene.waitFor(this.$el);
		return true;
	}
	afterMove() {
		if (!this.scene.animating) return false;
		if (!this.$sub || this.isSubActive) return false;
		this.isSubActive = true;
		this.$sub.delay(300);
		this.$el.add(this.$sub).promise().done(() => {
			if (!this.$sub || !this.$el) return;
			this.$el.animate(this.scene.pos({ x: this.x, y: this.y, z: this.behind(30), opacity: 0.3, }, this.sp), 300);
			this.anim({ time: 300 });
		});
		return false;
	}
	removeSub() {
		if (!this.$sub) return;
		this.isSubActive = false;
		if (!this.scene.animating) { this.$sub.remove(); } 
		else {
			const $sub = this.$sub;
			$sub.animate({ opacity: 0, },  () => { $sub.remove(); });
		}
		this.$sub = null;
	}
	reset(pokemon: Pokemon) {
		this.clearEffects();
		if (pokemon.volatiles.formechange || pokemon.volatiles.terastallize) {
			if (!this.oldsp) this.oldsp = this.sp;
			this.sp = Dex.getSpriteData(pokemon, this.isFrontSprite, { gen: this.scene.gen, mod: this.scene.mod, });
		} else if (this.oldsp) {
			this.sp = this.oldsp;
			this.oldsp = null;
		}
		// I can rant for ages about how jQuery sucks, necessitating this function
		// The short version is: after calling elem.finish() on an animating element, there appear to be a grand total of zero ways to hide it afterwards. I've tried `elem.css('display', 'none')`, `elem.hide()`,
		// `elem.hide(1)`, `elem.hide(1000)`, `elem.css('opacity', 0)`,
		// `elem.animate({opacity: 0}, 1000)`.
		// They literally all do nothing, and the element retains a style attribute containing `display: inline-block` and `opacity: 1`
		// Only forcibly removing the element from the DOM actually makes it disappear, so that's what we do.
		if (this.$el) {
			this.$el.stop(true, false);
			this.$el.remove();
			const fallbackAttr = this.sp.fallbackUrls?.length ? ` data-fallbacks="${this.sp.fallbackUrls.join('|')}" onerror="Dex.spriteNext(this)"` : '';
			const $newEl = $(`<img src="${this.sp.url!}" style="display:none;position:absolute"${this.sp.pixelated ? ' class="pixelated"' : ''}${fallbackAttr} />`);
			this.$el = $newEl;
		}
		if (!pokemon.isActive()) {
			if (this.$statbar) {
				this.$statbar.remove();
				this.$statbar = null;
			}
			return;
		}
		if (this.$el) this.scene.$sprites[+this.isFrontSprite].append(this.$el);
		this.recalculatePos(pokemon.slot);
		// Hold Down pins the user next to its target for the rest of the hold purely by not animating it back 
		// Sprite resets would send it back to the original position, so we anchor it here until the hold ends
		if (pokemon.holdDownTarget?.sprite && pokemon.volatiles['holddown']) {
			this.x = pokemon.holdDownTarget.sprite.x;
			this.y = pokemon.holdDownTarget.sprite.y;
			this.z = pokemon.holdDownTarget.sprite.behind(-30);
		}
		this.resetStatbar(pokemon);
		this.$el.css(this.scene.pos({ display: 'block', x: this.x, y: this.y, z: this.z, }, this.sp));
		for (const id in pokemon.volatiles) this.addEffect(id as ID, true);
		for (const id in pokemon.turnstatuses) this.addEffect(id as ID, true);
		for (const id in pokemon.movestatuses) this.addEffect(id as ID, true);
		this.updateAirborneIdle(pokemon, true);
	}
	animReset() {
		if (!this.scene.animating) return;
		if (this.$sub) {
			this.isSubActive = true;
			this.$el.stop(true, false);
			this.$sub.stop(true, false);
			this.$el.css(this.scene.pos({ x: this.x, y: this.y, z: this.behind(30), opacity: 0.3, scale: this.heightScale, }, this.sp));
			this.$sub.css(this.scene.pos({ x: this.x, y: this.y, z: this.z, }, this.subsp!));
		} else {
			this.$el.stop(true, false);
			this.$el.css(this.scene.pos({ x: this.x, y: this.y, z: this.z, scale: this.heightScale, }, this.sp));
		}
	}
	updateHeightScale(pokemon: Pokemon) {
		const baseHeightm = pokemon.getSpecies().heightm || 0;
		const currentHeightm = pokemon.currentHeightm;
		const newScale = (baseHeightm && currentHeightm) ? currentHeightm / baseHeightm : 1;
		if (newScale === this.heightScale) return;
		this.heightScale = newScale;
		if (!this.scene.animating) return;
		// queue:false so this runs alongside whatever hit animation is already playing on $el,
		// instead of waiting behind it in jQuery's default fx queue.
		const end = { x: this.x, y: this.y, z: this.z, scale: newScale, opacity: 1, time: 400 };
		const [$el, sp] = (this.isSubActive ? [this.$sub!, this.subsp!] : [this.$el, this.sp]);
		$el.animate(this.scene.posT(end, sp, undefined, this), { duration: end.time, queue: false });
	}
	recalculatePos(slot: number) {
		let moreActive = this.scene.activeCount - 1;
		let statbarOffset = 0;
		const isFFA = this.scene.battle.gameType === 'freeforall';
		if (isFFA) { // create a gap between Pokemon on the same "side" as a distinction between FFA and Multi battles
			moreActive++;
			if (slot) slot++;
		}
		if (this.scene.gen <= 4 && moreActive) {
			this.x = (slot - 0.52) * (this.isFrontSprite ? 1 : -1) * -55;
			this.y = (this.isFrontSprite ? 1 : -1) + 1;
			if (this.isFrontSprite) statbarOffset = 30 * slot;
			if (!this.isFrontSprite) statbarOffset = -28 * slot;
		} else {
			switch (moreActive) {
			case 0:
				this.x = 0;
				break;
			case 1:
				if (this.sp.pixelated) { this.x = (slot * -100 + 18) * (this.isFrontSprite ? 1 : -1); } 
				else { this.x = (slot * -75 + 18) * (this.isFrontSprite ? 1 : -1); }
				break;
			case 2:
				this.x = (slot * -70 + 20) * (this.isFrontSprite ? 1 : -1);
				break;
			}
			this.y = this.isFrontSprite ? slot * 7 : slot * -10;
			// Right-side slots:
			//   opponent/front sprites -> slot 0
			//   your/back sprites      -> slot 1
			if (moreActive === 1) {
				const isRightSide = (this.isFrontSprite && slot === 0) || (!this.isFrontSprite && slot === 1);
				if (isRightSide) {
					this.y -= 10; 
					this.x += 12; 
				}
			}
			if (moreActive === 1 && this.scene.activeCount === 2 && !isFFA && this.scene.gen > 4) {
				// Expand each side around its own center, then center the four-slot group.
				const frontTeamCenter = this.sp.pixelated ? -26 : -13.5;
				const backTeamCenter = this.sp.pixelated ? 38 : 25.5;
				const teamCenter = this.isFrontSprite ? frontTeamCenter : backTeamCenter;
				const groupCenter = (frontTeamCenter + backTeamCenter) / 2;
				this.x = teamCenter + (this.x - teamCenter) * 1.2 - groupCenter;

				const positionScale = this.scene.gen === 5 ?
					2 - (this.z / 200) :
					1.5 - 0.5 * (this.z / 200);
				// Move both sides outward by 10% each to increase their vertical separation by 20%.
				const sideSpacing = 11 / positionScale;
				this.y += this.isFrontSprite ? sideSpacing : -sideSpacing;
				// Center the visible four-sprite group in the battlefield.
				this.x += 56 / positionScale;
				this.y -= 57 / positionScale;
				if (slot === 1) {
					const partnerSpacing = ((this.sp.pixelated ? 100 : 75) + 12) * 1.2;
					this.x += (this.isFrontSprite ? -1 : 1) * partnerSpacing * 0.25;
					this.y -= 10 / positionScale;
				}
			}
			if (this.isFrontSprite) statbarOffset = 17 * slot;
			if (this.isFrontSprite && !moreActive && this.sp.pixelated) statbarOffset = 15;
			if (!this.isFrontSprite) statbarOffset = -7 * slot;
			if (this.isFrontSprite && moreActive === 2) statbarOffset = 14 * slot - 10;
		}
		if (this.scene.gen <= 2) { statbarOffset += this.isFrontSprite ? 20 : 1; } 
		else if (this.scene.gen <= 3) { statbarOffset += this.isFrontSprite ? 30 : 5; } 
		else if (this.scene.gen !== 5) { statbarOffset += this.isFrontSprite ? 30 : 20; }
		let pos = this.scene.pos({ x: this.x, y: this.y, z: this.z, }, { w: 0, h: 96, });
		pos.top += 40;
		this.left = pos.left;
		this.top = pos.top;
		this.statbarLeft = pos.left - 80;
		this.statbarTop = pos.top - 73 - statbarOffset;
		if (this.statbarTop < -4) this.statbarTop = -4;
		if (moreActive) { // make sure element is in the right z-order
			if (!!slot === this.isFrontSprite) { this.$el.prependTo(this.$el.parent()); } 
			else { this.$el.appendTo(this.$el.parent()); }
		}
	}
	animSummon(pokemon: Pokemon, slot: number, instant?: boolean) {
		if (!this.scene.animating) return;
		this.scene.$sprites[+this.isFrontSprite].append(this.$el);
		this.recalculatePos(slot);
		if (this.scene.mod === 'gen9indigostarstorm' && !pokemon.isGrounded() &&
			!pokemon.hasVolatile('magnetrise' as ID) && this.airborneIdleBaseY === null) {
			this.airborneIdleBaseY = this.y;
			this.y += 30;
		}
		if (!instant) { this.$el.css(this.scene.pos({ display: 'block', x: this.x, y: this.y - 10, z: this.z, scale: 0, opacity: 0, }, this.sp)); }
		this.updateAirborneIdle(pokemon, instant);
		// 'z-index': (this.isFrontSprite ? 4-slot : 1+slot),
		if (instant) {
			this.$el.css('display', 'block');
			this.animReset();
			this.resetStatbar(pokemon);
			if (pokemon.hasVolatile('substitute' as ID)) this.animSub(true);
			return;
		}
		if (this.cryurl) { BattleSound.playEffect(this.cryurl); }
		this.$el.css(this.scene.pos({ display: 'block', x: this.x, y: this.y - 10, z: this.z, scale: 0, opacity: 0, }, this.sp));
		this.scene.showEffect('pokeball', { opacity: 0, x: this.x, y: this.y + 30, z: this.behind(50), scale: 0.7, }, { opacity: 1, x: this.x, y: this.y - 10, z: this.z, time: 300 / this.scene.acceleration, }, 'ballistic2', 'fade');
		if (this.scene.gen <= 4) { this.delay(this.scene.timeOffset + 300 / this.scene.acceleration).anim({ x: this.x, y: this.y, z: this.z, time: 400 / this.scene.acceleration, }); } 
		else { this.delay(this.scene.timeOffset + 300 / this.scene.acceleration).anim({ x: this.x, y: this.y + 30, z: this.z, time: 400 / this.scene.acceleration, }).anim({ x: this.x, y: this.y, z: this.z, time: 300 / this.scene.acceleration, }, 'accel'); }
		if (this.sp.shiny && this.scene.acceleration < 2) BattleOtherAnims.shiny.anim(this.scene, [this]);
		this.scene.waitFor(this.$el);
		if (pokemon.hasVolatile('substitute' as ID)) {
			this.animSub(true, true);
			this.$sub!.css(this.scene.pos({ x: this.x, y: this.y, z: this.z, }, this.subsp!));
			this.$el.animate(this.scene.pos({ x: this.x, y: this.y, z: this.behind(30), opacity: 0.3, }, this.sp), 300);
		}
		this.resetStatbar(pokemon, true);
		this.scene.updateSidebars();
		this.$statbar!.css({ display: 'block', left: this.statbarLeft, top: this.statbarTop + 20, opacity: 0, });
		this.$statbar!.delay(300 / this.scene.acceleration).animate({ top: this.statbarTop, opacity: 1, }, 400 / this.scene.acceleration);
		this.dogarsCheck(pokemon);
	}
	animDragIn(pokemon: Pokemon, slot: number) {
		if (!this.scene.animating) return;
		this.scene.$sprites[+this.isFrontSprite].append(this.$el);
		this.recalculatePos(slot);
		// 'z-index': (this.isFrontSprite ? 4-slot : 1+slot),
		this.$el.css(this.scene.pos({ display: 'block', x: this.leftof(-100), y: this.y, z: this.z, opacity: 0, }, this.sp));
		this.delay(300).anim({ x: this.x, y: this.y, z: this.z, time: 400, }, 'decel');
		if (!!this.scene.animating && this.sp.shiny) BattleOtherAnims.shiny.anim(this.scene, [this]);
		this.scene.waitFor(this.$el);
		this.scene.timeOffset = 700;
		this.resetStatbar(pokemon, true);
		this.scene.updateSidebars();
		this.$statbar!.css({ display: 'block', left: this.statbarLeft + (this.isFrontSprite ? -100 : 100), top: this.statbarTop, opacity: 0, });
		this.$statbar!.delay(300).animate({ left: this.statbarLeft, opacity: 1, }, 400);
		this.dogarsCheck(pokemon);
	}
	animDragOut(pokemon: Pokemon) {
		if (!this.scene.animating) return this.animUnsummon(pokemon, true);
		if (this.$sub) {
			this.isSubActive = false;
			const $sub = this.$sub;
			$sub.animate(this.scene.pos({ x: this.leftof(100), y: this.y, z: this.z, opacity: 0, time: 400, }, this.subsp!), () => { $sub.remove(); });
			this.$sub = null;
		}
		this.anim({ x: this.leftof(100), y: this.y, z: this.z, opacity: 0, time: 400, }, 'accel');
		this.updateStatbar(pokemon, true);
		let $statbar = this.$statbar;
		if ($statbar) {
			this.$statbar = null;
			$statbar.animate({ left: this.statbarLeft - (this.isFrontSprite ? -100 : 100), opacity: 0, }, 300 / this.scene.acceleration, () => { $statbar.remove(); });
		}
	}
	animUnsummon(pokemon: Pokemon, instant?: boolean) {
		this.removeSub();
		if (!this.scene.animating || instant) {
			this.$el.hide();
			if (this.$statbar) {
				this.$statbar.remove();
				this.$statbar = null;
			}
			return;
		}
		if (this.scene.gen <= 4) { this.anim({ x: this.x, y: this.y - 25, z: this.z, scale: 0, opacity: 0, time: 400 / this.scene.acceleration, }); } 
		else { this.anim({ x: this.x, y: this.y - 40, z: this.z, scale: 0, opacity: 0, time: 400 / this.scene.acceleration, }); }
		this.scene.showEffect('pokeball', { opacity: 1, x: this.x, y: this.y - 40, z: this.z, scale: 0.7, time: 300 / this.scene.acceleration, }, { opacity: 0, x: this.x, y: this.y, z: this.behind(50), time: 700 / this.scene.acceleration, }, 'ballistic2');
		if (this.scene.acceleration < 3) this.scene.wait(600 / this.scene.acceleration);
		this.updateStatbar(pokemon, true);
		let $statbar = this.$statbar;
		if ($statbar) {
			this.$statbar = null;
			$statbar.animate({ left: this.statbarLeft + (this.isFrontSprite ? 50 : -50), opacity: 0, }, 
			300 / this.scene.acceleration, () => { $statbar.remove(); });
		}
	}
	animFaint(pokemon: Pokemon) {
		this.removeSub();
		if (!this.scene.animating) {
			this.$el.remove();
			if (this.$statbar) {
				this.$statbar.remove();
				this.$statbar = null;
			}
			return;
		}
		this.updateStatbar(pokemon, false, true);
		this.scene.updateSidebars();
		if (this.cryurl) { BattleSound.playEffect(this.cryurl); }
		this.anim({ y: this.y - 80, opacity: 0, }, 'accel');
		this.scene.waitFor(this.$el);
		this.$el.promise().done(() => { this.$el.remove(); });
		let $statbar = this.$statbar;
		if ($statbar) {
			this.$statbar = null;
			$statbar.animate({ opacity: 0, }, 300, () => { $statbar.remove(); });
		}
	}
	/**
	 * @param pokemon
	 * @param useSpeciesAnim false = Transform the move or Imposter the ability
	 * @param isPermanent false = reverts on switch-out
	 */
	// PLACEHOLDER (custom forme shift animation scrapped for now: the Ride formes use the standard forme change animation). Un-comment this method, the FORMESHIFT_MS constant, skipTransformAnim and the case in battle.ts to bring it back.
	// /**
	//  * Indigo Starstorm forme shift (|-formeshift|POKEMON|FROM|TO|, sent by the server just before the |detailschange|): plays the one-shot
	//  * "Formeshift <from> to <to>" GIF of the Pokemon's CURRENT (starting) forme, e.g. sprites/indigostarstorm-anim/front/Formeshift ride to base/koraidon-ride_0-regular.gif.
	//  * <from> / <to> are the formes' ids, 'base' for a base forme. The |detailschange| that follows then swaps the new forme in WITHOUT the generic transform animation.
	//  * With no such GIF (or a non Indigo Starstorm sprite) nothing is skipped: the missing GIF falls back to the idle sprite, and the generic animation runs for a non Indigo Starstorm sprite.
	//  */
	// animFormeShift(pokemon: Pokemon, fromName: string, toName: string) {
	// if (!this.scene.animating || !pokemon.isActive()) return;
	// const sp = Dex.getSpriteData(pokemon, this.isFrontSprite, { gen: this.scene.gen, mod: this.scene.mod, });
	// const token = (name: string) => { const forme = Dex.species.get(name).forme; return forme ? toID(forme) : 'base'; };
	// if (!sp.url) return;
	// const url = sp.url.replace(/\/(front|back)\/Battle Idle(?: \(Airborne\))?\//, `/$1/Formeshift ${token(fromName)} to ${token(toName)}/`);
	// if (url === sp.url) return;
	// const fallbacks = [sp.url, ...(sp.fallbackUrls || [])].join('|');
	// // the query string makes the GIF start from its first frame every time
	// const $newEl = $('<img src="' + url + '?' + Date.now() + '" data-fallbacks="' + fallbacks + '" onerror="Dex.spriteNext(this)" style="display:block;position:absolute"' + (sp.pixelated ? ' class="pixelated"' : '') + ' />');
	// $newEl.css(this.scene.pos({ x: this.x, y: this.y, z: this.z, opacity: 1, }, sp));
	// this.$el.replaceWith($newEl);
	// this.$el = $newEl;
	// this.skipTransformAnim = true;
	// this.scene.wait(FORMESHIFT_MS);
	// }
	animTransform(pokemon: Pokemon, useSpeciesAnim?: boolean, isPermanent?: boolean) {
		if (!this.scene.animating && !isPermanent) return;
		let sp = Dex.getSpriteData(pokemon, this.isFrontSprite, { gen: this.scene.gen, mod: this.scene.mod, });
		this.applyFarSideScale(sp);
		let oldsp = this.sp;
		if (isPermanent) { this.oldsp = null; } 
		else if (!this.oldsp) { this.oldsp = oldsp; }
		this.sp = sp;
		this.cryurl = sp.cryurl;
		if (!this.scene.animating) return;
		let speciesid = toID(pokemon.getSpeciesForme());
		let doCry = false;
		let skipAnim = !pokemon.isActive();
		// PLACEHOLDER (custom forme shift animation scrapped for now: the Ride formes use the standard forme change animation). was: let skipAnim = !pokemon.isActive() || this.skipTransformAnim; this.skipTransformAnim = false;
		const scene = this.scene;
		if (useSpeciesAnim && !skipAnim) {
			if (speciesid === 'kyogreprimal') {
				BattleOtherAnims.primalalpha.anim(scene, [this]);
				doCry = true;
			} else if (speciesid === 'groudonprimal') {
				BattleOtherAnims.primalomega.anim(scene, [this]);
				doCry = true;
			} else if (speciesid === 'necrozmaultra') {
				BattleOtherAnims.ultraburst.anim(scene, [this]);
				doCry = true;
			} else if (speciesid === 'zygardecomplete') { BattleOtherAnims.powerconstruct.anim(scene, [this]); } 
			else if (speciesid === 'wishiwashischool' || speciesid === 'greninjaash') { BattleOtherAnims.schoolingin.anim(scene, [this]); } 
			else if (speciesid === 'wishiwashi') { BattleOtherAnims.schoolingout.anim(scene, [this]); } 
			else if (speciesid === 'mimikyubusted' || speciesid === 'feraligatrmegabusted' || speciesid === 'aegislash' || speciesid === 'aegislashblade') {} 
			else if (speciesid === 'palafinhero') { skipAnim = true; } 
			else {
				BattleOtherAnims.megaevo.anim(scene, [this]);
				doCry = true;
			}
		}
		// Constructing here gives us 300ms extra time to preload the new sprite
		const fallbackAttr = sp.fallbackUrls?.length ? ` data-fallbacks="${sp.fallbackUrls.join('|')}" onerror="Dex.spriteNext(this)"` : '';
		let $newEl = $('<img src="' + sp.url + '" style="display:block;opacity:0;position:absolute"' + (sp.pixelated ? ' class="pixelated"' : '') + fallbackAttr + ' />');
		$newEl.css(this.scene.pos({ x: this.x, y: this.y, z: this.z, yscale: 0, xscale: 0, opacity: 0, }, sp));
		if (skipAnim) {
			this.$el.replaceWith($newEl);
			this.$el = $newEl;
			this.animReset();
		} else {
			this.$el.animate(this.scene.pos({ x: this.x, y: this.y, z: this.z, yscale: 0, xscale: 0, opacity: 0.3, }, oldsp), 300, () => {
				if (this.cryurl && doCry) { BattleSound.playEffect(this.cryurl); }
				this.$el.replaceWith($newEl);
				this.$el = $newEl;
				this.sp = sp;
				this.updateIndigoFrameSize(pokemon, sp);
				this.$el.css(scene.pos({ x: this.x, y: this.y, z: this.z, yscale: 0, xscale: 0, opacity: 0, }, sp));
				this.$el.animate(scene.pos({ x: this.x, y: this.y, z: this.z, opacity: 1, }, sp), 300);
			});
			this.scene.wait(500);
		}
		this.scene.updateSidebars();
		if (isPermanent) { this.resetStatbar(pokemon); } 
		else { this.updateStatbar(pokemon); }
		this.updateAirborneIdle(pokemon, isPermanent);
	}
	pokeEffect(id: ID) { if (id === 'protect' || id === 'magiccoat' || id === 'guard' || id === 'mirrorshield') { this.effects[id][0].anim({ scale: 1.2, opacity: 1, time: 100, }).anim({ opacity: 0.4, time: 300, }); } }
	addEffect(id: ID, instant?: boolean) {
		if (id in this.effects) {
			this.pokeEffect(id);
			return;
		}
		const spriten = +this.isFrontSprite;
		if (id === 'substitute' || id === 'shedtail') { this.animSub(instant); }
		else if (id === 'shadowshielded') { this.animShadowShield(instant); }
		else if (id === 'leechseed') {
			const pos1 = { display: 'block', x: this.x - 30, y: this.y - 40,  z: this.z, scale: 0.2, opacity: 0.6, };
			const pos2 = { display: 'block', x: this.x + 40, y: this.y - 35, z: this.z, scale: 0.2, opacity: 0.6, };
			const pos3 = { display: 'block', x: this.x + 20, y: this.y - 25, z: this.z, scale: 0.2, opacity: 0.6, };
			const leechseed1 = new Sprite(BattleEffects.energyball, pos1, this.scene);
			const leechseed2 = new Sprite(BattleEffects.energyball, pos2, this.scene);
			const leechseed3 = new Sprite(BattleEffects.energyball, pos3, this.scene);
			this.scene.$spritesFront[spriten].append(leechseed1.$el);
			this.scene.$spritesFront[spriten].append(leechseed2.$el);
			this.scene.$spritesFront[spriten].append(leechseed3.$el);
			this.effects['leechseed'] = [leechseed1, leechseed2, leechseed3];
		} else if (id === 'protect' || id === 'magiccoat' || id === 'guard' || id === 'guardlv2' || id === 'mirrorshield') {
			const protectEffect = id === 'guard' || id === 'guardlv2' ? BattleEffects.guard : id === 'mirrorshield' ? BattleEffects.mirrorshield : BattleEffects.protect;
			const protect = new Sprite(protectEffect, { display: 'block', x: this.x, y: this.y, z: this.behind(-15), xscale: 1, yscale: 0, opacity: 0.1, }, this.scene);
			this.scene.$spritesFront[spriten].append(protect.$el);
			this.effects[id] = [protect];
			protect.anim({ opacity: 0.9, time: instant ? 0 : 400, }).anim({ opacity: 0.4, time: instant ? 0 : 300, });
		} else if (id === 'skyattack') {
			const concentrationWisps = buildDustWisps(14, '', 10, 16, 8, 14, 2.2, 3.2);
			const glints = buildDustGlints(7, 10, 80);
			const rawHTML = `<div class="pokemoneffect-skyattack" style="display:none;position:absolute">${concentrationWisps}${glints}</div>`;
			const skyattack = new Sprite({ rawHTML, w: 96, h: 96, }, { display: 'block', x: this.x, y: this.y, z: this.z, xscale: 1, yscale: 1, opacity: 0.01, }, this.scene);
			this.scene.$spritesFront[spriten].append(skyattack.$el);
			this.effects[id] = [skyattack];
			skyattack.anim({ opacity: 1, time: instant ? 0 : 400, });
		} else if (id === 'magnetrise') {
			const RISE = 30;
			this.magnetRiseBaseY = this.y;
			this.y += RISE;
			this.anim({ scale: this.heightScale, time: instant ? 0 : 500 }, 'decel');
			const rawHTML = `<div class="pokemoneffect-magnetrise" style="display:none;position:absolute">${buildMagnetRiseParticles(7, RISE + 6, RISE + 14)}</div>`;
			const magnetrise = new Sprite({ rawHTML, w: 96, h: 96, }, { display: 'block', x: this.leftof(-18), y: this.magnetRiseBaseY, z: this.z, xscale: 1, yscale: 1, opacity: 0.01, }, this.scene);
			this.scene.$spritesFront[spriten].append(magnetrise.$el);
			this.effects[id] = [magnetrise];
			magnetrise.anim({ opacity: 1, time: instant ? 0 : 400, });
		}
	}
	removeEffect(id: ID, instant?: boolean) {
		if (id === 'formechange') this.removeTransform();
		if (id === 'substitute') this.animSubFade(instant);
		if (id === 'shadowshielded') this.animShadowShieldFade(instant);
		if (id === 'magnetrise' && this.magnetRiseBaseY !== null) {
			this.y = this.magnetRiseBaseY;
			this.magnetRiseBaseY = null;
			this.anim({ scale: this.heightScale, time: instant ? 0 : 500 }, 'decel');
		}
		if (id === 'skyattack' && this.effects[id] && !instant) {
			const sprites = this.effects[id];
			for (const sprite of sprites) sprite.anim({ opacity: 0, time: 400 });
			setTimeout(() => { for (const sprite of sprites) sprite.destroy(); }, 400);
			delete this.effects[id];
			return;
		}
		if (id === 'magnetrise' && this.effects[id] && !instant) {
			const sprites = this.effects[id];
			for (const sprite of sprites) sprite.anim({ opacity: 0, time: 400 });
			setTimeout(() => { for (const sprite of sprites) sprite.destroy(); }, 400);
			delete this.effects[id];
			return;
		}
		if (this.effects[id]) {
			for (const sprite of this.effects[id]) sprite.destroy();
			delete this.effects[id];
		}
	}
	clearEffects() {
		for (const id in this.effects) this.removeEffect(id as ID, true);
		this.animSubFade(true);
		this.removeTransform();
	}
	dogarsCheck(pokemon: Pokemon) {
		if (pokemon.side.isFar) return;
		if (pokemon.speciesForme === 'Koffing' && (/dogars/i.exec(pokemon.name))) { this.scene.setBgm(-1); }
		else if (this.scene.bgmNum === -1) { this.scene.rollBgm(); }
	}
	//region Statbar
	getClassForPosition(slot: number) {
		// DOUBLES: Slot0 -> left / Slot1 -> Right
		// TRIPLES: slot0 -> left / Slot1 -> Center / Slot2 -> Right
		const position = [' leftstatbar', this.scene.activeCount === 3 ? ' centerstatbar' : ' rightstatbar', ' rightstatbar',];
		return position[slot];
	}
	getStatbarHTML(pokemon: Pokemon) {
		let buf = '<div class="statbar' + (this.isFrontSprite ? ' lstatbar' : ' rstatbar') + this.getClassForPosition(pokemon.slot) + '" style="display: none">';
		const ignoreNick = this.isFrontSprite && (this.scene.battle.ignoreOpponent || this.scene.battle.ignoreNicks);
		buf += `<strong>${BattleLog.escapeHTML(ignoreNick ? pokemon.speciesForme : pokemon.name)}`;
		const gender = pokemon.gender;
		if (gender === 'M' || gender === 'F') { buf += ` <img src="${Dex.fxPrefix}gender-${gender.toLowerCase()}.png" alt="${gender}" width="7" height="10" class="pixelated" />`; }
		buf += (pokemon.level === 100 ? `` : ` <small>L${pokemon.level}</small>`);
		let symbol = '';
		if (pokemon.speciesForme.includes('-Mega')) symbol = 'mega';
		else if (pokemon.speciesForme === 'Kyogre-Primal') symbol = 'alpha';
		else if (pokemon.speciesForme === 'Groudon-Primal') symbol = 'omega';
		if (symbol) { buf += ` <img src="${Dex.resourcePrefix}sprites/misc/${symbol}.png" alt="${symbol}" style="vertical-align:text-bottom;" />`; }
		if (pokemon.terastallized) { buf += ` <img src="${Dex.resourcePrefix}sprites/types/Tera${pokemon.terastallized}.png" alt="Tera-${pokemon.terastallized}" style="vertical-align:text-bottom;" height="16" width="16" />`; } 
		buf += `</strong><div class="hpbar"><div class="hptext"></div><div class="hptextborder"></div><div class="prevhp"><div class="hp"></div></div><div class="status"></div>`;
		buf += `</div>`;
		return buf;
	}
	resetStatbar(pokemon: Pokemon, startHidden?: boolean) {
		if (this.$statbar) {
			this.$statbar.remove();
			this.$statbar = null as any; // workaround for TS thinking $statbar is still null after `updateStatbar`
		}
		this.updateStatbar(pokemon, true);
		if (!startHidden && this.$statbar) { this.$statbar.css({ display: 'block', left: this.statbarLeft, top: this.statbarTop, opacity: 1, }); }
	}
	updateStatbarIfExists(pokemon: Pokemon, updatePrevhp?: boolean, updateHp?: boolean) { if (this.$statbar) { this.updateStatbar(pokemon, updatePrevhp, updateHp); } }
	updateStatbar(pokemon: Pokemon, updatePrevhp?: boolean, updateHp?: boolean) {
		if (!this.scene.animating) return;
		if (!pokemon.isActive()) {
			if (this.$statbar) this.$statbar.hide();
			return;
		}
		if (!this.$statbar) {
			this.$statbar = $(this.getStatbarHTML(pokemon));
			this.scene.$stat.append(this.$statbar);
			updatePrevhp = true;
		}
		let hpcolor;
		if (updatePrevhp || updateHp) {
			hpcolor = BattleScene.getHPColor(pokemon);
			let w = pokemon.hpWidth(150);
			let $hp = this.$statbar.find('.hp');
			$hp.css({ width: w, 'border-right-width': (w ? 1 : 0), });
			if (hpcolor === 'g') $hp.removeClass('hp-yellow hp-red');
			else if (hpcolor === 'y') $hp.removeClass('hp-red').addClass('hp-yellow');
			else $hp.addClass('hp-yellow hp-red');
			this.updateHPText(pokemon);
		}
		if (updatePrevhp) {
			let $prevhp = this.$statbar.find('.prevhp');
			$prevhp.css('width', pokemon.hpWidth(150) + 1);
			if (hpcolor === 'g') $prevhp.removeClass('prevhp-yellow prevhp-red');
			else if (hpcolor === 'y') $prevhp.removeClass('prevhp-red').addClass('prevhp-yellow');
			else $prevhp.addClass('prevhp-yellow prevhp-red');
		}
		let status = '';
		const STATUS_ICON_PATH = Dex.resourcePrefix + "sprites/status-is/";
		const statusIcons: {[k: string]: string} = {
  			brn: "Burn_IS.png",
  			psn: "Poison_IS.png",
  			tox: "Toxic_IS.png",
  			slp: "Sleep_IS.png",
  			par: "Paralysis_IS.png",
  			frz: "Frozen_IS.png",
  			aura: "Aura_IS.png",
  			bubbleblight: "Bubbleblight_IS.png",
  			dragonblight: "Dragonblight_IS.png",
  			drowsy: "Drowsy_IS.png",
  			fear: "Fear_IS.png",
  			frostbite: "Frostbite_IS.png",
		};
		if (pokemon.status && statusIcons[pokemon.status]) {
  			const file = statusIcons[pokemon.status];
  			status += `<img src="${STATUS_ICON_PATH}${file}" class="status-icon" alt="${pokemon.status}" /> `;
		}
		if (pokemon.terastallized) { status += `<img src="${Dex.resourcePrefix}sprites/types/${encodeURIComponent(pokemon.terastallized)}.png" alt="${pokemon.terastallized}" class="pixelated" /> `; } 
		else if (pokemon.volatiles.typechange && pokemon.volatiles.typechange[1]) {
			const types = pokemon.volatiles.typechange[1].split('/');
			for (const type of types) { status += '<img src="' + Dex.resourcePrefix + 'sprites/types/' + encodeURIComponent(type) + '.png" alt="' + type + '" class="pixelated" /> '; }
		}
		if (pokemon.volatiles.typeadd) {
			const type = pokemon.volatiles.typeadd[1];
			status += '+<img src="' + Dex.resourcePrefix + 'sprites/types/' + type + '.png" alt="' + type + '" class="pixelated" /> ';
		}
		for (const stat in pokemon.boosts) { if (pokemon.boosts[stat]) { status += '<span class="' + pokemon.getBoostType(stat as Dex.BoostStatName) + '">' + pokemon.getBoost(stat as Dex.BoostStatName) + '</span> '; } }
		for (let i in pokemon.volatiles) {
			if (i === 'needles' && pokemon.volatiles[i][2]) { status += `<span class="bad">Needles&nbsp;[${pokemon.volatiles[i][2]}]</span> `; } 
			else { status += PokemonSprite.getEffectTag(i); }
		}
		for (let i in pokemon.turnstatuses) {
			if (i === 'roost' && !pokemon.getTypeList().includes('Flying')) continue;
			status += PokemonSprite.getEffectTag(i);
		}
		for (let i in pokemon.movestatuses) { status += PokemonSprite.getEffectTag(i); }
		let statusbar = this.$statbar.find('.status');
		statusbar.html(status);
	}
	private static getEffectTag(id: string) {
		let effect = PokemonSprite.statusTable[id];
		if (typeof effect === 'string') return effect;
		if (effect === null) return (PokemonSprite.statusTable[id] = '');
		if (effect === undefined) {
			let label = `[[${id}]]`;
			if (Dex.species.get(id).exists) { label = Dex.species.get(id).name; } 
			else if (Dex.items.get(id).exists) { label = Dex.items.get(id).name; } 
			else if (Dex.moves.get(id).exists) { label = Dex.moves.get(id).name; } 
			else if (Dex.abilities.get(id).exists) { label = Dex.abilities.get(id).name; } 
			else if ((BattleNatures as any)[id.substr(0, 1).toUpperCase() + id.substr(1).toLowerCase()]) { label = id.substr(0, 1).toUpperCase() + id.substr(1).toLowerCase(); }
			effect = [label, 'neutral'];
		}
		return (PokemonSprite.statusTable[id] = `<span class="${effect[1]}">${effect[0].replace(/ /g, '&nbsp;')}</span> `);
	}
	updateHPText(pokemon: Pokemon) {
		if (!this.$statbar) return;
		let $hptext = this.$statbar.find('.hptext');
		let $hptextborder = this.$statbar.find('.hptextborder');
		if (pokemon.maxhp === 48 || this.scene.battle.hardcoreMode && pokemon.maxhp === 100) {
			$hptext.hide();
			$hptextborder.hide();
		} else if (this.scene.battle.hardcoreMode || this.scene.battle.reportExactHP) {
			$hptext.html(`${pokemon.hp}/`);
			$hptext.show();
			$hptextborder.show();
		} else {
			$hptext.html(`${pokemon.hpWidth(100)}%`);
			$hptext.show();
			$hptextborder.show();
		}
	}
}
// par: -webkit-filter:  sepia(100%) hue-rotate(373deg) saturate(592%);
//      -webkit-filter:  sepia(100%) hue-rotate(22deg) saturate(820%) brightness(29%);
// psn: -webkit-filter:  sepia(100%) hue-rotate(618deg) saturate(285%);
// brn: -webkit-filter:  sepia(100%) hue-rotate(311deg) saturate(469%);
// slp: -webkit-filter:  grayscale(100%);
// frz: -webkit-filter:  sepia(100%) hue-rotate(154deg) saturate(759%) brightness(23%);
Object.assign($.easing, {
	ballisticUp(x: number, t: number, b: number, c: number, d: number) { return -3 * x * x + 4 * x; },
	ballisticDown(x: number, t: number, b: number, c: number, d: number) {
		x = 1 - x;
		return 1 - (-3 * x * x + 4 * x);
	},
	quadUp(x: number, t: number, b: number, c: number, d: number) {
		x = 1 - x;
		return 1 - (x * x);
	},
	quadDown(x: number, t: number, b: number, c: number, d: number) { return x * x; },
});
//region image data
interface AnimData {
	anim(scene: BattleScene, args: PokemonSprite[]): void;
	prepareAnim?(scene: BattleScene, args: PokemonSprite[]): void;
	residualAnim?(scene: BattleScene, args: PokemonSprite[]): void;
}
export type AnimTable = { [k: string]: AnimData };
const BattleEffects: { [k: string]: SpriteData } = {
	wisp: { url: 'wisp.png', w: 100, h: 100, },
	poisonwisp: { url: 'poisonwisp.png', w: 100, h: 100, },
	waterwisp: { url: 'waterwisp.png', w: 100, h: 100, },
	mudwisp: { url: 'mudwisp.png', w: 100, h: 100, },
	blackwisp: { url: 'blackwisp.png', w: 100, h: 100, },
	fireball: { url: 'fireball.png', w: 64, h: 64, },
	bluefireball: { url: 'bluefireball.png', w: 64, h: 64, },
	icicle: { url: 'icicle.png',  w: 80, h: 60, }, // http://opengameart.org/content/icicle-spell
	pinkicicle: { url: 'icicle-pink.png',  w: 80, h: 60, }, // http://opengameart.org/content/icicle-spell, recolored by Kalalokki
	lightning: { url: 'lightning.png',  w: 41, h: 229, }, // by Pokemon Showdown user SailorCosmos
	rocks: { url: 'rocks.png',  w: 100, h: 100, }, // Pokemon Online - Gilad
	rock1: { url: 'rock1.png',  w: 64, h: 80, }, // Pokemon Online - Gilad
	rock2: { url: 'rock2.png',  w: 66, h: 72, }, // Pokemon Online - Gilad
	rock3: { url: 'rock3.png',  w: 66, h: 72, }, // by Pokemon Showdown user SailorCosmos
	leaf1: { url: 'leaf1.png', w: 32, h: 26, },
	leaf2: { url: 'leaf2.png', w: 40, h: 26, },
	bone: { url: 'bone.png', w: 29, h: 29, },
	caltrop: { url: 'caltrop.png',  w: 80, h: 80, }, // by Pokemon Showdown user SailorCosmos
	greenmetal1: { url: 'greenmetal1.png',  w: 45, h: 45, }, // by Pokemon Showdown user Kalalokki
	greenmetal2: { url: 'greenmetal2.png',  w: 45, h: 45, }, // by Pokemon Showdown user Kalalokki
	poisoncaltrop: { url: 'poisoncaltrop.png',  w: 80, h: 80, }, // by Pokemon Showdown user SailorCosmos
	shadowball: { url: 'shadowball.png', w: 100, h: 100, },
	energyball: { url: 'energyball.png', w: 100, h: 100, },
	electroball: { url: 'electroball.png', w: 100, h: 100, },
	mistball: { url: 'mistball.png', w: 100, h: 100, },
	iceball: { url: 'iceball.png', w: 100, h: 100, },
	flareball: { url: 'flareball.png', w: 100, h: 100, },
	moon: { url: 'moon.png', w: 100, h: 100, }, // by Kalalokki
	pokeball: { url: 'pokeball.png', w: 24, h: 24, },
	fist: { url: 'fist.png', w: 55, h: 49, }, // by Pokemon Showdown user SailorCosmos
	fist1: { url: 'fist1.png', w: 49, h: 55, },
	foot: { url: 'foot.png', w: 50, h: 75, }, // by Pokemon Showdown user SailorCosmos
	topbite: { url: 'topbite.png', w: 108, h: 64, },
	bottombite: { url: 'bottombite.png', w: 108, h: 64, },
	web: { url: 'web.png', w: 120, h: 122, }, // by Pokemon Showdown user SailorCosmos
	leftclaw: { url: 'leftclaw.png', w: 44, h: 60, },
	rightclaw: { url: 'rightclaw.png', w: 44, h: 60, },
	leftslash: { url: 'leftslash.png', w: 57, h: 56, }, // by Pokemon Showdown user Modeling Clay
	rightslash: { url: 'rightslash.png', w: 57, h: 56, }, // by Pokemon Showdown user Modeling Clay
	leftchop: { url: 'leftchop.png', w: 100, h: 130, }, // by Pokemon Showdown user SailorCosmos
	rightchop: { url: 'rightchop.png', w: 100, h: 130, }, // by Pokemon Showdown user SailorCosmos
	angry: { url: 'angry.png', w: 30, h: 30, }, // by Pokemon Showdown user SailorCosmos
	heart: { url: 'heart.png', w: 30, h: 30, }, // by Pokemon Showdown user SailorCosmos
	pointer: { url: 'pointer.png', w: 100, h: 100, }, // by Pokemon Showdown user SailorCosmos
	sword: { url: 'sword.png', w: 48, h: 100, }, // by Pokemon Showdown user SailorCosmos
	impact: { url: 'impact.png', w: 127, h: 119, }, // by Pokemon Showdown user SailorCosmos
	stare: { url: 'stare.png', w: 100, h: 35, },
	shine: { url: 'shine.png', w: 127, h: 119, }, // by Smogon user Jajoken
	feather: { url: 'feather.png', w: 100, h: 38, }, // Ripped from http://www.clker.com/clipart-black-and-white-feather.html
	shell: { url: 'shell.png', w: 100, h: 91.5, }, // by Smogon user Jajoken
	petal: { url: 'petal.png', w: 60, h: 60, }, // by Smogon user Jajoken
	gear: { url: 'gear.png',  w: 100, h: 100, }, // by Smogon user Jajoken
	alpha: { url: 'alpha.png', w: 80, h: 80, }, // Ripped from Pokemon Global Link
	omega: { url: 'omega.png',  w: 80, h: 80, }, // Ripped from Pokemon Global Link
	rainbow: { url: 'rainbow.png', w: 128, h: 128, },
	zsymbol: { url: 'z-symbol.png', w: 150, h: 100, }, // From http://froggybutt.deviantart.com/art/Pokemon-Z-Move-symbol-633125033
	ultra: { url: 'ultra.png',  w: 113, h: 165, }, // by Pokemon Showdown user Modeling Clay
	hitmark: { url: 'hitmarker.png',  w: 100, h: 100, }, // by Pokemon Showdown user Ridaz
	protect: { rawHTML: '<div class="turnstatus-protect" style="display:none;position:absolute" />', w: 100, h: 70, },
	guard: { rawHTML: '<div class="turnstatus-guard" style="display:none;position:absolute" />', w: 100, h: 70, },
	guardlv2: { rawHTML: '<div class="turnstatus-guard" style="display:none;position:absolute" />', w: 100, h: 70, },
	mirrorshield: { rawHTML: '<div class="turnstatus-mirrorshield" style="display:none;position:absolute" />', w: 100, h: 70, },
	auroraveil: { rawHTML: '<div class="sidecondition-auroraveil" style="display:none;position:absolute" />', w: 100, h: 50, },
	reflect: { rawHTML: '<div class="sidecondition-reflect" style="display:none;position:absolute" />', w: 100, h: 50, },
	safeguard: { rawHTML: '<div class="sidecondition-safeguard" style="display:none;position:absolute" />', w: 100, h: 50, },
	lightscreen: { rawHTML: '<div class="sidecondition-lightscreen" style="display:none;position:absolute" />', w: 100, h: 50, },
	mist: { rawHTML: '<div class="sidecondition-mist" style="display:none;position:absolute" />', w: 100, h: 50,  },
	// magicdust/silverdust are deliberately NOT here - they're built at runtime in
	// addSideCondition() instead, since their rawHTML needs Dex.fxPrefix (for wisp.png)
	// interpolated in, and this table is populated before Dex is guaranteed ready.
};
(() => {
	if (!window.Dex || !Dex.resourcePrefix) return;
	for (const id in BattleEffects) {
		if (!BattleEffects[id].url) continue;
		BattleEffects[id].url = Dex.fxPrefix + BattleEffects[id].url;
	}
})();
//region Battle Backgrounds
const BattleBackdropsThree = [
	'bg-gen3.png',
	'bg-gen3-cave.png',
	'bg-gen3-ocean.png',
	'bg-gen3-sand.png',
	'bg-gen3-forest.png',
	'bg-gen3-arena.png',
];
const BattleBackdropsFour = [
	'bg-gen4.png',
	'bg-gen4-cave.png',
	'bg-gen4-snow.png',
	'bg-gen4-indoors.png',
	'bg-gen4-water.png',
];
const BattleBackdropsFive = [
	'bg-beach.png',
	'bg-beachshore.png',
	'bg-desert.png',
	'bg-meadow.png',
	'bg-thunderplains.png',
	'bg-city.png',
	'bg-earthycave.png',
	'bg-mountain.png',
	'bg-volcanocave.png',
	'bg-dampcave.png',
	'bg-forest.png',
	'bg-river.png',
	'bg-deepsea.png',
	'bg-icecave.png',
	'bg-route.png',
];
const BattleBackdrops = [
	'bg-aquacordetown.jpg',
	'bg-beach.jpg',
	'bg-city.jpg',
	'bg-dampcave.jpg',
	'bg-darkbeach.jpg',
	'bg-darkcity.jpg',
	'bg-darkmeadow.jpg',
	'bg-deepsea.jpg',
	'bg-desert.jpg',
	'bg-earthycave.jpg',
	'bg-elite4drake.jpg',
	'bg-forest.jpg',
	'bg-icecave.jpg',
	'bg-leaderwallace.jpg',
	'bg-library.jpg',
	'bg-meadow.jpg',
	'bg-orasdesert.jpg',
	'bg-orassea.jpg',
	'bg-skypillar.jpg',
];
//region Other Animations
export const BattleOtherAnims: AnimTable = {
	hitmark: { 
		anim(scene, [attacker]) { 
			scene.showEffect('hitmark', 
			{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 0.5, opacity: 1, }, 
			{ opacity: 0.5, time: 250, }, 'linear', 'fade');
		},
	},
	attack: {
		anim(scene, [attacker, defender]) { 
			scene.showEffect('wisp', 
			{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 0.1, opacity: 1, }, 
			{ x: defender.x, y: defender.y, z: defender.behind(40), scale: 1, opacity: 0.5, }, 'linear');
		},
	},
	contactattack: { 
		anim(scene, [attacker, defender]) {
			attacker.anim({ x: defender.x, y: defender.y + 80, z: defender.behind(-30), time: 400, }, 'ballistic');
			attacker.anim({ x: defender.x, y: defender.y + 5, z: defender.z, time: 100, });
			attacker.anim({ time: 500, }, 'ballistic2Back');
			defender.delay(450);
			defender.anim({ z: defender.behind(20), time: 100, }, 'swing');
			defender.anim({ time: 300, }, 'swing');
			scene.wait(500);
		},
	},
	xattack: { 
		anim(scene, [attacker, defender]) { 
			scene.showEffect('wisp', 
			{ x: defender.x, y: defender.y, z: defender.z, scale: 0, opacity: 1, time: 400, }, 
			{ x: defender.leftof(-20), y: defender.y, z: defender.behind(20), scale: 3, opacity: 0, time: 700, }, 'linear');
			scene.showEffect('wisp', { x: defender.x, y: defender.y, z: defender.z, scale: 0, opacity: 1, time: 700, }, 
			{ x: defender.leftof(-20), y: defender.y, z: defender.behind(20), scale: 3, opacity: 0, time: 1000, }, 'linear');
			defender.delay(480);
			defender.anim({ z: defender.behind(20), time: 100, }, 'swing');
			defender.anim({ time: 200, }, 'swing');
			defender.anim({ z: defender.behind(20), time: 100, }, 'swing');
			defender.anim({ time: 300, }, 'swing');
			attacker.anim({ x: defender.leftof(-30), y: defender.y + 80, z: defender.behind(-30), time: 400, }, 'ballistic');
			attacker.anim({ x: defender.leftof(30), y: defender.y + 5, z: defender.z, time: 100, });
			attacker.anim({ x: defender.leftof(30), y: defender.y + 80, z: defender.behind(-30), time: 200, }, 'ballisticUp');
			attacker.anim({ x: defender.leftof(-30), y: defender.y + 5, z: defender.z, time: 100, });
			attacker.anim({ time: 500, }, 'ballistic2Back');
		},
	},
	slashattack: {
		anim(scene, [attacker, defender]) {
			attacker.anim({ x: defender.x, y: defender.y + 80, z: defender.behind(-30), time: 400, }, 'ballistic');
			attacker.anim({ x: defender.x, y: defender.y + 5, z: defender.z, time: 100, });
			attacker.anim({ time: 500, }, 'ballistic2Back');
			defender.delay(450);
			defender.anim({ z: defender.behind(20), time: 100, }, 'swing');
			defender.anim({ time: 300, }, 'swing');
			scene.showEffect('rightslash', { x: defender.x, y: defender.y, z: defender.z, scale: 1, opacity: 1, time: 500, }, { scale: 3, opacity: 0, time: 800, },  'linear', 'fade');
		},
	},
	clawattack: {
		anim(scene, [attacker, defender]) {
			attacker.anim({ x: defender.leftof(-30), y: defender.y + 80, z: defender.behind(-30), time: 400, }, 'ballistic');
			attacker.anim({ x: defender.leftof(30), y: defender.y + 5, z: defender.z, time: 100, });
			attacker.anim({ x: defender.leftof(30), y: defender.y + 80, z: defender.behind(-30), time: 200, }, 'ballisticUp');
			attacker.anim({ x: defender.leftof(-30),y: defender.y + 5, z: defender.z, time: 100, });
			attacker.anim({ time: 500, }, 'ballistic2Back');
			defender.delay(450);
			defender.anim({ z: defender.behind(20), time: 100, }, 'swing');
			defender.anim({ time: 200, }, 'swing');
			defender.anim({ z: defender.behind(20), time: 100, }, 'swing');
			defender.anim({ time: 300, }, 'swing');
			scene.showEffect('leftclaw', 
				{ x: defender.x - 20, y: defender.y + 20, z: defender.z, scale: 0, opacity: 1, time: 400, }, 
				{ x: defender.x - 20, y: defender.y + 20, z: defender.z, scale: 3, opacity: 0, time: 700, },
				'linear', 'fade');
			scene.showEffect('leftclaw', 
				{ x: defender.x - 20, y: defender.y - 20, z: defender.z, scale: 0, opacity: 1, time: 400, }, 
				{ x: defender.x - 20, y: defender.y - 20, z: defender.z, scale: 3, opacity: 0, time: 700, },
				'linear', 'fade');
			scene.showEffect('rightclaw', 
				{ x: defender.x + 20, y: defender.y + 20, z: defender.z, scale: 0, opacity: 1, time: 700, }, 
				{ x: defender.x + 20, y: defender.y + 20, z: defender.z, scale: 3, opacity: 0, time: 1000, },
			'linear', 'fade');
			scene.showEffect('rightclaw', 
				{ x: defender.x + 20, y: defender.y - 20, z: defender.z, scale: 0, opacity: 1, time: 700, }, 
				{ x: defender.x + 20, y: defender.y - 20, z: defender.z, scale: 3, opacity: 0, time: 1000, }, 
			'linear', 'fade');
		},
	},
	punchattack: {
		anim(scene, [attacker, defender]) {
			scene.showEffect('wisp', 
				{ x: defender.x, y: defender.y, z: defender.z, scale: 0, opacity: 1, time: 400, }, 
				{ x: defender.leftof(-20), y: defender.y, z: defender.behind(20), scale: 3, opacity: 0, time: 700, }, 
				'linear');
			scene.showEffect('wisp', 
				{ x: defender.x, y: defender.y, z: defender.z, scale: 0, opacity: 1, time: 500, }, 
				{ x: defender.leftof(-20), y: defender.y, z: defender.behind(20), scale: 3, opacity: 0, time: 800, }, 
				'linear');
			scene.showEffect('fist', 
				{ x: defender.x, y: defender.y, z: defender.z, scale: 1, opacity: 1, time: 400, }, 
				{ x: defender.leftof(-20), y: defender.y, z: defender.behind(20), scale: 2, opacity: 0, time: 800, }, 
				'linear');
			attacker.anim({ x: defender.leftof(20), y: defender.y, z: defender.behind(-20), time: 400, }, 'ballistic2Under');
			attacker.anim({ x: defender.x, y: defender.y, z: defender.z, time: 50, });
			attacker.anim({ time: 500, }, 'ballistic2');
			defender.delay(425);
			defender.anim({ x: defender.leftof(-15), y: defender.y, z: defender.behind(15), time: 50, }, 'swing');
			defender.anim({ time: 300, }, 'swing');
		},
	},
	bite: {
		anim(scene, [attacker, defender]) {
			scene.showEffect('topbite', 
				{ x: defender.x, y: defender.y + 50, z: defender.z, scale: 0.5, opacity: 0, time: 370, }, 
				{ x: defender.x, y: defender.y + 10, z: defender.z, scale: 0.5, opacity: 1, time: 500, }, 
				'linear', 'fade');
			scene.showEffect('bottombite', 
				{ x: defender.x, y: defender.y - 50, z: defender.z, scale: 0.5, opacity: 0, time: 370, }, 
				{ x: defender.x, y: defender.y - 10, z: defender.z, scale: 0.5, opacity: 1, time: 500, }, 
				'linear', 'fade');
		},
	},
	kick: {
		anim(scene, [attacker, defender]) {
			scene.showEffect('foot', 
				{ x: defender.x, y: defender.y, z: defender.z, scale: 1, opacity: 1, time: 400, },
				{ x: defender.x, y: defender.y - 20, z: defender.behind(15), scale: 2, opacity: 0, time: 800, }, 
				'linear');
		},
	},
	fastattack: {
		anim(scene, [attacker, defender]) {
			scene.showEffect('wisp', 
				{ x: defender.x, y: defender.y, z: defender.z, scale: 0, opacity: 0.5, time: 260, }, 
				{ scale: 2, opacity: 0, time: 560, }, 
				'linear');
			scene.showEffect('wisp', 
				{ x: defender.x, y: defender.y, z: defender.z, scale: 0, opacity: 0.5, time: 310, }, 
				{ scale: 2, opacity: 0, time: 610, }, 
				'linear');
			scene.showEffect(attacker.sp, 
				{ x: attacker.x, y: attacker.y, z: attacker.z, opacity: 0.3, time: 50, }, 
				{ x: defender.x, y: defender.y, z: defender.behind(70), time: 350, }, 
				'accel', 'fade');
			scene.showEffect(attacker.sp, 
				{ x: attacker.x, y: attacker.y, z: attacker.z, opacity: 0.3, time: 100, }, 
				{ x: defender.x, y: defender.y, z: defender.behind(70), time: 400, }, 
				'accel', 'fade');
			attacker.anim({ x: defender.x, y: defender.y, z: defender.behind(70), time: 300, opacity: 0.5, },  'accel');
			attacker.anim({ x: defender.x, y: defender.x, z: defender.behind(100), opacity: 0, time: 100, }, 'linear');
			attacker.anim({ x: attacker.x, y: attacker.y, z: attacker.behind(70), opacity: 0, time: 1, }, 'linear');
			attacker.anim({ opacity: 1, time: 500, }, 'decel');
			defender.delay(260);
			defender.anim({ z: defender.behind(30), time: 100, }, 'swing');
			defender.anim({ time: 300, }, 'swing');
		},
	},
	fastanimattack: {
		anim(scene, [attacker, defender]) {
			attacker.anim({ z: attacker.behind(-70), time: 50, opacity: 1, }, 'decel');
			attacker.anim({ opacity: 1, time: 150, }, 'accel');
			defender.anim({ z: defender.behind(30), time: 70, }, 'decel');
			defender.anim({ time: 170, }, 'accel');
		},
	},
	fastanimspecial: {
		anim(scene, [attacker, defender]) {
			scene.showEffect('shadowball', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 0.5, opacity: 0.8, time: 0, }, 
				{ x: defender.x, y: defender.y, z: defender.z, time: 100, }, 'decel');
			scene.showEffect('shadowball', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 0.5, opacity: 0.8, time: 70, }, 
				{ x: defender.x, y: defender.y, z: defender.z, time: 170, }, 'decel');
			defender.anim({ z: defender.behind(30), time: 70, }, 'decel');
			defender.anim({ time: 170, }, 'accel');
		},
	},
	fastanimself: {
		anim(scene, [attacker, defender]) {
			attacker.anim({ scale: 1.5, time: 50, }, 'decel');
			attacker.anim({ time: 170, }, 'accel');
		},
	},
	sneakattack: {
		anim(scene, [attacker, defender]) {
			attacker.anim({ x: attacker.leftof(-20), y: attacker.y, z: attacker.behind(-20), opacity: 0, time: 200, }, 'linear');
			attacker.anim({ x: defender.x, y: defender.y, z: defender.behind(-120), opacity: 0, time: 1, }, 'linear');
			attacker.anim({ x: defender.x, y: defender.y, z: defender.behind(40), opacity: 1, time: 250, }, 'linear');
			attacker.anim({ x: defender.x, y: defender.y, z: defender.behind(-5), opacity: 0, time: 300, }, 'linear');
			attacker.anim({ opacity: 0, time: 1, }, 'linear');
			attacker.anim({ time: 300, opacity: 1, }, 'linear');
			defender.delay(330);
			defender.anim({ z: defender.behind(20), time: 100, }, 'swing');
			defender.anim({ time: 300, }, 'swing');
		},
	},
	spinattack: {
		anim(scene, [attacker, defender]) {
			attacker.anim({ x: defender.x, y: defender.y + 60, z: defender.behind(-30), time: 400, }, 'ballistic2');
			attacker.anim({ x: defender.x, y: defender.y + 5, z: defender.z, time: 100, });
			attacker.anim({ time: 500, }, 'ballistic2');
			defender.delay(450);
			defender.anim({ z: defender.behind(20), time: 100, }, 'swing');
			defender.anim({ time: 300, }, 'swing');
			scene.wait(500);
		},
	},
	bound: {
		anim(scene, [attacker]) {
			scene.showEffect('iceball', 
				{ x: attacker.x, y: attacker.y + 15, z: attacker.z, scale: 0.7, xscale: 2, opacity: 0.3, time: 0, }, 
				{ scale: 0.4, xscale: 1, opacity: 0.1, time: 500, }, 
				'decel', 'fade');
			scene.showEffect('iceball', 
				{ x: attacker.x, y: attacker.y - 5, z: attacker.z, scale: 0.7, xscale: 2, opacity: 0.3, time: 50, }, 
				{ scale: 0.4, xscale: 1, opacity: 0.1, time: 550, }, 
				'decel', 'fade');
			scene.showEffect('iceball', 
				{ x: attacker.x, y: attacker.y - 20, z: attacker.z, scale: 0.7, xscale: 2, opacity: 0.3, time: 100, }, 
				{ scale: 0.4, xscale: 1, opacity: 0.1, time: 600, }, 
				'decel', 'fade');
			attacker.anim({ y: attacker.y + 15, z: attacker.behind(10), yscale: 1.3, time: 200, }, 'swing');
			attacker.anim({ time: 200, }, 'swing');
			attacker.delay(25);
			attacker.anim({ x: attacker.leftof(-10), y: attacker.y + 15, z: attacker.behind(5), yscale: 1.3,time: 200, }, 'swing');
			attacker.anim({ time: 200, }, 'swing');
		},
	},
	selfstatus: {
		anim(scene, [attacker]) {
			scene.showEffect('wisp', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 2, opacity: 0.2, time: 0, }, 
				{ scale: 0, opacity: 1, time: 300, }, 
				'linear');
			scene.showEffect('wisp', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 2, opacity: 0.2, time: 200, }, 
				{ scale: 0, opacity: 1, time: 500, }, 
				'linear');
		},
	},
	lightstatus: {
		anim(scene, [attacker]) {
			scene.showEffect('electroball', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 2, opacity: 0.1, time: 0, }, 
				{ scale: 0, opacity: 0.5, time: 600, }, 
				'linear');
		},
	},
	chargestatus: {
		anim(scene, [attacker]) {
			scene.showEffect('electroball', 
				{ x: attacker.x - 60, y: attacker.y + 40, z: attacker.z, scale: 0.7, opacity: 0.7, time: 0, }, 
				{ x: attacker.x, y: attacker.y, scale: 0.2, opacity: 0.2, time: 300, },
				'linear', 'fade');
			scene.showEffect('electroball', 
				{ x: attacker.x + 60, y: attacker.y - 5, z: attacker.z, scale: 0.7, opacity: 0.7, time: 100, }, 
				{ x: attacker.x, y: attacker.y, scale: 0.2, opacity: 0.2, time: 300, },
				 'linear', 'fade');
			scene.showEffect('electroball', 
				{ x: attacker.x - 30, y: attacker.y + 60, z: attacker.z, scale: 0.7, opacity: 0.7, time: 100, }, 
				{ x: attacker.x, y: attacker.y, scale: 0.2, opacity: 0.2, time: 400, },
				 'linear', 'fade');
			scene.showEffect('electroball', 
				{ x: attacker.x + 20, y: attacker.y - 50, z: attacker.z, scale: 0.7, opacity: 0.7, time: 100, }, 
				{ x: attacker.x, y: attacker.y, scale: 0.2, opacity: 0.2, time: 400, }, 
				'linear', 'fade');
			scene.showEffect('electroball', 
				{ x: attacker.x - 70, y: attacker.y - 50, z: attacker.z, scale: 0.7, opacity: 0.7, time: 200, }, 
				{ x: attacker.x,y: attacker.y, scale: 0.2, opacity: 0.2, time: 500, }, 
				'linear', 'fade');
		},
	},
	heal: {
		anim(scene, [attacker]) {
			scene.showEffect('iceball', 
				{ x: attacker.x + 30, y: attacker.y + 5, z: attacker.z, scale: 0.1, opacity: 0.7, time: 200, }, 
				{ x: attacker.x + 40, y: attacker.y + 10, opacity: 0, time: 600, }, 
				'accel');
			scene.showEffect('iceball', 
				{ x: attacker.x - 30, y: attacker.y - 10, z: attacker.z, scale: 0.1, opacity: 0.7, time: 300, }, 
				{ x: attacker.x - 40, y: attacker.y - 20, opacity: 0, time: 700, }, 
				'accel');
			scene.showEffect('iceball', 
				{ x: attacker.x + 15, y: attacker.y + 10, z: attacker.z, scale: 0.1, opacity: 0.7, time: 400, }, 
				{ x: attacker.x + 25, y: attacker.y + 20, opacity: 0, time: 800, }, 
				'accel');
			scene.showEffect('iceball', 
				{ x: attacker.x - 15, y: attacker.y - 30, z: attacker.z, scale: 0.1, opacity: 0.7, time: 500, }, 
				{ x: attacker.x - 25, y: attacker.y - 40, opacity: 0, time: 900, }, 
				'accel');
		},
	},
	shiny: {
		anim(scene, [attacker]) {
			scene.backgroundEffect('#000000', 800, 0.3, 100);
			scene.showEffect('shine', 
				{ x: attacker.x + 5, y: attacker.y + 20, z: attacker.z, scale: 0.1, opacity: 0.7, time: 450, }, 
				{ y: attacker.y + 35, opacity: 0, time: 675, }, 
				'decel');
			scene.showEffect('shine', 
				{ x: attacker.x + 15, y: attacker.y + 20, z: attacker.z, scale: 0.2, opacity: 0.7, time: 475, }, 
				{ x: attacker.x + 25, y: attacker.y + 30, opacity: 0, time: 700, }, 
				'decel');
			scene.showEffect('shine', 
				{ x: attacker.x - 15, y: attacker.y + 20, z: attacker.z, scale: 0.2, opacity: 0.7, time: 500, }, 
				{ x: attacker.x - 25, y: attacker.y + 30, opacity: 0, time: 725, }, 
				'decel');
			scene.showEffect('shine', 
				{ x: attacker.x - 20, y: attacker.y + 5, z: attacker.z, scale: 0.2, opacity: 0.7, time: 550, }, 
				{ x: attacker.x - 30, y: attacker.y - 5, opacity: 0, time: 775, }, 
				'decel');
			scene.showEffect('shine', 
				{ x: attacker.x + 15, y: attacker.y + 10, z: attacker.z, scale: 0.2, opacity: 0.7, time: 650, }, 
				{ x: attacker.x + 35, y: attacker.y - 5, opacity: 0, time: 875, }, 
				'decel');
			scene.showEffect('shine', 
				{ x: attacker.x + 5, y: attacker.y - 5, z: attacker.z, scale: 0.2, opacity: 0.7, time: 675, }, 
				{ y: attacker.y - 20, opacity: 0, time: 900, }, 
				'decel');
		},
	},
	flight: {
		anim(scene, [attacker, defender]) {
			attacker.anim({ x: attacker.leftof(-200), y: attacker.y + 80, z: attacker.z, opacity: 0, time: 350, }, 'accel');
			attacker.anim({ x: defender.leftof(-200), y: defender.y + 80, z: defender.z, time: 1, }, 'linear');
			attacker.anim({ x: defender.x, y: defender.y, z: defender.z, opacity: 1, time: 350, }, 'accel');
			scene.showEffect('wisp', 
				{ x: defender.x, y: defender.y, z: defender.z, scale: 0, opacity: 0.5, time: 700, },
				{ scale: 2, opacity: 0, time: 900, }, 
				'linear');
			attacker.anim({ x: defender.leftof(100), y: defender.y - 40, z: defender.z, opacity: 0, time: 175, });
			attacker.anim({ x: attacker.x, y: attacker.y + 40, z: attacker.behind(40), time: 1, });
			attacker.anim({ x: attacker.x, y: attacker.y, z: attacker.z, time: 250, }, 'decel');
			defender.delay(700);
			defender.anim({ z: defender.behind(20), time: 100, }, 'swing');
			defender.anim({ time: 300, }, 'swing');
		},
	},
	shake: {
		anim(scene, [attacker]) {
			attacker.anim({ x: attacker.x - 10, time: 200 });
			attacker.anim({ x: attacker.x + 10, time: 300 });
			attacker.anim({ x: attacker.x, time: 200 });
		},
	},
	dance: {
		anim(scene, [attacker]) {
			attacker.anim({ x: attacker.x - 10 });
			attacker.anim({ x: attacker.x + 10 });
			attacker.anim({ x: attacker.x });
		},
	},
	consume: {
		anim(scene, [defender]) {
			scene.showEffect('wisp', 
				{ x: defender.leftof(-25), y: defender.y + 40, z: defender.behind(-20), scale: 0.5, opacity: 1, }, 
				{ x: defender.leftof(-15), y: defender.y + 35, z: defender.z, scale: 0, opacity: 0.2, time: 500, }, 
				'swing', 'fade');
			defender.delay(400);
			defender.anim({ y: defender.y + 5, yscale: 1.1, time: 200, }, 'swing');
			defender.anim({ time: 200, }, 'swing');
			defender.anim({ y: defender.y + 5, yscale: 1.1, time: 200, }, 'swing');
			defender.anim({ time: 200, }, 'swing');
		},
	},
	leech: {
		anim(scene, [attacker, defender]) {
			scene.showEffect('energyball', 
				{ x: defender.x - 30, y: defender.y - 40, z: defender.z, scale: 0.2, opacity: 0.7, time: 0, }, 
				{ x: attacker.x, y: attacker.y, z: attacker.z, time: 500, opacity: 0.1, }, 
				'ballistic2', 'fade');
			scene.showEffect('energyball', 
				{ x: defender.x + 40, y: defender.y - 35, z: defender.z, scale: 0.2, opacity: 0.7, time: 50, }, 
				{ x: attacker.x, y: attacker.y, z: attacker.z, time: 550, opacity: 0.1, }, 'linear', 'fade');
			scene.showEffect('energyball', 
				{ x: defender.x + 20, y: defender.y - 25, z: defender.z, scale: 0.2, opacity: 0.7, time: 100, }, 
				{ x: attacker.x, y: attacker.y, z: attacker.z, time: 600, opacity: 0.1, }, 
				'ballistic2Under', 'fade');
		},
	},
	drain: {
		anim(scene, [attacker, defender]) {
			scene.showEffect('energyball', 
				{ x: defender.x, y: defender.y, z: defender.z, scale: 0.6, opacity: 0.6, time: 0, }, 
				{ x: attacker.x, y: attacker.y, z: attacker.z, time: 500,opacity: 0, }, 
				'ballistic2');
			scene.showEffect('energyball', 
				{ x: defender.x, y: defender.y, z: defender.z, scale: 0.6, opacity: 0.6, time: 50, }, 
				{ x: attacker.x, y: attacker.y, z: attacker.z, time: 550, opacity: 0, }, 
				'linear');
			scene.showEffect('energyball', 
				{ x: defender.x, y: defender.y, z: defender.z, scale: 0.6, opacity: 0.6, time: 100, }, 
				{ x: attacker.x, y: attacker.y, z: attacker.z, time: 600, opacity: 0, }, 
				'ballistic2Under');
		},
	},
	hydroshot: {
		anim(scene, [attacker, defender]) {
			scene.showEffect('waterwisp', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 0.4, opacity: 0.3, }, 
				{ x: defender.x + 10, y: defender.y + 5, z: defender.behind(30), scale: 1, opacity: 0.6, }, 
			'decel', 'explode');
			scene.showEffect('waterwisp', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 0.4, opacity: 0.3, time: 75, }, 
				{ x: defender.x - 10, y: defender.y - 5, z: defender.behind(30), scale: 1, opacity: 0.6, }, 
				'decel', 'explode');
			scene.showEffect('waterwisp', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 0.4, opacity: 0.3, time: 150, }, 
				{ x: defender.x, y: defender.y + 5, z: defender.behind(30), scale: 1, opacity: 0.6, }, 
				'decel', 'explode');
		},
	},
	sound: {
		anim(scene, [attacker]) {
			scene.showEffect('wisp', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 0, opacity: 0.7, time: 0, }, 
				{ z: attacker.behind(-50), scale: 5, opacity: 0, time: 400, }, 
				'linear');
			scene.showEffect('wisp', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 0, opacity: 0.7, time: 150, }, 
				{ z: attacker.behind(-50), scale: 5, opacity: 0, time: 600, }, 
				'linear');
			scene.showEffect('wisp', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 0, opacity: 0.7, time: 300, }, 
				{ z: attacker.behind(-50), scale: 5, opacity: 0, time: 800, }, 
				'linear');
		},
	},
	gravity: {
		anim(scene, [attacker]) {
			attacker.anim({ y: attacker.y - 20, yscale: 0.5, time: 300, }, 'decel');
			attacker.delay(200);
			attacker.anim({ time: 300, });
		},
	},
	futuresighthit: {
		anim(scene, [defender]) {
			scene.backgroundEffect('#AA44BB', 250, 0.6);
			scene.backgroundEffect('#AA44FF', 250, 0.6, 400);
			defender.anim({ scale: 1.2, time: 100, });
			defender.anim({ scale: 1, time: 100, });
			defender.anim({ scale: 1.4, time: 150, });
			defender.anim({ scale: 1, time: 150, });
			scene.wait(700);
		},
	},
	doomdesirehit: {
		anim(scene, [defender]) {
			scene.backgroundEffect('#ffffff', 600, 0.6);
			scene.showEffect('fireball', 
				{ x: defender.x + 40, y: defender.y, z: defender.z, scale: 0, opacity: 0.6, }, 
				{ scale: 6, opacity: 0, }, 
				'linear');
			scene.showEffect('fireball', 
				{ x: defender.x - 40, y: defender.y - 20, z: defender.z, scale: 0, opacity: 0.6, time: 150, }, 
				{ scale: 6, opacity: 0, }, 
				'linear');
			scene.showEffect('fireball', 
				{ x: defender.x + 10, y: defender.y + 20, z: defender.z, scale: 0, opacity: 0.6, time: 300, }, 
				{ scale: 6, opacity: 0, }, 
				'linear');
			defender.delay(100);
			defender.anim({ x: defender.x - 30, time: 75, });
			defender.anim({ x: defender.x + 30, time: 100, });
			defender.anim({ x: defender.x - 30, time: 100, });
			defender.anim({ x: defender.x + 30, time: 100, });
			defender.anim({ x: defender.x, time: 100, });
		},
	},
	itemoff: {
		anim(scene, [defender]) {
			scene.showEffect('pokeball', 
				{ x: defender.x, y: defender.y, z: defender.z, scale: 1, opacity: 1, }, 
				{ x: defender.x, y: defender.y + 40, z: defender.behind(70), opacity: 0, time: 400, }, 
				'ballistic2');
		},
	},
	anger: {
		anim(scene, [attacker]) {
			scene.showEffect('angry', 
				{ x: attacker.x + 20, y: attacker.y + 20, z: attacker.z, scale: 0.5, opacity: 0.5, time: 0, }, 
				{ scale: 1, opacity: 1, time: 300 }, 
				'ballistic2Under', 'fade');
			scene.showEffect('angry', 
				{ x: attacker.x - 20, y: attacker.y + 10, z: attacker.z, scale: 0.5, opacity: 0.5, time: 100, }, 
				{ scale: 1, opacity: 1, time: 400, }, 
				'ballistic2Under', 'fade');
			scene.showEffect('angry', 
				{ x: attacker.x, y: attacker.y + 40, z: attacker.z, scale: 0.5, opacity: 0.5, time: 200, }, 
				{ scale: 1, opacity: 1, time: 500,}, 
				'ballistic2Under', 'fade');
		},
	},
	bidecharge: {
		anim(scene, [attacker]) {
			scene.showEffect('wisp', 
				{ x: attacker.x + 30, y: attacker.y, z: attacker.z, scale: 1, opacity: 1, time: 0, }, 
				{ y: attacker.y + 60, opacity: 0.2, time: 400, }, 
			'linear', 'fade');
			scene.showEffect('wisp', 
				{ x: attacker.x - 30, y: attacker.y, z: attacker.z, scale: 1, opacity: 1, time: 100,}, 
				{y: attacker.y + 60, opacity: 0.2, time: 500, }, 
			'linear', 'fade');
			scene.showEffect('wisp', 
				{ x: attacker.x + 15, y: attacker.y, z: attacker.z, scale: 1, opacity: 1, time: 200, }, 
				{ y: attacker.y + 60, opacity: 0.2, time: 600, }, 
				'linear', 'fade');
			scene.showEffect('wisp', 
				{ x: attacker.x - 15, y: attacker.y, z: attacker.z, scale: 1, opacity: 1, time: 300, }, 
				{ y: attacker.y + 60, opacity: 0.2, time: 700, }, 
				'linear', 'fade');
			attacker.anim({ x: attacker.x - 2.5, time: 75, }, 'swing');
			attacker.anim({ x: attacker.x + 2.5, time: 75, }, 'swing');
			attacker.anim({ x: attacker.x - 2.5, time: 75, }, 'swing');
			attacker.anim({ x: attacker.x + 2.5, time: 75, }, 'swing');
			attacker.anim({ x: attacker.x - 2.5, time: 75, }, 'swing');
			attacker.anim({ time: 100, }, 'accel');
		},
	},
	bideunleash: {
		anim(scene, [attacker]) {
			scene.showEffect('fireball', 
				{ x: attacker.x + 40, y: attacker.y, z: attacker.z, scale: 0, opacity: 0.6, }, 
				{ scale: 6, opacity: 0, }, 
				'linear');
			scene.showEffect('fireball', 
				{ x: attacker.x - 40, y: attacker.y - 20, z: attacker.z, scale: 0, opacity: 0.6, time: 150, }, 
				{ scale: 6, opacity: 0, }, 
				'linear');
			scene.showEffect('fireball', 
				{ x: attacker.x + 10, y: attacker.y + 20, z: attacker.z, scale: 0, opacity: 0.6, time: 300, }, 
				{ scale: 6, opacity: 0, }, 
			'linear');
			attacker.anim({ x: attacker.x - 30, time: 75, });
			attacker.anim({ x: attacker.x + 30, time: 100, });
			attacker.anim({ x: attacker.x - 30, time: 100, });
			attacker.anim({ x: attacker.x + 30, time: 100, });
			attacker.anim({ x: attacker.x - 30, time: 100, });
			attacker.anim({ x: attacker.x + 30, time: 100, });
			attacker.anim({ x: attacker.x, time: 100, });
		},
	},
	spectralthiefboost: {
		anim(scene, [attacker, defender]) {
			scene.backgroundEffect('linear-gradient(#000000 30%, #440044', 1400, 0.5);
			scene.showEffect('shadowball', 
				{ x: defender.x, y: defender.y - 30, z: defender.z, scale: 0.5, xscale: 0.5, yscale: 1, opacity: 0.5, }, 
				{ scale: 2, xscale: 4, opacity: 0.1, time: 400, }, 
			'decel', 'fade');
			scene.showEffect('poisonwisp', 
				{ x: defender.x, y: defender.y - 25, z: defender.z, scale: 1, }, 
				{ x: defender.x + 50, scale: 3, xscale: 3.5, opacity: 0.3, time: 500, }, 
				'linear', 'fade');
			scene.showEffect('poisonwisp', 
				{ x: defender.x, y: defender.y - 25, z: defender.z, scale: 1, }, 
				{ x: defender.x - 50, scale: 3, xscale: 3.5, opacity: 0.3, time: 500, }, 
				'linear', 'fade');
			scene.showEffect('shadowball', 
				{ x: defender.x + 35, y: defender.y, z: defender.z, opacity: 0.4, scale: 0.25, time: 50, }, 
				{ y: defender.y - 40, opacity: 0, time: 300, }, 
			'accel');
			scene.showEffect('shadowball', 
				{ x: defender.x - 35, y: defender.y, z: defender.z, opacity: 0.4, scale: 0.25, time: 100, }, 
				{ y: defender.y - 40, opacity: 0, time: 350, }, 
				'accel');
			scene.showEffect('shadowball', 
				{ x: defender.x + 15, y: defender.y, z: defender.z, opacity: 0.4, scale: 0.5, time: 150, }, 
				{ y: defender.y - 40, opacity: 0, time: 400, }, 
				'accel');
			scene.showEffect('shadowball', 
				{ x: defender.x + 15, y: defender.y, z: defender.z, opacity: 0.4, scale: 0.25, time: 200, }, 
				{ y: defender.y - 40, opacity: 0, time: 450, }, 
				'accel');
			scene.showEffect('poisonwisp', 
				{ x: defender.x - 50, y: defender.y - 40, z: defender.z, scale: 2, opacity: 0.3, time: 300, }, 
				{ x: attacker.x - 50, y: attacker.y - 40, z: attacker.z, time: 900, }, 
				'decel', 'fade');
			scene.showEffect('poisonwisp', 
				{ x: defender.x - 50, y: defender.y - 40, z: defender.z, scale: 2, opacity: 0.3, time: 400, }, 
				{ x: attacker.x - 50, y: attacker.y - 40, z: attacker.z, time: 900, }, 
				'decel', 'fade');
			scene.showEffect('poisonwisp', 
				{ x: defender.x, y: defender.y - 40, z: defender.z, scale: 2, opacity: 0.3, time: 450, }, 
				{ x: attacker.x, y: attacker.y - 40, z: attacker.z, time: 950, }, 
				'decel', 'fade');
			scene.showEffect('shadowball', 
				{ x: attacker.x, y: attacker.y - 30, z: attacker.z, scale: 0, xscale: 0.5, yscale: 1, opacity: 0.5, time: 750, }, 
				{ scale: 2, xscale: 4, opacity: 0.1, time: 1200, }, 
				'decel', 'fade');
			scene.showEffect('shadowball', 
				{ x: attacker.x + 35, y: attacker.y - 40, z: attacker.z, opacity: 0.4, scale: 0.25, time: 750, }, 
				{ y: attacker.y, opacity: 0, time: 1000, }, 
				'decel');
			scene.showEffect('shadowball', 
				{ x: attacker.x - 35, y: attacker.y - 40, z: attacker.z, opacity: 1, scale: 0.25, time: 800, }, 
				{ y: attacker.y, opacity: 0, time: 1150, }, 
				'decel');
			scene.showEffect('shadowball', 
				{ x: attacker.x + 15, y: attacker.y - 40, z: attacker.z, opacity: 1, scale: 0.25, time: 950, }, 
				{ y: attacker.y, opacity: 0, time: 1200, }, 
				'decel');
			scene.showEffect('shadowball', 
				{ x: attacker.x + 15, y: attacker.y - 40, z: attacker.z, opacity: 1, scale: 0.25, time: 1000, }, 
				{ y: attacker.y, opacity: 0, time: 1350, }, 
				'decel');
			scene.showEffect('poisonwisp', 
				{ x: attacker.x, y: attacker.y - 25, z: attacker.z, scale: 2, opacity: 1, time: 750, }, 
				{ x: attacker.x + 75, opacity: 0.3, time: 1200, }, 
				'linear', 'fade');
			scene.showEffect('poisonwisp', 
				{ x: attacker.x, y: attacker.y - 25, z: attacker.z, scale: 2, opacity: 1, time: 750, }, 
				{ x: attacker.x - 75, opacity: 0.3, time: 1200, }, 
				'linear', 'fade');
			defender.anim({ x: defender.x - 15, time: 75, });
			defender.anim({ x: defender.x + 15, time: 100, });
			defender.anim({ x: defender.x - 15, time: 100, });
			defender.anim({ x: defender.x + 15, time: 100, });
			defender.anim({ x: defender.x - 15, time: 100, });
			defender.anim({ x: defender.x + 15, time: 100, });
			defender.anim({ x: defender.x, time: 100, });
		},
	},
	schoolingin: {
		anim(scene, [attacker]) {
			scene.backgroundEffect('#0000DD', 600, 0.2);
			scene.showEffect('wisp', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 2.5, opacity: 1, }, 
				{ scale: 3, time: 600, }, 
				'linear', 'explode');
			scene.showEffect('waterwisp', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 3, opacity: 0.3, }, 
				{ scale: 3.25, time: 600, }, 
				'linear', 'explode');
			scene.showEffect('iceball', 
				{ x: attacker.leftof(200), y: attacker.y + 40, z: attacker.z, scale: 0.5, opacity: 0.5, }, 
				{ x: attacker.x, y: attacker.y, z: attacker.z, opacity: 0, time: 200, }, 
				'ballistic', 'fade');
			scene.showEffect('iceball', 
				{ x: attacker.leftof(-140), y: attacker.y - 60, z: attacker.z, scale: 0.5, opacity: 0.5, time: 100, }, 
				{ x: attacker.x, y: attacker.y, z: attacker.z, opacity: 0,time: 300, }, 
				'ballistic2Under', 'fade');
			scene.showEffect('iceball', 
				{ x: attacker.leftof(-140), y: attacker.y + 50, z: attacker.behind(170), scale: 0.5, opacity: 0.5, time: 200, }, 
				{ x: attacker.x, y: attacker.y, z: attacker.z,opacity: 0, time: 400, }, 
			'ballistic2', 'fade');
			scene.showEffect('iceball', 
				{ x: attacker.x, y: attacker.y + 30, z: attacker.behind(-250), scale: 0.5, opacity: 0.5, time: 200, }, 
				{ x: attacker.x, y: attacker.y, z: attacker.z, opacity: 0, time: 500, }, 
				'ballistic', 'fade');
			scene.showEffect('iceball', 
				{ x: attacker.leftof(240), y: attacker.y - 80, z: attacker.z, scale: 0.5, opacity: 0.5, time: 300, }, 
				{ x: attacker.x, y: attacker.y, z: attacker.z, opacity: 0, time: 600, }, 
				'ballistic2Under');
		},
	},
	schoolingout: {
		anim(scene, [attacker]) {
			scene.backgroundEffect('#0000DD', 600, 0.2);
			scene.showEffect('wisp', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 3, opacity: 1, }, 
				{ scale: 2, time: 600, }, 
				'linear', 'explode');
			scene.showEffect('waterwisp', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 3.25, opacity: 0.3, }, 
				{ scale: 2.5, time: 600, }, 
				'linear', 'explode');
			scene.showEffect('iceball', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 0.5, opacity: 0, }, 
				{ x: attacker.leftof(200), y: attacker.y + 40, z: attacker.z, scale: 0.5, opacity: 0.5, time: 200, }, 
				'ballistic', 'fade');
			scene.showEffect('iceball', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 0.5, opacity: 0, time: 100, }, 
				{ x: attacker.leftof(-140), y: attacker.y - 60, z: attacker.z, opacity: 0.5, time: 300, }, 
				'ballistic2Under', 'fade');
			scene.showEffect('iceball', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 0.5, opacity: 0, time: 200, }, 
				{ x: attacker.leftof(-140), y: attacker.y + 50, z: attacker.behind(170), opacity: 0.5,time: 400, }, 
				'ballistic2', 'fade');
			scene.showEffect('iceball', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 0.5, opacity: 0, time: 200, }, 
				{ x: attacker.x, y: attacker.y + 30, z: attacker.behind(-250), opacity: 0.5, time: 500, }, 
				'ballistic', 'fade');
			scene.showEffect('iceball', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 0.5, opacity: 0, time: 300, }, 
				{ x: attacker.leftof(240), y: attacker.y - 80, z: attacker.z, opacity: 0.5, time: 600, }, 
				'ballistic2Under');
		},
	},
	primalalpha: {
		anim(scene, [attacker]) {
			scene.backgroundEffect('#0000DD', 500, 0.4);
			scene.showEffect('iceball', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 2, opacity: 0.2, time: 0, }, 
				{ scale: 0.5, opacity: 1, time: 300, }, 
				'linear', 'fade');
			scene.showEffect('iceball', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 0.5, opacity: 1, time: 300, }, 
				{ scale: 4, opacity: 0, time: 700, }, 
				'linear', 'fade');
			scene.showEffect('shadowball', 
				{ x: attacker.x, y: attacker.y, z: attacker.z,scale: 0.5, opacity: 0.5, time: 300, }, 
				{ scale: 5, opacity: 0, time: 600, }, 
				'linear', 'fade');
			scene.showEffect('alpha', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 0.5, opacity: 1, time: 300, }, 
				{ scale: 2.5, opacity: 0, time: 600, }, 
				'decel');
		},
	},
	primalomega: {
		anim(scene, [attacker]) {
			scene.backgroundEffect('linear-gradient(#390000 30%, #B84038)', 500, 0.4);
			scene.showEffect('flareball', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 2, opacity: 0.2, time: 0, }, 
				{ scale: 0.5, opacity: 1, time: 300, }, 
				'linear', 'fade');
			scene.showEffect('flareball', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 0.5, opacity: 1, time: 300, }, 
				{ scale: 4, opacity: 0, time: 700, }, 
				'linear', 'fade');
			scene.showEffect('shadowball', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 0.5, opacity: 0.5, time: 300, }, 
				{ scale: 5, opacity: 0, time: 600, }, 
				'linear', 'fade');
			scene.showEffect('omega', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 0.5, opacity: 1, time: 300, }, 
				{ scale: 2.5, opacity: 0, time: 600, }, 
				'decel');
		},
	},
	megaevo: {
		anim(scene, [attacker]) {
			scene.backgroundEffect('#835BA5', 500, 0.6);
			scene.showEffect('iceball', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 2, opacity: 0.2, time: 0, }, 
				{ scale: 0.5, opacity: 1, time: 300, }, 
				'linear', 'fade');
			scene.showEffect('iceball', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 0.5, opacity: 1, time: 300, }, 
				{ scale: 4, opacity: 0, time: 700, }, 
				'linear', 'fade');
			scene.showEffect('mistball', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 0.5, opacity: 0.5, time: 300, }, 
				{ scale: 5, opacity: 0, time: 600, }, 
				'linear', 'fade');
			scene.showEffect('rainbow', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 0.5, opacity: 1, time: 300, }, 
				{ scale: 5, opacity: 0, time: 600, }, 
				'linear', 'fade');
		},
	},
	powerconstruct: {
		anim(scene, [attacker]) {
			let xf = [1, -1, 1, -1];
			let yf = [1, -1, -1, 1];
			let xf2 = [1, 0, -1, 0];
			let yf2 = [0, 1, 0, -1];
			scene.backgroundEffect('#000000', 1000, 0.7);
			for (let i = 0; i < 4; i++) {
				scene.showEffect('energyball', 
					{ x: attacker.x + 150 * xf[i], y: attacker.y - 50, z: attacker.z + 70 * yf[i], scale: 0.1,xscale: 0.5, opacity: 0.4, }, 
					{ x: attacker.x, y: attacker.y - 50, z: attacker.z, scale: 0.3, xscale: 0.8, opacity: 0, time: 500, }, 
					'decel', 'fade');
				scene.showEffect('energyball', 
					{ x: attacker.x + 200 * xf2[i], y: attacker.y - 50, z: attacker.z + 90 * yf2[i], scale: 0.1, xscale: 0.5, opacity: 0.4, }, 
					{ x: attacker.x,y: attacker.y - 50, z: attacker.z, scale: 0.3, xscale: 0.8, opacity: 0, time: 500, }, 
					'decel', 'fade');
				scene.showEffect('energyball', 
					{ x: attacker.x + 50 * xf[i], y: attacker.y - 50, z: attacker.z + 100 * yf[i], scale: 0.1, xscale: 0.5, opacity: 0.4, time: 200,}, 
					{ x: attacker.x, y: attacker.y - 50, z: attacker.z, scale: 0.3, xscale: 0.8, opacity: 0, time: 500, }, 
					'decel', 'fade');
				scene.showEffect('energyball', 
					{ x: attacker.x + 100 * xf2[i], y: attacker.y - 50, z: attacker.z + 90 * yf2[i], scale: 0.1, xscale: 0.5, opacity: 0.4, time: 200, }, 
					{ x: attacker.x, y: attacker.y - 50, z: attacker.z, scale: 0.3, xscale: 0.8, opacity: 0, time: 500, }, 
					'decel', 'fade');
			}
			scene.showEffect('energyball', 
				{ x: attacker.x, y: attacker.y - 25, z: attacker.z, scale: 3, opacity: 0, time: 50, }, 
				{ scale: 1, opacity: 0.8, time: 300, }, 
				'linear', 'fade');
			scene.showEffect('energyball', 
				{ x: attacker.x, y: attacker.y - 25, z: attacker.z, scale: 3.5, opacity: 0, time: 150, }, 
				{ scale: 1.5, opacity: 1, time: 350, }, 
				'linear', 'fade');
			scene.showEffect('energyball', 
				{ x: attacker.x, y: attacker.y - 25, z: attacker.z, scale: 0.5, opacity: 1, time: 200, }, 
				{ scale: 3, opacity: 0, time: 600, }, 
				'linear', 'fade');
			scene.showEffect('wisp', 
				{ x: attacker.x, y: attacker.y - 25, z: attacker.z, scale: 1, opacity: 0.6, time: 100, }, 
				{ scale: 3.5, opacity: 0.8, time: 500, }, 
				'linear', 'explode');
		},
	},
	ultraburst: {
		anim(scene, [attacker]) {
			scene.backgroundEffect('#000000', 600, 0.5);
			scene.backgroundEffect('#ffffff', 500, 1, 550);
			scene.showEffect('wisp', 
				{ x: attacker.x - 60, y: attacker.y + 40, z: attacker.z, scale: 0.7, opacity: 0.7, time: 0, }, 
				{ x: attacker.x, y: attacker.y, scale: 0.2, opacity: 0.2, time: 150, }, 
				'linear', 'fade');
			scene.showEffect('wisp', 
				{ x: attacker.x + 60, y: attacker.y - 5, z: attacker.z, scale: 0.7, opacity: 0.7, time: 100, }, 
				{ x: attacker.x, y: attacker.y, scale: 0.2, opacity: 0.2, time: 150, }, 
				'linear', 'fade');
			scene.showEffect('wisp', 
				{ x: attacker.x - 30, y: attacker.y + 60, z: attacker.z, scale: 0.7, opacity: 0.7, time: 100, }, 
				{ x: attacker.x, y: attacker.y, scale: 0.2, opacity: 0.2, time: 250, }, 
				'linear', 'fade');
			scene.showEffect('wisp', 
				{ x: attacker.x + 20, y: attacker.y - 50, z: attacker.z, scale: 0.7, opacity: 0.7, time: 100, }, 
				{ x: attacker.x, y: attacker.y, scale: 0.2, opacity: 0.2, time: 250, }, 
				'linear', 'fade');
			scene.showEffect('wisp', 
				{ x: attacker.x - 70, y: attacker.y - 50, z: attacker.z, scale: 0.7, opacity: 0.7, time: 100, }, 
				{ x: attacker.x, y: attacker.y, scale: 0.2, opacity: 0.2, time: 300, }, 
				'linear', 'fade');
			scene.showEffect('wisp', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 1.5, opacity: 1, }, 
				{ scale: 4, time: 600, }, 
				'linear', 'explode');
			scene.showEffect('electroball', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 2, opacity: 0, }, 
				{ scale: 2.25, opacity: 0.1, time: 600, }, 
				'linear', 'explode');
			scene.showEffect('energyball', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 2, opacity: 0, time: 200, }, 
				{ scale: 2.25, opacity: 0.1, time: 600, }, 
				'linear', 'explode');
			scene.showEffect('electroball', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 6, opacity: 0.2, }, 
				{ scale: 1, opacity: 0, time: 300, }, 
				'linear');
			scene.showEffect('electroball', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 6, opacity: 0.2, time: 150, }, 
				{ scale: 1, opacity: 0, time: 450, }, 
				'linear');
			scene.showEffect('electroball', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 6, opacity: 0.2, time: 300, }, 
				{ scale: 1, opacity: 0, time: 600, }, 
				'linear');
			scene.showEffect('ultra', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 0.5, opacity: 1, time: 600, }, 
				{ scale: 1, opacity: 0, time: 900, }, 
				'decel');
			scene.showEffect('iceball', 
				{ x: attacker.x, y: attacker.y - 60, z: attacker.z, scale: 0.5, xscale: 0.25, yscale: 0, opacity: 0.5, time: 600, }, 
				{ scale: 2, xscale: 6, yscale: 1, opacity: 0, time: 800, }, 
				'linear');
			scene.showEffect('iceball', 
				{ x: attacker.x, y: attacker.y - 60, z: attacker.z, scale: 0.5, xscale: 0.25, yscale: 0.75, opacity: 0.5, time: 800, }, 
				{ scale: 2, xscale: 6, opacity: 0.1, time: 1000, }, 
				'linear');
		},
	},
};
//region Status Animations
export const BattleStatusAnims: AnimTable = {
	aura: { 
		anim(scene, [attacker]) { 
			scene.backgroundEffect('linear-gradient(#000000 20%, #0000DD)', 1800, 0.4);
			scene.showEffect('electroball', 
				{ x: attacker.x - 60, y: attacker.y + 40, z: attacker.z, scale: 0.7, opacity: 0.7, time: 0, }, 
				{ x: attacker.x, y: attacker.y, scale: 0.2, opacity: 0.2, time: 300, }, 
				'linear', 'fade');
			scene.showEffect('electroball', 
				{ x: attacker.x + 60, y: attacker.y - 5, z: attacker.z, scale: 0.7, opacity: 0.7, time: 100, }, 
				{ x: attacker.x, y: attacker.y, scale: 0.2, opacity: 0.2, time: 300, }, 
				'linear', 'fade');
			scene.showEffect('electroball', 
				{ x: attacker.x - 30, y: attacker.y + 60, z: attacker.z, scale: 0.7, opacity: 0.7, time: 100, }, 
				{ x: attacker.x, y: attacker.y, scale: 0.2, opacity: 0.2, time: 400, }, 
				'linear', 'fade');
			scene.showEffect('electroball', 
				{ x: attacker.x + 20, y: attacker.y - 50, z: attacker.z, scale: 0.7, opacity: 0.7, time: 100, }, 
				{ x: attacker.x, y: attacker.y, scale: 0.2, opacity: 0.2, time: 400, }, 
				'linear', 'fade');
			scene.showEffect('electroball', 
				{ x: attacker.x - 70, y: attacker.y - 50, z: attacker.z, scale: 0.7, opacity: 0.7, time: 200, }, 
				{ x: attacker.x, y: attacker.y, scale: 0.2, opacity: 0.2, time: 500, }, 
				'linear', 'fade');
			scene.showEffect('zsymbol', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 0.7, opacity: 1, time: 500, }, 
				{ scale: 1, opacity: 0.5, time: 800, }, 
				'decel', 'explode');
			scene.showEffect(attacker.sp, 
				{ x: attacker.x, y: attacker.y, z: attacker.z,opacity: 0.3, time: 800, }, 
				{ y: attacker.y + 20, scale: 2, opacity: 0, time: 1200, }, 
				'accel');
			scene.showEffect(attacker.sp, 
				{ x: attacker.x, y: attacker.y, z: attacker.z, opacity: 0.3, time: 1000, }, 
				{ y: attacker.y + 20, scale: 2, opacity: 0, time: 1400, }, 
				'accel');
			scene.showEffect(attacker.sp, 
				{ x: attacker.x, y: attacker.y, z: attacker.z, opacity: 0.3, time: 1200, }, 
				{ y: attacker.y + 20, scale: 2, opacity: 0, time: 1600, }, 
				'accel'); 
		}, 
	},
	brn: {
		anim(scene, [attacker]) {
			scene.showEffect('fireball', 
				{ x: attacker.x - 20, y: attacker.y - 15, z: attacker.z, scale: 0.2, opacity: 0.3, }, 
				{ x: attacker.x + 40, y: attacker.y + 15, z: attacker.z, scale: 1, opacity: 1, time: 300, }, 
				'swing', 'fade');
		},
	},
	psn: {
		anim(scene, [attacker]) {
			scene.showEffect('poisonwisp', 
				{ x: attacker.x + 30, y: attacker.y - 40, z: attacker.z, scale: 0.2, opacity: 1, time: 0, }, 
				{ y: attacker.y, scale: 1, opacity: 0.5, time: 300, }, 
				'decel', 'fade');
			scene.showEffect('poisonwisp', 
				{ x: attacker.x - 30, y: attacker.y - 40, z: attacker.z, scale: 0.2, opacity: 1, time: 100, }, 
				{ y: attacker.y, scale: 1, opacity: 0.5, time: 400, }, 
				'decel', 'fade');
			scene.showEffect('poisonwisp', 
				{ x: attacker.x, y: attacker.y - 40, z: attacker.z, scale: 0.2, opacity: 1, time: 200, }, 
				{ y: attacker.y, scale: 1, opacity: 0.5, time: 500, }, 
				'decel', 'fade');
		},
	},
	slp: {
		anim(scene, [attacker]) {
			scene.showEffect('wisp', 
				{ x: attacker.x, y: attacker.y + 20, z: attacker.z, scale: 0.5, opacity: 0.1, }, 
				{ x: attacker.x, y: attacker.y + 20, z: attacker.behind(-50), scale: 1.5, opacity: 1, time: 400, }, 
				'ballistic2Under', 'fade');
			scene.showEffect('wisp', 
				{ x: attacker.x, y: attacker.y + 20, z: attacker.z, scale: 0.5, opacity: 0.1, time: 200, }, 
				{ x: attacker.x, y: attacker.y + 20, z: attacker.behind(-50), scale: 1.5, opacity: 1, time: 600, }, 
				'ballistic2Under', 'fade');
		},
	},
	par: {
		anim(scene, [attacker]) {
			scene.showEffect('electroball', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 1.5, opacity: 0.2, }, 
				{ scale: 2, opacity: 0.1, time: 300, }, 
				'linear', 'fade');
			attacker.delay(100);
			attacker.anim({ x: attacker.x - 1, time: 75, }, 'swing');
			attacker.anim({ x: attacker.x + 1, time: 75, }, 'swing');
			attacker.anim({ x: attacker.x - 1, time: 75, }, 'swing');
			attacker.anim({ x: attacker.x + 1, time: 75, }, 'swing');
			attacker.anim({ x: attacker.x - 1, time: 75, }, 'swing');
			attacker.anim({ time: 100, }, 'accel');
		},
	},
	frz: {
		anim(scene, [attacker]) {
			scene.showEffect('icicle', 
				{ x: attacker.x - 30, y: attacker.y, z: attacker.z, scale: 0.5, opacity: 0.5, time: 200, }, 
				{ scale: 0.9, opacity: 0, time: 600, }, 
				'linear', 'fade');
			scene.showEffect('icicle', 
				{ x: attacker.x, y: attacker.y - 30, z: attacker.z, scale: 0.5, opacity: 0.5, time: 300, }, 
				{ scale: 0.9, opacity: 0, time: 650, }, 
				'linear', 'fade');
			scene.showEffect('icicle', 
				{ x: attacker.x + 15, y: attacker.y, z: attacker.z, scale: 0.5, opacity: 0.5, time: 400, }, 
				{ scale: 0.9, opacity: 0, time: 700, }, 
				'linear', 'fade');
			scene.showEffect('wisp', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 1, opacity: 0.5, }, 
				{ scale: 3, opacity: 0, time: 600, }, 
				'linear', 'fade');
		},
	},
	flinch: {
		anim(scene, [attacker]) {
			scene.showEffect('shadowball', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 1, opacity: 0.2, }, 
				{ scale: 3, opacity: 0.1, time: 300, }, 
				'linear', 'fade');
		},
	},
	attracted: {
		anim(scene, [attacker]) {
			scene.showEffect('heart', 
				{ x: attacker.x + 20, y: attacker.y + 20, z: attacker.z, scale: 0.5, opacity: 0.5, time: 0, }, 
				{ scale: 1, opacity: 1, time: 300, }, 
				'ballistic2Under', 'fade');
			scene.showEffect('heart', 
				{ x: attacker.x - 20, y: attacker.y + 10, z: attacker.z, scale: 0.5, opacity: 0.5, time: 100, }, 
				{ scale: 1, opacity: 1, time: 400, }, 
				'ballistic2Under', 'fade');
			scene.showEffect('heart', 
				{ x: attacker.x, y: attacker.y + 40, z: attacker.z, scale: 0.5, opacity: 0.5, time: 200, }, 
				{ scale: 1, opacity: 1, time: 500, }, 
				'ballistic2Under', 'fade');
		},
	},
	cursed: {
		anim(scene, [attacker]) {
			scene.backgroundEffect('#000000', 700, 0.2);
			attacker.delay(300);
			attacker.anim({ x: attacker.x - 5, time: 50 });
			attacker.anim({ x: attacker.x + 5, time: 50 });
			attacker.anim({ x: attacker.x - 5, time: 50 });
			attacker.anim({ x: attacker.x + 5, time: 50 });
			attacker.anim({ x: attacker.x, time: 50 });
			scene.showEffect(attacker.sp, 
				{ x: attacker.x, y: attacker.y, z: attacker.z, opacity: 0.5, time: 0, }, 
				{ z: attacker.behind(20), opacity: 0, time: 600, }, 
				'decel');
		},
	},
	confused: {
		anim(scene, [attacker]) {
			scene.showEffect('electroball', 
				{ x: attacker.x + 50, y: attacker.y + 30, z: attacker.z, scale: 0.1, opacity: 1, time: 400, }, 
				{ x: attacker.x - 50, scale: 0.15, opacity: 0.4, time: 600, }, 
				'linear', 'fade');
			scene.showEffect('electroball', 
				{ x: attacker.x - 50, y: attacker.y + 30, z: attacker.z, scale: 0.1, opacity: 1, time: 400, }, 
				{ x: attacker.x + 50, scale: 0.15, opacity: 0.4, time: 600, }, 
				'linear', 'fade');
			scene.showEffect('electroball', 
				{ x: attacker.x + 50, y: attacker.y + 30, z: attacker.z, scale: 0.1, opacity: 1, time: 600, }, 
				{ x: attacker.x - 50, scale: 0.4, opacity: 0.4, time: 800, }, 
				'linear', 'fade');
			scene.showEffect('electroball', 
				{ x: attacker.x - 50, y: attacker.y + 30, z: attacker.z, scale: 0.15, opacity: 1, time: 600, }, 
				{ x: attacker.x + 50, scale: 0.4, opacity: 0.4, time: 800, }, 
				'linear', 'fade');
		},
	},
	confusedselfhit: {
		anim(scene, [attacker]) {
			scene.showEffect('wisp', 
				{ x: attacker.x, y: attacker.y, z: attacker.z, scale: 0, opacity: 0.5, }, 
				{ scale: 2, opacity: 0, time: 200, }, 
				'linear');
			attacker.delay(50);
			attacker.anim({ x: attacker.leftof(2), z: attacker.behind(5), time: 100, }, 'swing');
			attacker.anim({ time: 300, }, 'swing');
		},
	},
};
BattleStatusAnims['focuspunch'] = { anim: BattleStatusAnims['flinch'].anim };