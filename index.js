require('dotenv').config(); // MUST be at the top
const { Client, GatewayIntentBits, Partials, PermissionsBitField, ChannelType, ActivityType } = require('discord.js');
const client = new Client({ 
    intents: [
        GatewayIntentBits.Guilds, 
        GatewayIntentBits.GuildMessages, 
        GatewayIntentBits.DirectMessages,
        GatewayIntentBits.MessageContent // Necessary to read msg.content
    ],
    partials: [
        Partials.Channel, // Required for DMs
        Partials.Message, // Required for DMs
        Partials.Reaction // Required for reactions on old messages
    ] 
});
const readline = require('readline');
const fs = require('fs');

var mod = 'fe'; //fe or boe
var votingMode = 'equal-vote' //voting modes include equal-vote (all votes worth 1), ranked-choice (first vote counts for 3 votes, second counts for 2, third and so on counts for 1)
var vote = []; //one individual vote
var voted = []; //array of people who have already voted
var votes = []; //unformatted list of votes
var voteMaps = []; //array of maps to use with !count
var categories = 2; //amount of categories to put votes in
switch(mod){
	case 'fe':
		votingMode = 'equal-vote';
		categories = 1;
	break;
	case 'boe':
		votingMode = 'ranked-choice';
		categories = 2;
	break;
}
for (var i = 0; i < categories; i ++){
	voteMaps.push(new Map());
}
var changeMons = []; //array of votes for a changevote
var loadedVotes = false; //whether votes were loaded in artificially
var maxVotes = 3; //maximum amount of votes allowed
var capVotes = true; //whether to cap a maximum amount of votes

var caps = true; //whether to be annoying about all caps

const debugOn = false; //idk why this is here anymore
const voteResultMap = new Map(); //map of vote channel IDs with result channel IDs
voteResultMap.set('859622377968369704','862219880223604736');
voteResultMap.set('1054523001082753126','1054522969612886056');
const botID = 862200293336809482; // make bot ignore itself

//felt-only constants
const feuu = false;
const fuseID = '823049810922831893';
const useless = ['Illuminate', 'Run Away', 'Honey Gather', 'Ball Fetch'];
const fscj = [
"warning: this fusion is cringe",
"note: i came up with this first, what the fuck is wrong with you",
"note: this fusion already exists in <#924102338115932160>",
"Googers",
"<:wht:907379241203691520>",
"warning: this fusion's base stat boost total cannot be more than 40",
"warning: this fusion has a stat boost higher than 20, which is not allowed",
"warning: this fusion has a negative stat boost, which is not allowed",
"sorry, the name of this fusion is stupid; try again",
"RATIO + JOB + BITCHES + SEEK HELP <:sob:907399357119205446> <:skull:907399357119205446>",
"L",
"<:baseballed:1082835111227179038>"
];
const images = [
"https://media.discordapp.net/attachments/855544880217849876/902218699849728040/61749c8ea9f0d106769608.gif",
"https://tenor.com/view/dies-of-cringe-cringe-gif-20747133",
"https://media.discordapp.net/attachments/823049810922831893/881631457607577620/612be9200adfa577489980.gif",
"https://media.discordapp.net/attachments/653473781393653800/834984873617784913/BASED.gif",
"https://cdn.discordapp.com/emojis/792490609058381834.gif?v=1",
"https://images-ext-1.discordapp.net/external/N4yHS3z04VF6T6p7Nk5F5N9Yk5460YvcvIPvxngrzSw/https/media.discordapp.net/attachments/493837927722385408/874464854415638579/image0.gif",
"https://images-ext-2.discordapp.net/external/DhODMbMV4qbWmnkES8C0BWpnJ3C_f87ZF1foy9LKU14/%3Fv%3D1/https/cdn.discordapp.com/emojis/792490609058381834.gif",
"https://cdn.discordapp.com/attachments/793023927327916044/1097693503796019290/imageedit_8_6154864024.gif"
];
const statuses = [
	"fusion evolution alpha (am an alpha male)",
	"fusion evolution beta (am a beta male)",
	"fusion evolution sigma (am a sigma male)",
	"fusion evolution omega (am an omega male)",
	"fusion evolution RU (am an RU male)",
	"fusion evolution UU (am a UU male)",
	"SQUID GAMES ‼️",
	"cracker",
	"Parasex Enthusiast",
	"Toxasex Enthusiast",
	"Genesex Enthusiast",
	"Shitmontop Enthusiast",
	"Sexcadrill Enthusiast",
	"big button is watching",
	"*DIES FROM CRINGE*",
	"Based 😤 Based 😤 Baked 🥬",
	"diagnosis: skill issue",
	"gato sexo"
];
var voteFile = './votes.txt';
const baseball = '';
const baseballChannels = [924102338115932160n, 
						  1189956371517538326n, 
						  1070144878824140840n, 
						  
						  1222589901992624131n,
						  //pmpl
						  1382792783210745976n,
						  1222589901992624131n,
						  1254261606506958950n,
						  1373745638293901484n,
						  1254261941283717210n,
						  1254262081444909066n,
						  1254262081444909066n,
						  1254261983448924171n,
						  1373745675556093992n,
						  1373745709005803581n,
						  //ppl
						  1404881961796767846n,
						  1404616022396371045n,
						  1404615772629766155n,
						  1404615892884652073n,
						  1404615901399224411n,
						  1404615911742378015n,
						  1427318892212129802n,
						  1427342779549225073n,
						  //smpl
						  1336883165226078278n,
						  1231317881715818556n,
						  1333204149042679868n,
						  1448421820448505898n,
						  1448421869383319669n,
						  1222590134604660777n,
						  1222590155924439153n,
						  1222590107819839489n,
						  1448421629574119534n,
						  1448421668098805925n,
						  1448421946243944591n];
						  
