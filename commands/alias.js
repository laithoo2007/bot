const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const dataManager = require('../utils/dataManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('alias')
        .setDescription('إضافة اختصار مخصص')
        .addStringOption(option =>
            option.setName('alias')
                .setDescription('الاختصار المراد إضافته')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('command')
                .setDescription('الأمر المراد اختصاره')
                .setRequired(true)
                .addChoices(
                    { name: 'role', value: 'role' },
                    { name: 'removerole', value: 'removerole' },
                    { name: 'userroles', value: 'userroles' },
                    { name: 'serverroles', value: 'serverroles' },
                    { name: 'help', value: 'help' }
                ))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    async execute(interaction) {
        const alias = interaction.options.getString('alias').toLowerCase();
        const command = interaction.options.getString('command').toLowerCase();

        // التحقق من صحة الأمر
        const validCommands = ['role', 'removerole', 'userroles', 'serverroles', 'help'];
        if (!validCommands.includes(command)) {
            return interaction.reply({
                content: `❌ الأمر غير صحيح! الأوامر المتاحة: ${validCommands.join(', ')}`,
                ephemeral: true
            });
        }

        try {
            dataManager.setCustomAlias(interaction.guild.id, alias, command);
            return interaction.reply({
                content: `✅ تم إضافة الاختصار \`${alias}\` للأمر \`${command}\` بنجاح!`,
                ephemeral: false
            });
        } catch (error) {
            console.error('Error setting alias:', error);
            return interaction.reply({
                content: '❌ حدث خطأ أثناء إضافة الاختصار!',
                ephemeral: true
            });
        }
    },
}; 