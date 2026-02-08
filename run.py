#!/usr/bin/env python3
"""
Main script to run the AI Smartphone Recommender System
"""

import os
import sys
import webbrowser
from threading import Timer

# Add backend directory to Python path
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

def main():
    """Main function to run the application"""
    print("🚀 Starting AI Smartphone Recommender System...")
    
    # Check if required directories exist
    required_dirs = ['backend', 'frontend', 'data']
    for dir_name in required_dirs:
        if not os.path.exists(dir_name):
            print(f"❌ Error: Directory '{dir_name}' not found!")
            return
    
    # Check if requirements are installed
    try:
        import flask
        import beautifulsoup4
        import requests
        print("✅ All dependencies are installed")
    except ImportError as e:
        print(f"❌ Missing dependency: {e}")
        print("Please install requirements: pip install -r requirements.txt")
        return
    
    # Create data directory if it doesn't exist
    if not os.path.exists('data'):
        os.makedirs('data')
    
    # Create sample data file if it doesn't exist
    data_file = 'data/phones.json'
    if not os.path.exists(data_file):
        print("📝 Creating sample data file...")
        from backend.recommender.engine import RecommendationEngine
        import json
        
        engine = RecommendationEngine()
        sample_data = engine.get_sample_data()
        
        with open(data_file, 'w', encoding='utf-8') as f:
            json.dump(sample_data, f, indent=2, ensure_ascii=False)
        print("✅ Sample data file created")
    
    # Start the Flask application
    print("🌐 Starting web server on http://localhost:5000")
    print("⏳ Please wait while the server starts...")
    
    # Open browser after delay
    def open_browser():
        webbrowser.open('http://localhost:5000')
    
    Timer(2.0, open_browser).start()
    
    # Import and run the Flask app
    from backend.app import app
    app.run(debug=True, host='0.0.0.0', port=5000, use_reloader=False)

if __name__ == '__main__':
    main()