const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const shiva = require('../../shiva');

const COMMAND_SECURITY_TOKEN = shiva.SECURITY_TOKEN;

module.exports = {
    data: new SlashCommandBuilder()
        .setName('skip')
        .setDescription('⏭️ تخطي الأغنية الحالية'),
    securityToken: COMMAND_SECURITY_TOKEN,

    async execute(interaction, client) {
        // تحقق من نواة شيفا
        if (!shiva || !shiva.validateCore || !shiva.validateCore()) {
            const embed = new EmbedBuilder()
                .setTitle('❌ خطأ')
                .setDescription('نواة النظام غير متوفرة - لا يمكن تنفيذ الأمر')
                .setColor('#FF0000')
                .setFooter({ text: 'حقوق KFL' });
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

            const errorMsg = checker.getErrorMessage(conditions, 'skip');
            if (errorMsg) {
                const embed = new EmbedBuilder()
                    .setTitle('❌ خطأ')
                    .setDescription(errorMsg)
                    .setColor('#FF4500')
                    .setFooter({ text: 'حقوق KFL' });
                return interaction.editReply({ embeds: [embed] })
                    .then(() => setTimeout(() => interaction.deleteReply().catch(() => {}), 3000));
            }

            const player = conditions.player;
            const currentTrack = player.current?.info?.title || 'غير معروف';

            player.stop();

            const embed = new EmbedBuilder()
                .setTitle('⏭️ تم التخطي')
                .setDescription(`تم تخطي الأغنية: **${currentTrack}**`)
                .setColor('#1DB954')
                .setFooter({ text: 'حقوق KFL' });
            return interaction.editReply({ embeds: [embed] })
                .then(() => setTimeout(() => interaction.deleteReply().catch(() => {}), 3000));

        } catch (error) {
            console.error('Skip command error:', error);
            const embed = new EmbedBuilder()
                .setTitle('❌ خطأ')
                .setDescription('حدث خطأ أثناء محاولة تخطي الأغنية!')
                .setColor('#FF0000')
                .setFooter({ text: 'حقوق KFL' });
            return interaction.editReply({ embeds: [embed] })
                .then(() => setTimeout(() => interaction.deleteReply().catch(() => {}), 3000));
        }
    }
};
