const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const dataManager = require('../utils/dataManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('removereply')
        .setDescription('إزالة رد تلقائي')
        .addStringOption(option =>
            option.setName('trigger')
                .setDescription('الكلمة أو الجملة المراد إزالة ردها')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

    async execute(interaction) {
        const trigger = interaction.options.getString('trigger').toLowerCase();

        try {
            const removed = dataManager.removeAutoReply(interaction.guild.id, trigger);
            if (removed) {
                return interaction.reply({
                    content: `✅ تم إزالة الرد التلقائي: "${trigger}"`,
                    ephemeral: true
                });
            } else {
                return interaction.reply({
                    content: `❌ لم يتم العثور على رد تلقائي للكلمة "${trigger}"`,
                    ephemeral: true
                });
            }
        } catch (error) {
            console.error('Error removing auto reply:', error);
            return interaction.reply({
                content: '❌ حدث خطأ أثناء إزالة الرد التلقائي!',
                ephemeral: true
            });
        }
    },
}; 