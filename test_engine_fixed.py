import sys
import os

# Add the backend directory to Python path
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from recommender.engine import RecommendationEngine

# Test the engine
print("📱 Testing AI Recommendation Engine...")
engine = RecommendationEngine()
print(f"✅ Loaded {len(engine.phones)} phones")

# Test recommendations
test_preferences = {
    'priceMin': 30000,
    'priceMax': 80000,
    'brands': 'Samsung,OnePlus',
    'weights': {
        'battery': 40,
        'camera': 30,
        'performance': 20,
        'display': 10
    }
}

recommendations = engine.get_recommendations(test_preferences)
print(f"✅ Generated {len(recommendations)} recommendations")

for phone in recommendations[:3]:
    print(f"📱 {phone['name']} - Score: {phone['score']} - Match: {phone['match_percentage']}%")

print("🎉 AI Engine test completed successfully!")