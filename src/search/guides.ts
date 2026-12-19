/**
 * What search reads: every guide, cut into its sections, and each section
 * into passages: a paragraph, a step or a row of a list. A passage is what a
 * result shows, so a reader who searches for a message Minecraft gave them
 * sees the answer to that message, not the top of a long page.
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

/** Markdown as it reads on the page: no marks, and a link is its words. Code is kept as it is written. */
const plain = (text: string) =>
	text
		.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
		.split(/`([^`]*)`/)
		.map((part, index) => (index % 2 ? part : set(part.replace(/<\/?[A-Za-z][^>]*>|\*\*/g, '').replace(/\\(.)/g, '$1'))))
		.join('')
		.replace(/\s+/g, ' ')
		.trim();

/**
 * A row of a table: its first cell and what is said of it, as a passage, and
 * what is in any further column, such as a setting's older name.
 */
const rowOf = (line: string) => {
	const [first, said, ...more] = line
		.replace(/^\s*\||\|\s*$/g, '')
		.split('|')
		.map(plain);
	return { passage: said ? `${first}${/[.!?:]$/.test(first) ? '' : ':'} ${said}` : first, more: more.join(' ') };
};

/**
 * Cuts a guide's Markdown into sections. The ids are the page's own, in
 * order, from Astro, so a result always leads to a title that is there.
 */
export function sectionsOf(body: string, ids: string[]): Section[] {
	const sections: Section[] = [{ passages: [] }];
	const titles = [...ids];
	let code: string[] = [];
	let inside: 'fence' | 'tree' | undefined;

	const last = () => sections[sections.length - 1];
	const close = () => {
		const text = code.join(' ').replace(/\s+/g, ' ').trim();
		if (text) last().code = text;
		code = [];
	};

	const lines = body.replace(/\r\n/g, '\n').split('\n');
	lines.forEach((raw, index) => {
		const line = raw.trim();

		if (inside === 'fence' || inside === 'tree') {
			if (inside === 'fence' ? line.startsWith('```') : line === '</FileTree>') inside = undefined;
			else code.push(line.replace(/\*\*|^- /g, ''));
			return;
		}
		if (line.startsWith('```')) return void (inside = 'fence');
		if (line === '<FileTree>') return void (inside = 'tree');

		// Blank lines, imports, a component's own tags, the edges of a note, and the line under a table's head.
		if (!line || /^(import |<\/?[A-Z]\w*[^>]*>$|:::|\|[\s:|-]+\|$)/.test(line)) return;

		const heading = /^#{2,6} (.+)$/.exec(line);
		if (heading) {
			close();
			sections.push({ id: titles.shift(), heading: plain(heading[1]), passages: [] });
			return;
		}

		// A table's head is the line over its dashes: names of columns, not an answer.
		if (line.startsWith('|') && /^\s*\|[\s:|-]+\|\s*$/.test(lines[index + 1] ?? '')) return;

		const { passage, more } = line.startsWith('|') ? rowOf(line) : { passage: plain(line.replace(/^(\d+\.|-) /, '')), more: '' };
		if (passage) last().passages.push(passage);
		if (more) code.push(more);
	});
	close();

	return sections.filter((section) => section.heading || section.passages.length || section.code);
}
