// ═══════════════════════════════════════════════════════
// PriceTracker – script.js
// All frontend logic: products data, navigation, tracking
// ═══════════════════════════════════════════════════════

// ── STATE ──
let isLoggedIn = false;
let trialUsed = 1; // start at 1 for demo
let trackCount = 0;
let toastTimer = null;
let countdownTimer = null;

const STORES = { amazon: 'Amazon', flipkart: 'Flipkart', myntra: 'Myntra', ajio: 'AJIO' };
const STORE_CLASS = { amazon: 'store-amz', flipkart: 'store-fk', myntra: 'store-myn', ajio: 'store-ajio' };

// ════════════════════════════════════════
// PRODUCT DATA (25+ per category)
// ════════════════════════════════════════
const ALL_PRODUCTS = [

  // ── ELECTRONICS (28 items) ──
  { id:1,  cat:'electronics', emoji:'📱', name:'Apple iPhone 15 128GB Blue', store:'flipkart', price:69999, old:79999, rating:'4.5', reviews:'12.4k' },
  { id:2,  cat:'electronics', emoji:'📱', name:'Samsung Galaxy S24 Ultra 256GB', store:'amazon', price:109999, old:134999, rating:'4.6', reviews:'8.2k' },
  { id:3,  cat:'electronics', emoji:'📱', name:'OnePlus 12 256GB Silky Black', store:'flipkart', price:52999, old:64999, rating:'4.4', reviews:'6.1k' },
  { id:4,  cat:'electronics', emoji:'📱', name:'Realme GT 6T 5G 128GB', store:'amazon', price:29999, old:39999, rating:'4.3', reviews:'4.5k' },
  { id:5,  cat:'electronics', emoji:'💻', name:'Apple MacBook Air M2 8GB 256GB', store:'amazon', price:89990, old:114900, rating:'4.8', reviews:'9.8k' },
  { id:6,  cat:'electronics', emoji:'💻', name:'Dell XPS 15 OLED Intel i7', store:'amazon', price:139990, old:169990, rating:'4.6', reviews:'3.2k' },
  { id:7,  cat:'electronics', emoji:'💻', name:'Lenovo IdeaPad Slim 5 Ryzen 5', store:'flipkart', price:42990, old:56990, rating:'4.4', reviews:'7.3k' },
  { id:8,  cat:'electronics', emoji:'🎧', name:'Sony WH-1000XM5 Noise Cancelling', store:'amazon', price:24990, old:34990, rating:'4.7', reviews:'21k' },
  { id:9,  cat:'electronics', emoji:'🎧', name:'Apple AirPods Pro 2nd Gen', store:'flipkart', price:19900, old:26900, rating:'4.8', reviews:'31k' },
  { id:10, cat:'electronics', emoji:'🎧', name:'Bose QuietComfort 45 Wireless', store:'amazon', price:22490, old:32000, rating:'4.6', reviews:'5.7k' },
  { id:11, cat:'electronics', emoji:'📺', name:'Sony Bravia 55" 4K OLED A80L', store:'amazon', price:124990, old:159990, rating:'4.7', reviews:'2.1k' },
  { id:12, cat:'electronics', emoji:'📺', name:'Samsung 65" Neo QLED 4K QN90C', store:'flipkart', price:109999, old:149999, rating:'4.6', reviews:'1.8k' },
  { id:13, cat:'electronics', emoji:'📺', name:'LG 43" Smart 4K UHD LED TV', store:'amazon', price:29999, old:41999, rating:'4.4', reviews:'8.6k' },
  { id:14, cat:'electronics', emoji:'⌚', name:'Apple Watch Series 9 GPS 45mm', store:'amazon', price:41900, old:44900, rating:'4.8', reviews:'14k' },
  { id:15, cat:'electronics', emoji:'⌚', name:'Samsung Galaxy Watch 6 Classic', store:'flipkart', price:27999, old:39999, rating:'4.4', reviews:'4.2k' },
  { id:16, cat:'electronics', emoji:'⌚', name:'Amazfit GTR 4 Smart Watch', store:'amazon', price:9999, old:14999, rating:'4.3', reviews:'6.8k' },
  { id:17, cat:'electronics', emoji:'🖨️', name:'HP LaserJet MFP M140we Printer', store:'amazon', price:8499, old:12499, rating:'4.3', reviews:'3.1k' },
  { id:18, cat:'electronics', emoji:'📡', name:'TP-Link Archer AX73 WiFi 6 Router', store:'amazon', price:7499, old:10999, rating:'4.5', reviews:'4.4k' },
  { id:19, cat:'electronics', emoji:'🔌', name:'Anker 140W GaN USB-C Fast Charger', store:'amazon', price:3499, old:5499, rating:'4.6', reviews:'9.2k' },
  { id:20, cat:'electronics', emoji:'💾', name:'Samsung T7 1TB Portable SSD', store:'flipkart', price:5999, old:8999, rating:'4.7', reviews:'11k' },
  { id:21, cat:'electronics', emoji:'📷', name:'Canon EOS R50 Mirrorless Camera', store:'amazon', price:54990, old:69990, rating:'4.6', reviews:'2.3k' },
  { id:22, cat:'electronics', emoji:'🎮', name:'Sony PlayStation 5 Console', store:'flipkart', price:49990, old:54990, rating:'4.8', reviews:'18k' },
  { id:23, cat:'electronics', emoji:'🎮', name:'Xbox Series X 1TB Console', store:'amazon', price:44990, old:52990, rating:'4.7', reviews:'7.6k' },
  { id:24, cat:'electronics', emoji:'🔊', name:'JBL Xtreme 3 Bluetooth Speaker', store:'amazon', price:14999, old:21999, rating:'4.5', reviews:'5.8k' },
  { id:25, cat:'electronics', emoji:'🖥️', name:'LG 27" 4K UHD IPS Monitor', store:'amazon', price:22990, old:32990, rating:'4.6', reviews:'4.1k' },
  { id:26, cat:'electronics', emoji:'⌨️', name:'Logitech MX Keys Wireless Keyboard', store:'amazon', price:8995, old:12995, rating:'4.7', reviews:'7.3k' },
  { id:27, cat:'electronics', emoji:'🖱️', name:'Logitech MX Master 3S Mouse', store:'flipkart', price:6495, old:9995, rating:'4.8', reviews:'5.6k' },
  { id:28, cat:'electronics', emoji:'📱', name:'Xiaomi 14 Ultra 512GB', store:'amazon', price:89999, old:99999, rating:'4.5', reviews:'2.8k' },

  // ── FASHION (27 items) ──
  { id:29, cat:'fashion', emoji:'👟', name:'Nike Air Max 270 React Men\'s', store:'myntra', price:7995, old:11995, rating:'4.5', reviews:'8.2k' },
  { id:30, cat:'fashion', emoji:'👟', name:'Adidas Ultraboost 22 Running', store:'myntra', price:8999, old:14999, rating:'4.6', reviews:'6.1k' },
  { id:31, cat:'fashion', emoji:'👟', name:'Puma RS-X3 Puzzle Sneakers', store:'ajio', price:3499, old:5499, rating:'4.3', reviews:'3.8k' },
  { id:32, cat:'fashion', emoji:'👟', name:'Converse Chuck Taylor All Star', store:'myntra', price:2999, old:4499, rating:'4.4', reviews:'12k' },
  { id:33, cat:'fashion', emoji:'👗', name:'Zara Floral Midi Wrap Dress', store:'ajio', price:2299, old:3990, rating:'4.2', reviews:'2.4k' },
  { id:34, cat:'fashion', emoji:'👗', name:'H&M Linen Blend Co-ord Set', store:'myntra', price:1799, old:2999, rating:'4.1', reviews:'3.1k' },
  { id:35, cat:'fashion', emoji:'👗', name:'Mango Pleated Chiffon Blouse', store:'ajio', price:2499, old:3999, rating:'4.3', reviews:'1.8k' },
  { id:36, cat:'fashion', emoji:'👖', name:'Levi\'s 511 Slim Fit Jeans', store:'myntra', price:2399, old:3599, rating:'4.5', reviews:'15k' },
  { id:37, cat:'fashion', emoji:'👖', name:'Tommy Hilfiger Straight Chinos', store:'ajio', price:2999, old:4999, rating:'4.4', reviews:'4.2k' },
  { id:38, cat:'fashion', emoji:'👔', name:'Van Heusen Slim Fit Formal Shirt', store:'myntra', price:899, old:1599, rating:'4.3', reviews:'9.8k' },
  { id:39, cat:'fashion', emoji:'👔', name:'Arrow Easy Care Business Shirt', store:'ajio', price:999, old:1799, rating:'4.2', reviews:'6.3k' },
  { id:40, cat:'fashion', emoji:'🧥', name:'Mufti Men\'s Denim Jacket', store:'myntra', price:2499, old:3999, rating:'4.4', reviews:'3.2k' },
  { id:41, cat:'fashion', emoji:'🧥', name:'Nike Sportswear Club Fleece Hoodie', store:'myntra', price:3499, old:5499, rating:'4.5', reviews:'7.1k' },
  { id:42, cat:'fashion', emoji:'👜', name:'Lavie Suede Box Handbag Brown', store:'myntra', price:1799, old:2999, rating:'4.3', reviews:'4.5k' },
  { id:43, cat:'fashion', emoji:'👜', name:'Baggit Structured Tote Bag', store:'myntra', price:1499, old:2499, rating:'4.2', reviews:'3.7k' },
  { id:44, cat:'fashion', emoji:'🕶️', name:'Ray-Ban Aviator Classic Gold', store:'myntra', price:5499, old:9000, rating:'4.7', reviews:'8.9k' },
  { id:45, cat:'fashion', emoji:'🕶️', name:'Oakley Holbrook Prizm Sunglasses', store:'ajio', price:8499, old:12999, rating:'4.6', reviews:'2.1k' },
  { id:46, cat:'fashion', emoji:'⌚', name:'Fossil Gen 6 Hybrid Smartwatch', store:'myntra', price:8999, old:14999, rating:'4.3', reviews:'3.4k' },
  { id:47, cat:'fashion', emoji:'🧣', name:'Scotch & Soda Merino Wool Scarf', store:'ajio', price:1999, old:3499, rating:'4.4', reviews:'1.2k' },
  { id:48, cat:'fashion', emoji:'🩴', name:'Bata Comfit Leather Sandals', store:'myntra', price:999, old:1799, rating:'4.3', reviews:'5.6k' },
  { id:49, cat:'fashion', emoji:'👠', name:'Aldo Block Heel Ankle Boots', store:'myntra', price:3499, old:5999, rating:'4.4', reviews:'2.8k' },
  { id:50, cat:'fashion', emoji:'🧤', name:'Woodland Leather Driving Gloves', store:'amazon', price:699, old:1299, rating:'4.2', reviews:'4.1k' },
  { id:51, cat:'fashion', emoji:'🎒', name:'Skybags Campus 46L Backpack', store:'flipkart', price:1499, old:2499, rating:'4.4', reviews:'8.3k' },
  { id:52, cat:'fashion', emoji:'🎒', name:'American Tourister Wego Backpack', store:'amazon', price:1299, old:2199, rating:'4.3', reviews:'6.7k' },
  { id:53, cat:'fashion', emoji:'🧦', name:'Bombas Ankle Sock 6-Pack', store:'amazon', price:899, old:1499, rating:'4.5', reviews:'3.2k' },
  { id:54, cat:'fashion', emoji:'🩱', name:'Speedo Endurance+ Swimsuit', store:'amazon', price:1999, old:3199, rating:'4.4', reviews:'1.9k' },
  { id:55, cat:'fashion', emoji:'🧢', name:'New Era 59FIFTY NBA Cap', store:'myntra', price:1799, old:2999, rating:'4.5', reviews:'4.4k' },

  // ── HOME & KITCHEN (26 items) ──
  { id:56, cat:'home', emoji:'🍳', name:'Instant Pot Duo 7-in-1 Electric Cooker', store:'amazon', price:6999, old:9999, rating:'4.7', reviews:'23k' },
  { id:57, cat:'home', emoji:'☕', name:'Morphy Richards Espresso 1200W', store:'amazon', price:3499, old:5999, rating:'4.4', reviews:'7.8k' },
  { id:58, cat:'home', emoji:'🧹', name:'Dyson V15 Detect Cordless Vacuum', store:'amazon', price:49900, old:62900, rating:'4.7', reviews:'4.3k' },
  { id:59, cat:'home', emoji:'🪣', name:'Xiaomi Mi Robot Vacuum Mop 2', store:'flipkart', price:19999, old:29999, rating:'4.4', reviews:'5.2k' },
  { id:60, cat:'home', emoji:'🍽️', name:'Borosil Glass Mixing Bowl Set 3pc', store:'amazon', price:699, old:1299, rating:'4.5', reviews:'11k' },
  { id:61, cat:'home', emoji:'🔪', name:'Victorinox Fibrox 8" Chef Knife', store:'amazon', price:2999, old:4999, rating:'4.8', reviews:'6.7k' },
  { id:62, cat:'home', emoji:'🫕', name:'Meyer Anzen Non-Stick Kadai 3L', store:'amazon', price:1299, old:2299, rating:'4.5', reviews:'9.4k' },
  { id:63, cat:'home', emoji:'🧇', name:'Panasonic 2-Slice Pop-Up Toaster', store:'flipkart', price:1499, old:2499, rating:'4.3', reviews:'5.1k' },
  { id:64, cat:'home', emoji:'🫙', name:'Milton Thermosteel Flask 1L', store:'amazon', price:649, old:999, rating:'4.6', reviews:'18k' },
  { id:65, cat:'home', emoji:'🌡️', name:'Prestige Induction Cooktop 1600W', store:'amazon', price:1899, old:2999, rating:'4.4', reviews:'12k' },
  { id:66, cat:'home', emoji:'🛏️', name:'Wakefit Orthopaedic Memory Foam 6"', store:'amazon', price:12999, old:19999, rating:'4.5', reviews:'8.6k' },
  { id:67, cat:'home', emoji:'🛁', name:'Lifelong Towel Set 100% Cotton 6pc', store:'amazon', price:699, old:1299, rating:'4.4', reviews:'7.2k' },
  { id:68, cat:'home', emoji:'💡', name:'Philips Wiz 9W Smart LED Bulb 4-pack', store:'amazon', price:1199, old:1999, rating:'4.5', reviews:'6.4k' },
  { id:69, cat:'home', emoji:'🪑', name:'IKEA POÄNG Armchair + Cushion', store:'amazon', price:8490, old:11000, rating:'4.4', reviews:'3.2k' },
  { id:70, cat:'home', emoji:'🧴', name:'Pee Safe Toilet Seat Sanitizer 300ml', store:'amazon', price:179, old:299, rating:'4.3', reviews:'22k' },
  { id:71, cat:'home', emoji:'🪴', name:'Ugaoo Mini Succulent Plants Set 6', store:'amazon', price:699, old:1199, rating:'4.4', reviews:'4.8k' },
  { id:72, cat:'home', emoji:'🖼️', name:'Amazon Basics Wooden Photo Frame A4', store:'amazon', price:299, old:599, rating:'4.3', reviews:'9.1k' },
  { id:73, cat:'home', emoji:'🧺', name:'Cello Wham Storage Box 45L 3-pack', store:'flipkart', price:799, old:1399, rating:'4.4', reviews:'5.5k' },
  { id:74, cat:'home', emoji:'🔧', name:'Bosch Professional 10.8V Drill Driver', store:'amazon', price:4999, old:7499, rating:'4.6', reviews:'3.4k' },
  { id:75, cat:'home', emoji:'❄️', name:'Haier 1.5 Ton 5-Star Inverter AC', store:'flipkart', price:39990, old:54990, rating:'4.3', reviews:'6.1k' },
  { id:76, cat:'home', emoji:'🌀', name:'Havells Stealth 1200mm Ceiling Fan', store:'amazon', price:2999, old:4499, rating:'4.5', reviews:'7.3k' },
  { id:77, cat:'home', emoji:'🍵', name:'Prestige Stainless 5L Pressure Cooker', store:'amazon', price:1799, old:2799, rating:'4.6', reviews:'14k' },
  { id:78, cat:'home', emoji:'🥤', name:'Crompton Juicer Mixer Grinder 750W', store:'flipkart', price:2299, old:3699, rating:'4.4', reviews:'8.9k' },
  { id:79, cat:'home', emoji:'🪟', name:'Solimo Room Darkening Blackout Curtains', store:'amazon', price:799, old:1399, rating:'4.3', reviews:'6.2k' },
  { id:80, cat:'home', emoji:'🛏️', name:'Spaces Atrium Cotton Bedsheet King', store:'amazon', price:1299, old:2199, rating:'4.5', reviews:'5.8k' },
  { id:81, cat:'home', emoji:'🔋', name:'Mi Power Bank 3i 20000mAh', store:'amazon', price:1299, old:1999, rating:'4.5', reviews:'19k' },

  // ── SPORTS (26 items) ──
  { id:82,  cat:'sports', emoji:'🏋️', name:'Decathlon 20kg Adjustable Dumbbells', store:'amazon', price:2499, old:3499, rating:'4.5', reviews:'6.8k' },
  { id:83,  cat:'sports', emoji:'🧘', name:'Yoga Direct Deluxe Yoga Mat 6mm', store:'amazon', price:999, old:1699, rating:'4.6', reviews:'9.2k' },
  { id:84,  cat:'sports', emoji:'🚴', name:'Leader Stark 27.5T MTB Cycle', store:'flipkart', price:10999, old:16999, rating:'4.3', reviews:'2.4k' },
  { id:85,  cat:'sports', emoji:'🎾', name:'Wilson Pro Staff 97 Tennis Racket', store:'amazon', price:4999, old:7500, rating:'4.5', reviews:'2.1k' },
  { id:86,  cat:'sports', emoji:'🏸', name:'Yonex Nanoflare 001 Ability Racket', store:'amazon', price:2499, old:3999, rating:'4.6', reviews:'4.3k' },
  { id:87,  cat:'sports', emoji:'⚽', name:'Nike Merlin Premier League Football', store:'amazon', price:2999, old:4999, rating:'4.5', reviews:'3.6k' },
  { id:88,  cat:'sports', emoji:'🏊', name:'Speedo Biofuse Adult Swim Goggles', store:'amazon', price:799, old:1399, rating:'4.5', reviews:'5.8k' },
  { id:89,  cat:'sports', emoji:'🥊', name:'Everlast Pro Style Boxing Gloves 12oz', store:'amazon', price:1899, old:2999, rating:'4.4', reviews:'3.1k' },
  { id:90,  cat:'sports', emoji:'🏃', name:'Garmin Forerunner 245 GPS Watch', store:'flipkart', price:19999, old:27999, rating:'4.6', reviews:'1.8k' },
  { id:91,  cat:'sports', emoji:'🛹', name:'Skullcandy PUSH Active Sport Earbuds', store:'amazon', price:3999, old:6499, rating:'4.3', reviews:'4.2k' },
  { id:92,  cat:'sports', emoji:'🎿', name:'Decathlon Quechua NH100 Hiking Shoes', store:'amazon', price:1499, old:2499, rating:'4.4', reviews:'7.6k' },
  { id:93,  cat:'sports', emoji:'⛺', name:'Coleman Sundome 4-Person Tent', store:'amazon', price:6999, old:9999, rating:'4.5', reviews:'2.3k' },
  { id:94,  cat:'sports', emoji:'🏓', name:'Stiga Advance Table Tennis Set', store:'flipkart', price:1299, old:2199, rating:'4.3', reviews:'3.8k' },
  { id:95,  cat:'sports', emoji:'🔗', name:'TRX Pro Suspension Trainer System', store:'amazon', price:8999, old:13999, rating:'4.6', reviews:'1.9k' },
  { id:96,  cat:'sports', emoji:'🏋️', name:'Boldfit Resistance Bands Set of 5', store:'amazon', price:499, old:899, rating:'4.5', reviews:'12k' },
  { id:97,  cat:'sports', emoji:'🎯', name:'Nivia Storm Basketball Size 7', store:'amazon', price:999, old:1799, rating:'4.4', reviews:'4.7k' },
  { id:98,  cat:'sports', emoji:'🛼', name:'Cosco Inline Roller Skates Size 8', store:'flipkart', price:1899, old:2999, rating:'4.3', reviews:'2.1k' },
  { id:99,  cat:'sports', emoji:'🤿', name:'Cressi Scuba Sub Liberty Fins', store:'amazon', price:3499, old:5499, rating:'4.5', reviews:'1.2k' },
  { id:100, cat:'sports', emoji:'🥋', name:'Adidas Response 3.5 Boxing Gloves', store:'amazon', price:2299, old:3499, rating:'4.4', reviews:'1.8k' },
  { id:101, cat:'sports', emoji:'🏸', name:'Li-Ning Windstorm 500 Feather Shuttle', store:'flipkart', price:349, old:599, rating:'4.5', reviews:'8.2k' },
  { id:102, cat:'sports', emoji:'🤸', name:'Trideer Extra Thick Gym Exercise Ball', store:'amazon', price:899, old:1499, rating:'4.5', reviews:'5.4k' },
  { id:103, cat:'sports', emoji:'🏊', name:'Arena Team Stripe Swimming Cap', store:'amazon', price:299, old:499, rating:'4.4', reviews:'3.9k' },
  { id:104, cat:'sports', emoji:'🚴', name:'Firefox Tread 26T Single Speed Cycle', store:'flipkart', price:7499, old:10999, rating:'4.3', reviews:'1.6k' },
  { id:105, cat:'sports', emoji:'🏸', name:'Maxx Feather Pro Badminton Set', store:'amazon', price:699, old:1199, rating:'4.3', reviews:'6.1k' },
  { id:106, cat:'sports', emoji:'💪', name:'Cultsport 20kg Weight Plates Set', store:'amazon', price:1999, old:3199, rating:'4.4', reviews:'4.3k' },
  { id:107, cat:'sports', emoji:'🧗', name:'Black Diamond Momentum Harness', store:'amazon', price:6999, old:9999, rating:'4.7', reviews:'0.9k' },

  // ── BEAUTY (26 items) ──
  { id:108, cat:'beauty', emoji:'💄', name:'Maybelline Fit Me Matte Foundation', store:'myntra', price:399, old:599, rating:'4.3', reviews:'18k' },
  { id:109, cat:'beauty', emoji:'💄', name:'L\'Oreal Paris True Match Foundation', store:'myntra', price:449, old:699, rating:'4.4', reviews:'14k' },
  { id:110, cat:'beauty', emoji:'💋', name:'MAC Matte Lipstick Ruby Woo', store:'ajio', price:1700, old:2500, rating:'4.7', reviews:'9.8k' },
  { id:111, cat:'beauty', emoji:'💅', name:'Nykaa Matte to Last Liquid Lipstick', store:'myntra', price:349, old:599, rating:'4.2', reviews:'11k' },
  { id:112, cat:'beauty', emoji:'🧴', name:'The Ordinary Niacinamide 10% + Zinc', store:'ajio', price:750, old:1200, rating:'4.5', reviews:'21k' },
  { id:113, cat:'beauty', emoji:'🧴', name:'CeraVe Moisturising Cream 250g', store:'amazon', price:749, old:1099, rating:'4.6', reviews:'15k' },
  { id:114, cat:'beauty', emoji:'🧴', name:'Neutrogena Hydro Boost Gel Cream', store:'amazon', price:799, old:1299, rating:'4.5', reviews:'12k' },
  { id:115, cat:'beauty', emoji:'🌿', name:'Minimalist Vitamin C 10% Serum', store:'myntra', price:599, old:999, rating:'4.5', reviews:'8.6k' },
  { id:116, cat:'beauty', emoji:'🌿', name:'Dot & Key Watermelon Hyaluronic Gel', store:'myntra', price:399, old:699, rating:'4.3', reviews:'6.2k' },
  { id:117, cat:'beauty', emoji:'☀️', name:'Lakme Sun Expert SPF 50 PA++++ 100ml', store:'amazon', price:299, old:499, rating:'4.4', reviews:'19k' },
  { id:118, cat:'beauty', emoji:'☀️', name:'Neutrogena Ultra Sheer SPF 50+ 88ml', store:'amazon', price:349, old:599, rating:'4.5', reviews:'16k' },
  { id:119, cat:'beauty', emoji:'🧖', name:'Forest Essentials Facial Ubtan 150g', store:'myntra', price:895, old:1295, rating:'4.5', reviews:'4.3k' },
  { id:120, cat:'beauty', emoji:'🧖', name:'Kama Ayurveda Rose Jasmine Face Wash', store:'amazon', price:595, old:895, rating:'4.6', reviews:'7.1k' },
  { id:121, cat:'beauty', emoji:'💇', name:'L\'Oreal Extraordinary Oil Hair Serum', store:'myntra', price:449, old:699, rating:'4.4', reviews:'13k' },
  { id:122, cat:'beauty', emoji:'💇', name:'Streax Ultralights Highlighting Kit', store:'amazon', price:299, old:499, rating:'4.2', reviews:'5.6k' },
  { id:123, cat:'beauty', emoji:'🪥', name:'Oral-B Pro 1000 Electric Toothbrush', store:'amazon', price:1999, old:3499, rating:'4.6', reviews:'8.4k' },
  { id:124, cat:'beauty', emoji:'✨', name:'Huda Beauty Rose Gold Palette', store:'myntra', price:2499, old:3999, rating:'4.7', reviews:'3.2k' },
  { id:125, cat:'beauty', emoji:'🧴', name:'Biotique Bio Milk Protein Shampoo', store:'amazon', price:179, old:299, rating:'4.3', reviews:'24k' },
  { id:126, cat:'beauty', emoji:'💎', name:'Dyson Airwrap Multi-Styler', store:'amazon', price:44900, old:52900, rating:'4.6', reviews:'2.8k' },
  { id:127, cat:'beauty', emoji:'🌸', name:'Plum Goodness E-Luminence Face SPF 35', store:'myntra', price:499, old:799, rating:'4.4', reviews:'6.9k' },
  { id:128, cat:'beauty', emoji:'👄', name:'Charlotte Tilbury Pillow Talk Lip Kit', store:'ajio', price:3499, old:5500, rating:'4.8', reviews:'1.4k' },
  { id:129, cat:'beauty', emoji:'🧴', name:'Vaseline Intensive Care Cocoa Body Lotion 400ml', store:'amazon', price:249, old:399, rating:'4.5', reviews:'28k' },
  { id:130, cat:'beauty', emoji:'💆', name:'Aroma Magic Lavender Essential Oil 20ml', store:'amazon', price:199, old:349, rating:'4.4', reviews:'7.3k' },
  { id:131, cat:'beauty', emoji:'🪒', name:'Gillette Fusion5 Power Razor + 4 Blades', store:'amazon', price:899, old:1499, rating:'4.5', reviews:'11k' },
  { id:132, cat:'beauty', emoji:'🫧', name:'Olay Regenerist Micro-Sculpting Cream', store:'amazon', price:999, old:1499, rating:'4.5', reviews:'9.6k' },
  { id:133, cat:'beauty', emoji:'👁️', name:'Benefit Badgal Bang Mascara', store:'myntra', price:1499, old:2400, rating:'4.6', reviews:'2.1k' },

  // ── BOOKS (26 items) ──
  { id:134, cat:'books', emoji:'📚', name:'Atomic Habits – James Clear', store:'amazon', price:399, old:699, rating:'4.8', reviews:'45k' },
  { id:135, cat:'books', emoji:'📚', name:'The Psychology of Money – Morgan Housel', store:'amazon', price:329, old:599, rating:'4.7', reviews:'31k' },
  { id:136, cat:'books', emoji:'📚', name:'Rich Dad Poor Dad – Robert Kiyosaki', store:'amazon', price:199, old:399, rating:'4.6', reviews:'38k' },
  { id:137, cat:'books', emoji:'📖', name:'Ikigai – Héctor García', store:'amazon', price:249, old:499, rating:'4.5', reviews:'22k' },
  { id:138, cat:'books', emoji:'📖', name:'The Alchemist – Paulo Coelho', store:'flipkart', price:199, old:399, rating:'4.7', reviews:'29k' },
  { id:139, cat:'books', emoji:'📖', name:'Sapiens: A Brief History – Harari', store:'amazon', price:399, old:799, rating:'4.7', reviews:'19k' },
  { id:140, cat:'books', emoji:'📘', name:'Zero to One – Peter Thiel', store:'amazon', price:249, old:499, rating:'4.5', reviews:'14k' },
  { id:141, cat:'books', emoji:'📘', name:'The Lean Startup – Eric Ries', store:'amazon', price:299, old:599, rating:'4.5', reviews:'11k' },
  { id:142, cat:'books', emoji:'📗', name:'Deep Work – Cal Newport', store:'amazon', price:299, old:499, rating:'4.6', reviews:'9.8k' },
  { id:143, cat:'books', emoji:'📗', name:'Think and Grow Rich – Napoleon Hill', store:'flipkart', price:149, old:299, rating:'4.5', reviews:'16k' },
  { id:144, cat:'books', emoji:'📕', name:'A Brief History of Time – Hawking', store:'amazon', price:299, old:499, rating:'4.7', reviews:'12k' },
  { id:145, cat:'books', emoji:'📕', name:'The Subtle Art of Not Giving a F*ck', store:'amazon', price:299, old:499, rating:'4.4', reviews:'18k' },
  { id:146, cat:'books', emoji:'📙', name:'Can\'t Hurt Me – David Goggins', store:'amazon', price:349, old:599, rating:'4.7', reviews:'7.3k' },
  { id:147, cat:'books', emoji:'📙', name:'Mindset: The New Psychology of Success', store:'amazon', price:299, old:499, rating:'4.6', reviews:'8.9k' },
  { id:148, cat:'books', emoji:'📚', name:'The Power of Now – Eckhart Tolle', store:'flipkart', price:249, old:399, rating:'4.5', reviews:'10k' },
  { id:149, cat:'books', emoji:'📚', name:'Shoe Dog – Phil Knight (Nike memoir)', store:'amazon', price:349, old:599, rating:'4.7', reviews:'6.4k' },
  { id:150, cat:'books', emoji:'📖', name:'1984 – George Orwell', store:'amazon', price:149, old:299, rating:'4.7', reviews:'21k' },
  { id:151, cat:'books', emoji:'📖', name:'To Kill a Mockingbird – Harper Lee', store:'amazon', price:199, old:399, rating:'4.7', reviews:'14k' },
  { id:152, cat:'books', emoji:'📘', name:'The Design of Everyday Things', store:'amazon', price:499, old:799, rating:'4.5', reviews:'4.2k' },
  { id:153, cat:'books', emoji:'📘', name:'Clean Code – Robert C. Martin', store:'amazon', price:2499, old:3499, rating:'4.6', reviews:'5.8k' },
  { id:154, cat:'books', emoji:'📗', name:'The Great Gatsby – F. Scott Fitzgerald', store:'flipkart', price:129, old:249, rating:'4.4', reviews:'17k' },
  { id:155, cat:'books', emoji:'📗', name:'Becoming – Michelle Obama', store:'amazon', price:499, old:799, rating:'4.8', reviews:'8.3k' },
  { id:156, cat:'books', emoji:'📕', name:'The Hitchhiker\'s Guide to the Galaxy', store:'amazon', price:299, old:499, rating:'4.6', reviews:'12k' },
  { id:157, cat:'books', emoji:'📕', name:'Harry Potter Complete Set (7 Books)', store:'amazon', price:2499, old:3999, rating:'4.9', reviews:'34k' },
  { id:158, cat:'books', emoji:'📙', name:'Elon Musk – Walter Isaacson', store:'amazon', price:499, old:899, rating:'4.5', reviews:'9.1k' },
  { id:159, cat:'books', emoji:'📙', name:'Educated – Tara Westover', store:'amazon', price:399, old:699, rating:'4.7', reviews:'7.6k' },

  // ── TOYS (26 items) ──
  { id:160, cat:'toys', emoji:'🧸', name:'LEGO Technic Bugatti Chiron 3599pcs', store:'amazon', price:12999, old:18000, rating:'4.8', reviews:'4.2k' },
  { id:161, cat:'toys', emoji:'🚗', name:'Hot Wheels 50-Car Gift Pack', store:'amazon', price:1299, old:2199, rating:'4.6', reviews:'11k' },
  { id:162, cat:'toys', emoji:'🎮', name:'Nintendo Switch Lite – Coral', store:'amazon', price:16990, old:19990, rating:'4.7', reviews:'8.6k' },
  { id:163, cat:'toys', emoji:'🪀', name:'Funskool Rubik\'s 3x3 Speed Cube', store:'amazon', price:299, old:499, rating:'4.5', reviews:'14k' },
  { id:164, cat:'toys', emoji:'🤖', name:'Meccano 5-in-1 Engineering Models', store:'amazon', price:1999, old:2999, rating:'4.4', reviews:'3.8k' },
  { id:165, cat:'toys', emoji:'🎨', name:'Faber-Castell 72-Colour Art Set', store:'amazon', price:699, old:1299, rating:'4.6', reviews:'8.9k' },
  { id:166, cat:'toys', emoji:'🧩', name:'Ravensburger 1000pc Jigsaw Puzzle', store:'amazon', price:899, old:1499, rating:'4.5', reviews:'5.6k' },
  { id:167, cat:'toys', emoji:'🪁', name:'Nerf N-Strike Elite Disruptor Blaster', store:'amazon', price:1299, old:1999, rating:'4.4', reviews:'7.3k' },
  { id:168, cat:'toys', emoji:'🎭', name:'Play-Doh Kitchen Creations Noodle Party', store:'flipkart', price:799, old:1299, rating:'4.5', reviews:'6.2k' },
  { id:169, cat:'toys', emoji:'🛸', name:'DJI Mini 3 Pro Drone Camera', store:'amazon', price:54990, old:67990, rating:'4.7', reviews:'2.1k' },
  { id:170, cat:'toys', emoji:'🧲', name:'Mega Magnetic Tiles Building Set 100pc', store:'amazon', price:2999, old:4499, rating:'4.7', reviews:'4.8k' },
  { id:171, cat:'toys', emoji:'🎲', name:'Catan Strategy Board Game', store:'amazon', price:2499, old:3999, rating:'4.7', reviews:'3.4k' },
  { id:172, cat:'toys', emoji:'🎲', name:'UNO Card Game Family Pack', store:'flipkart', price:299, old:499, rating:'4.6', reviews:'15k' },
  { id:173, cat:'toys', emoji:'🏰', name:'LEGO Friends Heartlake City 41696', store:'amazon', price:3999, old:5999, rating:'4.6', reviews:'3.1k' },
  { id:174, cat:'toys', emoji:'🚀', name:'LEGO Star Wars Millennium Falcon', store:'amazon', price:14999, old:19999, rating:'4.8', reviews:'2.6k' },
  { id:175, cat:'toys', emoji:'🎯', name:'Archery Set Kids 24-Piece Bow & Arrow', store:'amazon', price:699, old:1199, rating:'4.4', reviews:'4.7k' },
  { id:176, cat:'toys', emoji:'🛺', name:'Fisher-Price Little People Farm Playset', store:'flipkart', price:1299, old:2199, rating:'4.6', reviews:'5.9k' },
  { id:177, cat:'toys', emoji:'🎸', name:'First Act Acoustic Guitar Starter Kit', store:'amazon', price:2999, old:4999, rating:'4.3', reviews:'2.8k' },
  { id:178, cat:'toys', emoji:'🖌️', name:'Melissa & Doug Jumbo Paint By Numbers', store:'amazon', price:999, old:1699, rating:'4.5', reviews:'4.1k' },
  { id:179, cat:'toys', emoji:'🤸', name:'Kriday Junior Trampoline 6ft Safety Net', store:'amazon', price:4999, old:7999, rating:'4.4', reviews:'1.8k' },
  { id:180, cat:'toys', emoji:'🚂', name:'Bachmann Trains Thoroughbred Set HO', store:'amazon', price:3499, old:4999, rating:'4.5', reviews:'1.4k' },
  { id:181, cat:'toys', emoji:'🧲', name:'Thames & Kosmos Snap Circuits Pro 500', store:'amazon', price:4499, old:6999, rating:'4.7', reviews:'2.3k' },
  { id:182, cat:'toys', emoji:'🦸', name:'Hasbro Marvel Legends 6" Action Figure', store:'flipkart', price:1499, old:2499, rating:'4.5', reviews:'6.7k' },
  { id:183, cat:'toys', emoji:'🌍', name:'LeapFrog Interactive World Globe', store:'amazon', price:3499, old:4999, rating:'4.5', reviews:'1.9k' },
  { id:184, cat:'toys', emoji:'🎪', name:'Funskool Monopoly Classic Board Game', store:'flipkart', price:599, old:999, rating:'4.5', reviews:'12k' },
  { id:185, cat:'toys', emoji:'🚁', name:'Syma X20 Mini Indoor RC Quadcopter', store:'amazon', price:1299, old:1999, rating:'4.3', reviews:'3.6k' },
];

