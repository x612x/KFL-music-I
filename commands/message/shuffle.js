const { EmbedBuilder } = require('discord.js');
const shiva = require('../../shiva');

const COMMAND_SECURITY_TOKEN = shiva.SECURITY_TOKEN;

module.exports = {
    name: 'shuffle',
    aliases: ['mix', 'randomize', 'sh'],
    description: '🔀 خلط قائمة الانتظار',
    securityToken: COMMAND_SECURITY_TOKEN,
    
    async execute(message, args, client) {
        if (!shiva || !shiva.validateCore || !shiva.validateCore()) {
            const embed = new EmbedBuilder()
                .setDescription('❌ النظام غير متاح حالياً - لا يمكن تنفيذ الأمر')
                .setColor('#FF0000')
                .setFooter({ text: 'حقوق البوت محفوظة لـ KFL Store' });
            return message.reply({ embeds: [embed] }).catch(() => {});
        }

        message.shivaValidated = true;
        message.securityToken = COMMAND_SECURITY_TOKEN;

        setTimeout(() => {
            message.delete().catch(() => {});
        }, 4000);

        const ConditionChecker = require('../../utils/checks');
        const checker = new ConditionChecker(client);

        try {
            const conditions = await checker.checkMusicConditions(
                message.guild.id,
                message.author.id,
                message.member.voice?.channelId
            );

            if (!conditions.hasActivePlayer || conditions.queueLength === 0) {
                const embed = new EmbedBuilder()
                    .setDescription('❌ لا توجد أغاني في قائمة الانتظار للخلط!')
                    .setFooter({ text: 'حقوق البوت محفوظة لـ KFL Store' });
                return message.reply({ embeds: [embed] })
                    .then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
            }

            if (!conditions.sameVoiceChannel) {
                const embed = new EmbedBuilder()
                    .setDescription('❌ يجب أن تكون في نفس قناة الصوت مع البوت!')
                    .setFooter({ text: 'حقوق البوت محفوظة لـ KFL Store' });
                return message.reply({ embeds: [embed] })
                    .then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
            }

            const player = conditions.player;
            player.queue.shuffle();

            const embed = new EmbedBuilder()
                .setDescription(`🔀 تم خلط **${conditions.queueLength}** أغنية في قائمة الانتظار!`)
                .setFooter({ text: 'حقوق البوت محفوظة لـ KFL Store' });
            return message.reply({ embeds: [embed] })
                .then(m => setTimeout(() => m.delete().catch(() => {}), 3000));

        } catch (error) {
            console.error('خطأ في أمر shuffle:', error);
            const embed = new EmbedBuilder()
                .setDescription('❌ حدث خطأ أثناء خلط قائمة الانتظار!')
                .setColor('#FF0000')
                .setFooter({ text: 'حقوق البوت محفوظة لـ KFL Store' });
            return message.reply({ embeds: [embed] })
                .then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
        }
    }
};
