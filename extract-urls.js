// extract-urls.js - Interactive URL extractor

const readline = require('readline');
const fs = require('fs');
const path = require('path');

class UrlExtractor {
    constructor() {
        this.rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });
    }

    extractAmazonBookUrls(text) {
        // Comprehensive regex for Amazon book URLs across different domains
        const amazonUrlRegex = /https?:\/\/(?:www\.)?amazon\.(?:com|co\.uk|ca|de|fr|it|es|in|com\.au|co\.jp|com\.br|com\.mx|ae|sg)\/(?:[^\/\s]*\/)?(?:dp|gp\/product|exec\/obidos\/ASIN)\/([A-Z0-9]{10})(?:[\/\?\#\s]|$)/gi;

        const matches = text.match(amazonUrlRegex) || [];

        // Clean and normalize URLs
        const cleanUrls = matches.map(url => {
            // Remove any trailing characters
            const cleanUrl = url.replace(/[\/\?\#\s]*$/, '');

            // Extract the product ID and domain
            const match = cleanUrl.match(/https?:\/\/((?:www\.)?amazon\.(?:com|co\.uk|ca|de|fr|it|es|in|com\.au|co\.jp|com\.br|com\.mx|ae|sg))\/(?:[^\/]*\/)?(?:dp|gp\/product|exec\/obidos\/ASIN)\/([A-Z0-9]{10})/i);

            if (match) {
                const domain = match[1];
                const productId = match[2];
                return `https://${domain}/dp/${productId}`;
            }

            return cleanUrl;
        });

        // Remove duplicates and empty strings
        return [...new Set(cleanUrls.filter(url => url.trim()))];
    }

    async promptForText() {
        console.log('🔗 Amazon Book URL Extractor');
        console.log('='.repeat(40));
        console.log('\nPaste your text containing Amazon book links below.');
        console.log('You can paste from emails, websites, documents, etc.');
        console.log('Press Enter twice when done, or type "END" on a new line:\n');

        return new Promise((resolve) => {
            let inputText = '';
            let emptyLineCount = 0;

            const processLine = (line) => {
                if (line.trim() === 'END') {
                    this.rl.off('line', processLine);
                    resolve(inputText);
                    return;
                }

                if (line.trim() === '') {
                    emptyLineCount++;
                    if (emptyLineCount >= 2) {
                        this.rl.off('line', processLine);
                        resolve(inputText);
                        return;
                    }
                } else {
                    emptyLineCount = 0;
                }

                inputText += line + '\n';
            };

            this.rl.on('line', processLine);
        });
    }

    async saveUrlsToFile(urls) {
        const urlsFilePath = path.join(__dirname, 'urls.js');

        const content = `// urls.js - Extracted Amazon book URLs

// Auto-extracted URLs (${new Date().toLocaleString()}):
const textWithLinks = \`
${urls.map(url => `${url}`).join('\n')}
\`;

// Function to extract Amazon book URLs from text
function extractAmazonBookUrls(text) {
    const amazonUrlRegex = /https?:\\/\\/(?:www\\.)?amazon\\.(?:com|co\\.uk|ca|de|fr|it|es|in|com\\.au|co\\.jp|com\\.br|com\\.mx|ae|sg)\\/(?:[^\\/\\s]*\\/)?(?:dp|gp\\/product|exec\\/obidos\\/ASIN)\\/([A-Z0-9]{10})(?:[\\/\\?\\#\\s]|$)/gi;
    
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

console.log(\`\\n📝 Loaded \${extractedUrls.length} Amazon book URLs from urls.js\`);

module.exports = extractedUrls;
`;

        fs.writeFileSync(urlsFilePath, content);
        console.log(`\n✅ Updated urls.js with ${urls.length} URLs`);
    }

    async run() {
        try {
            const inputText = await this.promptForText();

            if (!inputText.trim()) {
                console.log('\n❌ No text provided. Exiting...');
                this.close();
                return;
            }

            console.log('\n🔍 Extracting Amazon book URLs...');
            const urls = this.extractAmazonBookUrls(inputText);

            if (urls.length === 0) {
                console.log('\n⚠️  No Amazon book URLs found in the provided text.');
                console.log('Make sure the text contains valid Amazon book links.');
                this.close();
                return;
            }

            console.log(`\n🎉 Found ${urls.length} unique Amazon book URLs:`);
            console.log('='.repeat(50));

            urls.forEach((url, index) => {
                console.log(`${index + 1}. ${url}`);
            });

            // Ask if user wants to save to urls.js
            this.rl.question('\nSave these URLs to urls.js? (y/n): ', async (answer) => {
                if (answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes') {
                    await this.saveUrlsToFile(urls);
                    console.log('\n🚀 Ready to scrape! Run: npm run scrape');
                } else {
                    console.log('\nURLs not saved. You can manually copy them if needed.');
                }
                this.close();
            });

        } catch (error) {
            console.error('\n❌ Error:', error.message);
            this.close();
        }
    }

    close() {
        this.rl.close();
    }
}

// Command line interface
if (require.main === module) {
    const extractor = new UrlExtractor();

    // Handle Ctrl+C gracefully
    process.on('SIGINT', () => {
        console.log('\n\n⏹️  Extraction cancelled by user');
        extractor.close();
        process.exit(0);
    });

    extractor.run();
}

module.exports = UrlExtractor;
