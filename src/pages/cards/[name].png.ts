/**
 * Serves each link card this site's pages name (src/theme/head.js) as a
 * PNG, at /cards/<name>.png: the picture a link to the page shows where it
 * is pasted. They are drawn once, when the site is built, from
 * src/art/cards.ts.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { cards, draw, png, type CardName } from '../../art/cards';
import mascot from '../../theme/mascot.svg?raw';
import { linkCards } from '../../theme/site';

// Each name must be one of design's cards.
const served: readonly CardName[] = linkCards;

export const getStaticPaths: GetStaticPaths = () => served.map((name) => ({ params: { name } }));

export const GET: APIRoute = async ({ params }) => {
	const image = await png(draw(cards[params.name as CardName], mascot));
	// Copied into an array of its own, which a Response takes as its body.
	return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/png' } });
};
