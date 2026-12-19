/**
 * What every page says about itself in its head.
 *
 * Its browser title, `QuackHost / Page name`, as design.md has it. A guide
 * adds the game it is for, so a search result or a link shared in Discord
 * says which: `QuackHost / Setting Up a Whitelist in Minecraft: Java
 * Edition`. The game is the guide's group in the guide list, and a title
 * that already names it, such as "Using the QuackPlane API", takes nothing
 * more. A page whose name is not its heading, such as the 404, sets its own
 * title in its frontmatter.
 *
 * And its link card, the picture a link to it shows where it is pasted: a
 * guide's is its game's, and every other page's the site's.
 */
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { hostOf, siteCard } from './site';

/** A page's name with the game it is for, such as "Installing Mods in Hytale". */
export const nameOf = ({ entry, sidebar }) => {
	const { title } = entry.data;
	const group = sidebar.find(
		(item) => item.type === 'group' && item.entries.some((link) => link.isCurrent)
	);
	return group && !title.includes(group.label) ? `${title} in ${group.label}` : title;
};

export const onRequest = defineRouteMiddleware(({ locals, site, url }) => {
	const { entry, head } = locals.starlightRoute;
	const card = hostOf(url.pathname)?.picture ?? siteCard;
	head.push(
		{ tag: 'meta', attrs: { property: 'og:image', content: new URL(`/cards/${card}.png`, site).href }, content: '' },
		{ tag: 'meta', attrs: { property: 'og:image:width', content: '1200' }, content: '' },
		{ tag: 'meta', attrs: { property: 'og:image:height', content: '630' }, content: '' }
	);

	if (entry.data.head.some((tag) => tag.tag === 'title')) return;

	const name = nameOf(locals.starlightRoute);
	for (const tag of head) {
		if (tag.tag === 'title') tag.content = `QuackHost / ${name}`;
		if (tag.attrs?.property === 'og:title') tag.attrs.content = name;
	}
});
