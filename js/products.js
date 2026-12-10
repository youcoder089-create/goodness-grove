// Goodness Grove — Seller Contact & Product Catalog Data
// Edit prices, taglines, or swap real photos in images/products/ anytime.

window.GOODNESS_GROVE = (function () {
  const SELLERS = {
    primary: { display: '+91 63997 68432', wa: '916399768432', tel: '+916399768432' },
    secondary: { display: '+91 95488 09468', wa: '919548809468', tel: '+919548809468' }
  };

  const PACK_SIZES = ['250g', '500g', '1 kg', 'Bulk'];

  // Lightweight inline SVGs for butter-smooth card rendering without full-page icon rescans
  const ICONS = {
    whatsapp: '<svg viewBox="0 0 32 32" fill="currentColor" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"><path d="M16.002 2.667C8.64 2.667 2.667 8.64 2.667 16c0 2.356.615 4.656 1.784 6.682L2.667 29.333l6.82-1.788A13.28 13.28 0 0 0 16.002 29.333C23.363 29.333 29.333 23.363 29.333 16S23.363 2.667 16.002 2.667zm0 24.42c-2.192 0-4.337-.588-6.208-1.701l-.445-.264-4.047 1.061 1.08-3.946-.29-.462A11.04 11.04 0 0 1 4.913 16c0-6.115 4.974-11.088 11.089-11.088 2.962 0 5.746 1.154 7.84 3.249a11.02 11.02 0 0 1 3.246 7.839c0 6.115-4.974 11.087-11.086 11.087zm6.08-8.304c-.333-.167-1.97-.972-2.275-1.083-.305-.111-.528-.167-.75.167-.222.333-.861 1.083-1.055 1.306-.195.222-.389.25-.722.083-.333-.167-1.407-.519-2.68-1.653-.991-.884-1.66-1.976-1.854-2.31-.195-.333-.021-.513.146-.679.15-.149.333-.389.5-.583.166-.195.222-.333.333-.556.111-.222.056-.417-.028-.583-.083-.167-.75-1.806-1.028-2.473-.27-.649-.545-.561-.75-.571l-.639-.011c-.222 0-.583.083-.889.417-.305.333-1.166 1.139-1.166 2.778s1.194 3.222 1.361 3.445c.167.222 2.35 3.589 5.694 5.033.796.344 1.417.549 1.901.703.799.254 1.526.218 2.1.132.641-.096 1.97-.806 2.248-1.584.278-.778.278-1.445.195-1.584-.084-.139-.306-.222-.639-.389z"/></svg>',
    heartOutline: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 text-slate-500"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
    heartFilled: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 text-rose-500"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5"><path d="M5 12h14"/><path d="M12 5v14"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5"><path d="M20 6 9 17l-5-5"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>'
  };

  const PRODUCTS = [
    {
      id: 'walnut-giri',
      name: 'Walnut Giri',
      category: 'Nuts & Walnuts',
      image: 'images/products/walnut-giri.jpg',
      tagline: 'Rich, crunchy shelled walnut kernels packed with Omega-3.',
      aliases: 'akhrot giri walnut kernels'
    },
    {
      id: 'badam-american',
      name: 'Badam American',
      category: 'Nuts & Walnuts',
      image: 'images/products/badam-american-500g.jpg',
      isPouch: true,
      packImages: {
        '250g': 'images/products/badam-american-250g.jpg',
        '500g': 'images/products/badam-american-500g.jpg',
        '1 kg': 'images/products/badam-american-1kg.jpg',
        'Bulk': 'images/products/badam-american-1kg.jpg'
      },
      tagline: 'Sweet, uniform California-style almonds ideal for daily soaking.',
      aliases: 'almonds california badam'
    },
    {
      id: 'gurbandi-badam',
      name: 'Gurbandi Badam',
      category: 'Nuts & Walnuts',
      image: 'images/products/gurbandi-badam.jpg',
      tagline: 'Oil-rich traditional almonds prized for high natural nutrition.',
      aliases: 'choti badam afghani almonds'
    },
    {
      id: 'badam-sinora-mota',
      name: 'Badam Sinora Mota',
      category: 'Nuts & Walnuts',
      image: 'images/products/badam-sinora-mota.jpg',
      tagline: 'Bold, jumbo-sized crisp almonds for snacking and gifting.',
      aliases: 'sonora jumbo big almond badam'
    },
    {
      id: 'kishmish',
      name: 'Kishmish',
      category: 'Dried Fruits & Seeds',
      image: 'images/products/kishmish.jpg',
      tagline: 'Naturally sweet golden raisins for desserts, kheer, and snacking.',
      aliases: 'raisins golden kismis'
    },
    {
      id: 'anjeer',
      name: 'Anjeer',
      category: 'Dried Fruits & Seeds',
      image: 'images/products/anjeer.jpg',
      tagline: 'Soft, fiber-rich dried figs supporting digestion and vitality.',
      aliases: 'dried figs anjir'
    },
    {
      id: 'pista-irani',
      name: 'Pista Irani',
      category: 'Nuts & Walnuts',
      image: 'images/products/pista-irani.jpg',
      tagline: 'Aromatic Iranian pistachios with vibrant green kernels.',
      aliases: 'pistachio irani pista'
    },
    {
      id: 'american-pista',
      name: 'American Pista',
      category: 'Nuts & Walnuts',
      image: 'images/products/american-pista.jpg',
      tagline: 'Large, crunchy roasted-style pistachios for effortless snacking.',
      aliases: 'california pistachio pista'
    },
    {
      id: 'kaju-1',
      name: 'Kaju 1',
      category: 'Nuts & Walnuts',
      image: 'images/products/kaju-1-500g.jpg',
      isPouch: true,
      packImages: {
        '250g': 'images/products/kaju-1-250g.jpg',
        '500g': 'images/products/kaju-1-500g.jpg',
        '1 kg': 'images/products/kaju-1-1kg.jpg',
        'Bulk': 'images/products/kaju-1-1kg.jpg'
      },
      tagline: 'Creamy, whole top-grade cashews with a rich buttery crunch.',
      aliases: 'cashew nuts whole kaju'
    },
    {
      id: 'american-chilli-akhrot',
      name: 'American Chilli Akhrot',
      category: 'Nuts & Walnuts',
      image: 'images/products/american-chilli-akhrot.jpg',
      tagline: 'Premium Chilean/American walnut kernels with bright crunch.',
      aliases: 'chilean walnut akhrot chilli'
    },
    {
      id: 'afghani-black-kishmish',
      name: 'Afghani Black Kishmish',
      category: 'Dried Fruits & Seeds',
      image: 'images/products/afghani-black-kishmish.jpg',
      tagline: 'Deeply sweet, iron-rich Afghani black raisins.',
      aliases: 'kali kishmish black raisins munakka'
    },
    {
      id: 'makhana',
      name: 'Makhana',
      category: 'Dried Fruits & Seeds',
      image: 'images/products/makhana.jpg',
      tagline: 'Light, crisp lotus seeds — a wholesome low-calorie snack.',
      aliases: 'fox nuts phool makhana lotus seeds'
    },
    {
      id: 'macadamia-akhrot',
      name: 'Macadamia Akhrot',
      category: 'Nuts & Walnuts',
      image: 'images/products/macadamia-akhrot.jpg',
      tagline: 'Buttery, indulgent gourmet nuts loaded with healthy fats.',
      aliases: 'macadamia nuts walnut'
    },
    {
      id: 'african-akhrot',
      name: 'African Akhrot',
      category: 'Nuts & Walnuts',
      image: 'images/products/african-akhrot.jpg',
      tagline: 'Fresh whole in-shell walnuts preserving natural aroma and oils.',
      aliases: 'whole walnut shell akhrot'
    },
    {
      id: 'kalmi',
      name: 'Kalmi',
      category: 'Premium Dates',
      image: 'images/products/kalmi.jpg',
      tagline: 'Dark, glossy Arabian Kalmi dates with a rich caramel sweetness.',
      aliases: 'kalmi dates khajoor safawi'
    },
    {
      id: 'rabia',
      name: 'Rabia',
      category: 'Premium Dates',
      image: 'images/products/rabia.jpg',
      tagline: 'Soft, mildly sweet everyday dates loved by all ages.',
      aliases: 'rabbi dates khajoor'
    },
    {
      id: 'ajwa',
      name: 'Ajwa',
      category: 'Premium Dates',
      image: 'images/products/ajwa.jpg',
      tagline: 'Prized dark Madinah-style Ajwa dates with delicate fruity notes.',
      aliases: 'ajwa dates khajoor madina'
    },
    {
      id: 'sukri-dates',
      name: 'Sukri Dates',
      category: 'Premium Dates',
      image: 'images/products/sukri-dates.jpg',
      tagline: 'Golden-brown, melt-in-the-mouth Sukkari dates.',
      aliases: 'sukkari dates khajoor'
    },
    {
      id: 'medjool-jumbo',
      name: 'Medjool Jumbo',
      category: 'Premium Dates',
      image: 'images/products/medjool-jumbo.jpg',
      tagline: 'Large, luscious king-size Medjool dates ideal for gifting.',
      aliases: 'mejdoor jumbo dates khajoor king'
    },
    {
      id: 'breakfast',
      name: 'Breakfast',
      category: 'Breakfast & Wellness',
      image: 'images/products/breakfast.jpg',
      tagline: 'Wholesome rolled-grain breakfast base for an energized morning.',
      aliases: 'oats morning breakfast healthy'
    },
    {
      id: 'breakfast-with-honey',
      name: 'Breakfast with Honey',
      category: 'Breakfast & Wellness',
      image: 'images/products/breakfast-with-honey.jpg',
      tagline: 'Nutty crunch blend paired with pure golden honey goodness.',
      aliases: 'honey muesli granola breakfast'
    },
    {
      id: 'mix-seed',
      name: 'Mix Seed',
      category: 'Dried Fruits & Seeds',
      image: 'images/products/mix-seed.jpg',
      tagline: 'Power-packed blend of pumpkin, sunflower, flax, and chia seeds.',
      aliases: 'mixed seeds superfood pumpkin sunflower'
    },
    {
      id: 'musli',
      name: 'Musli',
      category: 'Breakfast & Wellness',
      image: 'images/products/musli.jpg',
      tagline: 'Traditional pure Safed Musli roots valued for daily wellness.',
      aliases: 'safed musli herbal wellness'
    },
    {
      id: 'talbina',
      name: 'Talbina',
      category: 'Breakfast & Wellness',
      image: 'images/products/talbina.jpg',
      tagline: 'Nourishing roasted barley Talbina mix for soothing, hearty bowls.',
      aliases: 'barley porridge sunnah food talbina'
    },
    {
      id: 'dubai-chocolate',
      name: 'Dubai Chocolate',
      category: 'Gourmet Chocolates',
      image: 'images/products/dubai-chocolate.jpg',
      tagline: 'Trending rich chocolate filled with crispy pistachio kunafa.',
      aliases: 'kunafa pistachio viral dubai chocolate'
    },
    {
      id: 'badam-chocolate-flavour',
      name: 'Badam Chocolate Flavour',
      category: 'Gourmet Chocolates',
      image: 'images/products/badam-chocolate-flavour.jpg',
      tagline: 'Crunchy whole almonds coated in velvety smooth chocolate.',
      aliases: 'badam chocolate flovar chocolate almonds'
    }
  ];

  const CATEGORIES = [
    'All Items',
    'Nuts & Walnuts',
    'Premium Dates',
    'Dried Fruits & Seeds',
    'Breakfast & Wellness',
    'Gourmet Chocolates'
  ];

  return { SELLERS, PACK_SIZES, ICONS, PRODUCTS, CATEGORIES };
})();
