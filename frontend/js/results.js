document.addEventListener('DOMContentLoaded', async () => {
    const grid = document.getElementById('resultsGrid');
    const sortSelect = document.getElementById('sortBy');
    const compareBtn = document.getElementById('compareBtn');

    function showSkeleton(count = 6) {
        grid.innerHTML = '';
        for (let i = 0; i < count; i++) {
            const div = document.createElement('div');
            div.className = 'glass rounded-xl p-4 phone-card';
            div.innerHTML = `
                <div class="skeleton h-44 mb-4 rounded-lg"></div>
                <div class="h-6 w-3/4 skeleton mb-2 rounded"></div>
                <div class="h-4 w-1/2 skeleton mb-4 rounded"></div>
                <div class="h-4 w-full skeleton mb-2 rounded"></div>
                <div class="h-4 w-2/3 skeleton mb-6 rounded"></div>
                <div class="flex gap-2">
                    <div class="h-10 flex-1 skeleton rounded"></div>
                    <div class="h-10 w-24 skeleton rounded"></div>
                </div>
            `;
            grid.appendChild(div);
        }
    }

    // Function to generate star rating HTML
    function generateStarRating(rating) {
        if (!rating) return '<i class="fas fa-star text-slate-400"></i>'.repeat(5);
        
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        
        let stars = '';
        for (let i = 0; i < fullStars; i++) {
            stars += '<i class="fas fa-star text-yellow-400"></i>';
        }
        if (hasHalfStar) {
            stars += '<i class="fas fa-star-half-alt text-yellow-400"></i>';
        }
        const remaining = 5 - fullStars - (hasHalfStar ? 1 : 0);
        for (let i = 0; i < remaining; i++) {
            stars += '<i class="fas fa-star text-slate-400"></i>';
        }
        
        return stars;
    }

    function renderItems(items) {
        grid.innerHTML = '';
        
        if (items.length === 0) {
            grid.innerHTML = `
                <div class="col-span-full text-center py-12">
                    <i class="fas fa-search text-4xl text-slate-400 mb-4"></i>
                    <h3 class="text-xl font-semibold mb-2">No Phones Found</h3>
                    <p class="text-slate-400 mb-4">Try adjusting your preferences to get more results.</p>
                    <a href="preferences.html" class="btn-primary px-6 py-2 rounded-lg">Adjust Preferences</a>
                </div>
            `;
            return;
        }
        
        items.forEach(it => {
            const card = document.createElement('div');
            card.className = 'glass rounded-xl overflow-hidden phone-card';
            card.innerHTML = `
                <img src="${it.image_url || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'}" 
                     alt="${it.name}" class="w-full h-48 object-cover phone-image">
                <div class="p-5">
                    <div class="flex justify-between items-start mb-3">
                        <div>
                            <h3 class="text-lg font-semibold">${it.name}</h3>
                            <p class="text-sm text-slate-300 mt-1">${it.brand} • ${it.ram}GB RAM • ${it.storage}GB Storage</p>
                        </div>
                        <div class="bg-green-400/20 text-green-400 text-xs px-2 py-1 rounded-full">
                            ${it.score ? it.score.toFixed(1) : 'N/A'}/10
                        </div>
                    </div>
                    
                    <div class="flex items-center mb-4">
                        <div class="flex mr-2">
                            ${generateStarRating(it.rating)}
                        </div>
                        <span class="text-sm text-slate-400">${it.rating || 'N/A'} (${it.reviews_count || 0} reviews)</span>
                    </div>
                    
                    <div class="mb-4">
                        <div class="flex justify-between text-sm mb-1">
                            <span class="text-slate-400">AI Match</span>
                            <span class="font-semibold">${it.match_percentage || 0}%</span>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${it.match_percentage || 0}%"></div>
                        </div>
                    </div>

                    <div class="flex justify-between items-center mt-6">
                        <div class="text-2xl font-bold">₹${it.price ? it.price.toLocaleString() : 'N/A'}</div>
                        <button class="btn-primary px-4 py-2 rounded-full text-sm viewBtn" data-id="${it.id}">View Details</button>
                    </div>

                    <div class="mt-4 flex flex-wrap gap-2">
                        <span class="spec-tag">${it.ram}GB RAM</span>
                        <span class="spec-tag">${it.storage}GB</span>
                        <span class="spec-tag">${it.battery}mAh</span>
                    </div>

                    <div class="mt-4 flex justify-between items-center">
                        <button class="text-blue-400 text-sm flex items-center compareBtn" data-id="${it.id}">
                            <i class="fas fa-exchange-alt mr-1"></i> Compare
                        </button>
                        <label class="inline-flex items-center gap-2 text-sm text-slate-200">
                            <input type="checkbox" class="compare-checkbox" data-id="${it.id}" />
                            Select
                        </label>
                    </div>
                </div>
            `;
            grid.appendChild(card);
        });
    }

    // Load recommendations from backend
    async function loadRecommendations() {
        showSkeleton(6);
        
        try {
            // Try to get from localStorage first (from preferences form)
            const storedRecs = localStorage.getItem('recommendations');
            if (storedRecs) {
                const recommendations = JSON.parse(storedRecs);
                renderItems(recommendations);
                localStorage.setItem('lastResults', JSON.stringify(recommendations));
                return;
            }
            
            // If no stored recommendations, get all phones from API
            const response = await fetch('http://localhost:5000/api/phones');
            const result = await response.json();
            
            if (result.success) {
                renderItems(result.phones.slice(0, 9)); // Show first 9 phones
                localStorage.setItem('lastResults', JSON.stringify(result.phones));
            } else {
                throw new Error(result.error);
            }
            
        } catch (error) {
            console.error('Error loading recommendations:', error);
            grid.innerHTML = `
                <div class="col-span-full text-center py-12">
                    <i class="fas fa-exclamation-triangle text-4xl text-yellow-400 mb-4"></i>
                    <h3 class="text-xl font-semibold mb-2">Connection Issue</h3>
                    <p class="text-slate-400 mb-4">Please make sure the backend server is running on localhost:5000</p>
                    <div class="flex gap-4 justify-center">
                        <a href="preferences.html" class="btn-primary px-6 py-2 rounded-lg">Set Preferences</a>
                        <button onclick="location.reload()" class="btn-secondary px-6 py-2 rounded-lg">Retry</button>
                    </div>
                </div>
            `;
        }
    }

    // Sorting functionality
    sortSelect?.addEventListener('change', (e) => {
        const mode = e.target.value;
        const stored = localStorage.getItem('lastResults');
        if (!stored) return;
        
        let arr = JSON.parse(stored);
        if (mode === 'price-asc') arr.sort((a, b) => a.price - b.price);
        else if (mode === 'price-desc') arr.sort((a, b) => b.price - a.price);
        else if (mode === 'rating') arr.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        else arr.sort((a, b) => (b.score || 0) - (a.score || 0));
        
        renderItems(arr.slice(0, 9));
    });

    // Compare functionality
    compareBtn?.addEventListener('click', () => {
        const selected = Array.from(document.querySelectorAll('.compare-checkbox:checked')).map(c => c.dataset.id);
        if (selected.length < 2) { 
            alert('Select at least two phones to compare.'); 
            return; 
        }
        if (selected.length > 3) {
            alert('You can compare maximum 3 phones at once.');
            return;
        }
        
        localStorage.setItem('compareSelection', JSON.stringify(selected));
        window.location.href = 'compare.html';
    });

    // Event listeners for buttons
    grid.addEventListener('click', (e) => {
        if (e.target.classList.contains('compareBtn') || e.target.closest('.compareBtn')) {
            const btn = e.target.classList.contains('compareBtn') ? e.target : e.target.closest('.compareBtn');
            const id = btn.dataset.id;
            const currently = JSON.parse(localStorage.getItem('compareSelection') || '[]');
            
            if (!currently.includes(id)) currently.push(id);
            if (currently.length > 3) {
                alert('Maximum 3 phones can be compared. Removing oldest selection.');
                currently.shift();
            }
            
            localStorage.setItem('compareSelection', JSON.stringify(currently));
            alert('Phone added to comparison! Go to Compare page to view.');
        }
        
        if (e.target.classList.contains('viewBtn') || e.target.closest('.viewBtn')) {
            const btn = e.target.classList.contains('viewBtn') ? e.target : e.target.closest('.viewBtn');
            const id = btn.dataset.id;
            
            // For now, just show an alert. In future, can show detailed modal.
            const stored = localStorage.getItem('lastResults');
            if (stored) {
                const phones = JSON.parse(stored);
                const phone = phones.find(p => p.id === id);
                if (phone) {
                    alert(`Details for: ${phone.name}\nPrice: ₹${phone.price?.toLocaleString()}\nRating: ${phone.rating}\nRAM: ${phone.ram}GB\nStorage: ${phone.storage}GB`);
                }
            }
        }
    });

    // Initialize
    loadRecommendations();
});