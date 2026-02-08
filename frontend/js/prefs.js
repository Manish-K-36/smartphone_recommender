document.addEventListener('DOMContentLoaded', function() {
    // Chip selection functionality
    document.querySelectorAll('#brandList .chip').forEach(chip => {
        chip.addEventListener('click', () => {
            chip.classList.toggle('active');
            updateBrandsInput();
        });
    });

    function updateBrandsInput() {
        const selected = Array.from(document.querySelectorAll('#brandList .chip.active')).map(c => c.dataset.brand);
        document.getElementById('brandsSelected').value = selected.join(',');
    }

    // Slider value display
    const sliders = [
        { slider: 'wBattery', value: 'wBatteryVal' },
        { slider: 'wCamera', value: 'wCameraVal' },
        { slider: 'wPerf', value: 'wPerfVal' },
        { slider: 'wDisplay', value: 'wDisplayVal' }
    ];

    sliders.forEach(({ slider, value }) => {
        const sliderElement = document.getElementById(slider);
        const valueElement = document.getElementById(value);
        
        if (sliderElement && valueElement) {
            sliderElement.addEventListener('input', () => {
                valueElement.textContent = sliderElement.value;
            });
        }
    });

    // Form submission
    document.getElementById('getRecommendations').addEventListener('click', async (e) => {
        e.preventDefault();
        
        // Validate price range
        const priceMin = parseInt(document.getElementById('priceMin').value);
        const priceMax = parseInt(document.getElementById('priceMax').value);
        
        if (priceMin > priceMax) {
            alert('Minimum price cannot be greater than maximum price');
            return;
        }
        
        // Show loading state
        const button = document.getElementById('getRecommendations');
        const originalText = button.innerHTML;
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Getting Recommendations...';
        button.disabled = true;
        
        try {
            // Collect form data
            const formData = {
                priceMin: priceMin,
                priceMax: priceMax,
                brands: document.getElementById('brandsSelected').value,
                ram: document.getElementById('ram').value,
                storage: document.getElementById('storage').value,
                battery: document.getElementById('battery').value,
                rearCam: document.getElementById('rearCam').value,
                frontCam: document.getElementById('frontCam').value,
                displayType: document.getElementById('displayType').value,
                weights: {
                    battery: document.getElementById('wBattery').value,
                    camera: document.getElementById('wCamera').value,
                    performance: document.getElementById('wPerf').value,
                    display: document.getElementById('wDisplay').value
                },
                features: {
                    ipRating: document.getElementById('ipRating').checked,
                    fastCharge: document.getElementById('fastCharge').checked,
                    dualSim: document.getElementById('dualSim').checked
                }
            };

            console.log('Sending preferences to backend:', formData);

            // Send to backend API
            const response = await fetch('http://localhost:5000/api/recommend', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();

            if (result.success) {
                console.log(`✅ Received ${result.count} recommendations`);
                // Save results and redirect
                localStorage.setItem('recommendations', JSON.stringify(result.recommendations));
                localStorage.setItem('userPreferences', JSON.stringify(formData));
                window.location.href = 'results.html';
            } else {
                throw new Error(result.error || 'Failed to get recommendations');
            }

        } catch (error) {
            console.error('❌ Error:', error);
            alert('Backend not responding. Using sample data for demonstration.');
            
            // Use fallback sample data
            useSampleData(formData);
        } finally {
            // Reset button
            button.innerHTML = originalText;
            button.disabled = false;
        }
    });

    // Fallback function using sample data
    function useSampleData(formData) {
        const samplePhones = [
            {
                id: '1', name: 'Samsung Galaxy S23 Ultra', brand: 'Samsung',
                price: 124999, ram: 12, storage: 256, battery: 5000,
                rating: 4.5, reviews_count: 2400, score: 8.9, match_percentage: 89,
                image_url: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'
            },
            {
                id: '2', name: 'iPhone 14 Pro Max', brand: 'Apple',
                price: 139900, ram: 6, storage: 128, battery: 4323, 
                rating: 4.8, reviews_count: 3100, score: 9.2, match_percentage: 92,
                image_url: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'
            },
            {
                id: '3', name: 'Google Pixel 7 Pro', brand: 'Google',
                price: 84999, ram: 12, storage: 128, battery: 5000,
                rating: 4.6, reviews_count: 1700, score: 8.4, match_percentage: 84,
                image_url: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'
            }
        ];
        
        // Simple filtering based on preferences
        let filtered = samplePhones.filter(phone => 
            phone.price >= formData.priceMin && 
            phone.price <= formData.priceMax
        );
        
        if (formData.brands) {
            const selectedBrands = formData.brands.split(',');
            filtered = filtered.filter(phone => selectedBrands.includes(phone.brand));
        }
        
        localStorage.setItem('recommendations', JSON.stringify(filtered));
        localStorage.setItem('userPreferences', JSON.stringify(formData));
        window.location.href = 'results.html';
    }
});