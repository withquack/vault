/**
 * What QuackVault shares with quack.host: the account menu, and the
 * picture and color each thing to host has there. Keep these in step with
 * src/data/site.ts and src/data/hosts.ts in the landing site, so the two
 * read as one family.
 */
/** Where the name in the navbar leads: the list of every guide. */
export const home = '/';

/** quack.host, the front of the site: where "Fly home" leads. */
export const landing = 'https://quack.host';

/**
 * The account menu: the two places to log in, what each is for, and the
 * single key that opens it, as on quack.host. Neither answers yet, and a
 * link to a site that does not answer is left out (design.md, under
 * Components), so there is no Log in: each goes back as it opens.
 *
 *	{ label: 'Client Portal', does: 'Orders and invoices', href: 'https://client.quack.host', key: 'C' }
 *	{ label: 'QuackPlane', does: 'Run your server', href: 'https://plane.quack.host', key: 'Q' }
 */
export const account: { label: string; does: string; href: string; key: string }[] = [];

export const discord = 'https://discord.gg/asMbYVQkWA';

/** The pictures this site shows, from design's scenes (src/art/scenes.ts): each host's, and the 404 page's. */
export const pictures = ['java', 'bedrock', 'terraria', 'hytale', 'valheim', 'plane', 'lost'] as const;

export type Picture = (typeof pictures)[number];

/** The link card of a page that is not about one host: the home page's pictures. */
export const siteCard = 'vault';

/** The link cards the pages name, from design's (src/art/cards.ts). A host's has its picture's name. */
export const linkCards = [siteCard, 'java', 'bedrock', 'terraria', 'hytale', 'valheim', 'plane'] as const;

export interface Host {
	/** The picture the host has in the picker on quack.host, and the name of its link card. */
	picture: Exclude<(typeof linkCards)[number], typeof siteCard>;
	/** The color of its box there, from the Carbon palette. */
	tone: string;
}

/**
 * The things to host that have guides, by their folder in src/content/docs,
 * and QuackPlane, with the picture and tone of its login page. A folder
 * that is not listed still gets its guides shown, on a plain tile.
 */
export const hosts: Record<string, Host> = {
	'minecraft/java-edition': { picture: 'java', tone: '#044317' },
	'minecraft/bedrock-edition': { picture: 'bedrock', tone: '#002d9c' },
	terraria: { picture: 'terraria', tone: '#004144' },
	hytale: { picture: 'hytale', tone: '#491d8b' },
	valheim: { picture: 'valheim', tone: '#740937' },
	quackplane: { picture: 'plane', tone: '#003a6d' },
};

/** The folder a guide is in, from its address: "/a/b/guide/" gives "a/b". */
export const folderOf = (href: string) =>
	href
		.replace(/^\/+|\/+$/g, '')
		.split('/')
		.slice(0, -1)
		.join('/');

/** The host a page belongs to, from its address. */
export const hostOf = (href: string): Host | undefined => {
	const path = href.replace(/^\/+/, '');
	const folder = Object.keys(hosts).find((key) => path === key || path.startsWith(key + '/'));
	return folder ? hosts[folder] : undefined;
};
