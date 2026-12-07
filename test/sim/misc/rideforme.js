'use strict';

// Ride formes (Koraidon-Ride / Miraidon-Ride): enter on a Run Away Guard Action, leave before a damaging move.
// Uses the real doubles format of this repo directly (the shared test helper's "Anything Goes" format does not exist here).
const assert = require('./../../assert');
const { Battle } = require('./../../../dist/sim/battle');
const { Dex } = require('./../../../dist/sim/dex');

function createBattle(base, benchSize = 1) {
	const battle = new Battle({ formatid: 'islregulationsetepsilon', seed: [1, 2, 3, 4] });
	const bench = [{ species: 'Raichu', ability: 'static', moves: ['sleeptalk'], level: 100 }].slice(0, benchSize);
	battle.setPlayer('p1', { name: 'A', team: [
		{ species: base, ability: 'orichalcumpulse', moves: ['tackle', 'calmmind'], guardAction: 'runaway', level: 100 },
		{ species: 'Pikachu', ability: 'static', moves: ['sleeptalk'], level: 100 },
		...bench,
	] });
	battle.setPlayer('p2', { name: 'B', team: [
		{ species: 'Blissey', ability: 'naturalcure', moves: ['sleeptalk'], level: 100 },
		{ species: 'Chansey', ability: 'naturalcure', moves: ['sleeptalk'], level: 100 },
	] });
	battle.choose('p1', benchSize ? 'team 123' : 'team 12');
	battle.choose('p2', 'team 12');
	return battle;
}
const turn = (battle, p1) => { battle.choose('p1', p1); battle.choose('p2', 'move 1, move 1'); };

describe('Ride formes (Koraidon / Miraidon)', () => {
	for (const base of ['Koraidon', 'Miraidon']) {
		const ride = `${base}-Ride`;

		it(`${ride} should keep the base HP, have 130 Speed and lower every other stat`, () => {
			const b = Dex.species.get(base).baseStats;
			const r = Dex.species.get(ride).baseStats;
			assert.equal(r.hp, b.hp);
			assert.equal(r.spe, 130);
			for (const stat of ['atk', 'def', 'spa', 'spd']) assert(r[stat] < b[stat], `${stat} is lower than the base forme's`);      // (about -25: the exact values are tuned in the pokedex)
		});

		it(`${base} should shift into ${ride} BEFORE Run Away is used as a Guard Action, and stay in it after switching`, () => {
			const battle = createBattle(base);
			const mon = battle.p1.pokemon[0];
			turn(battle, 'guard, move 1');
			battle.choose('p1', 'switch 3');
			assert.equal(mon.baseSpecies.name, ride, 'the forme is remembered');
			assert.equal(mon.species.name, ride);
			assert.equal(mon.ability1, 'orichalcumpulse', 'abilities are not reset');
			const log = battle.log.join('\n');
			assert(log.includes(`|detailschange|p1a: ${base}|${ride}`), 'the forme change message');
			assert(log.includes('reverted to its ride forme!'));
			assert(log.indexOf('|detailschange|') < log.indexOf('|move|p1a'), 'the shift happens before the move is used');
			turn(battle, 'switch 3, move 1');
			assert.equal(battle.p1.active[0].species.name, ride, 'still in Ride forme after coming back in');
		});

		it(`${ride} should shift back to ${base} before a damaging move, but not before a status move`, () => {
			const battle = createBattle(base);
			const mon = battle.p1.pokemon[0];
			turn(battle, 'guard, move 1');
			battle.choose('p1', 'switch 3');
			turn(battle, 'switch 3, move 1');
			turn(battle, 'move 2, move 1');
			assert.equal(mon.species.name, ride, 'a status move keeps the Ride forme');
			turn(battle, 'move 1 1, move 1');
			assert.equal(mon.species.name, base, 'a damaging move shifts back');
			const log = battle.log.join('\n');
			assert(log.includes('is battle ready!'));
			assert(log.indexOf('is battle ready!') < log.indexOf('|move|p1a: ' + base + '|Tackle'), 'the shift back happens before the move');
		});

		it(`${base} should not shift when Run Away cannot switch (no one to switch to)`, () => {
			const battle = createBattle(base, 0);
			turn(battle, 'guard, move 1');
			assert.equal(battle.p1.pokemon[0].species.name, base);
			assert(!battle.log.join('\n').includes('-formeshift'));
		});
	}
});
