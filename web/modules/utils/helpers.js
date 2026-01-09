export function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function getFileExtension(mimeType) {
    const extMap = {
        'image/png': '.png',
        'image/jpeg': '.jpg',
        'image/webp': '.webp'
    };
    return extMap[mimeType] || '.jpg';
}

// Convert base64 string to Uint8Array
export function base64ToUint8Array(base64) {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
}

// Convert Uint8Array to base64 string
export function arrayBufferToBase64(buffer) {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

// Convert image format using Canvas
export async function convertFormat(imageData, mimeType, targetFormat) {
    if (targetFormat === 'original') {
        return { data: imageData, mimeType };
    }

    const targetMimeMap = {
        'jpg': 'image/jpeg',
        'png': 'image/png',
        'webp': 'image/webp'
    };
    const targetMime = targetMimeMap[targetFormat] || 'image/jpeg';

    // Create image from data
    const blob = new Blob([imageData], { type: mimeType });
    const url = URL.createObjectURL(blob);

    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;

            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);

            canvas.toBlob(async (convertedBlob) => {
                URL.revokeObjectURL(url);
                const buffer = await convertedBlob.arrayBuffer();
                resolve({
                    data: new Uint8Array(buffer),
                    mimeType: targetMime
                });
            }, targetMime, 0.9);
        };
        img.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error('Failed to load image'));
        };
        img.src = url;
    });
}

// Write EXIF Author tag to JPG image using piexifjs
// Input: dataUrl (string - base64 Data URL)
// Output: Uint8Array (for ImageMetadataEditor.writeXMP compatibility)
export function writeExifAuthor(dataUrl, author) {
    try {
        console.log('🔍 Loading EXIF from image...');
        console.log('📊 Input type:', typeof dataUrl, 'starts with:', dataUrl.substring(0, 30));

        // Ensure piexif is available
        if (typeof window.piexif === 'undefined') {
            console.error('❌ piexifjs library not found!');
            throw new Error('piexifjs library not found');
        }

        // Load existing EXIF or create empty object
        let exifObj;
        try {
            exifObj = window.piexif.load(dataUrl);
            console.log('📋 Existing EXIF Artist:', exifObj["0th"][window.piexif.ImageIFD.Artist] || 'none');
        } catch (e) {
            console.log('⚠️ No existing EXIF, creating new...', e.message);
            exifObj = { "0th": {}, "Exif": {}, "GPS": {}, "1st": {}, "thumbnail": null };
        }

        // Delete existing values first to ensure clean overwrite
        delete exifObj["0th"][window.piexif.ImageIFD.Artist];
        delete exifObj["0th"][window.piexif.ImageIFD.Copyright];

        // Set new EXIF values
        exifObj["0th"][window.piexif.ImageIFD.Artist] = author;
        exifObj["0th"][window.piexif.ImageIFD.Copyright] = `© ${new Date().getFullYear()} ${author}`;

        console.log('📝 New EXIF Artist:', exifObj["0th"][window.piexif.ImageIFD.Artist]);

        // Dump EXIF to binary string
        const exifStr = window.piexif.dump(exifObj);
        console.log('💾 EXIF dumped, bytes:', exifStr.length);

        // Insert EXIF back into image
        const newDataUrl = window.piexif.insert(exifStr, dataUrl);

        // Convert Data URL to Uint8Array for ImageMetadataEditor.writeXMP
        const newBase64 = newDataUrl.split(',')[1];
        const result = base64ToUint8Array(newBase64);

        console.log('✅ EXIF Author written successfully:', author);
        console.log('📊 Output: Uint8Array, length:', result.length);
        return result;
    } catch (error) {
        console.error('❌ Error writing EXIF:', error);
        // Return original as Uint8Array if EXIF writing fails
        const base64Part = dataUrl.split(',')[1];
        return base64ToUint8Array(base64Part);
    }
}