// Real product images from Unsplash (free, no API key needed)
// Format: https://source.unsplash.com/200x200/?{search_term}
const PRODUCT_IMAGES = {
  // Electronics
  1:  'https://images.unsplash.com/photo-1696446702183-cbd23b7db985?w=300&h=300&fit=crop',  // iPhone 15
  2:  'https://images.unsplash.com/photo-1707222912429-6e4e72e01a53?w=300&h=300&fit=crop',  // Samsung S24
  3:  'https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=300&h=300&fit=crop',  // OnePlus
  4:  'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=300&h=300&fit=crop',  // Realme
  5:  'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=300&h=300&fit=crop',  // MacBook Air
  6:  'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=300&h=300&fit=crop',  // Dell XPS
  7:  'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=300&h=300&fit=crop',  // Lenovo
  8:  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=300&fit=crop',  // Sony WH-1000XM5
  9:  'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=300&h=300&fit=crop',  // AirPods Pro
  10: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=300&h=300&fit=crop',  // Bose headphones
  11: 'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=300&h=300&fit=crop',  // Sony TV
  12: 'https://images.unsplash.com/photo-1601944179066-29786cb9d32a?w=300&h=300&fit=crop',  // Samsung TV
  13: 'https://images.unsplash.com/photo-1571415060716-baff5f717c91?w=300&h=300&fit=crop',  // LG TV
  14: 'https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?w=300&h=300&fit=crop',  // Apple Watch
  15: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop',  // Samsung Watch
  16: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=300&h=300&fit=crop',  // smartwatch
  17: 'https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=300&h=300&fit=crop',  // Printer
  18: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=300&fit=crop',  // Router
  19: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=300&h=300&fit=crop',  // USB charger
  20: 'https://images.unsplash.com/photo-1531492894026-28c2c2bc5e21?w=300&h=300&fit=crop',  // SSD
  21: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=300&h=300&fit=crop',  // Camera
  22: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=300&h=300&fit=crop',  // PS5
  23: 'https://images.unsplash.com/photo-1605901309584-818e25960a8f?w=300&h=300&fit=crop',  // Xbox
  24: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=300&h=300&fit=crop',  // JBL speaker
  25: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=300&h=300&fit=crop',  // Monitor
  26: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=300&h=300&fit=crop',  // Keyboard
  27: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=300&h=300&fit=crop',  // Mouse
  28: 'https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=300&h=300&fit=crop',  // Xiaomi
  // Fashion
  29: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=300&fit=crop',  // Nike shoes
  30: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=300&h=300&fit=crop',  // Adidas
  31: 'https://images.unsplash.com/photo-1579338559194-a162d19bf842?w=300&h=300&fit=crop',  // Puma
  32: 'https://images.unsplash.com/photo-1494496195158-c3becb4f2475?w=300&h=300&fit=crop',  // Converse
  33: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=300&h=300&fit=crop',  // dress
  34: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=300&h=300&fit=crop',  // outfit
  35: 'https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=300&h=300&fit=crop',  // blouse
  36: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=300&h=300&fit=crop',  // jeans
  37: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=300&h=300&fit=crop',  // chinos
  38: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=300&h=300&fit=crop',  // shirt
  39: 'https://images.unsplash.com/photo-1598522325074-042db73aa4e6?w=300&h=300&fit=crop',  // formal shirt
  40: 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=300&h=300&fit=crop',  // denim jacket
  41: 'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=300&h=300&fit=crop',  // hoodie
  42: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=300&h=300&fit=crop',  // handbag
  43: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=300&h=300&fit=crop',  // tote bag
  44: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=300&h=300&fit=crop',  // Ray-Ban
  45: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=300&h=300&fit=crop',  // sunglasses
  46: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop',  // watch
  47: 'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=300&h=300&fit=crop',  // scarf
  48: 'https://images.unsplash.com/photo-1603487742131-4160ec999306?w=300&h=300&fit=crop',  // sandals
  49: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=300&h=300&fit=crop',  // boots
  50: 'https://images.unsplash.com/photo-1531310197839-ccf54634509e?w=300&h=300&fit=crop',  // gloves
  51: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=300&h=300&fit=crop',  // backpack
  52: 'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=300&h=300&fit=crop',  // backpack
  53: 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=300&h=300&fit=crop',  // socks
  54: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=300&h=300&fit=crop',  // swimsuit
  55: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=300&h=300&fit=crop',  // cap
  // Home & Kitchen
  56: 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=300&h=300&fit=crop',  // Instant Pot
  57: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=300&h=300&fit=crop',  // coffee maker
  58: 'https://images.unsplash.com/photo-1558317374-067fb5f30001?w=300&h=300&fit=crop',  // vacuum cleaner
  59: 'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=300&h=300&fit=crop',  // robot vacuum
  60: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=300&h=300&fit=crop',  // bowls
  61: 'https://images.unsplash.com/photo-1566454825481-9c31a00a4c6b?w=300&h=300&fit=crop',  // chef knife
  62: 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=300&h=300&fit=crop',  // kadai
  63: 'https://images.unsplash.com/photo-1585515656973-6ba10f9ad3d2?w=300&h=300&fit=crop',  // toaster
  64: 'https://images.unsplash.com/photo-1544148103-0773bf10d330?w=300&h=300&fit=crop',  // flask
  65: 'https://images.unsplash.com/photo-1556909114-44e3e70034e2?w=300&h=300&fit=crop',  // induction
  66: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=300&h=300&fit=crop',  // mattress
  67: 'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=300&h=300&fit=crop',  // towels
  68: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=300&fit=crop',  // smart bulb
  69: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=300&h=300&fit=crop',  // armchair
  70: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=300&h=300&fit=crop',  // cleaning
  71: 'https://images.unsplash.com/photo-1459156212016-c812468e2115?w=300&h=300&fit=crop',  // plants
  72: 'https://images.unsplash.com/photo-1513519245088-0e12902e35ca?w=300&h=300&fit=crop',  // photo frame
  73: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?w=300&h=300&fit=crop',  // storage
  74: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=300&h=300&fit=crop',  // drill
  75: 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d8d?w=300&h=300&fit=crop',  // AC
  76: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=300&h=300&fit=crop',  // fan
  77: 'https://images.unsplash.com/photo-1585515656973-6ba10f9ad3d2?w=300&h=300&fit=crop',  // pressure cooker
  78: 'https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=300&h=300&fit=crop',  // mixer
  79: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=300&h=300&fit=crop',  // curtains
  80: 'https://images.unsplash.com/photo-1631049552057-403cdb8f0658?w=300&h=300&fit=crop',  // bedsheet
  81: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=300&h=300&fit=crop',  // power bank
  // Sports
  82: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=300&h=300&fit=crop',  // dumbbells
  83: 'https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=300&h=300&fit=crop',  // yoga mat
  84: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=300&fit=crop',  // cycle
  85: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=300&h=300&fit=crop',  // tennis
  86: 'https://images.unsplash.com/photo-1613918108466-292b78a8ef85?w=300&h=300&fit=crop',  // badminton
  87: 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=300&h=300&fit=crop',  // football
  88: 'https://images.unsplash.com/photo-1560090995-5e7630a1e089?w=300&h=300&fit=crop',  // swim goggles
  89: 'https://images.unsplash.com/photo-1544117519-31a4b719223d?w=300&h=300&fit=crop',  // boxing gloves
  90: 'https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?w=300&h=300&fit=crop',  // GPS watch
  91: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=300&h=300&fit=crop',  // earbuds sport
  92: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=300&fit=crop',  // hiking shoes
  93: 'https://images.unsplash.com/photo-1537225228614-56cc3556d7ed?w=300&h=300&fit=crop',  // tent
  94: 'https://images.unsplash.com/photo-1609710228159-0fa9bd7e0827?w=300&h=300&fit=crop',  // table tennis
  95: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=300&h=300&fit=crop',  // suspension trainer
  96: 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=300&h=300&fit=crop',  // resistance bands
  97: 'https://images.unsplash.com/photo-1546519638405-a9f9b4e5e462?w=300&h=300&fit=crop',  // basketball
  98: 'https://images.unsplash.com/photo-1547941126-3d5322b218b0?w=300&h=300&fit=crop',  // roller skates
  99: 'https://images.unsplash.com/photo-1560090995-5e7630a1e089?w=300&h=300&fit=crop',  // fins
 100: 'https://images.unsplash.com/photo-1544117519-31a4b719223d?w=300&h=300&fit=crop',  // boxing
 101: 'https://images.unsplash.com/photo-1613918108466-292b78a8ef85?w=300&h=300&fit=crop',  // shuttle
 102: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=300&h=300&fit=crop',  // exercise ball
 103: 'https://images.unsplash.com/photo-1560090995-5e7630a1e089?w=300&h=300&fit=crop',  // swim cap
 104: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=300&fit=crop',  // cycle
 105: 'https://images.unsplash.com/photo-1613918108466-292b78a8ef85?w=300&h=300&fit=crop',  // badminton set
 106: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=300&h=300&fit=crop',  // weight plates
 107: 'https://images.unsplash.com/photo-1522163723043-478ef79a5bb4?w=300&h=300&fit=crop',  // harness
  // Beauty
 108: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=300&h=300&fit=crop',  // foundation
 109: 'https://images.unsplash.com/photo-1512207736890-6ffed8a84e8d?w=300&h=300&fit=crop',  // foundation
 110: 'https://images.unsplash.com/photo-1586495777744-4e6232bf2f9d?w=300&h=300&fit=crop',  // lipstick
 111: 'https://images.unsplash.com/photo-1583241800698-e8ab01830a63?w=300&h=300&fit=crop',  // liquid lipstick
 112: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=300&h=300&fit=crop',  // serum
 113: 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=300&h=300&fit=crop',  // cream
 114: 'https://images.unsplash.com/photo-1622255928942-2e2f7db3f0bf?w=300&h=300&fit=crop',  // gel cream
 115: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=300&h=300&fit=crop',  // vitamin C serum
 116: 'https://images.unsplash.com/photo-1570194065650-d99fb4ee8a46?w=300&h=300&fit=crop',  // face gel
 117: 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=300&h=300&fit=crop',  // sunscreen
 118: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=300&h=300&fit=crop',  // sunscreen
 119: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?w=300&h=300&fit=crop',  // face wash
 120: 'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=300&h=300&fit=crop',  // face wash
 121: 'https://images.unsplash.com/photo-1526045612212-70caf35c14df?w=300&h=300&fit=crop',  // hair serum
 122: 'https://images.unsplash.com/photo-1560869713-bf707b5b5be4?w=300&h=300&fit=crop',  // hair colour
 123: 'https://images.unsplash.com/photo-1559591934-7c40ed3fd4a3?w=300&h=300&fit=crop',  // electric toothbrush
 124: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=300&h=300&fit=crop',  // eyeshadow palette
 125: 'https://images.unsplash.com/photo-1526045612212-70caf35c14df?w=300&h=300&fit=crop',  // shampoo
 126: 'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=300&h=300&fit=crop',  // Dyson Airwrap
 127: 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=300&h=300&fit=crop',  // face SPF
 128: 'https://images.unsplash.com/photo-1583241800698-e8ab01830a63?w=300&h=300&fit=crop',  // lip kit
 129: 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=300&h=300&fit=crop',  // body lotion
 130: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=300&h=300&fit=crop',  // essential oil
 131: 'https://images.unsplash.com/photo-1503236823255-94609f598e71?w=300&h=300&fit=crop',  // razor
 132: 'https://images.unsplash.com/photo-1622255928942-2e2f7db3f0bf?w=300&h=300&fit=crop',  // face cream
 133: 'https://images.unsplash.com/photo-1512207736890-6ffed8a84e8d?w=300&h=300&fit=crop',  // mascara
  // Books
 134: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=300&fit=crop',  // Atomic Habits
 135: 'https://images.unsplash.com/photo-1592496431122-2349e0fbc666?w=300&h=300&fit=crop',  // Psychology of Money
 136: 'https://images.unsplash.com/photo-1551029506-0807df4e2031?w=300&h=300&fit=crop',  // Rich Dad Poor Dad
 137: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=300&h=300&fit=crop',  // Ikigai
 138: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=300&h=300&fit=crop',  // Alchemist
 139: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=300&h=300&fit=crop',  // Sapiens
 140: 'https://images.unsplash.com/photo-1491841651911-c44c30c34548?w=300&h=300&fit=crop',  // Zero to One
 141: 'https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=300&h=300&fit=crop',  // Lean Startup
 142: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=300&h=300&fit=crop',  // Deep Work
 143: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=300&h=300&fit=crop',  // Think and Grow
 144: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=300&h=300&fit=crop',  // Brief History
 145: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=300&fit=crop',  // Subtle Art
 146: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=300&h=300&fit=crop',  // Cant Hurt Me
 147: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=300&h=300&fit=crop',  // Mindset
 148: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=300&h=300&fit=crop',  // Power of Now
 149: 'https://images.unsplash.com/photo-1592496431122-2349e0fbc666?w=300&h=300&fit=crop',  // Shoe Dog
 150: 'https://images.unsplash.com/photo-1551029506-0807df4e2031?w=300&h=300&fit=crop',  // 1984
 151: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=300&h=300&fit=crop',  // To Kill
 152: 'https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=300&h=300&fit=crop',  // Design
 153: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=300&h=300&fit=crop',  // Clean Code
 154: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=300&h=300&fit=crop',  // Great Gatsby
 155: 'https://images.unsplash.com/photo-1491841651911-c44c30c34548?w=300&h=300&fit=crop',  // Becoming
 156: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=300&h=300&fit=crop',  // Hitchhiker
 157: 'https://images.unsplash.com/photo-1570049526212-6b878e2e7c5a?w=300&h=300&fit=crop',  // Harry Potter
 158: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=300&fit=crop',  // Elon Musk
 159: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=300&h=300&fit=crop',  // Educated
  // Toys
 160: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=300&h=300&fit=crop',  // LEGO
 161: 'https://images.unsplash.com/photo-1581235720704-06d3acfcb36f?w=300&h=300&fit=crop',  // Hot Wheels
 162: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=300&h=300&fit=crop',  // Nintendo Switch
 163: 'https://images.unsplash.com/photo-1611996575749-79a3a250f948?w=300&h=300&fit=crop',  // Rubiks cube
 164: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=300&fit=crop',  // engineering
 165: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=300&h=300&fit=crop',  // art set
 166: 'https://images.unsplash.com/photo-1611996575749-79a3a250f948?w=300&h=300&fit=crop',  // jigsaw
 167: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=300&fit=crop',  // Nerf
 168: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=300&h=300&fit=crop',  // Play-Doh
 169: 'https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=300&h=300&fit=crop',  // Drone
 170: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=300&h=300&fit=crop',  // magnetic tiles
 171: 'https://images.unsplash.com/photo-1611996575749-79a3a250f948?w=300&h=300&fit=crop',  // board game
 172: 'https://images.unsplash.com/photo-1581235720704-06d3acfcb36f?w=300&h=300&fit=crop',  // UNO
 173: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=300&h=300&fit=crop',  // LEGO Friends
 174: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=300&h=300&fit=crop',  // LEGO Falcon
 175: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=300&fit=crop',  // archery
 176: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=300&h=300&fit=crop',  // farm toy
 177: 'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=300&h=300&fit=crop',  // guitar
 178: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=300&h=300&fit=crop',  // paint by numbers
 179: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=300&fit=crop',  // trampoline
 180: 'https://images.unsplash.com/photo-1581235720704-06d3acfcb36f?w=300&h=300&fit=crop',  // train set
 181: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=300&h=300&fit=crop',  // snap circuits
 182: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=300&fit=crop',  // action figure
 183: 'https://images.unsplash.com/photo-1611996575749-79a3a250f948?w=300&h=300&fit=crop',  // globe
 184: 'https://images.unsplash.com/photo-1611996575749-79a3a250f948?w=300&h=300&fit=crop',  // Monopoly
 185: 'https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=300&h=300&fit=crop',  // quadcopter
};

