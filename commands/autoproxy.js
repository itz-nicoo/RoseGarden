module.exports = {
	help: cfg => "Automatically proxy as a " + cfg.lang,
	usage: cfg => [
		"autoproxy <name> - Always proxy as this " + cfg.lang,
		"autoproxy latch - Proxy as the last manually proxied " + cfg.lang,
		"autoproxy off - Disable autoproxy",
		"auto - Alias for autoproxy"
	],
	permitted: () => true,
	groupArgs: true,
	execute: async (bot, msg, args, cfg, members) => {
		if(!msg.channel.guild) return "Autoproxy can only be set in a server.";

		let user = msg.author.id;
		let server = msg.channel.guild.id;
		let name = args.join(" ");
		if(!name) {
			let auto = await bot.db.autoproxy.get(user, server);
			if(!auto || auto.mode == "off") return "Autoproxy is off.";
			if(auto.mode == "latch") return "Autoproxy is in latch mode.";
			let member = members.find(m => m.id == auto.member_id);
			return member ? "Autoproxy is set to " + member.name + "." : "No autoproxy member selected.";
		}
		if(name.toLowerCase() == "off") {
			await bot.db.autoproxy.set(user, server, "off");
			return "Autoproxy disabled.";
		}
		if(name.toLowerCase() == "latch") {
			await bot.db.autoproxy.set(user, server, "latch");
			return "Autoproxy set to latch mode.";
		}

		let member = await bot.db.members.get(user, name);
		if(!member) return "You don't have a " + cfg.lang + " named " + name + ".";
		await bot.db.autoproxy.set(user, server, "member", member.id);
		return "Autoproxy set to " + member.name + ".";
	}
};
