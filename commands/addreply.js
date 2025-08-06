const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const dataManager = require('../utils/dataManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('addreply')
        .setDescription('إضافة رد تلقائي لكلمة معينة')
        .addStringOption(option =>
            option.setName('trigger')
                .setDescription('الكلمة أو الجملة التي تفعّل الرد')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('reply')
                .setDescription('الرد الذي يرسله البوت')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

    async execute(interaction) {
        const trigger = interaction.options.getString('trigger').toLowerCase();
        const reply = interaction.options.getString('reply');

        // التحقق من طول الكلمة
        if (trigger.length < 2) {
            return interaction.reply({
                content: '❌ الكلمة يجب أن تكون على الأقل حرفين!',
                ephemeral: true
            });
        }

        // التحقق من طول الرد
        if (reply.length < 1) {
            return interaction.reply({
                content: '❌ الرد لا يمكن أن يكون فارغاً!',
                ephemeral: true
            });
        }

        try {
            dataManager.addAutoReply(interaction.guild.id, trigger, reply);
            return interaction.reply({
                content: `✅ تم إضافة الرد التلقائي: "${trigger}" => "${reply}"`,
                ephemeral: true
            });
        } catch (error) {
            console.error('Error adding auto reply:', error);
            return interaction.reply({
                content: '❌ حدث خطأ أثناء إضافة الرد التلقائي!',
                ephemeral: true
            });
        }
    },
}; 