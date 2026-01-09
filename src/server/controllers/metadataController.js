import { exiftool } from 'exiftool-vendored';
import formidable from 'formidable';
import { TEMP_DIR } from '../config.js';
import { cleanup } from '../services/fileService.js';

export const readMetadata = (req, res) => {
    const form = formidable({
        multiples: false,
        uploadDir: TEMP_DIR,
        keepExtensions: true,
        maxFileSize: 100 * 1024 * 1024
    });

    form.parse(req, async (err, fields, files) => {
        if (err) {
            return res.status(500).json({ error: "Upload error: " + err.message });
        }

        const uploadedFile = Array.isArray(files.file) ? files.file[0] : files.file;
        if (!uploadedFile) {
            return res.status(400).json({ error: "No file uploaded" });
        }

        const tempPath = uploadedFile.filepath;

        try {
            // Read metadata using exiftool
            const tags = await exiftool.read(tempPath);

            // Extract relevant fields
            const metadata = {
                title: tags.Title || tags.XPTitle || tags.ObjectName || '',
                description: tags.Description || tags.ImageDescription || tags.Caption || '',
                keywords: tags.Keywords || tags.Subject || tags.XPKeywords || '',
                author: tags.Author || tags.Creator || tags.Artist || '',
                copyright: tags.Copyright || ''
            };

            // Normalize keywords (may be array)
            if (Array.isArray(metadata.keywords)) {
                metadata.keywords = metadata.keywords.join(', ');
            }

            console.log('📖 Read metadata:', metadata.title ? 'Found' : 'Empty');
            res.json(metadata);

        } catch (error) {
            console.warn('⚠️ Failed to read metadata:', error.message);
            res.json({ title: '', description: '', keywords: '', author: '', copyright: '' });
        } finally {
            // Cleanup temp file
            cleanup([tempPath]);
        }
    });
};
