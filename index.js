/* ==========================================================================
   1053 TAXI — FULL INTERACTIVE CLIENT LOGIC (UZ / RU / EN, LEAFLET MAP,
   NOMINATIM GEOCODING, OSRM ROUTING, TARIFFS, LOYALTY & LOCAL STORAGE)
   ========================================================================== */

const STORAGE_KEY = 'taxi1053_state_v1';

// Configurable base tariffs (UZS) — shown as estimates when live tariff API is not attached
const CONFIG = {
  currency: 'so‘m',
  taxiClasses: [
    {
      id: 'economy',
      name: 'ODDIY (ECONOMY)',
      model: 'Chevrolet Cobalt / Nexia 3',
      seats: 4,
      baseFare: 10000,
      perKm: 2400,
      img: 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=900&q=80',
      desc: 'Arzon va qulay avtomobillar. Kundalik safarlar va shahar ichidagi tez harakatlanish uchun.'
    },
    {
      id: 'comfort',
      name: 'KOMFORT',
      model: 'Chevrolet Tracker / Gentra / K5',
      seats: 4,
      baseFare: 16000,
      perKm: 3400,
      img: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=80',
      desc: 'Keng va qulay salon, zamonaviy iqlim nazorati. Uzoq safarlar va oilaviy qatnovlar uchun.'
    },
    {
      id: 'premium',
      name: 'PREMIUM',
      model: 'Chevrolet Malibu XL / Mercedes E-Class',
      seats: 4,
      baseFare: 28000,
      perKm: 5200,
      img: 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=900&q=80',
      desc: 'Yuqori darajadagi avtomobillar, maxsus xizmat, osoyishta muhit va biznes darajadagi qulaylik.'
    }
  ],
  cargoServices: [
    {
      id: 'standard_baggage',
      name: 'Oddiy bagaj',
      basePrice: 20000,
      perKm: 2200,
      img: 'https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?auto=format&fit=crop&w=800&q=80',
      desc: 'Yo‘l chamadonlari va kundalik buyumlarni xavfsiz joylashtirish.'
    },
    {
      id: 'cabin_baggage',
      name: 'Salon bagaj',
      basePrice: 15000,
      perKm: 2000,
      img: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
      desc: 'Salon ichida ehtiyotkorlik bilan olib yuriladigan kichik bagajlar.'
    },
    {
      id: 'roof_baggage',
      name: 'Tom bagaj',
      basePrice: 25000,
      perKm: 2600,
      img: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=800&q=80',
      desc: 'Uzun yoki qo‘shimcha yukxona talab qiladigan sayohat anjomlari.'
    },
    {
      id: 'bulky_cargo',
      name: 'Katta hajmli yuk',
      basePrice: 55000,
      perKm: 4200,
      img: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=800&q=80',
      desc: 'Katta o‘lchamli qutilar, qurilish materiallari va tijorat yuklari.'
    },
    {
      id: 'small_parcel',
      name: 'Kichik yuk yetkazib berish',
      basePrice: 18000,
      perKm: 2100,
      img: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=800&q=80',
      desc: 'Eshikdan-eshikka tezkor jo‘natmalar va posilkalar.'
    },
    {
      id: 'home_appliances',
      name: 'Uy jihozlarini tashish',
      basePrice: 60000,
      perKm: 4500,
      img: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80',
      desc: 'Muzlatkich, kir yuvish mashinasi, televizor va mebellarni tashish.'
    },
    {
      id: 'documents',
      name: 'Hujjat va buyumlarni yetkazish',
      basePrice: 16000,
      perKm: 2000,
      img: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=800&q=80',
      desc: 'Shartnomalar, blankalar va qimmatli qog‘ozlarni ishonchli topshirish.'
    },
    {
      id: 'intercity_freight',
      name: 'Shaharlararo yuk tashish',
      basePrice: 85000,
      perKm: 3900,
      img: 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=800&q=80',
      desc: 'Viloyatlar va shaharlar o‘rtasida rejalashtirilgan yuk qatnovlari.'
    }
  ],
  regions: [
    {
      id: 'tashkent_city',
      name: 'Toshkent shahri',
      coords: [41.2995, 69.2401],
      cities: ['Chilonzor', 'Yunusobod', 'Mirzo Ulug‘bek', 'Yakkasaroy'],
      intraRoutes: ['Markaz — Sergeli', 'Aeroport — Yunusobod', 'Shimoliy vokzal — Chilonzor'],
      intercityAvailable: true,
      img: 'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'andijan',
      name: 'Andijon viloyati',
      coords: [40.7821, 72.3442],
      cities: ['Andijon', 'Asaka', 'Xonobod', 'Shahrixon'],
      intraRoutes: ['Andijon — Asaka', 'Andijon — Shahrixon'],
      intercityAvailable: true,
      img: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'bukhara',
      name: 'Buxoro viloyati',
      coords: [39.7681, 64.4556],
      cities: ['Buxoro', 'G‘ijduvon', 'Kogon', 'Qorovulbozor'],
      intraRoutes: ['Buxoro — Kogon', 'Buxoro — G‘ijduvon'],
      intercityAvailable: true,
      img: 'https://images.unsplash.com/photo-1565008576549-57569a49371d?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'fergana',
      name: 'Farg‘ona viloyati',
      coords: [40.3842, 71.7843],
      cities: ['Farg‘ona', 'Marg‘ilon', 'Qo‘qon', 'Quvasoy'],
      intraRoutes: ['Farg‘ona — Marg‘ilon', 'Farg‘ona — Qo‘qon'],
      intercityAvailable: true,
      img: 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'jizzakh',
      name: 'Jizzax viloyati',
      coords: [40.1158, 67.8422],
      cities: ['Jizzax', 'Zomin', 'G‘allaorol', 'Paxtakor'],
      intraRoutes: ['Jizzax — Zomin', 'Jizzax — G‘allaorol'],
      intercityAvailable: true,
      img: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'kashkadarya',
      name: 'Qashqadaryo viloyati',
      coords: [38.8606, 65.7891],
      cities: ['Qarshi', 'Shahrisabz', 'Kitob', 'Muborak'],
      intraRoutes: ['Qarshi — Shahrisabz', 'Qarshi — Kitob'],
      intercityAvailable: true,
      img: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'khorezm',
      name: 'Xorazm viloyati',
      coords: [41.5500, 60.6333],
      cities: ['Urganch', 'Xiva', 'Shovot', 'Xonqa'],
      intraRoutes: ['Urganch — Xiva', 'Urganch — Shovot'],
      intercityAvailable: true,
      img: 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'namangan',
      name: 'Namangan viloyati',
      coords: [41.0011, 71.6683],
      cities: ['Namangan', 'Chust', 'Pop', 'To‘raqo‘rg‘on'],
      intraRoutes: ['Namangan — Chust', 'Namangan — Pop'],
      intercityAvailable: true,
      img: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'navoi',
      name: 'Navoiy viloyati',
      coords: [40.0844, 65.3792],
      cities: ['Navoiy', 'Zarafshon', 'Uchquduq', 'Nurota'],
      intraRoutes: ['Navoiy — Nurota', 'Navoiy — Zarafshon'],
      intercityAvailable: true,
      img: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'samarkand',
      name: 'Samarqand viloyati',
      coords: [39.6542, 66.9597],
      cities: ['Samarqand', 'Urgut', 'Kattaqo‘rg‘on', 'Bulung‘ur'],
      intraRoutes: ['Samarqand — Urgut', 'Samarqand — Kattaqo‘rg‘on'],
      intercityAvailable: true,
      img: 'https://images.unsplash.com/photo-1589556239069-b691d3b5d5e5?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'surkhandarya',
      name: 'Surxondaryo viloyati',
      coords: [37.2242, 67.2783],
      cities: ['Termiz', 'Denov', 'Sherobod', 'Boysun'],
      intraRoutes: ['Termiz — Denov', 'Termiz — Boysun'],
      intercityAvailable: true,
      img: 'https://images.unsplash.com/photo-1433086966358-54859d0ed716?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'syrdarya',
      name: 'Sirdaryo viloyati',
      coords: [40.8436, 68.6617],
      cities: ['Guliston', 'Sirdaryo', 'Yangiyer', 'Shirin'],
      intraRoutes: ['Guliston — Yangiyer', 'Guliston — Sirdaryo'],
      intercityAvailable: true,
      img: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'tashkent_region',
      name: 'Toshkent viloyati',
      coords: [41.1167, 69.6667],
      cities: ['Nurafshon', 'Chirchiq', 'Olmaliq', 'Angren'],
      intraRoutes: ['Nurafshon — Chirchiq', 'Toshkent — Chirchiq'],
      intercityAvailable: true,
      img: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80'
    }
  ],
  extraPrices: {
    none: 0,
    child_seat: 15000,
    luggage_help: 25000,
    ac_vip: 20000
  },
  volumeMultipliers: {
    small: 1.0,
    medium: 1.35,
    large: 1.8
  }
};

