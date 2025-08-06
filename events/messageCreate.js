const { Events, PermissionFlagsBits } = require('discord.js');
const dataManager = require('../utils/dataManager');

module.exports = {
    name: Events.MessageCreate,
    async execute(message) {
        if (message.author.bot || !message.guild) return;

        console.log(`Received message: "${message.content}" from ${message.author.tag} in ${message.guild.name}`);

        // تجنب الرد على الأوامر
        if (message.content.startsWith('!') || message.content.startsWith('/')) {
            console.log('Message is a command, skipping auto reply');
        } else {
            const replies = dataManager.getAutoReplies(message.guild.id);
            const content = message.content.toLowerCase();

            console.log(`Available auto replies:`, replies);

            // البحث في الردود التلقائية
            for (const trigger in replies) {
                const triggerLower = trigger.toLowerCase();
                
                console.log(`Checking trigger: "${trigger}" against content: "${content}"`);
                
                if (content.includes(triggerLower)) {
                    console.log(`Match found! Trigger: "${trigger}", Reply: "${replies[trigger]}"`);
                    
                    // التحقق من صلاحيات البوت
                    if (!message.channel.permissionsFor(message.client.user).has('SendMessages')) {
                        console.log('Bot does not have permission to send messages in this channel');
                        return;
                    }
                    
                    try {
                        await message.channel.send(replies[trigger]);
                        console.log('Auto reply sent successfully');
                    } catch (error) {
                        console.error('Error sending auto reply:', error);
                    }
                    break;
                }
            }
        }

        // معالجة الرسائل التي تبدأ بـ !
        if (message.content.startsWith('!')) {
            await handlePrefixCommand(message);
        } else {
            // معالجة الرسائل بدون بيرفكس (اختصارات)
            await handlePrefixlessCommand(message);
        }
    }
};

async function handlePrefixCommand(message) {
    const args = message.content.slice(1).trim().split(/ +/);
    let commandName = args.shift().toLowerCase();

    // البحث عن الاختصار في قاعدة البيانات
    const actualCommand = dataManager.getCommandAlias(message.guild.id, commandName);
    if (actualCommand) {
        commandName = actualCommand;
    }

    try {
        switch (commandName) {
            case 'role':
                await handleRoleCommand(message, args);
                break;
            case 'removerole':
                await handleRemoveRoleCommand(message, args);
                break;
            case 'userroles':
                await handleUserRolesCommand(message, args);
                break;
            case 'serverroles':
                await handleServerRolesCommand(message, args);
                break;
            case 'help':
                await handleHelpCommand(message);
                break;
            case 'alias':
                await handleAliasCommand(message, args);
                break;
            case 'removealias':
                await handleRemoveAliasCommand(message, args);
                break;
            case 'aliases':
                await handleAliasesCommand(message);
                break;
            // الأوامر الجديدة للردود التلقائية
            case 'addreply':
                await handleAddReplyCommand(message, args);
                break;
            case 'removereply':
                await handleRemoveReplyCommand(message, args);
                break;
            case 'listreplies':
                await handleListRepliesCommand(message);
                break;
            case 'test':
                await message.reply('✅ البوت يعمل بشكل صحيح!');
                break;
            default:
                await handleUnknownCommand(message, commandName);
                break;
        }
    } catch (error) {
        console.error('Error handling message command:', error);
        message.reply('❌ حدث خطأ أثناء تنفيذ الأمر!');
    }
}

async function handlePrefixlessCommand(message) {
    // التحقق من أن الرسالة تحتوي على كلمة واحدة فقط (اختصار بدون بيرفكس)
    const args = message.content.trim().split(/ +/);
    if (args.length >= 1) {
        const alias = args[0].toLowerCase();
        
        // البحث عن الاختصار في قاعدة البيانات
        const actualCommand = dataManager.getCommandAlias(message.guild.id, alias);
        if (actualCommand) {
            try {
                switch (actualCommand) {
                    case 'role':
                        await handleRoleCommand(message, args);
                        break;
                    case 'removerole':
                        await handleRemoveRoleCommand(message, args);
                        break;
                    case 'userroles':
                        await handleUserRolesCommand(message, args);
                        break;
                    case 'serverroles':
                        await handleServerRolesCommand(message, args);
                        break;
                    case 'help':
                        await handleHelpCommand(message);
                        break;
                    case 'addreply':
                        await handleAddReplyCommand(message, args);
                        break;
                    case 'removereply':
                        await handleRemoveReplyCommand(message, args);
                        break;
                    case 'listreplies':
                        await handleListRepliesCommand(message);
                        break;
                }
            } catch (error) {
                console.error('Error handling prefixless command:', error);
                message.reply('❌ حدث خطأ أثناء تنفيذ الأمر!');
            }
        }
    }
}

