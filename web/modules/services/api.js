// ============ Helper: List Available Models ============
export async function listAvailableModels(apiKey) {
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
        const data = await response.json();
        if (data.models) {
            return data.models.map(m => m.name.replace('models/', '')).join(', ');
        }
        return 'Unable to list models';
    } catch (e) {
        return 'Error listing models';
    }
}

// ============ Gemini API Call ============
export async function callGeminiAPI(productNameValue, apiKey, modelName = 'gemini-2.0-flash', isTest = false) {
    if (isTest) {
        console.log('🧪 Testing API connection...');
    } else {
        console.log('🤖 Calling Gemini API with model:', modelName);
    }

    let prompt = '';

    if (isTest) {
        prompt = "Reply with 'OK' only.";
    } else {
        prompt = `Bạn là chuyên gia SEO E-commerce chuyên về thiết bị nhà thông minh (Smarthome) cho Akia Smart Home.

Sản phẩm: ${productNameValue}

Nhiệm vụ: Phân tích tên sản phẩm và tạo metadata tối ưu cho Google Images và SEO On-page.

Yêu cầu đầu ra: Trả về kết quả dưới dạng JSON Object thuần túy (KHÔNG bọc trong markdown block), với các key chính xác sau:

{
  "title": "Tiêu đề ảnh hấp dẫn, chứa từ khóa chính, dưới 60 ký tự",
  "description": "Mô tả chi tiết, nêu bật tính năng và lợi ích, chứa từ khóa phụ, dưới 160 ký tự",
  "keywords": "nghiên cứu 10 từ khóa liên quan nhất chuẩn SEO và GEO, bao gồm cả từ khóa có dấu và không dấu, tên thương hiệu, phân cách bằng dấu phẩy",
  "seo_filename": "ten-file-chuan-seo-khong-dau-noi-bang-gach-ngang"
}

Lưu ý:
- Giọng văn: Chuyên nghiệp, tin cậy, thúc đẩy mua hàng
- Ngôn ngữ: Tiếng Việt
- seo_filename: tiếng việt không dấu, chữ thường, nối bằng gạch ngang, không chứa ký tự đặc biệt, không có extension
- Chỉ trả về JSON, không thêm bất kỳ text hay giải thích nào khác`;
    }


    const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: prompt }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    maxOutputTokens: 500,
                }
            })
        }
    );

    if (!response.ok) {
        const error = await response.json();
        const errorMessage = error.error?.message || 'API request failed';

        // Auto-check models if not found
        if (errorMessage.includes('not found') || errorMessage.includes('not supported')) {
            console.warn('⚠️ Model not found. Fetching available models...');
            const availableModels = await listAvailableModels(apiKey);
            throw new Error(`${errorMessage}. \n💡 Available models: ${availableModels}`);
        }

        throw new Error(errorMessage);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
        throw new Error('Không nhận được response từ AI');
    }

    // Parse JSON from response
    if (isTest) return { status: 'ok' }; // Simplified return for test

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
        throw new Error('Không thể parse response từ AI');
    }

    return JSON.parse(jsonMatch[0]);
}

// ============ Helper: Process Image via API ============
export async function processImageViaApi(file, metadata, options) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', metadata.title);
    formData.append('description', metadata.description);
    formData.append('keywords', metadata.keywords);

    // Options
    formData.append('upscaleMode', options.upscaleMode || '4x');
    formData.append('enableUpscale', options.enableUpscale);
    formData.append('format', options.format || 'webp');
    formData.append('seoFilename', options.filename || 'image');
    formData.append('model', options.upscaleModel || 'upscayl-standard-4x');

    const response = await fetch('/api/process', {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Server Processing Failed');
    }

    return await response.json(); // { filename, size, image (base64) }
}

export async function readMetadataFromBackend(file) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/read-metadata', { method: 'POST', body: formData });
    if (res.ok) {
        return await res.json();
    }
    throw new Error(`Status ${res.status}`);
}
