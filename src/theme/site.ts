/**
 * What QuackVault shares with quack.host: the account menu, and the
 * picture and color each thing to host has there. Keep these in step with
 * src/data/site.ts and src/data/hosts.ts in the landing site, so the two
 * read as one family.
 */
import bedrock from './art/bedrock.svg?url';
import hytale from './art/hytale.svg?url';
import java from './art/java.svg?url';
import plane from './art/plane.svg?url';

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

export interface Host {
	/** The picture the host has in the picker on quack.host. */
	art: string;
	/** The color of its box there, from the Carbon palette. */
	tone: string;
}

/**
 * The things to host that have guides, by their folder in src/content/docs,
 * and QuackPlane, with the picture and tone of its login page. A folder
 * that is not listed still gets its guides shown, on a plain tile.
 */
export const hosts: Record<string, Host> = {
	'minecraft/java-edition': { art: java, tone: '#044317' },
	'minecraft/bedrock-edition': { art: bedrock, tone: '#002d9c' },
	hytale: { art: hytale, tone: '#491d8b' },
	quackplane: { art: plane, tone: '#003a6d' },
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
