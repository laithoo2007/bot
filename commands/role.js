const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('role')
        .setDescription('إعطاء رتبة لمستخدم')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('المستخدم المراد إعطاؤه الرتبة')
                .setRequired(true))
        .addRoleOption(option =>
            option.setName('role')
                .setDescription('الرتبة المراد إعطاؤها')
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

        // التحقق من أن رتبة البوت أعلى من الرتبة المراد إعطاؤها
        if (role.position >= interaction.guild.members.me.roles.highest.position) {
            return interaction.reply({
                content: '❌ لا يمكنني إعطاء رتبة أعلى من أو تساوي رتبتي!',
                ephemeral: true
            });
        }

        // التحقق من أن رتبة المستخدم أعلى من الرتبة المراد إعطاؤها
        if (role.position >= interaction.member.roles.highest.position) {
            return interaction.reply({
                content: '❌ لا يمكنك إعطاء رتبة أعلى من أو تساوي رتبتك!',
                ephemeral: true
            });
        }

        try {
            // التحقق من أن المستخدم لديه الرتبة بالفعل
            if (member.roles.cache.has(role.id)) {
                return interaction.reply({
                    content: `❌ ${user} لديه الرتبة ${role} بالفعل!`,
                    ephemeral: true
                });
            }

            // إعطاء الرتبة
            await member.roles.add(role);

            return interaction.reply({
                content: `✅ تم إعطاء رتبة ${role} لـ ${user} بنجاح!`,
                ephemeral: false
            });

        } catch (error) {
            console.error('Error adding role:', error);
            return interaction.reply({
                content: '❌ حدث خطأ أثناء إعطاء الرتبة. تأكد من أن لدي صلاحيات كافية.',
                ephemeral: true
            });
        }
    },
}; 