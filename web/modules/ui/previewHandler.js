import { state, updateState, getCurrentFileItem } from '../state/store.js';
import { formatFileSize } from '../utils/helpers.js';

export function initPreviewHandler(callbacks) {
    initCanvasNavigation();
    initResizablePanels();

    // Initial Render if data exists
    if (state.filesList.length > 0) {
        renderThumbnails(callbacks);
        updateMainPreview();
    }
}

// ============ Thumbnail Rendering ============
export function renderThumbnails(callbacks) {
    const thumbnailList = document.getElementById('thumbnailList');
    if (!thumbnailList) return;

    thumbnailList.innerHTML = state.filesList.map((item, index) => {
        const isActive = index === state.selectedIndex;
        const hasMeta = item.hasMetadata;
        let containerClass = "flex items-center gap-2 p-2 rounded cursor-pointer border transition-all relative group ";
        containerClass += isActive ? "bg-blue-600/20 border-blue-500/50" : "hover:bg-slate-800 border-transparent";

        return `
        <div class="thumbnail-item ${containerClass}" data-index="${index}">
            <div class="relative shrink-0">
                <img src="${item.preview}" class="w-8 h-8 object-cover rounded bg-black">
                ${item.isUpscaled ? `<div class="absolute -top-1 -right-1 w-4 h-4 bg-purple-600 rounded-full flex items-center justify-center border border-slate-900 shadow-sm">⚡</div>` : ''}
            </div>
            <div class="overflow-hidden flex-1 min-w-0">
                <div class="text-xs ${isActive ? 'text-white' : 'text-slate-400'} truncate font-medium">${item.file.name}</div>
                <div class="text-[10px] flex gap-2">
                    <span class="${hasMeta ? 'text-green-400' : 'text-slate-600'}">${hasMeta ? '✔ Meta' : 'Pending'}</span>
                     ${item.isUpscaled ? '<span class="text-purple-400">⚡ HD</span>' : ''}
                </div>
            </div>
            <button class="thumbnail-remove opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 absolute right-2 top-1/2 -translate-y-1/2 bg-slate-900 rounded-full p-0.5" data-index="${index}">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
        </div>`;
    }).join('');

    // Events
    thumbnailList.querySelectorAll('.thumbnail-item').forEach(el => {
        el.addEventListener('click', (e) => {
            if (!e.target.closest('.thumbnail-remove')) {
                callbacks.onSelectImage(parseInt(el.dataset.index));
            }
        });
    });

    thumbnailList.querySelectorAll('.thumbnail-remove').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            callbacks.onRemoveImage(parseInt(btn.dataset.index));
        });
    });
}

// ============ Main Preview Logic ============
export function updateMainPreview() {
    const item = getCurrentFileItem();
    const previewImage = document.getElementById('previewImage');
    const fileName = document.getElementById('fileName');
    const imageSize = document.getElementById('imageSize');
    const imageResolution = document.getElementById('imageResolution');
    const imageCount = document.getElementById('imageCount');

    // New breadcrumb elements
    const currentFileName = document.getElementById('currentFileName');
    const currentFileFormat = document.getElementById('currentFileFormat');
    const currentImageIndex = document.getElementById('currentImageIndex');
    const totalImageCount = document.getElementById('totalImageCount');

    // Update image counts
    if (imageCount) imageCount.textContent = state.filesList.length;
    if (totalImageCount) totalImageCount.textContent = state.filesList.length;
    if (currentImageIndex) currentImageIndex.textContent = state.filesList.length > 0 ? state.selectedIndex + 1 : 0;

    if (!item) {
        if (previewImage) previewImage.src = '';
        if (imageResolution) imageResolution.textContent = '0 x 0';
        if (imageSize) imageSize.textContent = '0 KB';
        if (currentFileName) {
            currentFileName.textContent = 'No file selected';
            currentFileName.title = '';
        }
        if (currentFileFormat) currentFileFormat.textContent = '--';
        updateStepIndicators(null);
        return;
    }

    previewImage.src = item.preview;
    if (fileName) fileName.textContent = item.file.name;
    if (imageSize) imageSize.textContent = formatFileSize(item.file.size);

    // Update breadcrumb filename (truncated) and format
    if (currentFileName) {
        const name = item.file.name;
        const baseName = name.substring(0, name.lastIndexOf('.')) || name;
        currentFileName.textContent = baseName;
        currentFileName.title = name; // Full name on hover
    }
    if (currentFileFormat) {
        const ext = item.file.name.split('.').pop().toUpperCase();
        currentFileFormat.textContent = ext;
    }

    // Get actual image dimensions
    const img = new Image();
    img.onload = () => {
        if (imageResolution) {
            imageResolution.textContent = `${img.naturalWidth} x ${img.naturalHeight}`;
        }
    };
    img.src = item.preview;

    // Update step indicators based on current image's metadata status
    updateStepIndicators(item);

    // Reset zoom
    state.currentZoom = 1;
    state.panPosition = { x: 0, y: 0 };
    applyTransform();
}

