/**
 * Demo: image-metadata-editor
 * Chạy: node demo.js
 */

import fs from "fs";
import {
    writePNGtext,
    readPNGtext,
    writeXMP,
    readXMP,
    writeJPGMarker,
    getMimeType,
} from "./dist/index.js";

console.log("🖼️  image-metadata-editor Demo\n");
console.log("=".repeat(50));

// ============ Demo 1: Write & Read tEXt metadata to PNG ============
console.log("\n📝 Demo 1: Ghi và đọc tEXt metadata vào PNG");

const pngBuffer = fs.readFileSync("./test/im.png");
console.log(`   - MIME type: ${await getMimeType(pngBuffer)}`);

// Ghi metadata
const pngWithMeta = await writePNGtext(pngBuffer, "Author", "Nguyen Van A");
const pngWithMeta2 = await writePNGtext(pngWithMeta, "Description", "Ảnh demo của dự án");
fs.writeFileSync("./demo_output.png", pngWithMeta2);
console.log("   ✅ Đã ghi metadata vào demo_output.png");

// Đọc lại metadata
const savedPng = fs.readFileSync("./demo_output.png");
const author = await readPNGtext(savedPng, "Author");
const description = await readPNGtext(savedPng, "Description");
console.log(`   📖 Đọc lại - Author: "${author}"`);
console.log(`   📖 Đọc lại - Description: "${description}"`);

// ============ Demo 2: Write XMP metadata to PNG ============
console.log("\n📝 Demo 2: Ghi XMP metadata vào PNG");

const xmpData = `<?xml version="1.0" encoding="UTF-8"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
    <rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/">
      <dc:title>Demo Image</dc:title>
      <dc:creator>Image Metadata Editor</dc:creator>
      <dc:description>Ảnh demo với XMP metadata</dc:description>
    </rdf:Description>
  </rdf:RDF>
</x:xmpmeta>`;

const pngWithXMP = await writeXMP(pngBuffer, xmpData);
fs.writeFileSync("./demo_xmp.png", pngWithXMP);
console.log("   ✅ Đã ghi XMP metadata vào demo_xmp.png");

// Đọc lại XMP
const savedXmpPng = fs.readFileSync("./demo_xmp.png");
const xmpRead = await readXMP(savedXmpPng);
console.log("   📖 Đọc lại XMP:");
console.log("   " + xmpRead.substring(0, 100) + "...");

// ============ Demo 3: Write comment to JPG ============
console.log("\n📝 Demo 3: Ghi comment vào JPG");

const jpgBuffer = fs.readFileSync("./test/im.jpg");
console.log(`   - MIME type: ${await getMimeType(jpgBuffer)}`);

const jpgWithComment = await writeJPGMarker(jpgBuffer, "Photo taken by AI Camera - 2024");
fs.writeFileSync("./demo_output.jpg", jpgWithComment);
console.log("   ✅ Đã ghi comment vào demo_output.jpg");

// ============ Demo 4: Write XMP to WebP ============
console.log("\n📝 Demo 4: Ghi XMP metadata vào WebP");

const webpBuffer = fs.readFileSync("./test/im.webp");
console.log(`   - MIME type: ${await getMimeType(webpBuffer)}`);

const webpWithXMP = await writeXMP(webpBuffer, xmpData);
fs.writeFileSync("./demo_xmp.webp", webpWithXMP);
console.log("   ✅ Đã ghi XMP metadata vào demo_xmp.webp");

// Đọc lại XMP từ WebP
const savedWebp = fs.readFileSync("./demo_xmp.webp");
const webpXmpRead = await readXMP(savedWebp);
console.log("   📖 Đọc lại XMP từ WebP:");
console.log("   " + webpXmpRead.substring(0, 100) + "...");

// ============ Summary ============
console.log("\n" + "=".repeat(50));
console.log("🎉 Demo hoàn thành!");
console.log("\nCác file output đã tạo:");
console.log("   - demo_output.png  (với tEXt metadata)");
console.log("   - demo_xmp.png     (với XMP metadata)");
console.log("   - demo_output.jpg  (với comment marker)");
console.log("   - demo_xmp.webp    (với XMP metadata)");
console.log("\nBạn có thể dùng ExifTool hoặc các công cụ khác để verify metadata.");
