const { EmbedBuilder } = require('discord.js');
const shiva = require('../../shiva');

const COMMAND_SECURITY_TOKEN = shiva.SECURITY_TOKEN;

module.exports = {
    name: 'play',
    aliases: ['p', 'music', 'song', 'add'],
    description: '▶️ تشغيل أغنية أو إضافتها للقائمة',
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

        // حذف رسالة المستخدم بعد 4 ثواني
        setTimeout(() => {
            message.delete().catch(() => {});
        }, 4000);
        
        const ConditionChecker = require('../../utils/checks');
        const PlayerHandler = require('../../utils/player');
        
        const query = args.join(' ');
        if (!query) {
            const embed = new EmbedBuilder()
                .setDescription('❌ الرجاء إدخال اسم الأغنية لتشغيلها!')
                .setFooter({ text: 'حقوق البوت محفوظة لـ KFL Store' });
            return message.reply({ embeds: [embed] })
                .then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
        }

        try {
            const checker = new ConditionChecker(client);
            const conditions = await checker.checkMusicConditions(
                message.guild.id, 
                message.author.id, 
                message.member.voice?.channelId,
                false
            );

            const errorMsg = checker.getErrorMessage(conditions, 'play');
            if (errorMsg) {
                const embed = new EmbedBuilder()
                    .setDescription(errorMsg)
                    .setFooter({ text: 'حقوق البوت محفوظة لـ KFL Store' });
                return message.reply({ embeds: [embed] })
                    .then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
            }

            let targetVC = message.member.voice.channelId;
            if (conditions.centralEnabled && conditions.botInCentralVC && conditions.centralVC) {
                targetVC = conditions.centralVC;
            }

            const playerHandler = new PlayerHandler(client);
            const player = await playerHandler.createPlayer(
                message.guild.id,
                targetVC,
                message.channel.id
            );

            const result = await playerHandler.playSong(player, query, message.author);

            let embed;
            if (result.type === 'track') {
                embed = new EmbedBuilder()
                    .setDescription(`✅ تمت إضافة الأغنية للقائمة: **${result.track.info.title}**`)
                    .setFooter({ text: 'حقوق البوت محفوظة لـ KFL Store' });
            } else if (result.type === 'playlist') {
                embed = new EmbedBuilder()
                    .setDescription(`✅ تمت إضافة **${result.tracks}** أغاني من قائمة التشغيل: **${result.name}**`)
                    .setFooter({ text: 'حقوق البوت محفوظة لـ KFL Store' });
            } else {
                embed = new EmbedBuilder()
                    .setDescription('❌ لم يتم العثور على نتائج لبحثك!')
                    .setFooter({ text: 'حقوق البوت محفوظة لـ KFL Store' });
            }

            return message.reply({ embeds: [embed] })
                .then(m => setTimeout(() => m.delete().catch(() => {}), 3000));

        } catch (error) {
            console.error('خطأ في أمر play:', error);
            const embed = new EmbedBuilder()
                .setDescription('❌ حدث خطأ أثناء محاولة تشغيل الأغنية!')
                .setColor('#FF0000')
                .setFooter({ text: 'حقوق البوت محفوظة لـ KFL Store' });
            return message.reply({ embeds: [embed] })
                .then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
        }
    }
};
