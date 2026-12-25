/**
 * Search: what a reader types, looked up in the guides (guides.ts). It runs
 * in their browser, on an index made there by MiniSearch, whose job is to
 * say how well one word fits one text. What is done with that is here:
 *
 * - A guide counts for the words it has, in its title, in what else readers
 *   call it or a part of it, or in any of its sections, a rare word for more
 *   than a common one, and with too little of what was asked it is left out.
 *   When none has every word, the results are said to be only close.
 * - The game whose guides the reader is in comes first: "whitelist" typed in
 *   a Java Edition guide means Java Edition's, and "hytale whitelist" Hytale's
 *   wherever it is typed, and no other's where Hytale has one. Typed anywhere
 *   else, what each game has under that name is as good, and in the site's
 *   order of games, and no game's best is left out for another's.
 * - A word nobody wrote finds nothing, rather than whatever starts alike. A
 *   misspelled one finds what it is a letter or two from.
 * - A name counts written in one word or in two: "datapack" finds Data Packs, and "mod pack" a modpack.
 * - Words that stand together in a guide, as "join code" does, count for more than the same words apart. So a
 *   message pasted from a game finds where a guide quotes it, or the part of it that the guide quotes, and first
 *   the guide that quotes the most of it.
 * - A result shows the passage that has the words or is called by them, or the message and its answer, or the
 *   section's title, where only that has them all, and leads to the section.
 */
import MiniSearch, { type SearchResult } from 'minisearch';
import type { Guide } from './guides';

export interface Hit {
	url: string;
	title: string;
	game: string;
	tone?: string;
	/** The passage, in pieces: those that are what was searched for are marked. */
	text: { text: string; mark: boolean }[];
}

export interface Found {
	hits: Hit[];
	/** No guide has every word. */
	close: boolean;
}

/** Words that say how something is asked, not what: "won't start" and "doesn't start" are one thing. */
const asked = new Set(
	'a able after also am an and anybody anyone anything are as at be been best between but by can cannot cant did didnt disable disabled do does doesnt dont enable enabled everybody everyone everything explain for from get gets getting got guide had has have he help her him his how i if im in increase into is isnt it its just keeps like many me mine more much my need needs no not now of on or our please possible randomly really see she should show so somebody someone something still suddenly that the their them then there these they this to too tried try trying tutorial unable us use used uses using very want was way ways we what whats when where which who why will with wont would you your yourself myself'.split(
		' '
	)
);

/** What readers may call a thing, whatever the guide, and the guides do. What one guide is called is in its `words:`. */
const theirs = {
	base: 'builds',
	death: 'die',
	disk: 'storage',
	fresh: 'new',
	ftp: 'sftp',
	gone: 'lost',
	house: 'builds',
	migrate: 'move',
	pc: 'computer',
	people: 'friends',
	reboot: 'restart',
	stuff: 'items',
	transfer: 'move',
	uninstall: 'remove',
};

/** Forms of a word that no ending tells, and the form each is taken for. */
const forms = new Map(
	Object.entries({
		broke: 'broken',
		brought: 'bring',
		built: 'build',
		chose: 'choose',
		chosen: 'choose',
		died: 'die',
		dies: 'die',
		dying: 'die',
		froze: 'freeze',
		frozen: 'freeze',
		gave: 'give',
		given: 'give',
		going: 'go',
		kept: 'keep',
		lose: 'lost',
		loses: 'lost',
		losing: 'lost',
		sent: 'send',
		slowly: 'slow',
		stole: 'steal',
		stolen: 'steal',
		taken: 'take',
		took: 'take',
	})
);

/**
 * "crashed" and "crash", "mods" and "mod", "settings" and "set", "laggy" and "lag" are one word each. A mode is not a
 * mod. No pattern here looks back (?<=), as Safari before 16.4, an iPad on iPadOS 15, runs nothing of a script with one.
 */
