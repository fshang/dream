// AI图片生成API配置
// 这里配置真实的AI图片生成服务
// 前端API配置 - 不包含敏感信息
const API_CONFIG = {
    // 后端服务器地址 - 适配Docker环境
    baseURL: window.location.hostname === 'localhost' 
        ? 'http://localhost:3000/api'  // Docker环境中使用服务名
        : 'http://backend:3000/api', // 本地开发环境
    
    // API端点
    endpoints: {
        generate: '/generate-career-image',
        status: '/status',
        services: '/services',
        professions: '/professions'
    },
    
    // 请求配置
    timeout: 60000, // 60秒
    retryAttempts: 3,
    retryDelay: 1000
};

// API请求工具函数
class APIClient {
    constructor() {
        this.baseURL = API_CONFIG.baseURL;
        this.timeout = API_CONFIG.timeout;
    }

    
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            ...options,
            timeout: this.timeout,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            }
        };

        try {
            const response = await fetch(url, config);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('API请求失败:', error);
            throw error;
        }
    }

    async uploadFile(endpoint, file, data = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const formData = new FormData();
        
        // 添加文件
        formData.append('userImage', file);
        
        // 添加其他数据
        Object.keys(data).forEach(key => {
            formData.append(key, data[key]);
        });

        try {
            const response = await fetch(url, {
                method: 'POST',
                body: formData,
                timeout: this.timeout
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('文件上传失败:', error);
            throw error;
        }
    }

    // 检查服务状态
    async checkStatus() {
        return this.request(API_CONFIG.endpoints.status);
    }

    // 获取支持的职业列表
    async getProfessions() {
        return this.request(API_CONFIG.endpoints.professions);
    }

    // 生成职业图片
    async generateCareerImage(file, profession) {
        return this.uploadFile(API_CONFIG.endpoints.generate, file, { profession });
    }
}

// 创建全局API客户端实例
// 创建全局API客户端实例
window.apiClient = new APIClient();

// 移除export语法，直接暴露到全局作用域
window.API_CONFIG = API_CONFIG;
window.APIClient = APIClient;