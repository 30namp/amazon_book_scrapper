// urls.js - Extracted Amazon book URLs

// Auto-extracted URLs (8/6/2025, 8:18:36 PM):
const textWithLinks = `
https://www.amazon.com/dp/1265979316
https://www.amazon.com/dp/0323883052
https://www.amazon.com/dp/0702077054
https://www.amazon.com/dp/1435114930
https://www.amazon.com/dp/044326452X
https://www.amazon.com/dp/032353113X
https://www.amazon.com/dp/0911910425
https://www.amazon.com/dp/B079L6THPM
https://www.amazon.com/dp/1455770051
`;

// Function to extract Amazon book URLs from text
function extractAmazonBookUrls(text) {
    const amazonUrlRegex = /https?:\/\/(?:www\.)?amazon\.(?:com|co\.uk|ca|de|fr|it|es|in|com\.au|co\.jp|com\.br|com\.mx|ae|sg)\/(?:[^\/\s]*\/)?(?:dp|gp\/product|exec\/obidos\/ASIN)\/([A-Z0-9]{10})(?:[\/\?\#\s]|$)/gi;
    
    const matches = text.match(amazonUrlRegex) || [];
    
    const cleanUrls = matches.map(url => {
        const cleanUrl = url.replace(/[\/\?\#\s]*$/, '');
        const match = cleanUrl.match(/https?:\/\/((?:www\.)?amazon\.(?:com|co\.uk|ca|de|fr|it|es|in|com\.au|co\.jp|com\.br|com\.mx|ae|sg))\/(?:[^\/]*\/)?(?:dp|gp\/product|exec\/obidos\/ASIN)\/([A-Z0-9]{10})/i);
        
        if (match) {
            const domain = match[1];
            const productId = match[2];
            return `https://${domain}/dp/${productId}`;
        }
        
        return cleanUrl;
    });
    
    return [...new Set(cleanUrls.filter(url => url.trim()))];
}

// Extracted URLs
const extractedUrls = [
    'https://www.amazon.com/dp/1265979316',
    'https://www.amazon.com/dp/0323883052',
    'https://www.amazon.com/dp/0702077054',
    'https://www.amazon.com/dp/1435114930',
    'https://www.amazon.com/dp/044326452X',
    'https://www.amazon.com/dp/032353113X',
    'https://www.amazon.com/dp/0911910425',
    'https://www.amazon.com/dp/B079L6THPM',
    'https://www.amazon.com/dp/1455770051'
];

console.log(`\n📝 Loaded ${extractedUrls.length} Amazon book URLs from urls.js`);

module.exports = extractedUrls;