const stem = (form: string) => {
	const word = forms.get(form) ?? form;
	// "adding" without its ending is "ad", so "add" is too, and "app" is as "apps".
	if (word.length < 4 || /\d/.test(word)) return word.replace(/([dgp])\1$/, '$1');
	if (/^modes?$/.test(word)) return 'mode';
	const base = word
		.replace(/ies$/, 'y')
		.replace(/ggy$/, 'g')
		.replace(/([^su])s$/, '$1')
		.replace(/(\w{3})(?:ing|ed|er|or)$/, '$1');
	return base.replace(/([b-df-hj-np-tv-z])\1$/, '$1').replace(/(\w{3})e$/, '$1');
};

/** The words above, as they are found by. */
const small = new Set([...asked].map(stem));

const bare = (text: string) =>
	text
		.normalize('NFD')
		.replace(/[\u0300-\u036f'\u2018\u2019]/g, '')
		.toLowerCase();

/** A word as it is written: a version such as 1.21.11 is one, and so are keep_inventory and add-on. */
const written = /[\p{L}\p{N}]+(?:[-.'\u2019_\u0300-\u036f]+[\p{L}\p{N}]+)*/gu;

/**
 * What a written word is found by: itself, and, where it is made of several,
 * as keep_inventory, keepInventory and add-on are, each of them. A name, such
 * as NetherNet, is one word.
 */
const termsOf = (word: string): string[] => {
	if (/^[\d.]+$/.test(word)) return [word];
	const parts = word
		.replace(/^\p{Ll}.*/u, (code) => code.replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2'))
		.split(/[-\s._]+/)
		.map(bare)
		.filter(Boolean);
	const whole = parts.join('');
	return [...new Set([whole, ...parts].map(stem))];
};

const tokenize = (text: string) => (text.match(written) ?? []).flatMap(termsOf);

/** "mc server" is a Minecraft server, but "mc pack" is .mcpack, and Better MC a modpack. What ends in it may be MCPE typed so far. */
const inFull = (query: string) =>
	query.replace(/(better )?\bmc(?=\s+(?!addon|mmo|pack|pe\b)\S)/gi, (mc, better) => (better ? mc : 'Minecraft'));

/** A word as it is typed so far, without the marks inside it. */
const solid = (word: string) => bare(word).replace(/[-._]/g, '');

/** Each two words in a row, as one. */
const pairs = (text: string) => {
	const words = text.match(written) ?? [];
	return words.slice(1).map((word, at) => solid(words[at] + word));
};

/** What a text can be found by: its words, and each two in a row as one, so "data pack" has "datapack". */
const wordsOf = (text: string) => new Set([...tokenize(text), ...pairs(text).map(stem)]);

interface Line {
	passage: string;
	all: string;
	/** What a game says, that this answers. */
	messages: string[];
	words: Set<string>;
	/** What else readers call what it is about, each by the words that make it that. */
	callings: string[][];
	/** The words of its section's title. */
	title: Set<string>;
	/** Those of what a row is named, unless by numbers, as "1.20.5 to 1.21.11" is. */
	name: Set<string>;
	/** What it, its section's title or what it is called says isn't so. */
	denied: string;
}

/** A text as its words in a row, to find a phrase in it whatever its capitals and marks. */
const spoken = (text: string) => ` ${(text.match(written) ?? []).map((word) => termsOf(word)[0]).join(' ')} `;

/**
 * The same, with all that says no as one word, and without "the" and "my": "won't start", "doesn't start" and "unable
 * to start" are one thing, and so are "turn off whitelist" and "turn off the whitelist".
 */
const meantBy = (text: string) =>
	spoken(text)
		.replace(/ (?:cannot|cant|didnt|doesnt|dont|isnt|wont|unabl to)(?= )/g, ' not')
		.replace(/ (?:the|a|an|my|our|your)(?= )/g, '');

/** Whether a list of numbers is higher than another, by the first in which they differ. One that isn't there is 0. */
const higher = (one: number[], other: number[]) => {
	const by = one.map((number, at) => number - (other[at] ?? 0));
	return (by.find((difference) => difference !== 0) ?? 0) > 0;
};

/** The words of a text that say what is asked, and not how. */
const meantIn = (text: string) => (text.match(written) ?? []).filter((word) => !asked.has(bare(word)));

/** What a list such as "PS5, Xbox One" has in it. */
const eachOf = (words: string) => words.split(',').filter((each) => each.trim());

/** Whether a word, as meantBy has it, says what is asked, as "not" does too. */
const counts = (word: string) => word === 'not' || !small.has(word);

/** The words that make a name what it is: "change time" is "change the time" too, but "log" alone isn't "log in". */
const makingOf = (name: string) => {
	const all = meantBy(name).trim().split(' ');
	const own = all.filter(counts);
	return own.length > 1 ? own : all;
};

/** Where it is asked about, which goes without saying here: "on my Minecraft server". */
const place = new Set(['server', 'servers', 'minecraft', 'mc']);

/** What a question asks about, from its first such word to its last: "how do I change to creative" has "change to creative". */
const askedIn = (query: string) => {
	const all = query.match(written) ?? [];
	const denies = (at: number) => meantBy(all[at]) === ' not ';
	const own = [...all.keys()].filter((at) => denies(at) || !(asked.has(bare(all[at])) || place.has(bare(all[at]))));
	const last = own[own.length - 1];
	// What isn't so stands behind the "can't".
	return own.length > 1 ? meantBy(all.slice(own[0], last + (denies(last) ? 2 : 1)).join(' ')) : meantBy(query);
};

/** The words that only open a question, as "how do I" does, and those that only end one. */
const opens = new Set([...place, ...'a can could did do does how i in is my on please possible should the to we what when where why will would you'.split(' ')]);
const ends = new Set([...place, ...'a at for from in my myself of on our the this to your yourself'.split(' ')]);

/**
 * A question without those, whole and shorter by each at its end: "how do I log in to Hytale on my server" has "log in",
 * and then "log".
 */
const plainly = (query: string) => {
	const all = query.match(written) ?? [];
	let [first, last] = [0, all.length];
	while (first < last && opens.has(bare(all[first]))) first += 1;
	const forms = [all.slice(first, last)];
	while (first < last && ends.has(bare(all[last - 1]))) forms.push(all.slice(first, --last));
	return forms.map((words) => meantBy(words.join(' ')));
};

/** What a text says isn't so, each by its next word. */
const deniedIn = (text: string) => [...meantBy(text).matchAll(/ not( \S+)/g)].map(([, word]) => `${word} `).join('');

/** What is always there of a message: its longest part without a number or a name, a … in the guide, or a codeword. */
const always = (message: string) =>
	message
		.split(/…|“[^”]*”/)
		.map(spoken)
		.reduce((longest, part) => (part.length > longest.length ? part : longest));

/** What a game says, quoted in a sentence, as “Could not load plugin” is. Fewer than four words may be a mere name. */
const quotedIn = (text: string) =>
	[...text.matchAll(/“([^”]+)”/g)].map(([, said]) => said).filter((said) => (said.match(written) ?? []).length > 3);

const boost = { title: 6, titlePairs: 6, words: 5, wordPairs: 5, game: 3, heading: 3, summary: 2, text: 1, code: 0.5 };

export function searcher(guides: Guide[]) {
	const index = new MiniSearch({
		fields: Object.keys(boost),
		tokenize,
		processTerm: (term) => term,
		searchOptions: { boost, tokenize: (term) => [term] },
	});
	// What else readers call each guide, or any part of it.
	const callings = guides.map(({ words = '', sections }) =>
		[words, ...sections.flatMap(({ words = {} }) => Object.values(words))].flatMap(eachOf)
	);
	// A guide is one entry for its name and what it is called, and one for each section: "3" and "3.0", "3.1".
	guides.forEach(({ title, game, summary, sections }, guide) => {
		index.add({
			id: `${guide}`,
			title,
			titlePairs: pairs(title).join(' '),
			words: callings[guide].join(' '),
			wordPairs: callings[guide].flatMap(pairs).join(' '),
			game,
			summary,
		});
		sections.forEach(({ heading, passages, code }, section) =>
			index.add({ id: `${guide}.${section}`, heading, text: passages.join(' '), code })
		);
	});

	const called = guides.map(({ title }, guide) => [title, ...callings[guide]].map(meantBy).join('|'));
	const calledBy = guides.map(({ title }, guide) => wordsOf([title, ...callings[guide]].join(' ')));
	// Each passage as it is said, and the title of a section that is called something too.
	const lineOf = (passage: string, heading: string, words = ''): Line => ({
		passage,
		all: spoken(passage),
		messages: [...passage.split('\n').slice(0, -1), ...quotedIn(passage)].map(always),
		words: wordsOf(passage),
		callings: eachOf(words).map(makingOf),
		title: wordsOf(heading),
		name: wordsOf(/^\D+(?=\t)/.exec(passage)?.[0] ?? ''),
		denied: deniedIn([heading, passage.split('\n').pop(), ...eachOf(words)].join('\n')),
	});
	const lines = guides.map(({ sections }) =>
		sections.map(({ heading = '', passages, words = {} }) => [
			...passages.map((passage, at) => lineOf(passage, heading, words[at])),
			...(words.title ? [lineOf(heading, heading, words.title)] : []),
		])
	);

	/** Each game's folder, by a name that no other game's guides go by: Terraria has one, and neither Minecraft. */
	const goesBy = guides.map(({ game }, guide) => new Set([...tokenize(game), ...calledBy[guide]]));
	const folders = new Map(
		guides.flatMap(({ url, game }) =>
			tokenize(game)
				.filter((term) => guides.every((other, guide) => other.game === game || !goesBy[guide].has(term)))
				.map((term) => [term, url.replace(/[^/]+\/$/, '')])
		)
	);

	/**
	 * How well one word fits each entry, and the words there that it met:
	 * the word itself, or ones that start with it as it is typed so far, so
	 * "plug" finds plugins and "mods" never a moderator. Someone who types
	 * "datapack" is also shown the name with those two words, and "mod pack"
	 * the one word they make, and "uninstall" what the guides say of removing.
	 * A number such as 26.4 also means a version, as guides name few of them,
	 * but one that names it is meant before. Where nobody wrote any of it, what
	 * is spelled much like it.
	 */
	const fields = Object.keys(boost).filter((field) => !field.endsWith('Pairs'));
	const look = (term: string, sofar: string, made: string[]) => {
		const ours = Object.entries(theirs).filter(([word]) => word === sofar || (sofar.length > 3 && word.startsWith(sofar)));
		const found = [
			...index.search(term, { fields, prefix: term === sofar && term.length > 1 }),
			...index.search(term, { fields: ['titlePairs', 'wordPairs'] }),
			...(/^\d+(\.\d+)+$/.test(term) ? index.search('version', { fields }) : []).map((hit): SearchResult => ({
				...hit,
				score: hit.score / 2,
				match: {},
			})),
			...made.flatMap((word) => index.search(stem(word), { fields, prefix: word === stem(word) })),
			...ours.flatMap(([, word]) => index.search(stem(word), { fields })),
		];
		if (found.length || term.length < 5 || /\d/.test(term)) return found;
		return index.search(term, { fuzzy: sofar.length < 8 ? 1 : 2, prefix: term === sofar });
	};

	return (typedIn: string, from = ''): Found => {
		const text = inFull(typedIn);
		// A game's name beside what is looked for says among whose guides: "hytale ban" is "ban" typed in Hytale's.
		const name = (text.match(written) ?? []).find((word) => folders.has(termsOf(word)[0])) ?? '';
		const rest = text.replace(name, ' ');
		const told = name !== '' && (rest.match(written) ?? []).some((word) => !asked.has(bare(word)));
		const [query, here] = told ? [rest, folders.get(termsOf(name)[0])!] : [text, from];

		const typed = query.match(written) ?? [];
		const meant = meantIn(query);
		const sofar = new Map(
			(meant.length ? meant : typed).map((word) => [termsOf(word)[0], solid(word)])
		);
		const terms = [...sofar.keys()];
		const two = pairs(query);

		let total = 0;
		const guideHas = guides.map(() => ({ score: 0, worth: 0, terms: new Set<string>(), named: new Set<string>() }));
		const sectionHas = guides.map(({ sections }) => sections.map(() => ({ score: 0 })));
		const met = new Map<string, { words: Set<string>; worth: number }>();

		for (const term of terms) {
			const words = new Set<string>();
			const best = guides.map(() => ({ own: 0, section: 0 }));
			const made = typed.flatMap((word, at) =>
				termsOf(word)[0] === term ? two.slice(Math.max(at - 1, 0), at + 1) : []
			);
			for (const { id, score, match } of look(term, sofar.get(term)!, made)) {
				const [guide, section] = String(id).split('.').map(Number);
				for (const word of Object.keys(match)) words.add(word);
				guideHas[guide].terms.add(term);
				if (section === undefined) {
					best[guide].own = Math.max(best[guide].own, score);
					if (Object.values(match).some((fields) => fields.some((field) => /^(title|game)/.test(field))))
						guideHas[guide].named.add(term);
				} else {
					best[guide].section = Math.max(best[guide].section, score);
					sectionHas[guide][section].score += score;
				}
			}
			best.forEach(({ own, section }, guide) => (guideHas[guide].score += own + section));
			// The fewer guides have a word, the more it says: "seed" counts for more than "change". One that none has
			// says little, as the rest of "realistic seed" still says what is wanted.
			const having = guideHas.filter((guide) => guide.terms.has(term)).length;
			const worth = having ? Math.log(1 + guides.length / having) : 1;
			met.set(term, { words, worth });
			total += worth;
			guideHas.forEach((guide) => guide.terms.has(term) && (guide.worth += worth));
		}

		const phrase = spoken(text);
		// What was typed as it may stand among what a guide is called: in its own words, without those that only ask, or two
		// as the one they make.
		const plain = plainly(query);
		const names = [
			meantBy(query),
			askedIn(query),
			...plain.filter((words) => /\S \S/.test(words)),
			...(two.length ? [spoken(two.join(' '))] : []),
		];
		const denied = deniedIn(query);
		// Most of what was asked, by worth; or, where no guide has that, what comes closest.
		const most = Math.max(...guideHas.map(({ worth }) => worth)) >= total * 0.6 ? 0.6 : 0.4;
		/** The messages that are in what was typed, whole. */
		const answered = ({ messages }: Line) => messages.filter((said) => said.trim().includes(' ') && phrase.includes(said));
		/** How much of what was typed a line has in a row. */
		const quotes = (line: Line) =>
			Math.max(
				(terms.length > 1 || typed.length > 3) && line.all.includes(phrase) ? phrase.length : 0,
				...answered(line).map((said) => said.length)
			);
		const ranked = guideHas
			.map(({ score, worth, named }, guide) => {
				const passages = lines[guide].flat();
				const quoted = Math.max(0, ...passages.map(quotes));
				const calledSo = called[guide].split('|').some((said) => plain.includes(said) || names.includes(said));
				const together =
					quoted > 0 || (typed.length > 1 && (calledSo || names.some((name) => called[guide].includes(name))));
				// Four words in a row, or a whole message, are no accident.
				const sure = quoted > 0 && (typed.length > 3 || passages.some((line) => answered(line).length > 0));
				const weight = sure ? 100 : together ? 3 : 1;
				return {
					guide,
					weight,
					score: worth < total * most && !quoted ? 0 : score * (worth / total) ** 2 * weight,
					named: named.size === terms.length,
					calledSo,
					home: here !== '' && guides[guide].url.startsWith(here),
					quoted: quoted > 0,
					said: sure ? quoted : 0,
				};
			})
			.filter(({ score }) => score > 0);
		// Guides of one name, each for its game, that have the same of what was asked: how long each is says which has
		// the higher score, and nothing of which is meant. One that fits less than half as well as another is no equal, but
		// where both quote it.
		for (const hit of ranked) {
			const alike = ranked.filter(
				({ guide, weight }) =>
					guides[guide].title === guides[hit.guide].title &&
					guideHas[guide].worth === guideHas[hit.guide].worth &&
					weight === hit.weight
			);
			const best = Math.max(...alike.map(({ score }) => score));
			if (hit.score > best / 2 || hit.weight === 100) hit.score = best;
		}
		// Each game's best guide of those called just what was typed, as "password" or "lost world", is as good as the others'.
		const firsts = new Map<string, (typeof ranked)[number]>();
		for (const hit of ranked.filter(({ calledSo }) => calledSo)) {
			const { game } = guides[hit.guide];
			if (hit.score > (firsts.get(game)?.score ?? 0)) firsts.set(game, hit);
		}
		const best = Math.max(...[...firsts.values()].map(({ score }) => score));
		for (const hit of firsts.values()) hit.score = best;
		// Of two that quote as much of it, the one that is called just that comes first.
		ranked.sort(
			(a, b) =>
				Number(b.home) - Number(a.home) ||
				b.said - a.said ||
				Number(b.said > 0 && b.calledSo) - Number(a.said > 0 && a.calledSo) ||
				b.score - a.score
		);
		const close = !ranked.some(({ guide, quoted }) => quoted || guideHas[guide].terms.size === terms.length);
		// What only brushes the words, beside a guide that is about them, is left out.
		const enough = (home: boolean) => Math.max(...ranked.filter((hit) => hit.home === home).map(({ score }) => score)) / 5;
		const floor = new Map([true, false].map((home) => [home, enough(home)]));

		const all = new Set([...met.values()].flatMap(({ words }) => [...words]));
		/** The words of what a line is called, where that was typed, whatever else was: "my world is gone" has "lost world". */
		const callsIt = ({ callings }: Line) =>
			new Set(callings.filter((name) => name.every((word) => all.has(word) || names[0].includes(` ${word} `))).flat());
		const searched = [...met.values()].map(({ words, worth }) => ({ words: [...words], worth }));
		/** How many of the words searched for are in these, and what they are worth. */
		const has = (...texts: Set<string>[]) => {
			const there = searched.filter(({ words }) => words.some((word) => texts.some((text) => text.has(word))));
			return { count: there.length, worth: there.reduce((sum, { worth }) => sum + worth, 0) };
		};
		// Where no game is meant yet, each game's best stays beside another's that is more about it, if it has every word, and
		// one passage of it, or what it is called, more than half of what was asked. QuackPlane is no game.
		const stays = ({ guide }: (typeof ranked)[number]) =>
			guides[guide].game !== 'QuackPlane' &&
			guideHas[guide].terms.size === terms.length &&
			ranked.find((hit) => guides[hit.guide].game === guides[guide].game)!.guide === guide &&
			(has(calledBy[guide]).worth > total / 2 ||
				lines[guide].flat().some(({ words, title }) => has(words, title).worth > total / 2));
		const mark = (text: string) => {
			const pieces: Hit['text'] = [];
			let end = 0;
			for (const { 0: word, index: start } of text.matchAll(written)) {
				if (!termsOf(word).some((term) => all.has(term))) continue;
				if (start > end) pieces.push({ text: text.slice(end, start), mark: false });
				pieces.push({ text: word, mark: true });
				end = start + word.length;
			}
			if (end < text.length) pieces.push({ text: text.slice(end), mark: false });
			return pieces;
		};

		const hits = ranked
			.filter((hit) => hit.quoted || hit.score >= floor.get(hit.home)! || (!here && stays(hit)))
			.filter(({ guide, home }, _, all) => !told || home || !all[0].home || guides[guide].game === 'QuackPlane')
			.slice(0, close ? 3 : 8)
			.map(({ guide, named, said: sure }): Hit => {
				const { url, title, game, tone, summary = '', sections } = guides[guide];
				const whole = { url, title, game, tone, text: mark(summary) };
				if (named) return whole;

				// The passage that quotes the most, where that is sure, then the one that quotes just that, as “Timed out” is not
				// “Connection timed out”, then the one that has the most of the words, with its section's title and what else it
				// is called. A section is about what its title has all of, a passage about what it is called, and what was typed
				// with a "can't" about what can't be. Of two with as many, the one that has more of them itself, then the one
				// whose words are worth more, as "hardcore mode" is about hardcore, then the row that is named so, then the one
				// in a section that is named so, unless it is for when something fails, then the guide's opening, which says what
				// the guide is about, then the one that says the game's name, where that was typed, then the one in the section
				// that fits better.
				let best = { rank: [] as number[], count: 0, own: 0, section: 0, passage: '', called: false };
				sections.forEach(({ id, heading = '' }, section) =>
					lines[guide][section].forEach((line) => {
						const { count: own, worth } = has(line.words);
						const called = callsIt(line);
						const count =
							has(line.words, line.title, called).count +
							Number(quotes(line) > 0) +
							Number(terms.length > 1 && has(line.title).count === terms.length) +
							Number(called.size > 0) +
							Number(denied !== '' && line.denied.includes(denied));
						const rank = [
							sure && quotes(line),
							Number(line.messages.includes(phrase)),
							count,
							own,
							worth,
							has(line.name).count,
							id ? 2 * (/^When /.test(heading) ? 0 : has(line.title).count) : 1,
							Number(told && line.words.has(termsOf(name)[0])),
							sectionHas[guide][section].score,
						];
						if (count && higher(rank, best.rank))
							best = { rank, count, own, section, passage: line.passage, called: called.size > 0 };
					})
				);
				// One word of several, met in passing, says less than the guide's own line.
				if (!best.count || (best.count === 1 && terms.length > 1 && has(calledBy[guide]).count)) return whole;

				const { id, heading = '' } = sections[best.section];
				const there = { ...whole, url: id ? `${url}#${id}` : url };
				// A section whose title has all of it, as none of its passages does, is told by its title.
				if (best.own < terms.length && has(wordsOf(heading)).count === terms.length) return { ...there, text: mark(heading) };

				// The answer starts at the sentence that says the most, with as many before it as leave that in sight, or, where it
				// is called what was typed and no sentence says half of that, at its first. Before it stands the message that
				// says the most, unless the answer says all of that and more.
				const messages = best.passage.replaceAll('\t', ' ').split('\n');
				const answer = messages.pop()!.replace(/([.!?]) (?=\p{Lu})/gu, '$1\n').split('\n');
				const worthOf = (part: string) => (phrase.includes(always(part)) ? Infinity : has(wordsOf(part)).worth);
				const mostOf = (parts: string[]) => parts.reduce((most, part) => (worthOf(part) > worthOf(most) ? part : most), '');
				const [message, sentence] = [mostOf(messages), mostOf(answer)];
				const adds = worthOf(message) >= worthOf(sentence) || worthOf(`${message} ${sentence}`) > worthOf(sentence);
				const parts = message && adds ? [message, ...answer] : answer;
				const telling = mostOf(parts);
				const at = best.called && worthOf(telling) < total / 2 ? 0 : Math.max(parts.indexOf(telling), 0);
				let from = at;
				while (from && parts.slice(from - 1, at).join(' ').length < 110) from -= 1;
				return { ...there, text: mark(parts.slice(from).join(' ')) };
			});

		return { hits, close };
	};
}
