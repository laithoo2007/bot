const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('userroles')
        .setDescription('عرض رتب مستخدم')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('المستخدم المراد عرض رتبه')
                .setRequired(false)),

    async execute(interaction) {
        const user = interaction.options.getUser('user') || interaction.user;
        const member = interaction.options.getMember('user') || interaction.member;

        const roles = member.roles.cache
            .filter(role => role.id !== interaction.guild.id) // استبعاد رتبة @everyone
            .sort((a, b) => b.position - a.position);

        const embed = new EmbedBuilder()
            .setColor('#0099ff')
            .setTitle(`رتب ${user.username}`)
            .setThumbnail(user.displayAvatarURL({ dynamic: true }))
            .setTimestamp();

        if (roles.size === 0) {
            embed.setDescription('لا يملك هذا المستخدم أي رتب.');
        } else {
            const roleList = roles.map(role => `${role}`).join('\n');
            embed.setDescription(roleList);
            embed.setFooter({ text: `إجمالي الرتب: ${roles.size}` });
        }

        return interaction.reply({ embeds: [embed] });
    },
}; 