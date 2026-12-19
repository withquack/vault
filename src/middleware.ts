/**
 * Every page goes through here as it is built: a number is kept on the line
 * of what it counts, and a month on its day's (src/keep.ts, design's), and
 * so is the punctuation beside a file name or a command. That is a box of
 * its own (theme.css, inline code), which a browser may break after even
 * where a comma follows, and the comma then starts the next line.
 *
 * In a file tree, a name may break after an underscore, so one too long for
 * a phone, such as world_resource_packs.json, never breaks inside a word.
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
	html.replace(/<starlight-file-tree[\s\S]*?<\/starlight-file-tree>/g, (tree) =>
		tree.replace(/>[^<]+/g, (words) => words.replaceAll('_', '_<wbr>'))
	);

export const onRequest = defineMiddleware(async (_, next) => {
	const page = await keep(await next());
	return page.headers.get('content-type')?.includes('text/html')
		? new Response(breakable(together(await page.text())), page)
		: page;
});
