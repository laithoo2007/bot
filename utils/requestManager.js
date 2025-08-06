const fs = require('fs');
const path = require('path');

class RequestManager {
    constructor() {
        this.dataPath = path.join(__dirname, '../data');
        this.requestConfigPath = path.join(this.dataPath, 'requestConfig.json');
        this.ensureDataDirectory();
    }

    ensureDataDirectory() {
        if (!fs.existsSync(this.dataPath)) {
            fs.mkdirSync(this.dataPath, { recursive: true });
        }
    }

    loadRequestConfig() {
        if (!fs.existsSync(this.requestConfigPath)) {
            return {};
        }
        try {
            const data = fs.readFileSync(this.requestConfigPath, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            console.error('Error loading request config:', error);
            return {};
        }
    }

    saveRequestConfig(data) {
        try {
            fs.writeFileSync(this.requestConfigPath, JSON.stringify(data, null, 2));
        } catch (error) {
            console.error('Error saving request config:', error);
        }
    }

    getGuildRequestConfig(guildId) {
        const data = this.loadRequestConfig();
        return data[guildId] || this.getDefaultConfig();
    }

    getDefaultConfig() {
        return {
            panel: {
                title: "طلبات الخدمات",
                description: "اختر نوع الطلب من القائمة أدناه",
                image: null,
                channelId: null
            },
            requestTypes: {
                product: {
                    channelId: null,
                    roleId: null,
                    label: "طلب منتج",
                    emoji: "📦"
                },
                payment: {
                    channelId: null,
                    roleId: null,
                    label: "طلب طريقة دفع",
                    emoji: "💳"
                }
            }
        };
    }

    setGuildRequestConfig(guildId, config) {
        const data = this.loadRequestConfig();
        data[guildId] = config;
        this.saveRequestConfig(data);
    }

    updatePanelConfig(guildId, panelConfig) {
        const config = this.getGuildRequestConfig(guildId);
        config.panel = { ...config.panel, ...panelConfig };
        this.setGuildRequestConfig(guildId, config);
    }

    updateRequestTypeConfig(guildId, requestType, typeConfig) {
        const config = this.getGuildRequestConfig(guildId);
        if (!config.requestTypes[requestType]) {
            config.requestTypes[requestType] = this.getDefaultConfig().requestTypes[requestType];
        }
        config.requestTypes[requestType] = { ...config.requestTypes[requestType], ...typeConfig };
        this.setGuildRequestConfig(guildId, config);
    }

    resetGuildConfig(guildId) {
        const data = this.loadRequestConfig();
        delete data[guildId];
        this.saveRequestConfig(data);
    }

    isPanelConfigured(guildId) {
        const config = this.getGuildRequestConfig(guildId);
        return config.panel.channelId !== null;
    }

    isRequestTypeConfigured(guildId, requestType) {
        const config = this.getGuildRequestConfig(guildId);
        return config.requestTypes[requestType] && 
               config.requestTypes[requestType].channelId !== null && 
               config.requestTypes[requestType].roleId !== null;
    }

    getAllConfiguredRequestTypes(guildId) {
        const config = this.getGuildRequestConfig(guildId);
        const configuredTypes = [];
        
        for (const [type, typeConfig] of Object.entries(config.requestTypes)) {
            if (typeConfig.channelId && typeConfig.roleId) {
                configuredTypes.push({
                    type,
                    ...typeConfig
                });
            }
        }
        
        return configuredTypes;
    }
}

module.exports = new RequestManager(); 