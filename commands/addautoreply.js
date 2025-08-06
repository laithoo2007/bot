const { Events, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');
const dataManager = require('../utils/dataManager');

// مسار ملف الردود التلقائية
const autoRepliesPath = path.join(__dirname, '../data/autoReplies.json');

// التأكد من وجود مجلد البيانات
const dataDir = path.dirname(autoRepliesPath);
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

// تحميل الردود التلقائية
function loadAutoReplies() {
    if (!fs.existsSync(autoRepliesPath)) {
        return {};
    }
    try {
        const data = fs.readFileSync(autoRepliesPath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error loading auto replies:', error);
        return {};
    }
}

// حفظ الردود التلقائية
function saveAutoReplies(data) {
    try {
        fs.writeFileSync(autoRepliesPath, JSON.stringify(data, null, 2));
    } catch (error) {
        console.error('Error saving auto replies:', error);
    }
}

// إضافة رد تلقائي
function addAutoReply(guildId, trigger, reply) {
    const data = loadAutoReplies();
    if (!data[guildId]) {
        data[guildId] = {};
    }
    data[guildId][trigger.toLowerCase()] = reply;
    saveAutoReplies(data);
}

// إزالة رد تلقائي
function removeAutoReply(guildId, trigger) {
    const data = loadAutoReplies();
    if (data[guildId] && data[guildId][trigger.toLowerCase()]) {
        delete data[guildId][trigger.toLowerCase()];
        saveAutoReplies(data);
        return true;
    }
    return false;
}

// الحصول على الردود التلقائية للسيرفر
function getAutoReplies(guildId) {
    const data = loadAutoReplies();
    return data[guildId] || {};
}

// معالجة الرسائل للردود التلقائية
async function handleAutoReplies(message) {
    if (message.author.bot || !message.guild) return;
    
    const replies = getAutoReplies(message.guild.id);
    const content = message.content.toLowerCase();
    
    for (const trigger in replies) {
        if (content.includes(trigger.toLowerCase())) {
            await message.channel.send(replies[trigger]);
            break;
        }
    }
}

// معالجة الأوامر
async function handleCommands(message) {
    if (!message.content.startsWith('!')) return;
    
    const args = message.content.slice(1).trim().split(/ +/);
    const commandName = args.shift().toLowerCase();
    
    try {
        switch (commandName) {
            case 'addreply':
                await handleAddReplyCommand(message, args);
                break;
            case 'removereply':
                await handleRemoveReplyCommand(message, args);
                break;
            case 'listreplies':
                await handleListRepliesCommand(message);
                break;
            case 'help':
                await handleHelpCommand(message);
                break;
            default:
                await handleUnknownCommand(message, commandName);
                break;
        }
    } catch (error) {
        console.error('Error handling command:', error);
        message.reply('❌ حدث خطأ أثناء تنفيذ الأمر!');
    }
}

// أمر إضافة رد تلقائي
async function handleAddReplyCommand(message, args) {
    // التحقق من الصلاحيات
    if (!message.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
        return message.reply('❌ ليس لديك صلاحية لإدارة الردود التلقائية!');
    }
    
    if (args.length < 2) {
        return message.reply('❌ الاستخدام الصحيح: `!addreply الكلمة الرد`');
    }
    
    const trigger = args[0];
    const reply = args.slice(1).join(' ');
    
    if (trigger.length < 2) {
        return message.reply('❌ الكلمة يجب أن تكون على الأقل حرفين!');
    }
    
    if (reply.length < 1) {
        return message.reply('❌ الرد لا يمكن أن يكون فارغاً!');
    }
    
    try {
        addAutoReply(message.guild.id, trigger, reply);
        return message.reply(`✅ تم إضافة الرد التلقائي: "${trigger}" => "${reply}"`);
    } catch (error) {
        console.error('Error adding auto reply:', error);
        return message.reply('❌ حدث خطأ أثناء إضافة الرد التلقائي!');
    }
}

// أمر إزالة رد تلقائي
async function handleRemoveReplyCommand(message, args) {
    // التحقق من الصلاحيات
    if (!message.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
        return message.reply('❌ ليس لديك صلاحية لإدارة الردود التلقائية!');
    }
    
    if (args.length < 1) {
        return message.reply('❌ الاستخدام الصحيح: `!removereply الكلمة`');
    }
    
    const trigger = args[0];
    
    try {
        const removed = removeAutoReply(message.guild.id, trigger);
        if (removed) {
            return message.reply(`✅ تم إزالة الرد التلقائي: "${trigger}"`);
        } else {
            return message.reply(`❌ لم يتم العثور على رد تلقائي للكلمة "${trigger}"`);
        }
    } catch (error) {
        console.error('Error removing auto reply:', error);
        return message.reply('❌ حدث خطأ أثناء إزالة الرد التلقائي!');
    }
}

// أمر عرض الردود التلقائية
async function handleListRepliesCommand(message) {
    const replies = getAutoReplies(message.guild.id);
    
    const embed = new EmbedBuilder()
        .setColor('#0099ff')
        .setTitle('📋 قائمة الردود التلقائية')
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
    
    return message.reply({ embeds: [embed] });
}

// أمر المساعدة
async function handleHelpCommand(message) {
    const embed = new EmbedBuilder()
        .setColor('#0099ff')
        .setTitle('📋 قائمة الأوامر المتاحة')
        .setDescription('يمكنك استخدام الأوامر التالية:')
        .addFields(
            { name: '!addreply الكلمة الرد', value: 'إضافة رد تلقائي لكلمة معينة', inline: true },
            { name: '!removereply الكلمة', value: 'إزالة رد تلقائي', inline: true },
            { name: '!listreplies', value: 'عرض جميع الردود التلقائية', inline: true },
            { name: '!help', value: 'عرض هذه القائمة', inline: true }
        )
        .addFields(
            { name: '💡 مثال', value: '`!addreply مرحبا أهلاً وسهلاً بك!`', inline: false }
        )
        .setFooter({ text: 'الردود التلقائية تعمل فقط مع الرسائل العادية' })
        .setTimestamp();
    
    return message.reply({ embeds: [embed] });
}

// أمر غير معروف
async function handleUnknownCommand(message, commandName) {
    const embed = new EmbedBuilder()
        .setColor('#ff6b6b')
        .setTitle('❌ أمر غير معروف')
        .setDescription(`الأمر \`${commandName}\` غير موجود!`)
        .addFields(
            { name: '💡 نصائح', value: 'استخدم `!help` لعرض قائمة الأوامر المتاحة', inline: false }
        )
        .setTimestamp();
    
    return message.reply({ embeds: [embed] });
}

// تصدير الوحدة
module.exports = async (message) => {
    // معالجة الردود التلقائية
    await handleAutoReplies(message);
    
    // معالجة الأوامر
    await handleCommands(message);
};