const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const requestManager = require('../utils/requestManager');

async function handleRequestTypeSelection(interaction) {
    try {
        // التحقق من أن التفاعل لا يزال صالحاً
        if (!interaction.isRepliable()) {
            console.log('Interaction is no longer repliable');
            return;
        }

        const requestType = interaction.values[0];
        
        // التحقق من وجود نوع الطلب
        if (!requestType) {
            try {
                return await interaction.reply({
                    content: '❌ لم يتم تحديد نوع الطلب!',
                    flags: MessageFlags.Ephemeral
                });
            } catch (error) {
                console.error('Failed to reply about missing request type:', error);
                return;
            }
        }
        
        const config = requestManager.getGuildRequestConfig(interaction.guild.id);
        
        // التحقق من أن نوع الطلب مُعد
        if (!requestManager.isRequestTypeConfigured(interaction.guild.id, requestType)) {
            try {
                return await interaction.reply({
                    content: '❌ هذا النوع من الطلبات غير مُعد حالياً!',
                    flags: MessageFlags.Ephemeral
                });
            } catch (error) {
                console.error('Failed to reply about unconfigured request type:', error);
                return;
            }
        }

        // إنشاء النموذج بناءً على نوع الطلب
        const modal = createRequestModal(requestType);
        
        // التحقق من أن النموذج يحتوي على مكونات
        if (!modal || modal.components.length === 0) {
            try {
                return await interaction.reply({
                    content: '❌ حدث خطأ في إنشاء النموذج!',
                    flags: MessageFlags.Ephemeral
                });
            } catch (error) {
                console.error('Failed to reply about empty modal:', error);
                return;
            }
        }
        
        await interaction.showModal(modal);
        
    } catch (error) {
        console.error('Error handling request type selection:', error);
        
        // التحقق من أن التفاعل لا يزال صالحاً
        if (!interaction.isRepliable()) {
            console.log('Interaction is no longer repliable');
            return;
        }
        
        try {
            await interaction.reply({
                content: '❌ حدث خطأ أثناء معالجة الطلب!',
                flags: MessageFlags.Ephemeral
            });
        } catch (replyError) {
            console.error('Failed to send error reply:', replyError);
        }
    }
}

function createRequestModal(requestType) {
    try {
        const modal = new ModalBuilder()
            .setCustomId(`request_modal_${requestType}`)
            .setTitle(getModalTitle(requestType));

        // إنشاء حقول النموذج بناءً على نوع الطلب
        const fields = getModalFields(requestType);
        
        // التحقق من وجود حقول للنموذج
        if (!fields || fields.length === 0) {
            console.error(`No fields found for request type: ${requestType}`);
            return null; // إرجاع null بدلاً من نموذج فارغ
        }
        
        // التحقق من أن عدد الحقول لا يتجاوز الحد الأقصى (5 حقول)
        if (fields.length > 5) {
            console.error(`Too many fields for request type: ${requestType}. Max is 5.`);
            return null;
        }
        
        fields.forEach((field, index) => {
            try {
                const input = new TextInputBuilder()
                    .setCustomId(field.id)
                    .setLabel(field.label)
                    .setStyle(field.style || TextInputStyle.Paragraph)
                    .setRequired(field.required !== false)
                    .setMaxLength(field.maxLength || 1000);

                if (field.placeholder) {
                    input.setPlaceholder(field.placeholder);
                }

                const actionRow = new ActionRowBuilder().addComponents(input);
                modal.addComponents(actionRow);
            } catch (fieldError) {
                console.error(`Error creating field ${field.id}:`, fieldError);
            }
        });

        return modal;
    } catch (error) {
        console.error('Error creating modal:', error);
        return null;
    }
}

function getModalTitle(requestType) {
    const titles = {
        products: 'طلب منتجات 📦',
        design: 'طلب تصميم 🎨',
        programming: 'طلب برمجة 💻'
    };
    return titles[requestType] || 'طلب جديد 📋';
}

function getModalFields(requestType) {
    // نموذج موحد لجميع أنواع الطلبات - خانة واحدة فقط للطلب
    const unifiedFields = [
        {
            id: 'request_details',
            label: 'تفاصيل الطلب',
            placeholder: 'اكتب تفاصيل طلبك هنا... (مثال: أريد موقع ويب، تصميم شعار، تطبيق موبايل، منتج معين...)',
            required: true,
            style: TextInputStyle.Paragraph,
            maxLength: 2000
        }
    ];

    // التحقق من أن نوع الطلب صحيح
    if (!requestType || typeof requestType !== 'string') {
        console.error('Invalid request type:', requestType);
        return [];
    }

    return unifiedFields;
}

