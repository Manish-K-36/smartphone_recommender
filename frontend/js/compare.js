document.addEventListener('DOMContentLoaded', async () => {
    const compareArea = document.getElementById('compareArea');
    const backToResults = document.getElementById('backToResults');
    const clearCompare = document.getElementById('clearCompare');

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

    // Load comparison data
    async function loadComparison() {
        const compareSelection = JSON.parse(localStorage.getItem('compareSelection') || '[]');
        
        if (compareSelection.length === 0) {
            compareArea.innerHTML = `
                <div class="glass rounded-2xl p-8 text-center">
                    <i class="fas fa-exchange-alt text-4xl text-slate-400 mb-4"></i>
                    <h3 class="text-xl font-semibold mb-2">No Phones Selected</h3>
                    <p class="text-slate-400 mb-4">Please select phones to compare from the results page.</p>
                    <a href="results.html" class="btn-primary px-6 py-2 rounded-lg">Back to Results</a>
                </div>
            `;
            return;
        }
        
        try {
            // Get comparison data from backend
            const response = await fetch('http://localhost:5000/api/compare', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ phone_ids: compareSelection })
            });
            
            const result = await response.json();
            
            if (result.success) {
                generateComparisonTable(result.comparison);
            } else {
                throw new Error(result.error);
            }
            
        } catch (error) {
            console.error('Error loading comparison:', error);
            // Fallback to localStorage data
            const lastResults = JSON.parse(localStorage.getItem('lastResults') || '[]');
            const comparisonData = lastResults.filter(phone => compareSelection.includes(phone.id));
            
            if (comparisonData.length > 0) {
                generateComparisonTable(comparisonData);
            } else {
                compareArea.innerHTML = `
                    <div class="glass rounded-2xl p-8 text-center">
                        <i class="fas fa-exclamation-triangle text-4xl text-yellow-400 mb-4"></i>
                        <h3 class="text-xl font-semibold mb-2">Comparison Data Not Available</h3>
                        <p class="text-slate-400 mb-4">Please go back and select phones again.</p>
                        <a href="results.html" class="btn-primary px-6 py-2 rounded-lg">Back to Results</a>
                    </div>
                `;
            }
        }
    }

    function generateComparisonTable(phones) {
        if (phones.length === 0) {
            compareArea.innerHTML = '<div class="text-center text-slate-400">No phones to compare</div>';
            return;
        }
        
        const tableHTML = `
            <div class="glass rounded-2xl overflow-hidden">
                <div class="overflow-x-auto">
                    <table class="comparison-table">
                        <thead>
                            <tr>
                                <th class="text-left">Specification</th>
                                ${phones.map(phone => `
                                    <th>
                                        <div class="phone-header">
                                            <img src="${phone.image_url || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80'}" 
                                                 alt="${phone.name}" class="phone-image-compare">
                                            <div class="phone-name">${phone.name}</div>
                                            <div class="phone-price">₹${phone.price ? phone.price.toLocaleString() : 'N/A'}</div>
                                            <div class="phone-rating">
                                                <div class="flex">
                                                    ${generateStarRating(phone.rating)}
                                                </div>
                                                <span class="text-sm text-slate-400 ml-2">${phone.rating || 'N/A'}</span>
                                            </div>
                                            <div class="phone-score">${phone.score ? phone.score.toFixed(1) : 'N/A'}/10</div>
                                        </div>
                                    </th>
                                `).join('')}
                            </tr>
                        </thead>
                        <tbody>
                            ${generateComparisonRows(phones)}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        
        compareArea.innerHTML = tableHTML;
    }

    function generateComparisonRows(phones) {
        const specs = [
            { name: 'Brand', values: phones.map(p => p.brand) },
            { name: 'Price', values: phones.map(p => p.price ? `₹${p.price.toLocaleString()}` : 'N/A') },
            { name: 'RAM', values: phones.map(p => p.ram ? `${p.ram} GB` : 'N/A') },
            { name: 'Storage', values: phones.map(p => p.storage ? `${p.storage} GB` : 'N/A') },
            { name: 'Battery', values: phones.map(p => p.battery ? `${p.battery} mAh` : 'N/A') },
            { name: 'Display', values: phones.map(p => p.display || 'N/A') },
            { name: 'Display Type', values: phones.map(p => p.display_type || 'N/A') },
            { name: 'Processor', values: phones.map(p => p.processor || 'N/A') },
            { name: 'Rear Camera', values: phones.map(p => p.rear_camera || 'N/A') },
            { name: 'Front Camera', values: phones.map(p => p.front_camera || 'N/A') },
            { name: 'Rating', values: phones.map(p => p.rating ? p.rating.toString() : 'N/A') },
            { name: 'Reviews', values: phones.map(p => p.reviews_count ? p.reviews_count.toLocaleString() : 'N/A') },
            { name: 'AI Score', values: phones.map(p => p.score ? p.score.toFixed(1) : 'N/A') }
        ];
        
        return specs.map(spec => `
            <tr>
                <td>${spec.name}</td>
                ${spec.values.map(value => `<td>${value}</td>`).join('')}
            </tr>
        `).join('') + `
            <tr>
                <td>Features</td>
                ${phones.map(phone => `
                    <td>
                        <div class="text-sm text-left space-y-1">
                            ${phone.features && phone.features['5g'] ? '<div class="feature-indicator feature-good"><i class="fas fa-check-circle"></i> 5G</div>' : ''}
                            ${phone.features && phone.features.fast_charging ? '<div class="feature-indicator feature-good"><i class="fas fa-check-circle"></i> Fast Charging</div>' : ''}
                            ${phone.features && phone.features.wireless_charging ? '<div class="feature-indicator feature-good"><i class="fas fa-check-circle"></i> Wireless Charging</div>' : ''}
                            ${phone.features && phone.features.ip_rating ? `<div class="feature-indicator feature-good"><i class="fas fa-check-circle"></i> ${phone.features.ip_rating}</div>` : ''}
                        </div>
                    </td>
                `).join('')}
            </tr>
            <tr>
                <td>Action</td>
                ${phones.map(phone => `
                    <td>
                        <div class="space-y-2">
                            ${phone.amazon_url ? `<a href="${phone.amazon_url}" target="_blank" class="btn-primary w-full py-2 rounded-lg font-semibold block text-center text-sm">View on Amazon</a>` : ''}
                            ${phone.flipkart_url ? `<a href="${phone.flipkart_url}" target="_blank" class="btn-secondary w-full py-2 rounded-lg font-semibold block text-center text-sm">View on Flipkart</a>` : ''}
                        </div>
                    </td>
                `).join('')}
            </tr>
        `;
    }

    // Event listeners
    backToResults?.addEventListener('click', () => {
        window.location.href = 'results.html';
    });

    clearCompare?.addEventListener('click', () => {
        localStorage.removeItem('compareSelection');
        loadComparison();
    });

    // Initialize comparison
    loadComparison();
});