// Localization dictionary (UZ default, RU, EN)
const I18N = {
  uz: {
    nav_home: 'Bosh sahifa',
    nav_taxi: 'Taksi xizmatlari',
    nav_cargo: 'Yuk tashish',
    nav_regions: 'Yo‘nalishlar',
    nav_about: 'Biz haqimizda',
    nav_contact: 'Aloqa',
    nav_cabinet: 'Kabinet',
    nav_order: 'Buyurtma berish',
    slide1_title: '1053 TAXI — Siz istagan manzilga xavfsiz yetib boring.',
    slide1_desc: 'Toshkent va O‘zbekistonning barcha 12 viloyati bo‘ylab tezkor, qulay va ishonchli taksi xizmati.',
    slide2_title: 'Komfort va premium avtomobillar.',
    slide2_desc: 'Kundalik safarlar uchun tejamkor avtomobillardan tortib, biznes uchrashuvlar uchun flagman sedanlargacha.',
    slide3_title: 'O‘zbekiston bo‘ylab taksi xizmatlari.',
    slide3_desc: 'Samarqand, Buxoro, Farg‘ona vodiysi, Xorazm va barcha hududlarga qulay shaharlararo qatnovlar.',
    slide4_title: 'Yuk va bagaj yetkazib berish.',
    slide4_desc: 'Hujjatlardan tortib uy jihozlari va katta hajmli shaharlararo yuklargacha xavfsiz yetkazamiz.',
    slide5_title: '20 dan ortiq buyurtma uchun bonuslar.',
    slide5_desc: 'Har bir safar sizni yangi darajaga olib chiqadi: 5%, 10% va 15% doimiy chegirmalarga ega bo‘ling!',
    hero_cta_book: 'Hozir buyurtma berish',
    hero_cta_regions: 'Viloyatlar yo‘nalishi',
    hero_cta_fleet: 'Avtomobillarni ko‘rish',
    hero_cta_cargo: 'Yuk tariflari',
    hero_cta_bonus: 'Bonuslarni ko‘rish',
    booking_badge: 'ONLAYN BUYURTMA VA XARITA',
    booking_title: 'Manzilni tanlang — narxni darhol biling',
    booking_sub: 'Manzilni yozing yoki xarita ustiga bosib jo‘nash (A) va borish (B) nuqtalarini belgilang.',
    tab_taxi: '🚖 Yo‘lovchi taksi',
    tab_cargo: '📦 Yuk va bagaj',
    label_from: 'Qayerdan? (Jo‘nash manzili)',
    label_to: 'Qayerga? (Borish manzili)',
    label_when: 'Jo‘nash vaqti',
    time_now: 'Hozir',
    time_later: 'Keyinroq',
    label_datetime: 'Sana va soat',
    label_passengers: 'Yo‘lovchilar soni',
    label_cargo_type: 'Yuk xizmati turi',
    label_extras: 'Qo‘shimcha xizmat',
    label_note: 'Qo‘shimcha izoh',
    metric_dist: 'Masofa:',
    metric_eta: 'Vaqt:',
    metric_tariff: 'Tarif:',
    estimated_price: 'Taxminiy narx (boshlang‘ich tarif)',
    btn_confirm: 'Buyurtmani tasdiqlash',
    fleet_badge: 'AVTOMOBIL SINFLARI',
    fleet_title: 'Safaringizga mos avtomobilni tanlang',
    fleet_sub: 'Oddiy kundalik qatnovlar, uzoq safarlar va maxsus darajadagi biznes xizmatlar.',
    cargo_badge: '1053 YUK VA BAGAJ',
    cargo_title: '8 xil yuk va bagaj tashish xizmati',
    cargo_sub: 'Yuk turi, og‘irligi va hajmiga qarab aniq boshlang‘ich narxni hisoblang.',
    regions_badge: 'HUDUDIY QAMROV',
    regions_title: 'O‘zbekistonning 12 ta viloyati va Toshkent shahri',
    regions_sub: 'Viloyatni bosing — asosiy shaharlari, ichki yo‘nalishlari va shaharlararo buyurtma imkoniyati ochiladi.',
    loyalty_badge: 'BONUS VA CHEGIRMALAR',
    loyalty_title: '20 dan ortiq buyurtma — doimiy chegirmalar',
    loyalty_sub: 'Buyurtmalar soni bazada saqlanadi va sahifa yangilanganda ham yo‘qolmaydi.',
    about_badge: 'KOMPANIYA VA EKOTIZIM',
    about_title: '1053 TAXI haqida batafsil',
    about_sub: 'Xavfsizlik standartlari, haydovchilar va hamkorlar uchun imkoniyatlar, mobil ilova va javoblar.',
    cabinet_title: 'Shaxsiy kabinet',
    cab_profile: 'Profil',
    cab_active: 'Faol buyurtmalar',
    cab_history: 'Tarix',
    cab_bonuses: 'Bonuslar',
    cab_favs: 'Sevimli manzillar'
  },
  ru: {
    nav_home: 'Главная',
    nav_taxi: 'Такси',
    nav_cargo: 'Грузоперевозки',
    nav_regions: 'Направления',
    nav_about: 'О нас',
    nav_contact: 'Контакты',
    nav_cabinet: 'Кабинет',
    nav_order: 'Заказать',
    slide1_title: '1053 TAXI — Безопасные поездки в нужную точку.',
    slide1_desc: 'Быстрое и надежное такси по Ташкенту и всем 12 областям Узбекистана.',
    slide2_title: 'Комфорт и премиальные автомобили.',
    slide2_desc: 'От эконом-поездок на каждый день до бизнес-седанов для важных встреч.',
    slide3_title: 'Междугороднее такси по Узбекистану.',
    slide3_desc: 'Комфортные поездки в Самарканд, Бухару, долину, Хорезм и другие регионы.',
    slide4_title: 'Доставка грузов и багажа.',
    slide4_desc: 'Перевозим документы, бытовую технику, мебель и крупные грузы.',
    slide5_title: 'Бонусы за 20 и более заказов.',
    slide5_desc: 'Получайте постоянные скидки 5%, 10% и 15% за активность в системе!',
    hero_cta_book: 'Заказать сейчас',
    hero_cta_regions: 'Направления областей',
    hero_cta_fleet: 'Смотреть авто',
    hero_cta_cargo: 'Тарифы грузов',
    hero_cta_bonus: 'Система бонусов',
    booking_badge: 'ОНЛАЙН ЗАКАЗ И КАРТА',
    booking_title: 'Выберите маршрут — узнайте цену сразу',
    booking_sub: 'Введите адрес текстом или укажите точки А и Б прямо на карте.',
    tab_taxi: '🚖 Пассажирское такси',
    tab_cargo: '📦 Груз и багаж',
    label_from: 'Откуда? (Адрес подачи)',
    label_to: 'Куда? (Адрес назначения)',
    label_when: 'Время подачи',
    time_now: 'Сейчас',
    time_later: 'Позже',
    label_datetime: 'Дата и время',
    label_passengers: 'Пассажиры',
    label_cargo_type: 'Тип грузовой услуги',
    label_extras: 'Доп. опции',
    label_note: 'Комментарий',
    metric_dist: 'Расстояние:',
    metric_eta: 'Время:',
    metric_tariff: 'Тариф:',
    estimated_price: 'Примерная цена (базовый тариф)',
    btn_confirm: 'Подтвердить заказ',
    fleet_badge: 'КЛАССЫ АВТО',
    fleet_title: 'Выберите автомобиль под задачу',
    fleet_sub: 'Эконом, комфорт и премиум для городских и междугородних поездок.',
    cargo_badge: '1053 ГРУЗ И БАГАЖ',
    cargo_title: '8 услуг перевозки грузов и багажа',
    cargo_sub: 'Расчет базовой стоимости по типу, весу и объему груза.',
    regions_badge: 'РЕГИОНЫ',
    regions_title: '12 областей Узбекистана и город Ташкент',
    regions_sub: 'Нажмите на регион, чтобы увидеть города, маршруты и оформить заказ.',
    loyalty_badge: 'БОНУСЫ И СКИДКИ',
    loyalty_title: 'От 20 заказов — постоянные скидки',
    loyalty_sub: 'История заказов сохраняется локально и при подключении базы данных.',
    about_badge: 'КОМПАНИЯ',
    about_title: 'Подробнее о 1053 TAXI',
    about_sub: 'Безопасность, водители, партнерство, приложение и ответы на вопросы.',
    cabinet_title: 'Личный кабинет',
    cab_profile: 'Профиль',
    cab_active: 'Активные',
    cab_history: 'История',
    cab_bonuses: 'Бонусы',
    cab_favs: 'Избранное'
  },
  en: {
    nav_home: 'Home',
    nav_taxi: 'Taxi Services',
    nav_cargo: 'Cargo & Delivery',
    nav_regions: 'Regions',
    nav_about: 'About Us',
    nav_contact: 'Contact',
    nav_cabinet: 'Cabinet',
    nav_order: 'Book Ride',
    slide1_title: '1053 TAXI — Safe rides wherever you need to go.',
    slide1_desc: 'Fast, reliable taxi and intercity rides across Tashkent and all 12 regions of Uzbekistan.',
    slide2_title: 'Comfort & premium vehicles.',
    slide2_desc: 'From everyday economy rides to executive sedans for business travel.',
    slide3_title: 'Nationwide intercity taxi services.',
    slide3_desc: 'Comfortable trips to Samarkand, Bukhara, Fergana Valley, Khorezm, and beyond.',
    slide4_title: 'Cargo & luggage delivery.',
    slide4_desc: 'Safe delivery for documents, appliances, household goods, and bulky freight.',
    slide5_title: 'Loyalty bonuses for 20+ orders.',
    slide5_desc: 'Unlock ongoing 5%, 10%, and 15% discounts as your completed trips grow!',
    hero_cta_book: 'Book now',
    hero_cta_regions: 'Explore regions',
    hero_cta_fleet: 'View fleet',
    hero_cta_cargo: 'Cargo tariffs',
    hero_cta_bonus: 'Bonus tiers',
    booking_badge: 'INSTANT BOOKING & MAP',
    booking_title: 'Pick your route — see an instant estimate',
    booking_sub: 'Type an address or click the interactive map to place Pickup (A) and Dropoff (B).',
    tab_taxi: '🚖 Passenger Taxi',
    tab_cargo: '📦 Cargo & Luggage',
    label_from: 'From? (Pickup address)',
    label_to: 'To? (Dropoff address)',
    label_when: 'Departure time',
    time_now: 'Now',
    time_later: 'Schedule',
    label_datetime: 'Date & Time',
    label_passengers: 'Passengers',
    label_cargo_type: 'Cargo service type',
    label_extras: 'Extras',
    label_note: 'Driver note',
    metric_dist: 'Distance:',
    metric_eta: 'ETA:',
    metric_tariff: 'Tariff:',
    estimated_price: 'Estimated fare (base tariff)',
    btn_confirm: 'Confirm Booking',
    fleet_badge: 'VEHICLE CLASSES',
    fleet_title: 'Choose the right ride for your trip',
    fleet_sub: 'Economy, Comfort, and Premium options across Uzbekistan.',
    cargo_badge: '1053 CARGO & LUGGAGE',
    cargo_title: '8 cargo & baggage delivery services',
    cargo_sub: 'Estimate fares based on service type, weight, and cargo volume.',
    regions_badge: 'NATIONWIDE COVERAGE',
    regions_title: 'All 12 Regions of Uzbekistan + Tashkent City',
    regions_sub: 'Select any region to view cities, local routes, and intercity booking.',
    loyalty_badge: 'BONUSES & DISCOUNTS',
    loyalty_title: '20+ orders — ongoing discount tiers',
    loyalty_sub: 'Your order count persists and automatically applies tier discounts.',
    about_badge: 'PLATFORM & INFO',
    about_title: 'About 1053 TAXI',
    about_sub: 'Safety standards, driver onboarding, partnerships, mobile app, and FAQs.',
    cabinet_title: 'Personal Cabinet',
    cab_profile: 'Profile',
    cab_active: 'Active Orders',
    cab_history: 'History',
    cab_bonuses: 'Bonuses',
    cab_favs: 'Saved Places'
  }
};

