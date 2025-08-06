const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('request-help')
        .setDescription('دليل استخدام نظام الطلبات')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    async execute(interaction) {
        const embed = new EmbedBuilder()
            .setTitle('📋 دليل نظام الطلبات')
            .setDescription('دليل شامل لاستخدام نظام الطلبات التلقائي')
            .setColor(0x0099ff)
            .setTimestamp();

        // أوامر الإعداد
        embed.addFields({
            name: '⚙️ أوامر الإعداد',
            value: `**\`/setup-panel\`** - إعداد لوحة الطلبات الرئيسية
**\`/setup-request-type\`** - إعداد نوع طلب معين
**\`/deploy-panel\`** - نشر لوحة الطلبات في القناة المحددة`,
            inline: false
        });

        // أوامر الإدارة
        embed.addFields({
            name: '📊 أوامر الإدارة',
            value: `**\`/request-settings\`** - عرض الإعدادات الحالية
**\`/request-help\`** - عرض هذا الدليل`,
            inline: false
        });

        // أمثلة الاستخدام
        embed.addFields({
            name: '📝 أمثلة الاستخدام',
            value: `**1. إعداد لوحة الطلبات:**
\`/setup-panel title:"طلبات الخدمات" description:"اختر نوع الطلب من القائمة" channel:#طلبات\`

**2. إعداد طلب منتج:**
\`/setup-request-type type:product channel:#طلبات-المنتجات role:@المبيعات\`

**3. إعداد طلب طريقة دفع:**
\`/setup-request-type type:payment channel:#طلبات-الدفع role:@المالية\`

**4. نشر لوحة الطلبات:**
\`/deploy-panel\``,
            inline: false
        });

        // أنواع الطلبات المتاحة
        embed.addFields({
            name: '🎯 أنواع الطلبات المتاحة',
            value: `**📦 طلب منتج** - لطلب المنتجات والخدمات
**💳 طلب طريقة دفع** - لطلب طرق الدفع والمدفوعات`,
            inline: false
        });

        // المتطلبات
        embed.addFields({
            name: '🔧 المتطلبات',
            value: `• صلاحية "إدارة السيرفر" لاستخدام أوامر الإعداد
• صلاحيات البوت في القنوات المحددة
• إعداد لوحة الطلبات قبل نشرها
• إعداد أنواع الطلبات قبل استخدامها`,
            inline: false
        });

        // ملاحظات مهمة
        embed.addFields({
            name: '⚠️ ملاحظات مهمة',
            value: `• يجب إعداد لوحة الطلبات أولاً قبل نشرها
• يجب إعداد أنواع الطلبات قبل استخدامها
• يمكن تخصيص القنوات والرتب لكل نوع طلب
• النظام يدعم اللغة العربية بالكامل`,
            inline: false
        });

        return interaction.reply({
            embeds: [embed],
            ephemeral: true
        });
    },
}; 