const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const shiva = require('../../shiva');

const COMMAND_SECURITY_TOKEN = shiva.SECURITY_TOKEN;

module.exports = {
    data: new SlashCommandBuilder()
        .setName('remove')
        .setDescription('حذف أغنية من الطابور')
        .addIntegerOption(option =>
            option.setName('position')
                .setDescription('رقم الأغنية في الطابور (1, 2, 3...)')
                .setMinValue(1)
                .setRequired(true)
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
                interaction.guild.id, interaction.user.id, interaction.member.voice?.channelId
            );

            if (!conditions.hasActivePlayer || conditions.queueLength === 0) {
                const embed = new EmbedBuilder()
                    .setDescription('❌ الطابور فارغ!')
                    .setColor('#FFA500')
                    .setFooter({ text: 'KFL Music Bot • Developed by KFL' })
                    .setTimestamp();
                return interaction.editReply({ embeds: [embed] })
                    .then(() => setTimeout(() => interaction.deleteReply().catch(() => {}), 3000));
            }

            const position = interaction.options.getInteger('position');
            if (position > conditions.queueLength) {
                const embed = new EmbedBuilder()
                    .setDescription(`❌ الرقم غير صالح! الطابور يحتوي فقط على ${conditions.queueLength} أغاني.`)
                    .setColor('#FF5555')
                    .setFooter({ text: 'KFL Music Bot • Developed by KFL' })
                    .setTimestamp();
                return interaction.editReply({ embeds: [embed] })
                    .then(() => setTimeout(() => interaction.deleteReply().catch(() => {}), 3000));
            }

            const player = conditions.player;
            const removedTrack = player.queue.remove(position - 1);

            const embed = new EmbedBuilder()
                .setDescription(`🗑️ تم حذف: **${removedTrack.info.title}**`)
                .setColor('#1DB954')
                .setFooter({ text: 'KFL Music Bot • Developed by KFL' })
                .setTimestamp();
            return interaction.editReply({ embeds: [embed] })
                .then(() => setTimeout(() => interaction.deleteReply().catch(() => {}), 3000));

        } catch (error) {
            console.error('Remove command error:', error);
            const embed = new EmbedBuilder()
                .setDescription('❌ حدث خطأ أثناء حذف الأغنية!')
                .setColor('#FF5555')
                .setFooter({ text: 'KFL Music Bot • Developed by KFL' })
                .setTimestamp();
            return interaction.editReply({ embeds: [embed] })
                .then(() => setTimeout(() => interaction.deleteReply().catch(() => {}), 3000));
        }
    }
};
