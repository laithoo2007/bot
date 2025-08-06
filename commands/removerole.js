const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('removerole')
        .setDescription('إزالة رتبة من مستخدم')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('المستخدم المراد إزالة الرتبة منه')
                .setRequired(true))
        .addRoleOption(option =>
            option.setName('role')
                .setDescription('الرتبة المراد إزالتها')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),

    async execute(interaction) {
        const user = interaction.options.getUser('user');
        const role = interaction.options.getRole('role');
        const member = interaction.options.getMember('user');

        // التحقق من أن المستخدم لديه صلاحية إدارة الرتب
        if (!interaction.member.permissions.has(PermissionFlagsBits.ManageRoles)) {
            return interaction.reply({
                content: '❌ ليس لديك صلاحية لإدارة الرتب!',
                ephemeral: true
            });
        }

        // التحقق من أن البوت لديه صلاحية إدارة الرتب
        if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.ManageRoles)) {
            return interaction.reply({
                content: '❌ ليس لدي صلاحية لإدارة الرتب!',
                ephemeral: true
            });
        }

        // التحقق من أن رتبة البوت أعلى من الرتبة المراد إزالتها
        if (role.position >= interaction.guild.members.me.roles.highest.position) {
            return interaction.reply({
                content: '❌ لا يمكنني إزالة رتبة أعلى من أو تساوي رتبتي!',
                ephemeral: true
            });
        }

        // التحقق من أن رتبة المستخدم أعلى من الرتبة المراد إزالتها
        if (role.position >= interaction.member.roles.highest.position) {
            return interaction.reply({
                content: '❌ لا يمكنك إزالة رتبة أعلى من أو تساوي رتبتك!',
                ephemeral: true
            });
        }

        try {
            // التحقق من أن المستخدم لا يملك الرتبة
            if (!member.roles.cache.has(role.id)) {
                return interaction.reply({
                    content: `❌ ${user} لا يملك الرتبة ${role}!`,
                    ephemeral: true
                });
            }

            // إزالة الرتبة
            await member.roles.remove(role);

            return interaction.reply({
                content: `✅ تم إزالة رتبة ${role} من ${user} بنجاح!`,
                ephemeral: false
            });

        } catch (error) {
            console.error('Error removing role:', error);
            return interaction.reply({
                content: '❌ حدث خطأ أثناء إزالة الرتبة. تأكد من أن لدي صلاحيات كافية.',
                ephemeral: true
            });
        }
    },
}; 