// Default persistent state
function getDefaultState() {
  return {
    lang: 'uz',
    theme: 'light',
    serviceMode: 'taxi',
    selectedClassId: 'economy',
    selectedCargoId: 'standard_baggage',
    selectedRegionId: 'tashkent_city',
    distanceKm: 15.0,
    durationMin: 28,
    pickup: { label: 'Toshkent, Amir Temur xiyoboni', lat: 41.3111, lng: 69.2797 },
    dropoff: { label: 'Toshkent xalqaro aeroporti', lat: 41.2579, lng: 69.2812 },
    profile: {
      name: 'Azizbek Karimov',
      phone: '+998 90 123 45 67',
      pay: 'card'
    },
    completedOrdersCount: 0,
    activeOrders: [],
    historyOrders: [],
    favorites: [
      { id: 'fav-1', label: 'Uy', address: 'Toshkent, Chilonzor 9-kvartal' },
      { id: 'fav-2', label: 'Ofis', address: 'Toshkent, Yunusobod 4-kvartal' }
    ]
  };
}

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    return { ...getDefaultState(), ...JSON.parse(raw) };
  } catch {
    return getDefaultState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function showToast(msg) {
  const container = document.getElementById('toastContainer');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3400);
}

function formatUZS(num) {
  return `${Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ${CONFIG.currency}`;
}

