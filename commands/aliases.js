const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const dataManager = require('../utils/dataManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('aliases')
        .setDescription('عرض جميع الاختصارات المتاحة')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    async execute(interaction) {
        const allAliases = dataManager.getAllAliases(interaction.guild.id);

        const embed = new EmbedBuilder()
            .setColor('#0099ff')
            .setTitle('📋 قائمة الاختصارات')
            .setDescription('جميع الاختصارات المتاحة في هذا السيرفر:')
            .setTimestamp();

        // تجميع الاختصارات حسب الأمر
        const commandGroups = {};
        for (const [alias, command] of Object.entries(allAliases)) {
            if (!commandGroups[command]) {
                commandGroups[command] = [];
            }
            commandGroups[command].push(alias);
        }

        if (Object.keys(commandGroups).length > 0) {
            for (const [command, aliases] of Object.entries(commandGroups)) {
                const aliasesList = aliases.map(alias => `\`${alias}\``).join(', ');
                embed.addFields({
                    name: `🔧 ${command}`,
                    value: aliasesList,
                    inline: true
                });
            }
        } else {
            embed.setDescription('لا توجد اختصارات محددة في هذا السيرفر.\nاستخدم `/alias` لإضافة اختصار جديد.');
        }

        embed.setFooter({ text: `إجمالي الاختصارات: ${Object.keys(allAliases).length}` });

        return interaction.reply({ embeds: [embed] });
    },
}; 