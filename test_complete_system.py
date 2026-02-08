import sys
import os
import requests
import json

# Add the backend directory to Python path
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from recommender.engine import RecommendationEngine
from scraper.amazon_scraper import AmazonScraper
from scraper.flipkart_scraper import FlipkartScraper

def test_ai_engine():
    print("🧠 Testing AI Recommendation Engine...")
    engine = RecommendationEngine()
    print(f"✅ Loaded {len(engine.phones)} phones")
    
    # Test different preference scenarios
    test_scenarios = [
        {
            'name': 'Budget Gaming',
            'preferences': {
                'priceMin': 15000,
                'priceMax': 35000,
                'brands': 'Xiaomi,Realme',
                'weights': {'battery': 30, 'camera': 20, 'performance': 40, 'display': 10}
            }
        },
        {
            'name': 'Premium Camera',
            'preferences': {
                'priceMin': 50000,
                'priceMax': 100000,
                'brands': 'Samsung,Apple,Google',
                'weights': {'battery': 20, 'camera': 50, 'performance': 20, 'display': 10}
            }
        }
    ]
    
    for scenario in test_scenarios:
        print(f"\n📱 Testing: {scenario['name']}")
        recommendations = engine.get_recommendations(scenario['preferences'])
        print(f"✅ Generated {len(recommendations)} recommendations")
        
        for phone in recommendations[:2]:
            print(f"   📲 {phone['name']} - Score: {phone['score']} - Match: {phone['match_percentage']}%")

def test_scrapers():
    print("\n🛒 Testing Web Scrapers...")
    
    amazon_scraper = AmazonScraper()
    flipkart_scraper = FlipkartScraper()
    
    # Test Amazon
    amazon_phones = amazon_scraper.search_phones("samsung", 3)
    print(f"✅ Amazon: Found {len(amazon_phones)} phones")
    for phone in amazon_phones:
        print(f"   📦 {phone['name']} - ₹{phone['price']}")
    
    # Test Flipkart
    flipkart_phones = flipkart_scraper.search_phones("oneplus", 3)
    print(f"✅ Flipkart: Found {len(flipkart_phones)} phones")
    for phone in flipkart_phones:
        print(f"   📦 {phone['name']} - ₹{phone['price']}")

def test_apis():
    print("\n🌐 Testing Backend APIs...")
    base_url = "http://localhost:5000/api"
    
    try:
        # Test health endpoint
        response = requests.get(f"{base_url}/health")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Health check: {data['message']}")
        
        # Test phones endpoint
        response = requests.get(f"{base_url}/phones")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Phones API: {data['count']} phones available")
        
        # Test scraping endpoint
        response = requests.get(f"{base_url}/scrape/amazon?q=samsung&limit=2")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Amazon scraping: {data['count']} phones found")
        
        # Test stats endpoint
        response = requests.get(f"{base_url}/stats")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Stats: {data['stats']['total_phones']} total phones in system")
            
    except Exception as e:
        print(f"❌ API tests failed - make sure backend is running: {e}")

if __name__ == '__main__':
    print("🚀 COMPLETE SYSTEM TEST")
    print("=" * 50)
    
    test_ai_engine()
    test_scrapers()
    test_apis()
    
    print("\n" + "=" * 50)
    print("🎉 ALL TESTS COMPLETED!")
    print("\n📋 Next steps:")
    print("1. Start backend: cd backend && python app.py")
    print("2. Open http://localhost:5000 in browser")
    print("3. Test the complete user journey")
    print("4. Try scraping APIs: http://localhost:5000/api/scrape/amazon?q=iphone")