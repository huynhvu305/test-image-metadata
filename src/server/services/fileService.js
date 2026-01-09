import fs from 'fs/promises';

export async function cleanup(files) {
    for (const file of files) {
        try {
            await fs.unlink(file);
        } catch (e) {
            console.warn(`Failed to delete temp file: ${file}`);
        }
    }
}
