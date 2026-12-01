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
			}),
		}),
	}),
};
