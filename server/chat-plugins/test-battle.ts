import { TeamValidatorAsync } from '../team-validator-async';
export const commands: Chat.ChatCommands = {
	async starttestbattle(target, room, user, connection) {
		const [formatName, bestOfRaw, p1teamRaw, p2teamRaw, megaChargeRaw, teraChargeRaw, p1trainerRaw, p2trainerRaw] = target.split('\t');
		if (!formatName) return this.errorReply(`Usage: /starttestbattle format|bestof|p1team|p2team|megacharge|teracharge`);
		const format = Dex.formats.get(formatName);
		if (!format.exists) return this.errorReply(`Format "${formatName}" not found.`);
		const bestOfNum = parseInt(bestOfRaw, 10);
		const bestOf: 1 | 3 | 5 = (bestOfNum === 3 || bestOfNum === 5) ? bestOfNum : 1;
		// Only override the format's own bestof (if any) when the picked value actually differs (an identical override is redundant); "!!" is required to replace a rule the base ruleset already set, not just add a fresh one.
		const baseBestOfRaw = Dex.formats.getRuleTable(format).valueRules.get('bestof');
		const baseBestOf = Number(baseBestOfRaw) || 1;
		let formatForBattle = format.id;
		if (bestOf !== baseBestOf) {
			formatForBattle = `${format.id}@@@${baseBestOfRaw !== undefined ? '!!' : ''}Best Of = ${bestOf}`;
		}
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
		// Same avatars the user could pick with /avatar; anything else falls back to their account avatar
		const trainerFor = (raw?: string) => (raw && Users.Avatars?.userCanUse(user, raw.trim())) || undefined;
		const battleRoom = Rooms.createTestBattle({
			format: formatForBattle,
			bestOf,
			players: [
				{ user, team: teams.p1, carryOverCharge, trainer: trainerFor(p1trainerRaw) },
				{ user, team: teams.p2, carryOverCharge, trainer: trainerFor(p2trainerRaw) },
			],
		} as any);
		if (!battleRoom) return this.errorReply(`Could not create the test battle right now.`);
	},
};