import json
import os
import logging
from utils.database_manager import DatabaseManager

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class RecommendationEngine:
    def __init__(self):
        self.db = DatabaseManager()
        self.phones = self.load_phones()
    
    def load_phones(self):
        """Load phones from database"""
        phones = self.db.load_phones()
        if not phones:
            # If no phones in DB, load sample data
            sample_phones = self.get_sample_data()
            for phone in sample_phones:
                self.db.add_phone(phone)
            return sample_phones
        return phones
    
    def add_scraped_phones(self, scraped_phones):
        """Add scraped phones to database"""
        added_count = 0
        existing_ids = {phone['id'] for phone in self.phones}
        
        for phone in scraped_phones:
            if phone['id'] not in existing_ids:
                self.db.add_phone(phone)
                added_count += 1
        
        # Reload phones from database
        self.phones = self.db.load_phones()
        return added_count

    def get_sample_data(self):
        """Get comprehensive sample phone data"""
        sample_phones = [
            {
                "id": "1",
                "name": "Samsung Galaxy S23 Ultra",
                "brand": "Samsung",
                "price": 124999,
                "ram": 12,
                "storage": 256,
                "battery": 5000,
                "rear_camera": "200MP + 10MP + 10MP + 12MP",
                "front_camera": "12MP",
                "display": "6.8 inches",
                "display_type": "Dynamic AMOLED 2X",
                "processor": "Snapdragon 8 Gen 2",
                "rating": 4.5,
                "reviews_count": 2400,
                "image_url": "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
                "amazon_url": "https://amazon.in/dp/samsung-s23-ultra",
                "flipkart_url": "https://flipkart.com/samsung-s23-ultra",
                "features": {
                    "5g": True,
                    "fast_charging": True,
                    "wireless_charging": True,
                    "ip_rating": "IP68",
                    "refresh_rate": 120
                },
                "source": "sample"
            },
            {
                "id": "2",
                "name": "iPhone 14 Pro Max",
                "brand": "Apple",
                "price": 139900,
                "ram": 6,
                "storage": 128,
                "battery": 4323,
                "rear_camera": "48MP + 12MP + 12MP",
                "front_camera": "12MP",
                "display": "6.7 inches",
                "display_type": "Super Retina XDR",
                "processor": "A16 Bionic",
                "rating": 4.8,
                "reviews_count": 3100,
                "image_url": "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
                "amazon_url": "https://amazon.in/dp/iphone-14-pro-max",
                "flipkart_url": "https://flipkart.com/iphone-14-pro-max",
                "features": {
                    "5g": True,
                    "fast_charging": True,
                    "wireless_charging": True,
                    "ip_rating": "IP68",
                    "refresh_rate": 120
                },
                "source": "sample"
            },
            {
                "id": "3",
                "name": "Google Pixel 7 Pro",
                "brand": "Google",
                "price": 84999,
                "ram": 12,
                "storage": 128,
                "battery": 5000,
                "rear_camera": "50MP + 48MP + 12MP",
                "front_camera": "10.8MP",
                "display": "6.7 inches",
                "display_type": "LTPO OLED",
                "processor": "Google Tensor G2",
                "rating": 4.6,
                "reviews_count": 1700,
                "image_url": "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
                "amazon_url": "https://amazon.in/dp/pixel-7-pro",
                "flipkart_url": "https://flipkart.com/pixel-7-pro",
                "features": {
                    "5g": True,
                    "fast_charging": True,
                    "wireless_charging": True,
                    "ip_rating": "IP68",
                    "refresh_rate": 120
                },
                "source": "sample"
            }
        ]
        return sample_phones
    
    def get_all_phones(self):
        """Get all phones with basic scoring"""
        phones_with_scores = []
        for phone in self.phones:
            phone_copy = phone.copy()
            phone_copy['score'] = self.calculate_basic_score(phone_copy)
            phone_copy['match_percentage'] = int(phone_copy['score'] * 100)
            phones_with_scores.append(phone_copy)
        
        phones_with_scores.sort(key=lambda x: x['score'], reverse=True)
        return phones_with_scores
    
    def calculate_basic_score(self, phone):
        """Calculate basic score for sorting"""
        score = 0
        # Price score (lower is better)
        if phone['price'] > 0:
            price_score = max(0, 1 - (phone['price'] / 200000))
            score += price_score * 0.3
        
        # Rating score
        score += (phone['rating'] / 5) * 0.4
        
        # Spec score (RAM, storage, battery)
        spec_score = (min(phone['ram'] / 16, 1) + min(phone['storage'] / 1024, 1) + min(phone['battery'] / 6000, 1)) / 3
        score += spec_score * 0.3
        
        return round(score, 2)
    
    def get_recommendations(self, user_preferences):
        """Get personalized recommendations based on user preferences"""
        try:
            # Filter phones based on basic criteria
            filtered_phones = self.filter_phones(user_preferences)
            
            # Calculate personalized scores
            scored_phones = self.calculate_personalized_scores(filtered_phones, user_preferences)
            
            # Sort by personalized score
            scored_phones.sort(key=lambda x: x['score'], reverse=True)
            
            return scored_phones[:12]  # Return top 12 recommendations
        
        except Exception as e:
            logger.error(f"❌ Error in recommendation engine: {e}")
            return self.get_all_phones()[:8]  # Fallback to top phones
    
    def filter_phones(self, preferences):
        """Filter phones based on user preferences"""
        filtered = self.phones.copy()
        
        # Filter by price range
        min_price = int(preferences.get('priceMin', 0))
        max_price = int(preferences.get('priceMax', 200000))
        filtered = [p for p in filtered if min_price <= p['price'] <= max_price]
        
        # Filter by brands
        selected_brands = [b.strip() for b in preferences.get('brands', '').split(',') if b.strip()]
        if selected_brands:
            filtered = [p for p in filtered if p['brand'] in selected_brands]
        
        # Filter by RAM
        ram_pref = preferences.get('ram')
        if ram_pref and ram_pref != '':
            filtered = [p for p in filtered if p['ram'] >= int(ram_pref)]
        
        # Filter by storage
        storage_pref = preferences.get('storage')
        if storage_pref and storage_pref != '':
            filtered = [p for p in filtered if p['storage'] >= int(storage_pref)]
        
        # Filter by battery
        battery_pref = preferences.get('battery')
        if battery_pref and battery_pref != '':
            if battery_pref == '3000-4000':
                filtered = [p for p in filtered if 3000 <= p['battery'] <= 4000]
            elif battery_pref == '4000-5000':
                filtered = [p for p in filtered if 4000 <= p['battery'] <= 5000]
            elif battery_pref == '5000+':
                filtered = [p for p in filtered if p['battery'] >= 5000]
        
        return filtered
    
    def calculate_personalized_scores(self, phones, preferences):
        """Calculate personalized scores based on user preferences"""
        if not phones:
            return []
        
        # Extract and normalize weights
        weights = self.extract_weights(preferences)
        
        scored_phones = []
        for phone in phones:
            score = self.calculate_phone_score(phone, weights, preferences)
            phone['score'] = round(score, 2)
            phone['match_percentage'] = min(int(score * 100), 100)
            scored_phones.append(phone)
        
        return scored_phones
    
    def extract_weights(self, preferences):
        """Extract and normalize weights from preferences"""
        weights_data = preferences.get('weights', {})
        
        weights = {
            'battery': int(weights_data.get('battery', 30)),
            'camera': int(weights_data.get('camera', 30)),
            'performance': int(weights_data.get('performance', 30)),
            'display': int(weights_data.get('display', 10))
        }
        
        # Normalize to sum to 1
        total = sum(weights.values())
        if total > 0:
            return {k: v/total for k, v in weights.items()}
        else:
            # Default equal weights
            return {k: 0.25 for k in weights.keys()}
    
    def calculate_phone_score(self, phone, weights, preferences):
        """Calculate individual phone score based on weights"""
        score = 0.0
        
        # Battery score (0-1)
        battery_score = self.calculate_battery_score(phone, preferences)
        score += battery_score * weights['battery']
        
        # Camera score (based on rating and megapixels)
        camera_score = self.calculate_camera_score(phone, preferences)
        score += camera_score * weights['camera']
        
        # Performance score (RAM + processor)
        performance_score = self.calculate_performance_score(phone, preferences)
        score += performance_score * weights['performance']
        
        # Display score
        display_score = self.calculate_display_score(phone, preferences)
        score += display_score * weights['display']
        
        # Price score (lower price = better)
        price_score = max(0, 1 - (phone.get('price', 0) / 200000))
        score += price_score * 0.1  # Small weight for price
        
        # Brand preference boost
        brand_boost = self.calculate_brand_boost(phone, preferences)
        score += brand_boost
        
        # Rating boost
        rating_boost = (phone.get('rating', 0) / 5) * 0.05
        score += rating_boost
        
        return min(score, 1.0)  # Cap at 1.0
    
    def calculate_battery_score(self, phone, preferences):
        """Calculate battery score based on user needs"""
        battery = phone.get('battery', 0)
        battery_pref = preferences.get('battery', '')
        
        # Match user's battery preference
        if battery_pref == '3000-4000' and 3000 <= battery <= 4000:
            return 0.9
        elif battery_pref == '4000-5000' and 4000 <= battery <= 5000:
            return 0.9
        elif battery_pref == '5000+' and battery >= 5000:
            return 0.9
        
        # Default battery scoring
        return min(battery / 6000, 1.0)
    
    def calculate_camera_score(self, phone, preferences):
        """Calculate camera score based on specifications"""
        score = 0.0
        
        # Base score from rating
        score += (phone.get('rating', 0) / 5) * 0.6
        
        # Estimate from rear camera description
        rear_cam = phone.get('rear_camera', '')
        if 'MP' in rear_cam:
            # Count camera modules
            modules = rear_cam.count('MP')
            score += min(modules * 0.1, 0.3)
        
        # Front camera boost
        front_cam = phone.get('front_camera', '')
        if 'MP' in front_cam:
            score += 0.1
        
        return min(score, 1.0)
    
    def calculate_performance_score(self, phone, preferences):
        """Calculate performance score based on RAM and processor"""
        score = 0.0
        
        # RAM score (0-1)
        ram_score = min(phone.get('ram', 0) / 16, 1.0)
        score += ram_score * 0.6
        
        # Processor score (simple heuristic)
        processor = phone.get('processor', '').lower()
        if 'snapdragon 8 gen 2' in processor or 'a16' in processor or 'tensor g2' in processor:
            score += 0.4
        elif 'snapdragon 8+' in processor or 'a15' in processor:
            score += 0.3
        elif 'snapdragon 7' in processor or 'dimensity' in processor:
            score += 0.2
        else:
            score += 0.1
        
        return min(score, 1.0)
    
    def calculate_display_score(self, phone, preferences):
        """Calculate display score"""
        score = 0.5  # Base score
        
        # Display type boost
        display_type = phone.get('display_type', '').lower()
        if 'amoled' in display_type or 'oled' in display_type:
            score += 0.3
        elif 'ips' in display_type:
            score += 0.1
        
        # Refresh rate boost (if available in features)
        features = phone.get('features', {})
        refresh_rate = features.get('refresh_rate', 60)
        if refresh_rate >= 120:
            score += 0.2
        elif refresh_rate >= 90:
            score += 0.1
        
        return min(score, 1.0)
    
    def calculate_brand_boost(self, phone, preferences):
        """Calculate brand preference boost"""
        selected_brands = [b.strip() for b in preferences.get('brands', '').split(',') if b.strip()]
        if selected_brands and phone['brand'] in selected_brands:
            return 0.05  # Small boost for preferred brands
        return 0.0
    
    def get_phones_by_ids(self, phone_ids):
        """Get phones by their IDs"""
        return [phone for phone in self.phones if phone['id'] in phone_ids]