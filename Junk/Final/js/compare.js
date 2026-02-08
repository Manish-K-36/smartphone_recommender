// compare.js - Compare page logic
document.addEventListener('DOMContentLoaded', () => {
    const tableContainer = document.getElementById('comparisonTable');
    const backBtn = document.getElementById('backToResults');
    const clearBtn = document.getElementById('clearSelection');

    // Sample data for demonstration (replace with real in future)
    const samplePhones = [
        { id: 1, name: 'POCO X6 Pro', price: 18999, rating: 4.3, aiScore: 8.6, display: '6.67" AMOLED, 120Hz', processor: 'Dimensity 8300-Ultra', ram: '8GB', storage: '256GB', rearCamera: '64MP + 8MP + 2MP', frontCamera: '16MP', battery: '5000mAh', charging: '67W wired', os: 'Android 14', fiveG: 'Yes', waterResistance: 'IP54', wirelessCharging: 'No' },
        { id: 2, name: 'Realme GT 6T', price: 29999, rating: 4.5, aiScore: 9.0, display: '6.78" AMOLED, 120Hz', processor: 'Snapdragon 7+ Gen 3', ram: '8GB', storage: '256GB', rearCamera: '50MP + 8MP', frontCamera: '32MP', battery: '5500mAh', charging: '120W wired', os: 'Android 14', fiveG: 'Yes', waterResistance: 'IP65', wirelessCharging: 'No' },
        { id: 3, name: 'Samsung Galaxy A54', price: 34999, rating: 4.4, aiScore: 8.2, display: '6.4" Super AMOLED, 120Hz', processor: 'Exynos 1380', ram: '8GB', storage: '128GB', rearCamera: '50MP + 12MP + 5MP', frontCamera: '32MP', battery: '5000mAh', charging: '25W wired', os: 'Android 13', fiveG: 'Yes', waterResistance: 'IP67', wirelessCharging: 'No' },
    ];

    // Load selected phones from localStorage
    const selectedIds = JSON.parse(localStorage.getItem('selectedForCompare') || '[]');
    const selectedPhones = samplePhones.filter(phone => selectedIds.includes(phone.id));

    if (selectedPhones.length < 2) {
        tableContainer.innerHTML = '<p class="text-center text-slate-300 p-8">Select at least 2 phones from results to compare.</p>';
        return;
    }

    // Generate table dynamically
    const table = document.createElement('table');
    table.className = 'comparison-table w-full';

    // Header row
    const thead = document.createElement('thead');
    let headerRow = '<tr><th class="text-left">Specification</th>';
    selectedPhones.forEach(phone => {
        headerRow += `
            <th>
                <div class="phone-header">
                    <img src="assets/phone-placeholder.jpg" alt="${phone.name}" class="phone-image">
                    <div class="phone-name">${phone.name}</div>
                    <div class="phone-price">₹${phone.price.toLocaleString()}</div>
                    <div class="phone-rating">
                        ${'<i class="fas fa-star text-yellow-400"></i>'.repeat(Math.floor(phone.rating)) + (phone.rating % 1 >= 0.5 ? '<i class="fas fa-star-half-alt text-yellow-400"></i>' : '')}
                        <span class="text-sm text-slate-400 ml-2">${phone.rating}</span>
                    </div>
                    <div class="phone-score">${phone.aiScore}/10</div>
                </div>
            </th>
        `;
    });
    headerRow += '</tr>';
    thead.innerHTML = headerRow;
    table.appendChild(thead);

    // Body rows
    const tbody = document.createElement('tbody');
    const specs = ['display', 'processor', 'ram', 'storage', 'rearCamera', 'frontCamera', 'battery', 'charging', 'os', 'fiveG', 'waterResistance', 'wirelessCharging']; // Add more as needed
    specs.forEach(spec => {
        let row = `<tr><td class="text-left capitalize">${spec}</td>`;
        selectedPhones.forEach(phone => {
            row += `<td>${phone[spec] || 'N/A'}</td>`;
        });
        row += '</tr>';
        tbody.innerHTML += row;
    });
    table.appendChild(tbody);

    tableContainer.appendChild(table);

    backBtn.addEventListener('click', () => window.location.href = 'results.html');
    clearBtn.addEventListener('click', () => {
        localStorage.removeItem('selectedForCompare');
        window.location.reload();
    });
});