// js/results.js (UPDATED)
// Renders results and navigates to compare page when user clicks "Compare Selected"

document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('resultsGrid');

  function showSkeleton(count=6){
    grid.innerHTML = '';
    for(let i=0;i<count;i++){
      const div = document.createElement('div');
      div.className = 'glass rounded-xl p-4';
      div.innerHTML = `
        <div class="skeleton h-44 mb-4"></div>
        <div class="h-4 w-3/4 skeleton mb-2"></div>
        <div class="h-3 w-1/2 skeleton mb-6"></div>
        <div class="flex gap-2">
          <div class="h-10 flex-1 skeleton"></div>
          <div class="h-10 w-24 skeleton"></div>
        </div>
      `;
      grid.appendChild(div);
    }
  }

  function renderItems(items){
    grid.innerHTML = '';
    items.forEach(it => {
      const card = document.createElement('div');
      card.className = 'glass rounded-xl overflow-hidden shadow hover:scale-105 transition';
      card.innerHTML = `
        <img src="${it.image}" alt="${it.title}" class="w-full h-44 object-cover">
        <div class="p-4">
          <div class="flex items-start justify-between">
            <div>
              <h3 class="text-lg font-semibold">${it.title}</h3>
              <p class="text-sm text-slate-300 mt-1">${it.specs || '-'}</p>
            </div>
            <div class="text-right">
              <div class="text-blue-400 font-bold">₹${it.price.toLocaleString()}</div>
              <div class="text-sm text-slate-400">${it.rating} ★</div>
            </div>
          </div>

          <p class="text-sm text-slate-300 mt-3">AI Score: <span class="font-semibold text-green-400">${it.score}/10</span></p>

          <div class="mt-4 flex gap-2">
            <button class="flex-1 py-2 rounded bg-blue-500 text-black viewBtn" data-id="${it.id}">View</button>
            <button class="py-2 px-3 rounded bg-slate-700 compareBtn" data-id="${it.id}">Compare</button>
          </div>

          <div class="mt-3">
            <label class="inline-flex items-center gap-2 text-sm text-slate-200">
              <input type="checkbox" class="compare-checkbox" data-id="${it.id}" />
              Select for compare
            </label>
          </div>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  // Read preferences saved earlier (if any)
  const prefsRaw = localStorage.getItem('lastPreferences');
  const prefs = prefsRaw ? JSON.parse(prefsRaw) : null;

  const storedResults = localStorage.getItem('lastResults');
  showSkeleton(6);
  if(storedResults){
    const items = JSON.parse(storedResults);
    setTimeout(()=> renderItems(items), 700);
  } else {
    // fallback mock data (same as earlier demo)
    setTimeout(()=> {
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
        results = results.filter(r => r.price >= (prefs.priceMin||0) && r.price <= (prefs.priceMax||9999999));
        if(prefs.brands && prefs.brands.length) {
          results = results.filter(r => prefs.brands.some(b => r.title.toLowerCase().includes(b.toLowerCase())));
        }
      }

      results.sort((a,b)=> b.score - a.score);
      renderItems(results);

      localStorage.setItem('lastResults', JSON.stringify(results));
    }, 1100);
  }

  // Sorting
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

  // Compare selected -> save ids and navigate to compare.html
  document.getElementById('compareBtn')?.addEventListener('click', () => {
    const selected = Array.from(document.querySelectorAll('.compare-checkbox:checked')).map(c => c.dataset.id);
    if(selected.length < 2) { alert('Select at least two phones to compare.'); return; }
    // Save for compare page
    localStorage.setItem('compareSelection', JSON.stringify(selected));
    // Navigate to compare page
    window.location.href = 'compare.html';
  });

  // Optional: individual compare button on card -> add item if only that is selected / open compare with that + others
  grid.addEventListener('click', (e) => {
    if(e.target.classList.contains('compareBtn')){
      const id = e.target.dataset.id;
      // add to current selected list or create new
      const currently = JSON.parse(localStorage.getItem('compareSelection') || '[]');
      if(!currently.includes(id)) currently.push(id);
      if(currently.length > 3) currently.splice(0, currently.length-3); // keep last 3
      localStorage.setItem('compareSelection', JSON.stringify(currently));
      window.location.href = 'compare.html';
    }
    if(e.target.classList.contains('viewBtn')){
      const id = e.target.dataset.id;
      // For now open a quick modal? We'll keep it simple and alert
      alert('View details for: ' + id + '. Implement modal or details page later.');
    }
  });

});
