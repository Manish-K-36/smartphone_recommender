"""
Sample phone data for testing
"""

SAMPLE_PHONES = [
    # This data is already included in the recommendation engine
    # You can add more sample phones here if needed
]

def create_sample_data_file():
    """Create sample data JSON file"""
    from backend.recommender.engine import RecommendationEngine
    import json
    
    engine = RecommendationEngine()
    sample_data = engine.get_sample_data()
    
    with open('data/phones.json', 'w', encoding='utf-8') as f:
        json.dump(sample_data, f, indent=2, ensure_ascii=False)
    
    print("Sample data file created successfully!")

if __name__ == "__main__":
    create_sample_data_file()