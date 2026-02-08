 // js/results.js (UPDATED for premium design)
document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('resultsGrid');

  function showSkeleton(count=6){
    grid.innerHTML = '';
    for(let i=0;i<count;i++){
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

  function renderItems(items){
    grid.innerHTML = '';
    items.forEach(it => {
      const card = document.createElement('div');
      card.className = 'glass rounded-xl overflow-hidden phone-card';
      card.innerHTML = `
        <img src="${it.image}" alt="${it.title}" class="w-full h-48 object-cover phone-image">
        <div class="p-5">
          <div class="flex justify-between items-start mb-3">
            <div>
              <h3 class="text-lg font-semibold">${it.title}</h3>
              <p class="text-sm text-slate-300 mt-1">${it.specs || '-'}</p>
            </div>
            <div class="bg-green-400/20 text-green-400 text-xs px-2 py-1 rounded-full">
              ${it.score}/10
            </div>
          </div>
          
          <div class="flex items-center mb-4">
            <div class="flex mr-2">
              ${'<i class="fas fa-star text-yellow-400"></i>'.repeat(Math.floor(it.rating))}
              ${it.rating % 1 >= 0.5 ? '<i class="fas fa-star-half-alt text-yellow-400"></i>' : ''}
            </div>
            <span class="text-sm text-slate-400">${it.rating} (reviews)</span>
          </div>
          
          <div class="mb-4">
            <div class="flex justify-between text-sm mb-1">
              <span class="text-slate-400">Performance</span>
              <span class="font-semibold">${Math.round(it.score * 10)}%</span>
            </div>
            <div class="progress-bar">
              <div class="progress-fill" style="width: ${Math.round(it.score * 10)}%"></div>
            </div>
          </div>

          <div class="flex justify-between items-center mt-6">
            <div class="text-2xl font-bold">₹${it.price.toLocaleString()}</div>
            <button class="btn-primary px-4 py-2 rounded-full text-sm viewBtn" data-id="${it.id}">View Details</button>
          </div>

          <div class="mt-4 flex justify-between">
            <span class="spec-tag">${it.specs.split(' • ')[0]}</span>
            <span class="spec-tag">${it.specs.split(' • ')[1]}</span>
            <span class="spec-tag">${it.specs.split(' • ')[2]}</span>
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

  // Read preferences saved from preferences page
  const prefsRaw = localStorage.getItem('userPreferences');
  const prefs = prefsRaw ? JSON.parse(prefsRaw) : null;

  showSkeleton(6);
  
  // Use setTimeout to simulate loading
  setTimeout(() => {
    const sample = [
      { id:'p1', title:'POCO X6 Pro', price:18999, rating:4.3, image:'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=60&w=800&auto=format&fit=crop&crop=faces', specs:'8GB • 256GB • 5000mAh', score:8.6 },
      { id:'p2', title:'Realme GT', price:15999, rating:4.1, image:'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=60&w=801&auto=format&fit=crop&crop=faces', specs:'8GB • 128GB • 5000mAh', score:7.9 },
      { id:'p3', title:'Samsung A53', price:20999, rating:4.4, image:'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=60&w=802&auto=format&fit=crop&crop=faces', specs:'6GB • 128GB • 4500mAh', score:7.6 },
      { id:'p4', title:'OnePlus Nord', price:17999, rating:4.2, image:'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=60&w=803&auto=format&fit=crop&crop=faces', specs:'8GB • 128GB • 5000mAh', score:8.1 },
      { id:'p5', title:'Xiaomi Redmi', price:9999, rating:3.9, image:'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=60&w=804&auto=format&fit=crop&crop=faces', specs:'4GB • 64GB • 5000mAh', score:6.5 },
      { id:'p6', title:'Vivo Y18', price:9499, rating:4.0, image:'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=60&w=805&auto=format&fit=crop&crop=faces', specs:'4GB • 128GB • 4000mAh', score:6.8 },
    ];

    let results = sample;
    if(prefs){
      results = results.filter(r => r.price >= (parseInt(prefs.priceMin)||0) && r.price <= (parseInt(prefs.priceMax)||9999999));
      if(prefs.brands && prefs.brands.length) {
        const selectedBrands = prefs.brands.split(',');
        results = results.filter(r => selectedBrands.some(b => r.title.toLowerCase().includes(b.toLowerCase())));
      }
    }

    results.sort((a,b)=> b.score - a.score);
    renderItems(results);

    localStorage.setItem('lastResults', JSON.stringify(results));
  }, 1500);

  // Sorting functionality remains the same
  document.getElementById('sortBy')?.addEventListener('change', (e) => {
    const mode = e.target.value;
    const stored = localStorage.getItem('lastResults');
    if(!stored) return;
    let arr = JSON.parse(stored);
    if(mode === 'price-asc') arr.sort((a,b)=> a.price - b.price);
    else if(mode === 'price-desc') arr.sort((a,b)=> b.price - a.price);
    else if(mode === 'rating') arr.sort((a,b)=> b.rating - a.rating);
    else arr.sort((a,b)=> b.score - a.score);
    renderItems(arr);
  });

  // Compare functionality remains the same
  // Compare selected -> save ids and navigate to compare.html
document.getElementById('compareBtn')?.addEventListener('click', () => {
    const selected = Array.from(document.querySelectorAll('.compare-checkbox:checked')).map(c => c.dataset.id);
    if(selected.length < 2) { 
        alert('Select at least two phones to compare.'); 
        return; 
    }
    // Save for compare page
    localStorage.setItem('compareSelection', JSON.stringify(selected));
    // Navigate to compare page
    window.location.href = 'compare.html';
});

  // Event listeners for buttons
  grid.addEventListener('click', (e) => {
    if(e.target.classList.contains('compareBtn') || e.target.closest('.compareBtn')){
      const btn = e.target.classList.contains('compareBtn') ? e.target : e.target.closest('.compareBtn');
      const id = btn.dataset.id;
      const currently = JSON.parse(localStorage.getItem('compareSelection') || '[]');
      if(!currently.includes(id)) currently.push(id);
      if(currently.length > 3) currently.splice(0, currently.length-3);
      localStorage.setItem('compareSelection', JSON.stringify(currently));
      window.location.href = 'compare.html';
    }
    if(e.target.classList.contains('viewBtn') || e.target.closest('.viewBtn')){
      const btn = e.target.classList.contains('viewBtn') ? e.target : e.target.closest('.viewBtn');
      const id = btn.dataset.id;
      alert('View details for: ' + id);
    }
  });
});