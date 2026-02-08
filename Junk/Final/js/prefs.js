// prefs.js - Preferences page logic
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('prefForm');
    const brandBtns = document.querySelectorAll('.brand-btn');

    brandBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            btn.classList.toggle('active');
        });
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const selectedBrands = Array.from(document.querySelectorAll('.brand-btn.active')).map(btn => btn.dataset.brand);
        const formData = {
            minPrice: document.getElementById('minPrice').value,
            maxPrice: document.getElementById('maxPrice').value,
            brands: selectedBrands,
            ram: document.getElementById('ram').value,
            storage: document.getElementById('storage').value,
            battery: document.getElementById('battery').value,
            rearCamera: document.getElementById('rearCamera').value,
            frontCamera: document.getElementById('frontCamera').value,
            displayType: document.getElementById('displayType').value,
            network: document.getElementById('network').value,
            cameraPriority: document.getElementById('cameraPriority').value,
            batteryPriority: document.getElementById('batteryPriority').value,
            performancePriority: document.getElementById('performancePriority').value,
            displayPriority: document.getElementById('displayPriority').value,
            refreshRate: document.getElementById('refreshRate').value,
            ipRating: document.getElementById('ipRating').value
        };

        try {
            // Future backend integration: POST to /api/recommend
            // const response = await fetch('/api/recommend', {
            //     method: 'POST',
            //     headers: { 'Content-Type': 'application/json' },
            //     body: JSON.stringify(formData)
            // });
            // const data = await response.json();
            // localStorage.setItem('recommendations', JSON.stringify(data));

            // For now, save prefs and redirect (sample data in results.js)
            localStorage.setItem('userPreferences', JSON.stringify(formData));
            window.location.href = 'results.html';
        } catch (error) {
            console.error('Error:', error);
            alert('Failed to get recommendations. Using sample data.');
            window.location.href = 'results.html';
        }
    });
});