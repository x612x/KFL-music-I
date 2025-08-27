const { EmbedBuilder } = require('discord.js');
const shiva = require('../../shiva');

const COMMAND_SECURITY_TOKEN = shiva.SECURITY_TOKEN;

module.exports = {
    name: 'انضمام',
    aliases: ['join', 'connect', 'summon'],
    description: '🎵 الانضمام إلى روم الصوت الخاص بك',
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

            if (!conditions.userInVoice) {
                const embed = new EmbedBuilder()
                    .setDescription('❌ يجب أن تكون داخل روم صوتي!')
                    .setColor('#FF0000')
                    .setFooter({ text: 'حقوق البوت محفوظة لـ KFL Store' });
                return message.reply({ embeds: [embed] })
                    .then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
            }

            if (!conditions.canJoinVoice) {
                const embed = new EmbedBuilder()
                    .setDescription('❌ لا أملك الصلاحيات للدخول إلى رومك الصوتي!')
                    .setColor('#FF0000')
                    .setFooter({ text: 'حقوق البوت محفوظة لـ KFL Store' });
                return message.reply({ embeds: [embed] })
                    .then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
            }

            if (conditions.hasActivePlayer && conditions.sameVoiceChannel) {
                const embed = new EmbedBuilder()
                    .setDescription('✅ أنا موجود بالفعل في رومك الصوتي!')
                    .setColor('#1DB954')
                    .setFooter({ text: 'حقوق البوت محفوظة لـ KFL Store' });
                return message.reply({ embeds: [embed] })
                    .then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
            }

            const PlayerHandler = require('../../utils/player');
            const playerHandler = new PlayerHandler(client);
            
            await playerHandler.createPlayer(
                message.guild.id,
                message.member.voice.channelId,
                message.channel.id
            );

            const embed = new EmbedBuilder()
                .setDescription(`✅ تم الانضمام إلى **${message.member.voice.channel.name}**!`)
                .setColor('#1DB954')
                .setFooter({ text: 'حقوق البوت محفوظة لـ KFL Store' });
            return message.reply({ embeds: [embed] })
                .then(m => setTimeout(() => m.delete().catch(() => {}), 3000));

        } catch (error) {
            console.error('خطأ في أمر الانضمام:', error);
            const embed = new EmbedBuilder()
                .setDescription('❌ حدث خطأ أثناء الانضمام إلى الروم الصوتي!')
                .setColor('#FF0000')
                .setFooter({ text: 'حقوق البوت محفوظة لـ KFL Store' });
            return message.reply({ embeds: [embed] })
                .then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
        }
    }
};