function getProductImage(p) {
  return PRODUCT_IMAGES[p.id] || `https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=300&fit=crop`;
}

// ════════════════════════════════════════
// PRODUCT RENDERING
// ════════════════════════════════════════
function calcDrop(price, old) {
  return Math.round(((old - price) / old) * 100);
}

function buildCard(p) {
  const drop = calcDrop(p.price, p.old);
  const storeClass = STORE_CLASS[p.store] || '';
  const storeName  = STORES[p.store] || p.store;
  const imgUrl     = getProductImage(p);
  return `
    <div class="product-card" data-cat="${p.cat}">
      <div class="card-badge">${drop}% OFF</div>
      <div class="card-img">
        <img src="${imgUrl}" alt="${p.name}" loading="lazy"
             onerror="this.style.display='none';this.nextElementSibling.style.display='flex';"
             style="width:100%;height:100%;object-fit:cover;border-radius:8px;">
        <div style="display:none;align-items:center;justify-content:center;font-size:48px;height:100%;">${p.emoji}</div>
      </div>
      <div class="card-body">
        <div class="card-store ${storeClass}">${storeName}</div>
        <div class="card-name">${p.name}</div>
        <div class="card-rating"><span>★</span> ${p.rating} (${p.reviews})</div>
        <div class="price-area">
          <div class="price-now">₹${p.price.toLocaleString('en-IN')}</div>
          <div class="price-row">
            <span class="price-old">₹${p.old.toLocaleString('en-IN')}</span>
            <span class="price-drop">Save ₹${(p.old - p.price).toLocaleString('en-IN')}</span>
          </div>
        </div>
        <button class="track-btn" onclick="trackProduct(${p.id}, event)">
          🔔 Track
        </button>
      </div>
    </div>
  `;
}

