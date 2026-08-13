/* ==========================================================================
   Crème House - JavaScript Interactive Logic (English Version)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================================================
     1. SPA Hash Routing & Navigation
     ========================================================================== */
  const pages = document.querySelectorAll('.page-view');
  const navLinks = document.querySelectorAll('.nav-link, .sub-link, .collection-card, .logo-link');
  const menuToggle = document.getElementById('menu-toggle');
  const mainNav = document.getElementById('main-nav');

  function navigateToPage() {
    let hash = window.location.hash || '#trang-chu';
    
    // Parse query parameters if any (e.g. #cua-hang?cat=macarons)
    let categoryFilter = null;
    if (hash.includes('?')) {
      const parts = hash.split('?');
      hash = parts[0];
      const queryParams = new URLSearchParams(parts[1]);
      categoryFilter = queryParams.get('cat');
    }

    const pageId = `page-${hash.replace('#', '')}`;
    let targetPage = document.getElementById(pageId);

    if (!targetPage) {
      // Fallback to home page if route invalid
      hash = '#trang-chu';
      targetPage = document.getElementById('page-trang-chu');
    }

    // Hide all pages, show target page
    pages.forEach(page => page.classList.remove('active'));
    targetPage.classList.add('active');

    // Update active class on nav links
    const activeRoute = hash;
    document.querySelectorAll('.nav-link').forEach(link => {
      const linkHash = link.getAttribute('href')?.split('?')[0];
      if (linkHash === activeRoute) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Handle specific page activations
    if (hash === '#cua-hang') {
      initializeShop(categoryFilter);
    } else if (hash === '#hop-qua-macaron') {
      initializeBuilder();
    } else if (hash === '#personalized-cake-card') {
      initializeCakeCard();
    } else if (hash === '#chi-tiet-san-pham') {
      const queryStr = window.location.hash.includes('?') ? window.location.hash.split('?')[1] : '';
      const urlParams = new URLSearchParams(queryStr);
      const prodId = urlParams.get('id');
      initializeProductDetails(prodId);
    } else if (hash === '#chinh-sach') {
      const queryStr = window.location.hash.includes('?') ? window.location.hash.split('?')[1] : '';
      const urlParams = new URLSearchParams(queryStr);
      const policyKey = urlParams.get('p');
      initializePolicyPage(policyKey);
    } else if (hash === '#tai-khoan') {
      initializeAccountPage();
    } else if (hash === '#checkout') {
      initializeCheckoutPage();
    } else if (hash === '#order-tracking') {
      initializeOrderTrackingPage();
    } else if (hash === '#journal') {
      initializeJournalPage();
    }

    // Scroll to top on page switch
    window.scrollTo({ top: 0, behavior: 'instant' });
    
    // Close mobile menu if open
    menuToggle.classList.remove('active');
    mainNav.classList.remove('active');
  }

  window.addEventListener('hashchange', navigateToPage);

  // Load products & flavors from backend or LocalStorage
  async function loadAppData() {
    // 1. Initial LocalStorage Seeding from hardcoded defaults if empty
    if (!localStorage.getItem('creme_products')) {
      localStorage.setItem('creme_products', JSON.stringify(products));
    }
    if (!localStorage.getItem('creme_flavors')) {
      localStorage.setItem('creme_flavors', JSON.stringify(flavors));
    }
    const defaultCMS = {
      hero: {
        title: "A Symphony of Exquisite Flavors",
        subtitle: "Indulge in artisanal French patisseries and custom hand-crafted macaron boxes curated by our master chefs.",
        image: "assets/hero.jpg",
        cta_text: "Explore Boutique",
        cta_link: "#cua-hang",
        active: true
      },
      story: {
        title: "Our Parisian Heritage",
        desc: "Crème House traces its lineage to the classical salons of Parisian high society. Every single macaron is piped by hand in our private atelier, using premium almond meal, farm-fresh eggs, and rich organic cream infused with custom botanical notes.",
        image: "assets/ai.png",
        active: true
      },
      promo: {
        title: "Bespoke Gifting",
        desc: "Experience a personalized touch of luxury. Choose a box size from 6 to 24 pieces and fill it with your preferred selection of colorful French macarons.",
        image: "assets/dep.jpeg",
        active: true
      }
    };
    if (!localStorage.getItem('creme_cms')) {
      localStorage.setItem('creme_cms', JSON.stringify(defaultCMS));
    }

    // 2. Load cached data from LocalStorage immediately to render instantly
    products = JSON.parse(localStorage.getItem('creme_products'));
    flavors = JSON.parse(localStorage.getItem('creme_flavors'));
    updateHomepageCMS(JSON.parse(localStorage.getItem('creme_cms')));

    // 3. Try to sync and fetch latest values from Python server API in background (if online)
    try {
      const prodRes = await fetch('/api/products');
      if (prodRes.ok) {
        const prodData = await prodRes.json();
        if (prodData && prodData.length > 0) {
          products = prodData;
          localStorage.setItem('creme_products', JSON.stringify(prodData));
        }
      }
    } catch (e) {}

    try {
      const flavRes = await fetch('/api/custom-box/flavors');
      if (flavRes.ok) {
        const flavData = await flavRes.json();
        if (flavData && flavData.length > 0) {
          flavors = flavData;
          localStorage.setItem('creme_flavors', JSON.stringify(flavData));
        }
      }
    } catch (e) {}
    
    try {
      const cmsRes = await fetch('/api/homepage');
      if (cmsRes.ok) {
        const cmsData = await cmsRes.json();
        localStorage.setItem('creme_cms', JSON.stringify(cmsData));
        updateHomepageCMS(cmsData);
      }
    } catch (e) {}

    // Trigger initial route navigation
    navigateToPage();
  }

  function updateHomepageCMS(cmsData) {
    if (!cmsData) return;
    
    // Update Hero Banner
    const hero = cmsData.hero;
    if (hero && hero.active) {
      const heroTitle = document.querySelector('#page-trang-chu .hero-slide-content h2');
      const heroSub = document.querySelector('#page-trang-chu .hero-slide-content p');
      const heroCta = document.querySelector('#page-trang-chu .hero-slide-content .btn');
      
      if (heroTitle) heroTitle.innerText = hero.title;
      if (heroSub) heroSub.innerText = hero.subtitle;
      if (heroCta) {
        heroCta.innerText = hero.cta_text;
        heroCta.setAttribute('href', hero.cta_link);
      }
      
      // Update background image of the first active slide
      const firstSlide = document.querySelector('#page-trang-chu .hero-slide');
      if (firstSlide && hero.image) {
        firstSlide.style.backgroundImage = `linear-gradient(180deg, rgba(61,37,30,0.5) 0%, rgba(61,37,30,0.8) 100%), url('${hero.image}')`;
      }
    }

    // Update Brand Story (Heritage Preview)
    const story = cmsData.story;
    if (story && story.active) {
      const storySection = document.querySelector('.heritage-preview');
      if (storySection) {
        const titleEl = storySection.querySelector('.story-title');
        const descEl = storySection.querySelector('.story-text');
        
        if (titleEl) titleEl.innerText = story.title;
        if (descEl) descEl.innerText = story.desc;
        if (story.image) {
          storySection.style.backgroundImage = `linear-gradient(rgba(250, 247, 240, 0.92), rgba(250, 247, 240, 0.92)), url('${story.image}')`;
        }
      }
    }

    // Update Promo Banner
    const promo = cmsData.promo;
    if (promo && promo.active) {
      const promoSection = document.querySelector('.promo-builder');
      if (promoSection) {
        const titleEl = promoSection.querySelector('.promo-title');
        const descEl = promoSection.querySelector('.promo-text');
        const imgEl = promoSection.querySelector('.promo-image');
        
        if (titleEl) titleEl.innerText = promo.title;
        if (descEl) descEl.innerText = promo.desc;
        if (imgEl && promo.image) {
          imgEl.style.backgroundImage = `url('${promo.image}')`;
        }
      }
    }
  }

  // Initial load navigation trigger
  loadAppData();

  // Mobile navigation drawer toggle
  menuToggle.addEventListener('click', () => {
    menuToggle.classList.toggle('active');
    mainNav.classList.toggle('active');
  });

  // Sticky header class trigger on scroll
  const mainHeader = document.getElementById('main-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      mainHeader.classList.add('scrolled');
    } else {
      mainHeader.classList.remove('scrolled');
    }
  });


  /* ==========================================================================
     2. Hero Banner Slider Controls
     ========================================================================== */
  const slider = document.getElementById('hero-slider');
  if (slider) {
    const slides = slider.querySelectorAll('.slider-slide');
    const dots = slider.querySelectorAll('.dot');
    const prevBtn = document.getElementById('slider-prev');
    const nextBtn = document.getElementById('slider-next');
    let currentSlide = 0;
    let slideInterval;

    function showSlide(index) {
      slides[currentSlide].classList.remove('active');
      dots[currentSlide].classList.remove('active');
      
      currentSlide = (index + slides.length) % slides.length;
      
      slides[currentSlide].classList.add('active');
      dots[currentSlide].classList.add('active');
    }

    function startAutoSlide() {
      stopAutoSlide();
      slideInterval = setInterval(() => {
        showSlide(currentSlide + 1);
      }, 6000); // 6 seconds auto slide
    }

    function stopAutoSlide() {
      if (slideInterval) clearInterval(slideInterval);
    }

    if (prevBtn && nextBtn) {
      prevBtn.addEventListener('click', () => {
        showSlide(currentSlide - 1);
        startAutoSlide();
      });
      nextBtn.addEventListener('click', () => {
        showSlide(currentSlide + 1);
        startAutoSlide();
      });
    }

    dots.forEach(dot => {
      dot.addEventListener('click', (e) => {
        const index = parseInt(e.target.getAttribute('data-index'));
        showSlide(index);
        startAutoSlide();
      });
    });

    startAutoSlide();
  }


  /* ==========================================================================
     3. Search Overlay Toggle
     ========================================================================== */
  const searchBtn = document.getElementById('search-btn');
  const searchOverlay = document.getElementById('search-overlay');
  const closeSearch = document.getElementById('close-search');
  const searchInput = document.getElementById('search-input');

  if (searchBtn && searchOverlay && closeSearch) {
    searchBtn.addEventListener('click', () => {
      searchOverlay.classList.add('active');
      setTimeout(() => searchInput.focus(), 300);
    });

    closeSearch.addEventListener('click', () => {
      searchOverlay.classList.remove('active');
    });

    // Close on Escape key press
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && searchOverlay.classList.contains('active')) {
        searchOverlay.classList.remove('active');
      }
    });
    
    // Quick search redirection
    searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && searchInput.value.trim() !== '') {
        const query = encodeURIComponent(searchInput.value.trim());
        searchOverlay.classList.remove('active');
        window.location.hash = `#cua-hang?q=${query}`;
      }
    });
  }


  /* ==========================================================================
     4. E-Commerce Product Database
     ========================================================================== */
  let products = [
    {
      "id": "chocolates-1-coffret_de_16_chocolats__16_royale",
      "name": "Coffret de 16 chocolats \"16 Royale\"",
      "category": "chocolates",
      "price": 320000,
      "badge": "",
      "desc": "Luxurious chocolate assortments, perfect for corporate and personal gifting.",
      "image": "assets/prod_chocolates_1_coffret_de_16_chocolats__16_royale.jpg"
    },
    {
      "id": "macarons-1-coffret_de_16_macarons__marie_antoinette",
      "name": "Coffret de 16 macarons \"Marie-Antoinette\"",
      "category": "macarons",
      "price": 490000,
      "badge": "",
      "desc": "Classic double-layered macaron biscuit filled with rich cream.",
      "image": "assets/prod_macarons_1_coffret_de_16_macarons__marie_antoinette.jpg"
    },
    {
      "id": "macarons-2-coffret_de_8_macarons__bonjour_paris",
      "name": "Coffret de 8 macarons \"Bonjour Paris\"",
      "category": "macarons",
      "price": 490000,
      "badge": "Organic",
      "desc": "Handcrafted using organic sugar and slow-whipped meringue.",
      "image": "assets/prod_macarons_2_coffret_de_8_macarons__bonjour_paris.jpg"
    },
    {
      "id": "teas-1-ladur_e_wreath__gift_set",
      "name": "\"Ladurée Wreath\" gift set",
      "category": "teas",
      "price": 580000,
      "badge": "",
      "desc": "Exquisite loose leaf tea selected from the finest plantations worldwide.",
      "image": "assets/prod_teas_1_ladur_e_wreath__gift_set.jpg"
    },
    {
      "id": "macarons-3-laduree_wreath__16_macarons_gift_box",
      "name": "\"Laduree Wreath\" 16 macarons gift box",
      "category": "macarons",
      "price": 490000,
      "badge": "",
      "desc": "The perfect sweet treat, crunchy on the outside, creamy on the inside.",
      "image": "assets/prod_macarons_3_laduree_wreath__16_macarons_gift_box.jpg"
    },
    {
      "id": "chocolates-2-assortiment_de_glaces__vanille___chocolat",
      "name": "Assortiment de Glaces \"Vanille & Chocolat\"",
      "category": "chocolates",
      "price": 290000,
      "badge": "Organic",
      "desc": "Rich cocoa ganache cores coated in organic dark chocolate shell.",
      "image": "assets/prod_chocolates_2_assortiment_de_glaces__vanille___chocolat.jpg"
    },
    {
      "id": "pastries-1-assortiment_de_glaces__vanille___framboise",
      "name": "Assortiment de Glaces \"Vanille & Framboise\"",
      "category": "pastries",
      "price": 155000,
      "badge": "",
      "desc": "Classic French breakfast patisserie baked fresh in our ovens daily.",
      "image": "assets/prod_pastries_1_assortiment_de_glaces__vanille___framboise.jpg"
    },
    {
      "id": "chocolates-3-chocolate_ice_cream",
      "name": "Chocolate Ice Cream",
      "category": "chocolates",
      "price": 290000,
      "badge": "",
      "desc": "Gourmet chocolate truffles dusted with premium cocoa powder.",
      "image": "assets/prod_chocolates_3_chocolate_ice_cream.jpg"
    },
    {
      "id": "pastries-2-raspberry_ice_cream",
      "name": "Raspberry Ice Cream",
      "category": "pastries",
      "price": 155000,
      "badge": "Organic",
      "desc": "A rich, creamy filling encased in delicate and crispy baked puff pastry.",
      "image": "assets/prod_pastries_2_raspberry_ice_cream.jpg"
    },
    {
      "id": "pastries-3-vanilla_ice_cream",
      "name": "Vanilla Ice Cream",
      "category": "pastries",
      "price": 155000,
      "badge": "",
      "desc": "Crafted by our master chefs following legacy Paris tea room recipes.",
      "image": "assets/prod_pastries_3_vanilla_ice_cream.jpg"
    },
    {
      "id": "macarons-4-floral__18_macarons_gift_box",
      "name": "\"Floral\" 18 macarons gift box",
      "category": "macarons",
      "price": 490000,
      "badge": "Best Seller",
      "desc": "A delicate blend of natural flavorings and fine sugar meringue.",
      "image": "assets/prod_macarons_4_floral__18_macarons_gift_box.jpg"
    },
    {
      "id": "macarons-5-gourmandise__24_macarons_gift_box",
      "name": "\"Gourmandise\" 24 macarons gift box",
      "category": "macarons",
      "price": 490000,
      "badge": "",
      "desc": "Melt-in-your-mouth luxury cookie with vibrant natural colors.",
      "image": "assets/prod_macarons_5_gourmandise__24_macarons_gift_box.jpg"
    },
    {
      "id": "macarons-6-napol_on__18_macarons_gift_box",
      "name": "\"Napoléon\" 18 macarons gift box",
      "category": "macarons",
      "price": 490000,
      "badge": "New Arrival",
      "desc": "Gourmet macaron shell filled with legacy fruit-infused chocolate ganache.",
      "image": "assets/prod_macarons_6_napol_on__18_macarons_gift_box.jpg"
    },
    {
      "id": "macarons-7-brocart__24_macarons_gift_box",
      "name": "\"Brocart\" 24 macarons gift box",
      "category": "macarons",
      "price": 490000,
      "badge": "",
      "desc": "Signature creation featuring a crisp crust and velvety center.",
      "image": "assets/prod_macarons_7_brocart__24_macarons_gift_box.jpg"
    },
    {
      "id": "macarons-8-coffret_de_18_macarons__p_ques_2024",
      "name": "Coffret de 18 macarons \"Pâques 2024\"",
      "category": "macarons",
      "price": 490000,
      "badge": "Organic",
      "desc": "Delicate almond meringue shell filled with rich white chocolate ganache.",
      "image": "assets/prod_macarons_8_coffret_de_18_macarons__p_ques_2024.jpg"
    },
    {
      "id": "teas-2-th_i_re__gien_x_ladur_e",
      "name": "Théière \"Gien x Ladurée\"",
      "category": "teas",
      "price": 380000,
      "badge": "Organic",
      "desc": "The perfect afternoon tea companion, rich in antioxidants and aroma.",
      "image": "assets/prod_teas_2_th_i_re__gien_x_ladur_e.jpg"
    },
    {
      "id": "pastries-4-assortiment__ladur_e_x_maison_matisse",
      "name": "Matcha Garden Gateau",
      "category": "pastries",
      "price": 750000,
      "badge": "Best Seller",
      "desc": "Premium Uji matcha sponge, white chocolate curls, and organic red bean cream.",
      "image": "assets/la.jpg"
    },
    {
      "id": "pastries-5-tote_bag__maison_matisse",
      "name": "Tote bag \"Maison Matisse\"",
      "category": "pastries",
      "price": 155000,
      "badge": "",
      "desc": "Traditional Parisian morning treat, airy on the inside with a crunchy crust.",
      "image": "assets/prod_pastries_5_tote_bag__maison_matisse.jpg"
    },
    {
      "id": "chocolates-4-coffret_de_16_rochers",
      "name": "Coffret de 16 Rochers",
      "category": "chocolates",
      "price": 320000,
      "badge": "Best Seller",
      "desc": "Dark chocolate bars with roasted hazelnut inclusions.",
      "image": "assets/prod_chocolates_4_coffret_de_16_rochers.jpg"
    },
    {
      "id": "teas-3-assortiment__tea_time_ladur_e_x_casablanca",
      "name": "Assortiment \"Tea Time Ladurée x Casablanca\"",
      "category": "teas",
      "price": 380000,
      "badge": "",
      "desc": "Soothing herbal infusion notes, ideal for tea salon pairings.",
      "image": "assets/prod_teas_3_assortiment__tea_time_ladur_e_x_casablanca.jpg"
    },
    {
      "id": "pastries-6-assortiment__grande_escapade",
      "name": "Assortiment \"Grande Escapade\"",
      "category": "pastries",
      "price": 155000,
      "badge": "New Arrival",
      "desc": "Delectable sweet roll with rich chocolate cream filling.",
      "image": "assets/prod_pastries_6_assortiment__grande_escapade.jpg"
    },
    {
      "id": "pastries-7-assortiment__casablanca__mon_amour",
      "name": "Assortiment \"Casablanca, Mon Amour\"",
      "category": "pastries",
      "price": 155000,
      "badge": "",
      "desc": "Decadent puff pastry filled with caramel custard cream.",
      "image": "assets/prod_pastries_7_assortiment__casablanca__mon_amour.jpg"
    },
    {
      "id": "chocolates-5-coffret_de_16_chocolats__75_champs_elys_es",
      "name": "Coffret de 16 chocolats \"75 Champs Elysées\"",
      "category": "chocolates",
      "price": 320000,
      "badge": "",
      "desc": "Smooth milk chocolate tabs infused with delicate vanilla seeds.",
      "image": "assets/prod_chocolates_5_coffret_de_16_chocolats__75_champs_elys_es.jpg"
    },
    {
      "id": "pastries-8-le_petit_livre_de_p_tisserie_ladur_e",
      "name": "Le petit livre de pâtisserie Ladurée",
      "category": "pastries",
      "price": 155000,
      "badge": "Organic",
      "desc": "Golden flaky pastry layers made with 100% fine Normandy butter.",
      "image": "assets/prod_pastries_8_le_petit_livre_de_p_tisserie_ladur_e.jpg"
    },
    {
      "id": "teas-4-gourmet_gift__assortment",
      "name": "\"Gourmet Gift\" assortment",
      "category": "teas",
      "price": 580000,
      "badge": "Best Seller",
      "desc": "Classic English Breakfast blend with robust, full-bodied malty notes.",
      "image": "assets/prod_teas_4_gourmet_gift__assortment.jpg"
    },
    {
      "id": "chocolates-6-lala___le_lapin",
      "name": "« LALA » le Lapin",
      "category": "chocolates",
      "price": 290000,
      "badge": "New Arrival",
      "desc": "Fine chocolate pearls in a signature collectable tin box.",
      "image": "assets/prod_chocolates_6_lala___le_lapin.jpg"
    },
    {
      "id": "teas-5-pink_gourmet__gift_set",
      "name": "\"Pink Gourmet\" gift set",
      "category": "teas",
      "price": 580000,
      "badge": "",
      "desc": "Delicate green tea leaves scented with fresh jasmine blossoms.",
      "image": "assets/prod_teas_5_pink_gourmet__gift_set.jpg"
    },
    {
      "id": "teas-6-coffret_cadeau_prestige__ladur_e",
      "name": "Coffret cadeau prestige \"Ladurée\"",
      "category": "teas",
      "price": 580000,
      "badge": "New Arrival",
      "desc": "Zesty herbal blend of chamomile, wild mint, and lemongrass.",
      "image": "assets/prod_teas_6_coffret_cadeau_prestige__ladur_e.jpg"
    },
    {
      "id": "chocolates-7-bougie_guimauve_ladur_e",
      "name": "Bougie Guimauve Ladurée",
      "category": "chocolates",
      "price": 290000,
      "badge": "",
      "desc": "Traditional French chocolate dragées with a sugar glazed coat.",
      "image": "assets/prod_chocolates_7_bougie_guimauve_ladur_e.jpg"
    },
    {
      "id": "teas-7-coffret_d_gustation_de_langues_de_chat",
      "name": "Coffret dégustation de Langues de Chat",
      "category": "teas",
      "price": 580000,
      "badge": "",
      "desc": "Organic Earl Grey tea infused with natural bergamot extract.",
      "image": "assets/prod_teas_7_coffret_d_gustation_de_langues_de_chat.jpg"
    },
    {
      "id": "chocolates-8-ourson_guimauve_ladur_e_xxl",
      "name": "Ourson Guimauve Ladurée XXL",
      "category": "chocolates",
      "price": 290000,
      "badge": "Organic",
      "desc": "Premium cacao chocolates crafted in small batches by master chocolatiers.",
      "image": "assets/prod_chocolates_8_ourson_guimauve_ladur_e_xxl.jpg"
    },
    {
      "id": "teas-8-coffret_cadeau_de_6_douceurs___personnaliser",
      "name": "Coffret cadeau de 6 douceurs à personnaliser",
      "category": "teas",
      "price": 580000,
      "badge": "Organic",
      "desc": "A premium blend of black teas, floral petals, and organic citrus peel.",
      "image": "assets/prod_teas_8_coffret_cadeau_de_6_douceurs___personnaliser.jpg"
    }
  ];


  /* ==========================================================================
     5. Shop Page Rendering & Filters
     ========================================================================== */
  const gridContainer = document.getElementById('products-grid');
  const countLabel = document.getElementById('product-count');
  const sortSelect = document.getElementById('sort-select');
  const catButtons = document.querySelectorAll('.cat-btn');

  let currentCategory = 'all';
  let searchQuery = '';

  function initializeShop(categoryFromHash = null) {
    if (categoryFromHash) {
      currentCategory = categoryFromHash;
      catButtons.forEach(btn => {
        if (btn.getAttribute('data-filter') === categoryFromHash) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });
    }

    // Extract search query if present in hash URL
    const hash = window.location.hash;
    if (hash.includes('?q=')) {
      const parts = hash.split('?q=');
      searchQuery = decodeURIComponent(parts[1]);
    } else {
      searchQuery = '';
    }

    renderProducts();
  }

  function renderProducts() {
    if (!gridContainer) return;

    let filtered = products;

    // Category filter
    if (currentCategory !== 'all') {
      filtered = filtered.filter(p => p.category === currentCategory);
      // Update Category Title Banner
      const categoryTitles = {
        macarons: 'Exquisite Macarons',
        pastries: 'Patisserie Pastries',
        chocolates: 'Artisanal Chocolates',
        teas: 'Fine Teas & Gifts'
      };
      document.getElementById('shop-category-title').innerText = categoryTitles[currentCategory] || 'Patisserie Shop';
    } else {
      document.getElementById('shop-category-title').innerText = 'Our Collections';
    }

    // Search query filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(p => p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q));
      document.getElementById('shop-category-title').innerText = `Search Results for: "${searchQuery}"`;
    }

    // Sort sorting
    const sortBy = sortSelect ? sortSelect.value : 'default';
    if (sortBy === 'price-low') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      filtered.sort((a, b) => b.price - a.price);
    }

    // Count
    countLabel.innerText = `Showing ${filtered.length} products`;

    // Render cards HTML
    gridContainer.innerHTML = '';
    
    if (filtered.length === 0) {
      gridContainer.innerHTML = '<div class="no-products text-center" style="grid-column: 1/-1; padding: 40px; color: var(--color-text-muted);">No products found matching your search.</div>';
      return;
    }

    filtered.forEach(p => {
      const card = document.createElement('div');
      card.className = 'product-card';
      card.style.cursor = 'pointer';
      card.innerHTML = `
        <div class="prod-img-wrapper">
          ${p.badge ? `<span class="prod-badge">${p.badge}</span>` : ''}
          <img src="${p.image}" alt="${p.name}" class="prod-img">
        </div>
        <div class="prod-info">
          <div>
            <span class="prod-category">${p.category}</span>
            <h3 class="prod-name">${p.name}</h3>
            <p class="text-muted" style="font-size:0.75rem; margin-bottom:15px; line-height:1.4;">${p.desc}</p>
          </div>
          <div>
            <div class="prod-price">${p.price.toLocaleString('vi-VN')}đ</div>
            <button class="btn btn-luxury-dark-full btn-add-product" data-id="${p.id}">ADD TO BAG</button>
          </div>
        </div>
      `;
      
      // Card click event triggers product details page
      card.addEventListener('click', (e) => {
        if (!e.target.classList.contains('btn-add-product') && !e.target.closest('.btn-add-product')) {
          window.location.hash = `#chi-tiet-san-pham?id=${p.id}`;
        }
      });
      
      gridContainer.appendChild(card);
    });

    // Add Cart button listeners
    gridContainer.querySelectorAll('.btn-add-product').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation(); // Stop click from bubbling up to parent card detail link
        const prodId = e.target.getAttribute('data-id');
        const product = products.find(p => p.id === prodId);
        if (product) {
          addToCart({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            qty: 1,
            details: 'Freshly baked and hand-delivered.'
          });
          openCartDrawer();
        }
      });
    });
  }

  // Sidebar filter listeners
  catButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      catButtons.forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      currentCategory = e.target.getAttribute('data-filter');
      // Update hash clean query parameters
      window.location.hash = currentCategory === 'all' ? '#cua-hang' : `#cua-hang?cat=${currentCategory}`;
    });
  });

  if (sortSelect) {
    sortSelect.addEventListener('change', renderProducts);
  }


  /* ==========================================================================
     6. Custom Macaron Box Builder (Interactive Workshop)
     ========================================================================== */
  let flavors = [
    { name: 'Bourbon Vanilla', color: '#FFFDD0', fontColor: '#3D251E' },
    { name: 'Pistachio', color: '#C3E3C3', fontColor: '#3D251E' },
    { name: 'Rose Petal', color: '#FFD1DC', fontColor: '#3D251E' },
    { name: 'Salted Caramel', color: '#E6C29E', fontColor: '#3D251E' },
    { name: 'Dark Chocolate', color: '#68453F', fontColor: '#FAF7F0' },
    { name: 'Tangy Raspberry', color: '#E30B5C', fontColor: '#FAF7F0' },
    { name: 'Marie-Antoinette Tea', color: '#B3D6E4', fontColor: '#3D251E' },
    { name: 'Roasted Coffee', color: '#D6C0A4', fontColor: '#3D251E' }
  ];

  let selectedBoxSize = 12;
  let selectedBoxPrice = 390000;
  let selectedBoxName = 'Prestige Box (12 pcs)';
  let builderContents = [];

  const sizeCards = document.querySelectorAll('.box-size-card');
  const flavorGrid = document.getElementById('flavor-selector-grid');
  const trayGrid = document.getElementById('box-tray-grid');
  const progressBar = document.getElementById('box-progress-bar');
  const currentCountText = document.getElementById('current-macaron-count');
  const targetCountText = document.getElementById('target-macaron-count');
  const totalBoxPriceText = document.getElementById('box-total-price');
  const selectedBoxNameText = document.getElementById('selected-box-name');
  const addBoxToCartBtn = document.getElementById('btn-add-box-to-cart');
  const clearBoxBtn = document.getElementById('btn-clear-box');
  const builderHelpText = document.getElementById('builder-help-text');

  function initializeBuilder() {
    renderFlavorButtons();
    updateBuilderUI();
  }

  // Handle Box Size cards clicks
  sizeCards.forEach(card => {
    card.addEventListener('click', (e) => {
      const targetCard = e.target.closest('.box-size-card');
      sizeCards.forEach(c => c.classList.remove('active'));
      targetCard.classList.add('active');

      selectedBoxSize = parseInt(targetCard.getAttribute('data-size'));
      selectedBoxPrice = parseFloat(targetCard.getAttribute('data-price'));
      selectedBoxName = targetCard.getAttribute('data-name');
      
      // If content overflows new box size, truncate it
      if (builderContents.length > selectedBoxSize) {
        builderContents = builderContents.slice(0, selectedBoxSize);
      }

      updateBuilderUI();
      renderFlavorButtons(); // Refresh counts on flavor cards
    });
  });

  function renderFlavorButtons() {
    if (!flavorGrid) return;
    
    flavorGrid.innerHTML = '';
    flavors.forEach(flavor => {
      // Calculate how many of this flavor are in current box
      const count = builderContents.filter(f => f.name === flavor.name).length;
      
      const card = document.createElement('button');
      card.className = 'flavor-btn';
      card.innerHTML = `
        <div class="flavor-dot" style="background-color: ${flavor.color};"></div>
        <span class="flavor-name">${flavor.name}</span>
        ${count > 0 ? `<span class="flavor-count-badge">${count}</span>` : ''}
      `;
      
      card.addEventListener('click', () => {
        if (builderContents.length < selectedBoxSize) {
          builderContents.push(flavor);
          updateBuilderUI();
          renderFlavorButtons(); // Refresh counts
        }
      });
      
      flavorGrid.appendChild(card);
    });
  }

  function updateBuilderUI() {
    if (!trayGrid) return;

    // Update Text Labels
    currentCountText.innerText = builderContents.length;
    targetCountText.innerText = selectedBoxSize;
    totalBoxPriceText.innerText = selectedBoxPrice.toLocaleString('en-US') + 'đ';
    selectedBoxNameText.innerText = selectedBoxName;

    // Progress Bar
    const percent = (builderContents.length / selectedBoxSize) * 100;
    progressBar.style.width = `${percent}%`;

    // Redraw Box Tray Grid
    trayGrid.innerHTML = '';
    trayGrid.className = `box-tray-grid grid-${selectedBoxSize}`;
    
    // Fill slot elements
    for (let i = 0; i < selectedBoxSize; i++) {
      const slot = document.createElement('div');
      slot.className = 'macaron-slot';
      
      if (i < builderContents.length) {
        const macaron = builderContents[i];
        slot.innerHTML = `
          <div class="macaron-bubble" style="background-color: ${macaron.color};">
            <span class="remove-item" data-index="${i}">&times;</span>
          </div>
        `;
        
        // Remove item listener
        slot.querySelector('.remove-item').addEventListener('click', (e) => {
          e.stopPropagation(); // Avoid triggering bubbles clicks
          const removeIdx = parseInt(e.target.getAttribute('data-index'));
          builderContents.splice(removeIdx, 1);
          updateBuilderUI();
          renderFlavorButtons();
        });
      } else {
        // Empty placeholder slots
        slot.innerHTML = '<span style="opacity: 0.15; font-size: 0.7rem;"><i class="fa-solid fa-cookie"></i></span>';
      }
      
      trayGrid.appendChild(slot);
    }

    // Enable/Disable checkout add button
    if (builderContents.length === selectedBoxSize) {
      addBoxToCartBtn.disabled = false;
      builderHelpText.innerHTML = '<span style="color:var(--color-sage-dark); font-weight:600;"><i class="fa-solid fa-circle-check"></i> Gift box complete! Ready to add.</span>';
    } else {
      addBoxToCartBtn.disabled = true;
      builderHelpText.innerText = `Please add ${selectedBoxSize - builderContents.length} more macarons to complete your gift box.`;
    }
  }

  // Clear Box logic
  if (clearBoxBtn) {
    clearBoxBtn.addEventListener('click', () => {
      builderContents = [];
      updateBuilderUI();
      renderFlavorButtons();
    });
  }

  // Add Complete Box to Cart
  if (addBoxToCartBtn) {
    addBoxToCartBtn.addEventListener('click', () => {
      if (builderContents.length === selectedBoxSize) {
        // Aggregate flavor counts to make a nice descriptions label
        const counts = {};
        builderContents.forEach(f => {
          counts[f.name] = (counts[f.name] || 0) + 1;
        });
        const detailsString = Object.entries(counts)
          .map(([name, count]) => `${count}x ${name}`)
          .join(', ');
        
        addToCart({
          id: `custom-box-${Date.now()}`,
          name: selectedBoxName,
          price: selectedBoxPrice,
          image: 'assets/macaron_box.jpg',
          qty: 1,
          details: `Custom selection: ${detailsString}`
        });

        // Clear builder
        builderContents = [];
        updateBuilderUI();
        renderFlavorButtons();
        
        // Open Cart side drawer
        openCartDrawer();
      }
    });
  }


  /* ==========================================================================
     7. Shopping Cart State Manager (LocalStorage Persistent)
     ========================================================================== */
  let cart = JSON.parse(localStorage.getItem('creme_house_cart')) || [];
  
  const cartBtn = document.getElementById('cart-btn');
  const cartDrawer = document.getElementById('cart-drawer');
  const cartDrawerOverlay = document.getElementById('cart-drawer-overlay');
  const closeCart = document.getElementById('close-cart');
  const cartEmptyState = document.getElementById('cart-empty-state');
  const cartBodyState = document.getElementById('cart-body-state');
  const cartItemsList = document.getElementById('cart-items-list');
  const cartSubtotalText = document.getElementById('cart-subtotal');
  const cartTotalText = document.getElementById('cart-total');
  const cartBadge = document.getElementById('cart-badge');
  const cartDrawerCount = document.getElementById('cart-drawer-count');
  const cartShopNowBtn = document.getElementById('btn-cart-shop-now');

  // Trigger Open Cart
  function openCartDrawer() {
    cartDrawer.classList.add('active');
    cartDrawerOverlay.classList.add('active');
    document.body.style.overflow = 'hidden'; // Stop scrolling
  }

  function closeCartDrawer() {
    cartDrawer.classList.remove('active');
    cartDrawerOverlay.classList.remove('active');
    document.body.style.overflow = 'auto'; // Resume scroll
  }

  if (cartBtn) cartBtn.addEventListener('click', openCartDrawer);
  if (closeCart) closeCart.addEventListener('click', closeCartDrawer);
  if (cartDrawerOverlay) cartDrawerOverlay.addEventListener('click', closeCartDrawer);
  if (cartShopNowBtn) {
    cartShopNowBtn.addEventListener('click', (e) => {
      closeCartDrawer();
    });
  }

  function saveCart() {
    localStorage.setItem('creme_house_cart', JSON.stringify(cart));
    renderCart();
  }

  function addToCart(newItem) {
    const user = localStorage.getItem('creme_user');
    if (!user) {
      alert("S'il vous plaît! Please log in or register a Crème Club account to add items to your bag.");
      window.location.hash = '#tai-khoan';
      return;
    }

    const isCustom = newItem.id.startsWith('custom-box');
    const existing = cart.find(item => item.id === newItem.id && !isCustom);
    
    if (existing) {
      existing.qty += newItem.qty;
    } else {
      cart.push(newItem);
    }
    
    saveCart();
  }

  function updateQuantity(index, delta) {
    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
      cart.splice(index, 1);
    }
    saveCart();
  }

  function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
  }

  function renderCart() {
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    if (cartBadge) cartBadge.innerText = totalItems;
    if (cartDrawerCount) cartDrawerCount.innerText = `${totalItems} ${totalItems === 1 ? 'item' : 'items'}`;

    if (cart.length === 0) {
      cartEmptyState.style.display = 'flex';
      cartBodyState.style.display = 'none';
      return;
    }

    cartEmptyState.style.display = 'none';
    cartBodyState.style.display = 'flex';

    if (cartItemsList) {
      cartItemsList.innerHTML = '';
      
      let subtotal = 0;

      cart.forEach((item, idx) => {
        const itemCost = item.price * item.qty;
        subtotal += itemCost;

        const itemEl = document.createElement('div');
        itemEl.className = 'cart-item';
        itemEl.innerHTML = `
          <img src="${item.image}" alt="${item.name}" class="cart-item-img">
          <div class="cart-item-info">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 5px;">
              <div>
                <h4 class="cart-item-name" style="margin: 0; font-family: var(--font-serif); font-size: 0.95rem; color: var(--color-chocolate);">${item.name}</h4>
                <p class="cart-item-details" style="margin: 2px 0 0 0; font-size: 0.72rem; color: var(--color-text-muted); line-height: 1.3;">${item.details}</p>
              </div>
              <button class="remove-cart-item-btn" data-idx="${idx}" style="background: none; border: none; color: #a98d67; cursor: pointer; font-size: 0.8rem; padding: 2px 0 2px 10px; transition: var(--transition-fast);" aria-label="Remove item">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
            <div class="cart-item-bottom">
              <div class="quantity-controller">
                <button class="qty-btn btn-qty-minus" data-idx="${idx}">-</button>
                <span class="qty-val">${item.qty}</span>
                <button class="qty-btn btn-qty-plus" data-idx="${idx}">+</button>
              </div>
              <span class="cart-item-price">${itemCost.toLocaleString('en-US')}đ</span>
            </div>
          </div>
        `;
        cartItemsList.appendChild(itemEl);
      });

      // Update subtotals dynamically
      const shippingFee = subtotal < 800000 ? 50000 : 0;
      const totalAmount = subtotal + shippingFee;

      cartSubtotalText.innerText = subtotal.toLocaleString('en-US') + 'đ';
      
      const cartDeliveryText = document.getElementById('cart-delivery');
      if (cartDeliveryText) {
        if (shippingFee === 0) {
          cartDeliveryText.innerText = 'Complimentary';
          cartDeliveryText.classList.add('green-text');
        } else {
          cartDeliveryText.innerText = shippingFee.toLocaleString('en-US') + 'đ';
          cartDeliveryText.classList.remove('green-text');
        }
      }
      cartTotalText.innerText = totalAmount.toLocaleString('en-US') + 'đ';
      
      // Hook quantity events
      cartItemsList.querySelectorAll('.btn-qty-minus').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const idx = parseInt(e.currentTarget.getAttribute('data-idx'));
          updateQuantity(idx, -1);
        });
      });

      cartItemsList.querySelectorAll('.btn-qty-plus').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const idx = parseInt(e.currentTarget.getAttribute('data-idx'));
          updateQuantity(idx, 1);
        });
      });

      // Hook remove events
      cartItemsList.querySelectorAll('.remove-cart-item-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const idx = parseInt(e.currentTarget.getAttribute('data-idx'));
          removeFromCart(idx);
        });
      });
    }
  }

  // Initial Cart load
  renderCart();


  /* ==========================================================================
     8. Checkout & Mock Orders Processing
     ========================================================================== */
  const triggerCheckoutBtn = document.getElementById('btn-trigger-checkout');
  
  if (triggerCheckoutBtn) {
    triggerCheckoutBtn.addEventListener('click', () => {
      closeCartDrawer();
      window.location.hash = '#checkout';
    });
  }

  // Helper to get cart numbers matching the 50k delivery fee rule
  function getCartSummaryValues() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const deliveryFee = subtotal < 800000 && subtotal > 0 ? 50000 : 0;
    const total = subtotal + deliveryFee;
    return { subtotal, deliveryFee, total };
  }

  function renderCheckoutSummary() {
    const summaryItemsContainer = document.getElementById('checkout-summary-items');
    const checkoutSubtotalText = document.getElementById('checkout-subtotal');
    const checkoutDeliveryText = document.getElementById('checkout-delivery');
    const checkoutTotalText = document.getElementById('checkout-total');

    if (!summaryItemsContainer) return;

    summaryItemsContainer.innerHTML = '';
    
    if (cart.length === 0) {
      summaryItemsContainer.innerHTML = '<p class="text-muted" style="text-align: center; padding: 20px 0; font-family: var(--font-serif); font-size: 0.85rem;">Your cart is empty.</p>';
      if (checkoutSubtotalText) checkoutSubtotalText.innerText = '0đ';
      if (checkoutDeliveryText) checkoutDeliveryText.innerText = '0đ';
      if (checkoutTotalText) checkoutTotalText.innerText = '0đ';
      return;
    }

    cart.forEach(item => {
      const itemEl = document.createElement('div');
      itemEl.className = 'checkout-summary-item';
      itemEl.innerHTML = `
        <img src="${item.image}" alt="${item.name}" class="checkout-summary-item-img">
        <div class="checkout-summary-item-info">
          <h4 class="checkout-summary-item-name" style="margin: 0; font-family: var(--font-serif); font-size: 0.95rem; color: var(--color-chocolate);">${item.name}</h4>
          <span class="checkout-summary-item-qty" style="font-size: 0.72rem; color: var(--color-text-muted);">Qty: ${item.qty} | ${item.details}</span>
        </div>
        <span class="checkout-summary-item-price" style="font-size: 0.85rem; font-weight: 600; color: var(--color-chocolate); margin-left: auto;">${(item.price * item.qty).toLocaleString('en-US')}đ</span>
      `;
      summaryItemsContainer.appendChild(itemEl);
    });

    const values = getCartSummaryValues();
    if (checkoutSubtotalText) checkoutSubtotalText.innerText = values.subtotal.toLocaleString('en-US') + 'đ';
    if (checkoutDeliveryText) {
      if (values.deliveryFee === 0) {
        checkoutDeliveryText.innerText = 'Complimentary';
        checkoutDeliveryText.style.color = 'var(--color-sage-dark)';
      } else {
        checkoutDeliveryText.innerText = values.deliveryFee.toLocaleString('en-US') + 'đ';
        checkoutDeliveryText.style.color = 'var(--color-chocolate)';
      }
    }
    if (checkoutTotalText) checkoutTotalText.innerText = values.total.toLocaleString('en-US') + 'đ';
  }

  let checkoutOrderId = '';
  let qrTimerInterval = null;

  function initializeCheckoutPage() {
    // 1. Render items summary
    renderCheckoutSummary();

    // 2. Pre-fill logged-in user if available
    const user = JSON.parse(localStorage.getItem('creme_user') || 'null');
    const nameInput = document.getElementById('checkout-name');
    const emailInput = document.getElementById('checkout-email');
    if (user) {
      if (nameInput && !nameInput.value) nameInput.value = user.name || '';
      if (emailInput && !emailInput.value) emailInput.value = user.email || '';
    }

    // Set default checkout date to tomorrow if not set
    const dateInput = document.getElementById('checkout-date');
    if (dateInput && !dateInput.value) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      dateInput.value = tomorrow.toISOString().split('T')[0];
      dateInput.min = tomorrow.toISOString().split('T')[0];
    }

    // 3. Payment Option Toggle handling
    const payMethodCards = document.querySelectorAll('input[name="payment-method"]');
    const cardSubform = document.getElementById('payment-card-details-form');
    const qrSubform = document.getElementById('payment-qr-details-block');
    const codSubform = document.getElementById('payment-cod-details-block');

    function toggleSubforms() {
      const activeMethod = document.querySelector('input[name="payment-method"]:checked')?.value;
      if (cardSubform) cardSubform.style.display = activeMethod === 'card' ? 'block' : 'none';
      if (qrSubform) qrSubform.style.display = activeMethod === 'qr' ? 'block' : 'none';
      if (codSubform) codSubform.style.display = activeMethod === 'cod' ? 'block' : 'none';

      if (activeMethod === 'qr') {
        setupQRDetails();
      } else {
        if (qrTimerInterval) clearInterval(qrTimerInterval);
      }
    }

    payMethodCards.forEach(radio => {
      radio.addEventListener('change', toggleSubforms);
    });

    // Init display
    toggleSubforms();

    // 4. Input masking & formatting
    const cardNumberInput = document.getElementById('card-number');
    if (cardNumberInput) {
      cardNumberInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        let formatted = '';
        for (let i = 0; i < value.length; i++) {
          if (i > 0 && i % 4 === 0) formatted += ' ';
          formatted += value[i];
        }
        e.target.value = formatted;
      });
    }

    const cardExpiryInput = document.getElementById('card-expiry');
    if (cardExpiryInput) {
      cardExpiryInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        if (value.length > 2) {
          e.target.value = value.slice(0, 2) + '/' + value.slice(2, 4);
        } else {
          e.target.value = value;
        }
      });
    }

    // 5. Setup QR Details Function
    function setupQRDetails() {
      const qrOrderIdText = document.getElementById('qr-order-id');
      const qrOrderTotalText = document.getElementById('qr-order-total');
      const timerVal = document.getElementById('qr-timer');
      
      if (!checkoutOrderId) {
        const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        checkoutOrderId = `CRH-${dateStr}-${Math.floor(10000 + Math.random() * 90000)}`;
      }

      if (qrOrderIdText) qrOrderIdText.innerText = checkoutOrderId;
      const values = getCartSummaryValues();
      if (qrOrderTotalText) qrOrderTotalText.innerText = values.total.toLocaleString('en-US') + 'đ';
      
      // Draw realistic QR code dynamically
      drawRealisticQRCode('qr-canvas', checkoutOrderId + '|' + values.total);

      // Start 5 min countdown
      if (qrTimerInterval) clearInterval(qrTimerInterval);
      let timeLeft = 300; 
      
      const timerStatus = document.querySelector('.timer-status');
      if (timerStatus) {
        timerStatus.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Waiting for payment...';
      }

      function updateCountdown() {
        const min = Math.floor(timeLeft / 60);
        const sec = timeLeft % 60;
        if (timerVal) {
          timerVal.innerText = `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
        }
        if (timeLeft <= 0) {
          clearInterval(qrTimerInterval);
          if (timerVal) timerVal.innerText = "00:00";
          if (timerStatus) timerStatus.innerHTML = '<span style="color:#d9534f; font-weight:600;"><i class="fa-solid fa-triangle-exclamation"></i> QR Code Expired</span>';
        }
        timeLeft--;
      }
      updateCountdown();
      qrTimerInterval = setInterval(updateCountdown, 1000);
    }

    // QR Simulation Buttons Click Handlers
    const qrSuccessBtn = document.getElementById('btn-sim-qr-success');
    const qrFailedBtn = document.getElementById('btn-sim-qr-failed');

    if (qrSuccessBtn) {
      qrSuccessBtn.onclick = () => {
        processOrderSubmission('qr', 'success');
      };
    }
    if (qrFailedBtn) {
      qrFailedBtn.onclick = () => {
        processOrderSubmission('qr', 'failed');
      };
    }

    // 6. Main Form Submission Handler
    const checkoutForm = document.getElementById('checkout-main-form');
    if (checkoutForm) {
      checkoutForm.onsubmit = (e) => {
        e.preventDefault();
        const activeMethod = document.querySelector('input[name="payment-method"]:checked')?.value;
        if (activeMethod === 'qr') {
          alert('Please scan the QR code to pay or use the simulation buttons.');
          return;
        }
        processOrderSubmission(activeMethod);
      };
    }
  }

  // Unified Order Submission Logic
  function processOrderSubmission(method, simulationResult = 'success') {
    if (cart.length === 0) {
      alert('Your cart is empty. Please add some pastries first!');
      window.location.hash = '#cua-hang';
      return;
    }

    // Reset error flags
    document.querySelectorAll('.form-group').forEach(grp => grp.classList.remove('has-error'));

    let hasErrors = false;
    let firstErrorField = null;

    function setError(inputId) {
      const input = document.getElementById(inputId);
      if (input) {
        const group = input.closest('.form-group');
        if (group) {
          group.classList.add('has-error');
          if (!hasErrors) {
            hasErrors = true;
            firstErrorField = input;
          }
        }
      }
    }

    // Validate checkout information fields
    const nameVal = document.getElementById('checkout-name')?.value.trim();
    const emailVal = document.getElementById('checkout-email')?.value.trim();
    const phoneVal = document.getElementById('checkout-phone')?.value.trim();
    const addressVal = document.getElementById('checkout-address')?.value.trim();
    const districtVal = document.getElementById('checkout-district')?.value.trim();
    const cityVal = document.getElementById('checkout-city')?.value.trim();
    const dateVal = document.getElementById('checkout-date')?.value.trim();
    const timeVal = document.getElementById('checkout-time')?.value;

    if (!nameVal) setError('checkout-name');
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailVal || !emailRegex.test(emailVal)) setError('checkout-email');
    
    if (!phoneVal || phoneVal.length < 9) setError('checkout-phone');
    if (!addressVal) setError('checkout-address');
    if (!districtVal) setError('checkout-district');
    if (!cityVal) setError('checkout-city');
    if (!dateVal) setError('checkout-date');
    if (!timeVal) setError('checkout-time');

    // If card payment chosen, validate card subfields
    if (method === 'card') {
      const cardNameVal = document.getElementById('card-name')?.value.trim();
      const cardNumberVal = document.getElementById('card-number')?.value.replace(/\s+/g, '');
      const cardExpiryVal = document.getElementById('card-expiry')?.value.trim();
      const cardCvvVal = document.getElementById('card-cvv')?.value.trim();

      if (!cardNameVal) setError('card-name');
      if (!cardNumberVal || cardNumberVal.length !== 16 || isNaN(cardNumberVal)) setError('card-number');
      if (!cardExpiryVal || !cardExpiryVal.includes('/') || cardExpiryVal.length !== 5) setError('card-expiry');
      if (!cardCvvVal || (cardCvvVal.length !== 3 && cardCvvVal.length !== 4) || isNaN(cardCvvVal)) setError('card-cvv');
    }

    if (hasErrors) {
      if (firstErrorField) {
        firstErrorField.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstErrorField.focus();
      }
      return;
    }

    // Validated successfully!
    const submitBtn = document.getElementById('btn-submit-order');
    if (submitBtn) submitBtn.disabled = true;

    // Generate Order ID if not yet generated
    if (!checkoutOrderId) {
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      checkoutOrderId = `CRH-${dateStr}-${Math.floor(10000 + Math.random() * 90000)}`;
    }

    const orderValues = getCartSummaryValues();

    // Prepare Order Object
    const userObj = JSON.parse(localStorage.getItem('creme_user') || 'null');
    const newOrder = {
      id: checkoutOrderId,
      userEmail: userObj ? userObj.email : 'guest@cremehouse.vn',
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      items: JSON.parse(JSON.stringify(cart)),
      subtotal: orderValues.subtotal,
      deliveryFee: orderValues.deliveryFee,
      total: orderValues.total,
      shippingDetails: {
        name: nameVal,
        phone: phoneVal,
        address: `${addressVal}, ${districtVal}, ${cityVal}`,
        deliveryDate: dateVal,
        deliveryTime: timeVal,
        note: document.getElementById('checkout-note')?.value.trim() || ''
      },
      paymentMethod: method === 'card' ? 'Credit Card' : method === 'qr' ? 'VNPAY-QR' : 'Cash on Delivery',
      status: method === 'cod' ? 'Pending' : 'Paid'
    };

    if (method === 'cod') {
      // COD branches straight to success screen
      saveOrderToHistory(newOrder);
      showSuccessPage(newOrder);
    } else {
      // Card / QR transitions to processing loader
      window.location.hash = '#payment-processing';
      
      setTimeout(() => {
        if (simulationResult === 'success') {
          saveOrderToHistory(newOrder);
          showSuccessPage(newOrder);
        } else {
          // Re-enable placement
          if (submitBtn) submitBtn.disabled = false;
          showFailedPage();
        }
      }, 2500); // 2.5s delay
    }
  }

  async function saveOrderToHistory(order) {
    // Store latest Order ID for order tracking view
    localStorage.setItem('creme_latest_order_id', order.id);
    localStorage.setItem(order.id + '_tracking_step', '0');

    // Save to user orders list
    const savedOrders = JSON.parse(localStorage.getItem('creme_orders')) || [];
    savedOrders.unshift(order); // Put new order at the top
    localStorage.setItem('creme_orders', JSON.stringify(savedOrders));

    // Deduct stock in LocalStorage products
    let localProducts = JSON.parse(localStorage.getItem('creme_products')) || [];
    order.items.forEach(item => {
      localProducts = localProducts.map(p => {
        if (p.id === item.id) {
          const newStock = Math.max(0, (p.stock || 50) - item.qty);
          return {
            ...p,
            stock: newStock,
            sold_out: newStock === 0 ? 1 : (p.sold_out || 0)
          };
        }
        return p;
      });
    });
    localStorage.setItem('creme_products', JSON.stringify(localProducts));
    products = localProducts; // Update local cache

    try {
      await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(order)
      });
    } catch (e) {
      console.warn("Could not sync order to database, offline mode active:", e);
    }

    // Clear cart drawer state since order is confirmed
    cart = [];
    saveCart();
    
    // Clear draft Order ID
    checkoutOrderId = '';
  }

  function showSuccessPage(order) {
    window.location.hash = '#payment-success';
    
    const successOrderIdText = document.getElementById('success-order-id');
    const successOrderStatusText = document.getElementById('success-order-status');
    const successOrderMethodText = document.getElementById('success-order-method');
    const successOrderTotalText = document.getElementById('success-order-total');

    if (successOrderIdText) successOrderIdText.innerText = order.id;
    if (successOrderStatusText) {
      if (order.status === 'Paid') {
        successOrderStatusText.innerText = 'Paid';
        successOrderStatusText.className = 'green-text';
      } else {
        successOrderStatusText.innerText = 'Pending / COD';
        successOrderStatusText.className = '';
        successOrderStatusText.style.color = 'var(--color-gold)';
      }
    }
    if (successOrderMethodText) successOrderMethodText.innerText = order.paymentMethod;
    if (successOrderTotalText) successOrderTotalText.innerText = order.total.toLocaleString('en-US') + 'đ';

    // Hook receipt download simulated alert
    const downloadReceiptBtn = document.getElementById('btn-success-download-receipt');
    if (downloadReceiptBtn) {
      downloadReceiptBtn.onclick = () => {
        alert(`Boutique Receipt for order ${order.id} downloaded successfully.`);
      };
    }
  }

  function showFailedPage() {
    window.location.hash = '#payment-failed';

    const tryAgainBtn = document.getElementById('btn-failed-try-again');
    const changeMethodBtn = document.getElementById('btn-failed-change-method');

    if (tryAgainBtn) {
      tryAgainBtn.onclick = () => {
        window.location.hash = '#checkout';
      };
    }
    if (changeMethodBtn) {
      changeMethodBtn.onclick = () => {
        window.location.hash = '#checkout';
        // Focus the payment section
        setTimeout(() => {
          document.querySelector('.payment-methods-list')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 300);
      };
    }
  }

  /* ==========================================================================
     9. Interactive Order Tracking Timeline
     ========================================================================== */
  function initializeOrderTrackingPage() {
    const trackingOrderIdText = document.getElementById('tracking-order-id');
    const trackingDeliveryTimeText = document.getElementById('tracking-delivery-time');

    const latestOrderId = localStorage.getItem('creme_latest_order_id');
    if (!latestOrderId) {
      if (trackingOrderIdText) trackingOrderIdText.innerText = 'No Order Placed';
      return;
    }

    if (trackingOrderIdText) trackingOrderIdText.innerText = latestOrderId;

    let currentStep = 0;
    
    const localOrders = JSON.parse(localStorage.getItem('creme_orders')) || [];
    const matchedOrder = localOrders.find(o => o.id === latestOrderId);
    if (matchedOrder) {
      const status = matchedOrder.status;
      if (status === 'Pending' || status === 'Paid' || status === 'Confirmed') currentStep = 0;
      else if (status === 'Preparing') currentStep = 1;
      else if (status === 'Baking') currentStep = 2;
      else if (status === 'Shipping' || status === 'Shipped') currentStep = 3;
      else if (status === 'Delivered') currentStep = 4;
      
      localStorage.setItem(latestOrderId + '_tracking_step', currentStep.toString());
    } else {
      currentStep = parseInt(localStorage.getItem(latestOrderId + '_tracking_step') || '0');
    }

    updateTrackingTimelineDisplay(currentStep);

    // Setup simulator buttons
    const simStepBtns = document.querySelectorAll('.btn-sim-step');
    simStepBtns.forEach(btn => {
      btn.onclick = (e) => {
        const step = parseInt(e.currentTarget.getAttribute('data-step'));
        localStorage.setItem(latestOrderId + '_tracking_step', step.toString());
        updateTrackingTimelineDisplay(step);
        
        let statusString = 'Confirmed';
        if (step === 1) statusString = 'Preparing';
        else if (step === 2) statusString = 'Baking';
        else if (step === 3) statusString = 'Shipping';
        else if (step === 4) statusString = 'Delivered';
        
        let localOrders = JSON.parse(localStorage.getItem('creme_orders')) || [];
        localOrders = localOrders.map(o => {
          if (o.id === latestOrderId) {
            return { ...o, status: statusString };
          }
          return o;
        });
        localStorage.setItem('creme_orders', JSON.stringify(localOrders));

        fetch(`/api/orders/${latestOrderId}/status`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer token-admin-sim'
          },
          body: JSON.stringify({ status: statusString })
        }).catch(() => {});
      };
    });
  }

  function updateTrackingTimelineDisplay(stepIndex) {
    const nodes = [
      document.getElementById('node-confirmed'),
      document.getElementById('node-preparing'),
      document.getElementById('node-baking'),
      document.getElementById('node-delivery'),
      document.getElementById('node-delivered')
    ];
    
    const timeConfirmed = document.getElementById('time-confirmed');
    const timePreparing = document.getElementById('time-preparing');
    const timeBaking = document.getElementById('time-baking');
    const timeDelivery = document.getElementById('time-delivery');
    const timeDelivered = document.getElementById('time-delivered');

    // Simulate simple relative times
    const confirmedTimeObj = new Date();
    confirmedTimeObj.setMinutes(confirmedTimeObj.getMinutes() - 15);
    
    const formatTime = (dateObj) => {
      return `${dateObj.getHours().toString().padStart(2, '0')}:${dateObj.getMinutes().toString().padStart(2, '0')}`;
    };

    nodes.forEach((node, idx) => {
      if (!node) return;
      node.classList.remove('active', 'completed');
      if (idx < stepIndex) {
        node.classList.add('completed');
      } else if (idx === stepIndex) {
        node.classList.add('active');
      }
    });

    if (timeConfirmed) timeConfirmed.innerText = formatTime(confirmedTimeObj);
    if (timePreparing) timePreparing.innerText = stepIndex >= 1 ? formatTime(new Date(confirmedTimeObj.getTime() + 10*60*1000)) : '--:--';
    if (timeBaking) timeBaking.innerText = stepIndex >= 2 ? formatTime(new Date(confirmedTimeObj.getTime() + 25*60*1000)) : '--:--';
    if (timeDelivery) timeDelivery.innerText = stepIndex >= 3 ? formatTime(new Date(confirmedTimeObj.getTime() + 40*60*1000)) : '--:--';
    if (timeDelivered) timeDelivered.innerText = stepIndex >= 4 ? formatTime(new Date(confirmedTimeObj.getTime() + 55*60*1000)) : '--:--';
  }


  /* ==========================================================================
     9. Feedback forms integrations (Newsletter, Contact, Tea salon book)
     ========================================================================== */
  // Newsletter signup form
  const newsletterForm = document.getElementById('newsletter-form');
  const newsletterEmail = document.getElementById('newsletter-email');
  const newsletterSuccess = document.getElementById('newsletter-success-msg');

  if (newsletterForm && newsletterEmail && newsletterSuccess) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      // Show smooth feedback
      newsletterForm.style.display = 'none';
      newsletterSuccess.style.display = 'block';
      
      // Save dummy subscription info
      console.log(`Subscribed email: ${newsletterEmail.value}`);
    });
  }

  // Contact page form
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      alert('Thank you for contacting us! Crème House has received your message and will respond shortly via email.');
      contactForm.reset();
    });
  }

  // Tea Room book table form submission
  const teaBookingForm = document.getElementById('tea-booking-form');
  if (teaBookingForm) {
    teaBookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('tea-book-name').value.trim();
      const phone = document.getElementById('tea-book-phone').value.trim();
      const date = document.getElementById('tea-book-date').value;
      const time = document.getElementById('tea-book-time').value;
      const guests = document.getElementById('tea-book-guests').value;
      const notes = document.getElementById('tea-book-notes').value.trim();

      const reservation = {
        id: 'res-' + Date.now(),
        name,
        phone,
        date,
        time,
        guests,
        notes,
        status: 'Confirmed',
        createdAt: new Date().toISOString()
      };

      const currentReservations = JSON.parse(localStorage.getItem('creme_tea_reservations') || '[]');
      currentReservations.push(reservation);
      localStorage.setItem('creme_tea_reservations', JSON.stringify(currentReservations));

      alert(`Merci, ${name}! Your Royal Afternoon Tea reservation has been confirmed:\n\n• Date: ${date}\n• Time: ${time}\n• Party: ${guests}\n\nOur concierge will contact you at ${phone} if we need any further details. We look forward to welcoming you to Crème House!`);
      teaBookingForm.reset();
    });
  }


  /* ==========================================================================
     7. Dynamic Product Details View & Assortment Breakdown
     ========================================================================== */
  const flavorColors = {
    'pistache': '#c4d7b2',
    'pistachio': '#c4d7b2',
    'chocolat': '#4a2c1d',
    'chocolate': '#4a2c1d',
    'vanille': '#fbf7f0',
    'vanilla': '#fbf7f0',
    'rose': '#f7cfcf',
    'noisette': '#b08369',
    'hazelnut': '#b08369',
    'passion': '#ffd269',
    'fraise': '#e65e5e',
    'strawberry': '#e65e5e',
    'caramel': '#c9965d',
    'citron': '#fff275',
    'lemon': '#fff275',
    'café': '#6f4e37',
    'coffee': '#6f4e37',
    'framboise': '#c21e56',
    'raspberry': '#c21e56',
    'praliné': '#aa7c54',
    'praline': '#aa7c54',
    'truffe': '#5a3d28',
    'truffle': '#5a3d28',
    'thé': '#a5c4b1',
    'tea': '#a5c4b1',
    'amande': '#eccbb2',
    'almond': '#eccbb2'
  };

  function initializeProductDetails(prodId) {
    const product = products.find(p => p.id === prodId);
    if (!product) {
      window.location.hash = '#cua-hang';
      return;
    }

    // Set texts
    document.getElementById('detail-title').innerText = product.name;
    document.getElementById('detail-price').innerText = product.price.toLocaleString('vi-VN') + 'đ';
    document.getElementById('detail-desc').innerText = product.desc;
    
    // Set breadcrumb category
    const catTitles = {
      macarons: 'Signature Macarons',
      pastries: 'Patisserie Pastries',
      chocolates: 'Artisanal Chocolates',
      teas: 'Fine Teas & Gifts'
    };
    document.getElementById('detail-breadcrumb').innerText = catTitles[product.category] || 'Maison Collection';

    // Main Image
    const mainImgContainer = document.getElementById('detail-gallery-main');
    mainImgContainer.innerHTML = `<img src="${product.image}" alt="${product.name}" id="detail-main-img" class="main-display-img">`;

    // Gallery Thumbnails (Simulate variations with scale/zoom/details)
    const thumbsContainer = document.getElementById('detail-gallery-thumbs');
    thumbsContainer.innerHTML = `
      <div class="gallery-thumb-item active" data-src="${product.image}" data-scale="1.0" data-pos="center">
        <img src="${product.image}" alt="View 1">
      </div>
      <div class="gallery-thumb-item" data-src="${product.image}" data-scale="1.25" data-pos="center">
        <img src="${product.image}" alt="View 2" style="transform: scale(1.25); transform-origin: center;">
      </div>
      <div class="gallery-thumb-item" data-src="${product.image}" data-scale="1.45" data-pos="top">
        <img src="${product.image}" alt="View 3" style="transform: scale(1.45); transform-origin: top;">
      </div>
    `;

    // Thumbnail Click handlers
    thumbsContainer.querySelectorAll('.gallery-thumb-item').forEach(thumb => {
      thumb.addEventListener('click', () => {
        thumbsContainer.querySelectorAll('.gallery-thumb-item').forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
        
        const mainImg = document.getElementById('detail-main-img');
        if (mainImg) {
          mainImg.style.transform = `scale(${thumb.getAttribute('data-scale')})`;
          mainImg.style.transformOrigin = thumb.getAttribute('data-pos');
        }
      });
    });

    // Box Contents & Flavors Assortment (Screenshot matching!)
    const breakdownBox = document.getElementById('detail-breakdown-box');
    const flavorsGrid = document.getElementById('detail-flavors-grid');
    
    // Only show assortment flavor breakdown for items containing multiple items (Assortment, Box, Coffret, Wreath, etc.)
    const nameLower = product.name.toLowerCase();
    const isAssortment = nameLower.includes('coffret') || nameLower.includes('box') || nameLower.includes('assortment') || nameLower.includes('assortiment') || nameLower.includes('wreath') || nameLower.includes('gift') || nameLower.includes('pyramid');
    
    if (isAssortment) {
      breakdownBox.style.display = 'block';
      flavorsGrid.innerHTML = '';
      
      // Determine what flavor circles to render based on category
      let boxFlavors = [];
      if (product.category === 'macarons') {
        boxFlavors = [
          { name: 'Pamplemousse Menthe', color: '#cad6b6', qty: 'x2' },
          { name: 'Chocolat', color: '#4a2c1d', qty: 'x2' },
          { name: 'Vanille', color: '#fcfaf2', qty: 'x2' },
          { name: 'Rose', color: '#f7cfcf', qty: 'x1' },
          { name: 'Noisette', color: '#b99581', qty: 'x1' },
          { name: 'Passion', color: '#fcd37e', qty: 'x1' },
          { name: 'Pistache', color: '#cad9bc', qty: 'x2' },
          { name: 'Fraise', color: '#e47676', qty: 'x1' }
        ];
      } else if (product.category === 'chocolates') {
        boxFlavors = [
          { name: 'Ganache Noir', color: '#25130b', qty: 'x4' },
          { name: 'Praliné Lait', color: '#88532f', qty: 'x4' },
          { name: 'Rocher Lait', color: '#ab7a54', qty: 'x4' },
          { name: 'Truffle Cacao', color: '#4d301f', qty: 'x4' }
        ];
      } else if (product.category === 'teas') {
        boxFlavors = [
          { name: 'Mélange Ladurée', color: '#a5c4b1', qty: 'x1' },
          { name: 'Marie-Antoinette', color: '#f3c7cb', qty: 'x1' },
          { name: 'Earl Grey', color: '#eccbb2', qty: 'x1' }
        ];
      } else {
        // pastries assortment
        boxFlavors = [
          { name: 'Croissant', color: '#e8bb84', qty: 'x2' },
          { name: 'Pain Chocolat', color: '#b4855d', qty: 'x2' },
          { name: 'Flan Slice', color: '#f7ebc6', qty: 'x1' }
        ];
      }

      boxFlavors.forEach(f => {
        const item = document.createElement('div');
        item.className = 'flavor-item';
        item.innerHTML = `
          <div class="flavor-dot" style="background-color: ${f.color};"></div>
          <span class="flavor-name">${f.name}</span>
          <span class="flavor-qty">${f.qty}</span>
        `;
        flavorsGrid.appendChild(item);
      });
    } else {
      breakdownBox.style.display = 'none';
    }

    // Set Quantity Selector Event Listeners
    const qtyInput = document.getElementById('detail-qty-input');
    qtyInput.value = '1';
    
    // Clear previous event listeners (by replacing nodes)
    const plusBtn = document.getElementById('detail-qty-plus');
    const minusBtn = document.getElementById('detail-qty-minus');
    const addCartBtn = document.getElementById('detail-add-to-cart-btn');
    
    const newPlusBtn = plusBtn.cloneNode(true);
    const newMinusBtn = minusBtn.cloneNode(true);
    const newAddCartBtn = addCartBtn.cloneNode(true);
    
    plusBtn.parentNode.replaceChild(newPlusBtn, plusBtn);
    minusBtn.parentNode.replaceChild(newMinusBtn, minusBtn);
    addCartBtn.parentNode.replaceChild(newAddCartBtn, addCartBtn);
    
    newPlusBtn.addEventListener('click', () => {
      let val = parseInt(qtyInput.value) || 1;
      qtyInput.value = val + 1;
    });
    
    newMinusBtn.addEventListener('click', () => {
      let val = parseInt(qtyInput.value) || 1;
      if (val > 1) {
        qtyInput.value = val - 1;
      }
    });

    newAddCartBtn.addEventListener('click', () => {
      addToCart({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        qty: parseInt(qtyInput.value) || 1,
        details: isAssortment ? 'Assortment Gift Box' : 'Freshly baked and hand-delivered.'
      });
      openCartDrawer();
    });
  }


  /* ==========================================================================
     8. Policy & Information Dynamic Views
     ========================================================================== */
  const policies = {
    'delivery': {
      title: 'Fresh delivery Policy',
      content: `
        <h2>Luxury Chilled Courier Service</h2>
        <p>Crème House values freshness above all. Because our macarons and pastries contain pure butter, chocolate ganache, and fresh cream, they must be stored at a constant low temperature to preserve their structural texture and flavor profile.</p>
        <p>We deliver using custom refrigerated boxes to ensure your sweets arrive in pristine condition.</p>
        <h2>Delivery Times & Coverage</h2>
        <ul>
          <li><strong>Hanoi & HCMC:</strong> Same-day shipping inside active city boundaries.</li>
          <li><strong>Ordering deadline:</strong> Place orders before 4:00 PM for same-day delivery. Delivery takes between 1.5 to 2 hours.</li>
          <li><strong>Delivery charge:</strong> Free shipping for all orders exceeding 500,000đ. For lower order values, a flat rate of 35,000đ applies.</li>
        </ul>
        <p>If you need delivery at a specific hour for an event or afternoon tea, please specify in the checkout note or contact our Concierge.</p>
      `
    },
    'pastry-care': {
      title: 'Pastry Care & Serving Instructions',
      content: `
        <h2>How to Care for Your Macarons</h2>
        <p>Our macarons contain zero chemical preservatives and are crafted using classical French confectionery techniques. To enjoy them at their best, please follow these guidelines:</p>
        <ul>
          <li><strong>Refrigeration:</strong> Keep macarons in their original packaging, closed, inside your refrigerator at 4°C.</li>
          <li><strong>Serving temperature:</strong> Take macarons out of the refrigerator <strong>15 to 20 minutes before tasting</strong>. This allows the ganache core to soften and release its full aromas while keeping the outer shell crisp.</li>
          <li><strong>Expiration:</strong> Consume within 4 days of purchase. Do not freeze.</li>
        </ul>
        <h2>Caring for Baked Pastries & Croissants</h2>
        <p>Croissants and viennoiseries are best enjoyed warm on the day of purchase. If saving for later, preheat your oven to 160°C and warm them for 3 to 5 minutes. Do not microwave pastries, as this will soften the crispy butter laminations.</p>
      `
    },
    'terms': {
      title: 'Terms of Service',
      content: `
        <h2>General Sales Conditions</h2>
        <p>Welcome to Crème House. By placing an order through our online boutique or registering an account, you agree to comply with our Terms of Service.</p>
        <h2>Product Availability & Pricing</h2>
        <p>Due to the artisanal, small-batch nature of our pastry kitchen, certain specialty items may have limited daily availability. If an item is sold out, our Concierge will reach out to recommend a delicious alternative.</p>
        <p>All prices listed on the boutique are in Vietnamese Dong (VND) and include taxes where applicable. Prices are subject to change without prior notice.</p>
        <h2>Refunds & Cancellations</h2>
        <p>Because pastries are fresh and perishable food items, cancellations or order updates must be made at least <strong>3 hours before the scheduled delivery window</strong>. Once an order is handed to the courier, we are unable to process refunds.</p>
      `
    },
    'privacy': {
      title: 'Privacy Policy',
      content: `
        <h2>Your Personal Data Security</h2>
        <p>At Crème House, we treat your personal privacy with the same level of care that we dedicate to our baking. We collect only necessary information to process orders and enhance your browsing experience.</p>
        <h2>Information We Collect</h2>
        <ul>
          <li>Contact details (Name, delivery address, phone number, email address).</li>
          <li>Payment information processed securely via encrypted third-party gateways. We do not store credit card numbers on our server.</li>
          <li>Browsing statistics used to improve layout responsiveness.</li>
        </ul>
        <p>We do not sell, rent, or trade your contact information with external marketing agencies. You can request deletion of your account and related data at any time by mailing our concierge.</p>
      `
    },
    'careers': {
      title: 'Careers at Crème House',
      content: `
        <h2>Join Our Creative Team</h2>
        <p>Are you passionate about French culinary arts, high-standards hospitality, and premium service? Crème House is expanding and looking for talented individuals to join our kitchen and tea room salons.</p>
        <h2>Open Positions</h2>
        <ul>
          <li><strong>Demi-Chef de Partie (Pastry):</strong> Work alongside our master bakers to roll, decorate, and bake premium viennoiseries. Experience with laminated dough required.</li>
          <li><strong>Afternoon Tea Sommelier:</strong> Host our guests in the Salon de Thé, curate tea selections, and introduce our seasonal flavor boards. Excellent communication skills required.</li>
          <li><strong>Guest Relations Concierge:</strong> Manage online orders, coordinate VIP deliveries, and provide luxury phone concierge support.</li>
        </ul>
        <p>To apply, please email your CV and kitchen portfolio (if applying for pastry positions) to <strong>careers@cremehouse.vn</strong>.</p>
      `
    }
  };

  function initializePolicyPage(policyKey) {
    const data = policies[policyKey] || policies['delivery'];
    document.getElementById('policy-title').innerText = data.title;
    document.getElementById('policy-content').innerHTML = data.content;
  }


  /* ==========================================================================
     9. User Authentication & Profile Dashboard (Login/Register)
     ========================================================================== */
  function initializeAccountPage() {
    const user = JSON.parse(localStorage.getItem('creme_user') || 'null');
    
    const formsContainer = document.getElementById('auth-forms-container');
    const dashboardContainer = document.getElementById('account-dashboard-container');
    
    if (user) {
      // Logged in
      formsContainer.style.display = 'none';
      dashboardContainer.style.display = 'block';
      
      document.getElementById('user-welcome-title').innerText = `Bonjour, ${user.name}!`;
      document.getElementById('user-email-subtitle').innerText = user.email;
      
      renderOrderHistory();
    } else {
      // Logged out
      formsContainer.style.display = 'block';
      dashboardContainer.style.display = 'none';
      
      setupAuthForms();
    }
  }

  function setupAuthForms() {
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    
    // Seed default customer registry if empty
    const defaultRegisteredUsers = [
      { name: "Sophie Martin", email: "sophie.martin@parisedu.fr", password: "password2026" },
      { name: "Nguyễn Thị Lan", email: "nguyen.lan@gmail.com", password: "password2026" },
      { name: "Jean-Pierre Dupont", email: "j.dupont@chocolat-atelier.fr", password: "password2026" },
      { name: "Trần Thanh Hằng", email: "hang.tran@vietcom.com.vn", password: "password2026" },
      { name: "Marcus Aurelius", email: "marcus.aurelius@stoic.it", password: "password2026" },
      { name: "Lê Hoàng Nam", email: "hoangnam.le@vng.com.vn", password: "password2026" },
      { name: "Charlotte Dubois", email: "charlotte.dubois@ambassade-france.vn", password: "password2026" },
      { name: "Phạm Minh Đức", email: "minhduc.pham@techcombank.com.vn", password: "password2026" },
      { name: "Emily Watson", email: "emily.watson@britishcouncil.org", password: "password2026" },
      { name: "Antoine de Saint-Exupéry", email: "s.exupery@petitprince.aero", password: "password2026" }
    ];

    if (!localStorage.getItem('creme_registered_users')) {
      localStorage.setItem('creme_registered_users', JSON.stringify(defaultRegisteredUsers));
    }

    // Tab switching
    tabLogin.addEventListener('click', () => {
      tabLogin.classList.add('active');
      tabRegister.classList.remove('active');
      tabLogin.style.color = 'var(--color-gold)';
      tabLogin.style.borderBottomColor = 'var(--color-gold)';
      tabRegister.style.color = 'var(--color-text-muted)';
      tabRegister.style.borderBottomColor = 'transparent';
      
      loginForm.style.display = 'block';
      registerForm.style.display = 'none';
    });
    
    tabRegister.addEventListener('click', () => {
      tabRegister.classList.add('active');
      tabLogin.classList.remove('active');
      tabRegister.style.color = 'var(--color-gold)';
      tabRegister.style.borderBottomColor = 'var(--color-gold)';
      tabLogin.style.color = 'var(--color-text-muted)';
      tabLogin.style.borderBottomColor = 'transparent';
      
      registerForm.style.display = 'block';
      loginForm.style.display = 'none';
    });
    
    // Forms submissions
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;
      
      const users = JSON.parse(localStorage.getItem('creme_registered_users')) || [];
      const matchedUser = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
      
      if (matchedUser) {
        const userData = {
          name: matchedUser.name,
          email: matchedUser.email
        };
        localStorage.setItem('creme_user', JSON.stringify(userData));
        initializeAccountPage();
      } else {
        alert('Incorrect email or password. Only registered customers can log in.');
      }
    });
    
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('reg-name').value.trim();
      const email = document.getElementById('reg-email').value.trim();
      const password = document.getElementById('reg-password').value;
      
      const users = JSON.parse(localStorage.getItem('creme_registered_users')) || [];
      
      if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        alert('Email is already registered. Please log in.');
        return;
      }
      
      const newUser = { name, email, password };
      users.push(newUser);
      localStorage.setItem('creme_registered_users', JSON.stringify(users));
      
      const userData = { name, email };
      localStorage.setItem('creme_user', JSON.stringify(userData));
      alert('Registration successful! Welcome to the Crème House Club.');
      initializeAccountPage();
    });
  }

  // Logout trigger
  const logoutBtn = document.getElementById('btn-logout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('creme_user');
      initializeAccountPage();
    });
  }

  function renderOrderHistory() {
    const tableWrapper = document.getElementById('order-history-table-wrapper');
    if (!tableWrapper) return;
    
    const user = JSON.parse(localStorage.getItem('creme_user') || 'null');
    const savedOrders = JSON.parse(localStorage.getItem('creme_orders')) || [];
    
    let ordersHtml = '';
    
    // Filter orders if user is logged in
    const filteredOrders = user 
      ? savedOrders.filter(order => order.userEmail === user.email)
      : savedOrders.filter(order => !order.userEmail || order.userEmail === 'guest@cremehouse.vn');
    
    if (filteredOrders.length > 0) {
      filteredOrders.forEach(order => {
        const itemDescriptions = order.items.map(item => `${item.qty}x ${item.name}<br><small style="color:var(--color-gold); font-size: 0.72rem;">${item.details}</small>`).join('<br>');
        const statusClass = order.status.toLowerCase() === 'delivered' ? 'delivered' : 'processing';
        ordersHtml += `
          <tr>
            <td><strong>#${order.id}</strong></td>
            <td>${order.date}</td>
            <td>${itemDescriptions}</td>
            <td>${order.total.toLocaleString('en-US')}đ</td>
            <td><span class="order-status ${statusClass}">${order.status}</span></td>
          </tr>
        `;
      });
    }

    // Only show fallback mock orders if user is NOT logged in and has no orders,
    // to prevent newly registered users from seeing "someone else's orders".
    if (!user && filteredOrders.length === 0) {
      ordersHtml += `
        <tr>
          <td><strong>#CH-2026-8912</strong></td>
          <td>July 14, 2026</td>
          <td>1x Coffret de 16 macarons "Marie-Antoinette"<br><small style="color:var(--color-gold); font-size: 0.72rem;">Assortment box</small></td>
          <td>490,000đ</td>
          <td><span class="order-status delivered">Delivered</span></td>
        </tr>
        <tr>
          <td><strong>#CH-2026-4432</strong></td>
          <td>July 15, 2026</td>
          <td>1x Assortiment de Glaces "Vanille & Chocolat"<br><small style="color:var(--color-gold); font-size: 0.72rem;">Chilled collection</small></td>
          <td>290,000đ</td>
          <td><span class="order-status processing">Processing</span></td>
        </tr>
      `;
    }

    if (ordersHtml === '') {
      tableWrapper.innerHTML = `
        <div style="text-align: center; padding: 40px 20px; color: var(--color-text-muted);">
          <i class="fa-solid fa-receipt" style="font-size: 2.5rem; color: var(--color-border); margin-bottom: 15px; display: block;"></i>
          <p style="margin: 0; font-family: var(--font-serif); font-size: 1rem;">No orders placed yet.</p>
          <p style="margin: 5px 0 0 0; font-size: 0.8rem;">Your exquisite Parisian treats will appear here once ordered.</p>
          <a href="#cua-hang" class="btn btn-luxury" style="margin-top: 15px; padding: 6px 18px; font-size: 0.7rem;">Explore the Boutique</a>
        </div>
      `;
    } else {
      tableWrapper.innerHTML = `
        <table class="order-history-table">
          <thead>
            <tr>
              <th>Order Ref</th>
              <th>Date</th>
              <th>Items</th>
              <th>Total Price</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${ordersHtml}
          </tbody>
        </table>
      `;
    }
  }

  /* ==========================================================================
     10. Personalized Cake Card Customizer Logic
     ========================================================================== */
  function initializeCakeCard() {
    // State variables
    let selectedCakeId = 'cake-strawberry-cloud';
    let selectedCakeName = 'Strawberry Cloud Cake';
    let selectedCakePrice = 650000;
    let selectedCakeImage = 'assets/prod_pastries_1_assortiment_de_glaces__vanille___framboise.jpg';
    
    let selectedTheme = 'romantic';
    let selectedBgColor = '#FAF0EE';
    let selectedTextColor = '#5E3F35';
    let selectedBorderColor = 'rgba(197, 168, 128, 0.4)';
    let selectedColorName = 'Blush Pink';
    
    let hasTyped = false;

    // DOM Elements
    const cakeCards = document.querySelectorAll('.cake-option-card');
    const themeBtns = document.querySelectorAll('.theme-btn');
    const colorBtns = document.querySelectorAll('.color-btn');
    const messageInput = document.getElementById('card-message-input');
    const senderInput = document.getElementById('card-sender-input');
    
    const cakeImgPreview = document.getElementById('preview-cake-img');
    const cardWrapper = document.querySelector('.preview-card-wrapper');
    const physicalCard = document.getElementById('physical-greeting-card');
    
    const messageDisplay = document.getElementById('card-message-display');
    const senderDisplay = document.getElementById('card-sender-display');
    
    const summaryCakeName = document.getElementById('summary-cake-name');
    const summaryTotalPrice = document.getElementById('summary-total-price');
    const selectedColorNameLabel = document.getElementById('selected-color-name');
    const charCounter = document.getElementById('message-char-count');
    
    const addToCartBtn = document.getElementById('btn-add-cake-card-to-cart');
    const successToast = document.getElementById('customizer-success-toast');

    // 1. Cake Selector
    cakeCards.forEach(card => {
      card.addEventListener('click', () => {
        cakeCards.forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        
        selectedCakeId = card.getAttribute('data-cake-id');
        selectedCakeName = card.getAttribute('data-cake-name');
        selectedCakePrice = parseInt(card.getAttribute('data-cake-price'));
        selectedCakeImage = card.getAttribute('data-cake-image');
        
        // Update live elements
        cakeImgPreview.style.transform = 'scale(0.8) rotate(-5deg)';
        cakeImgPreview.style.opacity = '0';
        
        setTimeout(() => {
          cakeImgPreview.src = selectedCakeImage;
          cakeImgPreview.alt = selectedCakeName;
          cakeImgPreview.style.transform = 'scale(1) rotate(0)';
          cakeImgPreview.style.opacity = '1';
        }, 300);
        
        summaryCakeName.innerText = selectedCakeName;
        summaryTotalPrice.innerText = selectedCakePrice.toLocaleString('vi-VN') + 'đ';
      });
    });

    // 2. Card Style / Theme Selector
    themeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        themeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        selectedTheme = btn.getAttribute('data-theme');
        
        // Clear theme classes on physical card
        physicalCard.className = 'physical-card ' + selectedTheme;
        
        // Update top icon based on theme
        const iconSpan = physicalCard.querySelector('.card-theme-icon');
        if (iconSpan) {
          if (selectedTheme === 'romantic') {
            iconSpan.innerHTML = '<i class="fa-solid fa-heart"></i>';
          } else if (selectedTheme === 'birthday') {
            iconSpan.innerHTML = '<i class="fa-solid fa-cake-candles"></i>';
          } else if (selectedTheme === 'thankyou') {
            iconSpan.innerHTML = '<i class="fa-solid fa-seedling"></i>';
          } else if (selectedTheme === 'justbecause') {
            iconSpan.innerHTML = '<i class="fa-solid fa-face-smile-wink"></i>';
          }
        }
        
        // Soft animation trigger on card text
        triggerMessageAnimation();
      });
    });

    // 3. Card Color Theme Selector
    colorBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        colorBtns.forEach(b => {
          b.classList.remove('active');
          b.style.borderColor = 'transparent';
        });
        btn.classList.add('active');
        btn.style.borderColor = 'var(--color-gold)';
        
        selectedColorName = btn.getAttribute('data-color-name');
        selectedBgColor = btn.getAttribute('data-bg');
        selectedTextColor = btn.getAttribute('data-text');
        selectedBorderColor = btn.getAttribute('data-border');
        
        selectedColorNameLabel.innerText = selectedColorName;
        
        // Apply color styles to physical card
        physicalCard.style.backgroundColor = selectedBgColor;
        physicalCard.style.borderColor = selectedBorderColor;
        
        const cardFrame = physicalCard.querySelector('.card-frame-border');
        if (cardFrame) {
          cardFrame.style.borderColor = selectedBorderColor;
        }
        
        messageDisplay.style.color = selectedTextColor;
        senderDisplay.style.color = selectedTextColor;
        
        const topDecor = physicalCard.querySelector('.card-decor-top');
        const bottomDecor = physicalCard.querySelector('.card-decor-bottom');
        if (topDecor) topDecor.style.color = selectedTextColor;
        if (bottomDecor) bottomDecor.style.color = selectedTextColor;
      });
    });

    // 4. Live Text Updates
    function updateTextDisplays() {
      const msgVal = messageInput.value;
      const senderVal = senderInput.value;
      
      // Toggle card appearance based on input start
      if (!hasTyped && (msgVal.trim().length > 0 || senderVal.trim().length > 0)) {
        hasTyped = true;
        cardWrapper.classList.add('shown');
      }

      // Handle message
      if (msgVal.trim().length === 0) {
        messageDisplay.innerText = "Your message here ♡";
        messageDisplay.style.opacity = '0.6';
      } else {
        messageDisplay.innerText = msgVal;
        messageDisplay.style.opacity = '1';
      }

      // Handle sender name
      if (senderVal.trim().length === 0) {
        senderDisplay.innerText = "";
      } else {
        senderDisplay.innerText = "— " + senderVal;
      }

      charCounter.innerText = msgVal.length;
    }

    messageInput.addEventListener('input', () => {
      updateTextDisplays();
      triggerMessageAnimation();
    });

    senderInput.addEventListener('input', () => {
      updateTextDisplays();
    });

    function triggerMessageAnimation() {
      messageDisplay.classList.remove('typing-active');
      void messageDisplay.offsetWidth; // Trigger reflow
      messageDisplay.classList.add('typing-active');
    }

    // 5. Click Card to Edit / Focus Inputs
    physicalCard.addEventListener('click', () => {
      // Direct focus to text input
      messageInput.focus();
      // Visual feedback: brief card flash
      physicalCard.style.transform = 'perspective(1000px) rotateY(-10deg) rotateX(8deg) rotateZ(-1deg) scale(1.02)';
      setTimeout(() => {
        physicalCard.style.transform = '';
      }, 300);
    });

    // 6. Interactive 3D Cursor Tracking Tilt
    const stage = document.querySelector('.preview-stage');
    if (stage && physicalCard) {
      stage.addEventListener('mousemove', (e) => {
        if (!cardWrapper.classList.contains('shown')) return; // Only tilt when visible
        
        const rect = stage.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const tiltX = ((centerY - y) / centerY) * 10;
        const tiltY = ((x - centerX) / centerX) * 10;
        
        physicalCard.style.transform = `perspective(1000px) rotateY(${tiltY - 18}deg) rotateX(${tiltX + 12}deg) rotateZ(-3deg) translateY(-8px)`;
      });

      stage.addEventListener('mouseleave', () => {
        physicalCard.style.transform = 'perspective(1000px) rotateY(-18deg) rotateX(12deg) rotateZ(-3deg)';
      });
    }

    // 7. Add to Cart integration
    addToCartBtn.addEventListener('click', () => {
      const msgText = messageInput.value.trim() || 'Happy birthday, my love ♡';
      const senderText = senderInput.value.trim() || 'Huyền';
      
      const customItem = {
        id: `cake-${selectedCakeId}-${Date.now()}`,
        name: selectedCakeName,
        price: selectedCakePrice,
        image: selectedCakeImage,
        qty: 1,
        details: `Custom '${selectedTheme.toUpperCase()}' Card: "${msgText}" — ${senderText}`
      };

      // Show success states
      successToast.style.display = 'flex';
      addToCartBtn.innerHTML = '<i class="fa-solid fa-check"></i> Added!';
      addToCartBtn.disabled = true;

      // Add custom cake package item to the global cart
      addToCart(customItem);

      // Slide open the cart drawer after a tiny delay
      setTimeout(() => {
        openCartDrawer();
      }, 1000);

      // Reset button state
      setTimeout(() => {
        successToast.style.display = 'none';
        addToCartBtn.innerHTML = '<i class="fa-solid fa-gift"></i> Add this little note ♡';
        addToCartBtn.disabled = false;
      }, 3500);
    });
  }

  // Draw a highly realistic QR Code onto a canvas
  function drawRealisticQRCode(canvasId, textToEncode) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    
    // Clear canvas with white background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    
    const modulesCount = 29; // 29x29 grid layout
    const moduleSize = Math.floor((size - 14) / modulesCount); 
    const offset = Math.floor((size - (modulesCount * moduleSize)) / 2);
    
    // helper to draw modules
    function drawSquare(col, row, width = 1, height = 1, color = '#3D251E') {
      ctx.fillStyle = color;
      ctx.fillRect(offset + col * moduleSize, offset + row * moduleSize, width * moduleSize, height * moduleSize);
    }
    
    // helper for Finder Patterns
    function drawFinderPattern(col, row) {
      drawSquare(col, row, 7, 7, '#3D251E');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(offset + (col + 1) * moduleSize, offset + (row + 1) * moduleSize, 5 * moduleSize, 5 * moduleSize);
      drawSquare(col + 2, row + 2, 3, 3, '#3D251E');
    }
    
    // Draw 3 corner finder patterns
    drawFinderPattern(0, 0); 
    drawFinderPattern(modulesCount - 7, 0); 
    drawFinderPattern(0, modulesCount - 7); 
    
    // Timing patterns
    for (let i = 8; i < modulesCount - 8; i++) {
      if (i % 2 === 0) {
        drawSquare(i, 6); 
        drawSquare(6, i); 
      }
    }
    
    // Alignment pattern (bottom right timing aligner)
    const alignPos = modulesCount - 9;
    drawSquare(alignPos, alignPos, 5, 5, '#3D251E');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(offset + (alignPos + 1) * moduleSize, offset + (alignPos + 1) * moduleSize, 3 * moduleSize, 3 * moduleSize);
    drawSquare(alignPos + 2, alignPos + 2, 1, 1, '#c5a880');
    
    // Seeded random number generator based on the text
    function getSeededRandom(str) {
      let hash = 0;
      for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
      }
      return function() {
        hash = (hash * 9301 + 49297) % 233280;
        return hash / 233280;
      };
    }
    
    const random = getSeededRandom(textToEncode);
    
    // Draw random high-density QR grid pixels
    for (let r = 0; r < modulesCount; r++) {
      for (let c = 0; c < modulesCount; c++) {
        // Skip finder areas
        if (r < 8 && c < 8) continue;
        if (r < 8 && c >= modulesCount - 8) continue;
        if (r >= modulesCount - 8 && c < 8) continue;
        // Skip timing rows
        if (r === 6 || c === 6) continue;
        // Skip alignment area
        if (r >= alignPos && r < alignPos + 5 && c >= alignPos && c < alignPos + 5) continue;
        
        if (random() > 0.46) {
          const pixelColor = random() > 0.88 ? '#c5a880' : '#3D251E'; // Elegant gold accents
          drawSquare(c, r, 1, 1, pixelColor);
        }
      }
    }
    
    // Draw centered VNPAY logo block
    const logoSize = 5;
    const logoPos = Math.floor((modulesCount - logoSize) / 2);
    
    // White background padding
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(offset + (logoPos - 1) * moduleSize, offset + (logoPos - 1) * moduleSize, (logoSize + 2) * moduleSize, (logoSize + 2) * moduleSize);
    
    // Left side: Blue shape (#005baa)
    ctx.fillStyle = '#005baa';
    ctx.fillRect(offset + logoPos * moduleSize, offset + logoPos * moduleSize, 2 * moduleSize, 5 * moduleSize);
    
    // Right side: Orange/Red shape (#e65a28)
    ctx.fillStyle = '#e65a28';
    ctx.fillRect(offset + (logoPos + 3) * moduleSize, offset + logoPos * moduleSize, 2 * moduleSize, 5 * moduleSize);
    
    // Center spacing
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(offset + (logoPos + 2) * moduleSize, offset + logoPos * moduleSize, 1 * moduleSize, 5 * moduleSize);
    
    // Red/Orange bottom divider to suggest a V-shape
    ctx.fillStyle = '#e65a28';
    ctx.fillRect(offset + (logoPos + 1) * moduleSize, offset + (logoPos + 3) * moduleSize, 3 * moduleSize, 1 * moduleSize);
  }

  // ==========================================
  // 10. Le Journal de Crème (Blog & Diary Page)
  // ==========================================
  const journalPosts = [
    {
      id: "post-1",
      category: "ATELIER DIARY",
      title: "The Art of the Perfect Shell: Piping Macarons",
      excerpt: "Folding meringue (macaronage) is a meditative discipline. Discover the secret weight-ratios and kitchen temperatures behind our glossy crusts.",
      content: `Folding French meringue is more than a baking step; it is a meditative discipline. At Crème House, our chefs practice 'macaronage'—the precise technique of folding almond flour and confectioners' sugar into whipped egg whites until the batter flows like hot lava. If folded too little, the shells will be bumpy and cracked. If folded too much, they will flatten and lose their signature 'foot' (pied).

We maintain our private atelier at exactly 21°C and 40% humidity. This atmospheric control is crucial. Before baking, the piped shells must rest for 30 minutes to develop a dry, tack-free skin. This skin traps the steam inside, forcing the shell to rise upwards, creating the delicate foot structure.

Our Provence almonds are ground under massive stone rollers to prevent friction from heating and releasing their natural oils prematurely. This attention to detail guarantees that every macaron is a micro-work of art.`,
      image: "assets/luu.jpeg",
      date: "August 12, 2026",
      likes: 142,
      views: 320
    },
    {
      id: "post-2",
      category: "BOTANICAL TEA",
      title: "Marie-Antoinette Tea: Pairing Botanical Notes with Pastries",
      excerpt: "Exploring the custom black tea base infused with dried rose petals, citrus peel, and honey drops, specifically blended to pair with rose water macarons.",
      content: `The tradition of the Parisian salon de thé is incomplete without tea pairings. Our signature Marie-Antoinette tea is a bespoke blend formulated in collaboration with master herbalists in Grasse.

Using a base of rich, whole-leaf Ceylon black tea, we infuse dried Damascus rose petals, sweet citrus peel, and honey drops. The resulting brew is floral yet grounded, with a clean finish that cuts through the rich buttercreams of our patisserie.

For the ultimate experience, pair a freshly brewed pot of Marie-Antoinette tea with our Rose Petal macaron or the classic Saint-Honoré pastry. The warm temperature of the tea releases the botanical volatiles in the rose water filling, magnifying the flavor notes on your palate.`,
      image: "assets/tea.jpeg",
      date: "August 10, 2026",
      likes: 95,
      views: 188
    },
    {
      id: "post-3",
      category: "HERITAGE",
      title: "Summer in Paris: The Fresh Fruits Collection",
      excerpt: "Behind the sourcing of fresh local red raspberries, wild strawberries, and organic passion fruit for our seasonal summer pastries.",
      content: `Every summer, the Crème House pastry chefs refresh our menu to capture the bright, fleeting notes of ripe summer fruits. This season, our focus is on raspberries and wild forest strawberries.

We source our organic fruits daily from local farm cooperatives. Each berry is inspected for firmness and sweetness before being processed into our house-made gelées and compotes. Unlike commercial brands, we do not add corn syrup or artificial colors; the intense red hues of our pastries come entirely from natural anthocyanins.

Our summer highlight is the 'Ispahan Sensation'—a gorgeous pastry layering fresh raspberries, lychee cream, and a soft rose macaron biscuit. Taste the freshness of summer in every single bite.`,
      image: "assets/qua.jpeg",
      date: "August 8, 2026",
      likes: 210,
      views: 450
    },
    {
      id: "post-4",
      category: "ATELIER DIARY",
      title: "Crafting Joy: Luxury Box Design & Gifting Etiquette",
      excerpt: "The design philosophy behind our signature champagne-gold embossed ivory boxes and the art of French patisserie gifting.",
      content: `At Crème House, we believe the eyes taste first. This is why our packaging is crafted with the same obsessive standard as our macarons.

Our signature boxes are constructed from heavy FSC-certified ivory paper, printed with custom organic inks, and hot-stamped with champagne-gold leafing. The slide-drawer mechanism is engineered for a smooth glide, revealing the colorful macarons inside like jewels in a velvet tray.

When gifting macarons in French etiquette, the box size and flavor selection tell a story. An even number of macarons (e.g. 16 or 24) is traditionally selected for formal celebrations, while custom box selections with distinct fruit and chocolate profiles show a deep understanding of the recipient's personal tastes.`,
      image: "assets/hop.jpeg",
      date: "August 6, 2026",
      likes: 118,
      views: 290
    },
    {
      id: "post-5",
      category: "BAKING SECRETS",
      title: "Atelier Secret: Why Real Almond Meal Matters",
      excerpt: "Why we source our almonds exclusively from private orchards in Provence, ground finely under granite rollers to retain organic oils.",
      content: `The foundation of any macaron shell is the almond meal. If the meal is too coarse, the shell will be grainy. If the meal is ground too hot, the natural almond oil will separate, turning the flour into paste and ruining the meringue structure.

We source our sweet almonds from private orchards in the sun-drenched valleys of Provence. The almonds are blanched, dried, and then milled using specialized cold-stone granite rollers. This maintains a temperature below 18°C during the milling process, preserving the delicate almond oils inside the flour.

This gives our shells their subtle nuttiness and characteristic melt-in-the-mouth texture. It is a time-consuming and expensive process, but it is the only way to achieve true luxury.`,
      image: "assets/hat.jpeg",
      date: "August 4, 2026",
      likes: 156,
      views: 340
    }
  ];

  function initializeJournalPage() {
    // Load community stats
    let totalFollowers = parseInt(localStorage.getItem('creme_journal_followers') || '1280');
    let totalLikes = parseInt(localStorage.getItem('creme_journal_total_likes') || '4250');
    let totalSubscribers = parseInt(localStorage.getItem('creme_journal_subscribers') || '850');
    let totalViews = parseInt(localStorage.getItem('creme_journal_total_views') || '12400');

    // Increment views by 1 on page load
    totalViews += 1;
    localStorage.setItem('creme_journal_total_views', totalViews.toString());

    // Update community stats elements
    document.getElementById('journal-stat-followers').innerText = totalFollowers.toLocaleString();
    document.getElementById('journal-stat-likes').innerText = totalLikes.toLocaleString();
    document.getElementById('journal-stat-subscribers').innerText = totalSubscribers.toLocaleString();
    document.getElementById('journal-stat-views').innerText = totalViews.toLocaleString();

    // Render post grid
    const postsContainer = document.getElementById('journal-posts-container');
    if (postsContainer) {
      postsContainer.innerHTML = '';
      
      journalPosts.forEach(post => {
        const localLikes = parseInt(localStorage.getItem(`creme_post_${post.id}_likes`) || post.likes.toString());
        const localViews = parseInt(localStorage.getItem(`creme_post_${post.id}_views`) || post.views.toString());
        const isLiked = localStorage.getItem(`creme_post_${post.id}_liked`) === 'true';

        const card = document.createElement('div');
        card.className = 'journal-post-card';
        card.innerHTML = `
          <div class="journal-card-img-wrapper" data-id="${post.id}">
            <img src="${post.image}" alt="${post.title}" class="journal-card-img" onerror="this.src='assets/logo.jpeg'">
          </div>
          <div class="journal-card-body">
            <span class="journal-card-category">${post.category}</span>
            <h3 class="journal-card-title" data-id="${post.id}">${post.title}</h3>
            <p class="journal-card-excerpt">${post.excerpt}</p>
            <div class="journal-card-footer">
              <span>${post.date} • <span id="view-count-${post.id}">${localViews}</span> views</span>
              <button class="journal-like-btn ${isLiked ? 'liked' : ''}" data-id="${post.id}">
                <i class="fa-solid fa-heart"></i> <span id="like-count-${post.id}">${localLikes}</span>
              </button>
            </div>
          </div>
        `;

        // Click handlers to open full article
        card.querySelectorAll('.journal-card-img-wrapper, .journal-card-title').forEach(el => {
          el.onclick = () => openJournalPostModal(post.id);
        });

        // Like button handler
        card.querySelector('.journal-like-btn').onclick = (e) => {
          e.stopPropagation();
          toggleLikePost(post.id);
        };

        postsContainer.appendChild(card);
      });
    }

    // Subscribe button handler
    const btnSub = document.getElementById('btn-journal-sub');
    const inputSub = document.getElementById('journal-sub-email');
    if (btnSub && inputSub) {
      btnSub.onclick = () => {
        const emailVal = inputSub.value.trim();
        if (!emailVal || !emailVal.includes('@')) {
          alert('Please enter a valid email address.');
          return;
        }
        
        totalSubscribers += 1;
        localStorage.setItem('creme_journal_subscribers', totalSubscribers.toString());
        document.getElementById('journal-stat-subscribers').innerText = totalSubscribers.toLocaleString();
        
        inputSub.value = '';
        alert('Merci! You have successfully subscribed to Le Journal de Crème.');
      };
    }
  }

  function openJournalPostModal(postId) {
    const post = journalPosts.find(p => p.id === postId);
    if (!post) return;

    // Increment individual post views
    let localViews = parseInt(localStorage.getItem(`creme_post_${postId}_views`) || post.views.toString());
    localViews += 1;
    localStorage.setItem(`creme_post_${postId}_views`, localViews.toString());
    
    // Update count in grid card too
    const viewSpan = document.getElementById(`view-count-${postId}`);
    if (viewSpan) viewSpan.innerText = localViews;

    const modal = document.getElementById('journal-modal');
    const modalBody = document.getElementById('journal-modal-body');
    const localLikes = parseInt(localStorage.getItem(`creme_post_${postId}_likes`) || post.likes.toString());
    const isLiked = localStorage.getItem(`creme_post_${postId}_liked`) === 'true';

    modalBody.innerHTML = `
      <span class="journal-modal-category">${post.category}</span>
      <h2 class="journal-modal-title">${post.title}</h2>
      <div class="journal-modal-meta">
        <span>By Atelier Chef • ${post.date}</span>
        <span><i class="fa-solid fa-eye"></i> ${localViews} views</span>
        <span><i class="fa-solid fa-heart" style="color: #e30b5c;"></i> <span id="modal-like-count-${postId}">${localLikes}</span> likes</span>
      </div>
      <img src="${post.image}" alt="${post.title}" class="journal-modal-image" onerror="this.src='assets/logo.jpeg'">
      <div class="journal-modal-body-text">${post.content}</div>
      <div style="margin-top: 30px; border-top: 1px solid var(--color-border); padding-top: 20px; display: flex; justify-content: space-between; align-items: center;">
        <button class="btn btn-luxury-dark btn-modal-like ${isLiked ? 'liked' : ''}" style="display:flex; align-items:center; gap:8px;">
          <i class="fa-solid fa-heart"></i> <span id="btn-modal-like-text">${isLiked ? 'Liked' : 'Like Article'}</span>
        </button>
        <span style="font-size:0.8rem; color:var(--color-text-muted);">Thank you for reading Le Journal.</span>
      </div>
    `;

    // Modal Like action handler
    modalBody.querySelector('.btn-modal-like').onclick = () => {
      toggleLikePost(postId);
      const updatedLikes = parseInt(localStorage.getItem(`creme_post_${postId}_likes`) || post.likes.toString());
      const updatedIsLiked = localStorage.getItem(`creme_post_${postId}_liked`) === 'true';
      
      document.getElementById(`modal-like-count-${postId}`).innerText = updatedLikes;
      const modalLikeBtn = modalBody.querySelector('.btn-modal-like');
      if (updatedIsLiked) {
        modalLikeBtn.classList.add('liked');
        document.getElementById('btn-modal-like-text').innerText = 'Liked';
      } else {
        modalLikeBtn.classList.remove('liked');
        document.getElementById('btn-modal-like-text').innerText = 'Like Article';
      }
    };

    modal.style.display = 'flex';
  }

  // Close modal
  const btnCloseModal = document.getElementById('btn-close-journal-modal');
  if (btnCloseModal) {
    btnCloseModal.onclick = () => {
      document.getElementById('journal-modal').style.display = 'none';
    };
  }
  const journalModalOverlay = document.getElementById('journal-modal');
  if (journalModalOverlay) {
    journalModalOverlay.onclick = (e) => {
      if (e.target === journalModalOverlay) {
        journalModalOverlay.style.display = 'none';
      }
    };
  }

  function toggleLikePost(postId) {
    const post = journalPosts.find(p => p.id === postId);
    if (!post) return;

    let localLikes = parseInt(localStorage.getItem(`creme_post_${postId}_likes`) || post.likes.toString());
    const isLiked = localStorage.getItem(`creme_post_${postId}_liked`) === 'true';
    let totalLikes = parseInt(localStorage.getItem('creme_journal_total_likes') || '4250');

    if (isLiked) {
      localLikes -= 1;
      totalLikes -= 1;
      localStorage.setItem(`creme_post_${postId}_liked`, 'false');
    } else {
      localLikes += 1;
      totalLikes += 1;
      localStorage.setItem(`creme_post_${postId}_liked`, 'true');
    }

    localStorage.setItem(`creme_post_${postId}_likes`, localLikes.toString());
    localStorage.setItem('creme_journal_total_likes', totalLikes.toString());

    // Update global stat
    document.getElementById('journal-stat-likes').innerText = totalLikes.toLocaleString();

    // Update grid card likes
    const gridLikeCount = document.getElementById(`like-count-${postId}`);
    if (gridLikeCount) gridLikeCount.innerText = localLikes;
    const gridLikeBtn = document.querySelector(`.journal-like-btn[data-id="${postId}"]`);
    if (gridLikeBtn) {
      if (isLiked) gridLikeBtn.classList.remove('liked');
      else gridLikeBtn.classList.add('liked');
    }
  }

});

