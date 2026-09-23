'use strict';

const assert = require('assert').strict;

const { makeUser } = require('../users-utils');

describe('Test Battle ready-up/pause timer', () => {
	let user, room;
	afterEach(() => {
		if (room) room.destroy();
		if (user) {
			user.disconnectAll();
			user.destroy();
		}
		room = null;
		user = null;
	});

	it('should track readiness per seat and auto-advance once both are ready', () => {
		user = makeUser('BestOfTester');
		room = Rooms.createTestBattle({
			format: 'gen9indigostarstormsingles@@@Best Of = 3',
			bestOf: 3,
			players: [
				{ user, team: '', carryOverCharge: { mega: 60, megaMax: 100, tera: 25, teraMax: 100 } },
				{ user, team: '', carryOverCharge: { mega: 60, megaMax: 100, tera: 25, teraMax: 100 } },
			],
		});
		assert(room);
		const game = room.game;
		assert.equal(game.bestOf, 3);

		game.startWait();
		assert.equal(game.waiting, true);
		assert.equal(game.readyState[0], false);
		assert.equal(game.readyState[1], false);

		game.confirmReadySlot(0);
		assert.equal(game.readyState[0], true);
		assert.equal(game.waiting, true); // still waiting on p2

		game.confirmReadySlot(1);
		assert.equal(game.waiting, false); // both ready - auto-advanced
	});

	it('should require mutual agreement to pause and freeze/resume the timer correctly', () => {
		user = makeUser('BestOfPauseTester');
		room = Rooms.createTestBattle({
			format: 'gen9indigostarstormsingles@@@Best Of = 3',
			bestOf: 3,
			players: [
				{ user, team: '', carryOverCharge: { mega: 60, megaMax: 100, tera: 25, teraMax: 100 } },
				{ user, team: '', carryOverCharge: { mega: 60, megaMax: 100, tera: 25, teraMax: 100 } },
			],
		});
		const game = room.game;
		game.startWait();

		game.requestPauseSlot(0);
		assert.equal(game.pauseRequestedBy, 0);
		assert.throws(() => game.acceptPauseSlot(0), /can't accept your own/);

		game.acceptPauseSlot(1);
		assert.equal(game.paused, true);
		assert.equal(game.nextBattleTimerEnd, null);
		assert(game.pausedRemainingMs > 0);
		assert.equal(game.pauseRequestedBy, null);

		game.resumePauseSlot(0);
		assert.equal(game.paused, false);
		assert.equal(game.pausedRemainingMs, null);
		assert(game.nextBattleTimerEnd > Date.now());
	});

	it('should let a between-games forfeit end the whole set, not just do nothing', () => {
		user = makeUser('BestOfForfeitTester');
		room = Rooms.createTestBattle({
			format: 'gen9indigostarstormsingles@@@Best Of = 3',
			bestOf: 3,
			players: [
				{ user, team: '', carryOverCharge: { mega: 60, megaMax: 100, tera: 25, teraMax: 100 } },
				{ user, team: '', carryOverCharge: { mega: 60, megaMax: 100, tera: 25, teraMax: 100 } },
			],
		});
		const game = room.game;
		game.startWait(); // simulate being between games, as after a real game 1 ends

		const forfeited = game.forfeitPlayer(game.p1, ' forfeited.');
		assert.equal(forfeited, true);
		assert.equal(game.waiting, false);
		assert.equal(game.setDecided(), true);
		assert.equal(game.wins.p2, 2);
	});

	it('should reject a runback before the set is decided, then apply a valid one', () => {
		user = makeUser('BestOfRunbackTester');
		room = Rooms.createTestBattle({
			format: 'gen9indigostarstormsingles@@@Best Of = 3',
			bestOf: 3,
			players: [
				{ user, team: '', carryOverCharge: { mega: 60, megaMax: 100, tera: 25, teraMax: 100 } },
				{ user, team: '', carryOverCharge: { mega: 60, megaMax: 100, tera: 25, teraMax: 100 } },
			],
		});
		const game = room.game;
		assert.throws(() => game.requestRunbackCmd(user, '5 :p1'), /set has ended/);

		game.wins.p1 = 2; // clinch the best-of-3 without simulating a real battle
		assert.equal(game.setDecided(), true);
		const gameNumberBefore = game.gameNumber;

		assert.throws(() => game.requestRunbackCmd(user, '3 :p1'), /Can't runback to a best-of-3/);
		game.requestRunbackCmd(user, '5 :p1');
		assert.equal(game.bestOf, 5);
		assert.equal(game.gameNumber, gameNumberBefore + 1);
	});

	it('should track mega/tera charge from requests so it carries over into the next game', () => {
		user = makeUser('BestOfChargeTester');
		room = Rooms.createTestBattle({
			format: 'gen9indigostarstormsingles@@@Best Of = 3',
			bestOf: 3,
			players: [
				{ user, team: '', carryOverCharge: { mega: 60, megaMax: 100, tera: 25, teraMax: 100 } },
				{ user, team: '', carryOverCharge: { mega: 60, megaMax: 100, tera: 25, teraMax: 100 } },
			],
		});
		const game = room.game;
		assert.equal(game.p1.lastCharge, null);

		game.receive(['sideupdate', 'p1', '|request|' + JSON.stringify({
			side: { teraCharge: 42, teraChargeMax: 100, megaCharge: 77, megaChargeMax: 100 },
			wait: true,
		})]);

		assert.deepEqual(game.p1.lastCharge, { tera: 42, teraMax: 100, mega: 77, megaMax: 100 });
	});
});
