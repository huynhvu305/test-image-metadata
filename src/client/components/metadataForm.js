import { state, getCurrentFileItem } from '../state/store.js';

export function initMetadataForm(callbacks) {
    const fields = ['generatedTitle', 'generatedDescription', 'generatedKeywords', 'generatedFilename'];

    fields.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('input', () => {
                const item = getCurrentFileItem();
                if (item) {
                    if (!item.metadata) item.metadata = {};

                    // Mapping ID to key
                    const key = id.replace('generated', '').toLowerCase();
                    // Exception: Description -> description, Title -> title, Keywords -> keywords, Filename -> filename

                    item.metadata[key] = el.value;
                    item.hasMetadata = !!(item.metadata.title || item.metadata.description);

                    // Helper: Refresh UI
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
}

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
