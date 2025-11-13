const express = require('express');
const multer = require('multer');
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const router = express.Router();

// 文件上传配置
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, '../uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = `${crypto.randomBytes(16).toString('hex')}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('只允许上传 JPG、PNG 格式的图片'), false);
        }
    }
});

// AI服务配置
const AI_SERVICES = {
    // stability: {
    //     name: 'Stable Diffusion',
    //     baseURL: 'https://api.stability.ai',
    //     apiKey: process.env.STABILITY_API_KEY,
    //     endpoints: {
    //         imageToImage: '/v1/generation/stable-diffusion-xl-1024-v1-0/image-to-image'
    //     }
    // },
    // openai: {
    //     name: 'OpenAI DALL-E',
    //     baseURL: 'https://api.openai.com',
    //     apiKey: process.env.OPENAI_API_KEY,
    //     endpoints: {
    //         imageEdit: '/v1/images/edits'
    //     }
    // },
    qianwen: {
        name: '千问',
        baseURL: 'https://dashscope.aliyuncs.com/api',
        apiKey: process.env.QIANWEN_API_KEY,
        endpoints: {
            imageToImage: '/v1/services/aigc/multimodal-generation/generation'
        }
    }
};

// 职业提示词模板
const PROFESSION_PROMPTS = {
    doctor: '根据上传图片，生成一个医生的图片',
    lawyer: '根据上传图片，生成一个律师的图片',
    ceo: '根据上传图片，生成一个CEO的图片',
    teacher: '根据上传图片，生成一个教师的图片',
    engineer: '根据上传图片，生成一个工程师的图片',
    artist: '根据上传图片，生成一个艺术家的图片',
    scientist: '根据上传图片，生成一个科学家的图片',
    pilot: '根据上传图片，生成一个飞行员的图片'
};

// 生成梦想职业图片
router.post('/generate-career-image', upload.single('userImage'), async (req, res) => {
    try {
        const { profession } = req.body;
        const userImage = req.file;

        if (!userImage) {
            return res.status(400).json({ error: '请上传图片' });
        }

        if (!profession || !PROFESSION_PROMPTS[profession]) {
            return res.status(400).json({ error: '请选择有效的职业' });
        }

        console.log(`🎨 生成${profession}职业图片...`);
        
        // // 遍历所有AI服务并打印状态
        // Object.keys(AI_SERVICES).forEach(key => {
        //     const service = AI_SERVICES[key];
        //     const hasApiKey = !!service.apiKey;
        //     console.log(`  - ${key}: ${service.name}, API密钥状态: ${hasApiKey ? '已配置' : '未配置'}`);
        // });
        // 选择AI服务（优先使用有API密钥的服务）
        const availableService = Object.keys(AI_SERVICES).find(key => AI_SERVICES[key].apiKey);
        if (!availableService) {
            // 如果没有配置API密钥，返回模拟结果
            console.log('⚠️  未配置API密钥，返回模拟结果');
            return res.json({
                success: true,
                message: '模拟生成成功（请配置API密钥以使用真实AI服务）',
                imageUrl: getMockImageUrl(profession),
                profession: profession,
                service: 'mock'
            });
        }

        const service = AI_SERVICES[availableService];
        const prompt = PROFESSION_PROMPTS[profession];

        // 根据服务类型调用不同的API
        let generatedImageUrl;
        if (availableService === 'stability') {
            generatedImageUrl = await callStabilityAPI(service, userImage.path, prompt);
        } else if (availableService === 'openai') {
            generatedImageUrl = await callOpenAIAPI(service, userImage.path, prompt);
        }else if (availableService === 'qianwen') {
            generatedImageUrl = await callQianwenAPI(service, userImage.path, prompt);
        }

        // 清理上传的临时文件
        fs.unlink(userImage.path, (err) => {
            if (err) console.error('清理文件失败:', err);
        });

        res.json({
            success: true,
            message: 'AI生成成功',
            imageUrl: generatedImageUrl,
            profession: profession,
            service: service.name
        });

    } catch (error) {
        console.error('❌ 生成失败:', error);
        
        // 清理上传的临时文件
        if (req.file) {
            fs.unlink(req.file.path, (err) => {
                if (err) console.error('清理文件失败:', err);
            });
        }

        res.status(500).json({ 
            error: '生成失败',
            message: error.message 
        });
    }
});

// 调用Stability AI API
async function callStabilityAPI(service, imagePath, prompt) {
    const formData = new FormData();
    
    // 添加图片
    formData.append('image', fs.createReadStream(imagePath));
    
    // 添加提示词
    formData.append('text_prompts[0][text]', prompt);
    formData.append('text_prompts[0][weight]', 1.0);
    
    // 添加参数
    formData.append('cfg_scale', 7.0);
    formData.append('steps', 50);
    formData.append('width', 1024);
    formData.append('height', 1024);
    formData.append('samples', 1);

    const response = await axios.post(
        `${service.baseURL}${service.endpoints.imageToImage}`,
        formData,
        {
            headers: {
                ...formData.getHeaders(),
                'Authorization': `Bearer ${service.apiKey}`,
                'Accept': 'application/json'
            }
        }
    );

    if (response.data.artifacts && response.data.artifacts[0]) {
        // 返回base64图片数据
        return `data:image/png;base64,${response.data.artifacts[0].base64}`;
    } else {
        throw new Error('Stability AI API 返回格式错误');
    }
}