function getDiscountRate(completedCount) {
  if (completedCount >= 51) return 0.15;
  if (completedCount >= 31) return 0.10;
  if (completedCount >= 21) return 0.05;
  return 0;
}

function getTierLabel(completedCount) {
  if (completedCount >= 51) return 'VIP Klub (15%)';
  if (completedCount >= 31) return 'Doimiy mijoz (10%)';
  if (completedCount >= 21) return 'Faol mijoz (5%)';
  return 'Oddiy mijoz (0%)';
}

/* ==========================================================================
   THEME & LANGUAGE
   ========================================================================== */
function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  const icon = document.getElementById('themeIcon');
  if (icon) icon.textContent = state.theme === 'dark' ? '☀️' : '🌙';
}

function applyLanguage() {
  document.documentElement.lang = state.lang;
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === state.lang);
  });
  const dict = I18N[state.lang] || I18N.uz;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });
  renderFleet();
  renderCargo();
  renderRegionDetail();
  updateFareDisplay();
  updateLoyaltyUI();
}

/* ==========================================================================
   HERO CAROUSEL
   ========================================================================== */
let slideIndex = 0;
let carouselTimer = null;

function initCarousel() {
  const slides = document.querySelectorAll('.carousel-slide');
  const dotsWrap = document.getElementById('carouselDots');
  if (!slides.length || !dotsWrap) return;

  dotsWrap.innerHTML = '';
  slides.forEach((_, idx) => {
    const dot = document.createElement('button');
    dot.className = 'carousel-dot' + (idx === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Slide ${idx + 1}`);
    dot.addEventListener('click', () => goToSlide(idx));
    dotsWrap.appendChild(dot);
  });

  document.getElementById('prevSlide')?.addEventListener('click', () => {
    goToSlide((slideIndex - 1 + slides.length) % slides.length);
  });
  document.getElementById('nextSlide')?.addEventListener('click', () => {
    goToSlide((slideIndex + 1) % slides.length);
  });

  startAutoSlide();
}

function goToSlide(idx) {
  const slides = document.querySelectorAll('.carousel-slide');
  const dots = document.querySelectorAll('.carousel-dot');
  slideIndex = idx;
  slides.forEach((s, i) => s.classList.toggle('active', i === idx));
  dots.forEach((d, i) => d.classList.toggle('active', i === idx));
  startAutoSlide();
}

function startAutoSlide() {
  clearInterval(carouselTimer);
  const total = document.querySelectorAll('.carousel-slide').length;
  carouselTimer = setInterval(() => {
    goToSlide((slideIndex + 1) % total);
  }, 5500);
}

/* ==========================================================================
   LEAFLET MAP + NOMINATIM + OSRM ROUTING
   ========================================================================== */
let map = null;
let markerA = null;
let markerB = null;
let driverMarker = null;
let routeLine = null;
let clickPickMode = 'auto'; // 'auto' | 'A' | 'B'

function initMap() {
  if (typeof L === 'undefined') return;
  map = L.map('map').setView([41.2995, 69.2401], 6);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  if (state.pickup) setPoint('A', state.pickup.lat, state.pickup.lng, state.pickup.label, false);
  if (state.dropoff) setPoint('B', state.dropoff.lat, state.dropoff.lng, state.dropoff.label, true);

  map.on('click', async (e) => {
    const { lat, lng } = e.latlng;
    const addr = await reverseGeocode(lat, lng);
    if (clickPickMode === 'A' || (clickPickMode === 'auto' && !markerA)) {
      setPoint('A', lat, lng, addr, true);
      if (clickPickMode === 'A') clickPickMode = 'auto';
    } else {
      setPoint('B', lat, lng, addr, true);
      if (clickPickMode === 'B') clickPickMode = 'auto';
    }
    updateMapHint();
  });

  document.getElementById('pickAOnMap')?.addEventListener('click', () => {
    clickPickMode = 'A';
    updateMapHint();
  });
  document.getElementById('pickBOnMap')?.addEventListener('click', () => {
    clickPickMode = 'B';
    updateMapHint();
  });
  document.getElementById('clearRouteBtn')?.addEventListener('click', clearRoute);
  document.getElementById('toggleDriverBtn')?.addEventListener('click', showNearbyDriver);
  document.getElementById('useMyLocation')?.addEventListener('click', useCurrentGPS);
}

function updateMapHint() {
  const hint = document.getElementById('mapHintText');
  if (!hint) return;
  if (clickPickMode === 'A') hint.textContent = 'Xaritadan A (jo‘nash) nuqtani bosing...';
  else if (clickPickMode === 'B') hint.textContent = 'Xaritadan B (borish) nuqtani bosing...';
  else hint.textContent = 'Xaritaga bosib A yoki B nuqtani belgilashingiz mumkin';
}

function setPoint(type, lat, lng, label, calcRoute = true) {
  const icon = L.divIcon({
    className: 'custom-pin',
    html: `<div style="background:${type === 'A' ? '#16a34a' : '#dc2626'};color:#fff;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-weight:800;border:2px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.35)">${type}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14]
  });

  if (type === 'A') {
    if (markerA) map.removeLayer(markerA);
    markerA = L.marker([lat, lng], { icon, draggable: true }).addTo(map).bindPopup(`A: ${label}`);
    markerA.on('dragend', async () => {
      const pos = markerA.getLatLng();
      const rev = await reverseGeocode(pos.lat, pos.lng);
      state.pickup = { label: rev, lat: pos.lat, lng: pos.lng };
      document.getElementById('pickupInput').value = rev;
      saveState();
      computeRoute();
    });
    state.pickup = { label, lat, lng };
    document.getElementById('pickupInput').value = label;
  } else {
    if (markerB) map.removeLayer(markerB);
    markerB = L.marker([lat, lng], { icon, draggable: true }).addTo(map).bindPopup(`B: ${label}`);
    markerB.on('dragend', async () => {
      const pos = markerB.getLatLng();
      const rev = await reverseGeocode(pos.lat, pos.lng);
      state.dropoff = { label: rev, lat: pos.lat, lng: pos.lng };
      document.getElementById('dropoffInput').value = rev;
      saveState();
      computeRoute();
    });
    state.dropoff = { label, lat, lng };
    document.getElementById('dropoffInput').value = label;
  }

  saveState();
  if (calcRoute && markerA && markerB) computeRoute();
}