// ============ Step Indicator Updates ============
function updateStepIndicators(item) {
    const step1 = document.getElementById('step1');
    const step2 = document.getElementById('step2');
    const step3 = document.getElementById('step3');

    if (!step1 || !step2 || !step3) return;

    // Step 1: Upload - always complete if we have an item
    const hasItem = !!item;

    // Step 2: Metadata - complete if item has metadata
    const hasMeta = hasItem && item.hasMetadata;

    // Step 3: Export - we don't track this per-image, leave as pending

    // Update Step 2
    if (hasMeta) {
        step2.classList.remove('opacity-60');
        step2.querySelector('.step-circle').classList.remove('border-slate-500');
        step2.querySelector('.step-circle').classList.add('border-green-500', 'bg-green-500/20');
        step2.querySelector('.step-number')?.classList.add('hidden');
        step2.querySelector('.step-check')?.classList.remove('hidden');
        step2.querySelector('span:last-child').classList.remove('text-slate-400');
        step2.querySelector('span:last-child').classList.add('text-green-400');
    } else {
        step2.classList.add('opacity-60');
        step2.querySelector('.step-circle').classList.add('border-slate-500');
        step2.querySelector('.step-circle').classList.remove('border-green-500', 'bg-green-500/20');
        step2.querySelector('.step-number')?.classList.remove('hidden');
        step2.querySelector('.step-check')?.classList.add('hidden');
        step2.querySelector('span:last-child').classList.add('text-slate-400');
        step2.querySelector('span:last-child').classList.remove('text-green-400');
    }
}

// ============ Canvas Navigation (Zoom/Pan) ============
function initCanvasNavigation() {
    const container = document.getElementById('previewContainer');
    if (!container) return;

    container.addEventListener('wheel', (e) => {
        if (e.ctrlKey) {
            e.preventDefault();
            const ZOOM_SPEED = 0.001; // Adjusted
            const delta = -e.deltaY * ZOOM_SPEED * state.currentZoom;
            state.currentZoom = Math.max(0.1, Math.min(10, state.currentZoom + delta));
            applyTransform();
        }
    }, { passive: false });

    // Simple pan logic for now
    let isPanning = false;
    let start = { x: 0, y: 0 };

    container.addEventListener('mousedown', (e) => {
        if (e.button === 0) { // Left click
            isPanning = true;
            start = { x: e.clientX - state.panPosition.x, y: e.clientY - state.panPosition.y };
            container.style.cursor = 'grabbing';
        }
    });

    window.addEventListener('mousemove', (e) => {
        if (!isPanning) return;
        state.panPosition.x = e.clientX - start.x;
        state.panPosition.y = e.clientY - start.y;
        applyTransform(false);
    });

    window.addEventListener('mouseup', () => {
        isPanning = false;
        container.style.cursor = 'default';
    });
}

function applyTransform(smooth = true) {
    const image = document.getElementById('previewImage');
    const zoomLabel = document.getElementById('zoomLevel');
    if (!image) return;

    image.style.transition = smooth ? 'transform 0.1s ease-out' : 'none';
    image.style.transform = `translate(${state.panPosition.x}px, ${state.panPosition.y}px) scale(${state.currentZoom})`;

    if (zoomLabel) {
        zoomLabel.textContent = Math.round(state.currentZoom * 100) + '%';
    }
}

// Zoom Controls (Exported for global usage if needed)
export function zoomIn() { state.currentZoom *= 1.25; applyTransform(); }
export function zoomOut() { state.currentZoom /= 1.25; applyTransform(); }
export function resetZoom() { state.currentZoom = 1; state.panPosition = { x: 0, y: 0 }; applyTransform(); }

// ============ Resizable Panels ============
// ============ Resizable Panels ============
function initResizablePanels() {
    // Basic impl of resize logic if needed, or keep existing global logic
}

export function toggleBackgroundMode() {
    state.currentBgMode = (state.currentBgMode + 1) % 3;
    const container = document.getElementById('previewContainer');

    if (!container) return;

    container.classList.remove('bg-black', 'bg-white', 'bg-checkerboard');

    switch (state.currentBgMode) {
        case 0:
            container.classList.add('bg-black');
            break;
        case 1:
            container.classList.add('bg-white');
            break;
        case 2:
            container.classList.add('bg-checkerboard');
            break;
    }
}
