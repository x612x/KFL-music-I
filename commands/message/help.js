const { EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');
const shiva = require('../../shiva');

const COMMAND_SECURITY_TOKEN = shiva.SECURITY_TOKEN;

module.exports = {
    name: 'مساعدة',
    aliases: ['h', 'اوامر', 'help'],
    description: '📖 عرض جميع أوامر البوت المتاحة',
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
            // قراءة أوامر الرسائل
            const msgCommandsPath = path.join(__dirname, '..', 'message');
            const msgFiles = fs.readdirSync(msgCommandsPath).filter(file => file.endsWith('.js'));
            const messageCommands = msgFiles.map(file => {
                const cmd = require(path.join(msgCommandsPath, file));
                return { name: cmd.name || 'غير معروف', description: cmd.description || 'بدون وصف' };
            });

            // قراءة أوامر السلاش
            const slashCommandsPath = path.join(__dirname, '..', 'slash');
            const slashFiles = fs.readdirSync(slashCommandsPath).filter(file => file.endsWith('.js'));
            const slashCommands = slashFiles.map(file => {
                const cmd = require(path.join(slashCommandsPath, file));
                return {
                    name: cmd.data?.name || 'غير معروف',
                    description: cmd.data?.description || 'بدون وصف'
                };
            });

            // بناء الوصف
            let description = `**🌐 إحصائيات البوت:** يخدم في **${client.guilds.cache.size}** سيرفرات.\n\n`;

            description += `**💬 أوامر الرسائل [${messageCommands.length}]:**\n`;
            messageCommands.forEach(cmd => {
                description += `- \`!${cmd.name}\` - ${cmd.description}\n`;
            });

            description += `\n**⚡ أوامر السلاش [${slashCommands.length}]:**\n`;
            slashCommands.forEach(cmd => {
                description += `- \`/${cmd.name}\` - ${cmd.description}\n`;
            });

            if (description.length > 4096) {
                description = description.slice(0, 4093) + '...';
            }

            const embed = new EmbedBuilder()
                .setTitle('📖 قائمة أوامر بوت الموسيقى - KFL Store')
                .setColor(0x1DB954)
                .setDescription(description)
                .setFooter({ text: 'حقوق البوت محفوظة لـ KFL Store' })
                .setTimestamp();

            await message.reply({ embeds: [embed] });

        } catch (error) {
            console.error('خطأ في أمر المساعدة:', error);
            const embed = new EmbedBuilder()
                .setDescription('❌ حدث خطأ أثناء جلب قائمة الأوامر!')
                .setColor('#FF0000')
                .setFooter({ text: 'حقوق البوت محفوظة لـ KFL Store' });
            await message.reply({ embeds: [embed] });
        }
    }
};
