const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const GarbageCollector = require('../../utils/garbageCollector');
const config = require('../../config');
const shiva = require('../../shiva');

const COMMAND_SECURITY_TOKEN = shiva.SECURITY_TOKEN;

module.exports = {
    data: new SlashCommandBuilder()
        .setName('clean-up')
        .setDescription('تنظيف الذاكرة وإزالة الملفات المؤقتة (للمالك فقط)')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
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

        if (!config.bot.ownerIds.includes(interaction.user.id)) {
            const embed = new EmbedBuilder()
                .setDescription('❌ فقط مالك البوت يمكنه استخدام هذا الأمر!')
                .setColor('#FF5555')
                .setFooter({ text: 'KFL Music Bot • Developed by KFL' });
            return interaction.reply({ embeds: [embed], ephemeral: true });
        }

        const before = Math.round(process.memoryUsage().heapUsed / 1024 / 1024);
        GarbageCollector.forceCleanup();
        const after = Math.round(process.memoryUsage().heapUsed / 1024 / 1024);

        const embed = new EmbedBuilder()
            .setTitle('🗑️ تنظيف الذاكرة')
            .setDescription(`تم تنظيف الملفات المؤقتة بنجاح!\n\n💾 الذاكرة: **${before}MB → ${after}MB**`)
            .setColor('#1DB954')
            .setTimestamp()
            .setFooter({ text: 'KFL Music Bot • Developed by KFL' });

        await interaction.reply({ embeds: [embed], ephemeral: true });
    }
};
