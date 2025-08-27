const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Server = require('../../models/Server');
const shiva = require('../../shiva');

const COMMAND_SECURITY_TOKEN = shiva.SECURITY_TOKEN;

module.exports = {
    data: new SlashCommandBuilder()
        .setName('autoplay')
        .setDescription('تفعيل أو تعطيل التشغيل التلقائي للموسيقى')
        .addBooleanOption(option =>
            option.setName('enabled')
                .setDescription('اختر: تشغيل أو إيقاف التشغيل التلقائي')
                .setRequired(true)
        ),
    securityToken: COMMAND_SECURITY_TOKEN,

    async execute(interaction, client) {
        if (!shiva || !shiva.validateCore || !shiva.validateCore()) {
            const embed = new EmbedBuilder()
                .setDescription('❌ النظام غير متاح حالياً')
                .setColor('#FF5555');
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

            const canUse = await checker.canUseMusic(interaction.guild.id, interaction.user.id);
            if (!canUse) {
                const embed = new EmbedBuilder()
                    .setDescription('❌ تحتاج صلاحيات **DJ** لتغيير إعدادات التشغيل التلقائي!')
                    .setColor('#FF5555')
                    .setFooter({ text: 'KFL Music Bot • Developed by KFL' });
                return interaction.editReply({ embeds: [embed] })
                    .then(() => setTimeout(() => interaction.deleteReply().catch(() => {}), 4000));
            }

            const enabled = interaction.options.getBoolean('enabled');

            await Server.findByIdAndUpdate(interaction.guild.id, {
                'settings.autoplay': enabled
            }, { upsert: true });

            if (conditions.hasActivePlayer) {
                const player = conditions.player;
                player.setAutoplay = enabled;
            }

            const embed = new EmbedBuilder()
                .setTitle('🎲 وضع التشغيل التلقائي')
                .setDescription(`تم ${enabled ? 'تفعيل' : 'تعطيل'} التشغيل التلقائي بنجاح!`)
                .setColor(enabled ? '#1DB954' : '#FF5555')
                .setTimestamp()
                .setFooter({ text: 'KFL Music Bot • Developed by KFL' });
            
            return interaction.editReply({ embeds: [embed] })
                .then(() => setTimeout(() => interaction.deleteReply().catch(() => {}), 5000));

        } catch (error) {
            console.error('Autoplay command error:', error);
            const embed = new EmbedBuilder()
                .setDescription('❌ حدث خطأ أثناء تغيير إعدادات التشغيل التلقائي!')
                .setColor('#FF5555')
                .setFooter({ text: 'KFL Music Bot • Developed by KFL' });
            return interaction.editReply({ embeds: [embed] })
                .then(() => setTimeout(() => interaction.deleteReply().catch(() => {}), 5000));
        }
    }
};
