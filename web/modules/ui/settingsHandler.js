
import { state } from '../state/store.js';

export function initSettingsHandler(callbacks) {
    // Load saved API key from localStorage
    const savedKey = localStorage.getItem('gemini_api_key');
    const savedModel = localStorage.getItem('gemini_model');
    const apiInput = document.getElementById('apiKeyInput');
    const modelSelect = document.getElementById('modelSelect');

    if (savedKey && apiInput) {
        apiInput.value = savedKey;
        state.geminiApiKey = savedKey;
    }
    if (savedModel && modelSelect) {
        modelSelect.value = savedModel;
    }

    // Toggle API Key visibility
    const toggleBtn = document.getElementById('toggleApiKey');
    if (toggleBtn && apiInput) {
        toggleBtn.addEventListener('click', () => {
            apiInput.type = apiInput.type === 'password' ? 'text' : 'password';
        });
    }

    // Global function for toggleSettingsModal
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
        callbacks.showToast('Đã lưu cài đặt', 'success');
    };

    window.disconnectApiKey = function () {
        localStorage.removeItem('gemini_api_key');
        const input = document.getElementById('apiKeyInput');
        if (input) input.value = '';
        state.geminiApiKey = '';
        window.toggleSettingsModal();
        callbacks.showToast('Đã xóa API Key', 'warning');
    };

    // Toggle Accordion (Legacy UI)
    window.toggleAccordion = function (id) {
        const content = document.getElementById(id);
        const arrow = document.getElementById(`arrow-${id}`);
        if (!content) return;
        content.classList.toggle('hidden');
        if (arrow) arrow.classList.toggle('rotate-180');
    };
}
