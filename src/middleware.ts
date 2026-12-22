/**
 * Every page goes through here as it is built: a number is kept on the line
 * of what it counts, and a month on its day's (src/keep.ts, design's), and
 * so is the punctuation beside a file name or a command. That is a box of
 * its own (theme.css, inline code), which a browser may break after even
 * where a comma follows, and the comma then starts the next line.
 *
 * In a file tree, a name may break after an underscore, so one too long for
 * a phone, such as world_resource_packs.json, never breaks inside a word. A
 * path in a sentence may after a slash, so its folders' names stay whole.
 *
 * And Starlight's own drawings go, as every icon here is QuackHost's
 * (design.md, Pictures). A note says what it is in its title and its rail,
 * and a file tree is QuackPlane's Files, where a folder's name ends in a
 * slash. A heading's link is a number sign, as in the section's address.
 */
import { defineMiddleware } from 'astro:middleware';
import { keep } from './keep';

/** Inline code, in a link or not, with what touches it. Code in a block has tags in it, so it is never met. */
const beside =
	/([(“‘]*)((?:<a [^>]*>)?<code(?: [^>]*)?>[^<]+<\/code>(?:<\/a>)?)((?:’s|[.,;:!?)”’])*)(?=([\s<]))/g;

const together = (html: string) =>
	html.replace(beside, (all, before: string, code: string, after: string) =>
		before || after ? `<span class="qv-together">${before}${code}${after}</span>` : all
	);

const breakable = (html: string) =>
	html
		.replace(/<starlight-file-tree[\s\S]*?<\/starlight-file-tree>/g, (tree) =>
			tree.replace(/>[^<]+/g, (words) => words.replaceAll('_', '_<wbr>'))
		)
		.replace(/(?<=<code(?: [^>]*)?>)[^<]+(?=<\/code>)/g, (code) => code.replace(/(?<=\S)[\\/](?=.)/g, '$&<wbr>'));

const undrawn = (html: string) => {
	const page = html
		.replace(/(<span[^>]* class="sl-anchor-icon">)<svg[\s\S]*?<\/svg>/g, '$1#')
		.replace(/<svg[^>]* class="(?:starlight-aside__icon|tree-icon)"[\s\S]*?<\/svg>/g, '');
	// Starlight draws on a grid of 24, and nothing of ours does.
	if (page.includes('viewBox="0 0 24 24"')) throw new Error('A drawing of Starlight’s is on the page: take it out in src/middleware.ts.');
	return page;
};

export const onRequest = defineMiddleware(async (_, next) => {
	const page = await keep(await next());
	return page.headers.get('content-type')?.includes('text/html')
		? new Response(undrawn(breakable(together(await page.text()))), page)
		: page;
});
