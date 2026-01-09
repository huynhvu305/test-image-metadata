/**
 * Image Metadata Editor - Main Entry Point
 * Refactored to Modular Structure
 */
import { state, updateState } from './modules/state/store.js';
import { initUploadHandler, clearAll } from './modules/ui/uploadHandler.js';
import { initPreviewHandler, renderThumbnails, updateMainPreview, zoomIn, zoomOut, resetZoom, toggleBackgroundMode } from './modules/ui/previewHandler.js';
import { initMetadataForm, updateForm, clearAllMetadataFn } from './modules/ui/metadataForm.js';
import { initSettingsHandler } from './modules/ui/settingsHandler.js';
import { initExportHandler } from './modules/ui/exportHandler.js';
import { initUpscaylHandler } from './modules/ui/upscaylHandler.js';


// Global Callbacks for Modules

// Global Callbacks for Modules
const callbacks = {
    showToast: (msg, type) => showToast(msg, type),
    onFilesUpdated: () => {
        renderThumbnails(callbacks);
        updateMainPreview();
        // Also update form with current selected image's metadata
        const item = state.filesList[state.selectedIndex];
        if (item) updateForm(item);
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
    initSettingsHandler(callbacks);
    initExportHandler(callbacks);
    initUpscaylHandler(callbacks);

    // Global Zoom Controls & UI Helpers
    window.zoomPreview = (val) => {
        if (val > 0) zoomIn();
        else if (val < 0) zoomOut();
        else resetZoom();
    };
    window.resetZoom = resetZoom;
    window.toggleBackgroundMode = toggleBackgroundMode;
    window.clearAll = () => clearAll(callbacks);
    window.clearAllMetadataFn = () => clearAllMetadataFn(callbacks);
});

