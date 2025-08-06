const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: './config.env' });

const commands = [];
const commandsPath = path.join(__dirname, 'commands');

function loadCommands(dir) {
    const items = fs.readdirSync(dir);
    for (const item of items) {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            loadCommands(fullPath);
        } else if (item.endsWith('.js')) {
            const command = require(fullPath);
            if ('data' in command && 'execute' in command) {
                commands.push(command.data.toJSON());
            }
        }
    }
}

loadCommands(commandsPath);

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

(async () => {
    try {
        console.log('🚀 تسجيل أوامر السلاش...');
        await rest.put(
            Routes.applicationCommands(process.env.CLIENT_ID), // تسجيل عالمي
            { body: commands }
        );
        console.log('✅ تم التسجيل بنجاح!');
    } catch (error) {
        console.error('❌ خطأ أثناء التسجيل:', error);
    }
})();