async function handleRoleCommand(message, args) {
    // التحقق من الصلاحيات
    if (!message.member.permissions.has(PermissionFlagsBits.ManageRoles)) {
        return message.reply('❌ ليس لديك صلاحية لإدارة الرتب!');
    }

    if (!message.guild.members.me.permissions.has(PermissionFlagsBits.ManageRoles)) {
        return message.reply('❌ ليس لدي صلاحية لإدارة الرتب!');
    }

    // التحقق من عدد المعاملات
    const mentions = message.mentions.users.size + message.mentions.roles.size;
    if (mentions < 2) {
        return message.reply('❌ يرجى منشن المستخدم والرتبة!');
    }

    // استخراج المستخدم والرتبة
    const user = message.mentions.users.first();
    const role = message.mentions.roles.first();

    if (!user) {
        return message.reply('❌ يرجى منشن المستخدم!');
    }

    if (!role) {
        return message.reply('❌ يرجى منشن الرتبة! تأكد من أن الرتبة موجودة ويمكن منشنها.');
    }

    const member = message.guild.members.cache.get(user.id);

    // التحقق من أن رتبة البوت أعلى من الرتبة المراد إعطاؤها
    if (role.position >= message.guild.members.me.roles.highest.position) {
        return message.reply('❌ لا يمكنني إعطاء رتبة أعلى من أو تساوي رتبتي!');
    }

    // التحقق من أن رتبة المستخدم أعلى من الرتبة المراد إعطاؤها
    if (role.position >= message.member.roles.highest.position) {
        return message.reply('❌ لا يمكنك إعطاء رتبة أعلى من أو تساوي رتبتك!');
    }

    try {
        // التحقق من أن المستخدم لديه الرتبة بالفعل
        if (member.roles.cache.has(role.id)) {
            return message.reply(`❌ ${user} لديه الرتبة ${role} بالفعل!`);
        }

        // إعطاء الرتبة
        await member.roles.add(role);

        return message.reply(`✅ تم إعطاء رتبة ${role} لـ ${user} بنجاح!`);

    } catch (error) {
        console.error('Error adding role:', error);
        return message.reply('❌ حدث خطأ أثناء إعطاء الرتبة. تأكد من أن لدي صلاحيات كافية.');
    }
}

async function handleRemoveRoleCommand(message, args) {
    // التحقق من الصلاحيات
    if (!message.member.permissions.has(PermissionFlagsBits.ManageRoles)) {
        return message.reply('❌ ليس لديك صلاحية لإدارة الرتب!');
    }

    if (!message.guild.members.me.permissions.has(PermissionFlagsBits.ManageRoles)) {
        return message.reply('❌ ليس لدي صلاحية لإدارة الرتب!');
    }

    // التحقق من عدد المعاملات
    const mentions = message.mentions.users.size + message.mentions.roles.size;
    if (mentions < 2) {
        return message.reply('❌ يرجى منشن المستخدم والرتبة!');
    }

    // استخراج المستخدم والرتبة
    const user = message.mentions.users.first();
    const role = message.mentions.roles.first();

    if (!user) {
        return message.reply('❌ يرجى منشن المستخدم!');
    }

    if (!role) {
        return message.reply('❌ يرجى منشن الرتبة! تأكد من أن الرتبة موجودة ويمكن منشنها.');
    }

    const member = message.guild.members.cache.get(user.id);

    // التحقق من أن رتبة البوت أعلى من الرتبة المراد إزالتها
    if (role.position >= message.guild.members.me.roles.highest.position) {
        return message.reply('❌ لا يمكنني إزالة رتبة أعلى من أو تساوي رتبتي!');
    }

    // التحقق من أن رتبة المستخدم أعلى من الرتبة المراد إزالتها
    if (role.position >= message.member.roles.highest.position) {
        return message.reply('❌ لا يمكنك إزالة رتبة أعلى من أو تساوي رتبتك!');
    }

    try {
        // التحقق من أن المستخدم لا يملك الرتبة
        if (!member.roles.cache.has(role.id)) {
            return message.reply(`❌ ${user} لا يملك الرتبة ${role}!`);
        }

        // إزالة الرتبة
        await member.roles.remove(role);

        return message.reply(`✅ تم إزالة رتبة ${role} من ${user} بنجاح!`);

    } catch (error) {
        console.error('Error removing role:', error);
        return message.reply('❌ حدث خطأ أثناء إزالة الرتبة. تأكد من أن لدي صلاحيات كافية.');
    }
}

