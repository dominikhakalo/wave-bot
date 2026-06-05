require('dotenv').config();

const badwords = require('./automod/badwords');
const welcome = require('./events/welcome');

const {
    Client,
    GatewayIntentBits,
    Events,
    REST,
    Routes,
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder
} = require('discord.js');

// ================= SETTINGS =================

const CLIENT_ID = '1512519927032971264';

const LOG_CHANNEL_ID = '1512540231029756046';

const REVIEW_CHANNEL_ID =
    '1510684599766745146';

// ============================================

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

// ================= COMMANDS =================

const commands = [

    // BAN

    new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Ban a user')

        .addUserOption(option =>
            option
                .setName('user')
                .setDescription('User to ban')
                .setRequired(true)
        )

        .addStringOption(option =>
            option
                .setName('reason')
                .setDescription('Reason')
        )

        .setDefaultMemberPermissions(
            PermissionFlagsBits.BanMembers
        ),

    // KICK

    new SlashCommandBuilder()
        .setName('kick')
        .setDescription('Kick a user')

        .addUserOption(option =>
            option
                .setName('user')
                .setDescription('User to kick')
                .setRequired(true)
        )

        .addStringOption(option =>
            option
                .setName('reason')
                .setDescription('Reason')
        )

        .setDefaultMemberPermissions(
            PermissionFlagsBits.KickMembers
        ),

    // TIMEOUT

    new SlashCommandBuilder()
        .setName('timeout')
        .setDescription('Timeout a user')

        .addUserOption(option =>
            option
                .setName('user')
                .setDescription('User to timeout')
                .setRequired(true)
        )

        .addIntegerOption(option =>
            option
                .setName('minutes')
                .setDescription('Minutes')
                .setRequired(true)
        )

        .addStringOption(option =>
            option
                .setName('reason')
                .setDescription('Reason')
        )

        .setDefaultMemberPermissions(
            PermissionFlagsBits.ModerateMembers
        ),

    // REVIEW

    new SlashCommandBuilder()
        .setName('review')
        .setDescription('Review a staff member')

        .addUserOption(option =>
            option
                .setName('user')
                .setDescription('User to review')
                .setRequired(true)
        )

        .addIntegerOption(option =>
            option
                .setName('stars')
                .setDescription('1-5 stars')
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(5)
        )

        .addStringOption(option =>
            option
                .setName('reason')
                .setDescription('Review reason')
                .setRequired(true)
        )

].map(command => command.toJSON());

// ============================================

const rest = new REST({ version: '10' })
    .setToken(process.env.TOKEN);

(async () => {

    try {

        console.log('Registering commands...');

        await rest.put(
            Routes.applicationCommands(CLIENT_ID),
            { body: commands }
        );

        console.log('Commands registered.');

    } catch (error) {

        console.error(error);

    }

})();

// ================= COMMAND HANDLER =================

