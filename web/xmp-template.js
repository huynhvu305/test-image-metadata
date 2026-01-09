/**
 * Gono Meta Studio XMP Template
 * Placeholders: {{TITLE}}, {{DESCRIPTION}}, {{KEYWORDS}}, {{FILENAME}}
 */

const AKIA_XMP_TEMPLATE = `<?xpacket begin="﻿" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/" x:xmptk="Image Metadata Editor">
   <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
      <rdf:Description rdf:about=""
            xmlns:xmpMM="http://ns.adobe.com/xap/1.0/mm/"
            xmlns:xmp="http://ns.adobe.com/xap/1.0/"
            xmlns:dc="http://purl.org/dc/elements/1.1/"
            xmlns:photoshop="http://ns.adobe.com/photoshop/1.0/"
            xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/"
            xmlns:tiff="http://ns.adobe.com/tiff/1.0/"
            xmlns:Iptc4xmpCore="http://iptc.org/std/Iptc4xmpCore/1.0/xmlns/">
         <xmpMM:DocumentID>xmp.did:{{DOC_ID}}</xmpMM:DocumentID>
         <xmpMM:InstanceID>xmp.iid:{{INSTANCE_ID}}</xmpMM:InstanceID>
         <xmp:CreatorTool>Gono Meta Studio - Image Metadata Editor</xmp:CreatorTool>
         <xmp:CreateDate>{{CREATE_DATE}}</xmp:CreateDate>
         <xmp:ModifyDate>{{MODIFY_DATE}}</xmp:ModifyDate>
         <xmp:MetadataDate>{{MODIFY_DATE}}</xmp:MetadataDate>
         <dc:title>
            <rdf:Alt>
               <rdf:li xml:lang="x-default">{{TITLE}}</rdf:li>
               <rdf:li xml:lang="vi">{{TITLE}}</rdf:li>
            </rdf:Alt>
         </dc:title>
         <dc:description>
            <rdf:Alt>
               <rdf:li xml:lang="x-default">{{DESCRIPTION}}</rdf:li>
               <rdf:li xml:lang="vi">{{DESCRIPTION}}</rdf:li>
            </rdf:Alt>
         </dc:description>
         <dc:subject>
            <rdf:Bag>
{{KEYWORDS_LIST}}
            </rdf:Bag>
         </dc:subject>
         <dc:creator>
            <rdf:Seq>
               <rdf:li>Gono Meta Studio</rdf:li>
            </rdf:Seq>
         </dc:creator>
         <dc:rights>
            <rdf:Alt>
               <rdf:li xml:lang="x-default">© 2026 Gono Meta Studio. All rights reserved.</rdf:li>
            </rdf:Alt>
         </dc:rights>
         <photoshop:AuthorsPosition>Smart Home Solution Provider</photoshop:AuthorsPosition>
         <photoshop:CaptionWriter>Gono Meta Studio</photoshop:CaptionWriter>
         <photoshop:Headline>{{TITLE}}</photoshop:Headline>
         <photoshop:Credit>Gono Meta Studio</photoshop:Credit>
         <photoshop:Source>https://akia.vn</photoshop:Source>
         <xmpRights:Marked>True</xmpRights:Marked>
         <xmpRights:WebStatement>https://akia.vn</xmpRights:WebStatement>
         <Iptc4xmpCore:CreatorContactInfo rdf:parseType="Resource">
            <Iptc4xmpCore:CiUrlWork>https://akia.vn</Iptc4xmpCore:CiUrlWork>
         </Iptc4xmpCore:CreatorContactInfo>
      </rdf:Description>
   </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`;

/**
 * Fill XMP template with metadata
 */
function fillXmpTemplate(metadata) {
   const now = new Date().toISOString();
   const docId = generateUUID();
   const instanceId = generateUUID();

   // Format keywords as RDF list
   const keywordsList = metadata.keywords
      .split(',')
      .map(k => k.trim())
      .filter(k => k)
      .map(k => `               <rdf:li>${escapeXml(k)}</rdf:li>`)
      .join('\n');

   return AKIA_XMP_TEMPLATE
      .replace(/{{TITLE}}/g, escapeXml(metadata.title))
      .replace(/{{DESCRIPTION}}/g, escapeXml(metadata.description))
      .replace(/{{KEYWORDS_LIST}}/g, keywordsList)
      .replace(/{{DOC_ID}}/g, docId)
      .replace(/{{INSTANCE_ID}}/g, instanceId)
      .replace(/{{CREATE_DATE}}/g, now)
      .replace(/{{MODIFY_DATE}}/g, now);
}

