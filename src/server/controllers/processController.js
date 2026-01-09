import sharp from 'sharp';
import fs from 'fs/promises';
import path from 'path';
import formidable from 'formidable';
import { exiftool } from 'exiftool-vendored';
import { TEMP_DIR } from '../config.js';
import { runUpscayl } from '../services/upscaylService.js';
import { cleanup } from '../services/fileService.js';

export const processImage = (req, res) => {
    const form = formidable({
        multiples: false,
        uploadDir: TEMP_DIR,
        keepExtensions: true,
        maxFileSize: 100 * 1024 * 1024 // 100MB
    });

    form.parse(req, async (err, fields, files) => {
        if (err) {
            return res.status(500).json({ error: "Upload error: " + err.message });
        }

        const uploadedFile = Array.isArray(files.file) ? files.file[0] : files.file;
        if (!uploadedFile) {
            return res.status(400).json({ error: "No image file provided." });
        }

        const tempFiles = [uploadedFile.filepath];

        try {
            // Extract fields (handle arrays from formidable)
            const getField = (key, def = '') => {
                const val = fields[key];
                return (Array.isArray(val) ? val[0] : val) || def;
            };

            const title = getField('title');
            const description = getField('description');
            const keywords = getField('keywords');
            const upscaleMode = getField('upscaleMode', '4x');
            const enableUpscale = getField('enableUpscale') === 'true';
            const format = getField('format', 'webp');
            const seoFilename = getField('seoFilename', 'image');
            const model = getField('model', 'realesrgan-x4plus');

            // 1. Initial Buffer
            let currentBuffer = await fs.readFile(uploadedFile.filepath);
            let meta = await sharp(currentBuffer).metadata();
            const originalWidth = meta.width;

            // 2. Upscale (If enabled)
            if (enableUpscale) {
                const upIn = path.join(TEMP_DIR, `up_in_${Date.now()}.jpg`);
                const upOut = path.join(TEMP_DIR, `up_out_${Date.now()}.png`);
                tempFiles.push(upIn, upOut);

                // Write buffer to temp input for exe
                await fs.writeFile(upIn, currentBuffer);

                // Extract scale from upscaleMode (e.g., '1x', '2x', '4x')
                const scaleMatch = upscaleMode.match(/(\d+)x/);
                const scale = scaleMatch ? parseInt(scaleMatch[1]) : 4;

                // Run Upscayl with dynamic scale
                console.log(`Running Upscayl (${model}) at ${scale}x...`);
                await runUpscayl(upIn, upOut, model, scale);

                // Read result
                currentBuffer = await fs.readFile(upOut);
                meta = await sharp(currentBuffer).metadata();

                // 3. Post-resize if needed (normally not needed since scale matches mode)
                // This is kept for legacy compatibility if UI sends mismatched values
                let targetWidth = meta.width;

                // If actual output doesn't match expected scale, resize
                if (upscaleMode === '2x' && scale !== 2) {
                    targetWidth = originalWidth * 2;
                } else if (upscaleMode === '1x' && scale !== 1) {
                    targetWidth = originalWidth;
                }

                if (targetWidth !== meta.width) {
                    currentBuffer = await sharp(currentBuffer)
                        .resize({ width: targetWidth })
                        .toBuffer();
                }
            }

            // 4. Convert Format (fix WebP/PNG issues)
            let finalBuffer;
            if (format === 'jpg' || format === 'jpeg') {
                finalBuffer = await sharp(currentBuffer)
                    .jpeg({ quality: 95, mozjpeg: true })
                    .toBuffer();
            } else if (format === 'png') {
                finalBuffer = await sharp(currentBuffer)
                    .png({ compressionLevel: 9 })
                    .toBuffer();
            } else {
                finalBuffer = await sharp(currentBuffer)
                    .webp({ quality: 90, effort: 5, smartSubsample: true }) // High quality WebP
                    .toBuffer();
            }

            // 5. Write Metadata (ExifTool)
            const metaFile = path.join(TEMP_DIR, `meta_${Date.now()}.${format}`);
            tempFiles.push(metaFile);
            await fs.writeFile(metaFile, finalBuffer);

            const exifTags = {
                'Title': title,
                'XPTitle': title,
                'Description': description,
                'ImageDescription': description,
                'Subject': keywords,
                'Keywords': keywords,
                'Author': 'Gono Meta Studio',
                'Copyright': '© 2026 Gono Meta Studio',
                'XPKeywords': keywords,
                'XPSubject': keywords
            };

            // Write metadata
            await exiftool.write(metaFile, exifTags);

            // 6. Final Read
            const finalImage = await fs.readFile(metaFile);
            const finalStat = await fs.stat(metaFile);

            console.log(`Processed: ${seoFilename}.${format} (${finalStat.size} bytes)`);

            // 7. Send Response
            res.status(200).json({
                filename: `${seoFilename}.${format}`,
                size: finalStat.size,
                image: `data:image/${format};base64,${finalImage.toString('base64')}`
            });

        } catch (error) {
            console.error("Pipeline Error:", error);
            res.status(500).json({ error: error.message });
        } finally {
            // Cleanup Temp
            cleanup(tempFiles);
        }
    });
};
