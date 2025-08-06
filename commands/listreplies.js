const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const dataManager = require('../utils/dataManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('listreplies')
        .setDescription('عرض قائمة الردود التلقائية')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

    async execute(interaction) {
        const replies = dataManager.getAutoReplies(interaction.guild.id);
        
        const embed = new EmbedBuilder()
            .setColor('#0099ff')
            .setTitle('📋 قائمة الردود التلقائية')
            .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
            .setTimestamp();
        
        if (Object.keys(replies).length === 0) {
            embed.setDescription('لا توجد ردود تلقائية في هذا السيرفر.');
        } else {
            const replyList = Object.entries(replies).map(([trigger, reply]) => 
                `**${trigger}** => ${reply}`
            ).join('\n');
            
            embed.setDescription(replyList);
            embed.setFooter({ text: `إجمالي الردود: ${Object.keys(replies).length}` });
        }
        
        return interaction.reply({ embeds: [embed] });
    },
}; 