function clearRoute() {
  if (markerA) { map.removeLayer(markerA); markerA = null; }
  if (markerB) { map.removeLayer(markerB); markerB = null; }
  if (routeLine) { map.removeLayer(routeLine); routeLine = null; }
  state.pickup = null;
  state.dropoff = null;
  document.getElementById('pickupInput').value = '';
  document.getElementById('dropoffInput').value = '';
  saveState();
  showToast('Xarita nuqtalari tozalandi');
}

function showNearbyDriver() {
  if (!map) return;
  const center = markerA ? markerA.getLatLng() : map.getCenter();
  const dLat = center.lat + 0.008;
  const dLng = center.lng + 0.009;
  if (driverMarker) map.removeLayer(driverMarker);
  driverMarker = L.marker([dLat, dLng]).addTo(map).bindPopup('1053 Haydovchi • ~3 min masofada').openPopup();
  map.panTo([dLat, dLng]);
  showToast('Yaqin atrofdagi haydovchi xaritada ko‘rsatildi');
}

function useCurrentGPS() {
  if (!navigator.geolocation) {
    showToast('Brauzer GPS ni qo‘llab-quvvatlamaydi');
    return;
  }
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const { latitude, longitude } = pos.coords;
      const addr = await reverseGeocode(latitude, longitude);
      setPoint('A', latitude, longitude, addr, true);
      map.setView([latitude, longitude], 13);
      showToast('Joriy GPS joylashuvingiz A nuqta sifatida belgilandi');
    },
    () => showToast('GPS ruxsati berilmadi')
  );
}

async function reverseGeocode(lat, lng) {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=${state.lang}`;
    const res = await fetch(url);
    const data = await res.json();
    return data.display_name ? data.display_name.split(',').slice(0, 3).join(', ') : `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  } catch {
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  }
}

async function searchPlaces(query) {
  const q = query.trim();
  if (q.length < 2) return [];
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=uz&q=${encodeURIComponent(q)}&limit=5&accept-language=${state.lang}`;
    const res = await fetch(url);
    return await res.json();
  } catch {
    return [];
  }
}

function bindAutocomplete(inputId, listId, pointType) {
  const input = document.getElementById(inputId);
  const list = document.getElementById(listId);
  let debounceTimer = null;

  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    const q = input.value.trim();
    if (q.length < 2) {
      list.classList.remove('show');
      return;
    }
    debounceTimer = setTimeout(async () => {
      const results = await searchPlaces(q);
      list.innerHTML = '';
      if (!results.length) {
        list.classList.remove('show');
        return;
      }
      results.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item.display_name;
        li.addEventListener('click', () => {
          const lat = parseFloat(item.lat);
          const lon = parseFloat(item.lon);
          setPoint(pointType, lat, lon, item.display_name.split(',').slice(0, 3).join(', '), true);
          map?.setView([lat, lon], 12);
          list.classList.remove('show');
        });
        list.appendChild(li);
      });
      list.classList.add('show');
    }, 320);
  });

  document.addEventListener('click', (e) => {
    if (!input.contains(e.target) && !list.contains(e.target)) {
      list.classList.remove('show');
    }
  });
}

async function computeRoute() {
  if (!state.pickup || !state.dropoff) return;
  const { lat: lat1, lng: lon1 } = state.pickup;
  const { lat: lat2, lng: lon2 } = state.dropoff;

  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${lon1},${lat1};${lon2},${lat2}?overview=full&geometries=geojson`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.routes && data.routes.length) {
      const route = data.routes[0];
      state.distanceKm = +(route.distance / 1000).toFixed(1);
      state.durationMin = Math.max(1, Math.round(route.duration / 60));

      if (routeLine) map.removeLayer(routeLine);
      const coords = route.geometry.coordinates.map(c => [c[1], c[0]]);
      routeLine = L.polyline(coords, { color: '#F5A623', weight: 5, opacity: 0.9 }).addTo(map);
      map.fitBounds(routeLine.getBounds(), { padding: [30, 30] });
    } else {
      fallbackHaversine(lat1, lon1, lat2, lon2);
    }
  } catch {
    fallbackHaversine(lat1, lon1, lat2, lon2);
  }

  saveState();
  updateFareDisplay();
}

function fallbackHaversine(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  const km = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 1.25;
  state.distanceKm = +Math.max(1, km).toFixed(1);
  state.durationMin = Math.max(5, Math.round(state.distanceKm * 1.8));
}

/* ==========================================================================
   FARE & CARGO CALCULATOR
   ========================================================================== */
function calculateCurrentFare() {
  const extraKey = document.getElementById('extraServiceSelect')?.value || 'none';
  const extraCost = CONFIG.extraPrices[extraKey] || 0;
  let rawTotal = 0;
  let tariffLabel = '';

  if (state.serviceMode === 'taxi') {
    const cls = CONFIG.taxiClasses.find(c => c.id === state.selectedClassId) || CONFIG.taxiClasses[0];
    rawTotal = cls.baseFare + cls.perKm * state.distanceKm + extraCost;
    tariffLabel = cls.name;
  } else {
    const cargoId = document.getElementById('bookingCargoType')?.value || state.selectedCargoId;
    const cargo = CONFIG.cargoServices.find(c => c.id === cargoId) || CONFIG.cargoServices[0];
    const weight = Math.max(1, Number(document.getElementById('cargoWeightInput')?.value || 25));
    const volKey = document.getElementById('cargoVolumeSelect')?.value || 'small';
    const volMult = CONFIG.volumeMultipliers[volKey] || 1;
    const weightSurcharge = weight > 20 ? (weight - 20) * 600 : 0;
    rawTotal = (cargo.basePrice + cargo.perKm * state.distanceKm + weightSurcharge) * volMult + extraCost;
    tariffLabel = cargo.name;
  }

  const discountRate = getDiscountRate(state.completedOrdersCount);
  const discountAmount = rawTotal * discountRate;
  const finalTotal = Math.max(5000, rawTotal - discountAmount);

  return { rawTotal, discountRate, discountAmount, finalTotal, tariffLabel };
}

