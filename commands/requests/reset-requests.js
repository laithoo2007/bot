const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const requestManager = require('../../utils/requestManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('reset-requests')
        .setDescription('إعادة تعيين جميع إعدادات نظام الطلبات')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    async execute(interaction) {
        try {
            const embed = new EmbedBuilder()
                .setTitle('🔄 إعادة تعيين نظام الطلبات')
                .setDescription('هل أنت متأكد من أنك تريد إعادة تعيين جميع إعدادات نظام الطلبات؟\n\n**هذا الإجراء لا يمكن التراجع عنه!**')
                .setColor(0xff9900)
                .setTimestamp();

            return interaction.reply({
                embeds: [embed],
                content: '⚠️ **تحذير:** سيتم حذف جميع إعدادات نظام الطلبات. استخدم `/reset-requests confirm` للتأكيد.',
                ephemeral: true
            });

        } catch (error) {
            console.error('Error resetting requests:', error);
            return interaction.reply({
                content: '❌ حدث خطأ أثناء إعادة تعيين الإعدادات!',
                ephemeral: true
            });
        }
    },
}; 