function renderProducts(filter) {
  const row = document.getElementById('products-row');
  if (!row) return;
  let data = filter === 'all' ? ALL_PRODUCTS : ALL_PRODUCTS.filter(p => p.cat === filter);
  // Sort by highest discount first
  data = [...data].sort((a, b) => calcDrop(b.price, b.old) - calcDrop(a.price, a.old));
  row.innerHTML = data.map(buildCard).join('');

  // Section title
  const titles = {
    all:'🔥 Top Price Drops Today', electronics:'📱 Electronics Deals',
    fashion:'👗 Fashion Deals', home:'🏠 Kitchen & Home Deals',
    sports:'🏋️ Sports Deals', beauty:'💄 Beauty Deals',
    books:'📚 Books Deals', toys:'🧸 Toys Deals'
  };
  const h = document.getElementById('section-heading');
  if (h) h.textContent = titles[filter] || '🔥 Today\'s Deals';
}

function renderFlash() {
  const row = document.getElementById('flash-row');
  if (!row) return;
  const items = FLASH_IDS.map(id => ALL_PRODUCTS.find(p => p.id === id)).filter(Boolean);
  row.innerHTML = items.map(buildCard).join('');
}

// ════════════════════════════════════════
// NAVIGATION
// ════════════════════════════════════════
function navigate(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const el = document.getElementById('page-' + page);
  if (el) el.classList.add('active');

  // Update subnav active
  document.querySelectorAll('.snav-item').forEach(n => n.classList.remove('active'));

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ════════════════════════════════════════
// CATEGORY FILTER
// ════════════════════════════════════════
function filterCat(el, cat) {
  document.querySelectorAll('.cat-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  renderProducts(cat);
}

// ════════════════════════════════════════
// TRACKING
// ════════════════════════════════════════
const trackedIds  = new Set();
const trackedData = [];   // real tracked products for logged-in user

function trackProduct(id, e) {
  e.stopPropagation();

  // Issue 3 fix: If NOT logged in → show action toast, do NOT say "tracking"
  if (!isLoggedIn) {
    showToastWithAction(
      '🔐',
      'Login to Track',
      'Sign in first to track this product.',
      'Sign In Now',
      () => navigate('profile')
    );
    return;
  }

  // If logged in → open product detail page with full price history
  const product = ALL_PRODUCTS.find(p => p.id === id);
  if (product) openProductDetail(product);
}

function updateTrackBadge() {
  const b = document.getElementById('track-count');
  if (b) b.textContent = trackCount;
}

// ════════════════════════════════════════
// AUTH — OTP EMAIL LOGIN
// ════════════════════════════════════════

const API_BASE = 'http://localhost:5000/api';  // Flask backend URL

let otpEmail        = '';       // Email currently being verified
let otpTimerHandle  = null;     // Interval ID for the OTP countdown
let otpSecondsLeft  = 600;      // 10 minutes = 600 seconds

// ── STEP 1: User clicks "Send OTP" ──
async function sendOTP() {
  const emailInput = document.getElementById('login-email');
  const email = emailInput ? emailInput.value.trim() : '';

  if (!email || !email.includes('@')) {
    showToast('⚠️', 'Invalid Email', 'Please enter a valid email address.');
    if (emailInput) emailInput.focus();
    return;
  }

  const btn = document.getElementById('send-otp-btn');
  if (btn) { btn.textContent = '⏳ Sending…'; btn.disabled = true; }

  try {
    const res = await fetch(`${API_BASE}/auth/request-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    const data = await res.json();

    if (data.success) {
      otpEmail = email;
      // Show step 2 (OTP entry), hide step 1
      document.getElementById('login-step-1').style.display = 'none';
      document.getElementById('login-step-2').style.display = 'block';
      // Show email in banner
      const sentEl = document.getElementById('otp-sent-email');
      if (sentEl) sentEl.textContent = email;
      // Focus first OTP box
      const boxes = document.querySelectorAll('.otp-box');
      if (boxes[0]) boxes[0].focus();
      // Start countdown
      startOTPCountdown();
      showToast('📬', 'OTP Sent!', `Check your inbox at ${email}`);
    } else {
      showToast('❌', 'Failed to Send', data.error || 'Check your internet connection.');
    }
  } catch (err) {
    // Backend not running — demo mode
    console.warn('Backend not running, using demo mode:', err);
    otpEmail = email;
    document.getElementById('login-step-1').style.display = 'none';
    document.getElementById('login-step-2').style.display = 'block';
    const sentEl = document.getElementById('otp-sent-email');
    if (sentEl) sentEl.textContent = email;
    const boxes = document.querySelectorAll('.otp-box');
    if (boxes[0]) boxes[0].focus();
    startOTPCountdown();
    showToast('📬', 'Demo Mode', 'Backend not running. Use OTP: 123456');
  } finally {
    if (btn) { btn.textContent = '📨 Send OTP to My Email'; btn.disabled = false; }
  }
}

// ── STEP 2: User clicks "Verify OTP" ──
async function verifyOTP() {
  const boxes = document.querySelectorAll('.otp-box');
  const otp = Array.from(boxes).map(b => b.value).join('').trim();

  if (otp.length !== 6) {
    showToast('⚠️', 'Incomplete OTP', 'Please enter all 6 digits.');
    boxes.forEach(b => b.classList.add('error'));
    setTimeout(() => boxes.forEach(b => b.classList.remove('error')), 600);
    return;
  }

  const btn = document.getElementById('verify-otp-btn');
  if (btn) { btn.textContent = '⏳ Verifying…'; btn.disabled = true; }

  try {
    const res = await fetch(`${API_BASE}/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: otpEmail, otp })
    });
    const data = await res.json();

    if (data.success) {
      // Save session to localStorage
      localStorage.setItem('pt_session', JSON.stringify({
        token: data.session_token,
        email: data.user.email,
        name:  data.user.name
      }));
      completeLogin(data.user);
    } else {
      boxes.forEach(b => b.classList.add('error'));
      setTimeout(() => boxes.forEach(b => b.classList.remove('error')), 600);
      showToast('❌', 'Wrong OTP', data.error || 'Please check the code and try again.');
    }
  } catch (err) {
    // Demo mode: accept 123456
    if (otp === '123456') {
      const demoUser = {
        email: otpEmail,
        name:  otpEmail.split('@')[0].charAt(0).toUpperCase() + otpEmail.split('@')[0].slice(1)
      };
      localStorage.setItem('pt_session', JSON.stringify({
        token: 'demo-token-' + Date.now(),
        email: demoUser.email,
        name:  demoUser.name
      }));
      completeLogin(demoUser);
    } else {
      boxes.forEach(b => b.classList.add('error'));
      setTimeout(() => boxes.forEach(b => b.classList.remove('error')), 600);
      showToast('❌', 'Wrong OTP', 'Demo mode: use 123456 to sign in.');
    }
  } finally {
    if (btn) { btn.textContent = '✅ Verify & Sign In'; btn.disabled = false; }
  }
}