function updateFareDisplay() {
  const { discountRate, discountAmount, finalTotal, tariffLabel } = calculateCurrentFare();
  document.getElementById('distanceVal').textContent = `${state.distanceKm} km`;
  document.getElementById('durationVal').textContent = `~${state.durationMin} min`;
  document.getElementById('selectedTariffName').textContent = tariffLabel;
  document.getElementById('totalPriceVal').textContent = formatUZS(finalTotal);

  const discEl = document.getElementById('discountInfoText');
  if (discountRate > 0) {
    discEl.textContent = `Bonus chegirma (${Math.round(discountRate * 100)}%): -${formatUZS(discountAmount)}`;
  } else {
    discEl.textContent = '';
  }

  // Cargo bar calculator
  const cargo = CONFIG.cargoServices.find(c => c.id === state.selectedCargoId) || CONFIG.cargoServices[0];
  const weight = Math.max(1, Number(document.getElementById('cargoWeightInput')?.value || 25));
  const volKey = document.getElementById('cargoVolumeSelect')?.value || 'small';
  const volMult = CONFIG.volumeMultipliers[volKey] || 1;
  const weightExtra = weight > 20 ? (weight - 20) * 600 : 0;
  const cargoEstimate = (cargo.basePrice + cargo.perKm * state.distanceKm + weightExtra) * volMult;
  const calcOut = document.getElementById('cargoCalcPrice');
  if (calcOut) calcOut.textContent = `${formatUZS(cargoEstimate)} (${cargo.name})`;
}

/* ==========================================================================
   RENDER FLEET, CARGO, REGIONS & EXTRA TABS
   ========================================================================== */
function renderFleet() {
  const grid = document.getElementById('fleetGrid');
  if (!grid) return;
  grid.innerHTML = CONFIG.taxiClasses.map(car => {
    const selected = car.id === state.selectedClassId;
    return `
      <div class="card fleet-card ${selected ? 'selected' : ''}">
        <img src="${car.img}" alt="${car.name}" class="fleet-img" loading="lazy" />
        <div class="fleet-body">
          <div class="fleet-top">
            <h3 class="italic-title">${car.name}</h3>
            <span class="class-pill">${car.seats} o‘rin</span>
          </div>
          <strong>${car.model}</strong>
          <p class="fleet-desc">${car.desc}</p>
          <div class="fleet-meta">
            <span>Boshlang‘ich: <strong>${formatUZS(car.baseFare)}</strong></span>
            <span>1 km: <strong>${formatUZS(car.perKm)}</strong></span>
          </div>
          <button type="button" class="btn-primary" onclick="selectFleetClass('${car.id}')">
            ${selected ? 'Tanlangan ✓' : 'Tanlash'}
          </button>
        </div>
      </div>
    `;
  }).join('');
}

window.selectFleetClass = function (id) {
  state.selectedClassId = id;
  state.serviceMode = 'taxi';
  saveState();
  syncServiceTabs();
  renderFleet();
  updateFareDisplay();
  document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
  showToast('Avtomobil sinfi tanlandi');
};

function renderCargo() {
  const grid = document.getElementById('cargoGrid');
  const select = document.getElementById('bookingCargoType');
  if (!grid || !select) return;

  select.innerHTML = CONFIG.cargoServices.map(c =>
    `<option value="${c.id}" ${c.id === state.selectedCargoId ? 'selected' : ''}>${c.name}</option>`
  ).join('');

  grid.innerHTML = CONFIG.cargoServices.map(c => {
    const selected = c.id === state.selectedCargoId;
    return `
      <div class="card cargo-card ${selected ? 'selected' : ''}">
        <img src="${c.img}" alt="${c.name}" class="cargo-img" loading="lazy" />
        <div class="cargo-body">
          <h4>${c.name}</h4>
          <p>${c.desc}</p>
          <div class="cargo-price">dan ${formatUZS(c.basePrice)}</div>
          <button type="button" class="btn-outline" style="color:var(--text);border-color:var(--border)" onclick="selectCargoService('${c.id}')">
            ${selected ? 'Tanlangan ✓' : 'Buyurtma qilish'}
          </button>
        </div>
      </div>
    `;
  }).join('');
}

window.selectCargoService = function (id) {
  state.selectedCargoId = id;
  state.serviceMode = 'cargo';
  saveState();
  syncServiceTabs();
  renderCargo();
  updateFareDisplay();
  document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
  showToast('Yuk xizmati tanlandi');
};

function renderRegions() {
  const grid = document.getElementById('regionsGrid');
  if (!grid) return;
  grid.innerHTML = CONFIG.regions.map(r => {
    const active = r.id === state.selectedRegionId;
    return `
      <div class="card region-card ${active ? 'active-region' : ''}" onclick="selectRegion('${r.id}')">
        <img src="${r.img}" alt="${r.name}" loading="lazy" />
        <div class="region-card-body">
          <h4>${r.name}</h4>
          <span>${r.cities.slice(0, 3).join(', ')}</span>
        </div>
      </div>
    `;
  }).join('');
}

function renderRegionDetail() {
  const box = document.getElementById('regionDetailBox');
  if (!box) return;
  const r = CONFIG.regions.find(item => item.id === state.selectedRegionId) || CONFIG.regions[0];
  box.innerHTML = `
    <div class="region-detail-inner">
      <img src="${r.img}" alt="${r.name}" class="region-detail-img" />
      <div>
        <span class="hero-tag">XIZMAT MAVJUD • SHAHARLARARO QATNOV BOR</span>
        <h3 class="italic-title" style="font-size:1.6rem;margin-bottom:6px">${r.name}</h3>
        <p style="color:#cbd5e1;font-size:0.92rem"><strong>Asosiy shaharlar:</strong> ${r.cities.join(', ')}</p>
        <p style="color:#cbd5e1;font-size:0.92rem;margin-top:4px"><strong>Hudud ichidagi yo‘nalishlar:</strong> ${r.intraRoutes.join(' • ')}</p>
        <div class="region-detail-meta">
          <span>📍 Koordinata: ${r.coords[0].toFixed(2)}, ${r.coords[1].toFixed(2)}</span>
          <span>🛣️ Boshqa viloyatlarga chiqish: Faol</span>
        </div>
        <button type="button" class="btn-primary" onclick="bookIntercityToRegion('${r.id}')">
          ${r.name}ga buyurtma berish
        </button>
      </div>
    </div>
  `;
}

window.selectRegion = function (id) {
  state.selectedRegionId = id;
  saveState();
  renderRegions();
  renderRegionDetail();
  const r = CONFIG.regions.find(item => item.id === id);
  if (r && map) map.setView(r.coords, 8);
};

