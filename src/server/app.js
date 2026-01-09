import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import apiRoutes from './routes/index.js';
import { BIN_DIR, TEMP_DIR } from './config.js';

const app = express();
const PORT = 3000;

// Enable CORS/JSON
// Serving 'web' from root. process.cwd() is project root.
app.use(express.static(path.join(process.cwd(), 'web')));
app.use(express.json());

// API Routes
app.use('/api', apiRoutes);

app.listen(PORT, () => {
    console.log(`Server started on http://localhost:${PORT}`);
    console.log(`- Upscayl Bin: ${BIN_DIR}`);
    console.log(`- Temp Dir: ${TEMP_DIR}`);
});