client.on(Events.InteractionCreate, async interaction => {

    if (!interaction.isChatInputCommand()) return;

    const logChannel =
        await client.channels.fetch(
            LOG_CHANNEL_ID
        ).catch(() => null);

    try {

        // ================= BAN =================

        if (interaction.commandName === 'ban') {

            const user =
                interaction.options.getUser('user');

            const reason =
                interaction.options.getString('reason')
                || 'No reason provided';

            const member =
                interaction.guild.members.cache.get(
                    user.id
                );

            if (!member) {

                return interaction.reply({
                    content: '❌ User not found.',
                    flags: 64
                });

            }

            await member.ban({ reason });

            if (logChannel) {

                await logChannel.send({
                    embeds: [
                        new EmbedBuilder()

                            .setTitle('🔨 User Banned')

                            .addFields(
                                {
                                    name: 'User',
                                    value: user.tag,
                                    inline: true
                                },
                                {
                                    name: 'Moderator',
                                    value:
                                        interaction.user.tag,
                                    inline: true
                                },
                                {
                                    name: 'Reason',
                                    value: reason
                                }
                            )

                            .setColor('Red')

                            .setTimestamp()
                    ]
                });

            }

            await interaction.reply({
                content:
                    `✅ ${user.tag} was banned.`,
                flags: 64
            });

        }

        // ================= KICK =================

        if (interaction.commandName === 'kick') {

            const user =
                interaction.options.getUser('user');

            const reason =
                interaction.options.getString('reason')
                || 'No reason provided';

            const member =
                interaction.guild.members.cache.get(
                    user.id
                );

            if (!member) {

                return interaction.reply({
                    content: '❌ User not found.',
                    flags: 64
                });

            }

            await member.kick(reason);

            if (logChannel) {

                await logChannel.send({
                    embeds: [
                        new EmbedBuilder()

                            .setTitle('👢 User Kicked')

                            .addFields(
                                {
                                    name: 'User',
                                    value: user.tag,
                                    inline: true
                                },
                                {
                                    name: 'Moderator',
                                    value:
                                        interaction.user.tag,
                                    inline: true
                                },
                                {
                                    name: 'Reason',
                                    value: reason
                                }
                            )

                            .setColor('Orange')

                            .setTimestamp()
                    ]
                });

            }

            await interaction.reply({
                content:
                    `✅ ${user.tag} was kicked.`,
                flags: 64
            });

        }

        // ================= TIMEOUT =================

        if (interaction.commandName === 'timeout') {

            const user =
                interaction.options.getUser('user');

            const minutes =
                interaction.options.getInteger(
                    'minutes'
                );

            const reason =
                interaction.options.getString('reason')
                || 'No reason provided';

            const member =
                interaction.guild.members.cache.get(
                    user.id
                );

            if (!member) {

                return interaction.reply({
                    content: '❌ User not found.',
                    flags: 64
                });

            }

            await member.timeout(
                minutes * 60 * 1000,
                reason
            );

            if (logChannel) {

                await logChannel.send({
                    embeds: [
                        new EmbedBuilder()

                            .setTitle('⏳ User Timed Out')

                            .addFields(
                                {
                                    name: 'User',
                                    value: user.tag,
                                    inline: true
                                },
                                {
                                    name: 'Moderator',
                                    value:
                                        interaction.user.tag,
                                    inline: true
                                },
                                {
                                    name: 'Length',
                                    value:
                                        `${minutes} minutes`,
                                    inline: true
                                },
                                {
                                    name: 'Reason',
                                    value: reason
                                }
                            )

                            .setColor('Blue')

                            .setTimestamp()
                    ]
                });

            }

            await interaction.reply({
                content:
                    `✅ ${user.tag} timed out for ${minutes} minutes.`,
                flags: 64
            });

        }

        // ================= REVIEW =================

        if (interaction.commandName === 'review') {

            const user =
                interaction.options.getUser('user');

            const stars =
                interaction.options.getInteger(
                    'stars'
                );

            const reason =
                interaction.options.getString(
                    'reason'
                );

            const reviewChannel =
                await client.channels.fetch(
                    REVIEW_CHANNEL_ID
                ).catch(() => null);

            if (!reviewChannel) {

                return interaction.reply({
                    content:
                        '❌ Review channel not found.',
                    flags: 64
                });

            }

            const starString =
                '⭐'.repeat(stars);

            const embed =
                new EmbedBuilder()

                    .setTitle('Designer Rating')

                    .setDescription(
                        `Hello, ${user}! You have been rated by ${interaction.user}!`
                    )

                    .addFields(
                        {
                            name: 'Rating',
                            value: starString,
                            inline: true
                        },
                        {
                            name: 'Reason',
                            value: reason,
                            inline: true
                        }
                    )

                    .setColor('#ffffff')

                    .setTimestamp();

            await reviewChannel.send({
                embeds: [embed]
            });

            await interaction.reply({
                content:
                    '✅ Review submitted.',
                flags: 64
            });

        }

    } catch (error) {

        console.error(error);

        if (!interaction.replied) {

            await interaction.reply({
                content:
                    '❌ Command failed.',
                flags: 64
            });

        }

    }

});

// ================= READY =================

client.once(Events.ClientReady, () => {

    console.log(
        `${client.user.tag} is online!`
    );

});

// ================= LOAD SYSTEMS =================

badwords(client);

welcome(client);

// ================= LOGIN =================

client.login(process.env.TOKEN);