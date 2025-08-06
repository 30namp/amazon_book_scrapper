# Amazon Book Scraper - Updated Features 🎉

## New Features Added

### 1. ⭐ Category-Based Organization

- Each book now has a `categoryId` (e.g., "programming", "fiction", "business")
- Books are organized by categories in the database
- Unique book IDs generated automatically

### 2. ⭐ Command Line Category Support + Interactive URL Extraction

```cmd
# Now you MUST provide a category when scraping
npm run scrape programming
npm run scrape fiction
node scraper.js business
```

**🆕 NEW! Interactive URL Extraction:**
When you run the scraper, it will now:

1. Check if you have existing URLs in `urls.js`
2. Give you the choice to either use existing URLs OR paste new text
3. Extract URLs from your pasted text automatically
4. Start scraping immediately

**Example workflow:**

```cmd
npm run scrape fiction
# Choose option 2 and paste:
# "Here are great books:
# https://www.amazon.com/book1/dp/123456789
# https://www.amazon.com/book2/dp/987654321"
# → Automatically extracts and scrapes!
```

### 3. ⭐ Database Management

```cmd
npm run clear           # Clear entire database
npm run refresh         # Same as clear
npm run stats           # Show database statistics
```

### 4. ⭐ Enhanced Data Storage

- **Unique Book IDs**: Each book gets a unique ID (e.g., `book_0132350882`)
- **Category Organization**: Books grouped by category
- **Overwrite Protection**: Existing books are updated, not duplicated
- **Timestamps**: Both `scraped_at` and `updated_at` tracking

### 5. ⭐ Advanced Viewing Options

```cmd
npm run view                    # Database overview + categories
npm run category programming    # Books in specific category
npm run search "clean code"     # Search across all fields
npm run count                   # Total book count
npm run export                  # Export to CSV
```

## Database Schema

```sql
CREATE TABLE books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    book_id TEXT UNIQUE NOT NULL,          -- e.g., "book_0132350882"
    category_id TEXT NOT NULL,             -- e.g., "programming"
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
);
```

## Complete Command Reference

### URL Extraction

```cmd
npm run extract                    # Interactive URL extractor
node simple-extract.js             # Simple file-based extractor
```

### Scraping (Category Required!)

```cmd
npm run scrape programming         # Scrape as "programming" category
npm run scrape fiction            # Scrape as "fiction" category
node scraper.js business          # Scrape as "business" category
```

### Database Management

```cmd
npm run clear                      # Clear entire database
npm run stats                      # Show database statistics
node database-manager.js clear    # Clear database
node database-manager.js stats    # Show stats
node database-manager.js delete programming  # Delete category
node database-manager.js export fiction     # Export category to CSV
```

### Viewing Data

```cmd
npm run view                       # Database overview
npm run category programming       # Books in category
npm run search "javascript"        # Search books
npm run count                      # Total count
npm run export                     # Export all to CSV
```

## Example Workflow

### Option 1: All-in-One Scraping 🆕

```cmd
npm run scrape programming
# Choose option 2, paste your text with Amazon links
# URLs are extracted and scraped automatically!
```

### Option 2: Traditional Two-Step Process

1. **Extract URLs from text:**

   ```cmd
   npm run extract
   # Paste your text with Amazon links
   ```

2. **Scrape books with category:**
   ```cmd
   npm run scrape programming
   # Choose option 1 to use existing URLs
   ```

### Option 3: View and Manage Data

```cmd
npm run view
npm run category programming
npm run stats
npm run export
```

## Key Benefits

✅ **Organized by Category** - Easy to manage different book types  
✅ **No Duplicates** - Books are updated if they already exist  
✅ **Unique IDs** - Each book has a consistent unique identifier  
✅ **Easy Management** - Clear, stats, and category-specific operations  
✅ **Enhanced Search** - Search by title, author, description, OR category  
✅ **Flexible Export** - Export all books or specific categories

## Breaking Changes

⚠️ **IMPORTANT**: You now MUST provide a category ID when scraping:

```cmd
# OLD (won't work anymore):
npm run scrape

# NEW (required):
npm run scrape programming
```

The database schema has been updated, so existing databases will be automatically migrated when you run the scraper.
