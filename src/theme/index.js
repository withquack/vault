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
 *   theme.css               colours, type and everything inside a guide
 *   site.ts                 links and pictures shared with quack.host
 *   PageFrame.astro         the skeleton: navbar, guide list, page
 *   TwoColumnContent.astro  the page and "On this page" beside it
 *   Header.astro            the navbar
 *   Sidebar.astro           the guide list
 *   PageSidebar.astro       "On this page"
 *   PageTitle.astro         a guide's title
 *   Footer.astro            where to ask for help, under every guide
 *   Head.astro              font preloads
 *   title.js                every page's browser title
 *   GuideIndex.astro        the home page's list of every guide
 *   Rows.astro              design's Rows: a table of sentences as a list
 */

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
				addRouteMiddleware({ entrypoint: './src/theme/title.js' });
				updateConfig({
					components: { ...components, ...config.components },
					customCss: [
						'@fontsource/ibm-plex-sans/300.css',
						'@fontsource/ibm-plex-sans/400.css',
						'@fontsource/ibm-plex-sans/600.css',
						'@fontsource/ibm-plex-mono/400.css',
						'./src/theme/theme.css',
						...(config.customCss ?? []),
					],
					// Code blocks: square, flat, and in the page's own colours.
					//
					// Their styles are written into the page, not linked. The link
					// would sit in the body beside the first code block, and Firefox
					// does not wait for a stylesheet there: it drew the block bare
					// (its copy button showing) and then restyled it.
					expressiveCode:
						config.expressiveCode === false
							? false
							: {
									emitExternalStylesheet: false,
									...(typeof config.expressiveCode === 'object' ? config.expressiveCode : {}),
									styleOverrides: {
										borderRadius: '0',
										borderWidth: '0',
										codeFontFamily: 'var(--__sl-font-mono)',
										codeFontSize: '0.875rem',
										codeLineHeight: '1.6',
										uiFontFamily: 'var(--__sl-font)',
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
