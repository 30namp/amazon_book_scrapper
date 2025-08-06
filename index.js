const axios = require('axios');
const cheerio = require('cheerio');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

class AmazonBookScraper {
    constructor() {
        this.db = null;
        this.initDatabase();
    }

    // Initialize SQLite database and create table if it doesn't exist
    initDatabase() {
        const dbPath = path.join(__dirname, 'books.db');
        this.db = new sqlite3.Database(dbPath, (err) => {
            if (err) {
                console.error('Error opening database:', err.message);
            } else {
                console.log('Connected to the SQLite database.');
                this.createTable();
            }
        });
    }

    // Create books table
    createTable() {
        const createTableSQL = `
            CREATE TABLE IF NOT EXISTS books (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                book_id TEXT UNIQUE NOT NULL,
                category_id TEXT NOT NULL,
                title TEXT NOT NULL,
                author TEXT,
                description TEXT,
                thumbnail TEXT,
                price TEXT,
                rating TEXT,
                review_count TEXT,
                isbn TEXT,
                publisher TEXT,
                publication_date TEXT,
                page_count TEXT,
                dimensions TEXT,
                language TEXT,
                amazon_url TEXT UNIQUE,
                scraped_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `;

        this.db.run(createTableSQL, (err) => {
            if (err) {
                console.error('Error creating table:', err.message);
            } else {
                console.log('Books table created or already exists.');
            }
        });
    }

    // Generate unique book ID from Amazon URL
    generateBookId(amazonUrl) {
        // Extract product ID from Amazon URL
        const match = amazonUrl.match(/\/dp\/([A-Z0-9]{10})/i);
        if (match) {
            return `book_${match[1]}`;
        }

        // Fallback: generate from URL hash
        const crypto = require('crypto');
        return `book_${crypto.createHash('md5').update(amazonUrl).digest('hex').substring(0, 10)}`;
    }

    // Clear/refresh database
    async clearDatabase() {
        return new Promise((resolve, reject) => {
            this.db.run('DELETE FROM books', (err) => {
                if (err) {
                    console.error('Error clearing database:', err.message);
                    reject(err);
                } else {
                    console.log('✅ Database cleared successfully');
                    resolve();
                }
            });
        });
    }

