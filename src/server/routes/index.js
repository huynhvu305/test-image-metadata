import express from 'express';
import { readMetadata } from '../controllers/metadataController.js';
import { processImage } from '../controllers/processController.js';

const router = express.Router();

router.post('/read-metadata', readMetadata);
router.post('/process', processImage);

export default router;
