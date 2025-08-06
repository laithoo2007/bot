const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const requestManager = require('../../utils/requestManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('deploy-panel')
        .setDescription('نشر لوحة الطلبات في القناة المحددة')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    async execute(interaction) {
        try {
            const config = requestManager.getGuildRequestConfig(interaction.guild.id);

            // التحقق من إعداد لوحة الطلبات
            if (!requestManager.isPanelConfigured(interaction.guild.id)) {
                return interaction.reply({
                    content: '❌ يجب إعداد لوحة الطلبات أولاً باستخدام `/setup-panel`!',
                    ephemeral: true
                });
            }

            // التحقق من وجود أنواع طلبات مُعدة
            const configuredTypes = requestManager.getAllConfiguredRequestTypes(interaction.guild.id);
            console.log('Configured types:', configuredTypes); // طباعة للتأكد من شكل البيانات
            if (configuredTypes.length === 0) {
                return interaction.reply({
                    content: '❌ يجب إعداد أنواع الطلبات أولاً باستخدام `/setup-request-type`!',
                    ephemeral: true
                });
            }

            const channel = interaction.guild.channels.cache.get(config.panel.channelId);
            if (!channel) {
                return interaction.reply({
                    content: '❌ القناة المحددة غير موجودة!',
                    ephemeral: true
                });
            }

            // إنشاء Embed للوحة الطلبات
            const embed = new EmbedBuilder()
                .setTitle(config.panel.title)
                .setDescription(config.panel.description)
                .setColor(0x0099ff)
                .setTimestamp();

            if (config.panel.image) {
                embed.setImage(config.panel.image); // تغيير من setThumbnail إلى setImage
            }

            // إنشاء قائمة الاختيار
            const selectMenu = new StringSelectMenuBuilder()
                .setCustomId('request_type_select')
                .setPlaceholder('اختر نوع الطلب')
                .setMinValues(1)
                .setMaxValues(1);

            // إضافة خيارات للأنواع المُعدة فقط
            const requestTypeLabels = {
                products: { label: 'طلب منتجات', emoji: '📦' },
                design: { label: 'طلب تصميم', emoji: '🎨' },
                programming: { label: 'طلب برمجة', emoji: '💻' }
            };

            for (const requestTypeConfig of configuredTypes) {
                // استخراج نوع الطلب من الكائن
                const requestType = requestTypeConfig.type || requestTypeConfig;
                const typeInfo = requestTypeLabels[requestType] || { label: requestType, emoji: '📋' };
                
                selectMenu.addOptions({
                    label: typeInfo.label,
                    value: requestType,
                    emoji: typeInfo.emoji
                });
            }

            const row = new ActionRowBuilder().addComponents(selectMenu);

            // إرسال لوحة الطلبات
            await channel.send({
                embeds: [embed],
                components: [row]
            });

            return interaction.reply({
                content: `✅ تم نشر لوحة الطلبات في ${channel} بنجاح!`,
                ephemeral: true
            });

        } catch (error) {
            console.error('Error deploying request panel:', error);
            return interaction.reply({
                content: '❌ حدث خطأ أثناء نشر لوحة الطلبات!',
                ephemeral: true
            });
        }
    },
}; 