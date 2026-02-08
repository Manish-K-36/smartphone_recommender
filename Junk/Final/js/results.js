// results.js - Results page logic
document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('resultsContainer');
    const sortSelect = document.getElementById('sortSelect');
    const compareBtn = document.getElementById('compareSelected');

    // Sample data (replace with backend response in future)
    const sampleData = [
        { id: 1, name: 'POCO X6 Pro', specs: '8GB • 256GB • 5000mAh', price: 18999, rating: 4.3, aiScore: 8.6, image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800' },
        { id: 2, name: 'Realme GT 6T', specs: '8GB • 256GB • 5500mAh', price: 29999, rating: 4.5, aiScore: 9.0, image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=800' },
        { id: 3, name: 'Samsung Galaxy A54', specs: '8GB • 128GB • 5000mAh', price: 34999, rating: 4.4, aiScore: 8.2, image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800' },
        { id: 4, name: 'OnePlus Nord CE 3', specs: '12GB • 256GB • 5000mAh', price: 24999, rating: 4.2, aiScore: 8.5, image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=800' },
        { id: 5, name: 'Vivo V27', specs: '8GB • 128GB • 4600mAh', price: 32999, rating: 4.1, aiScore: 7.9, image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800' },
        { id: 6, name: 'iPhone 14', specs: '6GB • 128GB • 3279mAh', price: 79999, rating: 4.6, aiScore: 9.2, image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800' },
    ];

    let recommendations = sampleData;

    // Load from localStorage if available (from backend response)
    const storedRecs = localStorage.getItem('recommendations');
    if (storedRecs) {
        recommendations = JSON.parse(storedRecs);
    } else {
        // Filter sample based on prefs
        const prefs = JSON.parse(localStorage.getItem('userPreferences') || '{}');
        recommendations = sampleData.filter(phone => {
            if (prefs.minPrice && phone.price < prefs.minPrice) return false;
            if (prefs.maxPrice && phone.price > prefs.maxPrice) return false;
            // Add more filters as needed
            return true;
        });
    }

    function renderRecommendations(data) {
        container.innerHTML = '';
        if (data.length === 0) {
            container.innerHTML = '<p class="text-center text-slate-300 col-span-full">No recommendations found. Try adjusting your preferences.</p>';
            return;
        }
        data.forEach(phone => {
            const card = document.createElement('div');
            card.className = 'glass rounded-2xl overflow-hidden phone-card';
            card.innerHTML = `
                <div class="h-48 overflow-hidden">
                    <img src="${phone.image}" alt="${phone.name}" class="w-full h-full object-cover phone-image">
                </div>
                <div class="p-5">
                    <div class="flex justify-between items-start mb-3">
                        <div>
                            <h3 class="font-semibold text-lg">${phone.name}</h3>
                            <p class="text-slate-400 text-sm">${phone.specs}</p>
                        </div>
                        <div class="bg-green-400/20 text-green-400 text-xs px-2 py-1 rounded-full">
                            ${phone.aiScore}/10
                        </div>
                    </div>
                    
                    <div class="flex items-center mb-4">
                        <div class="flex mr-2">
                            ${'<i class="fas fa-star text-yellow-400"></i>'.repeat(Math.floor(phone.rating)) + (phone.rating % 1 >= 0.5 ? '<i class="fas fa-star-half-alt text-yellow-400"></i>' : '')}
                        </div>
                        <span class="text-sm text-slate-400">${phone.rating} ★</span>
                    </div>
                    
                    <div class="mb-4">
                        <div class="flex justify-between text-sm mb-1">
                            <span class="text-slate-400">AI Score</span>
                            <span class="font-semibold">${phone.aiScore}/10</span>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${phone.aiScore * 10}%"></div>
                        </div>
                    </div>
                    
                    <div class="flex justify-between items-center mt-6">
                        <div class="text-2xl font-bold">₹${phone.price.toLocaleString()}</div>
                        <button class="btn-primary px-4 py-2 rounded-full text-sm">View Details</button>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    }

    renderRecommendations(recommendations);

    sortSelect.addEventListener('change', () => {
        let sorted = [...recommendations];
        switch (sortSelect.value) {
            case 'priceAsc':
                sorted.sort((a, b) => a.price - b.price);
                break;
            case 'priceDesc':
                sorted.sort((a, b) => b.price - a.price);
                break;
            case 'ratings':
                sorted.sort((a, b) => b.rating - a.rating);
                break;
            case 'aiScore':
            default:
                sorted.sort((a, b) => b.aiScore - a.aiScore);
                break;
        }
        renderRecommendations(sorted);
    });

    compareBtn.addEventListener('click', () => {
        const selected = []; // Collect selected IDs from checkboxes if added
        localStorage.setItem('selectedForCompare', JSON.stringify(selected));
        window.location.href = 'compare.html';
    });
});