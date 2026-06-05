const { Events } = require('discord.js');

const WELCOME_CHANNEL_ID = '1510684599934648463';

module.exports = (client) => {

    client.on(Events.GuildMemberAdd, async member => {

        const channel =
            member.guild.channels.cache.get(WELCOME_CHANNEL_ID);

        if (!channel) return;

        channel.send(
            `🎉 Welcome ${member} to **${member.guild.name}**!`
        );

    });

};