// ── Complete login: update UI to logged-in state ──
function completeLogin(user) {
  isLoggedIn = true;
  stopOTPCountdown();

  // Fix Issue 2: Always clear previous user's data before loading new user's data
  trackedData.length = 0;
  trackedIds.clear();
  trackCount = 0;
  updateTrackBadge();

  // Update nav bar
  const navTop = document.querySelector('#nav-profile-btn .nav-link-top');
  const navBot = document.querySelector('#nav-profile-btn .nav-link-bot');
  if (navTop) navTop.textContent = `Hello, ${user.name}`;
  if (navBot) navBot.textContent = 'My Account';

  // Switch profile sections
  document.getElementById('profile-out').style.display = 'none';
  document.getElementById('profile-in').style.display  = 'block';

  // Fill user hero
  const avatarEl = document.querySelector('.user-avatar');
  const nameEl   = document.querySelector('.user-name');
  const emailEl  = document.querySelector('.user-email');
  if (avatarEl) avatarEl.textContent = user.name.charAt(0).toUpperCase();
  if (nameEl)   nameEl.textContent   = user.name;
  if (emailEl)  emailEl.textContent  = user.email;

  renderTrackedList();
  updateTrackerCountLabel();
  showToast('🎉', `Welcome, ${user.name}!`, 'You are now signed in to PriceTracker.');

  // Load this user's tracked products from backend
  loadTrackedFromBackend(user.email);
}

