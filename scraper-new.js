// scraper.js - Main script to run the Amazon book scraper

const AmazonBookScraper = require('./index');
const readline = require('readline');

// URL extraction function
function extractAmazonBookUrls(text) {
    const amazonUrlRegex = /https?:\/\/(?:www\.)?amazon\.(?:com|co\.uk|ca|de|fr|it|es|in|com\.au|co\.jp|com\.br|com\.mx|ae|sg)\/(?:[^\s\/]*\/)?(?:dp|gp\/product|exec\/obidos\/ASIN)\/([A-Z0-9]{10})(?:[\/\?\#\s]|$)/gi;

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

// Interactive text input function
async function promptForText() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    console.log('📝 Paste your text containing Amazon book links below.');
    console.log('Press Enter twice when done, or type "END" on a new line:\n');

    return new Promise((resolve) => {
        let inputText = '';
        let emptyLineCount = 0;

        const processLine = (line) => {
            if (line.trim() === 'END') {
                rl.close();
                resolve(inputText);
                return;
            }

            if (line.trim() === '') {
                emptyLineCount++;
                if (emptyLineCount >= 2) {
                    rl.close();
                    resolve(inputText);
                    return;
                }
            } else {
                emptyLineCount = 0;
            }

            inputText += line + '\n';
        };

        rl.on('line', processLine);
    });
}

// Ask user to choose between existing URLs or new text
async function askChoice() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    return new Promise((resolve) => {
        rl.question('\nEnter your choice (1 or 2): ', (answer) => {
            rl.close();
            resolve(answer.trim());
        });
    });
}

async function main() {
    console.log('🚀 Starting Amazon Book Scraper...\n');

    // Get command line arguments
    const args = process.argv.slice(2);

    // Check for required categoryId
    if (args.length === 0) {
        console.log('❌ Error: Category ID is required!');
        console.log('\n📖 Usage:');
        console.log('  npm run scrape [categoryId]');
        console.log('  node scraper.js [categoryId]');
        console.log('\n📝 Examples:');
        console.log('  npm run scrape programming');
        console.log('  npm run scrape fiction');
        console.log('  npm run scrape business');
        console.log('  node scraper.js sci-fi');
        return;
    }

    const categoryId = args[0];
    console.log(`📂 Category: ${categoryId}`);

    const scraper = new AmazonBookScraper();
    let urlsToScrape = [];

    try {
        // Try to load existing URLs first
        try {
            const bookUrls = require('./urls');
            if (bookUrls && bookUrls.length > 0) {
                console.log(`📋 Found ${bookUrls.length} URLs in urls.js file`);
                console.log('\n🔄 Choose an option:');
                console.log('1. Use existing URLs from urls.js');
                console.log('2. Paste new text to extract URLs');

                const choice = await askChoice();

                if (choice === '1') {
                    urlsToScrape = bookUrls;
                    console.log(`✅ Using ${urlsToScrape.length} existing URLs`);
                } else if (choice === '2') {
                    const inputText = await promptForText();
                    urlsToScrape = extractAmazonBookUrls(inputText);

                    if (urlsToScrape.length === 0) {
                        console.log('❌ No Amazon book URLs found in the provided text.');
                        return;
                    }

                    console.log(`\n🔍 Extracted ${urlsToScrape.length} URLs from text:`);
                    urlsToScrape.forEach((url, index) => {
                        console.log(`${index + 1}. ${url}`);
                    });
                } else {
                    console.log('❌ Invalid choice. Exiting...');
                    return;
                }
            } else {
                // No URLs in file, prompt for text
                console.log('📝 No URLs found in urls.js. Please provide text with Amazon book links:');
                const inputText = await promptForText();
                urlsToScrape = extractAmazonBookUrls(inputText);

                if (urlsToScrape.length === 0) {
                    console.log('❌ No Amazon book URLs found in the provided text.');
                    return;
                }

                console.log(`\n🔍 Extracted ${urlsToScrape.length} URLs from text:`);
                urlsToScrape.forEach((url, index) => {
                    console.log(`${index + 1}. ${url}`);
                });
            }
        } catch (error) {
            // urls.js doesn't exist or has errors, prompt for text
            console.log('📝 Please provide text containing Amazon book links:');
            const inputText = await promptForText();
            urlsToScrape = extractAmazonBookUrls(inputText);

            if (urlsToScrape.length === 0) {
                console.log('❌ No Amazon book URLs found in the provided text.');
                return;
            }

            console.log(`\n🔍 Extracted ${urlsToScrape.length} URLs from text:`);
            urlsToScrape.forEach((url, index) => {
                console.log(`${index + 1}. ${url}`);
            });
        }

        console.log(`\n🚀 Starting to scrape ${urlsToScrape.length} books for category: ${categoryId}`);

        // Start scraping with 3-second delay between requests
        await scraper.scrapeMultipleBooks(urlsToScrape, categoryId, 3000);

        // Display results
        console.log('\n📊 Scraping Summary:');
        console.log('='.repeat(50));

        const totalBooks = await scraper.getBookCount();
        const categoryBooks = await scraper.getBooksByCategory(categoryId);
        const categories = await scraper.getCategories();

        console.log(`Total books in database: ${totalBooks}`);
        console.log(`Books in "${categoryId}" category: ${categoryBooks.length}`);
        console.log('\n📁 Categories in database:');
        categories.forEach(cat => {
            console.log(`  • ${cat.category_id}: ${cat.book_count} books`);
        });

        if (categoryBooks.length > 0) {
            console.log(`\n📚 Recently scraped books in "${categoryId}" category:`);
            categoryBooks.slice(0, 10).forEach((book, index) => {
                console.log(`${index + 1}. "${book.title}" by ${book.author}`);
                console.log(`   ID: ${book.book_id} | Price: ${book.price} | Rating: ${book.rating}`);
                console.log('');
            });
        }

        console.log(`\n✅ Scraping completed! Data saved to: books.db`);

    } catch (error) {
        console.error('❌ Error during scraping:', error.message);
    } finally {
        scraper.close();
    }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\n\n⏹️  Scraping interrupted by user');
    process.exit(0);
});

// Run the scraper
main();
