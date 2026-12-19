/**
 * Everything search looks through, at /search.json: each guide in its
 * sections (src/search/guides.ts). Made when the site is built, and fetched
 * once somebody opens search. A page that says `pagefind: false`, as the
 * home page and the games' own pages do, is left out.
 */
import type { APIRoute } from 'astro';
import { getCollection, render } from 'astro:content';
import { sectionsOf, set, type Guide } from '../search/guides';
import { folderOf, hostOf } from '../theme/site';

export const GET: APIRoute = async () => {
	const docs = await getCollection('docs');
	const games = new Map(docs.map(({ id, data }) => [id, data.title]));

	const guides: Guide[] = await Promise.all(
		docs
			.filter(({ data }) => data.pagefind !== false)
			.map(async (doc) => {
				const { headings } = await render(doc);
				const { title, summary, words } = doc.data;
				const ids = headings.filter(({ depth }) => depth > 1).map(({ slug }) => slug);
				return {
					url: `/${doc.id}/`,
					title,
					game: games.get(folderOf(`/${doc.id}/`)) ?? '',
					tone: hostOf(`/${doc.id}/`)?.tone,
					summary: summary && set(summary),
					words,
					sections: sectionsOf(doc.body ?? '', ids),
				};
			})
	);

	return Response.json(guides);
};
