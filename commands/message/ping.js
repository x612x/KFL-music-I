const { EmbedBuilder } = require('discord.js');
const shiva = require('../../shiva');

const COMMAND_SECURITY_TOKEN = shiva.SECURITY_TOKEN;

module.exports = {
    name: 'ping',
    description: '📡 عرض استجابة البوت ومدة التشغيل',
    securityToken: COMMAND_SECURITY_TOKEN,
    
    async execute(message, args, client) {
        // التحقق من النظام الأساسي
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
            const latency = Date.now() - message.createdTimestamp;
            const uptimeSeconds = Math.floor(client.uptime / 1000);
            const hours = Math.floor(uptimeSeconds / 3600);
            const minutes = Math.floor((uptimeSeconds % 3600) / 60);
            const seconds = uptimeSeconds % 60;

            const embed = new EmbedBuilder()
                .setTitle('📡 Pong!')
                .setColor(0x1DB954)
                .setDescription(
                    `• **الاستجابة:** ${latency} ms\n` +
                    `• **استجابة API:** ${Math.round(client.ws.ping)} ms\n` +
                    `• **مدة تشغيل البوت:** ${hours}h ${minutes}m ${seconds}s`
                )
                .setTimestamp()
                .setFooter({ text: 'حقوق البوت محفوظة لـ KFL Store' });

            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error('خطأ في أمر ping:', error);
            const embed = new EmbedBuilder()
                .setDescription('❌ حدث خطأ أثناء فحص الاستجابة!')
                .setColor('#FF0000')
                .setFooter({ text: 'حقوق البوت محفوظة لـ KFL Store' });
            await message.reply({ embeds: [embed] });
        }
    }
};
