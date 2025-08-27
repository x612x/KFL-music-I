const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ChannelType } = require('discord.js');
const Server = require('../../models/Server');
const CentralEmbedHandler = require('../../utils/centralEmbed');
const shiva = require('../../shiva');

const COMMAND_SECURITY_TOKEN = shiva.SECURITY_TOKEN;

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-central')
        .setDescription('⚡ إعداد نظام الموسيقى المركزي في الروم الحالي')
        .addChannelOption(option =>
            option.setName('voice-channel')
                .setDescription('روم صوتي للموسيقى (اختياري)')
                .addChannelTypes(ChannelType.GuildVoice)
                .setRequired(false))
        .addRoleOption(option =>
            option.setName('allowed-role')
                .setDescription('رول المسموح له استخدام النظام (اختياري)')
                .setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),
    securityToken: COMMAND_SECURITY_TOKEN,

    async execute(interaction, client) {
        // تحقق من نواة شيفا
        if (!shiva || !shiva.validateCore || !shiva.validateCore()) {
            const embed = new EmbedBuilder()
                .setTitle('❌ خطأ')
                .setDescription('نواة النظام غير متوفرة - لا يمكن تنفيذ الأمر')
                .setColor('#FF0000')
                .setFooter({ text: 'حقوق KFL' });
            return interaction.reply({ embeds: [embed], ephemeral: true }).catch(() => {});
        }

        interaction.shivaValidated = true;
        interaction.securityToken = COMMAND_SECURITY_TOKEN;

        await interaction.deferReply({ ephemeral: true });

        const guildId = interaction.guild.id;
        const channelId = interaction.channel.id;
        const voiceChannel = interaction.options.getChannel('voice-channel');
        const allowedRole = interaction.options.getRole('allowed-role');

        try {
            let serverConfig = await Server.findById(guildId);

            if (serverConfig?.centralSetup?.enabled) {
                const embed = new EmbedBuilder()
                    .setTitle('❌ النظام مركزي بالفعل')
                    .setDescription('النظام المركزي للموسيقى مفعل مسبقاً!\nاستخدم `/disable-central` لإعادة التهيئة.')
                    .setColor('#FF4500')
                    .setFooter({ text: 'حقوق KFL' });
                return interaction.editReply({ embeds: [embed] });
            }

            const botMember = interaction.guild.members.me;
            const channel = interaction.channel;

            if (!channel.permissionsFor(botMember).has(['SendMessages', 'EmbedLinks', 'ManageMessages'])) {
                const embed = new EmbedBuilder()
                    .setTitle('❌ صلاحيات ناقصة')
                    .setDescription('أحتاج صلاحيات `Send Messages`, `Embed Links`, و `Manage Messages` في هذا الروم!')
                    .setColor('#FF0000')
                    .setFooter({ text: 'حقوق KFL' });
                return interaction.editReply({ embeds: [embed] });
            }

            // إنشاء Embed مركزي
            const centralHandler = new CentralEmbedHandler(client);
            const embedMessage = await centralHandler.createCentralEmbed(channelId, guildId);

            if (!embedMessage) {
                const embed = new EmbedBuilder()
                    .setTitle('❌ فشل الإنشاء')
                    .setDescription('تعذر إنشاء الرسالة المركزية!')
                    .setColor('#FF0000')
                    .setFooter({ text: 'حقوق KFL' });
                return interaction.editReply({ embeds: [embed] });
            }

            // حفظ الإعدادات في قاعدة البيانات
            const setupData = {
                _id: guildId,
                centralSetup: {
                    enabled: true,
                    channelId: channelId,
                    embedId: embedMessage.id,
                    vcChannelId: voiceChannel?.id || null,
                    allowedRoles: allowedRole ? [allowedRole.id] : [],
                    deleteMessages: true
                }
            };

            await Server.findByIdAndUpdate(guildId, setupData, { upsert: true, new: true });

            // رسالة نجاح فخمة
            const successEmbed = new EmbedBuilder()
                .setTitle('✅ تم تفعيل النظام المركزي للموسيقى!')
                .setDescription(`تم تفعيل النظام المركزي في الروم: <#${channelId}>`)
                .addFields(
                    { name: '📍 الروم', value: `<#${channelId}>`, inline: true },
                    { name: '🔊 الروم الصوتي', value: voiceChannel ? `<#${voiceChannel.id}>` : 'غير محدد', inline: true },
                    { name: '👥 الرول المسموح', value: allowedRole ? `<@&${allowedRole.id}>` : 'الكل', inline: true }
                )
                .setColor(0x00FFAA)
                .setFooter({ text: 'حقوق KFL | يمكنك كتابة أسماء الأغاني لتشغيل الموسيقى الآن!' });

            await interaction.editReply({ embeds: [successEmbed] });

            // رسالة تعليمية فخمة مع حذف تلقائي
            setTimeout(async () => {
                try {
                    const usageEmbed = new EmbedBuilder()
                        .setTitle('🎵 تعليمات النظام المركزي')
                        .setDescription(
                            '• اكتب أي **اسم أغنية** لتشغيل الموسيقى\n' +
                            '• الروابط المدعومة: YouTube, Spotify\n' +
                            '• أي رسائل أخرى سيتم حذفها تلقائياً\n' +
                            '• يمكن استخدام الأوامر الطبيعية في الرومات الأخرى\n\n' +
                            '⚠️ سيتم حذف هذه الرسالة تلقائياً بعد 10 ثواني'
                        )
                        .setColor(0x1DB954)
                        .setFooter({ text: 'حقوق KFL | استمتع بالموسيقى!' });
            
                    const msg = await channel.send({ embeds: [usageEmbed] });
                    setTimeout(() => msg.delete().catch(() => {}), 10000);
                } catch (error) {
                    console.error('خطأ في إرسال رسالة التعليمات:', error);
                }
            }, 2000);

        } catch (error) {
            console.error('خطأ أثناء إعداد النظام المركزي:', error);
            const embed = new EmbedBuilder()
                .setTitle('❌ خطأ غير متوقع')
                .setDescription('حدث خطأ أثناء إعداد النظام المركزي!')
                .setColor('#FF0000')
                .setFooter({ text: 'حقوق KFL' });
            await interaction.editReply({ embeds: [embed] });
        }
    }
};
