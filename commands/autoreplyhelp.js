const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('autoreplyhelp')
        .setDescription('عرض المساعدة للردود التلقائية'),

    async execute(interaction) {
        const embed = new EmbedBuilder()
            .setColor('#0099ff')
            .setTitle('📋 مساعدة الردود التلقائية')
            .setDescription('يمكنك استخدام الأوامر التالية لإدارة الردود التلقائية:')
            .addFields(
                { 
                    name: '➕ إضافة رد تلقائي', 
                    value: '`/addreply` - إضافة رد تلقائي لكلمة معينة\n**المعاملات:**\n• `trigger` - الكلمة التي تفعّل الرد\n• `reply` - الرد الذي يرسله البوت', 
                    inline: false 
                },
                { 
                    name: '➖ إزالة رد تلقائي', 
                    value: '`/removereply` - إزالة رد تلقائي\n**المعاملات:**\n• `trigger` - الكلمة المراد إزالة ردها', 
                    inline: false 
                },
                { 
                    name: '📋 عرض الردود', 
                    value: '`/listreplies` - عرض جميع الردود التلقائية في السيرفر', 
                    inline: false 
                }
            )
            .addFields(
                { 
                    name: '💡 مثال', 
                    value: '`/addreply trigger:مرحبا reply:أهلاً وسهلاً بك!`\nعندما يكتب أحد "مرحبا" سيرد البوت "أهلاً وسهلاً بك!"', 
                    inline: false 
                },
                { 
                    name: '🔧 الصلاحيات المطلوبة', 
                    value: 'تحتاج إلى صلاحية "إدارة الرسائل" لاستخدام هذه الأوامر', 
                    inline: false 
                }
            )
            .setFooter({ text: 'الردود التلقائية تعمل فقط مع الرسائل العادية' })
            .setTimestamp();
        
        return interaction.reply({ embeds: [embed] });
    },
}; 