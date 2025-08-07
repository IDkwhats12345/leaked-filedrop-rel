// FileDrop JavaScript - BurntBall LLC
class FileDrop {
    constructor() {
        this.uploadZone = document.getElementById('uploadZone');
        this.fileInput = document.getElementById('fileInput');
        this.progressSection = document.getElementById('progressSection');
        this.resultsSection = document.getElementById('resultsSection');
        this.downloadLinks = document.getElementById('downloadLinks');
        this.progressFill = document.getElementById('progressFill');
        this.progressText = document.getElementById('progressText');
        this.toastContainer = document.getElementById('toastContainer');
        
        // Configuration
        this.maxFileSize = 100 * 1024 * 1024; // 100MB
        this.allowedTypes = ['*/*']; // Allow all file types
        
        this.init();
    }

    init() {
        this.setupDragAndDrop();
        this.setupFileInput();
        this.createParticles();
        this.setupKeyboardShortcuts();
    }

    setupDragAndDrop() {
        // Prevent default drag behaviors
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            this.uploadZone.addEventListener(eventName, this.preventDefaults, false);
            document.body.addEventListener(eventName, this.preventDefaults, false);
        });

        // Highlight drop zone when item is dragged over it
        ['dragenter', 'dragover'].forEach(eventName => {
            this.uploadZone.addEventListener(eventName, this.highlight, false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            this.uploadZone.addEventListener(eventName, this.unhighlight, false);
        });

        // Handle dropped files
        this.uploadZone.addEventListener('drop', this.handleDrop, false);
        
        // Click to upload
        this.uploadZone.addEventListener('click', () => {
            this.fileInput.click();
        });
    }

    setupFileInput() {
        this.fileInput.addEventListener('change', (e) => {
            this.handleFiles(e.target.files);
        });
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + V for paste
            if ((e.ctrlKey || e.metaKey) && e.key === 'v') {
                this.handlePaste(e);
            }
            
            // Escape to reset
            if (e.key === 'Escape') {
                resetUpload();
            }
        });
    }

    handlePaste(e) {
        const items = e.clipboardData?.items;
        if (!items) return;

        const files = [];
        for (let item of items) {
            if (item.kind === 'file') {
                files.push(item.getAsFile());
            }
        }
        
        if (files.length > 0) {
            this.handleFiles(files);
        }
    }

    preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    highlight(e) {
        document.getElementById('uploadZone').classList.add('dragover');
    }

    unhighlight(e) {
        document.getElementById('uploadZone').classList.remove('dragover');
    }

    handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        this.handleFiles(files);
    }

    handleFiles(files) {
        if (files.length === 0) return;

        // Validate files
        const validFiles = this.validateFiles(files);
        if (validFiles.length === 0) {
            this.showToast('No valid files to upload', 'error');
            return;
        }

        if (validFiles.length !== files.length) {
            this.showToast(`${files.length - validFiles.length} files were skipped due to size limits`, 'error');
        }

        // Show progress section
        this.showProgress();
        
        // Simulate upload progress
        this.simulateUpload(validFiles);
    }

    validateFiles(files) {
        const validFiles = [];
        
        Array.from(files).forEach(file => {
            if (file.size > this.maxFileSize) {
                this.showToast(`${file.name} is too large (max 100MB)`, 'error');
                return;
            }
            
            validFiles.push(file);
        });
        
        return validFiles;
    }

    showProgress() {
        document.getElementById('uploadZone').style.display = 'none';
        this.progressSection.style.display = 'block';
        this.resultsSection.style.display = 'none';
    }

    showResults() {
        this.progressSection.style.display = 'none';
        this.resultsSection.style.display = 'block';
    }

    simulateUpload(files) {
        let progress = 0;
        const totalFiles = files.length;
        let completedFiles = 0;

        const interval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
                this.completeUpload(files);
            }

            this.updateProgress(progress);
        }, 200);
    }

    updateProgress(progress) {
        this.progressFill.style.width = `${progress}%`;
        this.progressText.textContent = `${Math.round(progress)}%`;
        
        // Add pulsing effect when near completion
        if (progress > 90) {
            this.progressFill.style.animation = 'progressPulse 0.5s infinite';
        }
    }

    completeUpload(files) {
        setTimeout(() => {
            this.showResults();
            this.generateDownloadLinks(files);
            this.showToast('Files uploaded successfully!', 'success');
            
            // Add completion animation
            this.addCompletionEffects();
        }, 500);
    }

    addCompletionEffects() {
        // Add confetti effect
        this.createConfetti();
        
        // Add success sound (if supported)
        this.playSuccessSound();
    }

    createConfetti() {
        const colors = ['#ff6b6b', '#4ecdc4', '#ffa500', '#9b59b6'];
        const confettiCount = 50;
        
        for (let i = 0; i < confettiCount; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.style.cssText = `
                    position: fixed;
                    width: 10px;
                    height: 10px;
                    background: ${colors[Math.floor(Math.random() * colors.length)]};
                    left: ${Math.random() * 100}%;
                    top: -10px;
                    border-radius: 50%;
                    pointer-events: none;
                    z-index: 1000;
                    animation: confettiFall 3s linear forwards;
                `;
                document.body.appendChild(confetti);
                
                setTimeout(() => {
                    document.body.removeChild(confetti);
                }, 3000);
            }, i * 50);
        }
    }

    playSuccessSound() {
        // Create a simple success sound using Web Audio API
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
            oscillator.frequency.setValueAtTime(1000, audioContext.currentTime + 0.1);
            oscillator.frequency.setValueAtTime(1200, audioContext.currentTime + 0.2);
            
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
        } catch (e) {
            // Audio not supported or blocked
        }
    }

    generateDownloadLinks(files) {
        this.downloadLinks.innerHTML = '';
        
        Array.from(files).forEach((file, index) => {
            const linkContainer = document.createElement('div');
            linkContainer.className = 'download-link';
            linkContainer.style.animationDelay = `${index * 0.1}s`;
            
            const fileSize = this.formatFileSize(file.size);
            const downloadUrl = this.generateDownloadUrl(file);
            
            linkContainer.innerHTML = `
                <div class="link-info">
                    <div class="file-name">${file.name}</div>
                    <div class="file-size">${fileSize}</div>
                </div>
                <button class="copy-btn" onclick="fileDrop.copyToClipboard('${downloadUrl}', this)">
                    <i class="fas fa-copy"></i> Copy
                </button>
            `;
            
            this.downloadLinks.appendChild(linkContainer);
        });
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    generateDownloadUrl(file) {
        // Generate a download URL based on current domain
        const timestamp = Date.now();
        const randomId = Math.random().toString(36).substring(2, 15);
        const currentDomain = window.location.origin;
        return `${currentDomain}/download/${randomId}/${encodeURIComponent(file.name)}`;
    }

    copyToClipboard(text, button) {
        navigator.clipboard.writeText(text).then(() => {
            button.innerHTML = '<i class="fas fa-check"></i> Copied!';
            button.classList.add('copied');
            
            // Add haptic feedback if supported
            if (navigator.vibrate) {
                navigator.vibrate(100);
            }
            
            setTimeout(() => {
                button.innerHTML = '<i class="fas fa-copy"></i> Copy';
                button.classList.remove('copied');
            }, 2000);
            
            this.showToast('Link copied to clipboard!', 'success');
        }).catch(() => {
            this.showToast('Failed to copy link', 'error');
        });
    }

    showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        
        this.toastContainer.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideOutRight 0.3s ease-out forwards';
            setTimeout(() => {
                if (this.toastContainer.contains(toast)) {
                    this.toastContainer.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }

    createParticles() {
        const particlesContainer = document.querySelector('.particles');
        const particleCount = 50;

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: absolute;
                width: ${Math.random() * 4 + 1}px;
                height: ${Math.random() * 4 + 1}px;
                background: rgba(255, 255, 255, ${Math.random() * 0.3 + 0.1});
                border-radius: 50%;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: float ${Math.random() * 10 + 10}s infinite ease-in-out;
                animation-delay: ${Math.random() * 5}s;
            `;
            particlesContainer.appendChild(particle);
        }
    }
}

// Reset upload function (global for HTML onclick)
function resetUpload() {
    document.getElementById('uploadZone').style.display = 'block';
    document.getElementById('progressSection').style.display = 'none';
    document.getElementById('resultsSection').style.display = 'none';
    document.getElementById('fileInput').value = '';
    document.getElementById('downloadLinks').innerHTML = '';
    
    // Reset progress bar animation
    const progressFill = document.getElementById('progressFill');
    progressFill.style.animation = 'none';
    setTimeout(() => {
        progressFill.style.animation = '';
    }, 10);
}

// Initialize FileDrop when DOM is loaded
let fileDrop;
document.addEventListener('DOMContentLoaded', () => {
    fileDrop = new FileDrop();
});

// Add additional animations to CSS dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
    
    @keyframes progressPulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.7; }
    }
    
    @keyframes confettiFall {
        0% {
            transform: translateY(-10px) rotate(0deg);
            opacity: 1;
        }
        100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
        }
    }
    
    .download-link {
        animation: slideInRight 0.5s ease-out both;
    }
`;
document.head.appendChild(style); 