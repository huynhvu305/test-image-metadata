import path from 'path';
import fs from 'fs/promises';
import { execFile } from 'child_process';
import { BIN_DIR } from '../config.js';

export async function runUpscayl(inputPath, outputPath, modelName = 'upscayl-standard-4x', scale = 4) {
    const binPath = path.join(BIN_DIR, 'upscayl-bin.exe');
    const modelsPath = path.join(BIN_DIR, 'models');

    // Check if bin exists
    try {
        await fs.access(binPath);
    } catch {
        console.warn("⚠️ Upscayl Binary not found. Using MOCK Mode (Copying file)...");
        // Mock: Just copy input to output to allow pipeline testing
        await fs.copyFile(inputPath, outputPath);
        return "Mocked Execution";
    }

    // upscayl-bin.exe args: -i input -o output -s scale -m models_path -n model_name -t tile_size
    const args = ['-i', inputPath, '-o', outputPath, '-s', String(scale), '-m', modelsPath, '-n', modelName, '-t', '256'];

    return new Promise((resolve, reject) => {
        execFile(binPath, args, (error, stdout, stderr) => {
            if (error) {
                console.error("Upscayl Error:", error);
                reject(new Error(`Upscayl failed: ${stderr || error.message}`));
            } else {
                resolve(stdout);
            }
        });
    });
}
