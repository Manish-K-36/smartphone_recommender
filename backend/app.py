from flask import Flask, request, jsonify, send_from_directory
import os
import sys
import logging
import json

# Add backend directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from recommender.engine import RecommendationEngine
from scraper.amazon_scraper import AmazonScraper
from scraper.enhanced_flipkart_scraper import EnhancedFlipkartScraper, FlipkartScraper
from scraper.csv_parser import CSVParser
from utils.database_manager import DatabaseManager

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__, 
            static_folder='../frontend',
            template_folder='../frontend')

# Initialize components
recommendation_engine = RecommendationEngine()
amazon_scraper = AmazonScraper()
flipkart_scraper = FlipkartScraper()
db_manager = DatabaseManager()

# Enable CORS
@app.after_request
def after_request(response):
    response.headers.add('Access-Control-Allow-Origin', '*')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
    response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
    return response

# Serve frontend static files
@app.route('/')
def serve_index():
    return send_from_directory(app.template_folder, 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory(app.template_folder, path)

# API Routes
@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        "status": "healthy", 
        "message": "AI Smartphone Recommender API is running",
        "version": "1.0.0",
        "phones_count": len(recommendation_engine.phones),
        "features": ["AI Recommendations", "Web Scraping", "Phone Comparison", "Real-time Data"]
    })

@app.route('/api/recommend', methods=['POST'])
def get_recommendations():
    try:
        user_preferences = request.get_json()
        logger.info(f"📱 Received preferences for AI recommendation")
        
        # Get recommendations from engine
        recommendations = recommendation_engine.get_recommendations(user_preferences)
        
        logger.info(f"✅ Generated {len(recommendations)} AI-powered recommendations")
        
        return jsonify({
            'success': True,
            'recommendations': recommendations,
            'count': len(recommendations),
            'message': f'AI found {len(recommendations)} phones matching your preferences'
        })
    
    except Exception as e:
        logger.error(f"❌ Error in recommendations: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Failed to generate recommendations. Please try again.'
        }), 500

@app.route('/api/phones', methods=['GET'])
def get_all_phones():
    try:
        phones = recommendation_engine.get_all_phones()
        
        return jsonify({
            'success': True,
            'phones': phones,
            'count': len(phones),
            'sources': list(set([phone.get('source', 'unknown') for phone in phones]))
        })
    
    except Exception as e:
        logger.error(f"❌ Error fetching phones: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Failed to fetch phone data'
        }), 500

@app.route('/api/compare', methods=['POST'])
def compare_phones():
    try:
        data = request.get_json()
        phone_ids = data.get('phone_ids', [])
        
        comparison_data = recommendation_engine.get_phones_by_ids(phone_ids)
        
        return jsonify({
            'success': True,
            'comparison': comparison_data,
            'count': len(comparison_data)
        })
    
    except Exception as e:
        logger.error(f"❌ Error in comparison: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Failed to fetch comparison data'
        }), 500

# Scraping APIs
@app.route('/api/scrape/amazon', methods=['GET'])
def scrape_amazon():
    try:
        search_term = request.args.get('q', 'smartphone')
        limit = int(request.args.get('limit', 10))
        
        logger.info(f"🛒 Scraping Amazon for: {search_term}")
        phones = amazon_scraper.search_phones(search_term, limit)
        
        return jsonify({
            'success': True,
            'phones': phones,
            'count': len(phones),
            'source': 'amazon',
            'search_term': search_term,
            'message': f'Found {len(phones)} phones on Amazon'
        })
    
    except Exception as e:
        logger.error(f"❌ Amazon scraping error: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Amazon scraping failed'
        }), 500

@app.route('/api/scrape/flipkart', methods=['GET'])
def scrape_flipkart():
    try:
        search_term = request.args.get('q', 'mobile')
        limit = int(request.args.get('limit', 10))
        
        logger.info(f"🛒 Scraping Flipkart for: {search_term}")
        phones = flipkart_scraper.search_phones(search_term, limit)
        
        return jsonify({
            'success': True,
            'phones': phones,
            'count': len(phones),
            'source': 'flipkart',
            'search_term': search_term,
            'message': f'Found {len(phones)} phones on Flipkart'
        })
    
    except Exception as e:
        logger.error(f"❌ Flipkart scraping error: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Flipkart scraping failed'
        }), 500

