const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const shiva = require('../../shiva');

const COMMAND_SECURITY_TOKEN = shiva.SECURITY_TOKEN;

module.exports = {
    data: new SlashCommandBuilder()
        .setName('stop')
        .setDescription('🛑 إيقاف الموسيقى وفصل البوت من الروم الصوتي'),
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

            if (!conditions.hasActivePlayer) {
                const embed = new EmbedBuilder()
                    .setTitle('❌ خطأ')
                    .setDescription('لا توجد موسيقى تعمل حالياً!')
                    .setColor('#FF4500')
                    .setFooter({ text: 'حقوق KFL' });
                return interaction.editReply({ embeds: [embed] })
                    .then(() => setTimeout(() => interaction.deleteReply().catch(() => {}), 3000));
            }

            if (!conditions.sameVoiceChannel) {
                const embed = new EmbedBuilder()
                    .setTitle('❌ خطأ')
                    .setDescription('يجب أن تكون في نفس الروم الصوتي مع البوت!')
                    .setColor('#FF4500')
                    .setFooter({ text: 'حقوق KFL' });
                return interaction.editReply({ embeds: [embed] })
                    .then(() => setTimeout(() => interaction.deleteReply().catch(() => {}), 3000));
            }

            const player = conditions.player;
            player.destroy();

            const embed = new EmbedBuilder()
                .setTitle('🛑 تم الإيقاف')
                .setDescription('تم إيقاف الموسيقى وفصل البوت من الروم الصوتي!')
                .setColor('#FF0000')
                .setFooter({ text: 'حقوق KFL' });
            return interaction.editReply({ embeds: [embed] })
                .then(() => setTimeout(() => interaction.deleteReply().catch(() => {}), 3000));

        } catch (error) {
            console.error('Stop command error:', error);
            const embed = new EmbedBuilder()
                .setTitle('❌ خطأ')
                .setDescription('حدث خطأ أثناء محاولة إيقاف الموسيقى!')
                .setColor('#FF0000')
                .setFooter({ text: 'حقوق KFL' });
            return interaction.editReply({ embeds: [embed] })
                .then(() => setTimeout(() => interaction.deleteReply().catch(() => {}), 3000));
        }
    }
};
