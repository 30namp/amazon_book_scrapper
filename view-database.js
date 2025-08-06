// view-database.js - Utility to view scraped book data

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class DatabaseViewer {
    constructor() {
        const dbPath = path.join(__dirname, 'books.db');
        this.db = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY, (err) => {
            if (err) {
                console.error('Error opening database:', err.message);
                console.log('Make sure you have run the scraper first to create the database.');
                process.exit(1);
            }
        });
    }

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

    async searchBooks(query) {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT * FROM books 
                WHERE title LIKE ? OR author LIKE ? OR description LIKE ? OR category_id LIKE ?
                ORDER BY updated_at DESC
            `;
            const searchTerm = `%${query}%`;

            this.db.all(sql, [searchTerm, searchTerm, searchTerm, searchTerm], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    formatBook(book, index) {
        console.log(`\n📖 Book #${index + 1}`);
        console.log('='.repeat(50));
        console.log(`Book ID: ${book.book_id || 'N/A'}`);
        console.log(`Category: ${book.category_id || 'N/A'}`);
        console.log(`Title: ${book.title}`);
        console.log(`Author: ${book.author}`);
        console.log(`Price: ${book.price}`);
        console.log(`Rating: ${book.rating} (${book.review_count} reviews)`);
        console.log(`ISBN: ${book.isbn}`);
        console.log(`Publisher: ${book.publisher}`);
        console.log(`Publication Date: ${book.publication_date}`);
        console.log(`Pages: ${book.page_count}`);
        console.log(`Language: ${book.language}`);
        console.log(`Amazon URL: ${book.amazon_url}`);
        console.log(`Scraped: ${book.scraped_at}`);
        console.log(`Updated: ${book.updated_at || book.scraped_at}`);
        console.log(`Language: ${book.language}`);
        console.log(`Amazon URL: ${book.amazon_url}`);
        console.log(`Scraped: ${book.scraped_at}`);

        if (book.description && book.description !== 'N/A') {
            console.log(`\nDescription: ${book.description.substring(0, 200)}${book.description.length > 200 ? '...' : ''}`);
        }
    }

    async displayAllBooks() {
        try {
            const count = await this.getBookCount();
            console.log(`\n📚 Total books in database: ${count}\n`);

            if (count === 0) {
                console.log('No books found. Run the scraper first to populate the database.');
                return;
            }

            const books = await this.getAllBooks();
            books.forEach((book, index) => {
                this.formatBook(book, index);
            });

        } catch (error) {
            console.error('Error displaying books:', error.message);
        }
    }

    async exportToCSV(filename = 'books.csv') {
        try {
            const books = await this.getAllBooks();
            if (books.length === 0) {
                console.log('No books to export.');
                return;
            }

            const fs = require('fs');
            const headers = [
                'id', 'title', 'author', 'description', 'thumbnail', 'price',
                'rating', 'review_count', 'isbn', 'publisher', 'publication_date',
                'page_count', 'dimensions', 'language', 'amazon_url', 'scraped_at'
            ];

            let csvContent = headers.join(',') + '\n';

            books.forEach(book => {
                const row = headers.map(header => {
                    let value = book[header] || '';
                    // Escape quotes and wrap in quotes if contains comma
                    value = value.toString().replace(/"/g, '""');
                    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
                        value = `"${value}"`;
                    }
                    return value;
                });
                csvContent += row.join(',') + '\n';
            });

            fs.writeFileSync(filename, csvContent);
            console.log(`\n✅ Exported ${books.length} books to ${filename}`);

        } catch (error) {
            console.error('Error exporting to CSV:', error.message);
        }
    }

    close() {
        if (this.db) {
            this.db.close();
        }
    }
}

// Command line interface
async function main() {
    const viewer = new DatabaseViewer();
    const args = process.argv.slice(2);

    try {
        if (args.length === 0) {
            // No arguments - display stats and recent books
            const count = await viewer.getBookCount();
            const categories = await viewer.getCategories();

            console.log('\n📊 Database Overview');
            console.log('='.repeat(40));
            console.log(`Total books: ${count}`);
            console.log(`Total categories: ${categories.length}`);

            if (categories.length > 0) {
                console.log('\n📁 Categories:');
                categories.forEach(cat => {
                    console.log(`  • ${cat.category_id}: ${cat.book_count} books`);
                });
            }

            // Show recent books
            if (count > 0) {
                console.log('\n📚 Recent books (last 10):');
                const books = await viewer.getAllBooks();
                books.slice(0, 10).forEach((book, index) => {
                    console.log(`${index + 1}. "${book.title}" by ${book.author} [${book.category_id}]`);
                });
            }

        } else if (args[0] === 'category') {
            // Show books in specific category
            if (args.length < 2) {
                console.log('Usage: node view-database.js category [categoryId]');
                return;
            }
            const categoryId = args[1];
            const books = await viewer.getBooksByCategory(categoryId);

            console.log(`\n📚 Books in "${categoryId}" category (${books.length} books):`);
            console.log('='.repeat(60));

            if (books.length === 0) {
                console.log('No books found in this category.');
            } else {
                books.forEach((book, index) => {
                    viewer.formatBook(book, index);
                });
            }

        } else if (args[0] === 'export') {
            // Export to CSV
            const filename = args[1] || 'books.csv';
            await viewer.exportToCSV(filename);
        } else if (args[0] === 'search') {
            // Search books
            if (args.length < 2) {
                console.log('Usage: node view-database.js search "search term"');
                return;
            }
            const query = args.slice(1).join(' ');
            console.log(`🔍 Searching for: "${query}"`);

            const books = await viewer.searchBooks(query);
            console.log(`\nFound ${books.length} matching books:`);

            books.forEach((book, index) => {
                viewer.formatBook(book, index);
            });
        } else if (args[0] === 'count') {
            // Just show count
            const count = await viewer.getBookCount();
            console.log(`📚 Total books in database: ${count}`);
        } else {
            console.log('Available commands:');
            console.log('  node view-database.js                    - Show database overview');
            console.log('  node view-database.js count              - Show book count');
            console.log('  node view-database.js category [id]      - Show books in category');
            console.log('  node view-database.js search "term"      - Search books');
            console.log('  node view-database.js export [filename]  - Export to CSV');
        }
    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        viewer.close();
    }
} if (require.main === module) {
    main();
}
