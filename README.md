# Amazon Book Scraper

A Node.js application that scrapes Amazon book data and stores it in a SQLite database.

## Features

- ✅ Scrapes comprehensive book data from Amazon
- ✅ **Auto-extracts URLs from pasted text** - No manual array creation needed!
- ✅ Extracts: title, author, description, thumbnail, price, rating, reviews, ISBN, publisher, etc.
- ✅ Stores data in SQLite database
- ✅ Handles rate limiting with configurable delays
- ✅ Robust error handling and retry logic
- ✅ Export data to CSV format
- ✅ Search functionality
- ✅ Easy-to-use command line interface

## Installation

1. Make sure you have Node.js installed (version 14 or higher)
2. Install dependencies:
   ```cmd
   npm install
   ```

## Setup - Easy URL Extraction! 🎉

You don't need to manually create arrays! Just paste text containing Amazon links.

### Method 1: Interactive Extractor (Recommended)

```cmd
npm run extract
```

This will prompt you to paste your text, then automatically extract and save all Amazon book URLs.

### Method 2: Simple File Edit

1. Edit `simple-extract.js`
2. Paste your text in the `textWithLinks` variable
3. Run: `node simple-extract.js`

### Method 3: Direct Paste in urls.js

1. Open `urls.js`
2. Paste your text in the `textWithLinks` variable
3. URLs are automatically extracted when you run the scraper

**Example text you can paste:**

```
Check out these programming books:
https://www.amazon.com/Clean-Code-Handbook-Software-Craftsmanship/dp/0132350882
Here's another great one: https://www.amazon.co.uk/Design-Patterns-Elements-Reusable-Object-Oriented/dp/0201633612
And don't miss: https://www.amazon.com/Effective-Java-Joshua-Bloch/dp/0134685991
```

## Usage

### Extract URLs from Text

```cmd
npm run extract
```

### Start Scraping

```cmd
npm run scrape
```

or

```cmd
npm start
```

### View All Books

```cmd
npm run view
```

### Search Books

```cmd
npm run search "search term"
```

### Export to CSV

```cmd
npm run export
```

### Check Book Count

```cmd
npm run count
```

## Data Fields Extracted

The scraper extracts the following information for each book:

- **Title** - Book title
- **Author** - Author name(s)
- **Description** - Book description/summary
- **Thumbnail** - Cover image URL
- **Price** - Current price
- **Rating** - Average rating (out of 5)
- **Review Count** - Number of reviews
- **ISBN** - ISBN-10 or ISBN-13
- **Publisher** - Publishing company
- **Publication Date** - Date published
- **Page Count** - Number of pages
- **Dimensions** - Physical dimensions
- **Language** - Book language
- **Amazon URL** - Original Amazon link
- **Scraped At** - Timestamp when scraped

## Database

The SQLite database (`books.db`) is automatically created in the project directory. You can view it with any SQLite browser or use the provided viewing scripts.

## Rate Limiting

The scraper includes a 3-second delay between requests by default to respect Amazon's servers and avoid being blocked. You can adjust this in the `scraper.js` file.

## Troubleshooting

### Common Issues:

1. **No data extracted**: Amazon may have changed their HTML structure. The scraper uses multiple selectors to handle different page layouts.

2. **Rate limiting/Blocked**: If you get blocked, try:

   - Increasing the delay between requests
   - Using a VPN
   - Reducing the number of concurrent requests

3. **Database errors**: Make sure you have write permissions in the project directory.

### Error Codes:

- If you see connection timeouts, the delay between requests might be too low
- If you get 403/404 errors, the URLs might be invalid or region-restricted

## File Structure

```
amazon-scrapper/
├── index.js           # Main scraper class
├── scraper.js         # Main execution script
├── urls.js            # Your Amazon book URLs
├── view-database.js   # Database viewing utility
├── package.json       # Project configuration
├── books.db          # SQLite database (created automatically)
└── README.md         # This file
```

## Example Output

```
🚀 Starting Amazon Book Scraper...

📝 Found 3 URLs to scrape

[1/3] Processing: https://www.amazon.com/dp/0132350882
Scraping: https://www.amazon.com/dp/0132350882
Extracted data: Clean Code: A Handbook of Agile Software Craftsmanship
Book saved with ID: 1
✓ Successfully saved to database
Waiting 3000ms before next request...

📊 Scraping Summary:
==================================================
Total books in database: 3

📚 Recently scraped books:
1. "Clean Code: A Handbook of Agile Software Craftsmanship" by Robert C. Martin
   Price: $29.99 | Rating: 4.5 | Reviews: 2,847

✅ Scraping completed! Data saved to: books.db
```

## Legal Notice

This tool is for educational purposes only. Make sure to:

- Respect Amazon's Terms of Service
- Don't overload their servers with too many requests
- Use reasonable delays between requests
- Consider Amazon's robots.txt file
- Use scraped data responsibly

## License

ISC License - feel free to modify and use as needed.
