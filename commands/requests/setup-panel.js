const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const requestManager = require('../../utils/requestManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-panel')
        .setDescription('إعداد لوحة الطلبات الرئيسية')
        .addStringOption(option =>
            option.setName('title')
                .setDescription('عنوان لوحة الطلبات')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('description')
                .setDescription('وصف لوحة الطلبات')
                .setRequired(true))
        .addChannelOption(option =>
            option.setName('channel')
                .setDescription('القناة التي سيتم نشر لوحة الطلبات فيها')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('image')
                .setDescription('رابط صورة لوحة الطلبات (ستظهر في أعلى اليمين)')
                .setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    async execute(interaction) {
        const title = interaction.options.getString('title');
        const description = interaction.options.getString('description');
        const image = interaction.options.getString('image');
        const channel = interaction.options.getChannel('channel');

        // التحقق من أن القناة نصية
        if (!channel.isTextBased()) {
            return interaction.reply({
                content: '❌ يجب أن تكون القناة قناة نصية!',
                ephemeral: true
            });
        }

        // التحقق من صلاحيات البوت في القناة
        if (!channel.permissionsFor(interaction.client.user).has(['SendMessages', 'ViewChannel', 'UseExternalEmojis'])) {
            return interaction.reply({
                content: '❌ لا أملك الصلاحيات المطلوبة في هذه القناة!',
                ephemeral: true
            });
        }

        try {
            const panelConfig = {
                title: title,
                description: description,
                image: image || null,
                channelId: channel.id
            };

            requestManager.updatePanelConfig(interaction.guild.id, panelConfig);

            const embed = {
                color: 0x00ff00,
                title: '✅ تم إعداد لوحة الطلبات بنجاح',
                description: `**العنوان:** ${title}\n**الوصف:** ${description}\n**القناة:** ${channel}`,
                timestamp: new Date().toISOString()
            };

            if (image) {
                embed.thumbnail = { url: image };
            }

            return interaction.reply({
                embeds: [embed],
                ephemeral: true
            });
        } catch (error) {
            console.error('Error setting up request panel:', error);
            return interaction.reply({
                content: '❌ حدث خطأ أثناء إعداد لوحة الطلبات!',
                ephemeral: true
            });
        }
    },
}; 