// 调用OpenAI API
async function callOpenAIAPI(service, imagePath, prompt) {
    const formData = new FormData();
    
    // 添加图片
    formData.append('image', fs.createReadStream(imagePath));
    formData.append('prompt', prompt);
    formData.append('n', 1);
    formData.append('size', '1024x1024');

    const response = await axios.post(
        `${service.baseURL}${service.endpoints.imageEdit}`,
        formData,
        {
            headers: {
                ...formData.getHeaders(),
                'Authorization': `Bearer ${service.apiKey}`
            }
        }
    );

    if (response.data.data && response.data.data[0]) {
        return response.data.data[0].url;
    } else {
        throw new Error('OpenAI API 返回格式错误');
    }
}

// 调用千问 API
async function callQianwenAPI(service, imagePath, prompt) {
    const requestData = {
        model: "qwen-image-edit-plus",
        input: {
            messages: [
                {
                    role: "user",
                    content: [
                        {
                            image: imageToDataURL(imagePath)
                        },
                        {
                            text: prompt
                        }
                    ]
                }
            ]
        },
        parameters: {
            n: 1,
            negative_prompt: " ",
            prompt_extend: true,
            watermark: false
        }
    };
    const response = await axios.post(
        `${service.baseURL}${service.endpoints.imageToImage}`,
        requestData,
        {
            headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${service.apiKey}`
            }
        }
    );
     
    // 根据新的响应格式提取图片URL
    try {
        if (response.data.output && 
            response.data.output.choices && 
            response.data.output.choices.length > 0 && 
            response.data.output.choices[0].message && 
            response.data.output.choices[0].message.content && 
            Array.isArray(response.data.output.choices[0].message.content)) {
            
            // 提取所有图片URL
            const imageUrls = response.data.output.choices[0].message.content
                .filter(item => item.image) // 过滤出包含image字段的项
                .map(item => item.image);   // 提取image值
            
            // 返回第一张图片的URL（如果有），否则抛出错误
            if (imageUrls.length > 0) {
                return imageUrls[0];
            } else {
                throw new Error('千问 API 返回中未找到图片');
            }
        } else {
            throw new Error('千问 API 返回格式不符合预期');
        }
    } catch (error) {
        console.error('解析千问API响应失败:', error);
        throw error;
    }
}

// 获取模拟图片URL
function getMockImageUrl(profession) {
    const mockImages = {
        doctor: 'https://via.placeholder.com/400x500/4CAF50/white?text=Professional+Doctor',
        lawyer: 'https://via.placeholder.com/400x500/2196F3/white?text=Professional+Lawyer',
        ceo: 'https://via.placeholder.com/400x500/FF9800/white?text=Professional+CEO',
        teacher: 'https://via.placeholder.com/400x500/9C27B0/white?text=Professional+Teacher',
        engineer: 'https://via.placeholder.com/400x500/607D8B/white?text=Professional+Engineer',
        artist: 'https://via.placeholder.com/400x500/E91E63/white?text=Professional+Artist',
        scientist: 'https://via.placeholder.com/400x500/00BCD4/white?text=Professional+Scientist',
        pilot: 'https://via.placeholder.com/400x500/3F51B5/white?text=Professional+Pilot'
    };
    return mockImages[profession] || mockImages.doctor;
}

// API状态检查
router.get('/status', (req, res) => {
    const services = Object.keys(AI_SERVICES).map(key => ({
        name: AI_SERVICES[key].name,
        key: key,
        configured: !!AI_SERVICES[key].apiKey,
        healthy: true // 这里可以添加实际的健康检查
    }));

    res.json({
        success: true,
        services: services,
        timestamp: new Date().toISOString()
    });
});

// 获取支持的AI服务列表
router.get('/services', (req, res) => {
    res.json({
        success: true,
        services: Object.keys(AI_SERVICES).map(key => ({
            key: key,
            name: AI_SERVICES[key].name
        }))
    });
});

// 获取支持的职业列表
router.get('/professions', (req, res) => {
    res.json({
        success: true,
        professions: Object.keys(PROFESSION_PROMPTS).map(key => ({
            key: key,
            name: getProfessionDisplayName(key),
            prompt: PROFESSION_PROMPTS[key]
        }))
    });
});

// 获取职业显示名称
function getProfessionDisplayName(profession) {
    const names = {
        doctor: '医生',
        lawyer: '律师',
        ceo: 'CEO',
        teacher: '教师',
        engineer: '工程师',
        artist: '艺术家',
        scientist: '科学家',
        pilot: '飞行员'
    };
    return names[profession] || profession;
}

// 将图片转换为base64编码的data URL格式
function imageToDataURL(imagePath) {
    try {
        // 检查文件是否存在
        if (!fs.existsSync(imagePath)) {
            throw new Error('图片文件不存在');
        }
        
        // 读取图片文件
        const imageBuffer = fs.readFileSync(imagePath);
        
        // 获取文件扩展名并确定MIME类型
        const fileExtension = path.extname(imagePath).toLowerCase();
        const mimeTypes = {
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.png': 'image/png',
            '.gif': 'image/gif',
            '.webp': 'image/webp'
        };
        
        const mimeType = mimeTypes[fileExtension] || 'application/octet-stream';
        
        // 转换为base64
        const base64Data = imageBuffer.toString('base64');
        
        // 返回data URL格式
        return `data:${mimeType};base64,${base64Data}`;
    } catch (error) {
        console.error('转换图片失败:', error);
        throw error;
    }
}

module.exports = router;