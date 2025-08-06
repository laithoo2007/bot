const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('serverroles')
        .setDescription('عرض جميع الرتب في السيرفر')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),

    async execute(interaction) {
        const roles = interaction.guild.roles.cache
            .filter(role => role.id !== interaction.guild.id) // استبعاد رتبة @everyone
            .sort((a, b) => b.position - a.position);

        const embed = new EmbedBuilder()
            .setColor('#0099ff')
            .setTitle(`رتب سيرفر ${interaction.guild.name}`)
            .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
            .setTimestamp();

        if (roles.size === 0) {
            embed.setDescription('لا توجد رتب في هذا السيرفر.');
        } else {
            // تقسيم الرتب إلى صفحات إذا كانت كثيرة
            const roleList = roles.map(role => 
                `${role} - ${role.members.size} عضو`
            ).join('\n');

            // إذا كانت القائمة طويلة، تقسيمها
            if (roleList.length > 2000) {
                const chunks = [];
                let currentChunk = '';
                
                for (const role of roles.values()) {
                    const roleText = `${role} - ${role.members.size} عضو\n`;
                    if (currentChunk.length + roleText.length > 2000) {
                        chunks.push(currentChunk);
                        currentChunk = roleText;
                    } else {
                        currentChunk += roleText;
                    }
                }
                if (currentChunk) chunks.push(currentChunk);

                for (let i = 0; i < chunks.length; i++) {
                    const chunkEmbed = new EmbedBuilder()
                        .setColor('#0099ff')
                        .setTitle(`رتب سيرفر ${interaction.guild.name} (صفحة ${i + 1}/${chunks.length})`)
                        .setDescription(chunks[i])
                        .setTimestamp();
                    
                    await interaction.reply({ embeds: [chunkEmbed] });
                }
                return;
            } else {
                embed.setDescription(roleList);
            }
            
            embed.setFooter({ text: `إجمالي الرتب: ${roles.size}` });
        }

        return interaction.reply({ embeds: [embed] });
    },
}; 