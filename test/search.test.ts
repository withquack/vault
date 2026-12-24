/**
 * Whether search finds what readers type (src/search/find.ts), in the guides
 * as they were last built: `npm test` builds them first. A search that finds
 * the wrong guide is most often one whose guide lacks the reader's own word
 * for it, which goes in that guide's `words:`.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { searcher } from '../src/search/find.ts';
import type { Guide } from '../src/search/guides.ts';

const guides: Guide[] = JSON.parse(readFileSync(new URL('../dist/search.json', import.meta.url), 'utf8'));
const find = searcher(guides);

/** The game's folder a guide is in: "/minecraft/java-edition/mods/" is in "/minecraft/java-edition/". */
const gameOf = (url: string) => url.replace(/[^/]+\/$/, '');

/** What is typed among a game's guides, by the guide there that is to come first. */
const among: Record<string, string[]> = {
	'minecraft/java-edition/bedrock-friends': [
		'bedrock friends', 'bedrockfriends', 'cross play', 'mcpe', 'fwhitelist', 'whitelist bedrock player',
	],
	'minecraft/java-edition/bedrock-friends#when-your-server-doesnt-know-a-friend': [
		"The server doesn't know Quack Nobody9 yet. Turn the whitelist off until they have joined once, then tick Whitelist in their row.",
	],
	'minecraft/java-edition/bedrock-friends#when-a-friend-cant-join': [
		"Phones and tablets can't join Goose Island right now", 'Encountered a problem while downloading or applying resource pack.',
	],
	'minecraft/java-edition/crashes': [
		'crash', 'server crashed', 'server keeps crashing', 'mods crash', 'crash loop', "server won't start", "won't start", 'server not starting', 'stuck on starting',
		'keeps restarting', 'server restarted', 'server randomly restarts', 'server offline', 'crash report', 'exit code 137', 'corrupted world', 'Incompatible mods found!',
		'The server crashed at 04:03:22, and is started again', 'It crashed again at 04:03:30, so it stays down',
		"Could not execute entrypoint stage 'main' due to errors, provided by 'geeseclient' at 'geese.Client'!",
		'Mod geesemissing requires curios 5.3 or above', 'go back to yesterday', 'server restarts all the time', 'my server broke', 'server is broken',
	],
	'minecraft/java-edition/crashes#when-memory-or-storage-runs-out': [
		'out of memory', 'disk full', 'disk space', 'out of disk space', 'storage full', 'memory', 'more memory', 'change size', 'java.lang.OutOfMemoryError: Java heap space',
		'The server ran out of memory, all 4 GiB of it, at 04:03:22, and is started again',
		"The server's storage is full, 20 of 20 GiB, so it was stopped at 04:17:39",
	],
	'minecraft/java-edition/crashes#when-quackplane-cant-tell-why': [
		'neruina', "The server crashed, and QuackPlane can't tell why", 'Encountered an unexpected exception',
		'net.minecraft.ReportedException: Ticking entity', 'A single server tick took 60.00 seconds (should be max 0.05)',
		'The server has stopped responding! This is (probably) not a Paper bug.',
	],
	'minecraft/java-edition/crashes#going-back-to-a-backup': ['restore backup'],
	'minecraft/java-edition/data-packs': [
		'data pack', 'datapacks', 'datapack not working', 'terralith', 'custom crafting recipes', 'graves',
	],
	'minecraft/java-edition/data-packs#removing-a-data-pack': ['remove data pack', 'uninstall datapack'],
	'minecraft/java-edition/data-packs#when-a-pack-doesnt-load': [
		'Failed to load datapacks', 'Missing metadata in pack file/x.zip', '[12:36:33] [main/WARN]: Missing data pack file/graves.zip', 'Missing data pack mod:terralith',
		'Failed to get element ResourceKey[minecraft:worldgen/biome / a:b]; Failed to get element ResourceKey[minecraft:dimension_type / a:b]',
		'Recoverable errors when loading section [-127, -4, -201]: (Unknown registry key in ResourceKey[minecraft:root / minecraft:worldgen/biome]: a:b -> using default)',
	],
	'minecraft/java-edition/data-packs#when-a-pack-doesnt-load or minecraft/java-edition/crashes#when-quackplane-cant-tell-why': [
		'java.util.concurrent.ExecutionException: java.lang.IllegalStateException: Overworld settings missing',
		'WorldGenSettings: Failed to get element ResourceKey[minecraft:worldgen/noise_settings / a:b]; No key preset in MapLike[{biomes:[{biome:"a:b"',
	],
	'minecraft/java-edition/griefing': [
		'grief', 'griefer', 'griefing', 'anti grief', 'protect my house', 'lock chest', 'worldguard', 'someone destroyed my house',
		'who stole from my chest', 'fabric grief protection', 'griefprevention', 'coreprotect',
	],
	'minecraft/java-edition/griefing#letting-players-claim-their-land': ['claim land', 'protect chest'],
	'minecraft/java-edition/griefing#protecting-the-spawn': ['protect spawn'],
	'minecraft/java-edition/griefing#undoing-what-a-griefer-did': ['rollback', 'undo griefing', 'someone griefed my server'],
	'minecraft/java-edition/griefing#protecting-builds-on-a-fabric-server': ['flan', 'ledger'],
	'minecraft/java-edition/homes': ['teleport', 'teleport player', 'let players teleport', 'tpa plugin', 'lobby'],
	'minecraft/java-edition/homes#adding-huskhomes': ['home', '/home', 'sethome', 'set home', 'tpa', 'rtp', 'huskhomes'],
	'minecraft/java-edition/homes#setting-warps-and-a-spawn': ['warp', 'how to make a warp', '/spawn'],
	'minecraft/java-edition/homes#when-essentialsx-refuses-a-command': ['essentialsx', 'You do not have access to that command.'],
	'minecraft/java-edition/inviting': [
		"can't connect", 'how do i add friends', 'own domain', 'invite link', 'join link', 'ip address', 'server address',
		'child account', 'add people', "people can't join", 'best way to invite friends', 'trying to join',
	],
	'minecraft/java-edition/inviting#when-minecraft-wont-let-them-in': ['server full'],
	'minecraft/java-edition/inviting or minecraft/java-edition/bedrock-friends': ["my friend can't join my server"],
	'minecraft/java-edition/lag': [
		'lag', 'laggy', 'server lagging', 'lag spikes', 'my server is slow', 'fix lag', 'block lag', 'rubber banding', 'tps', 'low tps',
		'mspt', 'tick query', 'cpu', 'spark', 'high ping', 'optimize server', 'mods for performance', 'chunks loading slowly',
		'my server is very laggy', 'server froze', 'server is frozen',
	],
	'minecraft/java-edition/lag#checking-your-server': [
		'tick time', "Can't keep up! Is the server overloaded? Running 6903ms or 138 ticks behind",
		"The server can't keep up, so the game goes at 78% of its speed.",
		"The game is running, but can't keep up with the target tick rate",
	],
	'minecraft/java-edition/lag#making-land-beforehand': ['chunky', 'pregenerate world', 'pregen', 'make land', 'stop making land', 'generate chunks beforehand'],
	'minecraft/java-edition/modpacks': [
		'mod pack', 'mod packs', 'install modpack', 'fabric modpack', 'forge modpack',
		'how much ram do i need for mods', 'all the mods', 'rlcraft', 'building a mod pack',
	],
	'minecraft/java-edition/modpacks#updating-and-removing-the-pack': ['remove modpack', 'uninstall modpack'],
	'minecraft/java-edition/mods': [
		'mods', 'server wont start after adding mod', 'mod mismatch',
		'how should i add mods', 'using mods', 'mod is not working',
	],
	'minecraft/java-edition/mods#updating-and-removing-mods': ['removed a mod now server wont start', 'server wont start without mod', 'uninstall mod'],
	'minecraft/java-edition/mods or minecraft/java-edition/modpacks': ['curseforge', 'curse forge'],
	'minecraft/java-edition/mods or minecraft/java-edition/software': ['fabric', 'neo forge', 'mod loader'],
	'minecraft/java-edition/new-world': [
		'newworld', 'new map', 'reset world', 'start over', 'delete world', 'seed', 'change seed', 'super flat', 'lost world', 'my world is gone', 'multiple worlds',
		'start a fresh world', 'my inventory is gone', 'my builds are gone', 'what i built is gone', 'my house is gone', 'everything is gone',
	],
	'minecraft/java-edition/new-world#making-a-new-world': ['find seed', 'where do i find the seed'],
	'minecraft/java-edition/new-world#resetting-the-nether-or-the-end': [
		'reset nether', 'reset the end', 'delete nether', 'ender dragon', 'respawn the dragon', 'new end cities',
	],
	'minecraft/java-edition/new-world or minecraft/java-edition/worlds': ['old world', 'switch back to old world'],
	'minecraft/java-edition/operators': [
		'op', 'give op', 'operater', 'admin', 'make my friend admin', 'give items', 'who gave him op', 'took op away',
		'unknown command', 'tp Goose<--[HERE] Unknown or incomplete command, see below for error',
	],
	'minecraft/java-edition/operators#using-commands': ['commands', 'use commands', 'make it day', 'tp', 'command list'],
	'minecraft/java-edition/plugins': [
		'plugin', 'plugns', 'how to install plugins', 'bukkit', 'open port', 'open a port', 'port forwarding', 'bluemap',
		'blue map', 'dynmap', 'multiverse', 'best way to add plugins', 'guide to plugins', 'use plugins', 'broken plugin',
	],
	'minecraft/java-edition/plugins#updating-and-removing-plugins': ['remove plugin', 'uninstall plugin', 'delete plugin'],
	'minecraft/java-edition/plugins#when-a-plugin-doesnt-work': [
		'plugin not working', 'plugins not loading', "Could not load plugin 'Essentials.jar' in folder 'plugins'",
		"Could not load 'plugins/Essentials.jar' in 'plugins'",
	],
	'minecraft/java-edition/plugins or minecraft/java-edition/mods': ['voicechat', 'simple voice chat'],
	'minecraft/java-edition/ranks': [
		'ranks', 'rank plugin', 'luckperms', 'luck perms', 'moderator', 'staff', 'permissions', 'permission plugin', 'you do not have permission',
		"I'm sorry, but you do not have permission to perform this command. Please contact the server administrators if you believe that this is a mistake.",
	],
	'minecraft/java-edition/ranks#making-a-rank': ['how to make ranks'],
	'minecraft/java-edition/ranks#showing-ranks-in-chat': ['prefix', 'chat prefix', 'tab list'],
	'minecraft/java-edition/ranks#making-ranks-on-a-modded-server': ['luckperms fabric'],
	'minecraft/java-edition/resource-pack': [
		'resource pack', 'resourcepack', 'texturepack', 'resource pack not loading',
		'force everyone to use my resource pack',
	],
	'minecraft/java-edition/resource-pack#using-a-pack-of-your-own': ['update resource pack'],
	'minecraft/java-edition/settings': [
		'serversettings', 'difficulty', 'dificulty', 'max players', 'more players', 'motd', 'render distance',
		'game mode', 'change game mode', 'creative mode', 'survival mode', 'peaceful mode', 'hardcore', 'hardcore mode',
		'gamerules', 'game rules', 'keep inventory', 'keepInventory', 'how to keep items when you die', 'mob griefing',
		'creeper', 'stop creepers blowing up', 'sleep one player', 'command blocks', 'allow flight', 'flying kicked',
		'server icon not showing', 'afk kick', 'idle timeout', 'always day', 'stop fire spreading', 'locator bar',
		'disable nether', 'world border', 'worldborder', 'keep inventory not working in nether', 'slots',
		'how to turn on command blocks', 'i cant break blocks near spawn',
	],
	'minecraft/java-edition/software': [
		'change software', 'server type', 'server jar', 'modloader', 'change from paper to fabric', 'switch to forge',
		'switch to neoforge', 'install fabric', 'install forge', 'install neoforge', 'change to paper', 'fabric or forge',
		'forge or neoforge', 'plugins and mods', 'vanilla server', 'purpur', 'quilt', 'mohist', 'which software should i choose',
	],
	'minecraft/java-edition/software#going-back': ['back to paper'],
	'minecraft/java-edition/settings#setting-the-spawn-point': ['set spawn', 'change spawn point', 'setworldspawn'],
	'minecraft/java-edition/settings#changing-game-rules': [
		'i died and lost my items', 'dont lose items when you die', 'keep my stuff when i die', 'disable tnt', 'stop creepers from destroying blocks',
	],
	'minecraft/java-edition/settings#changing-serverproperties': ['color in motd', 'cant build', 'cant build at spawn'],
	'minecraft/java-edition/settings#having-players-agree-to-your-rules': ['code of conduct', 'server rules', 'rules before joining'],
	'minecraft/java-edition/settings or minecraft/java-edition/operators': ['gamemode', 'stop rain'],
	'minecraft/java-edition/version': ['minecraftversion', '1.21.11', '26.3', 'update to 1.20.1', 'unsupported java version'],
	'minecraft/java-edition/version#updating-your-server': ['update', 'update server', 'update minecraft'],
	'minecraft/java-edition/version#going-back-to-an-older-version': ['undo update', 'older version'],
	'minecraft/java-edition/version#letting-other-versions-join': [
		'viaversion', 'let older versions join', 'friends have a newer version', "different version can't join",
	],
	'minecraft/java-edition/version#when-a-plugin-or-mod-needs-a-newer-java': ['needs java 25', 'UnsupportedClassVersionError'],
	'minecraft/java-edition/version#when-the-console-says-your-server-is-behind': [
		'builds behind', '*** Currently you are 12 builds behind ***',
		'However, you are 1 release behind the latest stable release (26.3)!',
		'*** You are running an outdated version of Minecraft, which is 1 release and 12 builds behind!',
	],
	'minecraft/java-edition/whitelist': [
		'whitelist', 'whitlist', 'white list', 'white-list', 'whitelist off', 'private server', 'online mode', 'offline mode',
		'cracked players', 'kick someone', 'ban someone', 'ban player', 'unban', 'password', 'server password',
		'only friends', 'kick a player',
	],
	'minecraft/java-edition/whitelist#keeping-one-player-out': ['ban'],
	'minecraft/java-edition/whitelist or minecraft/java-edition/operators': ['kick player'],
	'minecraft/java-edition/worlds': [
		'upload world', 'upload my world', 'world folder', 'copy my singleplayer world', 'nether missing',
		'inventory lost after moving world', 'i brought my world', 'move server world to singleplayer',
	],
	'minecraft/java-edition/worlds#moving-a-world-from-another-server': ['transfer my world to the server', 'migrate server'],
	'minecraft/java-edition/worlds#converting-a-bedrock-edition-world': [
		'convert bedrock world', 'bedrock to java',
		"Mudflats is a Bedrock world, and this server runs Java Edition: the two can't open each other's worlds.",
	],
	'minecraft/java-edition/worlds#downloading-your-servers-world': [
		'download world', 'download my world', 'download server world', 'download world to singleplayer', 'saves folder',
		'server world wont open in singleplayer',
	],
	'minecraft/java-edition/new-world#resetting-unused-land': [
		'world too big', 'make world smaller', 'how to make the world smaller', 'delete unused chunks', 'trim world',
	],
	'minecraft/java-edition/xray': ['xray', 'x-ray', 'x ray', 'stop xray', 'hacker', 'anti cheat'],
	'minecraft/java-edition/xray#hiding-ores-on-a-paper-server': ['anti xray', 'hide ores'],
	'minecraft/java-edition/xray#hiding-ores-on-a-fabric-or-neoforge-server': ['antixray fabric'],
	'minecraft/java-edition/xray#finding-out-who-cheats': ['who mined diamonds', 'someone is cheating'],
	'minecraft/bedrock-edition/addons': [
		'add on pack', 'mc addon', 'mc pack', 'behaviour pack', 'resource pack', 'texture pack', 'texturepack', 'my add on broke',
	],
	'minecraft/bedrock-edition/addons#installing-add-ons': ['achievements addon'],
	'minecraft/bedrock-edition/addons#updating-and-removing-add-ons': ['update addon', 'remove addon', 'uninstall addon', 'delete add-on'],
	'minecraft/bedrock-edition/addons#when-an-add-on-doesnt-work': [
		'addon not working', 'addons dont work', 'beta apis', 'content log', 'min_engine_version', 'Pack Stack - None',
	],
	'minecraft/bedrock-edition/allowlist': [
		'allow list', 'whitelist', 'ban', 'unban', 'password', 'offline mode',
		'let only friends join',
	],
	'minecraft/bedrock-edition/allowlist#turning-the-allowlist-on-or-off': [
		"won't start", 'server not starting', 'online-mode',
		'Using an allowlist without online authentication can be dangerous and is not allowed.',
	],
	'minecraft/bedrock-edition/consoles': ['play station', 'x box', 'nintendo switch'],
	'minecraft/bedrock-edition/inviting': [
		'phone', 'port', 'cant connect', 'child account', 'java players', 'can java players join',
		'play with my kids',
	],
	'minecraft/bedrock-edition/new-world': ['new world', 'new seed', 'realistic seed', 'lost world', 'world gone', 'my builds are gone'],
	'minecraft/bedrock-edition/new-world#making-a-new-world': ['find seed'],
	'minecraft/bedrock-edition/operators': [
		'moderator', 'cheats', 'teleport', 'unknown command',
		'Unknown command: gamemode. Please check that the command exists and that you have permission to use it.',
	],
	'minecraft/bedrock-edition/operators#letting-operators-use-cheats': ["Cheats aren't enabled in this world."],
	'minecraft/bedrock-edition/operators#using-commands': ['commands', 'make it day', 'stop rain', 'give items', 'send message'],
	'minecraft/bedrock-edition/settings': [
		'player limit', 'more players', 'game mode', 'creative mode', 'daylight cycle', 'coordinates', 'phantoms', 'slots', 'laggy',
		'increase simulation distance',
	],
	'minecraft/bedrock-edition/settings#setting-the-spawn-point': ['set spawn', 'spawn point'],
	'minecraft/bedrock-edition/updating': ['latest version', 'server version', 'update server', '26.71'],
	'minecraft/bedrock-edition/updating or minecraft/bedrock-edition/inviting': ['outdated server'],
	'minecraft/bedrock-edition/worlds': ['transfer world', 'realm', 'broken world'],
	'minecraft/bedrock-edition/worlds#converting-a-java-edition-world': [
		'convert java world', 'java to bedrock',
		"Mudflats is a Java world, and this server runs Bedrock Edition: the two can't open each other's worlds.",
	],
	'minecraft/bedrock-edition/worlds#downloading-your-servers-world': ['download world', 'download my world'],
	'minecraft/bedrock-edition/worlds#when-your-world-is-corrupted': ['corrupted world', 'damaged world'],
	'terraria/commands': [
		'admin', 'op', 'console', 'change time', 'make it day', 'broadcast', 'who is online',
		'use commands', 'skip the night', 'send a message to all players',
	],
	'terraria/inviting': [
		'playstation', 'server password', 'kick', 'whitelist', 'slots', "can't connect", 'lost connection', 'unban',
		'how to join on ps4',
	],
	'terraria/mods': ['calamity mod', 'workshop mods', 'mod pack', '1.4.4.9', 'download mods'],
	'terraria/mods#updating-and-removing-mods': ['uninstall mod'],
	'terraria/new-world': [
		'expert mode', 'master mode', 'world size', 'special seeds', 'drunk world', 'not the bees',
		'make a big world',
	],
	'terraria/new-world#choosing-corruption-or-crimson': ['corruption', 'crimson', 'evil'],
	'terraria/worlds': ['lost world', 'stuck on starting', 'download world to my pc', 'broken world', 'world got corrupted'],
	'terraria/worlds#downloading-your-servers-world': ['download world'],
	'terraria/worlds#when-your-world-doesnt-load': ["won't start", "server doesn't start", 'not starting'],
	'hytale/inviting': ["can't join", "can't connect", 'server asks for authentication', 'join by ip'],
	'hytale/inviting#sending-friends-the-address': ['add server', 'how do friends join'],
	'hytale/inviting#when-hytale-wont-let-them-in': ['server full', 'version mismatch', 'world not loading', 'wrong password'],
	'hytale/inviting#connecting-your-hytale-account': ['log in', 'needs a Hytale login', 'log in with another account', 'hytale account'],
	'hytale/mods': ['mod', 'plugins', "won't start", 'server not starting'],
	'hytale/mods#removing-a-mod': ['uninstall mod'],
	'hytale/new-world': [
		'new world', 'seed', 'world seed', 'reset world', 'delete world', 'start over', 'lost world',
		'how do i change the world', 'what i built is gone',
	],
	'hytale/operators': ['operator', 'uuid'],
	'hytale/operators#using-commands': ['commands', 'make it day', 'teleport', 'send message'],
	'hytale/settings': ['view distance', 'pvp', 'laggy', 'slots', 'fall damage', 'longer days', 'set spawn'],
	'hytale/settings#turning-off-the-death-penalty': ['keep inventory', 'keep items on death', 'death penalty', 'i died and lost my items'],
	'hytale/updating': ['update', '0.8.3'],
	'hytale/whitelist': ['whitelist', 'white list'],
	'hytale/whitelist#keeping-one-player-out': ['ban', 'kick', 'unban', 'keep a player out'],
	'hytale/worlds': ['import save'],
	'hytale/worlds#downloading-your-servers-world': ['download world'],
	'valheim/admins or valheim/whitelist': ['steam id'],
	'valheim/inviting': [
		'password', 'crossplay', 'cross play', 'cross-play', 'ps5', 'public server', 'slots', 'player limit', 'max players',
		'server list', "can't connect",
	],
	'valheim/modifiers': [
		'difficulty', 'world modifiers', 'preset', 'hardcore', 'hard mode', 'easy mode', 'creative mode', 'raids', 'no raids',
		'portals', 'ore through portals', 'no map', 'death penalty', 'keep items on death', 'keep inventory', 'drop rate',
		'more resources', 'free building', 'server settings', 'change settings', 'more loot', 'let friends teleport metal', 'i died and lost my skills', 'no build cost',
	],
	'valheim/mods': ['r2 modman', 'bep inex', 'download mods', 'stuck on starting', 'how do i use mods', 'friends need the mods too'],
	'valheim/mods#updating-and-removing-mods': ['uninstall mod'],
	'valheim/mods#when-your-server-doesnt-start': ["won't start", 'server not starting'],
	'valheim/new-world': ['new world', 'seed', 'world seed', 'reset world', 'delete world', 'start over'],
	'valheim/whitelist': ['ban'],
	'valheim/worlds': ['world upload', 'lost world', 'world gone', 'world got corrupted'],
	'valheim/worlds#downloading-your-servers-world': ['download world'],
};

