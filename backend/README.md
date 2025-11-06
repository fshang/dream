# AI梦想职业生成器 - 后端服务

## 🚀 功能特性

- 🔒 **安全的API密钥管理** - 所有API密钥保存在后端
- 🎨 **多AI服务支持** - 支持Stability AI、OpenAI等服务
- 📁 **文件上传处理** - 安全的图片上传和存储
- 🔄 **智能重试机制** - 自动重试失败的请求
- 📊 **服务状态监控** - 实时监控AI服务状态
- 🛡️ **错误处理** - 完善的错误处理和日志记录

## 📦 安装步骤

### 1. 安装依赖
```bash
cd backend
npm install
```

### 2. 配置环境变量
复制 `.env.example` 到 `.env` 并填写你的API密钥：
```bash
# Stability AI (推荐)
STABILITY_API_KEY=your-stability-api-key-here

# OpenAI (可选)
OPENAI_API_KEY=your-openai-api-key-here

# 服务器配置
PORT=3000
NODE_ENV=development
```

### 3. 启动服务器
```bash
# 开发模式
npm run dev

# 生产模式
npm start
```

## 🔌 API接口

### 生成职业图片
```http
POST /api/generate-career-image
Content-Type: multipart/form-data

参数:
- userImage: 用户上传的图片文件
- profession: 职业类型 (doctor, lawyer, ceo, teacher, engineer, artist, scientist, pilot)

返回:
{
    "success": true,
    "message": "AI生成成功",
    "imageUrl": "生成的图片URL",
    "profession": "doctor",
    "service": "Stable Diffusion"
}
```

### 检查服务状态
```http
GET /api/status

返回:
{
    "success": true,
    "services": [
        {
            "name": "Stable Diffusion",
            "key": "stability",
            "configured": true,
            "healthy": true
        }
    ],
    "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### 获取支持的职业
```http
GET /api/professions

返回:
{
    "success": true,
    "professions": [
        {
            "key": "doctor",
            "name": "医生",
            "prompt": "professional doctor in white coat..."
        }
    ]
}
```

## 🔧 配置AI服务

### Stability AI (推荐)
1. 注册 [Stability AI](https://stability.ai/)
2. 获取API密钥
3. 在 `.env` 文件中设置 `STABILITY_API_KEY`

### OpenAI (可选)
1. 注册 [OpenAI](https://openai.com/)
2. 获取API密钥
3. 在 `.env` 文件中设置 `OPENAI_API_KEY`

## 🛡️ 安全说明

- ✅ API密钥只保存在后端 `.env` 文件
- ✅ 前端无法直接访问API密钥
- ✅ 上传的文件会定期清理
- ✅ 所有API调用都经过后端验证
- ✅ 支持CORS跨域请求控制

## 📋 环境要求

- Node.js 14.0 或更高版本
- npm 6.0 或更高版本
- 至少一个AI服务的API密钥

## 🎯 使用建议

1. **API密钥安全** - 永远不要将 `.env` 文件提交到代码仓库
2. **错误处理** - 后端会自动回退到模拟生成，确保用户体验
3. **性能优化** - 建议添加Redis缓存来减少API调用
4. **监控日志** - 建议添加日志服务来监控API使用情况

## 🔍 调试技巧

- 查看控制台输出了解详细的请求处理过程
- 使用 `/api/status` 检查AI服务配置状态
- 检查 `uploads` 文件夹中的临时文件
- 使用Postman测试API接口