import { TeamValidatorAsync } from '../team-validator-async';
import { TestBattle } from '../room-battle-test';
export const commands: Chat.ChatCommands = {
	async starttestbattle(target, room, user, connection) {
		const [formatName, bestOfRaw, p1teamRaw, p2teamRaw, megaChargeRaw, teraChargeRaw] = target.split('\t');
		if (!formatName) return this.errorReply(`Usage: /starttestbattle format|bestof|p1team|p2team|megacharge|teracharge`);
		const format = Dex.formats.get(formatName);
		if (!format.exists) return this.errorReply(`Format "${formatName}" not found.`);
		const bestOfNum = parseInt(bestOfRaw, 10);
		const bestOf: 1 | 3 | 5 = (bestOfNum === 3 || bestOfNum === 5) ? bestOfNum : 1;
		// The 'Best Of' rule only accepts odd values from 3-9 (see its onValidateRule in
		// data/rulesets.ts) - appending it for a plain bestOf: 1 test battle would throw when the
		// sim validates the ruleset, so it's only attached when there's an actual set to track.
		// This is what makes the sim itself aware of the set (via ruleTable.valueRules.get('bestof')),
		// which is what makes it emit the |gamenum| line the client's topbar (Game/Best of/wins) reads -
		// without this, Test Battle's bestOf was purely server/client bookkeeping the sim never saw.
		const formatForBattle = bestOf > 1 ? `${format.id}@@@Best Of = ${bestOf}` : format.id;
		const teams = { p1: '', p2: '' };
		if (!format.team) {
			const validator = TeamValidatorAsync.get(format.id);
			for (const slot of ['p1', 'p2'] as const) {
				const raw = slot === 'p1' ? p1teamRaw : p2teamRaw;
				if (!raw) return this.errorReply(`Missing a team for ${slot}.`);
				const result = await validator.validateTeam(raw, { user: user.id });
				if (result.charAt(0) !== '1') return this.errorReply(`Your ${slot} team was rejected:\n${result.slice(1)}`);
				teams[slot] = result.slice(1);
			}
		}
		// Same defaults as an actual battle (sim/battle.ts's own carryOverCharge fallbacks) - the
		// Test Battle sliders exist purely to speed up testing, so they're never remembered between
		// battles, unlike Format/Set Length.
		const clampCharge = (raw: string | undefined, fallback: number) => {
			const n = parseInt(raw ?? '', 10);
			return isNaN(n) ? fallback : Math.max(0, Math.min(100, n));
		};
		const carryOverCharge = {
			mega: clampCharge(megaChargeRaw, 60), megaMax: 100,
			tera: clampCharge(teraChargeRaw, 25), teraMax: 100,
		};
		const battleRoom = Rooms.createTestBattle({
			format: formatForBattle,
			bestOf,
			players: [
				{ user, team: teams.p1, carryOverCharge },
				{ user, team: teams.p2, carryOverCharge },
			],
		} as any);
		if (!battleRoom) return this.errorReply(`Could not create the test battle right now.`);
	},
	runback(target, room, user) {
		if (!(room?.game instanceof TestBattle)) return this.errorReply(`This isn't a test battle.`);
		const game = room.game;
		const n = parseInt(target, 10);
		if (n !== 3 && n !== 5) return this.errorReply(`Usage: /runback 3 or /runback 5`);
		if (!game.setDecided()) return this.errorReply(`The current set isn't finished yet.`);
		if (!game.runback(n)) return this.errorReply(`Can't runback to a best-of-${n} from a best-of-${game.bestOf}.`);
		room.add(`|html|<div class="infobox">The set was extended to a best-of-${n}!</div>`).update();
	},
};