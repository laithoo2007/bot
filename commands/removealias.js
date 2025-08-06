const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const dataManager = require('../utils/dataManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('removealias')
        .setDescription('إزالة اختصار مخصص')
        .addStringOption(option =>
            option.setName('alias')
                .setDescription('الاختصار المراد إزالته')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    async execute(interaction) {
        const alias = interaction.options.getString('alias').toLowerCase();

        // التحقق من أن الاختصار موجود
        const allAliases = dataManager.getAllAliases(interaction.guild.id);
        if (!allAliases[alias]) {
            return interaction.reply({
                content: '❌ هذا الاختصار غير موجود!',
                ephemeral: true
            });
        }

        try {
            dataManager.removeCustomAlias(interaction.guild.id, alias);
            return interaction.reply({
                content: `✅ تم إزالة الاختصار \`${alias}\` بنجاح!`,
                ephemeral: false
            });
        } catch (error) {
            console.error('Error removing alias:', error);
            return interaction.reply({
                content: '❌ حدث خطأ أثناء إزالة الاختصار!',
                ephemeral: true
            });
        }
    },
}; 