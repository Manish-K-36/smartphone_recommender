import requests
import logging

logger = logging.getLogger(__name__)

class AmazonScraper:
    def __init__(self):
        self.session = requests.Session()
        self.setup_headers()
    
    def setup_headers(self):
        """Setup request headers"""
        self.session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        })
    
    def search_phones(self, query="smartphone", limit=10):
        """Search for phones on Amazon - demo version"""
        try:
            logger.info(f"🔍 Searching Amazon for: {query}")
            
            # Return sample data for demonstration
            sample_phones = [
                {
                    "id": f"amazon_{i}",
                    "name": f"Sample Phone {i} from Amazon",
                    "brand": "Sample",
                    "price": 25000 + (i * 6000),
                    "ram": 8,
                    "storage": 128,
                    "battery": 4500,
                    "rating": 4.3,
                    "source": "amazon",
                    "amazon_url": "https://amazon.in",
                    "image_url": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                }
                for i in range(1, limit + 1)
            ]
            
            logger.info(f"✅ Found {len(sample_phones)} sample phones from Amazon")
            return sample_phones[:limit]
            
        except Exception as e:
            logger.error(f"❌ Error searching Amazon: {e}")
            return []