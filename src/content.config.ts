import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader, i18nLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';

export const collections = {
	/** Starlight's own words where design.md has others, such as "Skip to main content". */
	i18n: defineCollection({ loader: i18nLoader(), schema: i18nSchema() }),
	docs: defineCollection({
		loader: docsLoader(),
		schema: docsSchema({
			extend: z.object({
				/** One short line saying what the guide gets you, shown beside its title on the home page. */
				summary: z.string().optional(),
				// What else readers call what the guide is about, such as PS5 for PlayStation 5, so search finds it by those words
				// too. What only a part of it is called stands there, in a comment: {/* words: ram, upgrade plan */} at the end of
				// a paragraph, a step or a row leads to that one, and on a line of its own under a title, to the section.
				words: z.string().optional(),
				/** What a game says that the guide's first lines answer. Search finds the guide by it, and the page leaves it out. */
				says: z.array(z.string()).optional(),
			}),
		}),
	}),
};
