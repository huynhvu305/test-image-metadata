import { state, updateState, getCurrentFileItem } from '../state/store.js';
import { getFileExtension, formatFileSize } from '../utils/helpers.js';
// We will need to import renderThumbnails from main/previewHandler or pass it as callback. 
// For now, let's assume we invoke a global or passed callback.

export function initUploadHandler(callbacks) {
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');

    if (uploadArea && fileInput) {
        uploadArea.addEventListener('click', () => fileInput.click());

        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                handleMultipleFiles(Array.from(files), callbacks);
            }
        });
    }

    if (fileInput) {
        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                handleMultipleFiles(Array.from(e.target.files), callbacks);
                e.target.value = '';
            }
        });
    }

    // Add More Images button
    const addMoreBtn = document.getElementById('addMoreImages');
    if (addMoreBtn && fileInput) {
        addMoreBtn.addEventListener('click', () => fileInput.click());
    }
}

async function handleMultipleFiles(files, callbacks) {
    const validTypes = ['image/png', 'image/jpeg', 'image/webp'];
    const newFiles = [];
    const MAX_FILES = 20;

    if (typeof ImageMetadataEditor === 'undefined') {
        console.error('CRITICAL: ImageMetadataEditor (bundle.js) is missing!');
        callbacks.showToast('Lỗi: Hệ thống xử lý ảnh chưa tải xong.', 'error');
        return;
    }

    try {
        if (state.filesList.length >= MAX_FILES) {
            callbacks.showToast(`Chỉ được phép tối đa ${MAX_FILES} ảnh.`, 'error');
            return;
        }

        for (const file of files) {
            if (!validTypes.includes(file.type)) {
                console.warn('Skipping invalid file:', file.name);
                continue;
            }

            const id = Date.now() + Math.random();
            const preview = URL.createObjectURL(file);
            const buffer = await file.arrayBuffer();
            const imageData = new Uint8Array(buffer);
            const mimeType = await ImageMetadataEditor.getMimeType(imageData);

            // Get Data URL for EXIF
            const dataUrl = await new Promise(resolve => {
                const reader = new FileReader();
                reader.onload = e => resolve(e.target.result);
                reader.readAsDataURL(file);
            });

            // Metadata reading logic (Existing backend/frontend fallback)
            let existingMeta = null;
            let hasExistingMeta = false;

            // 1. Backend
            try {
                const formData = new FormData();
                formData.append('file', file);
                const res = await fetch('/api/read-metadata', { method: 'POST', body: formData });
                if (res.ok) {
                    const backendMeta = await res.json();
                    console.log('📖 Backend metadata for', file.name, ':', backendMeta);
                    if (backendMeta.title || backendMeta.description || backendMeta.keywords) {
                        existingMeta = backendMeta;
                        hasExistingMeta = true;
                        console.log('✅ Found existing metadata from backend');
                    }
                }
            } catch (e) {
                console.warn('Backend meta read failed', e);
            }

            // 2. Client XMP Fallback
            if (!hasExistingMeta) {
                try {
                    const xmpString = await ImageMetadataEditor.readXMP(imageData);
                    if (window.XmpParser && xmpString) {
                        const xmpMeta = XmpParser.parse(xmpString);
                        if (xmpMeta.title || xmpMeta.description || xmpMeta.keywords) {
                            existingMeta = xmpMeta;
                            hasExistingMeta = true;
                        }
                    }
                } catch (e) { }
            }

            newFiles.push({
                id,
                file,
                preview,
                imageData,
                mimeType,
                dataUrl,
                metadata: hasExistingMeta && existingMeta ? { ...existingMeta } : null,
                hasMetadata: hasExistingMeta,
                isUpscaled: false
            });
        }

        if (newFiles.length === 0) {
            callbacks.showToast('Không có file hợp lệ', 'error');
            return;
        }

        // Update State
        const updatedList = [...state.filesList, ...newFiles];
        // Enforce limit
        if (updatedList.length > MAX_FILES) {
            updatedList.length = MAX_FILES;
            callbacks.showToast(`Đã giới hạn ${MAX_FILES} ảnh.`, 'warning');
        }

        updateState({
            filesList: updatedList,
            selectedIndex: updatedList.length > 0 ? (updatedList.length - newFiles.length) : 0
        });

        // Trigger UI updates
        callbacks.onFilesUpdated();
        callbacks.showToast(`✅ Đã thêm ${newFiles.length} ảnh`, 'success');

        // Hide upload section, show editor
        document.getElementById('uploadSection').classList.add('hidden');
        document.getElementById('editorSection').classList.remove('hidden');

    } catch (error) {
        console.error(error);
        callbacks.showToast('Lỗi tải ảnh: ' + error.message, 'error');
    }
}

export function clearAll(callbacks) {
    if (state.filesList.length > 0) {
        updateState({ filesList: [], selectedIndex: 0 });
        callbacks.onFilesUpdated();
        callbacks.showToast('Đã xóa tất cả ảnh', 'success');

        document.getElementById('uploadSection').classList.remove('hidden');
        document.getElementById('editorSection').classList.add('hidden');
    }
}