var physbulk;
var specbulk;
var mixedbulk;

const { exec } = require('child_process');
const path = require('path');

// dex.min.json sits at repo root: ./dex.min.json
const dh2ModIconBaseUrl = 'https://raw.githubusercontent.com/scoopapa/DH2/main/data/mods/';
const psIconBaseUrl = 'https://play.pokemonshowdown.com/sprites/icons/';
var pkmnDexCache = null;

function pkmnCleanKey(str) {
	return String(str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function getLocalPkmnDex() {
	if (pkmnDexCache) return pkmnDexCache;
	const dexPath = path.join(__dirname, 'dex.min.json');
	pkmnDexCache = JSON.parse(fs.readFileSync(dexPath, 'utf8'));
	return pkmnDexCache;
}

function findPkmnMod(dexData, modNameInput) {
	const targetMod = pkmnCleanKey(modNameInput);
	const modsObj = (dexData && dexData.mods) || {};
	for (const [folderKey, modEntry] of Object.entries(modsObj)) {
		if (pkmnCleanKey(folderKey) === targetMod || pkmnCleanKey(modEntry && modEntry.modName) === targetMod) {
			return { key: folderKey, data: modEntry };
		}
	}
	return null;
}

function findPkmnEntry(mapObj, queryInput) {
	if (!mapObj || typeof mapObj !== 'object') return null;
	const target = pkmnCleanKey(queryInput);
	if (!target) return null;
	for (const [entryKey, entryData] of Object.entries(mapObj)) {
		if (pkmnCleanKey(entryKey) === target || pkmnCleanKey(entryData && entryData.n) === target) {
			return { key: pkmnCleanKey(entryKey), data: entryData };
		}
	}
	return null;
}

function getPkmnIconLink(modFolderKey, modEntry, monKey, pkmnentry) {
	const cleanMonKey = pkmnCleanKey((pkmnentry && pkmnentry.n) || monKey);
	const cleanModFolder = pkmnCleanKey(modFolderKey);
	const slug = pkmnCleanKey((pkmnentry && pkmnentry.bs) || cleanMonKey);
	const iconMaps = [modEntry && modEntry.spritesIcons, modEntry && modEntry.icons];
	const hasCustomIcon = iconMaps.some(
		(m) => m && typeof m === 'object' && Boolean(m[cleanMonKey] || m[pkmnCleanKey(monKey)])
	) || Boolean(pkmnentry && (pkmnentry.hasIcon || pkmnentry.icon));
	if (hasCustomIcon) {
		return `${dh2ModIconBaseUrl}${cleanModFolder}/sprites/icons/${slug}.png`;
	}
	const isExistingMon = Boolean(
		(pkmnentry && (pkmnentry.bs || pkmnentry.inherited || pkmnentry.isExisting || pkmnentry.e)) ||
		(pkmnDexCache && pkmnDexCache.sdMons && Object.prototype.hasOwnProperty.call(pkmnDexCache.sdMons, slug))
	);
	if (isExistingMon) {
		return `${psIconBaseUrl}${slug}.png`;
	}
	return '';
}

function formatPkmnCard(modEntry, monKey, pkmnentry) {
	const pkmnname = pkmnentry.n || monKey || 'Unknown';
	const pkmntypes = Array.isArray(pkmnentry.t) && pkmnentry.t.length ? pkmnentry.t.join('/') : 'None';
	const pkmnstats = pkmnentry.s || {};
	const pkmnhp = pkmnstats.hp || 0;
	const pkmnatk = pkmnstats.atk || 0;
	const pkmndef = pkmnstats.def || 0;
	const pkmnspa = pkmnstats.spa || 0;
	const pkmnspd = pkmnstats.spd || 0;
	const pkmnspe = pkmnstats.spe || 0;
	const pkmnbst = pkmnhp + pkmnatk + pkmndef + pkmnspa + pkmnspd + pkmnspe;
	const pkmnabils = Array.isArray(pkmnentry.a) && pkmnentry.a.length ? pkmnentry.a : [];
	const abilHeader = pkmnabils.length ? pkmnabils.join(' / ') : 'None';
	const customAbilLines = [];
	const modAbils = (modEntry && modEntry.abilities) || {};
	for (const abName of pkmnabils) {
		const abMatch = findPkmnEntry(modAbils, abName);
		const abDesc = abMatch && abMatch.data && (abMatch.data.d || abMatch.data.sd);
		if (abDesc) {
			customAbilLines.push(`${abMatch.data.n || abName}: ${abDesc}`);
		}
	}
	const pkmnwtVal = (pkmnentry.w !== undefined) ? pkmnentry.w : pkmnentry.weightkg;
	const pkmnwtLine = typeof pkmnwtVal === 'number' ? `\nWt: ${pkmnwtVal} kg` : '';
	const abilDescSection = customAbilLines.length ? `\n${customAbilLines.join('\n')}` : '';
	return `>>> ${pkmnname} - ${pkmntypes}\n` +
		`${pkmnhp}/${pkmnatk}/${pkmndef}/${pkmnspa}/${pkmnspd}/${pkmnspe} [${pkmnbst}]\n` +
		`${abilHeader}` +
		`${abilDescSection}` +
		`${pkmnwtLine}`;
}

function handleDtCommand(msg) {
	if (msg.content.indexOf("!dt ") !== 0) return false;
	const rawArgs = msg.content.slice(4);
	const parts = rawArgs.split(",");
	if (parts.length < 2) {
		msg.channel.send("Use: `!dt name, modfilename`");
		return true;
	}
	const searchQuery = parts[0].trim();
	const modQuery = parts.slice(1).join(",").trim();
	if (!searchQuery || !modQuery) {
		msg.channel.send("Use: `!dt name, modfilename`");
		return true;
	}
	try {
		const dexData = getLocalPkmnDex();
		const modFound = findPkmnMod(dexData, modQuery);
		if (!modFound) {
			msg.channel.send(`Mod "${modQuery}" not found.`);
			return true;
		}
		const monMatch = findPkmnEntry(modFound.data.mons, searchQuery);
		if (monMatch) {
			const iconUrl = getPkmnIconLink(modFound.key, modFound.data, monMatch.key, monMatch.data);
			if (iconUrl) {
				msg.channel.send(iconUrl);
			}
			msg.channel.send(formatPkmnCard(modFound.data, monMatch.key, monMatch.data));
			return true;
		}
		const moveMatch = findPkmnEntry(modFound.data.dmMoves, searchQuery);
		if (moveMatch) {
			const m = moveMatch.data || {};
			msg.channel.send(`>>> ${(m.n || moveMatch.key)} - ${m.t || 'Typeless'} / ${m.c || 'Status'} / ${typeof m.bp === 'number' ? m.bp + ' BP' : '— BP'}\n${m.d || m.sd || 'No description.'}`);
			return true;
		}
		const abilMatch = findPkmnEntry(modFound.data.abilities, searchQuery);
		if (abilMatch) {
			const a = abilMatch.data || {};
			msg.channel.send(`>>> ${(a.n || abilMatch.key)} - ${a.d || a.sd || 'No description.'}`);
			return true;
		}
		const itemMatch = findPkmnEntry(modFound.data.items, searchQuery);
		if (itemMatch) {
			const it = itemMatch.data || {};
			msg.channel.send(`>>> ${(it.n || itemMatch.key)} - ${it.d || it.sd || 'No description.'}`);
			return true;
		}
		msg.channel.send(`"${searchQuery}" not found in ${modQuery}.`);
	} catch (err) {
		console.error(err);
		msg.channel.send("Could not load dex.min.json.");
	}
	return true;
}

client.on('ready', readyDiscord);
client.on('messageCreate', gotMessage);
client.on('shardReconnecting', () => {
    console.log('Bot is reconnecting to Discord...');
});

client.on('error', error => {
    console.error('The Discord client encountered an error:', error);
});

function readyDiscord(){
	console.log('in');
	client.user.setActivity(statuses[Math.floor(Math.random() * (statuses.length - 1))]);
	
	physbulk = readCSV('physbulk');
	specbulk = readCSV('specbulk');
	mixedbulk = readCSV('mixedbulk');
	
	load();
}

async function messagebylink(link) {
  try {
    const ids = link.slice("https://discord.com/channels/".length).split("/");
    const [guildid, channelid, messageid] = ids;
    
    const channel = await client.channels.fetch(channelid);
    if (!channel) return null;
    
    const message = await channel.messages.fetch(messageid);
    return message;
  } catch (error) {
    console.error("Failed to fetch message by link:", error.message);
    return null; // Return null instead of crashing
  }
}

async function gotMessage(msg){
	if (msg.author == botID || !client.token) return;
	if (handleDtCommand(msg)) return;
	const channelID = BigInt(msg.channel.id);
	if (msg.content.indexOf("!send") == 0) {
		if(msg.author.id != 236644300413337600) return;
		try {
			var i = msg.content.indexOf(',');
			var splits = [msg.content.slice(0,i).substring(6), msg.content.slice(i+1)];
			var temp = msg.content.substring(6).split(",");
			if (temp.length != 2) {
				//msg.channel.send("invalid parameters");
				//return;
			}
			console.log(splits[0]);
			client.channels.cache.get(splits[0]).send(splits[1]);
		} catch (error) {
			console.log(error);
			msg.channel.send("invalid paramaeters");
		}
	}
	if (msg.content.indexOf("!bb") == 0) {
		try {
			var temp = msg.content.substring(3);
			const foundmsg = await messagebylink(temp);
			const baseball = foundmsg.guild.emojis.cache.find(emoji => emoji.name === 'baseballed');
			foundmsg.react(baseball).catch(error => {
				msg.channel.send(msg.channel.author.username + "<:point_left:1083645855740997672> <:joy:1083645855740997672> THIS GUY BLOCKED ME! BASEBALL THIS USER!");
			});
		} catch (error) {
			console.log(error);
			msg.channel.send("invalid paramaeters");
		}
	}
	if (msg.content == "!help") {
		msg.channel.send("**List of Commands**\n\n__!help__: show this message\n__!rules__: display voting rules\n__!vote__: place a vote\n__!changevote__: change your vote\n__!bulk__: calculate the bulk for a mon, based off its base stats\n__!smart__: \<:birbsmart:844332026853064724>\n__!dumb__: \<:birbderp:844332026446217227>\n\n**Council-only commands**:\n__!yes [username]__: approves the vote change from this username\n__!no [username]__: rejects the vote change from this username\n\n__!count__: counts the number of votes\n__!nuke__: resets voting and deletes all messages in the voting channels");
	}
	if (msg.content == "!rules") {
		msg.channel.send("**VOTING RULES**\n\nTo vote, type \"!vote \\`\\`\\`\n[the *fusion names* of the mons you are voting for (make sure to spell them correctly), each one separated by a line break]\\`\\`\\`.\nPlease remember the line break after the \`\`\`. Otherwise, your first vote will be cut off.\n\nIf you made a mistake in your voting, simply use the same command but use !changevote instead. Your change request will be reviewed by the council.\n\nhttps://discord.com/channels/822971235645653032/823049256939421706/864033901851443210 Click this link for more details.");
	}
	if (msg.content == "!batr") {
		msg.channel.send("**BATR:** Broken Ability Tightrope\nThe phenomenon where it is practically impossible to balance a mon with a broken ability - either it will be overpowered or underpowered.");
	}
	if (msg.content == "!ocr") {
		msg.channel.send("**Offensive Coverage Rule:**\nWhen using an offensive mon, you don't run coverage for what hits you supereffectively, but what resists your STAB.\nFor example, a Fire/Dark mon would run Poison coverage for Fairy-types, even though it is neutral to Fairy; however, it would not run Psychic coverage for Fighting-types, because it can simply hit them with Fire STAB.");
	}
	if (msg.content == "Googers") msg.channel.send("Googers");
	if (msg.content == "!changestatus") client.user.setActivity(statuses[Math.floor(Math.random() * (statuses.length - 1))]);
	if (msg.content == "!stretchy") msg.channel.send("https://media.discordapp.net/attachments/823049810922831893/881631457607577620/612be9200adfa577489980.gif");
	if (msg.content == "!cringe") msg.channel.send("https://tenor.com/view/dies-of-cringe-cringe-gif-20747133");
	if (msg.content == "!dumb"){
		try {
			client.user.setUsername('birbderp bot');
			client.user.setAvatar('https://cdn.discordapp.com/emojis/844332026446217227.png?v=1');
			msg.channel.send("I'm Dumb");
		} catch (error) {
			msg.channel.send("https://imgur.com/ATuM5CB");
		}
	  }
	if (msg.content == "!smart"){
		try {
			client.user.setUsername('birbsmart bot');
			client.user.setAvatar('https://cdn.discordapp.com/emojis/844332026853064724.png?v=1');
			msg.channel.send("I'm Smart");
		} catch (error) {
			msg.channel.send("https://imgur.com/ATuM5CB");
		}
	  }
	
	if (caps && msg.content.length > 10 && /^[a-z\s.,!?]*$/i.test(msg.content) && msg.content == msg.content.toUpperCase()){
		msg.channel.send("Please no caps. this isn't proper internet language and i absolutely hate. Please no more.");
  }

	//calculates bulk: !bulk [base hp], [base def], [base spd]
	if (msg.content.substring(0, 5) === '!bulk'){
    var stats = msg.content.replace(/\s/g, '').substring(5).split(",");
    var hp = 0;
    var def = 0;
    var spd = 0;
    var phys = 0;
    var spec = 0;
    var mixed = 0;
    if (stats.length != 3) {
      msg.channel.send("error: invalid number of parameters");
      return;
    } else if (isNaN(stats[0]) || isNaN(stats[1]) || isNaN(stats[2])) {
      msg.channel.send("error: at least one of the given parameters is not a number");
      return;
    } else if (stats[0] > 255 || stats[0] < 1 || stats[1] > 255 || stats[1] < 1 || stats[2] > 255 || stats[2] < 1) {
      msg.channel.send("error: at least one of the given parameters is out of range of normal base stats");
      return;
    } else if (stats[0] % 1 != 0 || stats[1] % 1 != 0 || stats[2] % 1 != 0) {
      msg.channel.send("error: all given parameters must be whole numbers");
      return;
    } else {
      hp = stats[0] * 2 + 204;
      def = Math.floor((stats[1] * 2 + 99) * 1.1);
      spd = Math.floor((stats[2] * 2 + 99) * 1.1);
      phys = (hp * def) / 1325.12;
      spec = (hp * spd) / 1325.12;
      mixed = (phys + spec) / 2;
	msg.channel.send(`Physical Bulk: ${Math.round(phys)} (closest to ${closestMon(phys, 'phys')})\nSpecial Bulk: ${Math.round(spec)} (closest to ${closestMon(spec, 'spec')})\nMixed Bulk: ${Math.round(mixed)} (closest to ${closestMon(mixed, 'mixed')})`);
    }
  }

	//future-submissions (FELT exclusive)
	if (msg.channel.id == fuseID){
    //checkFusion(msg);
    //checkOU(msg);
    checkStats(msg);
	}
	
	//future-submissions-circlejerk (FELT exclusive)
	if (baseballChannels.includes(channelID)){
		// generate function
		if (msg.content.indexOf("!generate") === 0) {
			var temp = Number(msg.content.substring(9));
			//console.log("generating with temp " + temp);
			if(isNaN(temp) || temp <= 0){ 
				temp = 0.7;
				//console.log("just kidding generating with temp " + temp);
			}
			msg.channel.send("generating - this will take about a minute");
			exec('gpt_2_simple generate --temperature ' + temp + ' --nsamples 1 --batch_size 1 --length 300 --nfiles 1', (err, stdout, stderr) => {
				if (err) {
					msg.channel.send("something went wrong with the generation; try again in a minute or two");
					console.log(err);
					return;
				}
				const dirPath = './gen';
				fs.readdir(dirPath, function(err, files) {
					if (err) {
						console.error(err);
						msg.channel.send("something went wrong with the generation; try again in a minute or two");
						return;
					}

					// Loop through all the files in the directory
					files.forEach(function(file) {
						// Use path.join to get the full path to the file
						const filePath = path.join(dirPath, file);

						// Read the contents of the file
						fs.readFile(filePath, 'utf8', function(err, data) {
							if (err) {
								console.error(err);
								msg.channel.send("something went wrong with the generation; try again in a minute or two");
								return;
							}
							
							if(data.substring(0, 3) !== "```") {
								data = "```" + data;
							}
							var i = data.indexOf("```", 1);
							if (i === -1) msg.channel.send("epic generation fail:\n" + data.substring(4));
							else {
								var j = data.indexOf("```", i + 1);
								var cur = data.substring(i, j);
								var max = cur.length;
								while (i != -1 && j != -1) {
									if (data.substring(i, j).length > max) {
										cur = data.substring(i, j);
										max = cur.length;
									}
									var temp = i;
									i = j;
									j = data.indexOf("```", i + 1);
								}
								msg.channel.send((max > 10) ? cur + "```" : "epic generation fail:\n" + data.substring(4));
							}
						});
					});
				});
			});
		}
		// baseball function
		
		else if (msg.content.indexOf("!baseball") === 0) {
			msg.channel.messages.fetch({limit: 2}).then(res => {
				let tmp = Array.from(res.values());
				let i = Math.random();
				let lm = (i > 2/3) ? tmp[1] : tmp[0];
				const baseball = msg.guild.emojis.cache.find(emoji => emoji.name === 'baseballed');
				//if (msg.author.id == 236644300413337600) lm = tmp[0];
				if (lm.author.id == 236644300413337600) lm = tmp[1];
				lm.react(baseball).catch(error => {
					msg.channel.send(msg.channel.author.username + "<:point_left:1083645855740997672> <:joy:1083645855740997672> THIS GUY BLOCKED ME! BASEBALL THIS USER!");
				});
				msg.channel.send(lm.author.username + " <:point_left:1083645855740997672> baseball this guy");
			});
		}
		// react to fusions
		else if (msg.content.includes("\`\`\`")){
			if (msg.content.includes("+11")) {
				const elevenem = msg.guild.emojis.cache.find(emoji => emoji.name === '11');
				msg.react(elevenem);
			}
			//34% to show text
			if (Math.random() > 0.66){
				msg.channel.send(fscj[Math.floor(Math.random()*(fscj.length - 1))]);
			//66% to show image
			} else {
				msg.channel.send(images[Math.floor(Math.random()*(images.length - 1))]);
			}
		} 
		// other shits and giggles
		else {
			const i = Math.random();
			//3% to baseball
			if (i > 0.97) {
				const baseball = msg.guild.emojis.cache.find(emoji => emoji.name === 'baseballed');
				msg.react(baseball).catch(error => {
					msg.channel.send("<:point_up:1096279255404515419> <:joy:1083645855740997672> THIS GUY BLOCKED ME! BASEBALL THIS USER!");
				});
				msg.channel.send("<:point_up:1096279255404515419> baseball this guy");
			//1.5% to deleteVote
			} else if (i > 0.955 && msg.channel.id != 1070144878824140840) {
				//msg.channel.bulkDelete(1);
				//msg.reply("sorry, your vote did not follow the format - try again");
			}
		}
	}

	//voting commands
	if (isInVotes(msg) > 0){
		var voteID = isInVotes(msg);
		var resultID = voteResultMap.get(isInVotes(msg));
		
		//vote command
		if ((debugOn || !checkVotes(msg.author.id, voted)) && msg.content.substring(0, 5) === '!vote' && msg.content.includes("\`\`\`")){
				msg.channel.bulkDelete(1);
				client.channels.cache.get(resultID).send(msg.author.username + ": " + msg.content.substring(6));
				try {
					await msg.author.send("Here is your vote:\n\n" + msg.author.username + ": " + msg.content.substring(6));
				} catch (error) {
					console.log("note: " + msg.author + " was not sent their vote because their DMs are restricted.");
					msg.channel.send(msg.channel.author.username + "<:point_left:1083645855740997672> <:joy:1083645855740997672> THIS GUYS DMS ARE RESTRICTED! BASEBALL THIS USER!");
				}
				handleVote(msg, msg.author);
				voted.push(msg.author.username);
				msg.reply("your vote was received");
		} else if (!msg.content.includes("\`\`\`")){
		  msg.channel.bulkDelete(1);
		  msg.reply("sorry, your vote did not follow the format - try again");
		} else if (msg.content.substring(0, 5) === '!vote' && checkVotes(msg.author.id, voted)){
		  msg.channel.bulkDelete(1);
		  msg.reply("you have already voted");
		}

		//changevote command
		if (checkVotes(msg.author.id, voted) && msg.channel.id == voteID && msg.content.includes('!changevote')){
		  msg.channel.bulkDelete(1);
		  client.channels.cache.get(resultID).send("@here (" + msg.author.id + ") " + msg.author.username +  " wants to change their vote to: " + msg.content.substring(12));
		  msg.reply("your vote is pending a change");
		} else if (msg.content.includes('!changevote') && !checkVotes(msg.author.id, voted)){
		  msg.channel.bulkDelete(1);
		  msg.reply("you have not voted yet");
		}
	}

	//council-only commands (limited by vote channel)
	if (isInResults(msg) > 0){
		var resultID = isInResults(msg);
		var voteID = findKey(resultID);
		
		//nuke command: delete all messages and restart voting
		if (msg.content.indexOf('!nuke') == 0){
			var toDelete = parseInt(msg.content.substring(6));
			client.channels.cache.get(voteID).bulkDelete((isNaN(toDelete)) ? 10 : toDelete);
			client.channels.cache.get(resultID).bulkDelete(toDelete);
			voted = [];
			votes = [];
			for (var map of voteMaps){
				map.clear();
			}
			loadedVotes = false;
			fs.writeFile(voteFile, "", (err) => {
				if (err) console.log(err);
			})
		}

		//count command: count votes
		if (msg.content === "!count"){
				var result = "";
				var sortedMaps = [];
				for (var m of voteMaps){
					sortedMaps.push(new Map([...m.entries()].sort((a, b) => b[1] - a[1])));
				}

				for (var h = 0; h < sortedMaps.length; h ++){
					result += "\nCategory " + (h + 1) + ":\n";
			  for (var i of sortedMaps[h].keys()){
				result += i + ": " + sortedMaps[h].get(i) + "\n";
			  }
				}

				try {
					msg.channel.send(result);
				} catch (error){
					console.log(error);
					msg.channel.send(error.substring(0, error.indexOf("\n")));
				}
		}

		//votes command: shows all the votes
		if (msg.content === "!votes"){
			var toSend = votes.join("\n");
			if (toSend.length > 2000) {
				var temp = halfVotes(toSend);
				var toSend2 = toSend.substring(temp.length);
				toSend = temp;
				msg.channel.send(toSend);
				msg.channel.send(toSend2);
			} else msg.channel.send(toSend);
		}

		//voters command: shows all the voters
		if (msg.content === "!voters"){
		  var result = "";
		  for (var i = 0; i < votes.length; i ++){
			result += votes[i][0] + ", ";
		  }
		  msg.channel.send(result.substring(0, result.length - 2) + "\n" + votes.length + " voters total");
		}

		//load command: loads (only for debug purposes)
		if (msg.content.substring(0, 5) === "!load"){
			load();
		}

		//votefor command: adds vote for those who cannot vote via discord
		if (msg.content.substring(0, 8) === '!votefor'){
		  var user = msg.content.substring(9, msg.content.indexOf("\`\`\`") - 2);
		  handleVote(msg, user);
		  msg.reply("the vote was received");
		}

		//yes command: approve changes to votes
		if (msg.content.substring(0, 4) === "!yes"){
		  client.channels.cache.get(resultID).messages.fetch().then((messages) => {
			var user = msg.content.substring(5, msg.length);
			var message;
			var updated = false;
			try {
			  message = (messages.filter(m => m.content.includes(user + " wants")).first().content);
			} catch (error) {
			  client.channels.cache.get(resultID).send("invalid username");
			  return;
			}
			var userID = message.substring(message.indexOf("(") + 1, message.indexOf(")"));
			for (var i = votes.length - 1; i >= 0; i --){
				if (userID == votes[i][0].id){
					var deleted = votes.splice(i, i + 1);
					deleteVote(deleted);
					handleVote(message, "<@" + userID + ">");
					updated = true;
					client.channels.cache.get(resultID).send("vote changed");
					client.channels.cache.get(voteID).send('<@' + userID + '>, your vote change was approved');
					fs.writeFile(voteFile, votes.join('\n'), (err) => err && console.error(err));
				}
			}
			if (!updated) console.log(userID + " tried to change but the change failed.");
		  });
		}

		//no command: reject changes to votes
		if (msg.content.substring(0, 3) === "!no"){
      client.channels.cache.get(resultID).messages.fetch().then((messages) => {
        var user = msg.content.substring(4, msg.length);
        var message;
        try {
          message = (messages.filter(m => m.content.includes(user + " wants")).first().content);
        } catch (error) {
          client.channels.cache.get(resultID).send("invalid username");
          return;
        }
        var userID = message.substring(message.indexOf("(") + 1, message.indexOf(")"));
        client.channels.cache.get(resultID).send("vote rejected");
        client.channels.cache.get(voteID).send('<@' + userID + '>, your vote change was rejected');
      });
    }
	}

	//council-only commands (universal)
	if (msg.channel.type !== 'dm' && msg.guild.me.hasPermission("MANAGE_MESSAGES")){
		//set the voting channel
		if (msg.content.indexOf('!setVotingChannel') == 0){
			var id = msg.content.substring(msg.content.indexOf('!setVotingChannel') + 18);
			try {
				client.channels.cache.get(id).send('test')
			  .then(msg => {
			    msg.delete({ timeout: 500 })
			  })
				voteID = id;
				msg.channel.send("voting channel set to " + client.channels.cache.get(id).name);
			} catch (error) {
				console.log(error);
				msg.channel.send("channel does not exist");
			}
		}

		//set the vote result channel
		if (msg.content.indexOf('!setResultChannel') == 0){
			var id = msg.content.substring(msg.content.indexOf('!setResultChannel') + 18);
			try {
				client.channels.cache.get(id).send('test')
			  .then(msg => {
			    msg.delete({ timeout: 500 })
			  })
				resultID = id;
				msg.channel.send("result channel set to " + client.channels.cache.get(id).name);
			} catch (error) {
				console.log(error);
				msg.channel.send("channel does not exist");
			}
		}

		//set the voting mode
		if (msg.content.indexOf('!setVoteMode') == 0){
			var mode = msg.content.substring(msg.content.indexOf('!setVoteMode') + 14);
			switch(mode){
				case 'equal-vote':
					votingMode = 'equal-vote';
					msg.channel.send("voting mode changed to equal-vote");
					break;
				case 'ranked-choice':
					votingMode = 'ranked-choice';
					msg.channel.send("voting mode changed to ranked-choice");
					break;
				default:
					msg.channel.send("invalid voting mode");
			}
		}

		//set the amount of categories to vote for
		if (msg.content.indexOf('!setCategories') == 0){
			var cat = msg.content.substring(msg.content.indexOf('!setCategories') + 15);
			if (cat.isNaN) msg.channel.send("invalid number");
			else {
				categories = cat;
				voteMaps = [];
				for (var i = 0; i < categories; i ++){
					voteMaps.push(new Map());
				}
				msg.channel.send("categories set to " + cat);
			}
		}
	}
}

//checks if a message is in a voting channel
function isInVotes(msg){
	for (var channel of voteResultMap.keys()){
		if (channel == msg.channel.id) return channel;
	}
	return -1;
}

//checks if a message is in a results channel
function isInResults(msg) {
	for (var channel of voteResultMap.values()){
		if (channel == msg.channel.id) return channel;
	}
	return -1;
}

//finds the corresponding id for a voting-results map
function findKey(id){
	for (var channel of voteResultMap.keys()){
		if (voteResultMap.get(channel) == id) return channel;
	}
	return -1;
}

//handles a vote made by a user
function handleVote(msg, author){
	msg = (msg.content === undefined) ? msg : msg.content;
	var voteCategories = msg.substring(msg.indexOf("\`\`\`") + 4, msg.length - 3).split("\n\n");
	var mons = [];
	for (var category of voteCategories){
		var arr = category.split("\n");
		mons.push(arr);
	}
	try {
		for (var i = 0; i < voteMaps.length; i ++){
			var c = (votingMode === 'equal-vote') ? 1 : 3;
			for (var mon of mons[i]){
				if (!voteMaps[i].has(mon)) voteMaps[i].set(mon, c);
				else voteMaps[i].set(mon, voteMaps[i].get(mon) + c);
				if (votingMode === 'ranked-choice' && c != 1) c --;
			}
		}
	} catch (error) {
		console.log(error);
		return;
	}
	voted.push(author);
	vote = [author, mons.join(";")];
	votes.push(vote);
	fs.writeFile(voteFile, votes.join('\n'), (err) => err && console.error(err));
}

//loads votes from a text file
function load() {
	voted = [];
	votes = [];
	for (var map of voteMaps){
		map.clear();
	}
	var r = readline.createInterface({
		input: fs.createReadStream(voteFile)
	});
	r.on('line', function (v) {
		try {
            var voter = v.substring(0, v.indexOf(","));
            var loadedVotes = v.substring(v.indexOf(",") + 1);
			handleLoadedVote(loadedVotes, voter);
            loadedVotes = true;
        } catch (error) {
            console.log(error);
            console.log("invalid format");
            return;
        }
	});
	console.log("votes loaded");
}

//loads votes from a text file helper function
function handleLoadedVote(msg, author){
	var voteCategories = msg.split(";");
	var mons = [];
	for (var category of voteCategories){
		var arr = category.split(",");
		mons.push(arr);
	}
	try {
		for (var i = 0; i < voteMaps.length; i ++){
			var c = (votingMode === 'equal-vote') ? 1 : 3;
			for (var mon of mons[i]){
				if (!voteMaps[i].has(mon)) voteMaps[i].set(mon, c);
				else voteMaps[i].set(mon, voteMaps[i].get(mon) + c);
				if (votingMode === 'ranked-choice' && c != 1) c --;
			}
		}
	} catch (error) {
		console.log(error);
		return;
	}
	voted.push(author);
	vote = [author, mons.join(";")];
	votes.push(vote);
}

//checks if the author has made a vote already
function checkVotes(author, voters) {
	for (let i = 0; i < voters.length; i ++) {
		if (voters[i] == author) return true;
	}
	return false;
}

//deletes a vote (used for changing votes)
function deleteVote(vote){
	vote = vote.toString();
	var mons = vote.substring(vote.indexOf(",") + 1).split(";");
	for (var i = 0; i < voteMaps.length; i ++){
		c = (votingMode === 'equal-vote') ? 1 : 3;
		for (var mon of mons[i].split(",")){
			if (voteMaps[i].has(mon)){
				if (voteMaps[i].get(mon) == c) voteMaps[i].delete(mon);
				else voteMaps[i].set(mon, voteMaps[i].get(mon) - c);
			}
			if (votingMode === 'ranked-choice' && c != 1) c --;
		}
	}
}

//verifies whether a fusion is legal
function checkFusion(msg){
  var i = msg.content.indexOf("\n");
  var fusers = (msg.content.substring(msg.content.indexOf("=") + 2, i)).split(" + ");
  var types = (msg.content.substring(i + 1, msg.content.indexOf("\n", i + 1))).split('/');
  for (var j = 0; j < fusions.length; j ++){
    if (checkMon(fusers, fusions[j])){
      msg.channel.send("note: this fusion has the same mon as " + fusions[j][0]);
    }
    if (checkType(types, fusions[j])){
      msg.channel.send("note: this fusion shares types with " + fusions[j][0]);
    }
  }
}

//checks if a fusion exists in FEOU (now irrelevant)
function checkOU(msg){
  if (msg.content.indexOf("\`\`\`") == -1) return;
  var exist = false;
  var i = msg.content.indexOf("\n");
  var fusers = (msg.content.toLowerCase().substring(msg.content.indexOf("=") + 2, i)).split(" + ");

  var readInterface = readline.createInterface({
    input: fs.createReadStream('fusions.txt'),
    output: null,
    console: false
  });

  readInterface.on('line', function(line) {
    var lineC = line.split(",");
    if (lineC[0] == fusers[0] && lineC[1] == fusers[1]){
      msg.channel.send("note: this fusion already exists in FEOU");
      return;
    }
  });
}

//checks if a fusion has stat boost errors
function checkStats(msg){
  if (msg.content.indexOf("\`\`\`") == -1 || msg.content.indexOf("-Mega") != -1) return;
  var i = msg.content.indexOf("+");
  if (i == -1) return;
  var nums = [];
  var bstmax = 20;
  var boostmax = 20;
  var abilities = [];

  //check stat boosts
  for (var j = 0; j < 6; j ++){
    i = msg.content.indexOf("+", i + 1);
    if (i == -1) return;
    nums.push(msg.content.substring(i + 1, msg.content.indexOf("\n", i + 1)));
  }

  //check stat boost total
  i = msg.content.indexOf("+", i + 1);
  nums.push(msg.content.substring(i + 1, msg.content.indexOf("\n", i + 1)));

  //if doubility or useless ability, reevaluate stat boosts and stat boost total
  i = msg.content.indexOf("=", i + 1);
  var j = msg.content.indexOf("\n", i + 1);
  abilities = msg.content.substring((i + 2), j == -1 ? msg.content.length - 3 : j).split(" + ");
  const c1 = abilities[0] === abilities[1];
  const c2 = useless.includes(abilities[0]) || useless.includes(abilities[1]);
  const sum = c1 + c2;
  bstmax += 20 * sum; // conditions will be typecasted to nums
  boostmax += 5 * sum;

  for (var k = 0; k < nums.length - 1; k ++){
    if (nums[k] < 0){
      msg.channel.send("warning: this fusion has a negative stat boost, which is not allowed");
      break;
    } else if (nums[k] > boostmax) {
      msg.channel.send("warning: this fusion has a stat boost higher than " + boostmax + ", which is not allowed");
    }
  }

  if (feuu && nums[nums.length - 1] != bstmax) msg.channel.send("warning: this fusion's base stat boost total does not equal " + bstmax);
  else if (!feuu && nums[nums.length - 1] > bstmax) msg.channel.send("warning: this fusion's base stat boost total cannot be more than " + bstmax);
}

//splits votes into two (used with !votes when there are too many votes to fit in one message)
function halfVotes(votes){
	var result = "";
	var i = 0;
	while (result.length < 1800) {
		result += votes.substring(i, votes.indexOf("\n", i) + 1);
		i = votes.indexOf("\n", i) + 1;
	}
	return result;
}

function readCSV(filename) {
    try {
        const filePath = path.join(__dirname, `${filename}.csv`);
        const fileContent = fs.readFileSync(filePath, 'utf-8');

        // Split the content into an array of lines,
        // and filter out any empty lines.
        const lines = fileContent.split(/\r?\n/).filter(line => line.trim() !== '');

        if (lines.length === 0) {
            console.error('The file is empty or contains no valid lines.');
            return [];
        }

        const pokemonData = lines.map(line => {
            // Trim whitespace and split the line by a comma
            const parts = line.trim().split(',');

            // Ensure the line has a name and a number
            if (parts.length === 2) {
                const name = parts[0].trim(); // Trim any extra spaces around the name
                const number = parseFloat(parts[1].trim()); // Trim and convert the number string
                
                // Validate that the number is a valid number
                if (!isNaN(number)) {
                    return { name, number };
                }
            }
            
            // Log a warning for any lines that don't conform to the expected format
            //console.warn(`Skipping malformed line: "${line}"`);
            return null;
            
        }).filter(item => item !== null); // Filter out any entries that returned null
		//console.log(pokemonData);
        return pokemonData;
    } catch (error) {
        console.error(`Error reading the file: ${error.message}`);
        return [];
    }
}

function closestMon(targetNumber, category) {
	let pokemonData;
	switch(category) {
		case 'phys':
			pokemonData = physbulk;
			break;
		case 'spec':
			pokemonData = specbulk;
			break;
		case 'mixed':
			pokemonData = mixedbulk;
			break;
	}
	let low = 0;
    let high = pokemonData.length - 1;

    // Use binary search to find the index of the closest number
    while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        if (pokemonData[mid].number === targetNumber) {
            return pokemonData[mid].name;
        } else if (pokemonData[mid].number < targetNumber) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }

    // After the loop, the closest numbers will be at indices `high` and `low`.
    // Handle the boundary conditions where one pointer is out of bounds.
    if (high < 0) {
        return pokemonData[low].name; // Target is less than the first number
    }
    if (low >= pokemonData.length) {
        return pokemonData[high].name; // Target is greater than the last number
    }

    // Compare the distances and return the name of the closer Pokémon.
    const diffHigh = Math.abs(pokemonData[high].number - targetNumber);
    const diffLow = Math.abs(pokemonData[low].number - targetNumber);

    return diffHigh <= diffLow ? pokemonData[high].name : pokemonData[low].name;
}
client.login(process.env.TOKEN);
