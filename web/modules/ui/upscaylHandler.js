/**
 * Upscayl Handler - Manage upscale functionality
 */
import { state, getCurrentFileItem } from '../state/store.js';
import { processImageViaApi } from '../services/api.js';

export function initUpscaylHandler(callbacks) {
    const upscaylPreviewBtn = document.getElementById('upscaylPreviewBtn');
    const useUpscaledBtn = document.getElementById('useUpscaledBtn');
    const cancelUpscaylBtn = document.getElementById('cancelUpscaylBtn');
    const upscaleModel = document.getElementById('upscaleModel');
    const upscaleMode = document.getElementById('upscaleMode');

    if (upscaylPreviewBtn) {
        upscaylPreviewBtn.addEventListener('click', async () => {
            const item = getCurrentFileItem();
            if (!item) {
                return callbacks.showToast('Chưa chọn ảnh để upscale', 'error');
            }

            const model = upscaleModel?.value || 'upscayl-standard-4x';
            const mode = upscaleMode?.value || '4x';

            callbacks.showToast(`⏳ Đang upscale với ${model} (${mode})...`, 'warning');
            upscaylPreviewBtn.disabled = true;

            try {
                const result = await processImageViaApi(item.file, {
                    title: item.metadata?.title || '',
                    description: item.metadata?.description || '',
                    keywords: item.metadata?.keywords || ''
                }, {
                    enableUpscale: true,
                    upscaleMode: mode,
                    upscaleModel: model,
                    format: 'png'
                });

                // Store upscaled data
                item.upscaledBlob = base64ToBlob(result.image);
                item.upscaledPreview = result.image;
                item.isUpscaled = true;

                // Show comparison UI
                showUpscaylComparison(item);
                callbacks.showToast('✅ Upscale hoàn tất!', 'success');
                callbacks.onFilesUpdated();

            } catch (error) {
                console.error('Upscayl error:', error);
                callbacks.showToast('Lỗi upscale: ' + error.message, 'error');
            } finally {
                upscaylPreviewBtn.disabled = false;
            }
        });
    }

    if (useUpscaledBtn) {
        useUpscaledBtn.addEventListener('click', () => {
            hideUpscaylComparison();
            callbacks.showToast('✅ Đã sử dụng ảnh upscaled', 'success');
        });
    }

    if (cancelUpscaylBtn) {
        cancelUpscaylBtn.addEventListener('click', () => {
            const item = getCurrentFileItem();
            if (item) {
                item.isUpscaled = false;
                item.upscaledBlob = null;
                item.upscaledPreview = null;
                callbacks.onFilesUpdated();
            }
            hideUpscaylComparison();
            callbacks.showToast('Đã hủy upscale', 'warning');
        });
    }

    // Initialize comparison slider
    initComparisonSlider();
}

function showUpscaylComparison(item) {
    const container = document.getElementById('upscaylComparisonContainer');
    const originalImg = document.getElementById('upscaylOriginalImage');
    const enhancedImg = document.getElementById('upscaylEnhancedImage');

    if (container && originalImg && enhancedImg) {
        originalImg.src = item.preview;
        enhancedImg.src = item.upscaledPreview;
        container.classList.remove('hidden');

        // Init slider at 50%
        updateSliderPosition(50);
    }
}

function hideUpscaylComparison() {
    const container = document.getElementById('upscaylComparisonContainer');
    if (container) {
        container.classList.add('hidden');
    }
}

function initComparisonSlider() {
    const container = document.getElementById('upscaylComparisonContainer');
    const handle = document.getElementById('upscaylSliderHandle');

    if (!container || !handle) return;

    let isDragging = false;

    const getPositionPercent = (e) => {
        const rect = container.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        let percent = ((clientX - rect.left) / rect.width) * 100;
        return Math.max(0, Math.min(100, percent));
    };

    const startDrag = (e) => {
        isDragging = true;
        e.preventDefault();
        container.style.cursor = 'ew-resize';
    };

    const doDrag = (e) => {
        if (!isDragging) return;
        e.preventDefault();
        const percent = getPositionPercent(e);
        updateSliderPosition(percent);
    };

    const endDrag = () => {
        isDragging = false;
        container.style.cursor = 'default';
    };

    // Mouse events
    handle.addEventListener('mousedown', startDrag);
    document.addEventListener('mousemove', doDrag);
    document.addEventListener('mouseup', endDrag);

    // Touch events
    handle.addEventListener('touchstart', startDrag, { passive: false });
    document.addEventListener('touchmove', doDrag, { passive: false });
    document.addEventListener('touchend', endDrag);

    // Click on container to move slider
    container.addEventListener('click', (e) => {
        if (e.target === handle) return;
        const percent = getPositionPercent(e);
        updateSliderPosition(percent);
    });
}

function updateSliderPosition(percent) {
    const handle = document.getElementById('upscaylSliderHandle');
    const clipContainer = document.getElementById('upscaylClipContainer');

    if (handle && clipContainer) {
        handle.style.left = `${percent}%`;
        clipContainer.style.clipPath = `inset(0 ${100 - percent}% 0 0)`;
    }
}

function base64ToBlob(dataUrl) {
    const parts = dataUrl.split(',');
    const mime = parts[0].match(/:(.*?);/)[1];
    const bstr = atob(parts[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
}