async function handleUserRolesCommand(message, args) {
    let targetUser = message.author;
    let targetMember = message.member;

    // إذا تم منشن مستخدم
    if (args.length > 0 && message.mentions.users.first()) {
        targetUser = message.mentions.users.first();
        targetMember = message.guild.members.cache.get(targetUser.id);
    }

    const roles = targetMember.roles.cache
        .filter(role => role.id !== message.guild.id) // استبعاد رتبة @everyone
        .sort((a, b) => b.position - a.position);

    const { EmbedBuilder } = require('discord.js');
    const embed = new EmbedBuilder()
        .setColor('#0099ff')
        .setTitle(`رتب ${targetUser.username}`)
        .setThumbnail(targetUser.displayAvatarURL({ dynamic: true }))
        .setTimestamp();

    if (roles.size === 0) {
        embed.setDescription('لا يملك هذا المستخدم أي رتب.');
    } else {
        const roleList = roles.map(role => `${role}`).join('\n');
        embed.setDescription(roleList);
        embed.setFooter({ text: `إجمالي الرتب: ${roles.size}` });
    }

    return message.reply({ embeds: [embed] });
}

async function handleServerRolesCommand(message, args) {
    // التحقق من الصلاحيات
    if (!message.member.permissions.has(PermissionFlagsBits.ManageRoles)) {
        return message.reply('❌ ليس لديك صلاحية لعرض رتب السيرفر!');
    }

    const roles = message.guild.roles.cache
        .filter(role => role.id !== message.guild.id) // استبعاد رتبة @everyone
        .sort((a, b) => b.position - a.position);

    const { EmbedBuilder } = require('discord.js');
    const embed = new EmbedBuilder()
        .setColor('#0099ff')
        .setTitle(`رتب سيرفر ${message.guild.name}`)
        .setThumbnail(message.guild.iconURL({ dynamic: true }))
        .setTimestamp();

    if (roles.size === 0) {
        embed.setDescription('لا توجد رتب في هذا السيرفر.');
    } else {
        const roleList = roles.map(role => 
            `${role} - ${role.members.size} عضو`
        ).join('\n');

        embed.setDescription(roleList);
        embed.setFooter({ text: `إجمالي الرتب: ${roles.size}` });
    }

    return message.reply({ embeds: [embed] });
}

async function handleHelpCommand(message) {
    const { EmbedBuilder } = require('discord.js');
    
    const embed = new EmbedBuilder()
        .setColor('#0099ff')
        .setTitle('📋 قائمة الأوامر المتاحة')
        .setDescription('يمكنك استخدام الأوامر التالية:')
        .addFields(
            { name: '!role @user @role', value: 'إعطاء رتبة لمستخدم', inline: true },
            { name: '!removerole @user @role', value: 'إزالة رتبة من مستخدم', inline: true },
            { name: '!userroles @user', value: 'عرض رتب مستخدم (اختياري)', inline: true },
            { name: '!serverroles', value: 'عرض جميع رتب السيرفر', inline: true },
            { name: '!help', value: 'عرض هذه القائمة', inline: true },
            { name: '!alias الاختصار الأمر', value: 'إضافة اختصار مخصص', inline: true },
            { name: '!removealias الاختصار', value: 'إزالة اختصار', inline: true },
            { name: '!aliases', value: 'عرض جميع الاختصارات', inline: true }
        )
        .addFields(
            { name: '🔄 الردود التلقائية', value: 'إدارة الردود التلقائية:', inline: false },
            { name: '!addreply الكلمة الرد', value: 'إضافة رد تلقائي', inline: true },
            { name: '!removereply الكلمة', value: 'إزالة رد تلقائي', inline: true },
            { name: '!listreplies', value: 'عرض قائمة الردود', inline: true }
        )
        .addFields(
            { name: '🔧 إدارة الاختصارات', value: 'يمكنك إضافة اختصارات مخصصة مثل:\n`!alias r role` - لاستخدام `r` بدلاً من `!role`\n`!alias !r role` - لاستخدام `!r` بدلاً من `!role`', inline: false },
            { name: '💡 مثال للردود التلقائية', value: '`!addreply مرحبا أهلاً وسهلاً بك!`\nعندما يكتب أحد "مرحبا" سيرد البوت "أهلاً وسهلاً بك!"', inline: false }
        )
        .setFooter({ text: 'يمكنك أيضاً استخدام الأوامر بـ / بدلاً من !' })
        .setTimestamp();

    return message.reply({ embeds: [embed] });
}

