// 全局变量
let selectedFile = null;
let selectedProfession = null;
let isGenerating = false;

// DOM 元素
const fileInput = document.getElementById('fileInput');
const uploadArea = document.getElementById('uploadArea');
const generateBtn = document.getElementById('generateBtn');
const resultSection = document.getElementById('resultSection');
const resultImage = document.getElementById('resultImage');

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    initializeFAQ();
    initializeNavigation();
});

// 事件监听器初始化
function initializeEventListeners() {
    // 文件上传
    fileInput.addEventListener('change', handleFileSelect);
    
    // 拖拽上传
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleDrop);
    
    // 职业选择
    document.querySelectorAll('.profession-card').forEach(card => {
        card.addEventListener('click', function() {
            selectProfession(this);
        });
    });
    
    // 生成按钮
    generateBtn.addEventListener('click', generateImage);
    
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
    uploadArea.classList.add('dragover');
}

function handleDragLeave(event) {
    event.preventDefault();
    uploadArea.classList.remove('dragover');
}

function handleDrop(event) {
    event.preventDefault();
    uploadArea.classList.remove('dragover');
    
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
        showNotification('请选择 JPG 或 PNG 格式的图片文件', 'error');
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
    fileInput.value = '';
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
    if (selectedFile && selectedProfession && !isGenerating) {
        generateBtn.disabled = false;
    } else {
        generateBtn.disabled = true;
    }
}

// 生成图片
async function generateImage() {
    if (!selectedFile || !selectedProfession) {
        showNotification('请先上传照片并选择职业', 'error');
        return;
    }
    
    isGenerating = true;
    generateBtn.disabled = true;
    generateBtn.innerHTML = '<div class="loading"></div> 生成中...';
    
    try {
        // 模拟AI生成过程
        await simulateAIGeneration();
        
        // 显示结果
        showGeneratedImage();
        
        showNotification('梦想职业照片生成成功！', 'success');
    } catch (error) {
        showNotification('生成失败，请重试', 'error');
    } finally {
        isGenerating = false;
        checkGenerateButton();
        generateBtn.innerHTML = '<i class="fas fa-magic"></i> 生成梦想职业照片';
    }
}

// 模拟AI生成过程
async function simulateAIGeneration() {
    // 显示进度条
    showProgressBar();
    
    // 模拟生成步骤
    const steps = [
        '正在分析面部特征...',
        '正在应用职业装扮...',
        '正在优化图像质量...',
        '正在生成最终效果...'
    ];
    
    for (let i = 0; i < steps.length; i++) {
        updateProgress((i + 1) / steps.length * 100, steps[i]);
        await sleep(1000); // 模拟处理时间
    }
    
    hideProgressBar();
}

// 显示生成的图片
function showGeneratedImage() {
    // 这里应该显示实际的AI生成结果
    // 现在使用占位图片模拟
    const placeholderResults = {
        doctor: 'https://via.placeholder.com/400x500/4CAF50/white?text=医生形象',
        lawyer: 'https://via.placeholder.com/400x500/2196F3/white?text=律师形象',
        ceo: 'https://via.placeholder.com/400x500/FF9800/white?text=CEO形象',
        teacher: 'https://via.placeholder.com/400x500/9C27B0/white?text=教师形象',
        engineer: 'https://via.placeholder.com/400x500/607D8B/white?text=工程师形象',
        artist: 'https://via.placeholder.com/400x500/E91E63/white?text=艺术家形象',
        scientist: 'https://via.placeholder.com/400x500/00BCD4/white?text=科学家形象',
        pilot: 'https://via.placeholder.com/400x500/3F51B5/white?text=飞行员形象'
    };
    
    resultImage.src = placeholderResults[selectedProfession] || placeholderResults.doctor;
    resultSection.style.display = 'block';
    
    // 滚动到结果区域
    resultSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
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
    
    generateBtn.insertAdjacentHTML('afterend', progressHTML);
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

// 下载图片
function downloadImage() {
    const link = document.createElement('a');
    link.href = resultImage.src;
    link.download = `梦想职业_${selectedProfession}_${Date.now()}.png`;
    link.click();
    
    showNotification('图片下载成功！', 'success');
}

// 分享图片
function shareImage() {
    if (navigator.share) {
        navigator.share({
            title: '我的AI梦想职业照片',
            text: `看看我梦想成为的${getProfessionName(selectedProfession)}！`,
            url: window.location.href
        }).then(() => {
            showNotification('分享成功！', 'success');
        }).catch(() => {
            showNotification('分享已取消', 'info');
        });
    } else {
        // 复制链接到剪贴板
        navigator.clipboard.writeText(window.location.href).then(() => {
            showNotification('链接已复制到剪贴板', 'success');
        });
    }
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
            document.body.removeChild(notification);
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
    navMenu.classList.toggle('active');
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
        fileInput.click();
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