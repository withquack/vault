/**
 * What search reads: every guide, cut into its sections, and each section
 * into passages: a paragraph, a step or a row of a list. A passage is what a
 * result shows, so a reader who searches for a message Minecraft gave them
 * sees the answer to that message, not the top of a long page. In a list of
 * what a game says, each message is a line of its own, and its answer the last.
 * In any other list, a tab parts what a row names from what is said of it.
 *
 * It is made from the guides' own files when the site is built, and served
 * at /search.json (src/pages/search.json.ts). src/search/find.ts looks
 * things up in it, in the reader's browser.
 */

export interface Section {
	/** The id of the section's title on the page. The guide's opening has none. */
	id?: string;
	heading?: string;
	passages: string[];
	/** What else readers call what it is about, by "title", and what each passage is, by its place among them. */
	words?: Record<string, string>;
	/** Commands, files, folders and older names: looked through, but never shown in a result. */
	code?: string;
}

export interface Guide {
	url: string;
	title: string;
	/** What the guide is for: the title of its folder's own page, such as "Hytale". */
	game: string;
	/** Its color, where it has one: what a result fills with while it is pointed at. */
	tone?: string;
	summary?: string;
	/** What else readers call what it is about, from its frontmatter. */
	words?: string;
	sections: Section[];
}

/** Words from a guide's frontmatter or its Markdown with the quotes a page sets them in: don’t, not don't. */
export const set = (text: string) =>
	text.replace(/(^|[\s(])"/g, '$1“').replace(/"/g, '”').replace(/(^|[\s(])'/g, '$1‘').replace(/'/g, '’');

/**
 * Markdown as it reads on the page: no marks, and a link is its words. Code is kept as it is written. A sentence that
 * only points to another guide, as "See Installing Mods." does, is left out: that guide is the one about it.
 */
const plain = (text: string) =>
	text
		.replace(/(^|\s)See \[[^\]]*\]\([^)]*\)\./g, '')
		.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/<br \/>/g, ' ')
		.split(/`([^`]*)`/)
		.map((part, index) => (index % 2 ? part : set(part.replace(/<\/?[A-Za-z][^>]*>|\*\*/g, '').replace(/\\(.)/g, '$1'))))
		.join('')
		.replace(/\s+/g, ' ')
		.trim();

/** A name as it stands before what is said of it: with a colon, unless it ends a sentence. */
const named = (name: string) => (/[.!?:]$/.test(name) ? name : `${name}:`);

/**
 * A row of a table: what its first cell names, which is several where they are answered alike, and what is said of it,
 * as a passage, and what is in any further column, such as a setting's older name.
 */
const rowOf = (line: string, messages: boolean) => {
	const [first, ...cells] = line.replace(/^\s*\||\|\s*$/g, '').split('|');
	const [said, ...more] = cells.map(plain);
	const names = first.split('<br />').map(plain);
	return { passage: [...(said ? names.map(named) : names), said].filter(Boolean).join(messages ? '\n' : '\t'), more: more.join(' ') };
};

/**
 * Cuts a guide's Markdown into sections. The ids are the page's own, in
 * order, from Astro, so a result always leads to a title that is there.
 * What a game says that the guide's first lines answer (says) stands over them, as in a list of messages.
 * A comment that starts with "words:" has what else readers call what its line is about, or, on a line of its own,
 * what the whole section is.
 */
export function sectionsOf(body: string, ids: string[], says: string[] = []): Section[] {
	const sections: Section[] = [{ passages: [] }];
	const titles = [...ids];
	let code: string[] = [];
	let inside: 'fence' | 'tree' | undefined;
	let messages = false;

	const last = () => sections[sections.length - 1];
	const close = () => {
		const text = code.join(' ').replace(/\s+/g, ' ').trim();
		if (text) last().code = text;
		code = [];
	};

	const lines = body.replace(/\r\n/g, '\n').split('\n');
	lines.forEach((raw, index) => {
		const [comment, words] = /\{\/\* words: (.+?) \*\/\}/.exec(raw) ?? [''];
		const line = raw.replace(comment, '').trim();

		if (inside === 'fence' || inside === 'tree') {
			if (inside === 'fence' ? line.startsWith('```') : line === '</FileTree>') inside = undefined;
			else code.push(line.replace(/\*\*|^- /g, ''));
			return;
		}
		if (line.startsWith('```')) return void (inside = 'fence');
		if (line === '<FileTree>') return void (inside = 'tree');

		if (words && !line) return void ((last().words ??= {}).title = words);

		// Blank lines, imports, a component's own tags, the edges of a note, and the line under a table's head.
		if (!line || /^(import |<\/?[A-Z]\w*[^>]*>$|:::|\|[\s:|-]+\|$)/.test(line)) return;

		const heading = /^#{2,6} (.+)$/.exec(line);
		if (heading) {
			close();
			sections.push({ id: titles.shift(), heading: plain(heading[1]), passages: [] });
			return;
		}

		// A table's head is the line over its dashes: names of columns, not an answer. Under "Minecraft says" are messages.
		if (line.startsWith('|') && /^\s*\|[\s:|-]+\|\s*$/.test(lines[index + 1] ?? ''))
			return void (messages = / says /.test(line));

		const { passage, more } = line.startsWith('|')
			? rowOf(line, messages)
			: { passage: plain(line.replace(/^(\d+\.|-) /, '')), more: '' };
		if (passage) {
			if (words) (last().words ??= {})[last().passages.length] = words;
			last().passages.push(passage);
		}
		if (more) code.push(more);
	});
	close();

	const [opening] = sections;
	if (says.length) opening.passages[0] = [...says.map((message) => named(plain(message))), opening.passages[0]].join('\n');

	return sections.filter((section) => section.heading || section.passages.length || section.code);
}
