import { state, getCurrentFileItem } from '../state/store.js';

import { callGeminiAPI } from '../services/api.js';

export function initMetadataForm(callbacks) {
    const fields = ['generatedTitle', 'generatedDescription', 'generatedKeywords', 'generatedFilename'];

    fields.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('input', () => {
                const item = getCurrentFileItem();
                if (item) {
                    if (!item.metadata) item.metadata = {};
                    const key = id.replace('generated', '').toLowerCase();
                    item.metadata[key] = el.value;
                    item.hasMetadata = !!(item.metadata.title || item.metadata.description);
                    callbacks.onMetadataChanged();
                }
            });
        }
    });

    // Clear Button
    const clearBtn = document.getElementById('clearMetadata');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            const item = getCurrentFileItem();
            if (item) {
                if (confirm('Xóa metadata ảnh này?')) {
                    item.metadata = { title: '', description: '', keywords: '', filename: '' };
                    item.hasMetadata = false;
                    updateForm(item);
                    callbacks.onMetadataChanged();
                }
            }
        });
    }

    // AI Generation Logic
    const generateMetadata = document.getElementById('generateMetadata');
    if (generateMetadata) {
        generateMetadata.addEventListener('click', async () => {
            const item = getCurrentFileItem();
            if (!item) return callbacks.showToast('Chưa chọn ảnh', 'error');

            const productName = document.getElementById('productName').value;
            const apiKey = document.getElementById('apiKeyInput').value;

            if (!apiKey) return callbacks.showToast('Thiếu API Key', 'error');

            try {
                callbacks.showToast('⏳ Đang phân tích...', 'warning');
                const data = await callGeminiAPI(productName, apiKey);

                item.metadata = {
                    title: data.title,
                    description: data.description,
                    keywords: data.keywords,
                    filename: data.seo_filename
                };
                item.hasMetadata = true;

                updateForm(item);

                // Auto-fill batchBasename with SEO filename
                const batchBasename = document.getElementById('batchBasename');
                if (batchBasename && data.seo_filename) {
                    batchBasename.value = data.seo_filename;
                }

                callbacks.onMetadataChanged();
                callbacks.showToast('✅ Đã tạo Metadata', 'success');
            } catch (e) {
                callbacks.showToast('Lỗi: ' + e.message, 'error');
            }
        });

        // Apply To All
        const applyToAll = document.getElementById('applyToAll');
        if (applyToAll) {
            applyToAll.addEventListener('click', () => {
                if (state.filesList.length === 0) return;

                // Get current
                const current = getCurrentFileItem();
                if (!current || !current.hasMetadata) {
                    callbacks.showToast('Vui lòng nhập thông tin trước khi áp dụng cho tất cả', 'error');
                    return;
                }

                if (!confirm(`Áp dụng thông tin từ ảnh "${current.file.name}" cho tất cả ${state.filesList.length} ảnh khác?`)) return;

                const sourceMeta = { ...current.metadata };

                state.filesList.forEach(item => {
                    item.metadata = { ...sourceMeta };
                    item.hasMetadata = true;
                });

                callbacks.onMetadataChanged(); // Update thumbnails
                callbacks.showToast(`✅ Đã đồng bộ metadata cho toàn bộ layer!`, 'success');
            });
        }
    }
} // Close initMetadataForm

export function updateForm(item) {
    if (!item) return;

    const metadata = item.metadata || {};

    const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.value = val || '';
    };

    setVal('generatedTitle', metadata.title);
    setVal('generatedDescription', metadata.description);
    setVal('generatedKeywords', metadata.keywords);
    setVal('generatedFilename', metadata.filename);
}

export function clearAllMetadataFn(callbacks) {
    if (state.filesList.length === 0) return;

    state.filesList.forEach(item => {
        item.metadata = null;
        item.hasMetadata = false;
    });

    // Refresh current form if item selected
    const current = getCurrentFileItem();
    if (current) updateForm(current);

    callbacks.onMetadataChanged();
    callbacks.showToast(`✅ Đã xóa metadata của ${state.filesList.length} ảnh`, 'success');
}
