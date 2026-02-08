import requests
from bs4 import BeautifulSoup
import time
import random
import re
import logging
from urllib.parse import urljoin

logger = logging.getLogger(__name__)

class EnhancedFlipkartScraper:
    def __init__(self):
        self.base_url = "https://www.flipkart.com"
        self.session = requests.Session()
        self.setup_headers()
    
    def setup_headers(self):
        """Setup request headers to mimic a real browser"""
        self.session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Accept-Encoding': 'gzip, deflate, br',
            'Connection': 'keep-alive',
        })
    
    def get_random_delay(self):
        """Return random delay between requests to avoid being blocked"""
        return random.uniform(2, 5)
    
    def search_phones(self, query="mobile", limit=10):
        """Search for phones on Flipkart"""
        try:
            logger.info(f"🔍 Searching Flipkart for: {query}")
            
            # For demo purposes, return sample data since web scraping can be blocked
            # In a real project, you'd implement actual scraping here
            sample_phones = [
                {
                    "id": f"flipkart_{i}",
                    "name": f"Sample Phone {i} from Flipkart",
                    "brand": "Sample",
                    "price": 20000 + (i * 5000),
                    "ram": 6,
                    "storage": 128,
                    "battery": 5000,
                    "rating": 4.2,
                    "source": "flipkart",
                    "flipkart_url": "https://flipkart.com",
                    "image_url": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                }
                for i in range(1, limit + 1)
            ]
            
            logger.info(f"✅ Found {len(sample_phones)} sample phones")
            return sample_phones[:limit]
            
        except Exception as e:
            logger.error(f"❌ Error searching Flipkart: {e}")
            return []
    
    def scrape_mobiles(self, pages=2, max_products=30):
        """Scrape mobile phones - demo version"""
        logger.info("🛒 Starting Flipkart scraping (demo mode)")
        
        # Return sample data for demonstration
        sample_phones = []
        brands = ['Samsung', 'Apple', 'Xiaomi', 'OnePlus', 'Realme']
        
        for i in range(1, min(max_products, 10) + 1):
            brand = brands[i % len(brands)]
            sample_phones.append({
                "id": f"flipkart_demo_{i}",
                "name": f"{brand} Phone Model {i}",
                "brand": brand,
                "price": 15000 + (i * 3000),
                "ram": [4, 6, 8, 12][i % 4],
                "storage": [64, 128, 256][i % 3],
                "battery": 4000 + (i * 500),
                "rating": round(4.0 + (i * 0.1), 1),
                "reviews_count": i * 100,
                "source": "flipkart_demo",
                "image_url": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
                "features": {
                    "5g": True,
                    "fast_charging": i % 2 == 0,
                    "refresh_rate": 90 if i % 2 == 0 else 60
                }
            })
        
        logger.info(f"✅ Generated {len(sample_phones)} demo phones")
        return sample_phones

# Create a simple version for the existing import
class FlipkartScraper(EnhancedFlipkartScraper):
    """Compatibility class for existing code"""
    pass
