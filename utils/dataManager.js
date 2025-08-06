const fs = require('fs');
const path = require('path');

class DataManager {
    constructor() {
        this.dataPath = path.join(__dirname, '../data');
        this.autoRepliesPath = path.join(this.dataPath, 'autoReplies.json');
        this.ensureDataDirectory();
    }

    ensureDataDirectory() {
        if (!fs.existsSync(this.dataPath)) {
            fs.mkdirSync(this.dataPath, { recursive: true });
        }
    }

    getGuildDataPath(guildId) {
        return path.join(this.dataPath, `${guildId}.json`);
    }

    // وظائف الردود التلقائية
    loadAutoReplies() {
        if (!fs.existsSync(this.autoRepliesPath)) {
            return {};
        }
        try {
            const data = fs.readFileSync(this.autoRepliesPath, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            console.error('Error loading auto replies:', error);
            return {};
        }
    }

    saveAutoReplies(data) {
        try {
            fs.writeFileSync(this.autoRepliesPath, JSON.stringify(data, null, 2));
        } catch (error) {
            console.error('Error saving auto replies:', error);
        }
    }

    getAutoReplies(guildId) {
        const data = this.loadAutoReplies();
        return data[guildId] || {};
    }

    setAutoReplies(guildId, replies) {
        const data = this.loadAutoReplies();
        data[guildId] = replies;
        this.saveAutoReplies(data);
    }

    addAutoReply(guildId, trigger, reply) {
        const data = this.loadAutoReplies();
        if (!data[guildId]) {
            data[guildId] = {};
        }
        data[guildId][trigger.toLowerCase()] = reply;
        this.saveAutoReplies(data);
    }

    removeAutoReply(guildId, trigger) {
        const data = this.loadAutoReplies();
        if (data[guildId] && data[guildId][trigger.toLowerCase()]) {
            delete data[guildId][trigger.toLowerCase()];
            this.saveAutoReplies(data);
            return true;
        }
        return false;
    }

    loadGuildData(guildId) {
        const filePath = this.getGuildDataPath(guildId);
        
        if (!fs.existsSync(filePath)) {
            // إنشاء بيانات افتراضية للسيرفر الجديد بدون اختصارات افتراضية
            const defaultData = {
                guildId: guildId,
                commandAliases: {},
                customAliases: {},
                createdAt: new Date().toISOString()
            };
            
            this.saveGuildData(guildId, defaultData);
            return defaultData;
        }

        try {
            const data = fs.readFileSync(filePath, 'utf8');
            const parsedData = JSON.parse(data);
            
            // تنظيف الاختصارات المكررة
            this.cleanDuplicateAliases(parsedData);
            
            return parsedData;
        } catch (error) {
            console.error(`Error loading guild data for ${guildId}:`, error);
            return this.loadGuildData(guildId); // إعادة إنشاء البيانات
        }
    }

    cleanDuplicateAliases(data) {
        const seenCommands = new Set();
        const cleanedAliases = {};
        const cleanedCustomAliases = {};

        for (const [alias, command] of Object.entries(data.commandAliases)) {
            if (!seenCommands.has(command)) {
                cleanedAliases[alias] = command;
                seenCommands.add(command);
                
                // الاحتفاظ بالاختصارات المخصصة
                if (data.customAliases[alias]) {
                    cleanedCustomAliases[alias] = command;
                }
            }
        }

        data.commandAliases = cleanedAliases;
        data.customAliases = cleanedCustomAliases;
    }

    saveGuildData(guildId, data) {
        const filePath = this.getGuildDataPath(guildId);
        
        try {
            fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
        } catch (error) {
            console.error(`Error saving guild data for ${guildId}:`, error);
        }
    }

    getCommandAlias(guildId, alias) {
        const data = this.loadGuildData(guildId);
        return data.commandAliases[alias.toLowerCase()] || null;
    }

    setCustomAlias(guildId, alias, command) {
        const data = this.loadGuildData(guildId);
        const aliasKey = alias.toLowerCase();
        const commandKey = command.toLowerCase();
        
        // إزالة الاختصارات المكررة لنفس الأمر
        Object.keys(data.commandAliases).forEach(key => {
            if (data.commandAliases[key] === commandKey && key !== aliasKey) {
                delete data.commandAliases[key];
                delete data.customAliases[key];
            }
        });
        
        data.commandAliases[aliasKey] = commandKey;
        data.customAliases[aliasKey] = commandKey;
        this.saveGuildData(guildId, data);
    }

    removeCustomAlias(guildId, alias) {
        const data = this.loadGuildData(guildId);
        delete data.commandAliases[alias.toLowerCase()];
        delete data.customAliases[alias.toLowerCase()];
        this.saveGuildData(guildId, data);
    }

    getAllAliases(guildId) {
        const data = this.loadGuildData(guildId);
        return data.commandAliases;
    }

    getCustomAliases(guildId) {
        const data = this.loadGuildData(guildId);
        return data.customAliases;
    }

    getGuildInfo(guildId) {
        const data = this.loadGuildData(guildId);
        return {
            guildId: data.guildId,
            totalAliases: Object.keys(data.commandAliases).length,
            customAliases: Object.keys(data.customAliases).length,
            createdAt: data.createdAt
        };
    }

}

module.exports = new DataManager(); 