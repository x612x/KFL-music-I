const { EmbedBuilder } = require('discord.js');
const shiva = require('../../shiva');

const COMMAND_SECURITY_TOKEN = shiva.SECURITY_TOKEN;

module.exports = {
    name: 'support',
    description: '🛠️ معلومات الدعم والتواصل',
    securityToken: COMMAND_SECURITY_TOKEN,
    
    async execute(message) {
        if (!shiva || !shiva.validateCore || !shiva.validateCore()) {
            const embed = new EmbedBuilder()
                .setDescription('❌ النظام غير متاح حالياً - لا يمكن تنفيذ الأمر')
                .setColor('#FF0000')
                .setFooter({ text: 'حقوق البوت محفوظة لـ KFL Store' });
            return message.reply({ embeds: [embed] }).catch(() => {});
        }

        message.shivaValidated = true;
        message.securityToken = COMMAND_SECURITY_TOKEN;

        try {
            const embed = new EmbedBuilder()
                .setTitle('🛠️ الدعم والتواصل')
                .setColor(0x1DB954)
                .setDescription(
                    'هل تحتاج مساعدة أو لديك استفسارات؟ انضم إلى سيرفر الدعم الرسمي:\n' +
                    '[سيرفر الدعم](https://discord.gg/xQF9f9yUEM)\n\n' +
                    'للتواصل المباشر: **GlaceYT**\n\n' +
                    'الموقع الإلكتروني: https://glaceyt.com'
                )
                .setTimestamp()
                .setFooter({ text: 'حقوق البوت محفوظة لـ KFL Store' });
            
            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error('خطأ في أمر support:', error);
            const embed = new EmbedBuilder()
                .setDescription('❌ حدث خطأ أثناء جلب معلومات الدعم!')
                .setColor('#FF0000')
                .setFooter({ text: 'حقوق البوت محفوظة لـ KFL Store' });
            await message.reply({ embeds: [embed] });
        }
    }
};
