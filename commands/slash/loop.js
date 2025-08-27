const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const shiva = require('../../shiva');

const COMMAND_SECURITY_TOKEN = shiva.SECURITY_TOKEN;

module.exports = {
    data: new SlashCommandBuilder()
        .setName('loop')
        .setDescription('تحديد وضع التكرار')
        .addStringOption(option =>
            option.setName('mode')
                .setDescription('اختر وضع التكرار')
                .setRequired(true)
                .addChoices(
                    { name: 'إيقاف', value: 'none' },
                    { name: 'المقطع الحالي', value: 'track' },
                    { name: 'القائمة', value: 'queue' }
                )
        ),
    securityToken: COMMAND_SECURITY_TOKEN,

    async execute(interaction, client) {
        if (!shiva || !shiva.validateCore || !shiva.validateCore()) {
            const embed = new EmbedBuilder()
                .setDescription('❌ النظام غير متاح حالياً')
                .setColor('#FF5555')
                .setFooter({ text: 'KFL Music Bot • Developed by KFL' })
                .setTimestamp();
            return interaction.reply({ embeds: [embed], ephemeral: true }).catch(() => {});
        }

        interaction.shivaValidated = true;
        interaction.securityToken = COMMAND_SECURITY_TOKEN;

        await interaction.deferReply();

        const ConditionChecker = require('../../utils/checks');
        const checker = new ConditionChecker(client);

        try {
            const conditions = await checker.checkMusicConditions(
                interaction.guild.id,
                interaction.user.id,
                interaction.member.voice?.channelId
            );

            if (!conditions.hasActivePlayer) {
                const embed = new EmbedBuilder()
                    .setDescription('❌ لا يوجد موسيقى تعمل حالياً!')
                    .setColor('#FF5555')
                    .setFooter({ text: 'KFL Music Bot • Developed by KFL' })
                    .setTimestamp();
                return interaction.editReply({ embeds: [embed] })
                    .then(() => setTimeout(() => interaction.deleteReply().catch(() => {}), 3000));
            }

            if (!conditions.sameVoiceChannel) {
                const embed = new EmbedBuilder()
                    .setDescription('❌ يجب أن تكون في نفس روم البوت الصوتي!')
                    .setColor('#FF5555')
                    .setFooter({ text: 'KFL Music Bot • Developed by KFL' })
                    .setTimestamp();
                return interaction.editReply({ embeds: [embed] })
                    .then(() => setTimeout(() => interaction.deleteReply().catch(() => {}), 3000));
            }

            const mode = interaction.options.getString('mode');
            const player = conditions.player;
            player.setLoop(mode);

            const modeEmojis = { none: '➡️', track: '🔂', queue: '🔁' };
            const modeNames = { none: 'إيقاف', track: 'المقطع الحالي', queue: 'القائمة' };

            const embed = new EmbedBuilder()
                .setDescription(`${modeEmojis[mode]} وضع التكرار تم تغييره إلى: **${modeNames[mode]}**`)
                .setColor('#1DB954')
                .setFooter({ text: 'KFL Music Bot • Developed by KFL' })
                .setTimestamp();

            return interaction.editReply({ embeds: [embed] })
                .then(() => setTimeout(() => interaction.deleteReply().catch(() => {}), 3000));

        } catch (error) {
            console.error('خطأ أمر loop:', error);
            const embed = new EmbedBuilder()
                .setDescription('❌ حدث خطأ أثناء ضبط وضع التكرار!')
                .setColor('#FF5555')
                .setFooter({ text: 'KFL Music Bot • Developed by KFL' })
                .setTimestamp();

            return interaction.editReply({ embeds: [embed] })
                .then(() => setTimeout(() => interaction.deleteReply().catch(() => {}), 3000));
        }
    }
};
