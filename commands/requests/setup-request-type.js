const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const requestManager = require('../../utils/requestManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-request-type')
        .setDescription('إعداد نوع طلب معين')
        .addStringOption(option =>
            option.setName('type')
                .setDescription('نوع الطلب')
                .setRequired(true)
                .addChoices(
                    { name: 'طلب منتجات 📦', value: 'products' },
                    { name: 'طلب تصميم 🎨', value: 'design' },
                    { name: 'طلب برمجة 💻', value: 'programming' }
                ))
        .addChannelOption(option =>
            option.setName('channel')
                .setDescription('القناة التي سيتم إرسال الطلبات إليها')
                .setRequired(true))
        .addRoleOption(option =>
            option.setName('role')
                .setDescription('الرتبة التي سيتم منشنها عند إرسال الطلب')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    async execute(interaction) {
        const requestType = interaction.options.getString('type');
        const channel = interaction.options.getChannel('channel');
        const role = interaction.options.getRole('role');

        // التحقق من أن القناة نصية
        if (!channel.isTextBased()) {
            return interaction.reply({
                content: '❌ يجب أن تكون القناة قناة نصية!',
                ephemeral: true
            });
        }

        // التحقق من صلاحيات البوت في القناة
        if (!channel.permissionsFor(interaction.client.user).has(['SendMessages', 'ViewChannel'])) {
            return interaction.reply({
                content: '❌ لا أملك الصلاحيات المطلوبة في هذه القناة!',
                ephemeral: true
            });
        }

        try {
            const typeConfig = {
                channelId: channel.id,
                roleId: role.id
            };

            requestManager.updateRequestTypeConfig(interaction.guild.id, requestType, typeConfig);

            const embed = {
                color: 0x00ff00,
                title: '✅ تم إعداد نوع الطلب بنجاح',
                description: `**النوع:** ${requestType}\n**القناة:** ${channel}\n**الرتبة:** ${role}`,
                timestamp: new Date().toISOString()
            };

            return interaction.reply({
                embeds: [embed],
                ephemeral: true
            });
        } catch (error) {
            console.error('Error setting up request type:', error);
            return interaction.reply({
                content: '❌ حدث خطأ أثناء إعداد نوع الطلب!',
                ephemeral: true
            });
        }
    },
}; 