// ── Fix Issue 2: Load this specific user's tracked products from backend ──
async function loadTrackedFromBackend(email) {
  try {
    const res = await fetch(`${API_BASE}/trackers?email=${encodeURIComponent(email)}`);
    const data = await res.json();
    if (data.success && data.trackers && data.trackers.length > 0) {
      // Clear again before populating (safety)
      trackedData.length = 0;
      trackedIds.clear();
      data.trackers.forEach(t => {
        trackedIds.add(t.id);
        trackedData.push({
          id:    t.id,
          emoji: t.store === 'amazon' ? '🛒' : t.store === 'flipkart' ? '🏷️' : t.store === 'myntra' ? '👗' : '✨',
          name:  t.product_name,
          store: t.store.charAt(0).toUpperCase() + t.store.slice(1),
          price: t.current_price,
          old:   t.initial_price,
          ago:   t.last_checked ? new Date(t.last_checked).toLocaleDateString('en-IN') : 'Just added',
          url:   t.url
        });
      });
      trackCount = trackedData.length;
      updateTrackBadge();
      renderTrackedList();
      updateTrackerCountLabel();
    }
  } catch (e) {
    // Backend offline — keep empty list, no crash
    console.warn('Could not load trackers from backend:', e);
  }
}

// ── Send test alert email (Fix 1) ──
async function sendTestEmail() {
  const session = getSavedSession();
  if (!session) { showToast('⚠️', 'Not logged in', 'Please sign in first.'); return; }

  const btn = document.querySelector('.btn-test-email');
  if (btn) { btn.textContent = '⏳ Sending…'; btn.disabled = true; }

  // Use real tracked product if available, else generic demo
  const realProduct = trackedData.find(t => t.url);
  const testUrl     = realProduct ? realProduct.url : null;
  const testName    = realProduct ? realProduct.name : 'Test Alert – PriceTracker is working!';
  const testOld     = realProduct ? (realProduct.old || realProduct.price * 1.2) : 29999;
  const testNew     = realProduct ? realProduct.price : 24990;

  // If no real product tracked yet, warn user
  if (!realProduct && trackedData.length === 0) {
    showToast('ℹ️', 'No Products Tracked', 'Track a product first so the test email links to it. Sending generic demo email…');
  }

  try {
    const body = { email: session.email };
    if (testUrl)  body.url          = testUrl;
    if (testName) body.product_name = testName;
    body.old_price = testOld;
    body.new_price = testNew;

    const res  = await fetch(`${API_BASE}/test-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (data.success) {
      showToast('📧', 'Test Email Sent!', `Check your inbox at ${session.email}`);
    } else {
      showToast('❌', 'Email Failed', data.error || 'Check your .env Gmail settings.');
    }
  } catch {
    showToast('⚠️', 'Backend Offline', 'Start the server first (double-click start.bat).');
  } finally {
    if (btn) { btn.textContent = '📧 Test Alert Email'; btn.disabled = false; }
  }
}

function updateTrackerCountLabel() {
  const el = document.getElementById('tracker-count-label');
  if (el) el.textContent = trackedData.length;
}

// ── OTP box keyboard handling ──
function otpInput(input) {
  // Only allow digits
  input.value = input.value.replace(/\D/g, '');
  if (input.value) {
    input.classList.add('filled');
    // Auto-advance to next box
    const boxes = Array.from(document.querySelectorAll('.otp-box'));
    const idx   = boxes.indexOf(input);
    if (idx < boxes.length - 1) boxes[idx + 1].focus();
    // Auto-submit when all 6 are filled
    if (boxes.every(b => b.value)) verifyOTP();
  } else {
    input.classList.remove('filled');
  }
}

function otpKeydown(input, e) {
  if (e.key === 'Backspace' && !input.value) {
    const boxes = Array.from(document.querySelectorAll('.otp-box'));
    const idx   = boxes.indexOf(input);
    if (idx > 0) { boxes[idx - 1].value = ''; boxes[idx - 1].classList.remove('filled'); boxes[idx - 1].focus(); }
  }
  if (e.key === 'Enter') verifyOTP();
}

// ── Resend OTP ──
async function resendOTP() {
  // Clear boxes
  document.querySelectorAll('.otp-box').forEach(b => { b.value = ''; b.classList.remove('filled', 'error'); });
  stopOTPCountdown();
  // Show step 1 briefly then re-trigger
  if (otpEmail) {
    const fakeEmailInput = { value: otpEmail };
    document.getElementById('login-email') && (document.getElementById('login-email').value = otpEmail);
    document.getElementById('login-step-2').style.display = 'none';
    document.getElementById('login-step-1').style.display = 'block';
    await sendOTP();
  }
}

// ── Back to email entry ──
function backToEmail() {
  stopOTPCountdown();
  document.querySelectorAll('.otp-box').forEach(b => { b.value = ''; b.classList.remove('filled','error'); });
  document.getElementById('login-step-2').style.display = 'none';
  document.getElementById('login-step-1').style.display = 'block';
}

// ── OTP countdown timer ──
function startOTPCountdown() {
  otpSecondsLeft = 600;
  stopOTPCountdown();
  otpTimerHandle = setInterval(() => {
    otpSecondsLeft--;
    const el = document.getElementById('otp-countdown');
    if (el) {
      const m = String(Math.floor(otpSecondsLeft / 60)).padStart(2,'0');
      const s = String(otpSecondsLeft % 60).padStart(2,'0');
      el.textContent = `${m}:${s}`;
      el.className   = otpSecondsLeft <= 60 ? 'expired' : 'safe';
    }
    if (otpSecondsLeft <= 0) {
      stopOTPCountdown();
      showToast('⏰', 'OTP Expired', 'Please request a new OTP.');
    }
  }, 1000);
}
function stopOTPCountdown() {
  if (otpTimerHandle) { clearInterval(otpTimerHandle); otpTimerHandle = null; }
}

// ── Logout ──
function doLogout() {
  isLoggedIn = false;
  localStorage.removeItem('pt_session');
  otpEmail = '';
  stopOTPCountdown();

  // Fix Issue 2: Clear tracked data so next user doesn't see previous user's data
  trackedData.length = 0;
  trackedIds.clear();
  trackCount = 0;
  updateTrackBadge();

  // Reset OTP form
  document.querySelectorAll('.otp-box').forEach(b => { b.value = ''; b.classList.remove('filled','error'); });
  document.getElementById('login-step-1').style.display = 'block';
  document.getElementById('login-step-2').style.display = 'none';
  const emailInput = document.getElementById('login-email');
  if (emailInput) emailInput.value = '';

  // Switch back to logged-out profile
  document.getElementById('profile-out').style.display = '';
  document.getElementById('profile-in').style.display  = 'none';

  // Reset nav
  const navTop = document.querySelector('#nav-profile-btn .nav-link-top');
  const navBot = document.querySelector('#nav-profile-btn .nav-link-bot');
  if (navTop) navTop.textContent = 'Hello, Sign in';
  if (navBot) navBot.textContent = 'Account & Alerts';

  showToast('👋', 'Signed out', 'See you next time!');
}

// ── Auto-restore session on page load ──
function restoreSession() {
  try {
    const saved = localStorage.getItem('pt_session');
    if (saved) {
      const session = JSON.parse(saved);
      if (session && session.email) {
        completeLogin({ email: session.email, name: session.name || session.email.split('@')[0] });
      }
    }
  } catch (e) { localStorage.removeItem('pt_session'); }
}

// ════════════════════════════════════════
// PRODUCT DETAIL PAGE
// ════════════════════════════════════════
let currentDetailProduct = null;
let priceChart = null;

function openProductDetail(product) {
  currentDetailProduct = product;
  navigate('product');

  // Populate fields
  document.getElementById('pd-img').textContent   = product.emoji;
  document.getElementById('pd-name').textContent  = product.name;
  document.getElementById('pd-rating').innerHTML  = `<span>★</span> ${product.rating} · ${product.reviews} reviews`;

  const now  = product.price;
  const old  = product.old;
  const drop = calcDrop(now, old);
  const save = old - now;

  document.getElementById('pd-price-now').textContent  = `₹${now.toLocaleString('en-IN')}`;
  document.getElementById('pd-price-old').textContent  = `₹${old.toLocaleString('en-IN')}`;
  document.getElementById('pd-price-drop').textContent = `Save ₹${save.toLocaleString('en-IN')} (${drop}% off)`;

  // Store badge
  const badge = document.getElementById('pd-store-badge');
  const storeColors = {
    amazon:   { bg:'#232f3e', color:'#ff9900' },
    flipkart: { bg:'#2874f0', color:'white'   },
    myntra:   { bg:'#ff3f6c', color:'white'   },
    ajio:     { bg:'#111',    color:'#f05a28' },
  };
  const sc = storeColors[product.store] || { bg:'#eee', color:'#333' };
  badge.textContent       = STORES[product.store] || product.store;
  badge.style.background  = sc.bg;
  badge.style.color       = sc.color;

  // Buy button → opens store
  const storeUrls = { amazon:'https://www.amazon.in', flipkart:'https://www.flipkart.com', myntra:'https://www.myntra.com', ajio:'https://www.ajio.com' };
  const buyBtn = document.getElementById('pd-buy-btn');
  if (buyBtn) buyBtn.onclick = () => window.open(storeUrls[product.store] || '#', '_blank');

  // Track button state
  const trackBtn = document.getElementById('pd-track-btn');
  if (trackedIds.has(product.id)) {
    trackBtn.textContent = '✅ Already Tracking';
    trackBtn.disabled = true;
  } else {
    trackBtn.textContent = '🔔 Track This Product';
    trackBtn.disabled = false;
  }

  // Price history chart (simulated)
  drawPriceHistory(product);
}

function drawPriceHistory(product) {
  // Generate realistic-looking 30-day price history
  const days   = 30;
  const labels = [];
  const prices = [];
  let   price  = product.old;

  for (let i = days; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    labels.push(d.toLocaleDateString('en-IN', { day:'numeric', month:'short' }));
    // Simulate gradual price drop toward current price
    const progress = (days - i) / days;
    const noise    = (Math.random() - 0.4) * (product.old * 0.04);
    price = product.old - (product.old - product.price) * progress + noise;
    price = Math.max(product.price * 0.95, Math.min(product.old * 1.02, price));
    prices.push(Math.round(price));
  }
  prices[prices.length - 1] = product.price; // ensure last = current

  // Stats
  const low  = Math.min(...prices);
  const high = Math.max(...prices);
  const avg  = Math.round(prices.reduce((a,b)=>a+b,0)/prices.length);
  document.getElementById('ph-low').textContent  = `₹${low.toLocaleString('en-IN')}`;
  document.getElementById('ph-high').textContent = `₹${high.toLocaleString('en-IN')}`;
  document.getElementById('ph-avg').textContent  = `₹${avg.toLocaleString('en-IN')}`;

  // Destroy old chart
  if (priceChart) { priceChart.destroy(); priceChart = null; }

  const ctx = document.getElementById('pd-chart').getContext('2d');
  priceChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Price (₹)',
        data: prices,
        borderColor: '#2874f0',
        backgroundColor: 'rgba(40,116,240,0.08)',
        borderWidth: 2,
        pointRadius: 2,
        pointHoverRadius: 5,
        fill: true,
        tension: 0.35,
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => `₹${ctx.raw.toLocaleString('en-IN')}`
          }
        }
      },
      scales: {
        x: { ticks: { maxTicksLimit: 6, font: { size: 10 } }, grid: { display: false } },
        y: {
          ticks: {
            callback: v => `₹${(v/1000).toFixed(0)}k`,
            font: { size: 10 }
          }
        }
      }
    }
  });
}

async function trackFromDetail() {
  if (!currentDetailProduct) return;
  const p = currentDetailProduct;

  // Must be logged in to track (issue 3)
  if (!isLoggedIn) {
    showToastWithAction('🔐','Login Required','Sign in to track products and get email alerts.','Sign In Now', () => navigate('profile'));
    return;
  }

  if (trackedIds.has(p.id)) {
    showToast('ℹ️', 'Already Tracking', 'This product is already in your tracked list.');
    return;
  }

  const btn = document.getElementById('pd-track-btn');
  if (btn) { btn.textContent = '⏳ Adding…'; btn.disabled = true; }

  const session = getSavedSession();

  // Call backend to register tracker so email alerts work (issue 1 & 6)
  try {
    const storeUrl = `https://www.${p.store === 'amazon' ? 'amazon.in' : p.store + '.com'}/dp/${p.id}`;
    await fetch(`${API_BASE}/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: storeUrl, email: session.email })
    });
  } catch (err) {
    console.warn('Backend not reachable, tracking locally only.');
  }

  // Always update UI immediately (issue 6)
  trackedIds.add(p.id);
  trackedData.push({
    id:    p.id,
    emoji: p.emoji,
    name:  p.name,
    store: STORES[p.store] || p.store,
    price: p.price,
    old:   p.old,
    ago:   'Just added'
  });

  trackCount++;
  updateTrackBadge();
  renderTrackedList();
  updateTrackerCountLabel();

  if (btn) { btn.textContent = '✅ Now Tracking'; btn.disabled = true; }
  showToast('🔔', 'Tracking Started!', `We'll email ${session.email} when the price drops.`);
}
function submitTrial() {
  if (trialUsed >= 3) {
    showToast('🔒', 'Trial Used Up!', 'Create a free account for unlimited tracking.');
    return;
  }
  const url   = document.getElementById('trial-url')?.value.trim();
  const email = document.getElementById('trial-email')?.value.trim();
  if (!url) { showToast('⚠️', 'No URL entered', 'Please paste a product URL.'); return; }
  if (!email || !email.includes('@')) { showToast('⚠️', 'Invalid Gmail', 'Please enter a valid email address.'); return; }
  if (!isValidStoreUrl(url)) { showToast('⚠️', 'Unsupported URL', 'Please use Amazon, Flipkart, Myntra, or AJIO URLs.'); return; }

  trialUsed++;
  updateTrialMeter();
  if (document.getElementById('trial-url')) document.getElementById('trial-url').value = '';
  showToast('✅', 'Tracking Started!', `We'll email ${email} when the price drops.`);
}

function updateTrialMeter() {
  const remaining = 3 - trialUsed;
  const pct = (trialUsed / 3) * 100;
  const fill = document.getElementById('trial-fill');
  const label = document.getElementById('trial-remaining');
  if (fill) fill.style.width = pct + '%';
  if (label) label.textContent = remaining > 0 ? `${remaining} of 3 remaining` : '0 of 3 — Account needed';
  // Update dots
  const dots = document.querySelectorAll('.tdot');
  dots.forEach((d, i) => {
    if (i >= 3) return;
    d.classList.remove('used', 'avail');
    if (i < trialUsed) { d.classList.add('used'); d.textContent = '✓'; }
    else               { d.classList.add('avail'); d.textContent = i + 1; }
  });
}

// ════════════════════════════════════════
// SINGLE URL TRACK (logged in)
// ════════════════════════════════════════
async function addSingleTrack() {
  const urlInput = document.getElementById('single-url');
  const url = urlInput?.value.trim();
  if (!url) { showToast('⚠️', 'No URL', 'Please paste a product URL.'); return; }
  if (!isValidStoreUrl(url)) { showToast('⚠️', 'Unsupported Store', 'Only Amazon, Flipkart, Myntra, AJIO supported.'); return; }

  const session = getSavedSession();
  if (!session) {
    showToastWithAction('🔐', 'Login Required', 'Sign in first to track products.', 'Sign In Now', () => navigate('profile'));
    return;
  }

  const btn = document.querySelector('#tt-single .btn-full-blue');
  const isJsSite = url.includes('flipkart') || url.includes('myntra') || url.includes('ajio');
  const loadMsg = isJsSite ? '⏳ Loading page (15-30s for this store)…' : '⏳ Fetching price…';
  if (btn) { btn.textContent = loadMsg; btn.disabled = true; }

  // Detect store from URL
  const storeGuess = url.includes('amazon') ? 'amazon'
                   : url.includes('flipkart') ? 'flipkart'
                   : url.includes('myntra') ? 'myntra' : 'ajio';

  let productName = 'Tracked Product';
  let currentPrice = 0;
  let trackerId = Date.now();

  try {
    // Issue 1 & 6: call backend — it registers tracker and will email on price drop
    const res = await fetch(`${API_BASE}/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, email: session.email })
    });
    const data = await res.json();

    if (data.success) {
      productName  = data.product_name || productName;
      currentPrice = data.current_price || 0;
      trackerId    = data.tracker_id || trackerId;
      showToast('✅', 'Tracking Started!', `${productName.slice(0,40)}… — We'll email you on price drops.`);
    } else {
      // Show specific error — e.g. Amazon blocked, already tracking, invalid URL
      const errMsg = data.error || 'Could not add tracker.';
      if (btn) { btn.textContent = '⚡ Track This Product'; btn.disabled = false; }
      if (urlInput) urlInput.value = url; // restore URL so user can try again
      showToast('❌', 'Tracking Failed', errMsg);
      return; // Don't add to local list if backend rejected
    }
  } catch (err) {
    // Backend not running — demo mode
    showToast('✅', 'Added (Demo Mode)', 'Backend offline — product added to your list locally.');
  }

  // Issue 6: Always show in tracked products list immediately
  if (!trackedIds.has(trackerId)) {
    trackedIds.add(trackerId);
    trackedData.push({
      id:    trackerId,
      emoji: storeGuess === 'amazon' ? '🛒' : storeGuess === 'flipkart' ? '🏷️' : storeGuess === 'myntra' ? '👗' : '✨',
      name:  productName,
      store: STORES[storeGuess] || storeGuess,
      price: currentPrice,
      old:   currentPrice,
      ago:   'Just added'
    });
    trackCount++;
    updateTrackBadge();
    renderTrackedList();
    updateTrackerCountLabel();
  }

  if (urlInput) urlInput.value = '';
  if (btn) { btn.textContent = '⚡ Track This Product'; btn.disabled = false; }
}


// ════════════════════════════════════════
// BULK FILE TRACK
// ════════════════════════════════════════
let bulkValidUrls = [];  // stored after file is parsed

function handleFile(input) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const lines = e.target.result.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    bulkValidUrls = lines.filter(l => isValidStoreUrl(l));
    const skipped = lines.length - bulkValidUrls.length;
    document.getElementById('fs-name').textContent  = '📄 ' + file.name;
    document.getElementById('fs-count').textContent =
      `${bulkValidUrls.length} valid URL${bulkValidUrls.length !== 1 ? 's' : ''} found` +
      (skipped > 0 ? ` (${skipped} skipped — unsupported store)` : '');
    document.getElementById('file-result').style.display = 'block';
  };
  reader.readAsText(file);
}

async function addBulkTrack() {
  const session = getSavedSession();
  if (!session) {
    showToastWithAction('🔐', 'Login Required', 'Sign in first to track products.', 'Sign In Now', () => navigate('profile'));
    return;
  }
  if (!bulkValidUrls || bulkValidUrls.length === 0) {
    showToast('⚠️', 'No URLs', 'Please upload a text file with valid product URLs first.');
    return;
  }

  const btn = document.querySelector('#tt-multi .btn-full-blue');
  if (btn) { btn.textContent = `⏳ Submitting ${bulkValidUrls.length} URLs…`; btn.disabled = true; }

  try {
    // Step 1: Start background job
    const res = await fetch(`${API_BASE}/track/bulk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ urls: bulkValidUrls, email: session.email })
    });
    const data = await res.json();

    if (!data.success) {
      showToast('❌', 'Failed', data.error || 'Could not start bulk tracking.');
      if (btn) { btn.textContent = '⚡ Start Tracking All'; btn.disabled = false; }
      return;
    }

    const jobId = data.job_id;
    const total  = data.total;
    showToast('⏳', 'Processing in Background', `Adding ${total} products... This takes a moment.`);
    if (btn) btn.textContent = `⏳ Processing 0/${total}…`;

    // Step 2: Poll for progress every 3 seconds
    const pollInterval = setInterval(async () => {
      try {
        const pr = await fetch(`${API_BASE}/track/bulk/status/${jobId}`);
        const pd = await pr.json();

        if (btn) btn.textContent = `⏳ Processing ${pd.processed}/${pd.total}…`;

        if (pd.done) {
          clearInterval(pollInterval);

          // Add all successful results to tracked list
          let added = 0;
          (pd.results || []).forEach(r => {
            if (r.success && r.tracker_id != null && !trackedIds.has(r.tracker_id)) {
              const store = r.store || 'amazon';
              trackedIds.add(r.tracker_id);
              trackedData.push({
                id:    r.tracker_id,
                emoji: store === 'amazon' ? '🛒' : store === 'flipkart' ? '🏷️' : store === 'myntra' ? '👗' : '✨',
                name:  r.product_name || 'Tracked Product',
                store: store.charAt(0).toUpperCase() + store.slice(1),
                price: r.current_price || 0,
                old:   r.current_price || 0,
                ago:   'Just added',
                url:   r.url
              });
              trackCount++;
              added++;
            }
          });

          updateTrackBadge();
          renderTrackedList();
          updateTrackerCountLabel();

          // Reset file UI
          document.getElementById('file-result').style.display = 'none';
          document.getElementById('file-upload').value = '';
          bulkValidUrls = [];

          if (btn) { btn.textContent = '⚡ Start Tracking All'; btn.disabled = false; }

          const failNote = pd.failed > 0 ? ` (${pd.failed} failed — store blocked)` : '';
          showToast('✅', `${added} Products Added!`, `Tracking ${added} products. We'll email you on price drops.${failNote}`);
        }
      } catch (err) {
        clearInterval(pollInterval);
        if (btn) { btn.textContent = '⚡ Start Tracking All'; btn.disabled = false; }
        showToast('⚠️', 'Backend Offline', 'Lost connection to server.');
      }
    }, 3000);

  } catch (err) {
    showToast('⚠️', 'Backend Offline', 'Make sure the server is running (start.bat).');
    if (btn) { btn.textContent = '⚡ Start Tracking All'; btn.disabled = false; }
  }
}

