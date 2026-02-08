// js/prefs.js
document.addEventListener('DOMContentLoaded', () => {

  // BRAND chips toggle
  document.querySelectorAll('#brandList .chip').forEach(chip => {
    chip.addEventListener('click', () => {
      chip.classList.toggle('bg-blue-500');
      chip.classList.toggle('text-black');
      chip.classList.toggle('font-semibold');
      updateBrandsInput();
    });
  });
  function updateBrandsInput() {
    const selected = Array.from(document.querySelectorAll('#brandList .chip.bg-blue-500')).map(c => c.dataset.brand);
    document.getElementById('brandsSelected').value = selected.join(',');
  }

  // sliders show values
  const mappings = [
    ['wBattery','wBatteryVal'],
    ['wCamera','wCameraVal'],
    ['wPerf','wPerfVal'],
    ['wDisplay','wDisplayVal'],
  ];
  mappings.forEach(([id,v]) => {
    const el = document.getElementById(id), vv=document.getElementById(v);
    if(el && vv){
      vv.textContent = el.value;
      el.addEventListener('input', ()=> vv.textContent = el.value);
    }
  });

  // Get Recommendations button -> collect data and navigate to results page
  document.getElementById('getRecommendations').addEventListener('click', ()=> {
    const form = document.getElementById('prefsForm');
    // collect all fields we care about
    const payload = {
      priceMin: Number(document.getElementById('priceMin').value || 0),
      priceMax: Number(document.getElementById('priceMax').value || 9999999),
      brands: document.getElementById('brandsSelected').value ? document.getElementById('brandsSelected').value.split(',') : [],
      ram: document.getElementById('ram').value,
      storage: document.getElementById('storage').value,
      battery: document.getElementById('battery').value,
      rearCam: document.getElementById('rearCam').value,
      frontCam: document.getElementById('frontCam').value,
      displayType: document.getElementById('displayType').value,
      weights: {
        battery: Number(document.getElementById('wBattery').value),
        camera: Number(document.getElementById('wCamera').value),
        perf: Number(document.getElementById('wPerf').value),
        display: Number(document.getElementById('wDisplay').value),
      },
      extras: {
        ipRating: document.getElementById('ipRating').checked,
        fastCharge: document.getElementById('fastCharge').checked,
        dualSim: document.getElementById('dualSim').checked
      }
    };

    // Save to localStorage so results.html can read it (simple flow, backend later).
    localStorage.setItem('lastPreferences', JSON.stringify(payload));

    // Optionally: Make a POST to your backend API here (example commented)
    /*
    fetch('/api/recommend', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify(payload)
    }).then(r => r.json()).then(data => {
      // store results and go to results page
      localStorage.setItem('lastResults', JSON.stringify(data));
      window.location.href = 'results.html';
    });
    */

    // For now: navigate to results page. results.js will read preferences and fetch/mock results
    window.location.href = 'results.html';
  });
});
