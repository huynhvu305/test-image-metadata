/**
 * XMP Parser - Extract metadata from XMP XML strings
 * Also provides EXIF reading via piexifjs
 */

window.XmpParser = (function () {
    'use strict';

    /**
     * Parse XMP XML string and extract metadata
     * @param {string} xmpString - Raw XMP XML string
     * @returns {Object} - {title, subject, description, keywords, author, copyright}
     */
    function parse(xmpString) {
        const result = {
            title: '',
            subject: '',
            description: '',
            keywords: '',
            author: '',
            copyright: ''
        };

        if (!xmpString) return result;

        try {
            // Parse XML using DOMParser
            const parser = new DOMParser();
            const doc = parser.parseFromString(xmpString, 'application/xml');

            // Check for parse errors
            const parseError = doc.querySelector('parsererror');
            if (parseError) {
                console.warn('XMP Parse Error:', parseError.textContent);
                // Try regex fallback
                return parseWithRegex(xmpString);
            }

            // Extract dc:title
            const titleNode = doc.querySelector('title li, title');
            if (titleNode) {
                result.title = titleNode.textContent.trim();
            }

            // Extract dc:description
            const descNode = doc.querySelector('description li, description');
            if (descNode) {
                result.description = descNode.textContent.trim();
            }

            // Extract dc:subject (keywords)
            const subjectNodes = doc.querySelectorAll('subject li');
            if (subjectNodes.length > 0) {
                const keywords = Array.from(subjectNodes).map(n => n.textContent.trim());
                result.keywords = keywords.join(', ');
            }

            // Extract dc:creator (author)
            const creatorNode = doc.querySelector('creator li, creator');
            if (creatorNode) {
                result.author = creatorNode.textContent.trim();
            }

            // Extract dc:rights (copyright)
            const rightsNode = doc.querySelector('rights li, rights');
            if (rightsNode) {
                result.copyright = rightsNode.textContent.trim();
            }

            // Extract photoshop:Headline as subject
            const headlineMatch = xmpString.match(/<photoshop:Headline[^>]*>(.*?)<\/photoshop:Headline>/i);
            if (headlineMatch) {
                result.subject = decodeXmlEntities(headlineMatch[1]);
            }

            console.log('📋 Parsed XMP metadata:', result);
            return result;
        } catch (e) {
            console.warn('XMP parsing failed, using regex fallback:', e);
            return parseWithRegex(xmpString);
        }
    }

    /**
     * Fallback regex-based parsing for malformed XML
     */
    function parseWithRegex(xmpString) {
        const result = {
            title: '',
            subject: '',
            description: '',
            keywords: '',
            author: '',
            copyright: ''
        };

        // Extract title
        const titleMatch = xmpString.match(/<dc:title[^>]*>[\s\S]*?<rdf:li[^>]*>(.*?)<\/rdf:li>/i);
        if (titleMatch) result.title = decodeXmlEntities(titleMatch[1]);

        // Extract description
        const descMatch = xmpString.match(/<dc:description[^>]*>[\s\S]*?<rdf:li[^>]*>(.*?)<\/rdf:li>/i);
        if (descMatch) result.description = decodeXmlEntities(descMatch[1]);

        // Extract keywords (multiple rdf:li inside dc:subject)
        const subjectMatch = xmpString.match(/<dc:subject[^>]*>([\s\S]*?)<\/dc:subject>/i);
        if (subjectMatch) {
            const keywordMatches = subjectMatch[1].match(/<rdf:li[^>]*>(.*?)<\/rdf:li>/gi);
            if (keywordMatches) {
                const keywords = keywordMatches.map(k => {
                    const m = k.match(/<rdf:li[^>]*>(.*?)<\/rdf:li>/i);
                    return m ? decodeXmlEntities(m[1]) : '';
                }).filter(k => k);
                result.keywords = keywords.join(', ');
            }
        }

        // Extract creator
        const creatorMatch = xmpString.match(/<dc:creator[^>]*>[\s\S]*?<rdf:li[^>]*>(.*?)<\/rdf:li>/i);
        if (creatorMatch) result.author = decodeXmlEntities(creatorMatch[1]);

        // Extract copyright (dc:rights)
        const rightsMatch = xmpString.match(/<dc:rights[^>]*>[\s\S]*?<rdf:li[^>]*>(.*?)<\/rdf:li>/i);
        if (rightsMatch) result.copyright = decodeXmlEntities(rightsMatch[1]);

        // Extract Headline as subject
        const headlineMatch = xmpString.match(/<photoshop:Headline[^>]*>(.*?)<\/photoshop:Headline>/i);
        if (headlineMatch) result.subject = decodeXmlEntities(headlineMatch[1]);

        console.log('📋 Parsed XMP (regex):', result);
        return result;
    }

    /**
     * Decode XML entities
     */
    function decodeXmlEntities(str) {
        if (!str) return '';
        return str
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&apos;/g, "'");
    }

    /**
     * Read EXIF Author from JPG using piexifjs
     * @param {string} dataUrl - Base64 Data URL of the image
     * @returns {string} - Author name or empty string
     */
    function readExifAuthor(dataUrl) {
        if (!window.piexif) {
            console.warn('piexifjs not loaded');
            return '';
        }

        try {
            const exifObj = piexif.load(dataUrl);
            const artist = exifObj["0th"][piexif.ImageIFD.Artist];
            console.log('📷 EXIF Artist:', artist || 'none');
            return artist || '';
        } catch (e) {
            console.log('No EXIF data found:', e.message);
            return '';
        }
    }

    /**
     * Read EXIF Copyright from JPG
     */
    function readExifCopyright(dataUrl) {
        if (!window.piexif) return '';

        try {
            const exifObj = piexif.load(dataUrl);
            return exifObj["0th"][piexif.ImageIFD.Copyright] || '';
        } catch (e) {
            return '';
        }
    }

    // Public API
    return {
        parse,
        readExifAuthor,
        readExifCopyright
    };
})();

console.log('📦 XmpParser loaded');
