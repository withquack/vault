/**
 * Every page's browser title, `QuackHost / Page name`, as design.md has it.
 * A guide adds the game it is for, so a search result or a link shared in
 * Discord says which: `QuackHost / Setting Up a Whitelist in Minecraft: Java
 * Edition`. The game is the guide's group in the guide list, and a title
 * that already names it, such as "Using the QuackPlane API", takes nothing
 * more. A page whose name is not its heading, such as the 404, sets its own
 * title in its frontmatter.
 */
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

export const onRequest = defineRouteMiddleware(({ locals }) => {
	const { entry, head, sidebar } = locals.starlightRoute;
	if (entry.data.head.some((tag) => tag.tag === 'title')) return;

	const { title } = entry.data;
	const group = sidebar.find(
		(item) => item.type === 'group' && item.entries.some((link) => link.isCurrent)
	);
	const name = group && !title.includes(group.label) ? `${title} in ${group.label}` : title;

	for (const tag of head) {
		if (tag.tag === 'title') tag.content = `QuackHost / ${name}`;
		if (tag.attrs?.property === 'og:title') tag.attrs.content = name;
	}
});
