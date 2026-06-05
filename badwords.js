const { Events } = require('discord.js');

const badWords = [
    'fuck',
    'bitch',
    'shit',
    'pussy',
    'nigga',
    'nigger',
    'jew',
    'dick',
    'slut',
    'beaner'
];

const LOG_CHANNEL_ID = '1510684600295227550';

module.exports = (client) => {

    client.on(Events.MessageCreate, async message => {

        if (message.author.bot) return;

        const content = message.content.toLowerCase();

        if (badWords.some(word => content.includes(word))) {

            try {

                const logChannel =
                    message.guild.channels.cache.get(LOG_CHANNEL_ID);

                const deletedMessage = message.content;

                await message.delete();

                await message.member.timeout(
                    60 * 1000,
                    'Used prohibited language'
                );

                await message.channel.send(
                    `${message.author} was timed out for 1 minute.`
                );

                if (logChannel) {

                    logChannel.send({
                        embeds: [
                            {
                                title: '🚨 Automod Action',
                                color: 0xff0000,

                                fields: [
                                    {
                                        name: 'User',
                                        value: message.author.tag,
                                        inline: true
                                    },
                                    {
                                        name: 'Message',
                                        value: deletedMessage
                                    },
                                    {
                                        name: 'Channel',
                                        value: `${message.channel}`
                                    }
                                ],

                                timestamp: new Date()
                            }
                        ]
                    });

                }

            } catch (error) {
                console.error(error);
            }

        }

    });

};