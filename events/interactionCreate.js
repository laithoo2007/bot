const { Events } = require('discord.js');

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction) {
        // التعامل مع أوامر Slash
        if (interaction.isChatInputCommand()) {
            const command = interaction.client.commands.get(interaction.commandName);

            if (!command) {
                console.error(`No command matching ${interaction.commandName} was found.`);
                return;
            }

            try {
                await command.execute(interaction);
            } catch (error) {
                console.error(error);
                
                // التحقق من أن التفاعل لا يزال صالحاً
                if (!interaction.isRepliable()) {
                    console.log('Interaction is no longer repliable');
                    return;
                }
                
                try {
                    if (interaction.replied || interaction.deferred) {
                        await interaction.followUp({ 
                            content: '❌ حدث خطأ أثناء تنفيذ هذا الأمر!', 
                            ephemeral: true 
                        });
                    } else {
                        await interaction.reply({ 
                            content: '❌ حدث خطأ أثناء تنفيذ هذا الأمر!', 
                            ephemeral: true 
                        });
                    }
                } catch (replyError) {
                    console.error('Failed to send error reply:', replyError);
                }
            }
            return;
        }

        // التعامل مع تفاعلات نظام الطلبات
        if (interaction.isStringSelectMenu() && interaction.customId === 'request_type_select') {
            await handleRequestTypeSelection(interaction);
            return;
        }
        
        if (interaction.isModalSubmit() && interaction.customId.startsWith('request_modal_')) {
            await handleRequestModalSubmit(interaction);
            return;
        }
    },
};

// استيراد وظائف معالجة الطلبات
const { handleRequestTypeSelection, handleRequestModalSubmit } = require('./requestInteraction'); 