class Smartphone:
    def __init__(self, data):
        self.id = data.get('id', '')
        self.name = data.get('name', 'Unknown')
        self.brand = data.get('brand', 'Unknown')
        self.price = data.get('price', 0)
        self.ram = data.get('ram', 0)
        self.storage = data.get('storage', 0)
        self.battery = data.get('battery', 0)
        self.rear_camera = data.get('rear_camera', '')
        self.front_camera = data.get('front_camera', '')
        self.display = data.get('display', '')
        self.display_type = data.get('display_type', '')
        self.processor = data.get('processor', '')
        self.rating = data.get('rating', 0.0)
        self.reviews_count = data.get('reviews_count', 0)
        self.image_url = data.get('image_url', '')
        self.amazon_url = data.get('amazon_url', '')
        self.flipkart_url = data.get('flipkart_url', '')
        self.features = data.get('features', {})
        self.source = data.get('source', 'manual')
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'brand': self.brand,
            'price': self.price,
            'ram': self.ram,
            'storage': self.storage,
            'battery': self.battery,
            'rear_camera': self.rear_camera,
            'front_camera': self.front_camera,
            'display': self.display,
            'display_type': self.display_type,
            'processor': self.processor,
            'rating': self.rating,
            'reviews_count': self.reviews_count,
            'image_url': self.image_url,
            'amazon_url': self.amazon_url,
            'flipkart_url': self.flipkart_url,
            'features': self.features,
            'source': self.source
        }
    
    def calculate_basic_score(self):
        """Calculate a basic score for sorting"""
        score = 0
        # Price score (lower is better)
        if self.price > 0:
            price_score = max(0, 1 - (self.price / 200000))
            score += price_score * 0.3
        
        # Rating score
        score += (self.rating / 5) * 0.4
        
        # Spec score (RAM, storage, battery)
        spec_score = (min(self.ram / 16, 1) + min(self.storage / 1024, 1) + min(self.battery / 6000, 1)) / 3
        score += spec_score * 0.3
        
        return round(score, 2)