/** What is typed anywhere else. Where the games' guides have one name, Java Edition's is first, as the site has them. */
const anywhere: Record<string, string[]> = {
	'minecraft/java-edition/bedrock-friends': [
		'geyser', 'floodgate', 'flood gate', 'crossplay java bedrock', 'can bedrock join java',
		'bedrock players on java server', 'can bedrock players join', "bedrock player can't join", 'play java on phone',
	],
	'minecraft/java-edition/bedrock-friends or minecraft/bedrock-edition/consoles': ['xbox friends on java server'],
	'minecraft/java-edition/crashes': [
		'crash', 'server crashed', 'crash report', 'incompatible mods', 'Incompatible mods found!', "won't start", "server doesn't start", "server didn't start", 'memory',
		'why did my server restart', 'server offline', 'upgrade plan', 'help server crashed',
	],
	'minecraft/java-edition/crashes#when-memory-or-storage-runs-out': ['disk space', 'more storage', 'need more memory'],
	'minecraft/java-edition/data-packs': ['data pack', 'data packs', 'datapack', 'vanilla tweaks'],
	'minecraft/java-edition/inviting': [
		'invite friends', 'custom domain', "can't join", 'my friends cannot join', "can't connect", 'i cannot connect', 'connection lost', 'disconnected', 'connection refused',
		'connection timed out', 'outdated client', 'unknown host', 'invalid session', 'you are not white-listed', 'Connection refused: no further information',
		'Failed to verify username!', 'The server is full!', 'You are banned from this server',
	],
	'minecraft/java-edition/modpacks': ['modpack', 'modpacks', 'mod pack', 'mrpack', 'cobblemon', 'neoforge modpack'],
	'minecraft/java-edition/mods': [
		'mods', 'more mods', 'need help with mods', 'install mods', 'java mods', 'mods 1.20.1', 'modded', 'fabric api',
		'Internal Exception: io.netty.handler.codec.DecoderException',
	],
	'minecraft/java-edition/mods or minecraft/java-edition/plugins or minecraft/java-edition/modpacks': ['modrinth'],
	'minecraft/java-edition/mods or minecraft/java-edition/software': ['forge', 'neoforge'],
	'minecraft/java-edition/new-world': ['new world', 'create world', 'create a new world', 'change map', 'seed', 'superflat', 'amplified', 'lost world'],
	'minecraft/java-edition/new-world or terraria/new-world': ['world seed'],
	'minecraft/java-edition/lag': ['im lagging'],
	'minecraft/java-edition/operators': ['deop', 'am i op'],
	'minecraft/java-edition/operators or valheim/admins': ['admin', 'how to become admin'],
	'minecraft/java-edition/griefing': ['griefing', 'land claim', 'coreprotect'],
	'minecraft/java-edition/homes': ['sethome', 'let players teleport', 'essentials'],
	'minecraft/java-edition/ranks': ['ranks', 'luckperms', 'vip'],
	'minecraft/java-edition/xray': ['xray', 'anti-xray', 'antixray'],
	'minecraft/java-edition/plugins': ['install plugins', '1.19.4 plugins', 'spigot', 'hangar', 'votifier', 'worldedit'],
	'minecraft/java-edition/plugins or minecraft/java-edition/mods': ['voice chat'],
	'minecraft/java-edition/resource-pack': ['resourcepack', "Server resource pack couldn't be applied"],
	'minecraft/java-edition/resource-pack or minecraft/bedrock-edition/addons': ['texture pack', 'texturepacks'],
	'minecraft/java-edition/settings': [
		'server settings', 'more players', 'game mode', 'keep inventory', 'keep_inventory', 'keepinventory', 'server icon', 'server-icon.png',
	],
	'minecraft/java-edition/settings or minecraft/java-edition/operators': ['spawn protection'],
	'minecraft/java-edition/software': ['paper to fabric', 'install forge', 'fabric server', 'vanilla server', 'server jar', 'papermc'],
	'minecraft/java-edition/version': [
		'26.4', '1.20.1', 'update to 26.4', 'change version to 1.21.4', 'downgrade', 'downgrade to 1.20.4', 'java version',
		'java 21', 'UnsupportedClassVersionError', 'viaversion',
	],
	'minecraft/java-edition/whitelist': ['whitelist', 'white list', 'ban', 'kick', 'pardon', 'online-mode', 'online mode', 'cracked', 'password', 'private server'],
	'minecraft/java-edition/worlds': ['upload world', 'singleplayer', 'download world'],
	'minecraft/java-edition/worlds#moving-a-world-from-another-server': ['ftp', 'sftp', 'filezilla', 'winscp'],
	'minecraft/java-edition/new-world#resetting-unused-land': ['world too big'],
	'minecraft/java-edition/worlds or minecraft/java-edition/new-world or minecraft/java-edition/settings': ['nether'],
	'minecraft/bedrock-edition/addons': [
		'addon', 'addons', 'add-ons', 'add ons', 'mcpack', 'behavior pack', 'manifest.json', 'experimental features',
	],
	'minecraft/bedrock-edition/allowlist': ['allowlist', 'allow list'],
	'minecraft/bedrock-edition/consoles': ['ps5', 'xbox', 'switch', 'BedrockConnect', '26.70'],
	'minecraft/bedrock-edition/operators#letting-operators-use-cheats': ['achievements', 'achievements disabled'],
	'minecraft/bedrock-edition/inviting': [
		'port 19132', 'unable to connect to world', "You're not invited to play on this server", 'Wow this server is popular',
	],
	'minecraft/bedrock-edition/worlds': ['mcworld'],
	'minecraft/bedrock-edition/worlds#when-your-world-is-corrupted': [
		'LevelDB worlds/Quackcraft/db status NOT OK(Corruption: CURRENT points to a non-existent file: NotFound: file not found). Trying repair.',
	],
	'terraria/inviting': ['terraria password', 'terraria mobile'],
	'terraria/inviting#when-terraria-wont-let-them-in': ['terraria server full'],
	'terraria/inviting or terraria/new-world': ['journey', 'journey mode'],
	'terraria/worlds#finding-your-world': ['where is my terraria world saved'],
	'terraria/mods': ['tmodloader', 'tmod loader', 'calamity'],
	'terraria/worlds#when-your-world-doesnt-load': ['1\t\t(LaterVersion) Mudflats', '1\t\t(UnknownError) Mudflats', 'Load failed!  No backup found.', 'LaterVersion'],
	'hytale/inviting': ['authenticate hytale', '5520', 'hytale login'],
	'hytale/inviting#when-hytale-wont-let-them-in': [
		'hytale failed to connect to server', 'Your game client needs to be updated. Server version: 2026.12.10',
	],
	'hytale/mods': ['hytale mods'],
	'hytale/new-world': ['hytale seed', 'hytale new world'],
	'hytale/operators': ['hytale op'],
	'hytale/settings': ['fall damage', 'MaxViewRadius'],
	'hytale/updating': ['auto update'],
	'hytale/whitelist': ['hytale whitelist'],
	'hytale/whitelist#keeping-one-player-out': ['ban a player hytale'],
	'hytale/worlds': ['hytale world upload'],
	'valheim/admins': ['valheim admin'],
	'valheim/inviting': ['valheim password', 'join code', 'joincode'],
	'valheim/inviting#changing-the-password-and-who-can-join': ['Error bad password:Invalid password'],
	'valheim/inviting#when-valheim-wont-let-them-in': ['valheim update', 'how to update valheim server'],
	'valheim/worlds#when-your-world-doesnt-load': [
		'Failed to load world with name "Quackcraft", data error MissingDB.', 'World load failed mid-file. Exiting without save. Check backups!',
	],
	'valheim/modifiers': ['world modifiers', 'valheim difficulty', 'valheim hardcore', 'setworldpreset', 'raids'],
	'valheim/mods': ['bepinex', 'thunderstore', 'thunder store', 'valheim plus'],
	'valheim/new-world': ['valheim seed', 'valheim new world'],
	'quackplane/api': [
		'api', 'api key', 'api token', 'bearer', 'curl', 'discord bot', 'python script', 'restart command api', 'rcon',
	],
};

