// Copies what QuackVault takes from design (AyeMate/design): the drawing code into src/art, so its pictures and link
// cards are drawn with the family's one renderer, kit and scenes, and src/keep.ts, which keeps a number beside its unit
// on every page. They live in design; change them there, then run this: `node design.mjs`, or `node design.mjs <path to
// design>`. Each copy starts with a line saying where it came from.
import fs from 'node:fs';
import path from 'node:path';

const from = path.resolve(process.argv[2] ?? '../design', 'src');
const to = path.resolve('src');

// The renderer, its pieces and scenes; what shows them by night; and what draws the link cards from them: cards.ts, and
// letters.ts, which sets the name on a card in Plex.
const files = [...['voxel.ts', 'kit.ts', 'scenes.ts', 'night.astro', 'cards.ts', 'letters.ts'].map((name) => `art/${name}`), 'keep.ts'];

fs.mkdirSync(path.join(to, 'art'), { recursive: true });
for (const file of files) {
  const text = fs.readFileSync(path.join(from, file), 'utf8').replace(/\r\n/g, '\n');
  const note = `// Copied from design (src/${file}) by design.mjs. Change it there, then run \`node design.mjs\`.\n`;
  // In an .astro file the line goes inside the frontmatter, which has to come first.
  fs.writeFileSync(path.join(to, file), file.endsWith('.astro') ? text.replace(/^---\n/, `---\n${note}`) : note + text);
}
console.log(`${files.length} files from ${from}`);
