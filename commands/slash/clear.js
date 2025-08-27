const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const shiva = require('../../shiva');

const COMMAND_SECURITY_TOKEN = shiva.SECURITY_TOKEN;

module.exports = {
    data: new SlashCommandBuilder()
        .setName('clear')
        .setDescription('مسح جميع الأغاني من قائمة الانتظار'),
    securityToken: COMMAND_SECURITY_TOKEN,

    async execute(interaction, client) {
        if (!shiva || !shiva.validateCore || !shiva.validateCore()) {
            const embed = new EmbedBuilder()
                .setDescription('❌ النظام غير متاح حالياً')
                .setColor('#FF5555')
                .setFooter({ text: 'KFL Music Bot • Developed by KFL' });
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

            if (!conditions.hasActivePlayer || conditions.queueLength === 0) {
                const embed = new EmbedBuilder()
                    .setDescription('❌ قائمة الانتظار فارغة!')
                    .setColor('#FF5555')
                    .setFooter({ text: 'KFL Music Bot • Developed by KFL' });
                return interaction.editReply({ embeds: [embed] })
                    .then(() => setTimeout(() => interaction.deleteReply().catch(() => {}), 3000));
            }

            const player = conditions.player;
            const clearedCount = player.queue.size;
            player.queue.clear();

            const embed = new EmbedBuilder()
                .setTitle('🗑️ مسح قائمة الانتظار')
                .setDescription(`تم مسح **${clearedCount}** أغنية من قائمة الانتظار!`)
                .setColor('#1DB954')
                .setTimestamp()
                .setFooter({ text: 'KFL Music Bot • Developed by KFL' });

            return interaction.editReply({ embeds: [embed] })
                .then(() => setTimeout(() => interaction.deleteReply().catch(() => {}), 3000));

        } catch (error) {
            console.error('Slash Clear command error:', error);
            const embed = new EmbedBuilder()
                .setDescription('❌ حدث خطأ أثناء مسح قائمة الانتظار!')
                .setColor('#FF5555')
                .setFooter({ text: 'KFL Music Bot • Developed by KFL' });
            return interaction.editReply({ embeds: [embed] })
                .then(() => setTimeout(() => interaction.deleteReply().catch(() => {}), 3000));
        }
    }
};
