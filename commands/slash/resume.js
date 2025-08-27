const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const shiva = require('../../shiva');

const COMMAND_SECURITY_TOKEN = shiva.SECURITY_TOKEN;

module.exports = {
    data: new SlashCommandBuilder()
        .setName('resume')
        .setDescription('استئناف تشغيل الموسيقى الموقوفة مؤقتاً'),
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
                    .setColor('#FFA500')
                    .setFooter({ text: 'KFL Music Bot • Developed by KFL' })
                    .setTimestamp();
                return interaction.editReply({ embeds: [embed] })
                    .then(() => setTimeout(() => interaction.deleteReply().catch(() => {}), 3000));
            }

            if (!conditions.isPaused) {
                const embed = new EmbedBuilder()
                    .setDescription('❌ الموسيقى ليست موقوفة مؤقتاً!')
                    .setColor('#FF5555')
                    .setFooter({ text: 'KFL Music Bot • Developed by KFL' })
                    .setTimestamp();
                return interaction.editReply({ embeds: [embed] })
                    .then(() => setTimeout(() => interaction.deleteReply().catch(() => {}), 3000));
            }

            const player = conditions.player;
            player.pause(false);

            const embed = new EmbedBuilder()
                .setDescription('▶️ تم استئناف تشغيل الموسيقى!')
                .setColor('#1DB954')
                .setFooter({ text: 'KFL Music Bot • Developed by KFL' })
                .setTimestamp();
            return interaction.editReply({ embeds: [embed] })
                .then(() => setTimeout(() => interaction.deleteReply().catch(() => {}), 3000));

        } catch (error) {
            console.error('Resume command error:', error);
            const embed = new EmbedBuilder()
                .setDescription('❌ حدث خطأ أثناء استئناف الموسيقى!')
                .setColor('#FF5555')
                .setFooter({ text: 'KFL Music Bot • Developed by KFL' })
                .setTimestamp();
            return interaction.editReply({ embeds: [embed] })
                .then(() => setTimeout(() => interaction.deleteReply().catch(() => {}), 3000));
        }
    }
};
