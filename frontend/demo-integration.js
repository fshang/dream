// 真实AI API集成演示
// 这个文件展示了如何将前端与真实的AI图片生成服务集成

import { generateDreamCareerImage } from './api-config.js';

// 修改原有的generateImage函数，集成真实AI服务
async function generateImageWithAI() {
    if (!selectedFile || !selectedProfession) {
        showNotification('请先上传照片并选择职业', 'error');
        return;
    }
    
    isGenerating = true;
    generateBtn.disabled = true;
    generateBtn.innerHTML = '<div class="loading"></div> AI生成中...';
    
    try {
        // 显示进度条
        showProgressBar();
        updateProgress(10, '正在准备图片数据...');
        
        // 将用户图片转换为base64
        const userImageBase64 = await fileToBase64(selectedFile);
        
        updateProgress(30, '正在调用AI服务...');
        
        // 调用真实的AI API
        const generatedImageUrl = await generateDreamCareerImage(userImageBase64, selectedProfession);
        
        updateProgress(80, '正在优化生成结果...');
        
        // 模拟额外的处理时间
        await sleep(2000);
        
        updateProgress(100, '生成完成！');
        
        // 显示结果
        resultImage.src = generatedImageUrl;
        resultSection.style.display = 'block';
        
        // 滚动到结果区域
        resultSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        showNotification('梦想职业照片生成成功！', 'success');
        
    } catch (error) {
        console.error('AI生成失败:', error);
        showNotification(`生成失败: ${error.message}`, 'error');
    } finally {
        isGenerating = false;
        checkGenerateButton();
        generateBtn.innerHTML = '<i class="fas fa-magic"></i> 生成梦想职业照片';
        hideProgressBar();
    }
}

// 文件转base64函数
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = function(e) {
            // 移除data:image/jpeg;base64,前缀
            const base64String = e.target.result.split(',')[1];
            resolve(base64String);
        };
        reader.onerror = function(error) {
            reject(error);
        };
        reader.readAsDataURL(file);
    });
}

// 添加API状态检测
async function checkAIAPIStatus() {
    try {
        // 这里可以添加API健康检查
        const response = await fetch('https://api.openai.com/v1/models', {
            headers: {
                'Authorization': `Bearer ${AI_API_CONFIG.dalle.apiKey}`
            }
        });
        
        if (response.ok) {
            console.log('AI API服务正常');
            return true;
        } else {
            console.warn('AI API服务可能不可用');
            return false;
        }
    } catch (error) {
        console.error('无法连接AI API服务:', error);
        return false;
    }
}

// 添加错误重试机制
async function generateImageWithRetry(maxRetries = 3) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            return await generateImageWithAI();
        } catch (error) {
            console.error(`第${attempt}次尝试失败:`, error);
            
            if (attempt === maxRetries) {
                throw error;
            }
            
            // 等待一段时间后重试
            await sleep(attempt * 2000);
            showNotification(`第${attempt}次重试中...`, 'info');
        }
    }
}

// 添加缓存机制
const imageCache = new Map();

async function generateImageWithCache() {
    const cacheKey = `${selectedFile.name}_${selectedProfession}`;
    
    // 检查缓存
    if (imageCache.has(cacheKey)) {
        console.log('使用缓存的生成结果');
        resultImage.src = imageCache.get(cacheKey);
        resultSection.style.display = 'block';
        showNotification('使用缓存结果，生成成功！', 'success');
        return;
    }
    
    // 生成新图片
    await generateImageWithAI();
    
    // 缓存结果
    imageCache.set(cacheKey, resultImage.src);
}

// 添加用户反馈收集
function collectUserFeedback() {
    const feedback = {
        profession: selectedProfession,
        fileName: selectedFile.name,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        satisfaction: null, // 可以通过弹窗收集
        comments: null // 用户评论
    };
    
    // 发送到分析服务
    sendAnalytics('image_generated', feedback);
}

// 发送到分析服务（示例）
function sendAnalytics(event, data) {
    // 这里可以集成Google Analytics、百度统计等
    if (typeof gtag !== 'undefined') {
        gtag('event', event, {
            'profession': data.profession,
            'timestamp': data.timestamp
        });
    }
    
    // 也可以发送到自定义的分析服务
    fetch('/api/analytics', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            event: event,
            data: data
        })
    }).catch(error => {
        console.error('分析数据发送失败:', error);
    });
}

// 性能监控
function monitorPerformance() {
    // 监控生成时间
    const startTime = performance.now();
    
    return function() {
        const endTime = performance.now();
        const duration = endTime - startTime;
        
        console.log(`图片生成耗时: ${duration.toFixed(2)}ms`);
        
        // 发送到性能监控服务
        sendAnalytics('generation_time', {
            duration: duration,
            profession: selectedProfession
        });
    };
}

// 使用示例
// 在generateImageWithAI函数中添加性能监控
async function generateImageWithPerformanceMonitoring() {
    const finishMonitoring = monitorPerformance();
    
    try {
        await generateImageWithAI();
        finishMonitoring();
        collectUserFeedback();
    } catch (error) {
        finishMonitoring();
        throw error;
    }
}

// 导出函数供其他模块使用
export {
    generateImageWithAI,
    generateImageWithRetry,
    generateImageWithCache,
    checkAIAPIStatus,
    collectUserFeedback,
    sendAnalytics
};