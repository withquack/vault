/**
 * Serves each picture this site shows (pictures in src/theme/site.ts) as an
 * image, at /art/<name>.svg. They are drawn once, when the site is built,
 * from src/art/scenes.ts.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { scenes, type SceneName } from '../../art/scenes';
import { pictures } from '../../theme/site';

export const getStaticPaths: GetStaticPaths = () => pictures.map((name) => ({ params: { name } }));

export const GET: APIRoute = ({ params }) =>
	new Response(scenes[params.name as SceneName]().svg, {
		headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' },
	});