@app.route('/api/scrape/both', methods=['GET'])
def scrape_both():
    try:
        search_term = request.args.get('q', 'smartphone')
        limit = int(request.args.get('limit', 5))
        
        logger.info(f"🛒 Scraping both Amazon & Flipkart for: {search_term}")
        
        # Scrape both platforms
        amazon_phones = amazon_scraper.search_phones(search_term, limit)
        flipkart_phones = flipkart_scraper.search_phones(search_term, limit)
        
        all_phones = amazon_phones + flipkart_phones
        
        return jsonify({
            'success': True,
            'phones': all_phones,
            'count': len(all_phones),
            'amazon_count': len(amazon_phones),
            'flipkart_count': len(flipkart_phones),
            'search_term': search_term,
            'message': f'Found {len(all_phones)} phones across both platforms'
        })
    
    except Exception as e:
        logger.error(f"❌ Combined scraping error: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Combined scraping failed'
        }), 500

# Data import APIs
@app.route('/api/import-csv', methods=['POST'])
def import_csv_data():
    """Import data from CSV file"""
    try:
        csv_parser = CSVParser()
        
        # For demo, use a sample path
        products = csv_parser.parse_flipkart_csv("sample_data.csv")
        
        # Add to database
        added_count = recommendation_engine.add_scraped_phones(products)
        
        return jsonify({
            'success': True,
            'message': f'Imported {added_count} products from CSV',
            'total_products': len(recommendation_engine.phones)
        })
    
    except Exception as e:
        logger.error(f"❌ CSV import error: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Failed to import CSV data'
        }), 500

@app.route('/api/scrape-real', methods=['GET'])
def scrape_real_data():
    """Scrape real data from Flipkart"""
    try:
        scraper = EnhancedFlipkartScraper()
        products = scraper.scrape_mobiles(pages=1, max_products=10)
        
        # Add to database
        added_count = recommendation_engine.add_scraped_phones(products)
        
        return jsonify({
            'success': True,
            'message': f'Scraped and added {added_count} new products',
            'total_products': len(recommendation_engine.phones)
        })
    
    except Exception as e:
        logger.error(f"❌ Real scraping error: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Failed to scrape real data'
        }), 500

@app.route('/api/stats', methods=['GET'])
def get_stats():
    try:
        phones = recommendation_engine.phones
        
        # Calculate statistics
        brands = {}
        price_ranges = {
            'budget': 0,      # < 20,000
            'mid_range': 0,   # 20,000 - 50,000
            'premium': 0,     # 50,000 - 80,000
            'flagship': 0     # > 80,000
        }
        
        total_rating = 0
        total_phones = len(phones)
        
        for phone in phones:
            # Brand statistics
            brand = phone['brand']
            brands[brand] = brands.get(brand, 0) + 1
            
            # Price range statistics
            price = phone['price']
            if price < 20000:
                price_ranges['budget'] += 1
            elif price < 50000:
                price_ranges['mid_range'] += 1
            elif price < 80000:
                price_ranges['premium'] += 1
            else:
                price_ranges['flagship'] += 1
            
            # Rating statistics
            total_rating += phone.get('rating', 0)
        
        avg_rating = total_rating / total_phones if total_phones > 0 else 0
        
        return jsonify({
            'success': True,
            'stats': {
                'total_phones': total_phones,
                'brands': brands,
                'price_ranges': price_ranges,
                'average_rating': round(avg_rating, 2),
                'sources': list(set([phone.get('source', 'unknown') for phone in phones]))
            }
        })
    
    except Exception as e:
        logger.error(f"❌ Stats error: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Failed to get statistics'
        }), 500

if __name__ == '__main__':
    print("🚀 Starting AI Smartphone Recommender System...")
    print("📁 Frontend served from:", app.template_folder)
    print("📊 Phones loaded:", len(recommendation_engine.phones))
    print("🌐 Server running on: http://localhost:5000")
    print("🔗 Health check: http://localhost:5000/api/health")
    print("🔗 Get all phones: http://localhost:5000/api/phones")
    print("🔗 Scraping APIs: http://localhost:5000/api/scrape/flipkart?q=samsung")
    print("🔗 Statistics: http://localhost:5000/api/stats")
    app.run(debug=True, host='0.0.0.0', port=5000)