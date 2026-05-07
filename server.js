const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// In-Memory Storage für Deals
let allDeals = [];

// User-Agent um Scraping zu verbessern
const headers = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
};

// ==================== SCRAPER FUNKTIONEN ====================

// Amazon Scraper
async function scrapeAmazon(query) {
  try {
    const url = `https://www.amazon.de/s?k=${encodeURIComponent(query)}`;
    const { data } = await axios.get(url, { headers, timeout: 5000 });
    const $ = cheerio.load(data);
    const deals = [];

    $('[data-component-type="s-search-result"]').slice(0, 5).each((i, el) => {
      const title = $(el).find('h2 a span').text().trim();
      const priceStr = $(el).find('.a-price-whole').text().trim();
      const price = priceStr.replace(/[^0-9,]/g, '').replace(',', '.');
      const link = 'https://amazon.de' + $(el).find('h2 a').attr('href');
      const rating = $(el).find('.a-star-small span').text().trim();

      if (title && price) {
        deals.push({
          source: 'Amazon',
          title,
          price: price || 'N/A',
          originalPrice: price,
          discount: '0%',
          rating: rating || 'Keine Bewertung',
          link,
          timestamp: new Date().toISOString()
        });
      }
    });

    return deals;
  } catch (error) {
    console.error('Amazon Scraping Error:', error.message);
    return [];
  }
}

// eBay Scraper
async function scrapeEbay(query) {
  try {
    const url = `https://www.ebay.de/sch/i.html?_nkw=${encodeURIComponent(query)}`;
    const { data } = await axios.get(url, { headers, timeout: 5000 });
    const $ = cheerio.load(data);
    const deals = [];

    $('.s-item').slice(0, 5).each((i, el) => {
      const title = $(el).find('.s-item__title').text().trim();
      const priceStr = $(el).find('.s-item__price').text().trim();
      const price = priceStr.replace(/[^0-9,]/g, '').replace(',', '.');
      const link = $(el).find('.s-item__link').attr('href');

      if (title && price && link) {
        deals.push({
          source: 'eBay',
          title,
          price: price || 'N/A',
          originalPrice: price,
          discount: '0%',
          rating: 'Nicht verfügbar',
          link,
          timestamp: new Date().toISOString()
        });
      }
    });

    return deals;
  } catch (error) {
    console.error('eBay Scraping Error:', error.message);
    return [];
  }
}

// Alternate Scraper
async function scrapeAlternate(query) {
  try {
    const url = `https://www.alternate.de/search?searchtext=${encodeURIComponent(query)}`;
    const { data } = await axios.get(url, { headers, timeout: 5000 });
    const $ = cheerio.load(data);
    const deals = [];

    $('.productbox').slice(0, 5).each((i, el) => {
      const title = $(el).find('.productname').text().trim();
      const priceStr = $(el).find('.pricetag').text().trim();
      const price = priceStr.replace(/[^0-9,]/g, '').replace(',', '.');
      const link = $(el).find('a').attr('href');

      if (title && price) {
        deals.push({
          source: 'Alternate',
          title,
          price: price || 'N/A',
          originalPrice: price,
          discount: '0%',
          rating: 'N/A',
          link: link ? `https://alternate.de${link}` : '#',
          timestamp: new Date().toISOString()
        });
      }
    });

    return deals;
  } catch (error) {
    console.error('Alternate Scraping Error:', error.message);
    return [];
  }
}

// ==================== API ROUTES ====================

// Search Route
app.get('/api/search', async (req, res) => {
  const query = req.query.query;

  if (!query) {
    return res.status(400).json({ error: 'Query parameter required' });
  }

  try {
    console.log(`🔍 Searching for: ${query}`);

    // Parallel scraping
    const [amazonDeals, ebayDeals, alternateDeals] = await Promise.all([
      scrapeAmazon(query),
      scrapeEbay(query),
      scrapeAlternate(query)
    ]);

    allDeals = [...amazonDeals, ...ebayDeals, ...alternateDeals];

    res.json({
      query,
      total: allDeals.length,
      deals: allDeals.sort((a, b) => parseFloat(a.price) - parseFloat(b.price))
    });
  } catch (error) {
    res.status(500).json({ error: 'Search failed', message: error.message });
  }
});

// Get all deals
app.get('/api/deals', (req, res) => {
  res.json({
    total: allDeals.length,
    deals: allDeals
  });
});

// Filter deals
app.get('/api/deals/filter', (req, res) => {
  const { source, minPrice, maxPrice } = req.query;
  let filtered = allDeals;

  if (source) {
    filtered = filtered.filter(deal => deal.source === source);
  }

  if (minPrice) {
    filtered = filtered.filter(deal => parseFloat(deal.price) >= parseFloat(minPrice));
  }

  if (maxPrice) {
    filtered = filtered.filter(deal => parseFloat(deal.price) <= parseFloat(maxPrice));
  }

  res.json({
    total: filtered.length,
    deals: filtered
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`\n🚀 Deal Finder Server läuft auf http://localhost:${PORT}`);
  console.log(`📡 API verfügbar unter http://localhost:${PORT}/api/search?query=Laptop`);
});
