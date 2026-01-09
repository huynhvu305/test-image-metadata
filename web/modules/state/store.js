/**
 * Shared State Management
 */
export const state = {
    // Single file state (backwards compatibility / current selection)
    currentFile: null,
    currentImageData: null,
    originalImageDataUrl: null,
    currentMimeType: null,
    generatedMetadataState: null,
    existingMetadata: null,

    // Batch processing state
    filesList: [], // Array of {id, file, preview, imageData, mimeType, metadata, hasMetadata}
    selectedIndex: 0,

    // Workflow
    workflowStep: 0,

    // Settings
    geminiApiKey: localStorage.getItem('gemini_api_key') || '',

    // UI State
    isResizing: false,
    currentZoom: 1,
    currentBgMode: 0,
    panPosition: { x: 0, y: 0 }
};

export function updateState(updates) {
    Object.assign(state, updates);
}

export function getCurrentFileItem() {
    if (state.filesList.length > 0 && state.selectedIndex >= 0 && state.selectedIndex < state.filesList.length) {
        return state.filesList[state.selectedIndex];
    }
    return null;
}