/** What no guide is about: better nothing than whatever starts alike. */
const nowhere = ['asdfgh', 'invoice', 'mysql', 'refund', 'roblox', 'shcematic', 'vpn', 'wordpress'];

/** Each search whose first result is another guide than one of those it should be, and what it is. */
const astray = (searches: Record<string, string[]>, from: (guide: string) => string) =>
	Object.entries(searches).flatMap(([answers, all]) =>
		all.flatMap((typed) => {
			const wanted = answers.split(' or ').map((answer) => `/${answer.replace(/#|$/, '/$&')}`);
			const first = find(typed, from(wanted[0].replace(/#.*/, ''))).hits[0]?.url;
			return first && wanted.some((url) => first === url || first.startsWith(`${url}#`)) ? [] : `${typed} → ${first}, not ${answers}`;
		})
	);

test('among a game’s guides, a search leads to its own guide', () => assert.deepEqual(astray(among, gameOf), []));

test('anywhere else, a search leads to the guide that is meant', () => assert.deepEqual(astray(anywhere, () => ''), []));

test('what no guide is about finds nothing', () =>
	assert.deepEqual(nowhere.filter((typed) => find(typed).hits.length), []));

test('where no game is meant yet, no game’s best is left out for another’s', () => {
	const best: Record<string, string[]> = {
		gamerules: ['minecraft/java-edition/settings', 'minecraft/bedrock-edition/settings'],
		hardcore: ['valheim/modifiers', 'minecraft/java-edition/settings'],
		'keep inventory': ['minecraft/java-edition/settings', 'minecraft/bedrock-edition/settings', 'valheim/modifiers', 'hytale/settings'],
		'mod pack': ['minecraft/java-edition/modpacks', 'terraria/mods', 'hytale/mods', 'minecraft/bedrock-edition/addons'],
		motd: ['hytale/settings', 'minecraft/java-edition/settings'],
		'server full': ['minecraft/java-edition/inviting', 'minecraft/bedrock-edition/allowlist', 'terraria/inviting', 'valheim/inviting'],
	};
	const missing = Object.entries(best).flatMap(([typed, all]) => {
		const shown = find(typed).hits.map(({ url }) => url.replace(/#.*/, ''));
		return all.filter((guide) => !shown.includes(`/${guide}/`)).map((guide) => `${typed}: ${guide}`);
	});
	assert.deepEqual(missing, []);
});

test('guides of one name are in the site’s order of games', () =>
	assert.deepEqual(
		find('install mods').hits.slice(0, 4).map(({ url }) => url),
		['/minecraft/java-edition/mods/', '/terraria/mods/', '/hytale/mods/', '/valheim/mods/']
	));

test('a result shows the passage about the word that says most, the row that is named so, or the title that has it all', () => {
	const shown = (typed: string, game: string) =>
		find(typed, `/minecraft/${game}/`).hits[0].text.map(({ text }) => text).join('');
	assert.match(shown('hardcore mode', 'java-edition'), /^hardcore: /);
	assert.match(shown('can bedrock join java', 'java-edition'), /^Two plugins, Geyser and Floodgate, /);
	assert.match(shown('disable nether', 'java-edition'), /^allow_entering_nether_using_portals: /);
	assert.match(shown('keep inventory', 'bedrock-edition'), /^keepinventory: /);
	assert.equal(shown('addon not working', 'bedrock-edition'), 'When an add-on doesn’t work');
	assert.equal(shown('reset nether', 'java-edition'), 'Resetting the Nether or the End');
});

test('a message pasted from a game leads to a row that quotes it, and shows its answer', () => {
	const rows = guides.flatMap(({ url, sections }) =>
		sections.flatMap(({ id, passages }) =>
			passages.filter((passage) => passage.includes('\n')).map((passage) => {
				const messages = passage.split('\n');
				return { at: id ? `${url}#${id}` : url, answer: messages.pop()!, messages };
			})
		)
	);
	assert.ok(rows.length > 40, `only ${rows.length} rows of messages`);

	/** A message without its codeword, and its letters alone: Paper has "whitelisted" where Minecraft has "white-listed". */
	const plain = (message: string) => message.replace(/ (or )?“[^”]*”|:$/g, '');
	const letters = (message: string) => message.toLowerCase().replace(/[^\p{L}…]/gu, '');

	const wrong = rows.flatMap(({ at, messages }) =>
		messages.filter((message) => plain(message).includes(' ')).flatMap((message) => {
			const game = gameOf(at.replace(/#.*/, ''));
			const quotes = (pasted: string, said: (message: string) => string) =>
				['', game].flatMap((from) => {
					const hit = find(pasted, from).hits[0];
					const shown = hit?.text.map(({ text }) => text).join('') ?? '';
					// Where no game is meant yet, another game's that has it all and goes on is as good: Hytale's "You are not
					// whitelisted!" is in Java's "You are not white-listed on this server!".
					const same = (other: string) => (from ? said(other) === said(message) : said(other).includes(said(message)));
					const right = rows.some((row) => row.at === hit?.url && row.messages.some((other) => same(other) && shown === `${other} ${row.answer}`));
					return right ? [] : `${pasted} (from ${from || 'home'}) → ${hit?.url}: ${shown.slice(0, 90)}`;
				});
			// Whole, with its codeword; without it; and as a game says it, with a number and more after it.
			return [
				...quotes(message, letters),
				...[plain(message), `${plain(message).replace('…', '12')} (code 7: see the log)`].flatMap((pasted) =>
					quotes(pasted, (said) => letters(plain(said)))
				),
			];
		})
	);
	assert.deepEqual(wrong, []);
});