async function handleRequestModalSubmit(interaction) {
    try {
        // التحقق من أن التفاعل لا يزال صالحاً
        if (!interaction.isRepliable()) {
            console.log('Interaction is no longer repliable');
            return;
        }

        const requestType = interaction.customId.replace('request_modal_', '');
        const config = requestManager.getGuildRequestConfig(interaction.guild.id);
        
        // التحقق من أن نوع الطلب مُعد
        if (!requestManager.isRequestTypeConfigured(interaction.guild.id, requestType)) {
            try {
                return await interaction.reply({
                    content: '❌ هذا النوع من الطلبات غير مُعد حالياً!',
                    flags: MessageFlags.Ephemeral
                });
            } catch (error) {
                console.error('Failed to reply about unconfigured request type:', error);
                return;
            }
        }

        const typeConfig = config.requestTypes[requestType];
        const channel = interaction.guild.channels.cache.get(typeConfig.channelId);
        const role = interaction.guild.roles.cache.get(typeConfig.roleId);

        if (!channel || !role) {
            try {
                return await interaction.reply({
                    content: '❌ القناة أو الرتبة المحددة غير موجودة!',
                    flags: MessageFlags.Ephemeral
                });
            } catch (error) {
                console.error('Failed to reply about missing channel or role:', error);
                return;
            }
        }

        // جمع البيانات من النموذج المبسط
        const formData = {};
        
        try {
            const requestDetails = interaction.fields.getTextInputValue('request_details');
            if (requestDetails && requestDetails.trim()) {
                formData.request_details = requestDetails.trim();
            } else {
                return await interaction.reply({
                    content: '❌ يرجى كتابة تفاصيل الطلب!',
                    flags: MessageFlags.Ephemeral
                });
            }
        } catch (fieldError) {
            console.error('Error getting form data:', fieldError);
            try {
                return await interaction.reply({
                    content: '❌ حدث خطأ في قراءة بيانات النموذج!',
                    flags: MessageFlags.Ephemeral
                });
            } catch (replyError) {
                console.error('Failed to reply about form data error:', replyError);
                return;
            }
        }

        // إنشاء Embed للطلب
        const embed = createRequestEmbed(requestType, interaction.user, formData, interaction.guild);

        // إرسال الطلب إلى القناة المحددة
        const mentionText = `${interaction.user} - ${role}`;
        
        try {
            await channel.send({
                content: mentionText,
                embeds: [embed]
            });
        } catch (sendError) {
            console.error('Error sending request to channel:', sendError);
            try {
                return await interaction.reply({
                    content: '❌ حدث خطأ في إرسال الطلب إلى القناة!',
                    flags: MessageFlags.Ephemeral
                });
            } catch (replyError) {
                console.error('Failed to reply about send error:', replyError);
                return;
            }
        }

        // تأكيد إرسال الطلب للمستخدم
        const confirmEmbed = new EmbedBuilder()
            .setTitle('✅ تم إرسال طلبك بنجاح')
            .setDescription(`تم إرسال طلبك إلى ${channel}`)
            .setColor(0x00ff00)
            .setTimestamp();

        try {
            await interaction.reply({
                embeds: [confirmEmbed],
                flags: MessageFlags.Ephemeral
            });
        } catch (error) {
            console.error('Failed to send confirmation reply:', error);
        }

    } catch (error) {
        console.error('Error handling request modal submit:', error);
        
        // التحقق من أن التفاعل لا يزال صالحاً
        if (!interaction.isRepliable()) {
            console.log('Interaction is no longer repliable');
            return;
        }
        
        try {
            await interaction.reply({
                content: '❌ حدث خطأ أثناء إرسال طلبك!',
                flags: MessageFlags.Ephemeral
            });
        } catch (replyError) {
            console.error('Failed to send error reply:', replyError);
        }
    }
}

function createRequestEmbed(requestType, user, formData, guild) {
    try {
        const colors = {
            products: 0x28a745,     // أخضر
            design: 0xe83e8c,       // وردي للتصميم
            programming: 0x007bff,  // أزرق للبرمجة
            payment: 0xffc107,     // أصفر
        };
        const emojis = {
            products: '📦',
            design: '🎨',
            programming: '💻',
            payment: '💳',
        };
        const titles = {
            products: 'طلب منتجات جديد',
            design: 'طلب تصميم جديد',
            programming: 'طلب برمجي جديد',
            payment: 'طلب طريقة دفع جديد',
        };
        const now = new Date();
        const embed = new EmbedBuilder()
            .setTitle(`${emojis[requestType] || '📋'} ${titles[requestType] || 'طلب جديد'}`)
            .setColor(colors[requestType] || 0x6c757d)
            .setAuthor({
                name: user.username,
                iconURL: user.displayAvatarURL({ dynamic: true, size: 256 })
            })
            .setThumbnail(user.displayAvatarURL({ dynamic: true, size: 256 }))
            .setTimestamp(now)
            .setFooter({
                text: `${guild.name}`
            });
        // إضافة تفاصيل الطلب
        const requestDetails = formData.request_details;
        if (requestDetails) {
            embed.setDescription(requestDetails.length > 2000 ? requestDetails.substring(0, 1997) + '...' : requestDetails);
        }
        return embed;
    } catch (error) {
        console.error('Error creating request embed:', error);
        // إرجاع embed بسيط في حالة الخطأ
        return new EmbedBuilder()
            .setTitle('طلب جديد')
            .setDescription('تم إرسال طلب جديد')
            .setColor(0x00ff00)
            .setTimestamp();
    }
}

// دالة مساعدة لتنسيق الوقت مثل ديسكورد
function getDiscordLikeTime(date) {
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const isYesterday = date.toDateString() === yesterday.toDateString();
    const time = date.toLocaleString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
    });
    if (isToday) return `Today at ${time}`;
    if (isYesterday) return `Yesterday at ${time}`;
    // اسم اليوم فقط
    return `${date.toLocaleString('en-US', { weekday: 'short' })} at ${time}`;
}

// تصدير الوظائف للاستخدام في interactionCreate.js
module.exports = {
    handleRequestTypeSelection,
    handleRequestModalSubmit
}; 