    // Get random user agent
    getRandomUserAgent() {
        const userAgents = [
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:89.0) Gecko/20100101 Firefox/89.0',
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.1.1 Safari/605.1.15',
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Edge/91.0.864.59'
        ];
        return userAgents[Math.floor(Math.random() * userAgents.length)];
    }

    // Scrape book data from Amazon URL
    async scrapeBook(url, categoryId) {
        try {
            console.log(`Scraping: ${url}`);

            const response = await axios.get(url, {
                headers: {
                    'User-Agent': this.getRandomUserAgent(),
                    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                    'Accept-Language': 'en-US,en;q=0.5',
                    'Accept-Encoding': 'gzip, deflate',
                    'Connection': 'keep-alive',
                    'Upgrade-Insecure-Requests': '1'
                },
                timeout: 10000
            });

            const $ = cheerio.load(response.data);

            // Generate unique book ID
            const bookId = this.generateBookId(url);

            // Extract book data
            const bookData = {
                book_id: bookId,
                category_id: categoryId,
                title: this.extractTitle($),
                author: this.extractAuthor($),
                description: this.extractDescription($),
                thumbnail: this.extractThumbnail($),
                price: this.extractPrice($),
                rating: this.extractRating($),
                review_count: this.extractReviewCount($),
                isbn: this.extractISBN($),
                publisher: this.extractPublisher($),
                publication_date: this.extractPublicationDate($),
                page_count: this.extractPageCount($),
                dimensions: this.extractDimensions($),
                language: this.extractLanguage($),
                amazon_url: url
            };

            console.log('Extracted data:', bookData.title);
            return bookData;

        } catch (error) {
            console.error(`Error scraping ${url}:`, error.message);
            return null;
        }
    }

    // Extract methods for different book attributes
    extractTitle($) {
        return $('#productTitle').text().trim() ||
            $('h1[data-automation-id="title"]').text().trim() ||
            $('h1.a-size-large').text().trim() ||
            'N/A';
    }

    extractAuthor($) {
        const authorSelectors = [
            '.author .contributorNameID',
            '.author a',
            '#bylineInfo .author .contributorNameID',
            '#bylineInfo .author a',
            '.a-row .author .contributorNameID'
        ];

        for (const selector of authorSelectors) {
            const author = $(selector).first().text().trim();
            if (author) return author;
        }
        return 'N/A';
    }

    extractDescription($) {
        const descSelectors = [
            '#feature-bullets ul',
            '#bookDescription_feature_div noscript',
            '#productDescription p',
            '.a-expander-content p'
        ];

        for (const selector of descSelectors) {
            const desc = $(selector).text().trim();
            if (desc && desc.length > 20) return desc;
        }
        return 'N/A';
    }

    extractThumbnail($) {
        const imgSelectors = [
            '#landingImage',
            '#imgBlkFront',
            '#ebooksImgBlkFront',
            '.a-dynamic-image'
        ];

        for (const selector of imgSelectors) {
            const src = $(selector).attr('src') || $(selector).attr('data-src');
            if (src) return src.startsWith('http') ? src : 'https:' + src;
        }
        return 'N/A';
    }

    extractPrice($) {
        const priceSelectors = [
            '.a-price-whole',
            '.a-price .a-offscreen',
            '#priceblock_dealprice',
            '#priceblock_ourprice',
            '.a-price-range .a-price .a-offscreen'
        ];

        for (const selector of priceSelectors) {
            const price = $(selector).first().text().trim();
            if (price) return price;
        }
        return 'N/A';
    }

    extractRating($) {
        const rating = $('.a-icon-alt').text().match(/(\d+\.?\d*) out of 5/);
        return rating ? rating[1] : 'N/A';
    }

    extractReviewCount($) {
        const reviewSelectors = [
            '#acrCustomerReviewText',
            '.a-size-base.a-link-normal'
        ];

        for (const selector of reviewSelectors) {
            const text = $(selector).text().trim();
            const match = text.match(/(\d+(?:,\d+)*)/);
            if (match) return match[1];
        }
        return 'N/A';
    }

    extractISBN($) {
        const detailsText = $('#detailBullets_feature_div, #detail_bullets_id').text();
        const isbnMatch = detailsText.match(/ISBN-13[:\s]*(\d{13})/i) ||
            detailsText.match(/ISBN-10[:\s]*(\d{10})/i);
        return isbnMatch ? isbnMatch[1] : 'N/A';
    }

    extractPublisher($) {
        const detailsText = $('#detailBullets_feature_div, #detail_bullets_id').text();
        const publisherMatch = detailsText.match(/Publisher[:\s]*([^;(]+)/i);
        return publisherMatch ? publisherMatch[1].trim() : 'N/A';
    }

    extractPublicationDate($) {
        const detailsText = $('#detailBullets_feature_div, #detail_bullets_id').text();
        const dateMatch = detailsText.match(/Publication[^:]*:[^(]*\(([^)]+)\)/i) ||
            detailsText.match(/(\w+ \d{1,2}, \d{4})/);
        return dateMatch ? dateMatch[1].trim() : 'N/A';
    }

    extractPageCount($) {
        const detailsText = $('#detailBullets_feature_div, #detail_bullets_id').text();
        const pageMatch = detailsText.match(/(\d+)\s*pages/i);
        return pageMatch ? pageMatch[1] : 'N/A';
    }

    extractDimensions($) {
        const detailsText = $('#detailBullets_feature_div, #detail_bullets_id').text();
        const dimMatch = detailsText.match(/Product Dimensions[:\s]*([^;]+)/i);
        return dimMatch ? dimMatch[1].trim() : 'N/A';
    }

    extractLanguage($) {
        const detailsText = $('#detailBullets_feature_div, #detail_bullets_id').text();
        const langMatch = detailsText.match(/Language[:\s]*([^;]+)/i);
        return langMatch ? langMatch[1].trim() : 'N/A';
    }

    // Save book data to database
    async saveBook(bookData) {
        return new Promise((resolve, reject) => {
            // First check if book exists
            const checkSQL = 'SELECT id FROM books WHERE book_id = ? OR amazon_url = ?';

            this.db.get(checkSQL, [bookData.book_id, bookData.amazon_url], (err, existingBook) => {
                if (err) {
                    console.error('Error checking existing book:', err.message);
                    reject(err);
                    return;
                }

                const insertSQL = `
                    INSERT OR REPLACE INTO books 
                    (book_id, category_id, title, author, description, thumbnail, price, rating, review_count, 
                     isbn, publisher, publication_date, page_count, dimensions, language, amazon_url, updated_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
                `;

                const values = [
                    bookData.book_id,
                    bookData.category_id,
                    bookData.title,
                    bookData.author,
                    bookData.description,
                    bookData.thumbnail,
                    bookData.price,
                    bookData.rating,
                    bookData.review_count,
                    bookData.isbn,
                    bookData.publisher,
                    bookData.publication_date,
                    bookData.page_count,
                    bookData.dimensions,
                    bookData.language,
                    bookData.amazon_url
                ];

                this.db.run(insertSQL, values, function (err) {
                    if (err) {
                        console.error('Error saving book:', err.message);
                        reject(err);
                    } else {
                        if (existingBook) {
                            console.log(`📝 Book updated: ${bookData.book_id} (${bookData.title})`);
                        } else {
                            console.log(`✅ Book saved: ${bookData.book_id} (${bookData.title})`);
                        }
                        resolve(this.lastID);
                    }
                });
            });
        });
    }

    // Scrape multiple URLs with delay
    async scrapeMultipleBooks(urls, categoryId, delay = 2000) {
        console.log(`Starting to scrape ${urls.length} books for category: ${categoryId}...`);

        for (let i = 0; i < urls.length; i++) {
            const url = urls[i];
            console.log(`\n[${i + 1}/${urls.length}] Processing: ${url}`);

            try {
                const bookData = await this.scrapeBook(url, categoryId);
                if (bookData) {
                    await this.saveBook(bookData);
                } else {
                    console.log('✗ Failed to scrape book data');
                }
            } catch (error) {
                console.error('Error processing book:', error.message);
            }

            // Add delay between requests to avoid rate limiting
            if (i < urls.length - 1) {
                console.log(`Waiting ${delay}ms before next request...`);
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }

        console.log('\n🎉 Scraping completed!');
    }    // Get all books from database
    async getAllBooks() {
        return new Promise((resolve, reject) => {
            this.db.all('SELECT * FROM books ORDER BY updated_at DESC', (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    // Get books by category
    async getBooksByCategory(categoryId) {
        return new Promise((resolve, reject) => {
            this.db.all('SELECT * FROM books WHERE category_id = ? ORDER BY updated_at DESC', [categoryId], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    // Get all categories
    async getCategories() {
        return new Promise((resolve, reject) => {
            this.db.all('SELECT DISTINCT category_id, COUNT(*) as book_count FROM books GROUP BY category_id ORDER BY category_id', (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    // Get book count
    async getBookCount() {
        return new Promise((resolve, reject) => {
            this.db.get('SELECT COUNT(*) as count FROM books', (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row.count);
                }
            });
        });
    }

    // Close database connection
    close() {
        if (this.db) {
            this.db.close((err) => {
                if (err) {
                    console.error('Error closing database:', err.message);
                } else {
                    console.log('Database connection closed.');
                }
            });
        }
    }
}

// Export for use in other files
module.exports = AmazonBookScraper;

// Example usage if running this file directly
if (require.main === module) {
    const scraper = new AmazonBookScraper();

    // Example Amazon book URLs - replace with your actual URLs
    const bookUrls = [
        'https://www.amazon.com/dp/0321751043',  // Clean Code
        'https://www.amazon.com/dp/0132350882',  // Clean Architecture
        // Add more URLs here
    ];

    // Start scraping
    scraper.scrapeMultipleBooks(bookUrls, 3000)
        .then(async () => {
            // Display results
            console.log('\n📚 Books in database:');
            const books = await scraper.getAllBooks();
            books.forEach((book, index) => {
                console.log(`${index + 1}. ${book.title} by ${book.author}`);
            });
        })
        .catch(error => {
            console.error('Scraping failed:', error);
        })
        .finally(() => {
            scraper.close();
        });
}
