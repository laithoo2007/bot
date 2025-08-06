const { Events } = require('discord.js');
const fs = require('fs');
const path = require('path');

module.exports = {
    name: Events.ClientReady,
    once: true,
    async execute(client) {
        console.log(`✅ تم تسجيل الدخول بنجاح كـ ${client.user.tag}`);
        console.log(`🤖 البوت يعمل في ${client.guilds.cache.size} سيرفر`);
        // تعيين حالة البوت
        client.user.setActivity('إدارة الردود التلقائية', { type: 'WATCHING' });
    },
}; 