window.bookIntercityToRegion = function (id) {
  const r = CONFIG.regions.find(item => item.id === id);
  if (!r) return;
  if (!state.pickup) {
    setPoint('A', 41.2995, 69.2401, 'Toshkent markazi', false);
  }
  setPoint('B', r.coords[0], r.coords[1], `${r.name} (${r.cities[0]})`, true);
  document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
  showToast(`${r.name} yo‘nalishi xaritaga yuklandi`);
};

/* ==========================================================================
   INFO TABS, FAQ & REVIEWS
   ========================================================================== */
const INFO_TEXTS = {
  about_tab: '<h4>1053 TAXI — Milliy transport va logistika platformasi</h4><p>Biz O‘zbekistonning barcha 12 ta viloyati va Toshkent shahrida yo‘lovchi tashish, shaharlararo qatnovlar hamda tezkor yuk/bagaj yetkazib berish xizmatlarini birlashtiramiz.</p>',
  drivers_tab: '<h4>Haydovchilar uchun qulay shartlar</h4><p>Erkin ish grafigi, shaffof tariflar, shaharlararo va yuk buyurtmalari oqimi hamda 24/7 dispetcherlik qo‘llab-quvvatlovi.</p>',
  partners_tab: '<h4>Korporativ va biznes hamkorlik</h4><p>Kompaniyalar, mehmonxonalar, klinikalar va logistika markazlari uchun korporativ hisob-faktura va xodimlar qatnovini boshqarish imkoniyati.</p>',
  safety_tab: '<h4>Xavfsizlik standartlari</h4><p>Haydovchilar hujjat tekshiruvidan o‘tadi, safar marshruti xaritada kuzatiladi va har bir mijoz buyurtma tafsilotlarini kabinetda ko‘ra oladi.</p>',
  app_tab: '<h4>1053 TAXI Mobil Ilova</h4><p>Tezkor buyurtma, sevimli manzillar, bonus ballar va push-bildirishnomalar yaqin orada iOS va Android platformalarida kengaytirilgan formatda taqdim etiladi.</p>'
};

const FAQ_ITEMS = [
  { q: 'Buyurtma narxi qanday hisoblanadi?', a: 'Masofa (km), tanlangan avtomobil yoki yuk turi, qo‘shimcha xizmatlar va sodiqlik chegirmasi asosida avtomatik hisoblanadi.' },
  { q: '20 tadan ortiq buyurtmada qanday chegirmalar bor?', a: '21–30 buyurtmada 5%, 31–50 buyurtmada 10%, 51 va undan yuqori buyurtmalarda esa 15% chegirma qo‘llaniladi.' },
  { q: 'Viloyatlararo taksi va yuk tashish bormi?', a: 'Ha, O‘zbekistonning barcha 12 viloyati va Toshkent shahri bo‘ylab shaharlararo qatnovlar mavjud.' }
];

const REVIEWS_ITEMS = [
  { author: 'Dilshod R. • Toshkent', rating: '★★★★★', text: 'Toshkentdan Samarqandga Komfort sinfda juda qulay bordik. Narx oldindan aniq ko‘rindi.' },
  { author: 'Madina T. • Namangan', rating: '★★★★★', text: 'Uy jihozlarini ehtiyotkorlik bilan yetkazib berishdi. Xizmatdan mamnunman.' },
  { author: 'Sardor K. • Buxoro', rating: '★★★★☆', text: 'Xaritadan nuqta tanlash juda qulay ekan, vaqtni tejaydi.' }
];

function initExtraSections() {
  const contentBox = document.getElementById('infoTabContent');
  const tabs = document.querySelectorAll('.info-tab');
  if (contentBox) contentBox.innerHTML = INFO_TEXTS.about_tab;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      contentBox.innerHTML = INFO_TEXTS[tab.dataset.tab] || INFO_TEXTS.about_tab;
    });
  });

  const faqList = document.getElementById('faqList');
  if (faqList) {
    faqList.innerHTML = FAQ_ITEMS.map(item => `
      <div class="faq-item">
        <div class="faq-q">${item.q}</div>
        <div class="faq-a">${item.a}</div>
      </div>
    `).join('');
  }

  const revList = document.getElementById('reviewsList');
  if (revList) {
    revList.innerHTML = REVIEWS_ITEMS.map(r => `
      <div class="review-card">
        <div class="review-head"><span>${r.author}</span><span>${r.rating}</span></div>
        <p>${r.text}</p>
      </div>
    `).join('');
  }
}

/* ==========================================================================
   ORDERS, LOYALTY & PERSONAL CABINET
   ========================================================================== */
function updateLoyaltyUI() {
  const count = state.completedOrdersCount;
  const tier = getTierLabel(count);
  const statusEl = document.getElementById('loyaltyCurrentStatus');
  const barEl = document.getElementById('loyaltyProgressBar');

  if (statusEl) {
    statusEl.textContent = `Sizning yakunlangan buyurtmalaringiz: ${count} ta • Daraja: ${tier}`;
  }
  if (barEl) {
    const pct = Math.min(100, Math.round((count / 51) * 100));
    barEl.style.width = `${pct}%`;
  }
}

function renderCabinet() {
  document.getElementById('profName').value = state.profile.name || '';
  document.getElementById('profPhone').value = state.profile.phone || '';
  document.getElementById('profLang').value = state.lang;
  document.getElementById('profPay').value = state.profile.pay || 'card';

  const activeList = document.getElementById('activeOrdersList');
  if (activeList) {
    activeList.innerHTML = state.activeOrders.length
      ? state.activeOrders.map(o => `
          <div class="order-item">
            <div>
              <strong>#${o.id} • ${o.tariff}</strong>
              <small>${o.from} → ${o.to} (${o.distanceKm} km)</small>
              <small>Narx: <strong>${formatUZS(o.price)}</strong> • Vaqt: ${o.timeText}</small>
            </div>
            <button type="button" class="btn-primary" onclick="completeOrder('${o.id}')">Safarni yakunlash</button>
          </div>
        `).join('')
      : '<p style="color:var(--text-muted)">Hozircha faol buyurtmalar yo‘q.</p>';
  }

  const histList = document.getElementById('historyOrdersList');
  if (histList) {
    histList.innerHTML = state.historyOrders.length
      ? state.historyOrders.map(o => `
          <div class="order-item">
            <div>
              <strong>#${o.id} • ${o.tariff}</strong>
              <small>${o.from} → ${o.to}</small>
            </div>
            <strong>${formatUZS(o.price)}</strong>
          </div>
        `).join('')
      : '<p style="color:var(--text-muted)">Buyurtmalar tarixi bo‘sh.</p>';
  }

  const bonusBox = document.getElementById('bonusesSummaryBox');
  if (bonusBox) {
    const rate = Math.round(getDiscountRate(state.completedOrdersCount) * 100);
    bonusBox.innerHTML = `
      <p>Jami bajarilgan buyurtmalar: <strong>${state.completedOrdersCount} ta</strong></p>
      <p>Joriy bonus darajasi: <strong>${getTierLabel(state.completedOrdersCount)}</strong></p>
      <p>Amaldagi chegirma: <strong>${rate}%</strong></p>
    `;
  }

  const favList = document.getElementById('favoritesList');
  if (favList) {
    favList.innerHTML = state.favorites.map(f => `
      <div class="fav-item">
        <div><strong>${f.label}:</strong> <span>${f.address}</span></div>
        <button type="button" class="btn-chip" onclick="useFavoriteAddress('${f.address.replace(/'/g, "\\'")}')">Jo‘nashga qo‘yish</button>
      </div>
    `).join('');
  }
}