// ════════════════════════════════════════
// TAB SWITCH (single / multi)
// ════════════════════════════════════════
function switchTrackTab(btn, tab) {
  btn.parentElement.querySelectorAll('.ttab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('tt-single').style.display = tab === 'single' ? 'block' : 'none';
  document.getElementById('tt-multi').style.display  = tab === 'multi'  ? 'block' : 'none';
}

// ════════════════════════════════════════
// TRACKED PRODUCTS LIST — shows ONLY real tracked products
// ════════════════════════════════════════
function renderTrackedList() {
  const list = document.getElementById('tracked-list');
  if (!list) return;

  if (trackedData.length === 0) {
    list.innerHTML = `
      <div style="padding:32px;text-align:center;color:var(--muted);">
        <div style="font-size:40px;margin-bottom:12px;">📭</div>
        <div style="font-weight:600;font-size:15px;margin-bottom:6px;">No products tracked yet</div>
        <div style="font-size:13px;">Click <strong>Track</strong> on any product card to start monitoring.</div>
      </div>`;
    return;
  }

  list.innerHTML = trackedData.map(item => {
    const hasPriceDrop = item.old > item.price && item.old > 0;
    const chg  = hasPriceDrop ? `↓ ₹${(item.old - item.price).toLocaleString('en-IN')}` : 'Monitoring…';
    const type = hasPriceDrop ? 'drop' : 'flat';
    const cur  = item.price > 0 ? `₹${item.price.toLocaleString('en-IN')}` : 'Checking…';
    return `
      <div class="tracked-item">
        <div class="ti-emoji">${item.emoji}</div>
        <div class="ti-info">
          <div class="ti-name">${item.name}</div>
          <div class="ti-meta">${item.store} · Last checked: ${item.ago}</div>
        </div>
        <div class="ti-price">
          <div class="ti-cur">${cur}</div>
          <div class="ti-chg ${type}">${chg}</div>
        </div>
      </div>`;
  }).join('');
}

// ════════════════════════════════════════
// HELPERS
// ════════════════════════════════════════
function isValidStoreUrl(url) {
  if (!url || !url.startsWith('http')) return false;
  // Fix Issue 3: more permissive check — match any amazon domain variant
  const lowerUrl = url.toLowerCase();
  const domains = ['amazon.in', 'amazon.com', 'amzn.in', 'amzn.to', 'flipkart.com', 'myntra.com', 'ajio.com'];
  try {
    const host = new URL(url).hostname.replace('www.', '').toLowerCase();
    return domains.some(d => host.includes(d) || lowerUrl.includes(d));
  } catch { return false; }
}

function getSavedSession() {
  try {
    const s = localStorage.getItem('pt_session');
    return s ? JSON.parse(s) : null;
  } catch { return null; }
}

function updateTrackBadge() {
  const b = document.getElementById('track-count');
  if (b) b.textContent = trackCount;
}

function doSearch() {
  const q = document.getElementById('globalSearch').value.trim().toLowerCase();
  if (!q) return;
  navigate('home');
  // Filter to matching products
  const matched = ALL_PRODUCTS.filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.cat.toLowerCase().includes(q)  ||
    p.store.toLowerCase().includes(q)
  );
  const row = document.getElementById('products-row');
  if (!row) return;
  if (matched.length === 0) {
    row.innerHTML = `<div style="padding:24px;color:#878787;font-size:14px;">No products found for "<strong>${q}</strong>". Try pasting a product URL in your profile to track it!</div>`;
  } else {
    row.innerHTML = matched.map(buildCard).join('');
  }
  const h = document.getElementById('section-heading');
  if (h) h.textContent = `🔍 Results for "${q}" (${matched.length} found)`;
  document.querySelectorAll('.cat-tab').forEach(t => t.classList.remove('active'));
}

