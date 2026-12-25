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
		'bedrock friends', 'bedrockfriends', 'cross play', 'mcpe', 'whitelist bedrock player',
		'allow bedrock players',
	],
	'minecraft/java-edition/bedrock-friends#letting-a-friend-in': [
		'fwhitelist', 'Turn the whitelist off until they join',
		"The server doesn't know Quack Nobody9 yet. They have to join once with the whitelist off, and anyone with the address can join meanwhile.",
	],
	'minecraft/java-edition/bedrock-friends#when-a-friend-cant-join': [
		"Phones and tablets can't join Goose Island right now", 'Encountered a problem while downloading or applying resource pack.',
	],
	'minecraft/java-edition/choosing-plugins': [
		'mc server plugin suggestions',
		'best plugins', 'recommended plugins', 'must have plugins', 'good plugins', 'which plugins',
	],
	'minecraft/java-edition/choosing-plugins#for-survival': [
		'survival plugins', 'graves', 'death chest', 'timber', 'tree feller', 'vein miner', 'mcmmo', 'skills', 'jobs', 'trade',
		'trading', 'sit', 'chairs', 'backpacks', 'sort chests', 'invisible item frames',
		'lifesteal', 'silk touch spawners', 'manhunt',
	],
	'minecraft/java-edition/choosing-plugins#for-your-spawn': [
		'npc', 'hologram', 'floating text', 'scoreboard', 'kits', 'starter kit', 'daily rewards',
	],
	'minecraft/java-edition/choosing-plugins#for-talking-and-keeping-order': ['restore inventory', 'proximity chat'],
	'minecraft/java-edition/choosing-plugins#keeping-order-with-essentialsx': ['mute', 'mute a player', 'tempban', 'vanish', 'invsee', 'nicknames', 'playtime', 'welcome message', 'change join message'],
	'minecraft/java-edition/crashes': [
		'server stopped by itself',
		'crash', 'server crashed', 'server keeps crashing', 'mods crash', 'crash loop', "server won't start",
		"won't start", 'server not starting', 'stuck on starting', 'keeps restarting', 'server restarted',
		'server randomly restarts', 'server offline', 'exit code 137', 'Incompatible mods found!',
		'The server crashed at 04:03:22, and is started again', 'It crashed again at 04:03:30, so it stays down',
		"Could not execute entrypoint stage 'main' due to errors, provided by 'geeseclient' at 'geese.Client'!",
		'Mod geesemissing requires curios 5.3 or above', 'server restarts all the time', 'my server broke',
		'server is broken',
		'server not working', 'unable to access jarfile',
	],
	'minecraft/java-edition/crashes#when-memory-or-storage-runs-out': [
		'out of memory', 'disk full', 'disk space', 'out of disk space', 'storage full', 'memory', 'more memory',
		'change size', 'java.lang.OutOfMemoryError: Java heap space',
		'The server ran out of memory, all 4 GiB of it, at 04:03:22, and is started again',
		"The server's storage is full, 20 of 20 GiB, so it was stopped at 04:17:39", 'ram', 'more ram',
		'how to allocate more ram',
	],
	'minecraft/java-edition/crashes#when-quackplane-cant-tell-why': [
		'neruina', "The server crashed, and QuackPlane can't tell why", 'Encountered an unexpected exception',
		'net.minecraft.ReportedException: Ticking entity',
		'A single server tick took 60.00 seconds (should be max 0.05)',
		'The server has stopped responding! This is (probably) not a Paper bug.', 'crash report', 'watchdog',
		'where are the logs',
	],
	'minecraft/java-edition/crashes#going-back-to-a-backup': [
		'restore backup', 'corrupted world', 'go back to yesterday',
	],
	'minecraft/java-edition/data-packs': [
		'data pack', 'datapacks', 'datapack not working', 'custom crafting recipes',
	],
	'minecraft/java-edition/data-packs#starting-a-new-world-with-a-pack': ['terralith'],
	'minecraft/java-edition/data-packs#removing-a-data-pack': ['remove data pack', 'uninstall datapack'],
	'minecraft/java-edition/data-packs#installing-a-data-pack': ['where do datapacks go'],
	'minecraft/java-edition/data-packs#when-a-pack-doesnt-load': [
		'Failed to load datapacks', 'Missing metadata in pack file/x.zip', '[12:36:33] [main/WARN]: Missing data pack file/graves.zip', 'Missing data pack mod:terralith',
		'Failed to get element ResourceKey[minecraft:worldgen/biome / a:b]; Failed to get element ResourceKey[minecraft:dimension_type / a:b]',
		'java.util.concurrent.ExecutionException: java.lang.IllegalStateException: Overworld settings missing',
		'WorldGenSettings: Failed to get element ResourceKey[minecraft:worldgen/noise_settings / a:b]; No key preset in MapLike[{biomes:[{biome:"a:b"',
		'Recoverable errors when loading section [-127, -4, -201]: (Unknown registry key in ResourceKey[minecraft:root / minecraft:worldgen/biome]: a:b -> using default)',
	],
	'minecraft/java-edition/griefing': [
		'grief', 'griefer', 'griefing', 'anti grief', 'protect my house', 'fabric grief protection', 'griefprevention',
		'coreprotect', 'someone griefed my server',
	],
	'minecraft/java-edition/griefing#letting-players-claim-their-land': [
		'claim land', 'protect chest', 'lock chest', 'golden shovel',
	],
	'minecraft/java-edition/griefing#protecting-the-spawn': ['protect spawn', 'worldguard'],
	'minecraft/java-edition/griefing#putting-one-place-back': [
		'someone destroyed my house', 'my house burned down', 'creeper blew up my house', 'restore part of a world',
		'restore a chunk', 'corrupted chunk', 'put one place back', 'my dog died',
	],
	'minecraft/java-edition/griefing#undoing-what-one-player-did': ['rollback', 'undo griefing', 'who stole from my chest'],
	'minecraft/java-edition/griefing#protecting-builds-on-a-fabric-server': ['flan', 'ledger'],
	'minecraft/java-edition/economy': ['money', 'shop', 'sell', 'coins'],
	'minecraft/java-edition/economy#adding-money-and-a-shop': [
		'economy', 'economy plugin', 'how to add an economy to my server', 'balance', 'pay', 'baltop', 'sellall', 'vault', 'give player money',
	],
	'minecraft/java-edition/economy#changing-the-shops-prices': ['change shop prices'],
	'minecraft/java-edition/economy#letting-players-open-their-own-shops': [
		'player shops', 'chest shop', 'quickshop', 'let players open shops',
	],
	'minecraft/java-edition/economy#adding-an-auction-house': ['auction house', '/ah'],
	'minecraft/java-edition/discord': ['discord', 'discordsrv', 'link discord', 'link chat to discord', 'connect discord', 'connect discord to server', 'discord integration', 'discord chat'],
	'minecraft/java-edition/discord#making-the-bot': ['discord bot', 'make a discord bot'],
	'minecraft/java-edition/discord#connecting-your-server': ['copy channel id', 'discord channel id'],
	'minecraft/java-edition/discord#choosing-what-else-goes-to-discord': ['join messages', 'death messages', 'turn off join messages on discord'],
	'minecraft/java-edition/discord#running-commands-from-discord': ['run commands from discord', 'console commands discord'],
	'minecraft/java-edition/discord#letting-in-only-members-of-your-discord-server': ['discord whitelist', 'only discord members can join', 'link account', 'verify with discord'],
	'minecraft/java-edition/discord#when-discord-and-the-game-dont-hear-each-other': ['discord messages not showing in game', 'discord bot not working', 'DiscordSRV is disabled: your bot token is invalid.', 'missing intents'],
	'minecraft/java-edition/live-map': [
		'bluemap', 'blue map', 'dynmap', 'live map', 'web map', 'world map', 'map of my server', 'map plugin',
	],
	'minecraft/java-edition/live-map#adding-the-map': ['accept-download', 'BlueMap is missing important resources!'],
	'minecraft/java-edition/live-map#hiding-players': ['hide players on the map'],
	'minecraft/java-edition/live-map#saving-storage': ['map uses too much storage'],
	'minecraft/java-edition/live-map#when-you-change-worlds': ['map shows old world', 'bluemap multiverse'],
	'minecraft/java-edition/live-map#when-somethings-wrong': ['map is black', 'map not updating', 'bluemap lag'],
	'minecraft/java-edition/more-worlds': ['multiverse', 'several worlds', 'more worlds'],
	'minecraft/java-edition/more-worlds#adding-a-world': ['multiple worlds', 'second world', 'two worlds', 'mv create', 'void world'],
	'minecraft/java-edition/more-worlds#making-a-creative-world': [
		'creative world', 'separate inventories', 'how do i have a creative and a survival world',
	],
	'minecraft/java-edition/more-worlds#resetting-a-mining-world': ['resource world', 'mining world', 'reset resource world'],
	'minecraft/java-edition/more-worlds#bringing-in-a-map': ['mv import'],
	'minecraft/java-edition/more-worlds#starting-everyone-in-a-lobby': ['lobby', 'hub'],
	'minecraft/java-edition/more-worlds#changing-one-worlds-rules': ['disable pvp in one world'],
	'minecraft/java-edition/homes': ['teleport', 'teleport player', 'let players teleport', 'tpa plugin'],
	'minecraft/java-edition/homes#adding-huskhomes': ['home', '/home', 'sethome', 'set home', 'tpa', 'rtp', 'huskhomes'],
	'minecraft/java-edition/homes#setting-warps-and-a-spawn': ['warp', 'how to make a warp', '/spawn'],
	'minecraft/java-edition/homes#when-essentialsx-refuses-a-command': ['essentialsx', 'You do not have access to that command.'],
	'minecraft/java-edition/inviting': [
		"can't connect", 'how do i add friends', 'invite link', 'join link', 'server address', 'child account',
		'add people', 'best way to invite friends', 'trying to join',
	],
	'minecraft/java-edition/inviting#joining-with-the-address': ['own domain', 'ip address', 'which address do i give my friends'],
	'minecraft/java-edition/inviting#when-minecraft-wont-let-them-in': [
		'server full', "people can't join", "can't join", "child can't join",
		'timed out', 'connection reset', 'getsockopt', 'keeps disconnecting', 'you logged in from another location',
	],
	'minecraft/java-edition/inviting or minecraft/java-edition/bedrock-friends': ["my friend can't join my server"],
	'minecraft/java-edition/lag': [
		'how do i make my server faster',
		'lag', 'laggy', 'server lagging', 'lag spikes', 'my server is slow', 'fix lag', 'block lag', 'rubber banding',
		'cpu', 'spark', 'optimize server', 'mods for performance', 'my server is very laggy', 'server froze',
		'server is frozen',
		'optimization',
	],
	'minecraft/java-edition/lag#when-only-one-player-lags': ['high ping', 'fps', 'fps drops'],
	'minecraft/java-edition/lag#checking-your-server': [
		'tick time', "Can't keep up! Is the server overloaded? Running 6903ms or 138 ticks behind",
		"The server can't keep up, so the game goes at 78% of its speed.",
		"The game is running, but can't keep up with the target tick rate", 'tps', 'low tps', 'mspt', 'tick query',
	],
	'minecraft/java-edition/lag#making-land-beforehand': [
		'chunky', 'pregenerate world', 'pregen', 'make land', 'stop making land', 'generate chunks beforehand',
		'chunks loading slowly',
		'recommended view distance',
	],
	'minecraft/java-edition/lag#giving-the-game-less-to-do': ['optimization mods'],
	'minecraft/java-edition/modpacks': [
		'mod pack', 'mod packs', 'install modpack', 'fabric modpack', 'forge modpack', 'all the mods', 'rlcraft',
		'building a mod pack',
		'atm10', 'all the mods 10',
	],
	'minecraft/java-edition/modpacks#installing-a-modpack': ['how much ram do i need for mods'],
	'minecraft/java-edition/modpacks#updating-and-removing-the-pack': ['remove modpack', 'uninstall modpack'],
	'minecraft/java-edition/mods': [
		'can i play minecraft with mods on this server',
		'mods', 'server wont start after adding mod', 'how should i add mods', 'using mods',
	],
	'minecraft/java-edition/mods#adding-a-mod': ['mod is not working'],
	'minecraft/java-edition/mods#when-a-friend-cant-join': ['mod mismatch', 'took too long to log in', 'badly compressed packet', 'packet too big', 'packet fixer'],
	'minecraft/java-edition/mods#updating-and-removing-mods': ['removed a mod now server wont start', 'server wont start without mod', 'uninstall mod'],
	'minecraft/java-edition/mods or minecraft/java-edition/modpacks': ['curseforge', 'curse forge'],
	'minecraft/java-edition/mods or minecraft/java-edition/software': ['fabric', 'neo forge', 'mod loader'],
	'minecraft/java-edition/new-world': [
		'newworld', 'new map', 'reset world', 'start over', 'delete world', 'seed', 'change seed',
		'start a fresh world', 'everything is gone',
	],
	'minecraft/java-edition/new-world#what-carries-over': ['my inventory is gone'],
	'minecraft/java-edition/new-world#going-back-to-the-old-world': [
		'lost world', 'my world is gone', 'my builds are gone', 'what i built is gone',
		'my house is gone', 'switch between two worlds',
	],
	'minecraft/java-edition/new-world#making-a-new-world': ['find seed', 'where do i find the seed', 'super flat', 'generate new world'],
	'minecraft/java-edition/new-world#resetting-a-dimension-of-a-mod-or-data-pack': ['reset mining dimension', 'reset twilight forest', 'reset a dimension'],
	'minecraft/java-edition/new-world#resetting-the-nether-or-the-end': [
		'reset nether', 'reset the end', 'delete nether', 'ender dragon', 'respawn the dragon', 'new end cities',
	],
	'minecraft/java-edition/new-world or minecraft/java-edition/worlds': ['old world', 'switch back to old world'],
	'minecraft/java-edition/operators': [
		'op', 'operater', 'admin', 'make my friend admin', 'give items', 'took op away', 'unknown command',
		'tp Goose<--[HERE] Unknown or incomplete command, see below for error',
		'how to op myself',
	],
	'minecraft/java-edition/operators#making-a-player-an-operator': ['give op', 'who gave him op', 'how to make yourself admin'],
	'minecraft/java-edition/operators#using-commands': [
		'commands', 'use commands', 'make it day', 'tp', 'command list', 'creative mode', 'survival mode', 'change to creative',
		'find a village', 'force load chunks', 'private messages', 'restart my server every day', 'auto message', 'autosave', 'spectator mode', 'reset a player',
		'day length', 'longer days', 'kill all mobs',
	],
	'minecraft/java-edition/plugins': [
		'plugin', 'plugns', 'how to install plugins', 'bukkit', 'open port', 'open a port',
		'best way to add plugins', 'guide to plugins', 'use plugins',
	],
	'minecraft/java-edition/plugins#opening-a-port-for-a-plugin': ['port forwarding'],
	'minecraft/java-edition/plugins#updating-and-removing-plugins': ['remove plugin', 'uninstall plugin', 'delete plugin'],
	'minecraft/java-edition/plugins#when-a-plugin-doesnt-work': [
		'plugin not working', 'plugins not loading', "Could not load plugin 'Essentials.jar' in folder 'plugins'",
		"Could not load 'plugins/Essentials.jar' in 'plugins'", 'broken plugin',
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
	],
	'minecraft/java-edition/resource-pack#choosing-how-its-offered': ['force everyone to use my resource pack'],
	'minecraft/java-edition/resource-pack#using-a-pack-of-your-own': ['update resource pack'],
	'minecraft/java-edition/settings': [
		'serversettings', 'difficulty', 'dificulty', 'max players', 'more players', 'motd', 'render distance',
		'game mode', 'change game mode', 'peaceful mode', 'hardcore', 'hardcore mode',
		'gamerules', 'game rules', 'keep inventory', 'keepInventory', 'how to keep items when you die', 'mob griefing',
		'creeper', 'stop creepers blowing up', 'sleep one player', 'command blocks', 'allow flight', 'flying kicked',
		'server icon not showing', 'afk kick', 'idle timeout', 'always day', 'stop fire spreading', 'locator bar',
		'disable nether', 'world border', 'worldborder', 'keep inventory not working in nether',
		'how to turn on command blocks', 'i cant break blocks near spawn',
		'options',
	],
	'minecraft/java-edition/paper': ['vanilla settings', 'vanilla mechanics', 'dupe glitch', 'paper to vanilla'],
	'minecraft/java-edition/paper#allowing-duping-and-bedrock-breaking': [
		'tnt duping', 'allow tnt duping', 'carpet duper', 'tripwire dupe', 'sand duper', 'bedrock breaking',
		'cant break bedrock', 'attribute swapping', 'unsupported-settings', 'paper settings',
	],
	'minecraft/java-edition/paper#firing-large-tnt-cannons': ['tnt cannon', 'orbital strike cannon', 'max-tnt-per-tick'],
	'minecraft/java-edition/paper#when-a-mob-farm-is-slow': ['mob farm not working', 'gold farm', 'mob cap', 'farms'],
	'minecraft/java-edition/software': [
		'change software', 'server type', 'server jar', 'modloader', 'change from paper to fabric', 'change to paper',
		'fabric or forge', 'forge or neoforge', 'plugins and mods', 'mohist', 'which software should i choose',
	],
	'minecraft/java-edition/software#choosing-the-software': ['vanilla server', 'purpur', 'quilt'],
	'minecraft/java-edition/software#changing-the-software': [
		'switch to forge', 'switch to neoforge', 'install fabric', 'install forge', 'install neoforge',
	],
	'minecraft/java-edition/software#going-back': ['back to paper'],
	'minecraft/java-edition/settings#setting-the-spawn-point': ['set spawn', 'change spawn point', 'setworldspawn'],
	'minecraft/java-edition/settings#changing-game-rules': [
		'i died and lost my items', 'dont lose items when you die', 'keep my stuff when i die', 'disable tnt', 'stop creepers from destroying blocks',
		'random tick speed', 'make crops grow faster', 'disable the end',
		'how to enable keep inventory', 'how to disable nether',
		'stop mobs from spawning', 'disable mob spawning', 'no monsters', 'doMobSpawning',
	],
	'minecraft/java-edition/settings#changing-settings-on-the-settings-page': [
		'color in motd', 'slots', 'rename server', 'view distance', 'max-players', 'force gamemode', 'change difficulty',
	],
	'minecraft/java-edition/settings#changing-serverproperties': [
		'cant build', 'cant build at spawn', 'i cant place blocks', "friends can't build",
		'hibernate', 'Server empty for 60 seconds, pausing',
		'default port', 'failed to bind port',
	],
	'minecraft/java-edition/settings#having-players-agree-to-your-rules': ['code of conduct', 'server rules', 'rules before joining'],
	'minecraft/java-edition/settings or minecraft/java-edition/operators': ['gamemode', 'stop rain'],
	'minecraft/java-edition/version': ['minecraftversion', '1.21.11', '26.3', 'update to 1.20.1'],
	'minecraft/java-edition/version#updating-your-server': ['update', 'update server', 'update minecraft'],
	'minecraft/java-edition/version#going-back-to-an-older-version': ['undo update', 'older version', 'play an older version'],
	'minecraft/java-edition/version#letting-other-versions-join': [
		'viaversion', 'let older versions join', 'friends have a newer version', "different version can't join",
	],
	'minecraft/java-edition/version#when-a-plugin-or-mod-needs-a-newer-java': [
		'needs java 25', 'UnsupportedClassVersionError', 'unsupported java version',
	],
	'minecraft/java-edition/version#when-the-console-says-your-server-is-behind': [
		'builds behind', '*** Currently you are 12 builds behind ***',
		'However, you are 1 release behind the latest stable release (26.3)!',
		'*** You are running an outdated version of Minecraft, which is 1 release and 12 builds behind!',
	],
	'minecraft/java-edition/whitelist': [
		'mc whitelist', 'how to whitelist someone on my mc server',
		'make the server private',
		'whitelist', 'whitlist', 'white list', 'white-list', 'whitelist off', 'private server', 'online mode',
		'kick someone', 'ban someone', 'ban player', 'unban', 'password', 'server password', 'only friends',
		'kick a player',
		'minecraft java server password',
	],
	'minecraft/java-edition/whitelist#letting-players-in': ['offline mode', 'cracked players', 'how to turn off whitelist'],
	'minecraft/java-edition/whitelist#keeping-one-player-out': ['ban'],
	'minecraft/java-edition/whitelist or minecraft/java-edition/operators': ['kick player'],
	'minecraft/java-edition/worlds': [
		'import existing world',
		'upload world', 'upload my world', 'world folder', 'copy my singleplayer world', 'add a map', 'custom map',
		'inventory lost after moving world', 'i brought my world', 'move server world to singleplayer',
	],
	'minecraft/java-edition/worlds#zipping-a-singleplayer-world': ['rar', 'map is a rar file', 'upload rar world'],
	'minecraft/java-edition/worlds#moving-a-world-from-another-server': [
		'transfer my world to the server', 'migrate server', 'nether missing', 'aternos', 'move from aternos', 'old host', 'another host',
	],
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
	'minecraft/java-edition/xray': ['xray', 'x-ray', 'x ray', 'stop xray'],
	'minecraft/java-edition/xray#hiding-ores-on-a-paper-server': ['anti xray', 'hide ores'],
	'minecraft/java-edition/xray#hiding-ores-on-a-fabric-or-neoforge-server': ['antixray fabric'],
	'minecraft/java-edition/xray#finding-out-who-cheats': [
		'who mined diamonds', 'someone is cheating', 'hacker', 'anti cheat',
	],
	'minecraft/java-edition/skyblock': ['skyblock', 'sky block', 'bentobox', 'islands'],
	'minecraft/java-edition/skyblock#playing-oneblock': ['oneblock', 'one block'],
	'minecraft/java-edition/skyblock#playing-together': ['invite to island'],
	'minecraft/java-edition/schematics': ['schematic', 'schematics', 'import a build', 'upload a schematic'],
	'minecraft/java-edition/schematics or minecraft/java-edition/choosing-plugins#for-your-spawn': ['worldedit'],
	'minecraft/java-edition/schematics#saving-a-build-of-your-own': ['copy a build to another world'],
	'minecraft/java-edition/schematics#when-a-build-doesnt-load': ['Schematic pond-house does not exist!', 'litematic'],
	'minecraft/java-edition/transfer': ['bungeecord', 'velocity', 'proxy', 'connect two servers', 'link servers'],
	'minecraft/bedrock-edition/addons': [
		'add on pack', 'mc addon', 'mc pack', 'behaviour pack', 'resource pack', 'texture pack', 'texturepack',
	],
	'minecraft/bedrock-edition/addons#installing-add-ons': ['achievements addon'],
	'minecraft/bedrock-edition/addons#updating-an-add-on': ['update addon', 'add-on update'],
	'minecraft/bedrock-edition/addons#removing-an-add-on': ['remove addon', 'uninstall addon', 'delete add-on'],
	'minecraft/bedrock-edition/addons#when-an-add-on-doesnt-work': [
		'addon not working', 'addons dont work', 'beta apis', 'content log', 'min_engine_version', 'Pack Stack - None',
		'my add on broke', 'script error', "won't start", "behavior pack can't be loaded",
		"[QuackPlane]: The server isn't started: Honking Geese isn't on the server, and without it every item from it in the world is lost for good.",
		"[QuackPlane]: The server isn't started: An unknown behavior pack isn't on the server, and without it every item from it in the world is lost for good.",
		"[QuackPlane]: The server isn't started: world_behavior_packs.json can't be read, and without it every item from Honking Geese in the world is lost for good.",
		"[QuackPlane]: The server isn't started: Honking Geese is made for Minecraft 26.80, and this server runs 26.71: without it, every item from it in the world is lost for good.",
		"[QuackPlane]: The server isn't started: Honking Geese can't be loaded, as its manifest.json has no modules, and without it every item from it in the world is lost for good.",
		"[Scripting] [Honking Geese] TypeError: cannot read property 'honk' of undefined at <anonymous> (main.js:2:36)",
		"[Watchdog] Unhandled critical exception of type 'Hang' in behavior pack 'Honking Geese'",
		"[Watchdog] Out of memory exception in 'Honking Geese'",
		'server keeps crashing', 'server crash',
	],
	'minecraft/bedrock-edition/allowlist': ['allow list', 'whitelist', 'ban', 'password', 'let only friends join'],
	'minecraft/bedrock-edition/allowlist#turning-the-allowlist-on-or-off': [
		'server not starting', 'online-mode',
		'Using an allowlist without online authentication can be dangerous and is not allowed.', 'unban',
		'offline mode',
	],
	'minecraft/bedrock-edition/consoles': ['play station', 'x box', 'nintendo switch'],
	'minecraft/bedrock-edition/inviting#joining-with-the-address': ['how do i join'],
	'minecraft/bedrock-edition/inviting': [
		'phone', 'port', 'cant connect', 'child account', 'java players', 'can java players join',
		'playstation cant join',
	],
	'minecraft/bedrock-edition/inviting#when-minecraft-wont-let-them-in': [
		'play with my kids', "can't join", "child can't join",
		'connection issues',
	],
	'minecraft/bedrock-edition/new-world': ['new world', 'new seed', 'realistic seed'],
	'minecraft/bedrock-edition/new-world#going-back-to-the-old-world': [
		'lost world', 'world gone', 'my builds are gone', 'switch between two worlds',
	],
	'minecraft/bedrock-edition/new-world#making-a-new-world': ['find seed', 'hardcore'],
	'minecraft/bedrock-edition/operators': [
		'moderator', 'cheats', 'teleport', 'unknown command',
		'Unknown command: gamemode. Please check that the command exists and that you have permission to use it.',
	],
	'minecraft/bedrock-edition/operators#choosing-what-new-players-can-do': ['i cant place blocks'],
	'minecraft/bedrock-edition/operators#letting-operators-use-cheats': ["Cheats aren't enabled in this world.", 'achievements turned off', 'get achievements back'],
	'minecraft/bedrock-edition/operators#using-commands': ['commands', 'make it day', 'give items', 'creative mode', 'send message', 'find a village', 'private message', 'ticking area', 'daily restart', 'connect two servers'],
	'minecraft/bedrock-edition/settings': [
		'more players', 'game mode', 'coordinates', 'phantoms', 'view distance',
	],
	'minecraft/bedrock-edition/settings or minecraft/bedrock-edition/operators': ['stop rain'],
	'minecraft/bedrock-edition/settings#changing-game-rules': ['daylight cycle', 'always day', 'random tick speed', 'show days played', 'turn on coordinates', 'stop mobs from spawning', 'no monsters'],
	'minecraft/bedrock-edition/settings#changing-settings-on-the-settings-page': ['player limit', 'slots', 'view distance', 'server name'],
	'minecraft/bedrock-edition/settings#changing-serverproperties': [
		'increase simulation distance',
		'vibrant visuals', 'shaders',
	],
	'minecraft/bedrock-edition/settings#setting-the-spawn-point': ['set spawn', 'spawn point'],
	'minecraft/bedrock-edition/updating': ['update server', 'auto update', '26.71'],
	'minecraft/bedrock-edition/updating#updating-right-away': ['latest version', 'server too old'],
	'minecraft/bedrock-edition/updating#staying-on-one-version': [
		'server version', 'downgrade', 'turn off auto update',
		'rollback',
	],
	'minecraft/bedrock-edition/updating or minecraft/bedrock-edition/inviting': ['outdated server'],
	'minecraft/bedrock-edition/lag': [
		'lag', 'laggy', 'lag spikes', 'freezing', 'performance', 'tps', 'slow server', 'my server is lagging',
		'The server is running slowly. Consider reducing resource-intensive activity.',
	],
	'minecraft/bedrock-edition/lag#finding-what-slows-it-down': ['chunks loading slowly', 'too many mobs', 'clear lag'],
	'minecraft/bedrock-edition/lag#finding-a-slow-add-on': [
		'slow addon', "[Scripting] [Watchdog] Slowdown from 'Honking Geese' (30ms average)",
	],
	'minecraft/bedrock-edition/lag#when-memory-runs-out': ['out of memory', 'more ram', 'The server ran out of memory'],
	'minecraft/bedrock-edition/lag#when-only-one-player-lags': ['low fps', 'high ping'],
	'minecraft/bedrock-edition/worlds': ['transfer world', 'realm', 'skyblock', 'one block'],
	'minecraft/bedrock-edition/worlds#converting-a-java-edition-world': [
		'convert java world', 'java to bedrock',
		"Mudflats is a Java world, and this server runs Bedrock Edition: the two can't open each other's worlds.",
	],
	'minecraft/bedrock-edition/worlds#moving-a-world-from-another-server': ['another host', 'migrate server', 'aternos'],
	'minecraft/bedrock-edition/worlds#downloading-your-servers-world': ['download world', 'download my world'],
	'minecraft/bedrock-edition/worlds#when-your-world-is-corrupted': [
		'corrupted world', 'damaged world', 'broken world',
	],
	'terraria/commands': [
		'admin', 'op', 'console', 'change time', 'make it day', 'broadcast', 'who is online',
		'use commands', 'skip the night', 'send a message to all players',
		'welcome message', 'god mode', 'give items', 'spawn a boss', 'restart every day',
	],
	'terraria/inviting': ['playstation', 'server password', 'kick', 'whitelist', 'how to join on ps4', 'android'],
	'terraria/inviting#setting-a-password': ['change password'],
	'terraria/inviting#keeping-someone-out': ['unban', 'kick command'],
	'terraria/inviting#when-terraria-wont-let-them-in': ['slots', "can't connect", 'lost connection', 'Automatic port forwarding failed for this crossplay session.', 'upnp', 'stuck on connecting', 'found server', 'connection issues'],
	'terraria/inviting#sending-your-friends-the-address': ['what is my server ip', 'default port', 'port'],
	'terraria/lag': [
		'lag', 'server is laggy', 'lag spikes', 'rubberbanding', 'desync', 'enemies skipping', 'slow motion', 'high ping', 'low fps',
		'fps drops', 'frame skip', 'performance',
	],
	'terraria/mods': ['calamity mod', 'workshop mods', 'mod pack', '1.4.4.9', 'download mods', 'plugins'],
	'terraria/mods#updating-and-removing-mods': ['uninstall mod', 'update mod'],
	'terraria/mods#updating-tmodloader': ['update tmodloader', 'tmodloader version'],
	'terraria/mods#when-a-mod-doesnt-load': [
		'mod not working', 'broken mod', 'Missing mod: SerousCommonLib required by MagicStorage',
		'An error occurred while loading CalamityMod v2.0', 'Error in reading custom world data for CalamityMod', "CalamityMod failed as the world loaded, so the server can't start with it",
	],
	'terraria/mods#changing-a-mods-settings': ['mod config', 'mod settings', "Can't save because changes would require a reload", 'server rejected changes'],
	'terraria/updating': ['update server', 'auto update'],
	'terraria/updating#staying-on-one-version': ['downgrade', 'turn off auto update', 'rollback'],
	'terraria/new-world': ['expert mode', 'master mode', 'world size', 'special seeds', 'make a big world'],
	'terraria/new-world#making-a-new-world': ['drunk world', 'not the bees', 'journey mode', 'change difficulty of the world'],
	'terraria/new-world#choosing-corruption-or-crimson': ['corruption', 'crimson', 'evil'],
	'terraria/worlds': ['download world to my pc', 'move my world to the server', 'existing world'],
	'terraria/worlds#moving-from-another-host': ['another host', 'migrate server', 'move my server'],
	'terraria/worlds#downloading-your-servers-world': ['download world'],
	'terraria/worlds#when-your-world-doesnt-load': [
		"won't start", "server doesn't start", 'not starting', 'lost world', 'stuck on starting', 'broken world',
		'world got corrupted',
	],
	'hytale/inviting': ["can't connect", 'server asks for authentication'],
	'hytale/inviting#sending-friends-the-address': ['what is my server ip', 'add server', 'how do friends join', 'join by ip'],
	'hytale/inviting#when-hytale-wont-let-them-in': [
		'server full', 'version mismatch', 'world not loading', 'wrong password', "can't join",
		'waiting for chunks', 'keeps disconnecting',
	],
	'hytale/inviting#connecting-your-hytale-account': ['log in', 'needs a Hytale login', 'log in with another account', 'hytale account'],
	'hytale/crashes': ["won't start", 'server not starting', 'crash', 'server keeps crashing', 'which mod crashes the server', 'failed to boot', 'Failed to boot HytaleServer!'],
	'hytale/crashes#when-its-a-mod': ['duplicate plugin', 'Tried to load duplicate plugin: Goose:GeeseMzing', 'failed to setup plugin'],
	'hytale/crashes#when-it-isnt-a-mod': ['out of memory', 'Failed to load world: default'],
	'hytale/mods': ['mod', 'plugins'],
	'hytale/mods#removing-a-mod': ['uninstall mod'],
	'hytale/new-world': ['new world', 'seed', 'world seed', 'reset world', 'delete world', 'start over'],
	'hytale/new-world#going-back-to-the-old-world': ['lost world', 'how do i change the world', 'what i built is gone'],
	'hytale/new-world#making-a-new-world': ['generate new world'],
	'hytale/operators': ['operator', 'uuid'],
	'hytale/operators#using-commands': ['commands', 'make it day', 'teleport', 'send message', 'give items', 'spawn a mob', 'warps', 'daily restart', 'voice chat'],
	'hytale/operators#giving-a-player-some-of-the-commands': ['ranks', 'permissions', 'moderator'],
	'hytale/lag': ['lag', 'laggy', 'lag spikes', 'performance', 'my server is slow'],
	'hytale/lag#checking-your-server': ['tps', 'world perf'],
	'hytale/lag#giving-your-server-less-to-do': ['chunks loading slowly'],
	'hytale/lag#when-only-one-player-lags': ['high ping', 'low fps'],
	'hytale/settings': ['pvp', 'fall damage', 'set spawn'],
	'hytale/settings#changing-fall-damage-and-the-length-of-a-day': ['longer days'],
	'hytale/settings#changing-settings-on-the-settings-page': ['view distance', 'slots', 'motd', 'maxviewradius'],
	'hytale/settings#turning-off-the-death-penalty': ['keep inventory', 'keep items on death', 'death penalty', 'i died and lost my items'],
	'hytale/settings#changing-how-the-world-plays': ['always day'],
	'hytale/updating': ['update', '0.8.3'],
	'hytale/updating#updating-right-away': ['back up and update'],
	'hytale/updating#staying-on-one-version': ['stop auto update', 'downgrade', 'older version', 'patchline', 'undo update'],
	'hytale/whitelist': ['whitelist', 'white list'],
	'hytale/whitelist#keeping-one-player-out': ['ban', 'kick', 'unban', 'keep a player out'],
	'hytale/worlds': ['import save', 'move my world to the server', 'existing world'],
	'hytale/worlds#moving-from-another-host': ['another host', 'migrate server', 'move my server'],
	'hytale/worlds#downloading-your-servers-world': ['download world'],
	'valheim/admins or valheim/whitelist': ['steam id'],
	'valheim/admins#using-cheats': ['devcommands', 'cheats', 'spawn items', 'god mode', 'fly', 'achievements', 'debugmode'],
	'valheim/admins#using-the-commands': ['force save'],
	'valheim/inviting': [
		'password', 'crossplay', 'cross play', 'cross-play', 'ps5', 'public server', 'server list', "can't connect",
	],
	'valheim/inviting#when-valheim-wont-let-them-in': ['slots', 'player limit', 'max players', 'more than 10 players', 'red x', 'unable to connect'],
	'valheim/inviting#changing-the-password-and-who-can-join': ['change the name of the server', 'password too short', 'steam only server', 'not showing up'],
	'valheim/inviting#sending-your-friends-the-address': ['what is my server ip', 'default port', 'port'],
	'valheim/lag': [
		'lag', 'server is laggy', 'lag spikes', 'rubberbanding', 'desync', 'mobs teleport', 'chest opens slowly', 'doors open slowly',
	],
	'valheim/lag#when-only-one-player-lags': ['high ping', 'low fps', 'fps drops', 'base lag', 'draw distance', 'simulation distance'],
	'valheim/modifiers': [
		'difficulty', 'world modifiers', 'preset', 'hardcore', 'creative mode', 'raids', 'no raids', 'portals',
		'ore through portals', 'no map', 'death penalty', 'keep items on death', 'more resources', 'free building',
		'server settings', 'change settings', 'i died and lost my skills',
	],
	'valheim/modifiers#changing-one-modifier': [
		'keep inventory', 'drop rate', 'more loot', 'let friends teleport metal',
	],
	'valheim/modifiers#choosing-a-preset': ['hard mode', 'easy mode', 'no build cost'],
	'valheim/mods': ['r2 modman', 'bep inex', 'download mods', 'how do i use mods', 'modpack'],
	'valheim/mods#adding-a-mod': ['friends need the mods too'],
	'valheim/mods#updating-and-removing-mods': ['uninstall mod'],
	'valheim/mods#when-a-mod-doesnt-work': ['broken mod', 'MissingMethodException', 'mods not working after update'],
	'valheim/mods#when-your-server-doesnt-start': ["won't start", 'server not starting', 'stuck on starting', 'keeps crashing', 'crashes on startup'],
	'valheim/new-world': ['new world', 'seed', 'world seed', 'reset world', 'delete world', 'start over', 'deep north', 'new biomes'],
	'valheim/whitelist': ['ban'],
	'valheim/worlds': ['world upload', 'move my world to the server', 'existing world'],
	'valheim/worlds#when-your-world-doesnt-load': ['lost world', 'world gone', 'world got corrupted'],
	'valheim/worlds#moving-from-another-host': ['another host', 'migrate server', 'move my server'],
	'valheim/worlds#downloading-your-servers-world': ['download world', 'save location'],
	'valheim/updating': ['update server'],
	'valheim/updating#updating-automatically': ['auto update', 'auto restart', 'restart every day'],
	'valheim/updating#staying-on-one-version': ['stop auto update', 'downgrade', 'older version', 'default_old', 'undo update', 'stay on 1.0.21'],
};

