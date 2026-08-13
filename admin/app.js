/* ==========================================================================
   Crème House Admin Panel - Client Controller Logic (LocalStorage-First)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Global States
  let token = localStorage.getItem('creme_admin_token') || 'local-session-active'; // Bypass login for local pages ease or use dummy session
  let products = [];
  let orders = [];
  let flavors = [];
  let customers = [];
  let activePanel = 'dashboard';
  let chartRevenueTrend = null;
  let chartFlavorPopularity = null;
  let chartCatRevenue = null;

  // ==========================================
  // STATIC SEED DATA FALLBACKS
  // ==========================================
  const defaultProductsList = [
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

  const defaultFlavorsList = [
    { name: 'Bourbon Vanilla', color: '#FFFDD0', fontColor: '#3D251E' },
    { name: 'Pistachio', color: '#C3E3C3', fontColor: '#3D251E' },
    { name: 'Rose Petal', color: '#FFD1DC', fontColor: '#3D251E' },
    { name: 'Salted Caramel', color: '#E6C29E', fontColor: '#3D251E' },
    { name: 'Dark Chocolate', color: '#68453F', fontColor: '#FAF7F0' },
    { name: 'Tangy Raspberry', color: '#E30B5C', fontColor: '#FAF7F0' },
    { name: 'Marie-Antoinette Tea', color: '#B3D6E4', fontColor: '#3D251E' },
    { name: 'Roasted Coffee', color: '#D6C0A4', fontColor: '#3D251E' }
  ];

  const defaultMockOrders = [
    {
      id: "CRH-20260812-38410",
      userEmail: "sophie.martin@parisedu.fr",
      date: "August 12, 2026",
      subtotal: 1070000,
      deliveryFee: 0,
      total: 1070000,
      shipping_name: "Sophie Martin",
      shipping_phone: "+84 901 234 567",
      shipping_address: "Apartment 14B, Diamond Plaza, District 1, Ho Chi Minh City",
      deliveryDate: "2026-08-14",
      deliveryTime: "14:00 - 16:00",
      note: "Please deliver chilled. Thank you!",
      paymentMethod: "Credit Card",
      status: "Paid",
      items: [
        { id: "macarons-1-coffret_de_16_macarons__marie_antoinette", name: "Coffret de 16 macarons \"Marie-Antoinette\"", price: 490000, qty: 1, details: "" },
        { id: "teas-8-coffret_cadeau_de_6_douceurs___personnaliser", name: "Coffret cadeau de 6 douceurs à personnaliser", price: 580000, qty: 1, details: "" }
      ]
    },
    {
      id: "CRH-20260811-92812",
      userEmail: "nguyen.lan@gmail.com",
      date: "August 11, 2026",
      subtotal: 310000,
      deliveryFee: 50000,
      total: 360000,
      shipping_name: "Nguyễn Thị Lan",
      shipping_phone: "+84 912 345 678",
      shipping_address: "32 Hàng Gai, Hoàn Kiếm, Hà Nội",
      deliveryDate: "2026-08-13",
      deliveryTime: "09:00 - 11:00",
      note: "Giao bánh sừng bò nóng giòn giúp mình.",
      paymentMethod: "Cash on Delivery",
      status: "Pending",
      items: [
        { id: "pastries-6-assortiment__grande_escapade", name: "Assortiment \"Grande Escapade\"", price: 155000, qty: 2, details: "" }
      ]
    },
    {
      id: "CRH-20260810-18472",
      userEmail: "j.dupont@chocolat-atelier.fr",
      date: "August 10, 2026",
      subtotal: 640000,
      deliveryFee: 0,
      total: 640000,
      shipping_name: "Jean-Pierre Dupont",
      shipping_phone: "+84 934 567 890",
      shipping_address: "18 Lê Thánh Tôn, Bến Nghé, District 1, Ho Chi Minh City",
      deliveryDate: "2026-08-11",
      deliveryTime: "16:00 - 18:00",
      note: "Gift wrap carefully.",
      paymentMethod: "VNPAY-QR",
      status: "Delivered",
      items: [
        { id: "chocolates-1-coffret_de_16_chocolats__16_royale", name: "Coffret de 16 chocolats \"16 Royale\"", price: 320000, qty: 2, details: "" }
      ]
    },
    {
      id: "CRH-20260809-20491",
      userEmail: "hang.tran@vietcom.com.vn",
      date: "August 09, 2026",
      subtotal: 490000,
      deliveryFee: 0,
      total: 490000,
      shipping_name: "Trần Thanh Hằng",
      shipping_phone: "+84 908 765 432",
      shipping_address: "Landmark 81, Bình Thạnh District, Ho Chi Minh City",
      deliveryDate: "2026-08-10",
      deliveryTime: "10:00 - 12:00",
      note: "Birthday gift for my sister.",
      paymentMethod: "Credit Card",
      status: "Shipped",
      items: [
        { id: "macarons-1-coffret_de_16_macarons__marie_antoinette", name: "Coffret de 16 macarons \"Marie-Antoinette\"", price: 490000, qty: 1, details: "" }
      ]
    },
    {
      id: "CRH-20260808-11842",
      userEmail: "marcus.aurelius@stoic.it",
      date: "August 08, 2026",
      subtotal: 1320000,
      deliveryFee: 0,
      total: 1320000,
      shipping_name: "Marcus Aurelius",
      shipping_phone: "+84 945 999 888",
      shipping_address: "Sheraton Hotel, 88 Đồng Khởi, District 1, Ho Chi Minh City",
      deliveryDate: "2026-08-09",
      deliveryTime: "15:00 - 17:00",
      note: "Leave at concierge.",
      paymentMethod: "Credit Card",
      status: "Delivered",
      items: [
        { id: "teas-8-coffret_cadeau_de_6_douceurs___personnaliser", name: "Coffret cadeau de 6 douceurs à personnaliser", price: 580000, qty: 2, details: "Custom box flavor set" },
        { id: "pastries-6-assortiment__grande_escapade", name: "Assortiment \"Grande Escapade\"", price: 160000, qty: 1, details: "" }
      ]
    },
    {
      id: "CRH-20260807-55610",
      userEmail: "hoangnam.le@vng.com.vn",
      date: "August 07, 2026",
      subtotal: 155000,
      deliveryFee: 50000,
      total: 205000,
      shipping_name: "Lê Hoàng Nam",
      shipping_phone: "+84 902 444 555",
      shipping_address: "VNG Campus, District 7, Ho Chi Minh City",
      deliveryDate: "2026-08-08",
      deliveryTime: "13:00 - 15:00",
      note: "Call 5 minutes before arrival.",
      paymentMethod: "Cash on Delivery",
      status: "Cancelled",
      items: [
        { id: "pastries-6-assortiment__grande_escapade", name: "Assortiment \"Grande Escapade\"", price: 155000, qty: 1, details: "" }
      ]
    },
    {
      id: "CRH-20260806-39481",
      userEmail: "charlotte.dubois@ambassade-france.vn",
      date: "August 06, 2026",
      subtotal: 980000,
      deliveryFee: 0,
      total: 980000,
      shipping_name: "Charlotte Dubois",
      shipping_phone: "+84 911 222 333",
      shipping_address: "French Embassy Residence, Ba Đình District, Hà Nội",
      deliveryDate: "2026-08-07",
      deliveryTime: "11:00 - 12:30",
      note: "High priority diplomatic delivery.",
      paymentMethod: "Credit Card",
      status: "Delivered",
      items: [
        { id: "macarons-1-coffret_de_16_macarons__marie_antoinette", name: "Coffret de 16 macarons \"Marie-Antoinette\"", price: 490000, qty: 2, details: "" }
      ]
    },
    {
      id: "CRH-20260805-44281",
      userEmail: "minhduc.pham@techcombank.com.vn",
      date: "August 05, 2026",
      subtotal: 580000,
      deliveryFee: 0,
      total: 580000,
      shipping_name: "Phạm Minh Đức",
      shipping_phone: "+84 988 777 666",
      shipping_address: "Techcombank Tower, Hoàn Kiếm, Hà Nội",
      deliveryDate: "2026-08-06",
      deliveryTime: "09:30 - 11:30",
      note: "Deliver to receptionist at 12th floor.",
      paymentMethod: "VNPAY-QR",
      status: "Paid",
      items: [
        { id: "teas-8-coffret_cadeau_de_6_douceurs___personnaliser", name: "Coffret cadeau de 6 douceurs à personnaliser", price: 580000, qty: 1, details: "" }
      ]
    },
    {
      id: "CRH-20260804-09281",
      userEmail: "emily.watson@britishcouncil.org",
      date: "August 04, 2026",
      subtotal: 490000,
      deliveryFee: 0,
      total: 490000,
      shipping_name: "Emily Watson",
      shipping_phone: "+84 909 333 444",
      shipping_address: "British Council, 31 Lê Duẩn, District 1, Ho Chi Minh City",
      deliveryDate: "2026-08-05",
      deliveryTime: "14:00 - 15:30",
      note: "Contact me upon arrival.",
      paymentMethod: "Credit Card",
      status: "Delivered",
      items: [
        { id: "macarons-1-coffret_de_16_macarons__marie_antoinette", name: "Coffret de 16 macarons \"Marie-Antoinette\"", price: 490000, qty: 1, details: "" }
      ]
    },
    {
      id: "CRH-20260802-91823",
      userEmail: "s.exupery@petitprince.aero",
      date: "August 02, 2026",
      subtotal: 1160000,
      deliveryFee: 0,
      total: 1160000,
      shipping_name: "Antoine de Saint-Exupéry",
      shipping_phone: "+84 903 888 777",
      shipping_address: "Atelier d'Aviation, Tân Sơn Nhất Airport, Tân Bình District",
      deliveryDate: "2026-08-03",
      deliveryTime: "16:00 - 17:30",
      note: "Deliver with care, fragile glass containers inside.",
      paymentMethod: "Credit Card",
      status: "Delivered",
      items: [
        { id: "chocolates-1-coffret_de_16_chocolats__16_royale", name: "Coffret de 16 chocolats \"16 Royale\"", price: 320000, qty: 2, details: "" },
        { id: "macarons-1-coffret_de_16_macarons__marie_antoinette", name: "Coffret de 16 macarons \"Marie-Antoinette\"", price: 490000, qty: 1, details: "" }
      ]
    }
  ];

  // Self-seed LocalStorage if empty or empty arrays
  if (!localStorage.getItem('creme_products') || localStorage.getItem('creme_products') === '[]') {
    localStorage.setItem('creme_products', JSON.stringify(defaultProductsList));
  }
  if (!localStorage.getItem('creme_flavors') || localStorage.getItem('creme_flavors') === '[]') {
    localStorage.setItem('creme_flavors', JSON.stringify(defaultFlavorsList));
  }
  // Seeding check: if empty, empty array, or outdated (< 5 mock entries)
  const cachedOrders = localStorage.getItem('creme_orders');
  if (!cachedOrders || cachedOrders === '[]' || JSON.parse(cachedOrders).length <= 3) {
    localStorage.setItem('creme_orders', JSON.stringify(defaultMockOrders));
  }


  // DOM Elements - Shell & Login
  const loginContainer = document.getElementById('login-container');
  const adminShell = document.getElementById('admin-shell');
  const loginForm = document.getElementById('login-form');
  const loginError = document.getElementById('login-error');
  const displayUser = document.getElementById('display-user');
  
  // Sidebars
  const sidebarLinks = document.querySelectorAll('.sidebar-link');
  const panelViews = document.querySelectorAll('.panel-view');
  const btnLogoutSidebar = document.getElementById('btn-logout-sidebar');
  const sidebarToggleBtn = document.getElementById('sidebar-toggle-btn');
  const sidebarCloseBtn = document.getElementById('sidebar-close-btn');
  const adminSidebar = document.getElementById('admin-sidebar');
  const globalSearchInput = document.getElementById('global-search-input');

  // ==========================================
  // AUTHENTICATION GUARD
  // ==========================================
  function checkAuth() {
    // If not on local file server or static page, we require token login.
    // For GitHub Pages or direct file double click, we auto-authorize or check local credentials.
    if (!token) {
      loginContainer.style.display = 'flex';
      adminShell.style.display = 'none';
      return false;
    } else {
      loginContainer.style.display = 'none';
      adminShell.style.display = 'flex';
      displayUser.innerText = localStorage.getItem('creme_admin_username') || 'Admin';
      return true;
    }
  }

  // Handle Login submission
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      loginError.style.display = 'none';
      
      const username = document.getElementById('username').value.trim();
      const password = document.getElementById('password').value.trim();
      
      // Attempt login via server first
      try {
        const res = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });
        
        const data = await res.json();
        if (res.ok && data.success) {
          token = data.token;
          localStorage.setItem('creme_admin_token', token);
          localStorage.setItem('creme_admin_username', data.user);
          checkAuth();
          initRouter();
          return;
        }
      } catch (err) {
        console.log("Server login offline. Checking static local fallback credentials...");
      }

      // Local offline fallback credentials
      if (username === 'admin@cremehouse.vn' && password === 'cremehouse2026') {
        token = 'local-session-active';
        localStorage.setItem('creme_admin_token', token);
        localStorage.setItem('creme_admin_username', 'Admin');
        checkAuth();
        initRouter();
      } else {
        loginError.innerText = 'Invalid username or password.';
        loginError.style.display = 'block';
      }
    });
  }

  // Handle Logout
  function performLogout() {
    fetch('/api/logout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: token })
    }).catch(() => {}).finally(() => {
      token = '';
      localStorage.removeItem('creme_admin_token');
      localStorage.removeItem('creme_admin_username');
      checkAuth();
    });
  }

  if (btnLogoutSidebar) {
    btnLogoutSidebar.addEventListener('click', performLogout);
  }

  // ==========================================
  // ROUTING & MENU CONTROLS
  // ==========================================
  function handlePanelSwitch() {
    if (!checkAuth()) return;
    
    let hash = window.location.hash || '#dashboard';
    activePanel = hash.replace('#', '');
    
    // Toggle active link class
    sidebarLinks.forEach(link => {
      if (link.getAttribute('href') === hash) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
    
    // Toggle active panel view
    panelViews.forEach(panel => {
      const panelId = `panel-${activePanel}`;
      if (panel.id === panelId) {
        panel.classList.add('active');
      } else {
        panel.classList.remove('active');
      }
    });

    // Load panel specific data
    loadPanelData(activePanel);
  }

  function initRouter() {
    window.addEventListener('hashchange', handlePanelSwitch);
    handlePanelSwitch();
  }

  // Sidebar toggling for mobile / tablets
  if (sidebarToggleBtn && adminSidebar) {
    sidebarToggleBtn.addEventListener('click', () => {
      adminSidebar.classList.add('active');
    });
  }
  if (sidebarCloseBtn && adminSidebar) {
    sidebarCloseBtn.addEventListener('click', () => {
      adminSidebar.classList.remove('active');
    });
  }

  // Close sidebar on link click (mobile)
  sidebarLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (window.innerWidth <= 991) {
        adminSidebar.classList.remove('active');
      }
    });
  });

  // Global search input handling
  if (globalSearchInput) {
    globalSearchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().trim();
      if (activePanel === 'products') {
        document.getElementById('prod-search-input').value = query;
        filterProductsList();
      } else if (activePanel === 'orders') {
        document.getElementById('order-search-input').value = query;
        filterOrdersList();
      }
    });
  }

  // ==========================================
  // DATA INTEGRATION & SYNC DISPATCHER (LOCAL & API)
  // ==========================================
  function loadPanelData(panel) {
    // Synchronize data local states from LocalStorage first to ensure immediate loading
    products = JSON.parse(localStorage.getItem('creme_products')) || [];
    orders = JSON.parse(localStorage.getItem('creme_orders')) || [];
    flavors = JSON.parse(localStorage.getItem('creme_flavors')) || [];
    
    switch (panel) {
      case 'dashboard':
        loadDashboardData();
        break;
      case 'products':
        loadProductsCatalog();
        break;
      case 'flavors':
        loadCustomBoxFlavors();
        break;
      case 'orders':
        loadOrdersFulfilment();
        break;
      case 'customers':
        loadCustomersList();
        break;
      case 'cms':
        loadHomepageCMSContent();
        break;
      case 'analytics':
        loadAnalyticsData();
        break;
      case 'reservations':
        loadReservationsList();
        break;
    }
  }

  // Format currency helper
  function formatVND(value) {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })
      .format(value)
      .replace('₫', 'đ');
  }

  // ==========================================
  // PANEL 1: DASHBOARD OVERVIEW
  // ==========================================
  async function loadDashboardData() {
    // 1. Calculate stats directly from LocalStorage
    const totalRev = orders.reduce((sum, o) => sum + (o.status !== 'Cancelled' ? o.total : 0), 0) + 285450000; // 285,450,000đ base (~$12,840)
    const lowStockCount = products.filter(p => p.stock <= 10 && p.stock > 0).length;
    const outOfStockCount = products.filter(p => p.stock === 0).length;
    const pendingOrdersCount = orders.filter(o => o.status === 'Pending').length;
    
    // Aggregate unique customer emails
    const uniqueCustEmails = new Set(orders.map(o => o.userEmail || 'guest@cremehouse.vn'));

    document.getElementById('stat-revenue').innerText = formatVND(totalRev);
    document.getElementById('stat-orders').innerText = orders.length + 45; // 45 base historical orders
    document.getElementById('stat-products').innerText = products.length;
    document.getElementById('stat-customers').innerText = uniqueCustEmails.size + 1284; // 1,284 base customer count
    document.getElementById('stat-low-stock').innerText = `${lowStockCount} low stock, ${outOfStockCount} sold out`;
    document.getElementById('orders-badge-count').innerText = pendingOrdersCount;

    renderRecentOrders(orders.slice(0, 5));

    // 2. Optional: Try to fetch fresh background updates from API
    try {
      const res = await fetch('/api/analytics', { headers: { 'Authorization': `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        document.getElementById('stat-revenue').innerText = formatVND(data.summary.revenue);
        document.getElementById('stat-orders').innerText = data.summary.orders;
        document.getElementById('stat-products').innerText = data.summary.products;
        document.getElementById('stat-customers').innerText = data.summary.customers;
      }
      
      const ordersRes = await fetch('/api/orders', { headers: { 'Authorization': `Bearer ${token}` } });
      if (ordersRes.ok) {
        const serverOrders = await ordersRes.json();
        localStorage.setItem('creme_orders', JSON.stringify(serverOrders));
        orders = serverOrders;
        
        const freshPending = orders.filter(o => o.status === 'Pending').length;
        document.getElementById('orders-badge-count').innerText = freshPending;
        renderRecentOrders(orders.slice(0, 5));
      }
    } catch (err) {}
  }

  function renderRecentOrders(orderSlice) {
    const list = document.getElementById('recent-orders-list');
    list.innerHTML = '';
    
    if (orderSlice.length === 0) {
      list.innerHTML = `<tr><td colspan="7" class="text-center" style="padding: 30px; color: var(--color-text-muted);">No orders placed yet.</td></tr>`;
      return;
    }

    orderSlice.forEach(order => {
      const tr = document.createElement('tr');
      const name = order.shipping_name || (order.shippingDetails ? order.shippingDetails.name : '') || 'Guest';
      tr.innerHTML = `
        <td><strong>${order.id}</strong></td>
        <td>${name}</td>
        <td>${order.date}</td>
        <td>${formatVND(order.total)}</td>
        <td>${order.paymentMethod}</td>
        <td><span class="status-badge ${order.status.toLowerCase()}">${order.status}</span></td>
        <td class="text-right">
          <button class="btn btn-border btn-view-order-details" data-id="${order.id}">Details</button>
        </td>
      `;
      
      tr.querySelector('.btn-view-order-details').onclick = () => openOrderDetailsDrawer(order.id);
      list.appendChild(tr);
    });
  }

  const btnRefreshDashboard = document.getElementById('btn-refresh-dashboard');
  if (btnRefreshDashboard) {
    btnRefreshDashboard.onclick = loadDashboardData;
  }

  // ==========================================
  // PANEL 2: PRODUCTS CATALOG (CRUD)
  // ==========================================
  const productDrawer = document.getElementById('product-drawer');
  const productModalOverlay = document.getElementById('product-modal-overlay');
  const btnAddProduct = document.getElementById('btn-add-product');
  const btnCloseProductDrawer = document.getElementById('btn-close-product-drawer');
  const btnCancelProductDrawer = document.getElementById('btn-cancel-product-drawer');
  const productEditorForm = document.getElementById('product-editor-form');
  const prodImgInput = document.getElementById('prod-img');
  const prodImgPreviewBox = document.getElementById('prod-img-preview-box');
  const prodImgPreviewImg = document.getElementById('prod-img-preview-img');

  function loadProductsCatalog() {
    renderProductsList(products);

    // Try to sync with background server
    fetch('/api/products')
      .then(res => res.json())
      .then(serverProds => {
        if (serverProds && serverProds.length > 0) {
          localStorage.setItem('creme_products', JSON.stringify(serverProds));
          products = serverProds;
          renderProductsList(products);
        }
      })
      .catch(() => {});
  }

  function renderProductsList(prodArray) {
    const list = document.getElementById('products-list');
    list.innerHTML = '';
    
    if (prodArray.length === 0) {
      list.innerHTML = `<tr><td colspan="8" class="text-center" style="padding: 40px; color: var(--color-text-muted);">No products match filter settings.</td></tr>`;
      return;
    }

    prodArray.forEach(prod => {
      const tr = document.createElement('tr');
      const stockBadge = prod.stock === 0 
        ? `<span class="status-badge out-of-stock">Sold Out</span>` 
        : prod.stock <= 10 
        ? `<span class="status-badge pending">Low: ${prod.stock}</span>` 
        : `<span>${prod.stock}</span>`;
        
      const imgSrc = prod.image.startsWith('assets') ? '../' + prod.image : prod.image;
      tr.innerHTML = `
        <td><img src="${imgSrc}" class="table-img" onerror="this.src='../assets/logo.jpeg'"></td>
        <td>
          <div class="prod-cell-details">
            <span class="prod-cell-title">${prod.name}</span>
            <span class="prod-cell-sku">${prod.id}</span>
          </div>
        </td>
        <td style="text-transform: capitalize;">${prod.category}</td>
        <td><strong>${formatVND(prod.price)}</strong></td>
        <td>${stockBadge}</td>
        <td>${prod.featured === 1 ? '<span class="status-badge paid">Yes</span>' : '<span style="color:var(--color-text-muted);">No</span>'}</td>
        <td><span class="status-badge ${prod.active === 1 ? 'active' : 'failed'}">${prod.active === 1 ? 'Active' : 'Hidden'}</span></td>
        <td class="text-right">
          <div class="actions-cell">
            <button class="btn-action-icon edit btn-edit-prod" data-id="${prod.id}" title="Edit Product"><i class="fa-solid fa-pen"></i></button>
            <button class="btn-action-icon delete btn-delete-prod" data-id="${prod.id}" title="Delete Product"><i class="fa-solid fa-trash"></i></button>
          </div>
        </td>
      `;
      
      tr.querySelector('.btn-edit-prod').onclick = () => openProductEditor(prod);
      tr.querySelector('.btn-delete-prod').onclick = () => deleteProduct(prod.id);
      
      list.appendChild(tr);
    });
  }

  function filterProductsList() {
    const query = document.getElementById('prod-search-input').value.toLowerCase().trim();
    const cat = document.getElementById('prod-cat-filter').value;
    const stock = document.getElementById('prod-stock-filter').value;
    
    let filtered = products;
    if (query) {
      filtered = filtered.filter(p => p.name.toLowerCase().includes(query) || p.id.toLowerCase().includes(query) || (p.desc && p.desc.toLowerCase().includes(query)));
    }
    if (cat !== 'all') {
      filtered = filtered.filter(p => p.category === cat);
    }
    if (stock !== 'all') {
      if (stock === 'in') filtered = filtered.filter(p => p.stock > 10);
      else if (stock === 'low') filtered = filtered.filter(p => p.stock <= 10 && p.stock > 0);
      else if (stock === 'out') filtered = filtered.filter(p => p.stock === 0);
    }
    renderProductsList(filtered);
  }

  document.getElementById('prod-search-input').oninput = filterProductsList;
  document.getElementById('prod-cat-filter').onchange = filterProductsList;
  document.getElementById('prod-stock-filter').onchange = filterProductsList;

  function openProductDrawer(mode = 'create') {
    document.getElementById('prod-form-mode').value = mode;
    document.getElementById('product-drawer-title').innerText = mode === 'create' ? 'Add New Product' : 'Modify Product';
    productDrawer.classList.add('active');
    productModalOverlay.classList.add('active');
  }

  function closeProductDrawer() {
    productDrawer.classList.remove('active');
    productModalOverlay.classList.remove('active');
    productEditorForm.reset();
    prodImgPreviewImg.style.display = 'none';
    prodImgPreviewBox.querySelector('.no-img-text').style.display = 'flex';
  }

  if (btnAddProduct) btnAddProduct.onclick = () => openProductDrawer('create');
  if (btnCloseProductDrawer) btnCloseProductDrawer.onclick = closeProductDrawer;
  if (btnCancelProductDrawer) btnCancelProductDrawer.onclick = closeProductDrawer;
  if (productModalOverlay) productModalOverlay.onclick = closeProductDrawer;

  if (prodImgInput) {
    prodImgInput.oninput = (e) => {
      const val = e.target.value.trim();
      if (val) {
        prodImgPreviewImg.src = val.startsWith('http') || val.startsWith('assets') ? val : '../' + val;
        prodImgPreviewImg.style.display = 'block';
        prodImgPreviewBox.querySelector('.no-img-text').style.display = 'none';
      } else {
        prodImgPreviewImg.style.display = 'none';
        prodImgPreviewBox.querySelector('.no-img-text').style.display = 'flex';
      }
    };
  }

  function openProductEditor(prod) {
    document.getElementById('prod-form-id').value = prod.id;
    document.getElementById('prod-name').value = prod.name;
    document.getElementById('prod-category').value = prod.category;
    document.getElementById('prod-badge').value = prod.badge || '';
    document.getElementById('prod-price').value = prod.price;
    document.getElementById('prod-stock').value = prod.stock;
    document.getElementById('prod-desc').value = prod.desc || '';
    document.getElementById('prod-img').value = prod.image;
    document.getElementById('prod-featured').checked = prod.featured === 1;
    document.getElementById('prod-active').checked = prod.active === 1;
    
    prodImgPreviewImg.src = prod.image.startsWith('http') ? prod.image : '../' + prod.image;
    prodImgPreviewImg.style.display = 'block';
    prodImgPreviewBox.querySelector('.no-img-text').style.display = 'none';
    
    openProductDrawer('edit');
  }

  if (productEditorForm) {
    productEditorForm.onsubmit = async (e) => {
      e.preventDefault();
      
      const mode = document.getElementById('prod-form-mode').value;
      const id = document.getElementById('prod-form-id').value;
      const stockVal = parseInt(document.getElementById('prod-stock').value);
      
      const newProd = {
        id: mode === 'edit' ? id : 'prod-' + document.getElementById('prod-name').value.trim().toLowerCase().replace(/[^a-z0-9]/g, '-'),
        name: document.getElementById('prod-name').value.trim(),
        category: document.getElementById('prod-category').value,
        badge: document.getElementById('prod-badge').value.trim(),
        price: parseFloat(document.getElementById('prod-price').value),
        stock: stockVal,
        desc: document.getElementById('prod-desc').value.trim(),
        image: document.getElementById('prod-img').value.trim(),
        featured: document.getElementById('prod-featured').checked ? 1 : 0,
        active: document.getElementById('prod-active').checked ? 1 : 0,
        sold_out: stockVal === 0 ? 1 : 0
      };

      // Update LocalStorage first
      let updatedProducts = [...products];
      if (mode === 'create') {
        updatedProducts.push(newProd);
      } else {
        updatedProducts = updatedProducts.map(p => p.id === id ? newProd : p);
      }
      localStorage.setItem('creme_products', JSON.stringify(updatedProducts));
      products = updatedProducts;
      closeProductDrawer();
      loadProductsCatalog();

      // Background REST API Sync
      const url = mode === 'edit' ? `/api/products/${id}` : '/api/products';
      fetch(url, {
        method: mode === 'edit' ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newProd)
      }).catch(() => {});
    };
  }

  async function deleteProduct(id) {
    if (!confirm(`Are you sure you want to remove product ${id}?`)) return;
    
    // Update LocalStorage first
    const updatedProducts = products.filter(p => p.id !== id);
    localStorage.setItem('creme_products', JSON.stringify(updatedProducts));
    products = updatedProducts;
    loadProductsCatalog();

    // Background REST API Sync
    fetch(`/api/products/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    }).catch(() => {});
  }

  // ==========================================
  // PANEL 3: CUSTOM BOX FLAVORS
  // ==========================================
  const flavorDrawer = document.getElementById('flavor-drawer');
  const flavorModalOverlay = document.getElementById('flavor-modal-overlay');
  const btnAddFlavor = document.getElementById('btn-add-flavor');
  const btnCloseFlavorDrawer = document.getElementById('btn-close-flavor-drawer');
  const btnCancelFlavorDrawer = document.getElementById('btn-cancel-flavor-drawer');
  const flavorEditorForm = document.getElementById('flavor-editor-form');

  function loadCustomBoxFlavors() {
    renderFlavorsGrid(flavors);

    // Sync with API in background
    fetch('/api/custom-box/flavors')
      .then(res => res.json())
      .then(serverFlavors => {
        if (serverFlavors && serverFlavors.length > 0) {
          localStorage.setItem('creme_flavors', JSON.stringify(serverFlavors));
          flavors = serverFlavors;
          renderFlavorsGrid(flavors);
        }
      })
      .catch(() => {});
  }

  function renderFlavorsGrid(flavArray) {
    const grid = document.getElementById('admin-flavors-grid');
    grid.innerHTML = '';
    
    flavArray.forEach(flav => {
      const card = document.createElement('div');
      card.className = 'flavor-card';
      
      const activeText = flav.active === 1 ? 'Active' : 'Unavailable';
      const badgeClass = flav.active === 1 ? 'active' : 'failed';
      
      card.innerHTML = `
        <div class="flavor-card-info">
          <div class="color-swatch" style="background-color: ${flav.color};"></div>
          <div>
            <div class="flavor-title">${flav.name}</div>
            <span class="status-badge ${badgeClass}" style="margin-top: 4px; padding: 2px 8px; font-size: 0.65rem;">${activeText}</span>
          </div>
        </div>
        <div class="flavor-card-actions">
          <button class="btn-action-icon edit btn-edit-flav" title="Edit"><i class="fa-solid fa-pen"></i></button>
          <button class="btn-action-icon delete btn-delete-flav" title="Delete"><i class="fa-solid fa-trash"></i></button>
        </div>
      `;
      
      card.querySelector('.btn-edit-flav').onclick = () => openFlavorEditor(flav);
      card.querySelector('.btn-delete-flav').onclick = () => deleteFlavor(flav.name);
      
      grid.appendChild(card);
    });
  }

  function openFlavorDrawer(mode = 'create') {
    document.getElementById('flav-form-mode').value = mode;
    document.getElementById('flavor-drawer-title').innerText = mode === 'create' ? 'Add Box Flavor' : 'Modify Box Flavor';
    flavorDrawer.classList.add('active');
    flavorModalOverlay.classList.add('active');
  }

  function closeFlavorDrawer() {
    flavorDrawer.classList.remove('active');
    flavorModalOverlay.classList.remove('active');
    flavorEditorForm.reset();
  }

  if (btnAddFlavor) btnAddFlavor.onclick = () => openFlavorDrawer('create');
  if (btnCloseFlavorDrawer) btnCloseFlavorDrawer.onclick = closeFlavorDrawer;
  if (btnCancelFlavorDrawer) btnCancelFlavorDrawer.onclick = closeFlavorDrawer;
  if (flavorModalOverlay) flavorModalOverlay.onclick = closeFlavorDrawer;

  function openFlavorEditor(flav) {
    document.getElementById('flav-form-oldname').value = flav.name;
    document.getElementById('flav-name').value = flav.name;
    document.getElementById('flav-color').value = flav.color;
    document.getElementById('flav-font-color').value = flav.fontColor;
    openFlavorDrawer('edit');
  }

  if (flavorEditorForm) {
    flavorEditorForm.onsubmit = async (e) => {
      e.preventDefault();
      
      const mode = document.getElementById('flav-form-mode').value;
      const oldname = document.getElementById('flav-form-oldname').value;
      
      const name = document.getElementById('flav-name').value.trim();
      const color = document.getElementById('flav-color').value;
      const fontColor = document.getElementById('flav-font-color').value;
      
      let updatedFlavors = [...flavors];
      
      if (mode === 'create') {
        updatedFlavors.push({ name, color, fontColor, active: 1 });
      } else {
        updatedFlavors = updatedFlavors.map(f => f.name === oldname ? { name, color, fontColor, active: f.active } : f);
      }
      
      saveFlavors(updatedFlavors);
    };
  }

  function deleteFlavor(name) {
    if (!confirm(`Are you sure you want to delete flavor "${name}"?`)) return;
    const updatedFlavors = flavors.filter(f => f.name !== name);
    saveFlavors(updatedFlavors);
  }

  function saveFlavors(flavList) {
    localStorage.setItem('creme_flavors', JSON.stringify(flavList));
    flavors = flavList;
    closeFlavorDrawer();
    renderFlavorsGrid(flavors);

    // Sync in background
    fetch('/api/custom-box/flavors', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ flavors: flavList })
    }).catch(() => {});
  }

  // ==========================================
  // PANEL 4: ORDERS FULFILMENT & DETAILS
  // ==========================================
  const orderDrawer = document.getElementById('order-drawer');
  const orderModalOverlay = document.getElementById('order-modal-overlay');
  const btnCloseOrderDrawer = document.getElementById('btn-close-order-drawer');

  function loadOrdersFulfilment() {
    renderOrdersList(orders);

    // Sync with API in background
    fetch('/api/orders', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(res => res.json())
      .then(serverOrders => {
        if (serverOrders) {
          localStorage.setItem('creme_orders', JSON.stringify(serverOrders));
          orders = serverOrders;
          renderOrdersList(orders);
        }
      })
      .catch(() => {});
  }

  function renderOrdersList(ordersArray) {
    const list = document.getElementById('orders-list');
    list.innerHTML = '';
    
    if (ordersArray.length === 0) {
      list.innerHTML = `<tr><td colspan="8" class="text-center" style="padding: 40px; color: var(--color-text-muted);">No orders match filter query.</td></tr>`;
      return;
    }

    ordersArray.forEach(ord => {
      const tr = document.createElement('tr');
      const itemsCount = (ord.items || []).reduce((sum, item) => sum + item.qty, 0);
      const itemsListText = (ord.items || []).map(i => `${i.qty}x ${i.name}`).join(', ');
      
      const name = ord.shipping_name || (ord.shippingDetails ? ord.shippingDetails.name : '') || 'Guest';
      const phone = ord.shipping_phone || (ord.shippingDetails ? ord.shippingDetails.phone : '') || 'No Phone';
      const delivDate = ord.deliveryDate || (ord.shippingDetails ? ord.shippingDetails.deliveryDate : '') || 'Not Specified';
      
      tr.innerHTML = `
        <td><strong>${ord.id}</strong></td>
        <td>
          <div style="display:flex; flex-direction:column;">
            <span style="font-weight:500;">${name}</span>
            <span style="font-size:0.75rem; color:var(--color-text-muted);">${phone}</span>
          </div>
        </td>
        <td>
          <div style="display:flex; flex-direction:column;">
            <span>${ord.date}</span>
            <span style="font-size:0.75rem; color:var(--color-text-muted);">Delivery: ${delivDate}</span>
          </div>
        </td>
        <td>
          <div class="prod-cell-details">
            <span class="prod-cell-title" style="font-size:0.85rem; font-weight:400; max-width:240px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" title="${itemsListText}">
              ${itemsListText}
            </span>
            <span class="prod-cell-sku">${itemsCount} items total</span>
          </div>
        </td>
        <td><strong>${formatVND(ord.total)}</strong></td>
        <td>${ord.paymentMethod}</td>
        <td><span class="status-badge ${ord.status.toLowerCase()}">${ord.status}</span></td>
        <td class="text-right">
          <button class="btn btn-border btn-view-ord" data-id="${ord.id}">Fulfil</button>
        </td>
      `;
      
      tr.querySelector('.btn-view-ord').onclick = () => openOrderDetailsDrawer(ord.id);
      list.appendChild(tr);
    });
  }

  function filterOrdersList() {
    const query = document.getElementById('order-search-input').value.toLowerCase().trim();
    const status = document.getElementById('order-status-filter').value;
    
    let filtered = orders;
    if (query) {
      filtered = filtered.filter(o => {
        const name = o.shipping_name || (o.shippingDetails ? o.shippingDetails.name : '') || '';
        const phone = o.shipping_phone || (o.shippingDetails ? o.shippingDetails.phone : '') || '';
        return o.id.toLowerCase().includes(query) || name.toLowerCase().includes(query) || phone.includes(query);
      });
    }
    if (status !== 'all') {
      filtered = filtered.filter(o => o.status === status);
    }
    renderOrdersList(filtered);
  }

  document.getElementById('order-search-input').oninput = filterOrdersList;
  document.getElementById('order-status-filter').onchange = filterOrdersList;

  function closeOrderDrawer() {
    orderDrawer.classList.remove('active');
    orderModalOverlay.classList.remove('active');
  }
  if (btnCloseOrderDrawer) btnCloseOrderDrawer.onclick = closeOrderDrawer;
  if (orderModalOverlay) orderModalOverlay.onclick = closeOrderDrawer;

  function openOrderDetailsDrawer(orderId) {
    const ord = orders.find(o => o.id === orderId);
    if (!ord) return;
    
    const content = document.getElementById('order-details-content');
    
    const itemsHtml = (ord.items || []).map(item => `
      <div class="order-item-row">
        <div class="item-title-desc">
          <span class="item-name">${item.name}</span>
          <span class="item-qty-price">${item.qty} pcs @ ${formatVND(item.price)}</span>
          ${item.details ? `<span class="item-details">${item.details}</span>` : ''}
        </div>
        <span class="item-total-cost">${formatVND(item.qty * item.price)}</span>
      </div>
    `).join('');

    const name = ord.shipping_name || (ord.shippingDetails ? ord.shippingDetails.name : '') || 'Guest';
    const phone = ord.shipping_phone || (ord.shippingDetails ? ord.shippingDetails.phone : '') || 'No Phone';
    const address = ord.shipping_address || (ord.shippingDetails ? ord.shippingDetails.address : '') || 'No Address';
    const delivDate = ord.deliveryDate || (ord.shippingDetails ? ord.shippingDetails.deliveryDate : '') || 'Not Specified';
    const delivTime = ord.deliveryTime || (ord.shippingDetails ? ord.shippingDetails.deliveryTime : '') || 'Not Specified';
    const note = ord.note || (ord.shippingDetails ? ord.shippingDetails.note : '') || '';

    content.innerHTML = `
      <div class="order-details-header">
        <h4 style="font-family:var(--font-serif); font-size:1.3rem; font-weight:400;">Order ID: ${ord.id}</h4>
        <div class="order-meta-details">
          <span>Checkout: ${ord.date}</span>
          <span class="status-badge ${ord.status.toLowerCase()}">${ord.status}</span>
        </div>
      </div>
      
      <div class="order-detail-block">
        <div class="order-detail-block-title">Customer details</div>
        <div class="shipping-info-grid">
          <div class="info-item">
            <span class="info-label">Name</span>
            <span class="info-value">${name}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Phone</span>
            <span class="info-value">${phone}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Email</span>
            <span class="info-value">${ord.userEmail || 'guest@cremehouse.vn'}</span>
          </div>
        </div>
      </div>

      <div class="order-detail-block">
        <div class="order-detail-block-title">Concierge Shipping</div>
        <div class="info-item" style="margin-bottom:10px;">
          <span class="info-label">Delivery Address</span>
          <span class="info-value">${address}</span>
        </div>
        <div class="shipping-info-grid">
          <div class="info-item">
            <span class="info-label">Preferred Date</span>
            <span class="info-value">${delivDate}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Preferred Time</span>
            <span class="info-value">${delivTime}</span>
          </div>
        </div>
      </div>

      ${note ? `
        <div class="order-detail-block">
          <div class="order-detail-block-title">Customer Note</div>
          <p style="font-size:0.85rem; background:#FBF9F4; padding:10px; border-left:2px solid var(--color-gold); font-style:italic;">${note}</p>
        </div>
      ` : ''}

      <div class="order-detail-block">
        <div class="order-detail-block-title">Bag Contents</div>
        <div class="order-items-summary-list">
          ${itemsHtml}
        </div>
        
        <div class="order-cost-breakdown">
          <div class="cost-row">
            <span>Subtotal</span>
            <span>${formatVND(ord.subtotal)}</span>
          </div>
          <div class="cost-row">
            <span>Concierge Shipping</span>
            <span>${ord.deliveryFee === 0 ? 'Free' : formatVND(ord.deliveryFee)}</span>
          </div>
          <div class="cost-row grand-total">
            <span>Total Amount</span>
            <span>${formatVND(ord.total)}</span>
          </div>
        </div>
      </div>

      <div class="order-status-update-box">
        <label for="update-ord-status">Fulfillment State</label>
        <div class="status-select-combo">
          <select id="update-ord-status">
            <option value="Pending" ${ord.status === 'Pending' ? 'selected' : ''}>Pending</option>
            <option value="Paid" ${ord.status === 'Paid' ? 'selected' : ''}>Paid</option>
            <option value="Preparing" ${ord.status === 'Preparing' ? 'selected' : ''}>Preparing</option>
            <option value="Baking" ${ord.status === 'Baking' ? 'selected' : ''}>Baking</option>
            <option value="Shipping" ${ord.status === 'Shipping' || ord.status === 'Shipped' ? 'selected' : ''}>Shipping</option>
            <option value="Delivered" ${ord.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
            <option value="Cancelled" ${ord.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
          </select>
          <button class="btn btn-luxury" id="btn-update-order-status-trigger">Update</button>
        </div>
      </div>
    `;
    
    document.getElementById('btn-update-order-status-trigger').onclick = () => {
      const newStatus = document.getElementById('update-ord-status').value;
      
      // Update LocalStorage first
      const updatedOrders = orders.map(o => o.id === ord.id ? { ...o, status: newStatus } : o);
      localStorage.setItem('creme_orders', JSON.stringify(updatedOrders));
      orders = updatedOrders;
      
      // Update tracking timeline step value in localstorage to sync tracking dashboard simulator
      let stepIndex = 0;
      if (newStatus === 'Preparing') stepIndex = 1;
      else if (newStatus === 'Baking') stepIndex = 2;
      else if (newStatus === 'Shipping' || newStatus === 'Shipped') stepIndex = 3;
      else if (newStatus === 'Delivered') stepIndex = 4;
      localStorage.setItem(ord.id + '_tracking_step', stepIndex.toString());

      closeOrderDrawer();
      loadOrdersFulfilment();
      
      if (activePanel === 'dashboard') loadDashboardData();

      // Sync with API in background
      fetch(`/api/orders/${ord.id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      }).catch(() => {});
    };

    orderDrawer.classList.add('active');
    orderModalOverlay.classList.add('active');
  }

  // ==========================================
  // PANEL 5: CUSTOMERS DIRECTORY
  // ==========================================
  function loadCustomersList() {
    // Generate customers list from orders dynamically
    const custMap = {};
    orders.forEach(ord => {
      const email = ord.userEmail || 'guest@cremehouse.vn';
      const name = ord.shipping_name || (ord.shippingDetails ? ord.shippingDetails.name : '') || 'Guest';
      const phone = ord.shipping_phone || (ord.shippingDetails ? ord.shippingDetails.phone : '') || 'No Phone';
      
      if (!custMap[email]) {
        custMap[email] = {
          name: name,
          email: email,
          phone: phone,
          total_orders: 0,
          total_spending: 0,
          last_order: ord.date,
          status: 'Active'
        };
      }
      custMap[email].total_orders += 1;
      custMap[email].total_spending += ord.total;
    });

    customers = Object.values(custMap);
    renderCustomersListTable(customers);
  }

  function renderCustomersListTable(custArray) {
    const list = document.getElementById('customers-list-body');
    list.innerHTML = '';
    
    if (custArray.length === 0) {
      list.innerHTML = `<tr><td colspan="7" class="text-center" style="padding: 40px; color: var(--color-text-muted);">No customer profiles registered.</td></tr>`;
      return;
    }

    custArray.forEach(cust => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${cust.name}</strong></td>
        <td>${cust.email}</td>
        <td>${cust.phone}</td>
        <td>${cust.total_orders}</td>
        <td><strong>${formatVND(cust.total_spending)}</strong></td>
        <td>${cust.last_order}</td>
        <td><span class="status-badge active">${cust.status}</span></td>
      `;
      list.appendChild(tr);
    });
  }

  // ==========================================
  // PANEL 6: HOMEPAGE CMS
  // ==========================================
  function loadHomepageCMSContent() {
    const cmsData = JSON.parse(localStorage.getItem('creme_cms'));
    if (cmsData) {
      populateCMSFields(cmsData);
    }

    // Try to sync with background server API
    fetch('/api/homepage')
      .then(res => res.json())
      .then(serverCMS => {
        if (serverCMS) {
          localStorage.setItem('creme_cms', JSON.stringify(serverCMS));
          populateCMSFields(serverCMS);
        }
      })
      .catch(() => {});
  }

  function populateCMSFields(cmsData) {
    if (cmsData.hero) {
      document.getElementById('cms-hero-title').value = cmsData.hero.title || '';
      document.getElementById('cms-hero-sub').value = cmsData.hero.subtitle || '';
      document.getElementById('cms-hero-cta').value = cmsData.hero.cta_text || '';
      document.getElementById('cms-hero-link').value = cmsData.hero.cta_link || '';
      document.getElementById('cms-hero-img').value = cmsData.hero.image || '';
    }
    if (cmsData.story) {
      document.getElementById('cms-story-title').value = cmsData.story.title || '';
      document.getElementById('cms-story-desc').value = cmsData.story.desc || '';
      document.getElementById('cms-story-img').value = cmsData.story.image || '';
    }
    if (cmsData.promo) {
      document.getElementById('cms-promo-title').value = cmsData.promo.title || '';
      document.getElementById('cms-promo-desc').value = cmsData.promo.desc || '';
      document.getElementById('cms-promo-img').value = cmsData.promo.image || '';
    }
  }

  const btnSaveCms = document.getElementById('btn-save-cms');
  if (btnSaveCms) {
    btnSaveCms.onclick = (e) => {
      e.preventDefault();
      
      const cmsPayload = {
        hero: {
          title: document.getElementById('cms-hero-title').value.trim(),
          subtitle: document.getElementById('cms-hero-sub').value.trim(),
          cta_text: document.getElementById('cms-hero-cta').value.trim(),
          cta_link: document.getElementById('cms-hero-link').value.trim(),
          image: document.getElementById('cms-hero-img').value.trim(),
          active: true
        },
        story: {
          title: document.getElementById('cms-story-title').value.trim(),
          desc: document.getElementById('cms-story-desc').value.trim(),
          image: document.getElementById('cms-story-img').value.trim(),
          active: true
        },
        promo: {
          title: document.getElementById('cms-promo-title').value.trim(),
          desc: document.getElementById('cms-promo-desc').value.trim(),
          image: document.getElementById('cms-promo-img').value.trim(),
          active: true
        }
      };

      // Save to LocalStorage first
      localStorage.setItem('creme_cms', JSON.stringify(cmsPayload));
      alert("Boutique content saved successfully!");

      // Sync with API in background
      fetch('/api/homepage', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(cmsPayload)
      }).catch(() => {});
    };
  }

  // ==========================================
  // PANEL 7: BUSINESS ANALYTICS
  // ==========================================
  function loadAnalyticsData() {
    // Destroy previous chart instances to prevent memory leaks and canvas errors
    if (chartRevenueTrend) chartRevenueTrend.destroy();
    if (chartFlavorPopularity) chartFlavorPopularity.destroy();
    if (chartCatRevenue) chartCatRevenue.destroy();

    // ----------------------------------------
    // CHART 1: REVENUE TREND LINE CHART
    // ----------------------------------------
    const realRevenueThisMonth = orders.reduce((sum, o) => sum + (o.status !== 'Cancelled' ? o.total : 0), 0);
    const revenueData = [
      184500000, // March
      202300000, // April
      245600000, // May
      228900000, // June
      262400000, // July
      285450000 + realRevenueThisMonth // August (Baseline + Real sales)
    ];

    const ctxTrend = document.getElementById('chart-revenue-trend')?.getContext('2d');
    if (ctxTrend) {
      chartRevenueTrend = new Chart(ctxTrend, {
        type: 'line',
        data: {
          labels: ['March', 'April', 'May', 'June', 'July', 'August'],
          datasets: [{
            label: 'Sales Revenue (VND)',
            data: revenueData,
            borderColor: '#C5A880',
            backgroundColor: 'rgba(197, 168, 128, 0.12)',
            borderWidth: 2.5,
            fill: true,
            tension: 0.35,
            pointBackgroundColor: '#3D251E',
            pointBorderColor: '#C5A880',
            pointRadius: 4,
            pointHoverRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: {
              grid: { color: '#E8E2D9' },
              ticks: { 
                color: '#3D251E',
                font: { family: 'Inter', size: 10 },
                callback: function(value) { return formatVND(value); }
              }
            },
            x: {
              grid: { display: false },
              ticks: { color: '#3D251E', font: { family: 'Inter', size: 11 } }
            }
          }
        }
      });
    }

    // ----------------------------------------
    // CHART 2: FLAVORS POPULARITY BAR CHART
    // ----------------------------------------
    const baseFlavors = {
      'Bourbon Vanilla': 120,
      'Pistachio': 145,
      'Rose Petal': 95,
      'Salted Caramel': 110,
      'Dark Chocolate': 85,
      'Tangy Raspberry': 70,
      'Marie-Antoinette Tea': 60,
      'Roasted Coffee': 40
    };

    // Aggregate flavors from real custom box orders
    orders.forEach(ord => {
      (ord.items || []).forEach(item => {
        if (item.product_id && (item.product_id.startsWith('cake-') || (item.details && item.details.includes('Box')))) {
          const details = item.details || '';
          const matches = details.matchAll(/(\d+)x\s+([^,\-\—\(\n]+)/g);
          for (const match of matches) {
            const qty = parseInt(match[1]);
            const flName = match[2].trim();
            baseFlavors[flName] = (baseFlavors[flName] || 0) + qty;
          }
        }
      });
    });

    const sortedFlavors = Object.entries(baseFlavors).sort((a, b) => b[1] - a[1]);
    const flavLabels = sortedFlavors.map(f => f[0]);
    const flavCounts = sortedFlavors.map(f => f[1]);

    const ctxFlav = document.getElementById('chart-flavor-popularity')?.getContext('2d');
    if (ctxFlav) {
      chartFlavorPopularity = new Chart(ctxFlav, {
        type: 'bar',
        data: {
          labels: flavLabels,
          datasets: [{
            data: flavCounts,
            backgroundColor: '#C5A880',
            hoverBackgroundColor: '#3D251E',
            borderRadius: 2
          }]
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            x: {
              grid: { color: '#E8E2D9' },
              ticks: { color: '#3D251E', font: { family: 'Inter', size: 10 }, precision: 0 }
            },
            y: {
              grid: { display: false },
              ticks: { color: '#3D251E', font: { family: 'Inter', size: 11 } }
            }
          }
        }
      });
    }

    // ----------------------------------------
    // CHART 3: REVENUE SHARE DOUGHNUT CHART
    // ----------------------------------------
    const baseCatRevenue = {
      macarons: 142300000,
      pastries: 81400000,
      chocolates: 42900000,
      teas: 18850000
    };

    // Aggregate category sales from real orders
    orders.forEach(ord => {
      if (ord.status !== 'Cancelled') {
        (ord.items || []).forEach(item => {
          const prod = products.find(p => p.id === item.product_id);
          const cat = prod ? prod.category : 'macarons';
          baseCatRevenue[cat] = (baseCatRevenue[cat] || 0) + (item.qty * item.price);
        });
      }
    });

    const ctxCat = document.getElementById('chart-cat-revenue')?.getContext('2d');
    if (ctxCat) {
      chartCatRevenue = new Chart(ctxCat, {
        type: 'doughnut',
        data: {
          labels: ['Macarons', 'Pastries', 'Chocolates', 'Teas & Gifts'],
          datasets: [{
            data: [
              baseCatRevenue.macarons,
              baseCatRevenue.pastries,
              baseCatRevenue.chocolates,
              baseCatRevenue.teas
            ],
            backgroundColor: ['#FFD1DC', '#C3E3C3', '#68453F', '#C5A880'],
            borderWidth: 1.5,
            borderColor: '#FFFFFF'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'right',
              labels: {
                color: '#3D251E',
                font: { family: 'Inter', size: 10 }
              }
            }
          }
        }
      });
    }
  }

  // ==========================================
  // 8. AFTERNOON TEA RESERVATIONS CONTROLLER
  // ==========================================
  function loadReservationsList() {
    let resList = JSON.parse(localStorage.getItem('creme_tea_reservations'));
    if (!resList || resList.length === 0) {
      resList = [
        {
          id: 'res-mock-1',
          name: 'Sophie Martin',
          phone: '0901234567',
          date: '2026-08-14',
          time: '15:30 - 17:30',
          guests: '2 Guests',
          notes: 'Anniversary setup please. Prefer a window seat.',
          status: 'Confirmed',
          createdAt: new Date().toISOString()
        },
        {
          id: 'res-mock-2',
          name: 'Nguyễn Thị Lan',
          phone: '0912345678',
          date: '2026-08-15',
          time: '13:00 - 15:00',
          guests: '4 Guests',
          notes: 'Vegetarian pastries set preferred.',
          status: 'Pending',
          createdAt: new Date().toISOString()
        },
        {
          id: 'res-mock-3',
          name: 'Jean-Pierre Dupont',
          phone: '0987654321',
          date: '2026-08-16',
          time: '18:00 - 20:00',
          guests: '2 Guests',
          notes: 'Celebrating birthday.',
          status: 'Confirmed',
          createdAt: new Date().toISOString()
        },
        {
          id: 'res-mock-4',
          name: 'Trần Thanh Hằng',
          phone: '0934567890',
          date: '2026-08-12',
          time: '15:30 - 17:30',
          guests: '3 Guests',
          notes: 'No specific requests.',
          status: 'Completed',
          createdAt: new Date().toISOString()
        },
        {
          id: 'res-mock-5',
          name: 'Marcus Aurelius',
          phone: '0909999999',
          date: '2026-08-13',
          time: '13:00 - 15:00',
          guests: '1 Guest',
          notes: 'Philosophical reading table.',
          status: 'Cancelled',
          createdAt: new Date().toISOString()
        }
      ];
      localStorage.setItem('creme_tea_reservations', JSON.stringify(resList));
    }

    // Sort: most recent or upcoming date first
    resList.sort((a, b) => new Date(b.date + 'T' + b.time.split(' ')[0]) - new Date(a.date + 'T' + a.time.split(' ')[0]));

    // Update stats
    const totalCount = resList.length;
    const totalGuests = resList.reduce((sum, res) => {
      if (res.status === 'Cancelled') return sum;
      return sum + (parseInt(res.guests) || 1);
    }, 0);
    const confirmedCount = resList.filter(res => res.status === 'Confirmed').length;

    document.getElementById('res-stat-total').innerText = totalCount.toLocaleString();
    document.getElementById('res-stat-guests').innerText = totalGuests.toLocaleString();
    document.getElementById('res-stat-confirmed').innerText = confirmedCount.toLocaleString();

    // Render table rows
    const tbody = document.getElementById('reservations-list-body');
    if (tbody) {
      tbody.innerHTML = '';
      resList.forEach(res => {
        let statusBadge = '';
        if (res.status === 'Confirmed') {
          statusBadge = '<span class="status-badge active">Confirmed</span>';
        } else if (res.status === 'Pending') {
          statusBadge = '<span class="status-badge pending">Pending</span>';
        } else if (res.status === 'Completed') {
          statusBadge = '<span class="status-badge delivered">Completed</span>';
        } else {
          statusBadge = '<span class="status-badge cancelled">Cancelled</span>';
        }

        // Action buttons
        let actionsHtml = '';
        if (res.status === 'Pending') {
          actionsHtml = `
            <button class="btn btn-luxury btn-action-res" onclick="window.updateResStatus('${res.id}', 'Confirmed')" style="padding: 6px 12px; font-size: 0.68rem; letter-spacing: 0.5px; border-radius: 3px; cursor: pointer; margin-right: 5px;"><i class="fa-solid fa-check"></i> Confirm</button>
            <button class="btn btn-border btn-action-res" onclick="window.updateResStatus('${res.id}', 'Cancelled')" style="padding: 6px 12px; font-size: 0.68rem; letter-spacing: 0.5px; border-radius: 3px; cursor: pointer; color: #B25E5E; border-color: rgba(178, 94, 94, 0.4);"><i class="fa-solid fa-xmark"></i> Cancel</button>
          `;
        } else if (res.status === 'Confirmed') {
          actionsHtml = `
            <button class="btn btn-luxury btn-action-res" onclick="window.updateResStatus('${res.id}', 'Completed')" style="padding: 6px 12px; font-size: 0.68rem; letter-spacing: 0.5px; border-radius: 3px; cursor: pointer; background-color: #4A6E4A; border-color: #4A6E4A; color: white; margin-right: 5px;"><i class="fa-solid fa-check-double"></i> Complete</button>
            <button class="btn btn-border btn-action-res" onclick="window.updateResStatus('${res.id}', 'Cancelled')" style="padding: 6px 12px; font-size: 0.68rem; letter-spacing: 0.5px; border-radius: 3px; cursor: pointer; color: #B25E5E; border-color: rgba(178, 94, 94, 0.4);"><i class="fa-solid fa-xmark"></i> Cancel</button>
          `;
        } else {
          actionsHtml = `<span style="font-size: 0.72rem; color: var(--color-text-muted); font-style: italic;">No actions</span>`;
        }

        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${res.name}</strong></td>
          <td>${res.phone}</td>
          <td>${res.date}</td>
          <td>${res.time}</td>
          <td>${res.guests}</td>
          <td style="max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${res.notes || ''}">${res.notes || '—'}</td>
          <td>${statusBadge}</td>
          <td style="text-align: right;">${actionsHtml}</td>
        `;
        tbody.appendChild(tr);
      });
    }
  }

  // Define global updater helper
  window.updateResStatus = function(resId, newStatus) {
    let resList = JSON.parse(localStorage.getItem('creme_tea_reservations') || '[]');
    const res = resList.find(r => r.id === resId);
    if (res) {
      res.status = newStatus;
      localStorage.setItem('creme_tea_reservations', JSON.stringify(resList));
      loadReservationsList();
    }
  };

  // ==========================================
  // INITIALIZATION RUNNER
  // ==========================================
  if (checkAuth()) {
    initRouter();
  }
});