function showCart() {
  if (trackCount === 0) {
    showToast('ℹ️', 'No Tracked Products', 'Use the Track button on any product to start monitoring!');
  } else {
    navigate('profile');
    if (isLoggedIn) renderTrackedList();
  }
}

// ════════════════════════════════════════
// TOAST
// ════════════════════════════════════════
function showToast(icon, title, sub) {
  const t = document.getElementById('toast');
  document.getElementById('toast-icon').textContent  = icon;
  document.getElementById('toast-title').textContent = title;
  document.getElementById('toast-sub').textContent   = sub;
  // Remove any action button from previous toast
  const existing = t.querySelector('.toast-action');
  if (existing) existing.remove();
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 4000);
}

// Toast with a clickable button (e.g. "Sign In Now")
function showToastWithAction(icon, title, sub, actionLabel, actionFn) {
  const t = document.getElementById('toast');
  document.getElementById('toast-icon').textContent  = icon;
  document.getElementById('toast-title').textContent = title;
  document.getElementById('toast-sub').textContent   = sub;
  // Remove old action button if any
  const existing = t.querySelector('.toast-action');
  if (existing) existing.remove();
  // Add action button
  const btn = document.createElement('button');
  btn.className   = 'toast-action';
  btn.textContent = actionLabel;
  btn.onclick = () => { t.classList.remove('show'); actionFn(); };
  t.querySelector('.toast-text').appendChild(btn);
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 6000);
}

function closeToast() {
  document.getElementById('toast').classList.remove('show');
  clearTimeout(toastTimer);
}

// ════════════════════════════════════════
// COUNTDOWN TIMER
// ════════════════════════════════════════
function startCountdown() {
  let totalSecs = 3 * 3600 + 42 * 60 + 17;
  function tick() {
    const h = String(Math.floor(totalSecs / 3600)).padStart(2,'0');
    const m = String(Math.floor((totalSecs % 3600) / 60)).padStart(2,'0');
    const s = String(totalSecs % 60).padStart(2,'0');
    const el = document.getElementById('countdown');
    if (el) el.textContent = `${h}:${m}:${s}`;
    if (totalSecs > 0) totalSecs--;
  }
  tick();
  countdownTimer = setInterval(tick, 1000);
}

// ════════════════════════════════════════
// DRAG-DROP UPLOAD ZONE
// ════════════════════════════════════════
function initDropZone() {
  const zone = document.getElementById('drop-zone');
  if (!zone) return;
  zone.addEventListener('dragover', e => { e.preventDefault(); zone.style.borderColor = '#2874f0'; });
  zone.addEventListener('dragleave', () => { zone.style.borderColor = ''; });
  zone.addEventListener('drop', e => {
    e.preventDefault();
    zone.style.borderColor = '';
    const file = e.dataTransfer.files[0];
    if (file) {
      document.getElementById('file-upload').files; // cannot set programmatically
      // Simulate reading
      const reader = new FileReader();
      reader.onload = ev => {
        const lines = ev.target.result.split('\n').map(l => l.trim()).filter(l => l.length > 0);
        const validLines = lines.filter(l => isValidStoreUrl(l));
        document.getElementById('fs-name').textContent  = '📄 ' + file.name;
        document.getElementById('fs-count').textContent = `${validLines.length} valid URLs found`;
        document.getElementById('file-result').style.display = 'block';
      };
      reader.readAsText(file);
    }
  });
}

// ════════════════════════════════════════
// INIT
// ════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  renderProducts('all');
  renderFlash();
  renderTrackedList();
  startCountdown();
  initDropZone();
  restoreSession();  // ← auto-login if session exists
  // Welcome toast after 2s
  setTimeout(() => showToast('🔥', 'Flash Sale Alert!', 'Sony WH-1000XM5 just dropped ₹2,000 on Amazon!'), 2000);
  // Search on enter
  document.getElementById('globalSearch').addEventListener('keydown', e => {
    if (e.key === 'Enter') doSearch();
  });
});