/** What is typed anywhere else. Where the games' guides have one name, Java Edition's is first, as the site has them. */
const anywhere: Record<string, string[]> = {
	'minecraft/java-edition/bedrock-friends': [
		'geyser', 'floodgate', 'flood gate', 'crossplay java bedrock', 'can bedrock join java',
		'bedrock players on java server', 'can bedrock players join', "bedrock player can't join", 'play java on phone',
	],
	'minecraft/java-edition/bedrock-friends or minecraft/bedrock-edition/consoles': ['xbox friends on java server'],
	'minecraft/java-edition/crashes': [
		'server stopped by itself',
		'crash', 'server crashed', 'incompatible mods', 'Incompatible mods found!', "won't start",
		"server doesn't start", "server didn't start", 'memory', 'why did my server restart', 'server offline',
		'help server crashed',
	],
	'minecraft/java-edition/crashes#when-quackplane-cant-tell-why': ['crash report'],
	'minecraft/java-edition/crashes#when-memory-or-storage-runs-out': [
		'disk space', 'more storage', 'need more memory', 'upgrade plan',
	],
	'minecraft/java-edition/data-packs': ['data pack', 'data packs', 'datapack', 'vanilla tweaks'],
	'minecraft/java-edition/inviting': [
		'invite friends', "can't join", "can't connect", 'i cannot connect', 'connection refused',
		'connection timed out', 'outdated client', 'unknown host', 'invalid session', 'you are not white-listed',
		'Connection refused: no further information', 'Failed to verify username!', 'The server is full!',
		'You are banned from this server',
		'how to host a minecraft server',
	],
	'minecraft/java-edition/inviting#when-minecraft-wont-let-them-in': [
		'my friends cannot join', 'connection lost', 'disconnected',
	],
	'minecraft/java-edition/inviting#joining-with-the-address': ['custom domain', 'how do i join'],
	'minecraft/java-edition/modpacks': ['modpack', 'modpacks', 'mod pack', 'mrpack', 'cobblemon', 'neoforge modpack'],
	'minecraft/java-edition/mods': [
		'mods', 'more mods', 'need help with mods', 'install mods', 'java mods', 'mods 1.20.1', 'modded', 'fabric api',
	],
	'minecraft/java-edition/mods#when-a-friend-cant-join': [
		'Internal Exception: io.netty.handler.codec.DecoderException',
	],
	'minecraft/java-edition/mods or minecraft/java-edition/plugins or minecraft/java-edition/modpacks': ['modrinth'],
	'minecraft/java-edition/mods or minecraft/java-edition/software': ['forge', 'neoforge'],
	'minecraft/java-edition/new-world': [
		'new world', 'create world', 'create a new world', 'change map', 'seed', 'amplified',
	],
	'minecraft/java-edition/new-world#going-back-to-the-old-world': ['lost world'],
	'minecraft/java-edition/new-world#making-a-new-world': ['superflat'],
	'minecraft/java-edition/new-world or terraria/new-world': ['world seed'],
	'minecraft/java-edition/lag': ['im lagging', 'how do i make my server faster'],
	'minecraft/java-edition/settings#changing-game-rules': ['keep inventory on'],
	'minecraft/java-edition/settings#changing-serverproperties': ['hardcore'],
	'minecraft/java-edition/settings#changing-settings-on-the-settings-page': ['view distance'],
	'minecraft/java-edition/operators#using-commands': ['how do i change to creative', 'how do i save the world', 'how do i fly'],
	'minecraft/java-edition/operators': ['deop', 'am i op'],
	'minecraft/java-edition/operators or valheim/admins': ['admin', 'how to become admin'],
	'minecraft/java-edition/griefing': ['griefing', 'land claim', 'coreprotect'],
	'minecraft/java-edition/choosing-plugins': ['best plugins', 'npc', 'scoreboard', 'graves', 'mute'],
	'minecraft/java-edition/economy': ['shop', 'economy', 'player shops', 'auction house'],
	'minecraft/java-edition/homes': ['sethome', 'let players teleport', 'essentials'],
	'minecraft/java-edition/discord': ['discord', 'link discord', 'discordsrv'],
	'minecraft/java-edition/discord#making-the-bot': ['discord bot'],
	'minecraft/java-edition/live-map': ['bluemap', 'live map', 'world map'],
	'minecraft/java-edition/more-worlds': ['multiverse', 'multiple worlds', 'lobby', 'creative world'],
	'minecraft/java-edition/ranks': ['ranks', 'luckperms', 'vip'],
	'minecraft/java-edition/xray': ['xray', 'anti-xray', 'antixray'],
	'minecraft/java-edition/plugins': ['install plugins', '1.19.4 plugins', 'spigot', 'hangar'],
	'minecraft/java-edition/plugins#opening-a-port-for-a-plugin': ['votifier'],
	'minecraft/java-edition/plugins or minecraft/java-edition/mods': ['voice chat'],
	'minecraft/java-edition/resource-pack': ['resourcepack', "Server resource pack couldn't be applied"],
	'minecraft/java-edition/resource-pack or minecraft/bedrock-edition/addons': ['texture pack', 'texturepacks'],
	'minecraft/java-edition/settings': [
		'server settings', 'more players', 'game mode', 'keep inventory', 'keep_inventory', 'keepinventory', 'server icon', 'server-icon.png',
	],
	'minecraft/java-edition/settings or minecraft/java-edition/operators': ['spawn protection'],
	'minecraft/java-edition/software': ['paper to fabric', 'fabric server', 'server jar'],
	'minecraft/java-edition/software#choosing-the-software': ['vanilla server', 'papermc'],
	'minecraft/java-edition/software#changing-the-software': ['install forge'],
	'minecraft/java-edition/version': [
		'26.4', '1.20.1', 'update to 26.4', 'change version to 1.21.4', 'java version', 'java 21',
		'UnsupportedClassVersionError', 'viaversion',
	],
	'minecraft/java-edition/version#going-back-to-an-older-version': ['downgrade', 'downgrade to 1.20.4'],
	'minecraft/java-edition/whitelist or minecraft/bedrock-edition/allowlist': ['make the server private'],
	'minecraft/java-edition/whitelist': [
		'whitelist', 'white list', 'ban', 'kick', 'pardon', 'online-mode', 'online mode', 'password', 'private server',
	],
	'minecraft/java-edition/whitelist#letting-players-in': ['cracked'],
	'minecraft/java-edition/worlds': ['upload world', 'singleplayer', 'download world'],
	'minecraft/java-edition/worlds#moving-a-world-from-another-server': [
		'ftp', 'sftp', 'filezilla', 'winscp', 'aternos', 'move my server from another host', 'switch hosts', 'moving from my old host',
	],
	'minecraft/java-edition/new-world#resetting-unused-land': ['world too big'],
	'minecraft/java-edition/worlds or minecraft/java-edition/new-world or minecraft/java-edition/settings': ['nether'],
	'minecraft/java-edition/skyblock': ['skyblock', 'oneblock'],
	'minecraft/java-edition/schematics': ['schematic', 'schem', 'shcematic', 'import a build'],
	'minecraft/java-edition/transfer': ['bungeecord', 'velocity', 'Server does not accept transfers'],
	'minecraft/bedrock-edition/addons': [
		'addon', 'addons', 'add-ons', 'add ons', 'mcpack', 'behavior pack', 'manifest.json', 'experimental features',
		'resource packs bedrock', 'bedrock resource pack',
	],
	'minecraft/bedrock-edition/allowlist': ['allowlist', 'allow list'],
	'minecraft/bedrock-edition/consoles': ['ps5', 'xbox', 'switch', 'BedrockConnect', '26.70'],
	'minecraft/bedrock-edition/operators#letting-operators-use-cheats': ['achievements', 'achievements disabled'],
	'minecraft/bedrock-edition/inviting': ['port 19132', "You're not invited to play on this server"],
	'minecraft/bedrock-edition/inviting#when-minecraft-wont-let-them-in': [
		'unable to connect to world', 'Wow this server is popular',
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
	'terraria/mods#changing-a-mods-settings': ['tmodloader mod config'],
	'terraria/worlds#when-your-world-doesnt-load': ['1\t\t(LaterVersion) Mudflats', '1\t\t(UnknownError) Mudflats', 'Load failed!  No backup found.', 'LaterVersion'],
	'hytale/inviting': ['5520', 'hytale login'],
	'hytale/inviting#connecting-your-hytale-account': ['authenticate hytale'],
	'hytale/inviting#when-hytale-wont-let-them-in': [
		'hytale failed to connect to server', 'Your game client needs to be updated. Server version: 2026.12.10',
	],
	'hytale/mods': ['hytale mods'],
	'hytale/new-world': ['hytale seed', 'hytale new world'],
	'hytale/operators': ['hytale op'],
	'hytale/settings': ['fall damage', 'MaxViewRadius'],
	'hytale/whitelist': ['hytale whitelist'],
	'hytale/whitelist#keeping-one-player-out': ['ban a player hytale'],
	'hytale/worlds': ['hytale world upload'],
	'valheim/admins': ['valheim admin'],
	'valheim/admins#using-cheats': ['devcommands', 'valheim cheats', 'valheim spawn items'],
	'valheim/inviting': ['valheim password', 'join code', 'joincode'],
	'valheim/inviting#changing-the-password-and-who-can-join': ['Error bad password:Invalid password'],
	'valheim/updating': ['valheim update', 'how to update valheim server'],
	'valheim/worlds#when-your-world-doesnt-load': [
		'Failed to load world with name "Quackcraft", data error MissingDB.', 'World load failed mid-file. Exiting without save. Check backups!',
	],
	'valheim/modifiers': ['world modifiers', 'valheim difficulty', 'valheim hardcore', 'setworldpreset', 'raids'],
	'valheim/mods': ['bepinex', 'thunderstore', 'thunder store', 'valheim plus'],
	'valheim/new-world': ['valheim seed', 'valheim new world'],
	'quackplane/api': [
		'api', 'api key', 'api token', 'bearer', 'curl', 'python script', 'restart command api', 'rcon',
	],
};

/** What no guide is about: better nothing than whatever starts alike. */
const nowhere = ['asdfgh', 'invoice', 'mysql', 'refund', 'roblox', 'vpn', 'wordpress'];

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

test('a result shows the sentence about the word that says most, the row that is named or called so, or the title', () => {
	const shown = (typed: string, game: string) =>
		find(typed, `/minecraft/${game}/`).hits[0].text.map(({ text }) => text).join('');
	assert.match(shown('hardcore mode', 'java-edition'), /^hardcore: /);
	assert.match(shown('can bedrock join java', 'java-edition'), /^Two plugins, Geyser and Floodgate, /);
	assert.match(shown('disable nether', 'java-edition'), /^allow_entering_nether_using_portals: /);
	assert.match(shown('keep inventory', 'bedrock-edition'), /^keepinventory: /);
	assert.match(shown('slots', 'java-edition'), /^Most players at once: /);
	assert.match(shown('setworldspawn', 'java-edition'), /^To change it, run setworldspawn /);
	assert.equal(shown('addon not working', 'bedrock-edition'), 'When an add-on doesn’t work');
	assert.match(shown('reset nether', 'java-edition'), /select Reset, then Reset the Nether or Reset the End/);
	assert.equal(shown('cant join', 'java-edition'), 'When Minecraft won’t let them in');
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