async function handleAliasCommand(message, args) {
    // التحقق من الصلاحيات
    if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        return message.reply('❌ ليس لديك صلاحية لإدارة الاختصارات!');
    }

    if (args.length < 2) {
        return message.reply('❌ الاستخدام الصحيح: `!alias الاختصار الأمر`\nمثال: `!alias r role` أو `!alias !r role`');
    }

    const alias = args[0].toLowerCase();
    const command = args[1].toLowerCase();

    // التحقق من صحة الأمر
    const validCommands = ['role', 'removerole', 'userroles', 'serverroles', 'help', 'addreply', 'removereply', 'listreplies'];
    if (!validCommands.includes(command)) {
        return message.reply(`❌ الأمر غير صحيح! الأوامر المتاحة: ${validCommands.join(', ')}`);
    }

    try {
        dataManager.setCustomAlias(message.guild.id, alias, command);
        return message.reply(`✅ تم إضافة الاختصار \`${alias}\` للأمر \`${command}\` بنجاح!`);
    } catch (error) {
        console.error('Error setting alias:', error);
        return message.reply('❌ حدث خطأ أثناء إضافة الاختصار!');
    }
}

async function handleRemoveAliasCommand(message, args) {
    // التحقق من الصلاحيات
    if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        return message.reply('❌ ليس لديك صلاحية لإدارة الاختصارات!');
    }

    if (args.length < 1) {
        return message.reply('❌ الاستخدام الصحيح: `!removealias الاختصار`');
    }

    const alias = args[0].toLowerCase();

    // التحقق من أن الاختصار موجود
    const allAliases = dataManager.getAllAliases(message.guild.id);
    if (!allAliases[alias]) {
        return message.reply('❌ هذا الاختصار غير موجود!');
    }

    try {
        dataManager.removeCustomAlias(message.guild.id, alias);
        return message.reply(`✅ تم إزالة الاختصار \`${alias}\` بنجاح!`);
    } catch (error) {
        console.error('Error removing alias:', error);
        return message.reply('❌ حدث خطأ أثناء إزالة الاختصار!');
    }
}

async function handleAliasesCommand(message) {
    const allAliases = dataManager.getAllAliases(message.guild.id);

    const { EmbedBuilder } = require('discord.js');
    const embed = new EmbedBuilder()
        .setColor('#0099ff')
        .setTitle('📋 قائمة الاختصارات')
        .setDescription('جميع الاختصارات المتاحة في هذا السيرفر:')
        .setTimestamp();

    // تجميع الاختصارات حسب الأمر
    const commandGroups = {};
    for (const [alias, command] of Object.entries(allAliases)) {
        if (!commandGroups[command]) {
            commandGroups[command] = [];
        }
        commandGroups[command].push(alias);
    }

    if (Object.keys(commandGroups).length > 0) {
        for (const [command, aliases] of Object.entries(commandGroups)) {
            const aliasesList = aliases.map(alias => `\`${alias}\``).join(', ');
            embed.addFields({
                name: `🔧 ${command}`,
                value: aliasesList,
                inline: true
            });
        }
    } else {
        embed.setDescription('لا توجد اختصارات محددة في هذا السيرفر.\nاستخدم `!alias الاختصار الأمر` لإضافة اختصار جديد.');
    }

    embed.setFooter({ text: `إجمالي الاختصارات: ${Object.keys(allAliases).length}` });

    return message.reply({ embeds: [embed] });
}



async function handleUnknownCommand(message, commandName) {
    const { EmbedBuilder } = require('discord.js');
    const embed = new EmbedBuilder()
        .setColor('#ff6b6b')
        .setTitle('❌ أمر غير معروف')
        .setDescription(`الأمر \`${commandName}\` غير موجود!`)
        .addFields(
            { name: '💡 نصائح', value: 'استخدم `!help` لعرض قائمة الأوامر المتاحة', inline: false },
            { name: '🔧 إدارة الاختصارات', value: 'استخدم `!aliases` لعرض الاختصارات المتاحة\nاستخدم `!alias الاختصار الأمر` لإضافة اختصار جديد', inline: false }
        )
        .setTimestamp();

    return message.reply({ embeds: [embed] });
}

// دوال الأوامر الجديدة للردود التلقائية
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
        dataManager.addAutoReply(message.guild.id, trigger, reply);
        return message.reply(`✅ تم إضافة الرد التلقائي: "${trigger}" => "${reply}"`);
    } catch (error) {
        console.error('Error adding auto reply:', error);
        return message.reply('❌ حدث خطأ أثناء إضافة الرد التلقائي!');
    }
}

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
        const removed = dataManager.removeAutoReply(message.guild.id, trigger);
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

async function handleListRepliesCommand(message) {
    const replies = dataManager.getAutoReplies(message.guild.id);
    
    const { EmbedBuilder } = require('discord.js');
    const embed = new EmbedBuilder()
        .setColor('#0099ff')
        .setTitle('�� قائمة الردود التلقائية')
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