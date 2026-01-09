/**
 * Browser Entry Point for image-metadata-editor
 * This file exports the library functions for browser use
 */

import { writePNGtext, writeJPGMarker, writeXMP, getMimeType, readPNGtext, readXMP } from '../dist/index.js';

// Expose to global scope for browser
window.ImageMetadataEditor = {
    writePNGtext,
    writeJPGMarker,
    writeXMP,
    getMimeType,
    readPNGtext,
    readXMP
};
