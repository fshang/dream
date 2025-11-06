// 前端主脚本 - 与后端API交互

// 全局变量
let selectedFile = null;
let selectedProfession = null;
let isGenerating = false;

// 等待DOM加载完成
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    initializeFAQ();
    initializeNavigation();
    checkBackendStatus();
});

// 检查后端服务状态
async function checkBackendStatus() {
    try {
        const status = await window.apiClient.checkStatus();
        console.log('✅ 后端服务连接成功:', status);
        
        // 更新UI显示服务状态
        if (status.services) {
            const configuredServices = status.services.filter(s => s.configured);
            if (configuredServices.length > 0) {
                console.log(`🚀 已配置AI服务: ${configuredServices.map(s => s.name).join(', ')}`);
            } else {
                console.log('⚠️  未配置AI服务，将使用模拟生成');
            }
        }
    } catch (error) {
        console.error('❌ 后端服务连接失败:', error);
        showNotification('无法连接后端服务，请检查服务器是否运行', 'error');
    }
}

// 事件监听器初始化
function initializeEventListeners() {
    // 文件上传
    const fileInput = document.getElementById('fileInput');
    if (fileInput) {
        fileInput.addEventListener('change', handleFileSelect);
    }

    // 拖拽上传
    const uploadArea = document.getElementById('uploadArea');
    if (uploadArea) {
        uploadArea.addEventListener('dragover', handleDragOver);
        uploadArea.addEventListener('dragleave', handleDragLeave);
        uploadArea.addEventListener('drop', handleDrop);
    }

    // 职业选择
    document.querySelectorAll('.profession-card').forEach(card => {
        card.addEventListener('click', function() {
            selectProfession(this);
        });
    });

    // 生成按钮
    const generateBtn = document.getElementById('generateBtn');
    if (generateBtn) {
        generateBtn.addEventListener('click', generateImage);
    }

    // 导航栏滚动效果
    window.addEventListener('scroll', handleScroll);
}

// 文件选择处理
function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file) {
        validateAndProcessFile(file);
    }
}

// 拖拽处理
function handleDragOver(event) {
    event.preventDefault();
    const uploadArea = document.getElementById('uploadArea');
    if (uploadArea) uploadArea.classList.add('dragover');
}

function handleDragLeave(event) {
    event.preventDefault();
    const uploadArea = document.getElementById('uploadArea');
    if (uploadArea) uploadArea.classList.remove('dragover');
}

function handleDrop(event) {
    event.preventDefault();
    const uploadArea = document.getElementById('uploadArea');
    if (uploadArea) uploadArea.classList.remove('dragover');
    
    const file = event.dataTransfer.files[0];
    if (file) {
        validateAndProcessFile(file);
    }
}

// 文件验证和处理
function validateAndProcessFile(file) {
    // 验证文件类型
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!validTypes.includes(file.type)) {
        showNotification('请选择 JPG、PNG 格式的图片文件', 'error');
        return;
    }
    
    // 验证文件大小 (10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
        showNotification('文件大小不能超过 10MB', 'error');
        return;
    }
    
    selectedFile = file;
    updateUploadArea(file);
    checkGenerateButton();
}

// 更新上传区域
function updateUploadArea(file) {
    const uploadArea = document.getElementById('uploadArea');
    if (!uploadArea) return;

    const uploadContent = uploadArea.querySelector('.upload-content');
    const reader = new FileReader();
    
    reader.onload = function(e) {
        uploadContent.innerHTML = `
            <img src="${e.target.result}" alt="上传的图片" style="max-width: 200px; max-height: 200px; border-radius: 12px; margin-bottom: 20px;">
            <h3>图片已上传</h3>
            <p>${file.name}</p>
            <button class="upload-button" onclick="resetUpload()">重新选择</button>
        `;
    };
    
    reader.readAsDataURL(file);
}

// 重置上传
function resetUpload() {
    selectedFile = null;
    const fileInput = document.getElementById('fileInput');
    if (fileInput) fileInput.value = '';
    
    const uploadArea = document.getElementById('uploadArea');
    if (!uploadArea) return;

    const uploadContent = uploadArea.querySelector('.upload-content');
    uploadContent.innerHTML = `
        <i class="fas fa-cloud-upload-alt upload-icon"></i>
        <h3>上传你的照片</h3>
        <p>支持 JPG、PNG 格式，最大 10MB</p>
        <input type="file" id="fileInput" accept="image/*" hidden>
        <button class="upload-button" onclick="document.getElementById('fileInput').click()">
            选择文件
        </button>
    `;
    checkGenerateButton();
}

// 职业选择
function selectProfession(card) {
    // 移除之前的选中状态
    document.querySelectorAll('.profession-card').forEach(c => {
        c.classList.remove('selected');
    });
    
    // 添加选中状态
    card.classList.add('selected');
    selectedProfession = card.dataset.profession;
    checkGenerateButton();
}

