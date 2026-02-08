// js/shared.js
document.addEventListener('DOMContentLoaded', () => {
  // Header template (reuse on every page by placing <div id="site-header"></div>)
  const header = `
    <header class="fixed top-0 left-0 right-0 z-40">
      <nav class="max-w-7xl mx-auto p-4 flex items-center justify-between glass">
        <a href="index.html" class="flex items-center gap-3">
          <div class="text-xl font-extrabold text-gradient bg-clip-text text-transparent" style="background-image:linear-gradient(90deg,#60a5fa,#34d399)">Ai Smartphone Recommender</div>
        </a>

        <div class="hidden md:flex items-center gap-6 text-sm text-slate-200">
          <a href="index.html" class="hover:text-white transition">Home</a>
          <a href="preferences.html" class="hover:text-white transition">Find Smartphone</a>
          <a href="index.html#about" class="hover:text-white transition">About</a>
          <a href="index.html#contact" class="hover:text-white transition">Contact</a>
        </div>

        <div class="hidden md:block">
          <a href="preferences.html" class="px-4 py-2 rounded-md bg-gradient-to-r from-blue-400 to-green-400 text-black font-semibold btn-glow">Get Recommendations</a>
        </div>

        <button id="mobileMenuBtn" class="md:hidden p-2 rounded bg-white/5" aria-label="Open menu">
          <svg width="22" height="22" fill="none" stroke="currentColor" class="text-white"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
        </button>
      </nav>
      <div id="mobileMenu" class="hidden md:hidden bg-black/50 p-4">
        <a href="index.html" class="block py-2">Home</a>
        <a href="preferences.html" class="block py-2">Find Smartphone</a>
        <a href="index.html#about" class="block py-2">About</a>
        <a href="index.html#contact" class="block py-2">Contact</a>
      </div>
    </header>
  `;

  const footer = `
    <footer class="mt-12 py-8">
      <div class="max-w-7xl mx-auto text-slate-400 text-center">
        <div class="mb-3">© 2025 Ai Smartphone Recommender — Built by your team</div>
        <div class="text-sm">Make sure to replace this with your actual team names & links before submission.</div>
      </div>
    </footer>
  `;

  const headerContainer = document.getElementById('site-header');
  if (headerContainer) headerContainer.innerHTML = header;
  const footerContainer = document.getElementById('site-footer');
  if (footerContainer) footerContainer.innerHTML = footer;

  // Mobile menu toggle
  document.getElementById('mobileMenuBtn')?.addEventListener('click', () => {
    const m = document.getElementById('mobileMenu');
    if (!m) return;
    m.classList.toggle('hidden');
  });
});
