/**
 * QuackVault's theme, as one Starlight plugin: `plugins: [quackhost()]` in
 * astro.config.mjs is all a site needs to look like this.
 *
 * It replaces Starlight's page skeleton with QuackHost's (a navbar built
 * like quack.host's, the guide list on the left, the page, and "On this
 * page" on the right) and restyles what goes inside a guide: headings, steps, file
 * trees, notes and code. Nothing here is specific to one guide; a guide is
 * a Markdown file and gets all of it.
 *
 *   theme.css               colors, type and everything inside a guide
 *   site.ts                 links and pictures shared with quack.host
 *   PageFrame.astro         the skeleton: navbar, guide list, page
 *   TwoColumnContent.astro  the page and "On this page" beside it
 *   Header.astro            the navbar
 *   Search.astro            search: its button in the navbar, and its window
 *   Sidebar.astro           the guide list
 *   PageSidebar.astro       "On this page"
 *   PageTitle.astro         a guide's title
 *   Footer.astro            where to ask for help, under every guide
 *   Head.astro              keeps a page still while it loads, and Night
 *   head.js                 every page's browser title and link card
 *   Art.astro               one of design's pictures, drawn in src/art
 *   GuideIndex.astro        the home page's list of every guide
 *   Lost.astro              the page that is not found
 *   Rows.astro              design's Rows: a table of sentences as a list
 *   copy.js                 Copy, at the end of a code block that is pasted
 */

import { copy } from './copy.js';

/** Component overrides, by Starlight's name for each. */
const components = Object.fromEntries(
	[
		'Footer',
		'Head',
		'Header',
		'PageFrame',
		'PageSidebar',
		'PageTitle',
		'Sidebar',
		'TwoColumnContent',
	].map((name) => [name, `./src/theme/${name}.astro`])
);

/** @returns {import('@astrojs/starlight/types').StarlightPlugin} */
export default function quackhost() {
	return {
		name: 'quackhost-theme',
		hooks: {
			'config:setup'({ config, updateConfig, addRouteMiddleware }) {
				addRouteMiddleware({ entrypoint: './src/theme/head.js' });
				updateConfig({
					components: { ...components, ...config.components },
					// Search is the site's own (Search.astro), on an index of its own, so Starlight's is not built.
					pagefind: false,
					customCss: [
						'@fontsource/ibm-plex-sans/300.css',
						'@fontsource/ibm-plex-sans/400.css',
						'@fontsource/ibm-plex-sans/600.css',
						'@fontsource/ibm-plex-mono/400.css',
						'./src/theme/theme.css',
						...(config.customCss ?? []),
					],
					// Code blocks: square, flat, and in the page's own colors.
					//
					// Their styles are written into the page, not linked. The link
					// would sit in the body beside the first code block, and Firefox
					// does not wait for a stylesheet there: it drew the block bare
					// and then restyled it.
					expressiveCode:
						config.expressiveCode === false
							? false
							: {
									emitExternalStylesheet: false,
									...(typeof config.expressiveCode === 'object' ? config.expressiveCode : {}),
									// Its own copy button lay over the code, and its answer over that. Ours is copy.js.
									frames: { showCopyToClipboardButton: false },
									plugins: [
										copy(),
										...((typeof config.expressiveCode === 'object' && config.expressiveCode.plugins) || []),
									],
									styleOverrides: {
										borderRadius: '0',
										borderWidth: '0',
										codeFontFamily: 'var(--__sl-font-mono)',
										codeFontSize: '0.875rem',
										codeLineHeight: '1.25rem',
										// A title's line too is 14px on 20px, so a block is a whole multiple of 4px tall
										// (design.md, Behavior): its own 0.9rem on 1.65 made it 75.77px.
										uiFontFamily: 'var(--__sl-font)',
										uiFontSize: '0.875rem',
										uiLineHeight: '1.25rem',
										frames: { shadowColor: 'transparent' },
										...(typeof config.expressiveCode === 'object'
											? config.expressiveCode.styleOverrides
											: {}),
									},
								},
				});
			},
		},
	};
}