/**
 * Generate UUID for XMP IDs
 */
function generateUUID() {
   return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16).toUpperCase();
   });
}

/**
 * Escape XML special characters
 */
function escapeXml(str) {
   if (!str) return '';
   return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
}

/**
 * Generate SEO-friendly filename from product name
 */
function generateSeoFilename(productName, extension) {
   // Vietnamese to ASCII mapping
   const vietnameseMap = {
      'à': 'a', 'á': 'a', 'ạ': 'a', 'ả': 'a', 'ã': 'a',
      'â': 'a', 'ầ': 'a', 'ấ': 'a', 'ậ': 'a', 'ẩ': 'a', 'ẫ': 'a',
      'ă': 'a', 'ằ': 'a', 'ắ': 'a', 'ặ': 'a', 'ẳ': 'a', 'ẵ': 'a',
      'è': 'e', 'é': 'e', 'ẹ': 'e', 'ẻ': 'e', 'ẽ': 'e',
      'ê': 'e', 'ề': 'e', 'ế': 'e', 'ệ': 'e', 'ể': 'e', 'ễ': 'e',
      'ì': 'i', 'í': 'i', 'ị': 'i', 'ỉ': 'i', 'ĩ': 'i',
      'ò': 'o', 'ó': 'o', 'ọ': 'o', 'ỏ': 'o', 'õ': 'o',
      'ô': 'o', 'ồ': 'o', 'ố': 'o', 'ộ': 'o', 'ổ': 'o', 'ỗ': 'o',
      'ơ': 'o', 'ờ': 'o', 'ớ': 'o', 'ợ': 'o', 'ở': 'o', 'ỡ': 'o',
      'ù': 'u', 'ú': 'u', 'ụ': 'u', 'ủ': 'u', 'ũ': 'u',
      'ư': 'u', 'ừ': 'u', 'ứ': 'u', 'ự': 'u', 'ử': 'u', 'ữ': 'u',
      'ỳ': 'y', 'ý': 'y', 'ỵ': 'y', 'ỷ': 'y', 'ỹ': 'y',
      'đ': 'd',
      'À': 'A', 'Á': 'A', 'Ạ': 'A', 'Ả': 'A', 'Ã': 'A',
      'Â': 'A', 'Ầ': 'A', 'Ấ': 'A', 'Ậ': 'A', 'Ẩ': 'A', 'Ẫ': 'A',
      'Ă': 'A', 'Ằ': 'A', 'Ắ': 'A', 'Ặ': 'A', 'Ẳ': 'A', 'Ẵ': 'A',
      'È': 'E', 'É': 'E', 'Ẹ': 'E', 'Ẻ': 'E', 'Ẽ': 'E',
      'Ê': 'E', 'Ề': 'E', 'Ế': 'E', 'Ệ': 'E', 'Ể': 'E', 'Ễ': 'E',
      'Ì': 'I', 'Í': 'I', 'Ị': 'I', 'Ỉ': 'I', 'Ĩ': 'I',
      'Ò': 'O', 'Ó': 'O', 'Ọ': 'O', 'Ỏ': 'O', 'Õ': 'O',
      'Ô': 'O', 'Ồ': 'O', 'Ố': 'O', 'Ộ': 'O', 'Ổ': 'O', 'Ỗ': 'O',
      'Ơ': 'O', 'Ờ': 'O', 'Ớ': 'O', 'Ợ': 'O', 'Ở': 'O', 'Ỡ': 'O',
      'Ù': 'U', 'Ú': 'U', 'Ụ': 'U', 'Ủ': 'U', 'Ũ': 'U',
      'Ư': 'U', 'Ừ': 'U', 'Ứ': 'U', 'Ự': 'U', 'Ử': 'U', 'Ữ': 'U',
      'Ỳ': 'Y', 'Ý': 'Y', 'Ỵ': 'Y', 'Ỷ': 'Y', 'Ỹ': 'Y',
      'Đ': 'D'
   };

   let slug = productName.toLowerCase();

   // Replace Vietnamese characters
   for (const [viet, ascii] of Object.entries(vietnameseMap)) {
      slug = slug.split(viet.toLowerCase()).join(ascii.toLowerCase());
   }

   // Replace spaces and special chars with hyphens
   slug = slug
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .replace(/-+/g, '-');

   return `${slug}-akia-smart-home${extension}`;
}

// Export for use in app.js
window.XmpTemplate = {
   fill: fillXmpTemplate,
   generateSeoFilename
};