// 检查生成按钮状态
function checkGenerateButton() {
    const generateBtn = document.getElementById('generateBtn');
    if (!generateBtn) return;

    if (selectedFile && selectedProfession && !isGenerating) {
        generateBtn.disabled = false;
    } else {
        generateBtn.disabled = true;
    }
}

// 生成图片（与后端API交互）
async function generateImage() {
    
    if (!selectedFile || !selectedProfession) {
        showNotification('请先上传照片并选择职业', 'error');
        return;
    }
    
    isGenerating = true;
    const generateBtn = document.getElementById('generateBtn');
    if (generateBtn) {
        generateBtn.disabled = true;
        generateBtn.innerHTML = '<div class="loading"></div> AI生成中...';
    }
    
    try {
        console.log(`🎨 正在生成${selectedProfession}职业图片...`);
        
        // 显示进度条
        showProgressBar();
        updateProgress(10, '正在连接AI服务...');
        
        // 调用后端API
        const result = await window.apiClient.generateCareerImage(selectedFile, selectedProfession);
        
        console.log('✅ 生成成功:', result);
        
        
        if (result.success) {
            updateProgress(100, '生成完成！');
            
            // 显示结果
            showGeneratedImage(result.imageUrl, result.service);
            
            showNotification(result.message || '梦想职业照片生成成功！', 'success');
        } else {
            
            throw new Error(result.message || '生成失败');
        }
        
    } catch (error) {
        console.error('❌ 生成失败:', error);
        showNotification(`生成失败: ${error.message}`, 'error');
        
        // 回退到模拟生成
        console.log('🔄 回退到模拟生成...');
        await simulateAIGeneration();
        
    } finally {
        isGenerating = false;
        checkGenerateButton();
        if (generateBtn) {
            generateBtn.innerHTML = '<i class="fas fa-magic"></i> 生成梦想职业照片';
        }
        hideProgressBar();
    }
}

