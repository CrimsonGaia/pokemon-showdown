import { FS } from '../../lib/fs';

interface PatchNoteEntry {
	id: string;
	title: string;
	date?: string;
	private?: boolean;
	comparingAgainst?: string;
	author?: string;
	authorTitle?: string;
	authorAvatar?: string;
	file: string;
	icon?: string;
}
const NOTES_DIR = 'config/chat-plugins/patch-notes';
const AUTHOR_AVATAR_DIR = `${NOTES_DIR}/authoravi`;
const DEFAULT_USERS = ['crimsongaia'];
function hasPreviewAccess(user: User) {
	if (!user.named || !user.registered) return false;
	const configured: string[] | undefined = (Config as any).previewusers;
	return (configured?.length ? configured : DEFAULT_USERS).map(toID).includes(user.id);
}
function readIndex(): PatchNoteEntry[] | null {
	const indexPath = `${NOTES_DIR}/index.json`;
	try {
		const contents = FS(indexPath).readIfExistsSync();
		if (!contents) throw new Error(`Missing ${indexPath}`);
		const parsed: unknown = JSON.parse(contents);
		if (!Array.isArray(parsed)) throw new Error(`Invalid ${indexPath}: expected an array`);
		return parsed;
	} catch (error) {
		Monitor.crashlog(error, 'Patch notes index');
		return null;
	}
}
export const crqHandlers: { [k: string]: Chat.CRQHandler } = {
	previewaccess(target, user) { return { access: hasPreviewAccess(user) }; },
	patchnotesprivacy(target, user) {
		const [rawId, rawVisibility, extra] = target.split(',');
		const id = toID(rawId);
		if (!hasPreviewAccess(user)) return { error: 'access', id };
		const visibility = toID(rawVisibility);
		if (!id || extra !== undefined || (visibility !== 'private' && visibility !== 'public')) { return { error: 'invalid', id }; }
		if (Config.nofswriting) return { error: 'read-only', id };
		const index = readIndex();
		if (!index) return { error: 'unavailable', id };
		const entry = index.find(note => toID(note.id) === id);
		if (!entry) return { error: 'missing', id };
		const isPrivate = visibility === 'private';
		entry.private = isPrivate;
		try { FS(`${NOTES_DIR}/index.json`).safeWriteSync(`${JSON.stringify(index, null, '\t')}\n`); } 
		catch (error) {
			Monitor.crashlog(error, 'Patch notes privacy update', { id });
			return { error: 'unavailable', id };
		}
		return { id, private: isPrivate };
	},
	patchnotes(target, user) {
		const index = readIndex();
		if (!index) return { error: 'unavailable' };
		const access = hasPreviewAccess(user);
		const id = toID(target);
		if (!id || id === 'list') {
			const notes = index.filter(note => !note.private || access).map(({ id: noteId, title, date, icon }) => ({ id: noteId, title, date, icon }));
			return { notes };
		}
		const entry = index.find(note => note.id === id);
		if (entry?.private && !access) return { error: 'private', id };
		// the file name only ever comes from index.json, never from the request
		if (!entry || /[\\/]/.test(entry.file)) return { error: 'missing', id };
		const markdown = FS(`${NOTES_DIR}/${entry.file}`).readIfExistsSync();
		let authorAvatar: string | undefined;
		if (entry.authorAvatar) {
			try {
				if (!/^[a-z0-9][a-z0-9._-]*\.webp$/i.test(entry.authorAvatar)) { throw new Error(`Invalid author avatar file name: ${entry.authorAvatar}`); }
				const avatar = FS(`${AUTHOR_AVATAR_DIR}/${entry.authorAvatar}`).readBufferSync();
				authorAvatar = `data:image/webp;base64,${avatar.toString('base64')}`;
			} catch (error) {
				Monitor.crashlog(error, 'Patch notes author avatar');
				return { error: 'unavailable' };
			}
		}
		return {
			id: entry.id, title: entry.title, date: entry.date, comparingAgainst: entry.comparingAgainst,
			author: entry.author, authorTitle: entry.authorTitle, authorAvatar, markdown,
			private: !!entry.private, canManagePrivacy: access,
		};
	},
};