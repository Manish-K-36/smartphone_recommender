import sqlite3
import json
import logging
import os

logger = logging.getLogger(__name__)

class DatabaseManager:
    def __init__(self, db_path='data/smartphones.db'):
        self.db_path = db_path
        self.init_db()
    
    def init_db(self):
        """Initialize database with required tables"""
        # Create data directory if it doesn't exist
        os.makedirs('data', exist_ok=True)
        
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Phones table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS phones (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                brand TEXT NOT NULL,
                price REAL,
                ram INTEGER,
                storage INTEGER,
                battery INTEGER,
                rear_camera TEXT,
                front_camera TEXT,
                display TEXT,
                display_type TEXT,
                processor TEXT,
                rating REAL,
                reviews_count INTEGER,
                image_url TEXT,
                amazon_url TEXT,
                flipkart_url TEXT,
                features TEXT,
                source TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        conn.commit()
        conn.close()
        logger.info("✅ Database initialized successfully")
    
    def add_phone(self, phone_data):
        """Add or update a phone in database"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        try:
            cursor.execute('''
                INSERT OR REPLACE INTO phones 
                (id, name, brand, price, ram, storage, battery, rear_camera, front_camera,
                 display, display_type, processor, rating, reviews_count, image_url,
                 amazon_url, flipkart_url, features, source, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
            ''', (
                phone_data['id'],
                phone_data['name'],
                phone_data['brand'],
                phone_data.get('price', 0),
                phone_data.get('ram', 0),
                phone_data.get('storage', 0),
                phone_data.get('battery', 0),
                phone_data.get('rear_camera', ''),
                phone_data.get('front_camera', ''),
                phone_data.get('display', ''),
                phone_data.get('display_type', ''),
                phone_data.get('processor', ''),
                phone_data.get('rating', 0),
                phone_data.get('reviews_count', 0),
                phone_data.get('image_url', ''),
                phone_data.get('amazon_url', ''),
                phone_data.get('flipkart_url', ''),
                json.dumps(phone_data.get('features', {})),
                phone_data.get('source', 'manual')
            ))
            
            conn.commit()
            logger.info(f"✅ Added phone: {phone_data['name']}")
            return True
        except Exception as e:
            logger.error(f"❌ Error adding phone: {e}")
            return False
        finally:
            conn.close()
    
    def load_phones(self):
        """Load all phones from database"""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row  # This enables column access by name
        cursor = conn.cursor()
        
        try:
            cursor.execute('SELECT * FROM phones ORDER BY brand, name')
            phones = []
            for row in cursor.fetchall():
                phone = dict(row)
                # Parse features from JSON string back to dictionary
                if phone['features']:
                    phone['features'] = json.loads(phone['features'])
                else:
                    phone['features'] = {}
                phones.append(phone)
            
            logger.info(f"✅ Loaded {len(phones)} phones from database")
            return phones
        except Exception as e:
            logger.error(f"❌ Error loading phones: {e}")
            return []
        finally:
            conn.close()
    
    def get_phone_by_id(self, phone_id):
        """Get a specific phone by ID"""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        
        try:
            cursor.execute('SELECT * FROM phones WHERE id = ?', (phone_id,))
            row = cursor.fetchone()
            if row:
                phone = dict(row)
                if phone['features']:
                    phone['features'] = json.loads(phone['features'])
                return phone
            return None
        finally:
            conn.close()
    
    def delete_phone(self, phone_id):
        """Delete a phone from database"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        try:
            cursor.execute('DELETE FROM phones WHERE id = ?', (phone_id,))
            conn.commit()
            deleted = cursor.rowcount > 0
            if deleted:
                logger.info(f"✅ Deleted phone: {phone_id}")
            return deleted
        except Exception as e:
            logger.error(f"❌ Error deleting phone: {e}")
            return False
        finally:
            conn.close()
    
    def get_stats(self):
        """Get database statistics"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        try:
            # Total phones
            cursor.execute('SELECT COUNT(*) FROM phones')
            total_phones = cursor.fetchone()[0]
            
            # Brands count
            cursor.execute('SELECT COUNT(DISTINCT brand) FROM phones')
            brands_count = cursor.fetchone()[0]
            
            # Price statistics
            cursor.execute('SELECT AVG(price), MIN(price), MAX(price) FROM phones WHERE price > 0')
            avg_price, min_price, max_price = cursor.fetchone()
            
            return {
                'total_phones': total_phones,
                'brands_count': brands_count,
                'avg_price': round(avg_price or 0, 2),
                'min_price': min_price or 0,
                'max_price': max_price or 0
            }
        except Exception as e:
            logger.error(f"❌ Error getting stats: {e}")
            return {}
        finally:
            conn.close()