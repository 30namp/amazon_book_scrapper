// simple-extract.js - Simple one-file URL extractor

// PASTE YOUR TEXT WITH AMAZON LINKS BELOW (between the backticks):
const textWithLinks = `

PASTE YOUR TEXT HERE WITH AMAZON BOOK LINKS

Example:
Here are some great programming books:
https://www.amazon.com/Clean-Code-Handbook-Software-Craftsmanship/dp/0132350882
https://www.amazon.co.uk/Art-Deception-Controlling-Element-Security/dp/076454280X
You should check out: https://www.amazon.com/Design-Patterns-Elements-Reusable-Object-Oriented/dp/0201633612
And also this one: https://www.amazon.com/Effective-Java-Joshua-Bloch/dp/0134685991

`;

// Function to extract Amazon book URLs
function extractAmazonBookUrls(text) {
    console.log('🔍 Searching for Amazon book URLs...\n');

    // Enhanced regex for Amazon URLs across different domains and formats
    const amazonUrlRegex = /https?:\/\/(?:www\.)?amazon\.(?:com|co\.uk|ca|de|fr|it|es|in|com\.au|co\.jp|com\.br|com\.mx|ae|sg)\/(?:[^\s\/]*\/)?(?:dp|gp\/product|exec\/obidos\/ASIN)\/([A-Z0-9]{10})(?:[\/\?\#\s]|$)/gi;

    const matches = text.match(amazonUrlRegex) || [];

    if (matches.length === 0) {
        console.log('❌ No Amazon book URLs found!');
        console.log('\nMake sure your text contains valid Amazon book links like:');
        console.log('- https://www.amazon.com/dp/PRODUCT_ID');
        console.log('- https://www.amazon.co.uk/book-title/dp/PRODUCT_ID/');
        console.log('\nPaste your text in the textWithLinks variable above.');
        return [];
    }

    // Clean and normalize URLs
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

    // Remove duplicates
    const uniqueUrls = [...new Set(cleanUrls.filter(url => url.trim()))];

    console.log(`✅ Found ${uniqueUrls.length} unique Amazon book URLs:`);
    console.log('='.repeat(60));

    uniqueUrls.forEach((url, index) => {
        console.log(`${index + 1}. ${url}`);
    });

    console.log('\n📋 Copy this JavaScript array for urls.js:');
    console.log('='.repeat(60));
    console.log('const bookUrls = [');
    uniqueUrls.forEach((url, index) => {
        const comma = index < uniqueUrls.length - 1 ? ',' : '';
        console.log(`    '${url}'${comma}`);
    });
    console.log('];');

    console.log('\n🔄 Or copy these for manual use:');
    console.log('='.repeat(60));
    uniqueUrls.forEach(url => console.log(url));

    return uniqueUrls;
}

// Auto-update urls.js file
function updateUrlsFile(urls) {
    if (urls.length === 0) return;

    const fs = require('fs');
    const path = require('path');

    const content = `// urls.js - Auto-extracted Amazon book URLs

// Last updated: ${new Date().toLocaleString()}
const textWithLinks = \`${textWithLinks.trim()}\`;

// Function to extract Amazon book URLs from text
function extractAmazonBookUrls(text) {
    const amazonUrlRegex = /https?:\\/\\/(?:www\\.)?amazon\\.(?:com|co\\.uk|ca|de|fr|it|es|in|com\\.au|co\\.jp|com\\.br|com\\.mx|ae|sg)\\/(?:[^\\s\\/]*\\/)?(?:dp|gp\\/product|exec\\/obidos\\/ASIN)\\/([A-Z0-9]{10})(?:[\\/\\?\\#\\s]|$)/gi;
    
    const matches = text.match(amazonUrlRegex) || [];
    
    const cleanUrls = matches.map(url => {
        const cleanUrl = url.replace(/[\\/\\?\\#\\s]*$/, '');
        const match = cleanUrl.match(/https?:\\/\\/((?:www\\.)?amazon\\.(?:com|co\\.uk|ca|de|fr|it|es|in|com\\.au|co\\.jp|com\\.br|com\\.mx|ae|sg))\\/(?:[^\\/]*\\/)?(?:dp|gp\\/product|exec\\/obidos\\/ASIN)\\/([A-Z0-9]{10})/i);
        
        if (match) {
            const domain = match[1];
            const productId = match[2];
            return \`https://\${domain}/dp/\${productId}\`;
        }
        return cleanUrl;
    });
    
    return [...new Set(cleanUrls.filter(url => url.trim()))];
}

// Extracted URLs
const extractedUrls = [
${urls.map(url => `    '${url}'`).join(',\n')}
];

if (extractedUrls.length > 0) {
    console.log(\`\\n📝 Loaded \${extractedUrls.length} Amazon book URLs\`);
} else {
    console.log('\\n⚠️  No URLs found. Please update the textWithLinks variable in urls.js');
}

module.exports = extractedUrls;
`;

    try {
        fs.writeFileSync(path.join(__dirname, 'urls.js'), content);
        console.log('\n✅ Successfully updated urls.js file!');
        console.log('🚀 Ready to scrape! Run: npm run scrape');
    } catch (error) {
        console.log('\n❌ Could not update urls.js file:', error.message);
    }
}

// Run the extraction
if (require.main === module) {
    console.log('🔗 Amazon Book URL Extractor');
    console.log('='.repeat(40));

    const urls = extractAmazonBookUrls(textWithLinks);
    updateUrlsFile(urls);

    if (urls.length === 0) {
        console.log('\n💡 Instructions:');
        console.log('1. Edit this file (simple-extract.js)');
        console.log('2. Paste your text with Amazon links in the textWithLinks variable');
        console.log('3. Save and run: node simple-extract.js');
        console.log('4. Then run: npm run scrape');
    }
}

module.exports = { extractAmazonBookUrls };
