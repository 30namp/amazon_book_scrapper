// database-manager.js - Database management utilities

const AmazonBookScraper = require('./index');

class DatabaseManager {
    constructor() {
        this.scraper = new AmazonBookScraper();
    }

    async clearDatabase() {
        try {
            console.log('🗑️  Clearing database...');
            await this.scraper.clearDatabase();
            console.log('✅ Database cleared successfully!');
        } catch (error) {
            console.error('❌ Error clearing database:', error.message);
        }
    }

    async showStats() {
        try {
            const totalBooks = await this.scraper.getBookCount();
            const categories = await this.scraper.getCategories();

            console.log('\n📊 Database Statistics');
            console.log('='.repeat(40));
            console.log(`Total books: ${totalBooks}`);
            console.log(`Total categories: ${categories.length}`);

            if (categories.length > 0) {
                console.log('\n📁 Categories:');
                categories.forEach(cat => {
                    console.log(`  • ${cat.category_id}: ${cat.book_count} books`);
                });
            }
        } catch (error) {
            console.error('❌ Error getting stats:', error.message);
        }
    }

    async showBooksByCategory(categoryId) {
        try {
            const books = await this.scraper.getBooksByCategory(categoryId);
            console.log(`\n📚 Books in "${categoryId}" category (${books.length} books):`);
            console.log('='.repeat(60));

            if (books.length === 0) {
                console.log('No books found in this category.');
                return;
            }

            books.forEach((book, index) => {
                console.log(`${index + 1}. "${book.title}" by ${book.author}`);
                console.log(`   ID: ${book.book_id}`);
                console.log(`   Price: ${book.price} | Rating: ${book.rating} | Reviews: ${book.review_count}`);
                console.log(`   Updated: ${book.updated_at}`);
                console.log('');
            });
        } catch (error) {
            console.error('❌ Error getting books:', error.message);
        }
    }

    async deleteCategory(categoryId) {
        try {
            console.log(`🗑️  Deleting all books in category "${categoryId}"...`);

            return new Promise((resolve, reject) => {
                this.scraper.db.run('DELETE FROM books WHERE category_id = ?', [categoryId], function (err) {
                    if (err) {
                        console.error('❌ Error deleting category:', err.message);
                        reject(err);
                    } else {
                        console.log(`✅ Deleted ${this.changes} books from category "${categoryId}"`);
                        resolve(this.changes);
                    }
                });
            });
        } catch (error) {
            console.error('❌ Error deleting category:', error.message);
        }
    }

    async exportCategory(categoryId, filename) {
        try {
            const books = await this.scraper.getBooksByCategory(categoryId);

            if (books.length === 0) {
                console.log(`No books found in category "${categoryId}"`);
                return;
            }

            const fs = require('fs');
            const headers = [
                'book_id', 'category_id', 'title', 'author', 'description', 'thumbnail', 'price',
                'rating', 'review_count', 'isbn', 'publisher', 'publication_date',
                'page_count', 'dimensions', 'language', 'amazon_url', 'scraped_at', 'updated_at'
            ];

            let csvContent = headers.join(',') + '\n';

            books.forEach(book => {
                const row = headers.map(header => {
                    let value = book[header] || '';
                    value = value.toString().replace(/"/g, '""');
                    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
                        value = `"${value}"`;
                    }
                    return value;
                });
                csvContent += row.join(',') + '\n';
            });

            const outputFile = filename || `${categoryId}_books.csv`;
            fs.writeFileSync(outputFile, csvContent);
            console.log(`✅ Exported ${books.length} books from "${categoryId}" to ${outputFile}`);

        } catch (error) {
            console.error('❌ Error exporting category:', error.message);
        }
    }

    close() {
        this.scraper.close();
    }
}

// Command line interface
async function main() {
    const manager = new DatabaseManager();
    const args = process.argv.slice(2);

    try {
        if (args.length === 0) {
            console.log('📖 Database Manager Commands:');
            console.log('  node database-manager.js clear          - Clear entire database');
            console.log('  node database-manager.js stats          - Show database statistics');
            console.log('  node database-manager.js list [category] - List books in category');
            console.log('  node database-manager.js delete [category] - Delete category');
            console.log('  node database-manager.js export [category] [filename] - Export category to CSV');
            console.log('\nAlternatively, use npm scripts:');
            console.log('  npm run clear           - Clear database');
            console.log('  npm run stats           - Show stats');
            return;
        }

        const command = args[0];

        switch (command) {
            case 'clear':
            case 'refresh':
                await manager.clearDatabase();
                break;

            case 'stats':
                await manager.showStats();
                break;

            case 'list':
                if (args.length < 2) {
                    console.log('❌ Category ID required. Usage: node database-manager.js list [categoryId]');
                    return;
                }
                await manager.showBooksByCategory(args[1]);
                break;

            case 'delete':
                if (args.length < 2) {
                    console.log('❌ Category ID required. Usage: node database-manager.js delete [categoryId]');
                    return;
                }
                await manager.deleteCategory(args[1]);
                break;

            case 'export':
                if (args.length < 2) {
                    console.log('❌ Category ID required. Usage: node database-manager.js export [categoryId] [filename]');
                    return;
                }
                await manager.exportCategory(args[1], args[2]);
                break;

            default:
                console.log(`❌ Unknown command: ${command}`);
                console.log('Use: node database-manager.js (without arguments) to see available commands');
        }

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        manager.close();
    }
}

if (require.main === module) {
    main();
}

module.exports = DatabaseManager;