// 显示生成的图片
function showGeneratedImage(imageUrl, service = 'AI') {
    const resultSection = document.getElementById('resultSection');
    const resultImage = document.getElementById('resultImage');
    
    if (!resultSection || !resultImage) return;

    resultImage.src = imageUrl;
    resultSection.style.display = 'block';
    
    // 添加服务信息
    const resultContainer = resultSection.querySelector('.result-container');
    if (resultContainer) {
        let serviceInfo = resultContainer.querySelector('.service-info');
        if (!serviceInfo) {
            serviceInfo = document.createElement('div');
            serviceInfo.className = 'service-info';
            serviceInfo.style.cssText = 'margin-top: 10px; font-size: 14px; color: #6b7280;';
            resultContainer.appendChild(serviceInfo);
        }
        serviceInfo.textContent = `生成服务: ${service}`;
    }
    
    // 滚动到结果区域
    resultSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// 模拟AI生成（回退方案）
async function simulateAIGeneration() {
    const steps = [
        '正在分析面部特征...',
        '正在应用职业装扮...',
        '正在优化图像质量...',
        '正在生成最终效果...'
    ];
    
    for (let i = 0; i < steps.length; i++) {
        updateProgress((i + 1) / steps.length * 100, steps[i]);
        await sleep(1000);
    }
    
    // 显示模拟结果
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
    
    showGeneratedImage(mockImages[selectedProfession] || mockImages.doctor, '模拟生成');
}

// 下载图片
async function downloadImage() {
    const resultImage = document.getElementById('resultImage');
    if (!resultImage || !resultImage.src) {
        showNotification('没有可下载的图片', 'error');
        return;
    }

    try {
        // 获取图片数据
        const response = await fetch(resultImage.src);
        const blob = await response.blob();
        
        // 创建下载链接
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `梦想职业_${selectedProfession}_${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // 释放内存
        window.URL.revokeObjectURL(url);
        
        showNotification('图片下载成功！', 'success');
    } catch (error) {
        console.error('下载失败:', error);
        // 回退到原始下载方式
        const link = document.createElement('a');
        link.href = resultImage.src;
        link.download = `梦想职业_${selectedProfession}_${Date.now()}.png`;
        link.click();
        showNotification('图片下载成功！', 'success');
    }
}

// 分享图片
async function shareImage() {
    const resultImage = document.getElementById('resultImage');
    if (!resultImage || !resultImage.src) {
        showNotification('没有可分享的图片', 'error');
        return;
    }

    if (navigator.share) {
        try {
            // 获取图片数据
            const response = await fetch(resultImage.src);
            const blob = await response.blob();
            const file = new File([blob], `梦想职业_${selectedProfession}.png`, { type: 'image/png' });
            
            await navigator.share({
                title: '我的AI梦想职业照片',
                text: `看看我梦想成为的${getProfessionName(selectedProfession)}！`,
                files: [file]
            });
            
            showNotification('分享成功！', 'success');
        } catch (error) {
            if (error.name !== 'AbortError') {
                console.error('分享失败:', error);
                fallbackShare();
            }
        }
    } else {
        fallbackShare();
    }
}

// 回退分享方式
function fallbackShare() {
    // 复制链接到剪贴板
    navigator.clipboard.writeText(window.location.href).then(() => {
        showNotification('链接已复制到剪贴板', 'success');
    }).catch(() => {
        showNotification('分享功能在此浏览器中不可用', 'info');
    });
}

// 获取职业名称
function getProfessionName(profession) {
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
    return names[profession] || '职业';
}

// 进度条相关
function showProgressBar() {
    const progressHTML = `
        <div class="progress-container" style="text-align: center; margin: 20px 0;">
            <div class="progress-bar">
                <div class="progress-fill" id="progressFill" style="width: 0%"></div>
            </div>
            <p id="progressText" style="margin-top: 10px; color: var(--text-secondary);">准备生成...</p>
        </div>
    `;
    
    const generateBtn = document.getElementById('generateBtn');
    if (generateBtn) {
        generateBtn.insertAdjacentHTML('afterend', progressHTML);
    }
}

function updateProgress(percentage, text) {
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    
    if (progressFill && progressText) {
        progressFill.style.width = percentage + '%';
        progressText.textContent = text;
    }
}

function hideProgressBar() {
    const progressContainer = document.querySelector('.progress-container');
    if (progressContainer) {
        progressContainer.remove();
    }
}

// FAQ 初始化
function initializeFAQ() {
    document.querySelectorAll('.faq-question').forEach(question => {
        question.addEventListener('click', function() {
            const faqItem = this.parentElement;
            const isActive = faqItem.classList.contains('active');
            
            // 关闭所有FAQ项
            document.querySelectorAll('.faq-item').forEach(item => {
                item.classList.remove('active');
            });
            
            // 切换当前项
            if (!isActive) {
                faqItem.classList.add('active');
            }
        });
    });
}

// 导航初始化
function initializeNavigation() {
    // 平滑滚动
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// 滚动到上传区域
function scrollToUpload() {
    document.getElementById('upload').scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
    });
}

// 滚动处理
function handleScroll() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    if (window.scrollY > 100) {
        navbar.style.background = 'rgba(255, 255, 255, 0.98)';
        navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
    } else {
        navbar.style.background = 'rgba(255, 255, 255, 0.95)';
        navbar.style.boxShadow = 'none';
    }
}

// 通知系统
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
    `;
    
    // 添加样式
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${getNotificationColor(type)};
        color: white;
        padding: 16px 24px;
        border-radius: 8px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
        z-index: 10000;
        transform: translateX(400px);
        transition: transform 0.3s ease;
        max-width: 300px;
    `;
    
    document.body.appendChild(notification);
    
    // 显示动画
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // 自动隐藏
    setTimeout(() => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

function getNotificationIcon(type) {
    const icons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        warning: 'exclamation-triangle',
        info: 'info-circle'
    };
    return icons[type] || 'info-circle';
}

function getNotificationColor(type) {
    const colors = {
        success: 'var(--success-color)',
        error: 'var(--error-color)',
        warning: 'var(--warning-color)',
        info: 'var(--primary-color)'
    };
    return colors[type] || 'var(--primary-color)';
}

// 工具函数
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// 移动端菜单切换
function toggleMobileMenu() {
    const navMenu = document.querySelector('.nav-menu');
    if (navMenu) navMenu.classList.toggle('active');
}

// 添加移动端菜单按钮事件
document.addEventListener('DOMContentLoaded', function() {
    const navToggle = document.querySelector('.nav-toggle');
    if (navToggle) {
        navToggle.addEventListener('click', toggleMobileMenu);
    }
});

// 添加键盘快捷键支持
document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + U 上传文件
    if ((e.ctrlKey || e.metaKey) && e.key === 'u') {
        e.preventDefault();
        const fileInput = document.getElementById('fileInput');
        if (fileInput) fileInput.click();
    }
    
    // Escape 重置上传
    if (e.key === 'Escape') {
        if (selectedFile) {
            resetUpload();
        }
    }
});

// 添加页面加载动画
window.addEventListener('load', function() {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
});

// 添加错误处理
window.addEventListener('error', function(e) {
    console.error('页面错误:', e.error);
    showNotification('页面出现错误，请刷新重试', 'error');
});

// 添加网络状态检测
window.addEventListener('online', function() {
    showNotification('网络连接已恢复', 'success');
});

window.addEventListener('offline', function() {
    showNotification('网络连接已断开', 'warning');
});

// 导出函数供全局使用
window.resetUpload = resetUpload;
window.downloadImage = downloadImage;
window.shareImage = shareImage;
window.scrollToUpload = scrollToUpload;