window.completeOrder = function (orderId) {
  const idx = state.activeOrders.findIndex(o => o.id === orderId);
  if (idx === -1) return;
  const [finished] = state.activeOrders.splice(idx, 1);
  finished.status = 'completed';
  state.historyOrders.unshift(finished);
  state.completedOrdersCount += 1;
  saveState();
  updateLoyaltyUI();
  updateFareDisplay();
  renderCabinet();
  showToast(`Buyurtma #${orderId} yakunlandi! Jami: ${state.completedOrdersCount} ta`);
};

window.useFavoriteAddress = function (addr) {
  document.getElementById('pickupInput').value = addr;
  document.getElementById('cabinetModal').classList.remove('open');
  document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
  showToast('Sevimli manzil tanlandi');
};

function syncServiceTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.serviceMode === state.serviceMode);
  });
  const isCargo = state.serviceMode === 'cargo';
  document.getElementById('passengersGroup').style.display = isCargo ? 'none' : 'block';
  document.getElementById('cargoTypeBookingGroup').style.display = isCargo ? 'block' : 'none';
}

/* ==========================================================================
   EVENT BINDINGS & INIT
   ========================================================================== */
function bindEvents() {
  // Language buttons
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.lang = btn.dataset.lang;
      saveState();
      applyLanguage();
    });
  });

  // Theme toggle
  document.getElementById('themeToggle')?.addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    saveState();
    applyTheme();
  });

  // Mobile menu
  const ham = document.getElementById('hamburgerBtn');
  const mobMenu = document.getElementById('mobileMenu');
  ham?.addEventListener('click', () => mobMenu.classList.toggle('open'));
  mobMenu?.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => mobMenu.classList.remove('open'));
  });

  // Service mode tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.serviceMode = btn.dataset.serviceMode;
      saveState();
      syncServiceTabs();
      updateFareDisplay();
    });
  });

  // Time pills
  document.querySelectorAll('input[name="timeMode"]').forEach(radio => {
    radio.addEventListener('change', () => {
      document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
      radio.closest('.pill')?.classList.add('active');
      document.getElementById('scheduleWrap').style.display = radio.value === 'later' ? 'block' : 'none';
    });
  });

  // Fare recalculation listeners
  ['extraServiceSelect', 'bookingCargoType', 'cargoWeightInput', 'cargoVolumeSelect'].forEach(id => {
    document.getElementById(id)?.addEventListener('change', updateFareDisplay);
    document.getElementById(id)?.addEventListener('input', updateFareDisplay);
  });

  // Autocomplete
  bindAutocomplete('pickupInput', 'pickupSuggestions', 'A');
  bindAutocomplete('dropoffInput', 'dropoffSuggestions', 'B');

  // Booking submit
  document.getElementById('bookingForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const from = document.getElementById('pickupInput').value.trim();
    const to = document.getElementById('dropoffInput').value.trim();
    if (!from || !to) {
      showToast('Iltimos, jo‘nash va borish manzilini kiriting');
      return;
    }

    const timeMode = document.querySelector('input[name="timeMode"]:checked')?.value || 'now';
    const schedVal = document.getElementById('scheduleTime').value;
    const timeText = timeMode === 'later' && schedVal ? schedVal.replace('T', ' ') : 'Hozir';
    const fare = calculateCurrentFare();

    const newOrder = {
      id: `1053-${Math.floor(1000 + Math.random() * 9000)}`,
      from,
      to,
      distanceKm: state.distanceKm,
      tariff: fare.tariffLabel,
      price: fare.finalTotal,
      timeText,
      note: document.getElementById('orderNote').value.trim(),
      status: 'active'
    };

    state.activeOrders.unshift(newOrder);
    saveState();
    renderCabinet();
    showToast(`Buyurtma #${newOrder.id} qabul qilindi! (${formatUZS(newOrder.price)})`);
  });

  // Cabinet modal
  const cabModal = document.getElementById('cabinetModal');
  const openCab = () => { renderCabinet(); cabModal.classList.add('open'); };
  document.getElementById('openCabinetBtn')?.addEventListener('click', openCab);
  document.getElementById('mobileCabinetBtn')?.addEventListener('click', openCab);
  document.getElementById('loyaltyCabinetBtn')?.addEventListener('click', openCab);
  document.getElementById('closeCabinetModal')?.addEventListener('click', () => cabModal.classList.remove('open'));
  cabModal?.addEventListener('click', (e) => { if (e.target === cabModal) cabModal.classList.remove('open'); });

  document.querySelectorAll('.cab-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.cab-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.cab-panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`cab-${tab.dataset.cab}`)?.classList.add('active');
    });
  });

  document.getElementById('profileForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    state.profile.name = document.getElementById('profName').value.trim();
    state.profile.phone = document.getElementById('profPhone').value.trim();
    state.profile.pay = document.getElementById('profPay').value;
    const chosenLang = document.getElementById('profLang').value;
    if (chosenLang !== state.lang) {
      state.lang = chosenLang;
      applyLanguage();
    }
    saveState();
    showToast('Profil ma’lumotlari saqlandi');
  });

  document.getElementById('favForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const label = document.getElementById('favLabelInput').value.trim();
    const address = document.getElementById('favAddressInput').value.trim();
    if (!label || !address) return;
    state.favorites.push({ id: `fav-${Date.now()}`, label, address });
    saveState();
    document.getElementById('favLabelInput').value = '';
    document.getElementById('favAddressInput').value = '';
    renderCabinet();
    showToast('Sevimli manzil qo‘shildi');
  });

  // Support modal
  const supModal = document.getElementById('supportModal');
  document.getElementById('openSupportModalBtn')?.addEventListener('click', () => supModal.classList.add('open'));
  document.getElementById('closeSupportModal')?.addEventListener('click', () => supModal.classList.remove('open'));
  supModal?.addEventListener('click', (e) => { if (e.target === supModal) supModal.classList.remove('open'); });
  document.getElementById('supportForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    supModal.classList.remove('open');
    e.target.reset();
    showToast('Murojaatingiz qabul qilindi. Tez orada bog‘lanamiz!');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  applyTheme();
  initCarousel();
  renderFleet();
  renderCargo();
  renderRegions();
  renderRegionDetail();
  initExtraSections();
  syncServiceTabs();
  applyLanguage();
  initMap();
  bindEvents();
});