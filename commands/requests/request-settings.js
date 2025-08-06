const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const requestManager = require('../../utils/requestManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('request-settings')
        .setDescription('عرض إعدادات نظام الطلبات الحالية')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    async execute(interaction) {
        try {
            const config = requestManager.getGuildRequestConfig(interaction.guild.id);
            const configuredTypes = requestManager.getAllConfiguredRequestTypes(interaction.guild.id);

            const embed = new EmbedBuilder()
                .setTitle('⚙️ إعدادات نظام الطلبات')
                .setColor(0x0099ff)
                .setTimestamp();

            // معلومات لوحة الطلبات
            if (requestManager.isPanelConfigured(interaction.guild.id)) {
                const panelChannel = interaction.guild.channels.cache.get(config.panel.channelId);
                embed.addFields({
                    name: '📋 لوحة الطلبات',
                    value: `**العنوان:** ${config.panel.title}\n**الوصف:** ${config.panel.description}\n**القناة:** ${panelChannel || 'غير موجودة'}\n**الصورة:** ${config.panel.image ? 'مُعدة' : 'غير مُعدة'}`,
                    inline: false
                });
            } else {
                embed.addFields({
                    name: '📋 لوحة الطلبات',
                    value: '❌ غير مُعدة',
                    inline: false
                });
            }

            // معلومات أنواع الطلبات
            if (configuredTypes.length > 0) {
                let typesInfo = '';
                for (const requestType of configuredTypes) {
                    const channel = interaction.guild.channels.cache.get(requestType.channelId);
                    const role = interaction.guild.roles.cache.get(requestType.roleId);
                    typesInfo += `${requestType.emoji} **${requestType.label}**\n`;
                    typesInfo += `   القناة: ${channel || 'غير موجودة'}\n`;
                    typesInfo += `   الرتبة: ${role || 'غير موجودة'}\n\n`;
                }
                embed.addFields({
                    name: '📝 أنواع الطلبات المُعدة',
                    value: typesInfo,
                    inline: false
                });
            } else {
                embed.addFields({
                    name: '📝 أنواع الطلبات',
                    value: '❌ لا توجد أنواع طلبات مُعدة',
                    inline: false
                });
            }

            // إحصائيات
            const totalConfigured = configuredTypes.length;
            const panelConfigured = requestManager.isPanelConfigured(interaction.guild.id);
            
            embed.addFields({
                name: '📊 الإحصائيات',
                value: `**لوحة الطلبات:** ${panelConfigured ? '✅ مُعدة' : '❌ غير مُعدة'}\n**أنواع الطلبات:** ${totalConfigured}/2 مُعدة`,
                inline: false
            });

            return interaction.reply({
                embeds: [embed],
                ephemeral: true
            });

        } catch (error) {
            console.error('Error showing request settings:', error);
            return interaction.reply({
                content: '❌ حدث خطأ أثناء عرض الإعدادات!',
                ephemeral: true
            });
        }
    },
}; 