/**
 * Image Metadata Editor - Main Entry Point
 * Refactored to Modular Structure
 */
import { state, updateState } from './modules/state/store.js';
import { initUploadHandler } from './modules/ui/uploadHandler.js';
import { initPreviewHandler, renderThumbnails, updateMainPreview, zoomIn, zoomOut, resetZoom } from './modules/ui/previewHandler.js';
import { initMetadataForm, updateForm } from './modules/ui/metadataForm.js';
import { initSettingsHandler } from './modules/ui/settingsHandler.js'; // New Module
// import { callGeminiAPI, processImageViaApi } from './modules/services/api.js'; // Removed, moved to metadataForm

// Global Callbacks for Modules
const callbacks = {
    showToast: (msg, type) => showToast(msg, type),
    onFilesUpdated: () => {
        renderThumbnails(callbacks);
        updateMainPreview();
    },
    onSelectImage: (index) => {
        state.selectedIndex = index;
        const item = state.filesList[index];
        updateMainPreview();
        updateForm(item);
        renderThumbnails(callbacks); // Update active state
    },
    onRemoveImage: (index) => {
        state.filesList.splice(index, 1);
        if (state.selectedIndex >= state.filesList.length) state.selectedIndex = Math.max(0, state.filesList.length - 1);
        renderThumbnails(callbacks);
        updateMainPreview();
        const newItem = state.filesList[state.selectedIndex];
        updateForm(newItem);
    },
    onMetadataChanged: () => {
        renderThumbnails(callbacks); // Update checklist status
    }
};

// ============ UI Helpers ============
function showToast(message, type = 'success') {
    const statusMessage = document.getElementById('statusMessage');
    if (statusMessage) {
        statusMessage.textContent = message;
        statusMessage.className = `text-[10px] truncate flex-1 mr-4 font-mono ${type === 'error' ? 'text-red-400' : type === 'warning' ? 'text-orange-400' : 'text-green-400'}`;
    }
}

// ============ Initialize ============
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Initializing Modular App...');

    // Init Modules
    initUploadHandler(callbacks);
    initPreviewHandler(callbacks);
    initMetadataForm(callbacks);

    // Global Zoom Controls
    window.zoomPreview = (val) => {
        if (val > 1) zoomIn();
        else if (val < 0) zoomOut(); // Simple signature adaptation
        else resetZoom(); // if 0 passed
    };
    window.resetZoom = resetZoom;
});

// ============ AI Logic (To be moved to aiHandler.js later) ============
const generateMetadata = document.getElementById('generateMetadata');
if (generateMetadata) {
    generateMetadata.addEventListener('click', async () => {
        const item = state.filesList[state.selectedIndex];
        if (!item) return showToast('Chưa chọn ảnh', 'error');

        const productName = document.getElementById('productName').value;
        const apiKey = document.getElementById('apiKeyInput').value; // Or from state

        if (!apiKey) return showToast('Thiếu API Key', 'error');

        try {
            showToast('⏳ Đang phân tích...', 'warning');
            const data = await callGeminiAPI(productName, apiKey);

            // Update Item
            item.metadata = {
                title: data.title,
                description: data.description,
                keywords: data.keywords,
                filename: data.seo_filename
            };
            item.hasMetadata = true;

            // Update UI
            updateForm(item);
            renderThumbnails(callbacks);
            showToast('✅ Đã tạo Metadata', 'success');
        } catch (e) {
            showToast('Lỗi: ' + e.message, 'error');
        }
    });
}

// ============ Helper: List Available Models ============
// Moved to modules/services/api.js

// ============ Global Exports for HTML compatibility ============
// These are needed because some HTML elements use inline onclick attributes
window.toggleSettingsModal = function () {
    const modal = document.getElementById('settingsModal');
    const content = document.getElementById('settingsModalContent');
    if (!modal || !content) return;

    if (modal.classList.contains('hidden')) {
        modal.classList.remove('hidden');
        setTimeout(() => {
            modal.classList.remove('opacity-0');
            content.classList.remove('scale-95');
            content.classList.add('scale-100');
        }, 10);
    } else {
        modal.classList.add('opacity-0');
        content.classList.remove('scale-100');
        content.classList.add('scale-95');
        setTimeout(() => modal.classList.add('hidden'), 300);
    }
};

window.saveSettings = function () {
    const key = document.getElementById('apiKeyInput')?.value;
    const model = document.getElementById('modelSelect')?.value;

    if (key) localStorage.setItem('gemini_api_key', key);
    if (model) localStorage.setItem('gemini_model', model);

    state.geminiApiKey = key;
    window.toggleSettingsModal();
    showToast('Đã lưu cài đặt', 'success');
};

window.disconnectApiKey = function () {
    localStorage.removeItem('gemini_api_key');
    const input = document.getElementById('apiKeyInput');
    if (input) input.value = '';
    state.geminiApiKey = '';
    window.toggleSettingsModal();
    showToast('Đã xóa API Key', 'warning');
};

// Toggle Accordion (Legacy UI)
window.toggleAccordion = function (id) {
    const content = document.getElementById(id);
    const arrow = document.getElementById(`arrow-${id}`);
    if (!content) return;
    content.classList.toggle('hidden');
    if (arrow) arrow.classList.toggle('rotate-180');
};

