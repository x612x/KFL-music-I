const { EmbedBuilder } = require('discord.js');
const shiva = require('../../shiva');

const COMMAND_SECURITY_TOKEN = shiva.SECURITY_TOKEN;

module.exports = {
    name: 'التشغيل_الآن',
    aliases: ['np', 'current', 'playing', 'now'],
    description: '🎵 عرض الأغنية الحالية قيد التشغيل',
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

            if (!conditions.hasActivePlayer || !conditions.currentTrack) {
                const embed = new EmbedBuilder()
                    .setDescription('❌ لا يوجد موسيقى قيد التشغيل حالياً!')
                    .setColor('#FF0000')
                    .setFooter({ text: 'حقوق البوت محفوظة لـ KFL Store' });
                return message.reply({ embeds: [embed] })
                    .then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
            }

            const track = conditions.currentTrack;
            const player = conditions.player;
            
            const duration = formatDuration(track.info.length);
            const position = formatDuration(player.position);
            const statusEmoji = player.paused ? '⏸️' : '▶️';
            const loopEmoji = getLoopEmoji(player.loop);

            const embed = new EmbedBuilder()
                .setTitle('🎶 الآن قيد التشغيل')
                .setDescription(
                    `${statusEmoji} **${track.info.title}**\n` +
                    `By: ${track.info.author}\n` +
                    `⏰ ${position} / ${duration}\n` +
                    `👤 طلب بواسطة: <@${track.info.requester.id}>\n` +
                    `🔊 مستوى الصوت: ${player.volume || 50}%\n` +
                    `🔁 وضع التكرار: ${loopEmoji} ${player.loop || 'إيقاف'}\n` +
                    `📜 عدد الأغاني في الانتظار: ${player.queue.size}`
                )
                .setColor('#1DB954')
                .setFooter({ text: 'حقوق البوت محفوظة لـ KFL Store' })
                .setTimestamp();

            return message.reply({ embeds: [embed] })
                .then(m => setTimeout(() => m.delete().catch(() => {}), 5000));

        } catch (error) {
            console.error('خطأ في أمر التشغيل الآن:', error);
            const embed = new EmbedBuilder()
                .setDescription('❌ حدث خطأ أثناء جلب الأغنية الحالية!')
                .setColor('#FF0000')
                .setFooter({ text: 'حقوق البوت محفوظة لـ KFL Store' });
            return message.reply({ embeds: [embed] })
                .then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
        }
    }
};

function formatDuration(duration) {
    if (!duration) return '0:00';
    const minutes = Math.floor(duration / 60000);
    const seconds = Math.floor((duration % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function getLoopEmoji(loopMode) {
    switch (loopMode) {
        case 'track': return '🔂';
        case 'queue': return '🔁';
        default: return '➡️';
    }
}
