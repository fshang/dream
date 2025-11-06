# AI梦想职业生成器

一个现代化的AI图片生成网站，让用户上传自己的照片并生成梦想职业的专业形象照。

## 功能特性

### 🎯 核心功能
- **照片上传**: 支持拖拽和点击上传，支持JPG、PNG格式
- **职业选择**: 8种热门职业模板（医生、律师、CEO、教师、工程师、艺术家、科学家、飞行员）
- **AI生成**: 模拟AI图片生成过程，展示进度条
- **结果展示**: 生成专业的梦想职业形象照
- **下载分享**: 支持下载生成的图片和社交分享

### 💰 价格方案
- **免费版**: 每月3次免费生成，基础功能
- **专业版**: 每月50次生成，高清无水印，¥29/月
- **企业版**: 无限生成，4K分辨率，定制服务，¥99/月

### ❓ FAQ模块
- 详细的常见问题解答
- 可折叠的交互式设计
- 涵盖质量、隐私、时间等用户关心的问题

### 🎨 界面设计
- **现代化设计**: 渐变色彩、圆角卡片、阴影效果
- **响应式布局**: 完美适配桌面端和移动端
- **流畅动画**: 页面加载、悬停效果、进度条动画
- **用户友好**: 清晰的操作流程、实时反馈

## 技术特点

### 前端技术
- **HTML5**: 语义化标签，无障碍支持
- **CSS3**: Flexbox/Grid布局，动画效果，渐变背景
- **JavaScript**: ES6+语法，异步处理，事件驱动
- **Font Awesome**: 图标库支持
- **Google Fonts**: Inter字体，提升视觉体验

### 交互功能
- **拖拽上传**: 支持文件拖拽操作
- **表单验证**: 文件类型和大小验证
- **进度显示**: 模拟AI生成过程
- **通知系统**: 操作成功/失败提示
- **键盘快捷键**: Ctrl+U上传，ESC重置

### 响应式设计
- **移动优先**: 适配各种屏幕尺寸
- **弹性布局**: Flexbox和Grid结合
- **媒体查询**: 多断点适配
- **触摸优化**: 移动端交互优化

## 使用方法

### 1. 上传照片
- 点击"选择文件"按钮
- 或拖拽图片文件到上传区域
- 支持JPG、PNG格式，最大10MB

### 2. 选择职业
- 从8种职业中选择你的梦想职业
- 点击职业卡片即可选择
- 选中的职业会高亮显示

### 3. 生成图片
- 点击"生成梦想职业照片"按钮
- 等待AI处理（模拟30-60秒）
- 查看生成的梦想职业形象照

### 4. 下载分享
- 点击"下载照片"保存到本地
- 点击"分享"按钮分享到社交媒体

## 文件结构
## 浏览器支持

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+
- 移动端浏览器

## 注意事项

- 当前版本使用占位图片模拟AI生成结果
- 实际部署需要集成真实的AI图片生成API
- 建议添加后端服务处理图片生成逻辑
- 考虑添加用户认证和支付功能

## 扩展建议

### 功能扩展
- 更多职业模板
- 自定义职业描述
- 批量生成功能
- 历史记录管理
- 用户账户系统

### 技术优化
- 图片压缩优化
- CDN加速
- 服务端渲染
- PWA支持
- 多语言支持

## 许可证

MIT License - 可自由使用和修改

## 使用方法

### 1. 上传照片
- 点击"选择文件"按钮
- 或拖拽图片文件到上传区域
- 支持JPG、PNG格式，最大10MB

### 2. 选择职业
- 从8种职业中选择你的梦想职业
- 点击职业卡片即可选择
- 选中的职业会高亮显示

### 3. 生成图片
- 点击"生成梦想职业照片"按钮
- 等待AI处理（模拟30-60秒）
- 查看生成的梦想职业形象照

### 4. 下载分享
- 点击"下载照片"保存到本地
- 点击"分享"按钮分享到社交媒体

## 文件结构
## 浏览器支持

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+
- 移动端浏览器

## 注意事项

- 当前版本使用占位图片模拟AI生成结果
- 实际部署需要集成真实的AI图片生成API
- 建议添加后端服务处理图片生成逻辑
- 考虑添加用户认证和支付功能

## 扩展建议

### 功能扩展
- 更多职业模板
- 自定义职业描述
- 批量生成功能
- 历史记录管理
- 用户账户系统

### 技术优化
- 图片压缩优化
- CDN加速
- 服务端渲染
- PWA支持
- 多语言支持

## 许可证

MIT License - 可自由使用和修改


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