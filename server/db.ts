import fs from 'node:fs';
import path from 'node:path';
import type {
  AuditLogEntry,
  Category,
  ContactMessage,
  Coupon,
  CustomerProfile,
  EmailNotificationLog,
  ExchangeRate,
  LegalPage,
  NewsletterSubscriber,
  Order,
  PaymentRecord,
  Product,
  RefundRecord,
  SavedAddress,
  ShippingZone,
  SiteSettings,
  SupportRequest,
  UserRecord,
} from '../shared/types.ts';

export interface DatabaseSchema {
  users: UserRecord[];
  customerProfiles: CustomerProfile[];
  addresses: SavedAddress[];
  categories: Category[];
  products: Product[];
  exchangeRates: ExchangeRate[];
  shippingZones: ShippingZone[];
  coupons: Coupon[];
  orders: Order[];
  payments: PaymentRecord[];
  refunds: RefundRecord[];
  legalPages: LegalPage[];
  siteSettings: SiteSettings;
  auditLogs: AuditLogEntry[];
  contactMessages: ContactMessage[];
  newsletterSubscribers: NewsletterSubscriber[];
  supportRequests: SupportRequest[];
  emailLogs: EmailNotificationLog[];
  adminClaimedHash: string | null;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'oroverde-db.json');

function createInitialData(): DatabaseSchema {
  const now = new Date().toISOString();

  const categories: Category[] = [
    {
      id: 'cat-ev',
      slug: 'extra-virgin',
      name: {
        fr: 'Huile d’Olive Vierge Extra',
        ar: 'زيت زيتون بكر ممتاز',
        en: 'Extra Virgin Olive Oil',
      },
      requiresCertification: false,
      sortOrder: 1,
    },
    {
      id: 'cat-v',
      slug: 'virgin',
      name: {
        fr: 'Huile d’Olive Vierge',
        ar: 'زيت زيتون بكر',
        en: 'Virgin Olive Oil',
      },
      requiresCertification: false,
      sortOrder: 2,
    },
    {
      id: 'cat-premium',
      slug: 'premium',
      name: {
        fr: 'Sélection Premium',
        ar: 'تشكيلة فاخرة',
        en: 'Premium Olive Oil',
      },
      requiresCertification: false,
      sortOrder: 3,
    },
    {
      id: 'cat-organic',
      slug: 'organic',
      name: {
        fr: 'Huile Biologique Certifiée',
        ar: 'زيت زيتون عضوي معتمد',
        en: 'Certified Organic Olive Oil',
      },
      requiresCertification: true,
      sortOrder: 4,
    },
    {
      id: 'cat-special',
      slug: 'special-editions',
      name: {
        fr: 'Éditions Spéciales',
        ar: 'إصدارات خاصة',
        en: 'Special Editions',
      },
      requiresCertification: false,
      sortOrder: 5,
    },
    {
      id: 'cat-gifts',
      slug: 'gift-boxes',
      name: {
        fr: 'Coffrets Cadeaux',
        ar: 'صناديق الهدايا',
        en: 'Gift Boxes',
      },
      requiresCertification: false,
      sortOrder: 6,
    },
  ];

  const products: Product[] = [
    {
      id: 'prod-cuvee-domaine',
      slug: 'cuvee-du-domaine-vierge-extra',
      categoryId: 'cat-ev',
      originRegion: {
        fr: 'Collines du Nord & Sahel Tunisien',
        ar: 'تلال الشمال والساحل التونسي',
        en: 'Northern Hills & Tunisian Sahel',
      },
      extractionMethod: {
        fr: 'Extraction à froid (< 24°C) dans les 6 heures suivant la récolte',
        ar: 'عصر على البارد (< 24°م) خلال 6 ساعات من القطف',
        en: 'Cold extraction (< 24°C) within 6 hours of harvest',
      },
      harvestSeason: '2025 / 2026',
      cultivar: 'Chetoui & Chemlali',
      acidityNote: 'Producteur : lot non certifié bio · fiche technique fournie sur demande',
      isCertifiedOrganic: false,
      organicCertReference: '',
      isFeatured: true,
      isBestSeller: true,
      isActive: true,
      allowedCountries: ['TN', 'CA', 'FR', 'US', 'GB', 'DE', 'IT', 'ES', 'BE', 'CH'],
      images: [
        '/src/assets/images/product_extra_virgin_1795829072143.jpg',
      ],
      translations: {
        fr: {
          name: 'Cuvée du Domaine — Vierge Extra',
          shortDescription: 'Assemblage équilibré d’olives cueillies à maturité optimale, fruité vert et finale poivrée.',
          fullDescription:
            'Pressée le jour même de la cueillette au moulin Oro Verde, notre Cuvée du Domaine révèle des arômes d’herbe fraîche, de feuille d’olivier et d’amande verte. Idéale à cru sur les grillades, salades et pains artisanaux.',
          tastingNotes: 'Artichaut frais, amande verte, poivre noir doux en fin de bouche.',
          technicalNotes: 'Extraction mécanique à deux phases sans solvant. Conserver à l’abri de la lumière et de la chaleur (14–20°C).',
        },
        ar: {
          name: 'إصدار الضيعة — زيت بكر ممتاز',
          shortDescription: 'مزيج متوازن من الزيتون المقطوف في ذروة نضجه، بنكهة عشبية خضراء ولمسة فلفل خفيفة.',
          fullDescription:
            'يُعصر في نفس يوم القطف داخل معصرة أوروفردي على البارد. يتميز بروائح الأعشاب الطازجة وأوراق الزيتون واللوز الأخضر، مثالي للتتبيل والسلطات والأطباق المتوسطية.',
          tastingNotes: 'خرشوف طازج، لوز أخضر، ونهاية فلفلية ناعمة.',
          technicalNotes: 'عصر ميكانيكي ثنائي الطور بدون مذيبات. يُحفظ بعيداً عن الضوء والحرارة.',
        },
        en: {
          name: 'Estate Cuvée — Extra Virgin',
          shortDescription: 'Balanced estate blend harvested at peak ripeness with green almond and gentle pepper finish.',
          fullDescription:
            'Cold-extracted on harvest day at the Oro Verde mill, our Estate Cuvée opens with fresh olive leaf, crushed herbs, and green almond. Crafted for finishing dishes, dressings, and artisanal bread.',
          tastingNotes: 'Fresh artichoke, green almond, subtle black pepper finish.',
          technicalNotes: 'Two-phase mechanical cold extraction. Store away from direct light between 14–20°C.',
        },
      },
      variants: [
        {
          id: 'var-cuvee-500',
          sku: 'OV-EV-500',
          volumeLabel: '500 ml',
          volumeMl: 500,
          weightGrams: 920,
          baseCurrency: 'EUR',
          basePriceMinor: 1850,
          stockQuantity: 120,
          lowStockThreshold: 15,
          isActive: true,
        },
        {
          id: 'var-cuvee-750',
          sku: 'OV-EV-750',
          volumeLabel: '750 ml',
          volumeMl: 750,
          weightGrams: 1340,
          baseCurrency: 'EUR',
          basePriceMinor: 2590,
          stockQuantity: 85,
          lowStockThreshold: 12,
          isActive: true,
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-recolte-precoce',
      slug: 'recolte-precoce-premiere-pression',
      categoryId: 'cat-premium',
      originRegion: {
        fr: 'Parcelle Haute — Terroir Calcaire',
        ar: 'القطع المرتفعة — تربة كلسية',
        en: 'Highland Limestone Grove',
      },
      extractionMethod: {
        fr: 'Première extraction à froid en micro-lots non filtrés par gravité',
        ar: 'عصرة أولى على البارد بكميات محدودة مع تصفية طبيعية',
        en: 'First cold extraction in small gravity-settled batches',
      },
      harvestSeason: 'Octobre 2025',
      cultivar: 'Chetoui Mono-Variétal',
      acidityNote: 'Récolte d’octobre · mise en bouteille numérotée au moulin',
      isCertifiedOrganic: false,
      organicCertReference: '',
      isFeatured: true,
      isBestSeller: true,
      isActive: true,
      allowedCountries: ['TN', 'CA', 'FR', 'US', 'GB', 'DE', 'IT', 'ES', 'BE', 'CH'],
      images: [
        '/src/assets/images/product_early_harvest_1795829071938.jpg',
      ],
      translations: {
        fr: {
          name: 'Récolte Précoce — Sélection Premium',
          shortDescription: 'Olives vertes cueillies tôt en octobre. Robe émeraude intense, caractère vif et végétal.',
          fullDescription:
            'Issue de parcelles sélectionnées au début de la campagne, la Récolte Précoce exige davantage d’olives par litre d’huile afin de concentrer fraîcheur, vivacité aromatique et amertume noble.',
          tastingNotes: 'Feuille de tomate, roquette sauvage, pointe d’agrume et ardence persistante.',
          technicalNotes: 'Flacon en grès opaque protégeant intégralement l’huile de l’oxydation lumineuse.',
        },
        ar: {
          name: 'قطفة مبكرة — التشكيلة الفاخرة',
          shortDescription: 'زيتون أخضر مقطوف مبكراً في أكتوبر، بلون زمردي عميق وطابع نباتي قوي.',
          fullDescription:
            'يُنتج من بساتين مختارة في بداية الموسم، حيث تتطلب القطفة المبكرة كمية أكبر من الزيتون لإنتاج كل لتر من أجل تركيز النضارة والنكهة العطرية الأصيلة.',
          tastingNotes: 'أوراق الطماطم، جرجير بري، لمحة حمضيات وحرارة خفيفة.',
          technicalNotes: 'قارورة خزفية داكنة تحمي الزيت بالكامل من الضوء والأكسدة.',
        },
        en: {
          name: 'Early Harvest — Premium Selection',
          shortDescription: 'Green olives hand-picked in early October. Vivid emerald hue and assertive herbaceous character.',
          fullDescription:
            'Crafted from early-season highland plots, Early Harvest requires a higher ratio of green fruit per liter to concentrate fresh botanical aromatics and crisp Mediterranean structure.',
          tastingNotes: 'Tomato leaf, wild arugula, subtle citrus zest, lingering peppery warmth.',
          technicalNotes: 'Opaque ceramic vessel shields delicate aromatics from light exposure.',
        },
      },
      variants: [
        {
          id: 'var-precoce-500',
          sku: 'OV-PR-500',
          volumeLabel: '500 ml (Céramique)',
          volumeMl: 500,
          weightGrams: 1080,
          baseCurrency: 'EUR',
          basePriceMinor: 2900,
          stockQuantity: 48,
          lowStockThreshold: 10,
          isActive: true,
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-coffret-degustation',
      slug: 'coffret-degustation-trio-huilerie',
      categoryId: 'cat-gifts',
      originRegion: {
        fr: 'Moulin Oro Verde — Trois Terroirs',
        ar: 'معصرة أوروفردي — ثلاثة بساتين',
        en: 'Oro Verde Mill — Three Groves',
      },
      extractionMethod: {
        fr: 'Extraction mécanique à froid',
        ar: 'عصر ميكانيكي على البارد',
        en: 'Mechanical cold extraction',
      },
      harvestSeason: '2025 / 2026',
      cultivar: 'Chetoui, Chemlali & Koroneiki',
      acidityNote: 'Coffret de présentation rigide 3 × 250 ml',
      isCertifiedOrganic: false,
      organicCertReference: '',
      isFeatured: true,
      isBestSeller: false,
      isActive: true,
      allowedCountries: ['TN', 'CA', 'FR', 'US', 'GB', 'DE', 'BE', 'CH'],
      images: [
        '/src/assets/images/product_gift_coffret_1795829072940.jpg',
      ],
      translations: {
        fr: {
          name: 'Coffret Dégustation — Trio de l’Huilerie',
          shortDescription: 'Trois flacons de 250 ml pour explorer l’intensité fruité doux, équilibré et intense.',
          fullDescription:
            'Présenté dans un écrin rigide vert forêt et ivoire, ce coffret réunit trois profils d’huile d’olive de notre moulin : Fruité Doux, Fruité Équilibré et Récolte Intense.',
          tastingNotes: 'De l’amande douce florale aux notes herbacées vives.',
          technicalNotes: '3 bouteilles en verre foncé de 250 ml avec bec verseur intégré.',
        },
        ar: {
          name: 'صندوق التذوق — ثلاثية المعصرة',
          shortDescription: 'ثلاث قوارير سعة 250 مل لاستكشاف النكهة الناعمة والمتوازنة والقوية.',
          fullDescription:
            'يأتي في علبة فاخرة باللون الأخضر الداكن والعاجي، يجمع بين ثلاثة مستويات من زيت الزيتون المنتج في معصرتنا لتجربة تذوق متكاملة أو للإهداء.',
          tastingNotes: 'تدرج من اللوز الحلو الناعم إلى النكهة العشبية المركزة.',
          technicalNotes: '3 زجاجات داكنة بسعة 250 مل لكل منها.',
        },
        en: {
          name: 'Tasting Gift Box — Mill Trio',
          shortDescription: 'Three 250 ml dark glass bottles showcasing delicate, balanced, and robust profiles.',
          fullDescription:
            'Housed in a linen-wrapped forest green and ivory presentation box, this tasting flight pairs three distinct pressings from our mill: Delicate Harvest, Estate Balance, and Robust Selection.',
          tastingNotes: 'Progresses from sweet almond blossom to bold green peppercorn.',
          technicalNotes: 'Includes 3 × 250 ml dark glass bottles with integrated pour spouts.',
        },
      },
      variants: [
        {
          id: 'var-coffret-750',
          sku: 'OV-GF-3X250',
          volumeLabel: '3 × 250 ml',
          volumeMl: 750,
          weightGrams: 1650,
          baseCurrency: 'EUR',
          basePriceMinor: 4200,
          stockQuantity: 36,
          lowStockThreshold: 8,
          isActive: true,
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-reserve-tradition',
      slug: 'reserve-tradition-huile-vierge',
      categoryId: 'cat-v',
      originRegion: {
        fr: 'Verger Familial du Sahel',
        ar: 'بستان العائلة في الساحل',
        en: 'Family Sahel Groves',
      },
      extractionMethod: {
        fr: 'Extraction à froid traditionnelle continue',
        ar: 'عصر تقليدي مستمر على البارد',
        en: 'Continuous cold mechanical extraction',
      },
      harvestSeason: 'Décembre 2025',
      cultivar: 'Chemlali',
      acidityNote: 'Idéale pour la cuisine quotidienne et les cuissons douces',
      isCertifiedOrganic: false,
      organicCertReference: '',
      isFeatured: false,
      isBestSeller: true,
      isActive: true,
      allowedCountries: ['TN', 'CA', 'FR', 'US', 'GB', 'DE', 'IT', 'ES', 'BE', 'CH'],
      images: [
        '/src/assets/images/product_virgin_reserve_1795829072766.jpg',
      ],
      translations: {
        fr: {
          name: 'Réserve Tradition — Huile d’Olive Vierge',
          shortDescription: 'Douce et dorée, pressée à partir d’olives mûres d’hiver pour la cuisine méditerranéenne.',
          fullDescription:
            'Récoltée plus tard dans la saison pour offrir une rondeur naturelle et une amertume très modérée, la Réserve Tradition accompagne à merveille les cuissons lentes, rôtis et pâtisseries à l’huile d’olive.',
          tastingNotes: 'Noisette mûre, pomme dorée, texture veloutée.',
          technicalNotes: 'Bouchon en liège naturel avec scellé de protection.',
        },
        ar: {
          name: 'زيت زيتون بكر — وصفة التراث',
          shortDescription: 'زيت ذهبي ناعم معصور من زيتون الشتاء الناضج للطبخ اليومي والأطباق التقليدية.',
          fullDescription:
            'يُقطف في نهاية الموسم لمنح قوام ناعم ومرارة منخفضة جداً، مما يجعله مناسباً للطهي الهادئ والفرن والحلويات التقليدية بزيت الزيتون.',
          tastingNotes: 'بندق ناضج، تفاح ذهبي، وقوام مخملي ناعم.',
          technicalNotes: 'سدادة فلين طبيعية مع ختم حماية.',
        },
        en: {
          name: 'Heritage Reserve — Virgin Olive Oil',
          shortDescription: 'Smooth golden pressing from late-winter olives crafted for everyday Mediterranean cooking.',
          fullDescription:
            'Harvested later in winter for natural roundness and gentle warmth, Heritage Reserve is tailored for roasting, sautéing, and traditional olive oil baking.',
          tastingNotes: 'Toasted hazelnut, golden apple, velvety mouthfeel.',
          technicalNotes: 'Natural cork closure with tamper-evident seal.',
        },
      },
      variants: [
        {
          id: 'var-tradition-750',
          sku: 'OV-VR-750',
          volumeLabel: '750 ml',
          volumeMl: 750,
          weightGrams: 1320,
          baseCurrency: 'EUR',
          basePriceMinor: 1690,
          stockQuantity: 95,
          lowStockThreshold: 15,
          isActive: true,
        },
        {
          id: 'var-tradition-1000',
          sku: 'OV-VR-1000',
          volumeLabel: '1 Litre',
          volumeMl: 1000,
          weightGrams: 1680,
          baseCurrency: 'EUR',
          basePriceMinor: 2150,
          stockQuantity: 64,
          lowStockThreshold: 10,
          isActive: true,
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-edition-meule',
      slug: 'edition-speciale-pierre-de-meule',
      categoryId: 'cat-special',
      originRegion: {
        fr: 'Vieux Oliviers Centenaires',
        ar: 'أشجار الزيتون المعمرة',
        en: 'Centennial Olive Trees',
      },
      extractionMethod: {
        fr: 'Broyage lent à la meule de granit et extraction à froid',
        ar: 'طحن بطيء برحى الغرانيت وعصر على البارد',
        en: 'Slow granite millstone crushing & cold extraction',
      },
      harvestSeason: 'Novembre 2025',
      cultivar: 'Chetoui Ancestral',
      acidityNote: 'Édition limitée de fin d’automne · stock saisonnier',
      isCertifiedOrganic: false,
      organicCertReference: '',
      isFeatured: false,
      isBestSeller: false,
      isActive: true,
      allowedCountries: ['TN', 'CA', 'FR', 'US', 'GB'],
      images: [
        '/src/assets/images/product_special_centennial_1795874816906.jpg',
      ],
      translations: {
        fr: {
          name: 'Édition Spéciale — Oliviers Centenaires',
          shortDescription: 'Micro-cuvée issue d’arbres anciens cultivés en sec, broyée lentement sur pierre.',
          fullDescription:
            'Chaque automne, les olives de nos parcelles centenaires non irriguées sont récoltées à la main et pressées en série limitée. Une huile structurée et généreuse réservée aux grandes tables.',
          tastingNotes: 'Noix fraîche, figuier, épices douces et longueur remarquable.',
          technicalNotes: 'Disponible en quantité limitée jusqu’à épuisement de la récolte annuelle.',
        },
        ar: {
          name: 'إصدار خاص — أشجار الزيتون المعمرة',
          shortDescription: 'إنتاج محدود من أشجار زيتون بعلية معمرة مطحونة ببطء على رحى الحجر.',
          fullDescription:
            'في كل خريف، تُقطف ثمار بساتيننا المعمرة غير المروية يدوياً وتُعصر بكميات محدودة لإنتاج زيت غني ومتماسك مخصص لأرقى الموائد.',
          tastingNotes: 'جوز طازج، أوراق التين، توابل دافئة وثبات طويل.',
          technicalNotes: 'متوفر بكمية موسمية محدودة حتى نفاد المخزون.',
        },
        en: {
          name: 'Special Edition — Centennial Groves',
          shortDescription: 'Small-batch pressing from rain-fed heritage trees, slowly crushed on granite.',
          fullDescription:
            'Each autumn, olives from our dry-farmed centennial plots are hand-harvested and pressed in limited runs, delivering deep complexity and structure for table finishing.',
          tastingNotes: 'Fresh walnut, fig leaf, warm Mediterranean spice.',
          technicalNotes: 'Seasonal release subject to annual harvest yield.',
        },
      },
      variants: [
        {
          id: 'var-centenaire-500',
          sku: 'OV-SP-500',
          volumeLabel: '500 ml',
          volumeMl: 500,
          weightGrams: 940,
          baseCurrency: 'EUR',
          basePriceMinor: 3400,
          stockQuantity: 22,
          lowStockThreshold: 6,
          isActive: true,
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
  ];

  const exchangeRates: ExchangeRate[] = [
    { currencyCode: 'EUR', rateFromEur: 1, decimalPlaces: 2, source: 'manual', updatedAt: now },
    { currencyCode: 'CAD', rateFromEur: 1.5, decimalPlaces: 2, source: 'manual', updatedAt: now },
    { currencyCode: 'TND', rateFromEur: 3.35, decimalPlaces: 3, source: 'manual', updatedAt: now },
    { currencyCode: 'USD', rateFromEur: 1.08, decimalPlaces: 2, source: 'manual', updatedAt: now },
  ];

  const shippingZones: ShippingZone[] = [
    {
      id: 'zone-tn',
      code: 'TN',
      name: {
        fr: 'Tunisie (National)',
        ar: 'تونس (شحن داخلي)',
        en: 'Tunisia (Domestic)',
      },
      countries: ['TN'],
      defaultCurrency: 'TND',
      taxRateBps: 1900,
      taxLabel: 'TVA (19%)',
      freeShippingThresholdEurMinor: 4500,
      customsNotice: {
        fr: 'Expédition directe depuis notre moulin en Tunisie. Aucun droit de douane applicable.',
        ar: 'شحن مباشر من معصرتنا في تونس دون رسوم جمركية.',
        en: 'Dispatched directly from our mill in Tunisia. No customs duties apply.',
      },
      isEnabled: true,
      methods: [
        {
          id: 'ship-tn-std',
          carrierName: 'Aramex Tunisia / RapidPost',
          name: {
            fr: 'Livraison Standard Tunisie',
            ar: 'التوصيل القياسي داخل تونس',
            en: 'Tunisia Standard Courier',
          },
          baseRateEurMinor: 250,
          perKgRateEurMinor: 80,
          perItemRateEurMinor: 0,
          estimatedDaysLabel: {
            fr: 'Délai indicatif : 2 à 4 jours ouvrables',
            ar: 'المدة التقديرية: 2 إلى 4 أيام عمل',
            en: 'Estimated: 2–4 business days',
          },
          isActive: true,
        },
      ],
    },
    {
      id: 'zone-ca',
      code: 'CA',
      name: {
        fr: 'Canada',
        ar: 'كندا',
        en: 'Canada',
      },
      countries: ['CA'],
      defaultCurrency: 'CAD',
      taxRateBps: 500,
      taxLabel: 'GST (5% configurable)',
      freeShippingThresholdEurMinor: 12000,
      customsNotice: {
        fr: 'Produit alimentaire importé. Des frais de courtage ou droits provinciaux/fédéraux à l’importation peuvent s’appliquer selon les règles de l’ASFC.',
        ar: 'منتج غذائي مستورد. قد تُطبق رسوم جمركية أو ضرائب استيراد إضافية عند الوصول وفقاً لأنظمة الجمارك الكندية.',
        en: 'Imported food product. Brokerage fees, duties, or provincial import taxes may be assessed upon entry by CBSA.',
      },
      isEnabled: true,
      methods: [
        {
          id: 'ship-ca-air',
          carrierName: 'DHL Express / Canada Post Tracked',
          name: {
            fr: 'Fret Aérien Suivi (Canada)',
            ar: 'شحن جوي متتبع (كندا)',
            en: 'Tracked Air Parcel (Canada)',
          },
          baseRateEurMinor: 1400,
          perKgRateEurMinor: 650,
          perItemRateEurMinor: 150,
          estimatedDaysLabel: {
            fr: 'Délai indicatif : 6 à 10 jours ouvrables (selon dédouanement)',
            ar: 'المدة التقديرية: 6 إلى 10 أيام عمل (رهن بالتخليص الجمركي)',
            en: 'Estimated: 6–10 business days (subject to customs clearance)',
          },
          isActive: true,
        },
      ],
    },
    {
      id: 'zone-intl',
      code: 'INTL',
      name: {
        fr: 'Europe & International',
        ar: 'أوروبا والدولي',
        en: 'Europe & International',
      },
      countries: ['FR', 'US', 'GB', 'DE', 'IT', 'ES', 'BE', 'CH'],
      defaultCurrency: 'EUR',
      taxRateBps: 0,
      taxLabel: 'Export (TVA/Droits à l’import)',
      freeShippingThresholdEurMinor: 14000,
      customsNotice: {
        fr: 'L’huile d’olive étant un produit alimentaire, des droits de douane et taxes d’importation locales peuvent être exigibles à la livraison selon la réglementation du pays destinataire.',
        ar: 'بصفته منتجاً غذائياً، قد يخضع زيت الزيتون لرسوم جمركية وضرائب استيراد محلية يدفعها المستلم عند التسليم حسب قوانين بلد الوجهة.',
        en: 'Olive oil is a regulated food import. Local customs duties, VAT, and inspection fees may be payable by the recipient upon delivery.',
      },
      isEnabled: true,
      methods: [
        {
          id: 'ship-intl-dhl',
          carrierName: 'DHL Express International',
          name: {
            fr: 'Express International Suivi',
            ar: 'الشحن الدولي السريع المتتبع',
            en: 'International Tracked Express',
          },
          baseRateEurMinor: 1600,
          perKgRateEurMinor: 700,
          perItemRateEurMinor: 100,
          estimatedDaysLabel: {
            fr: 'Délai indicatif : 5 à 9 jours ouvrables (sous réserve de douane)',
            ar: 'المدة التقديرية: 5 إلى 9 أيام عمل (رهن بالتخليص الجمركي)',
            en: 'Estimated: 5–9 business days (subject to customs)',
          },
          isActive: true,
        },
      ],
    },
  ];

  const coupons: Coupon[] = [
    {
      id: 'cpn-harvest10',
      code: 'HARVEST10',
      discountType: 'percentage',
      discountValue: 10,
      minSubtotalEurMinor: 3000,
      isActive: true,
      expiresAt: null,
    },
  ];

  const legalPages: LegalPage[] = [
    {
      slug: 'terms',
      title: {
        fr: 'Conditions Générales de Vente',
        ar: 'الشروط والأحكام العامة للبيع',
        en: 'Terms and Conditions',
      },
      content: {
        fr: 'Les présentes conditions régissent les ventes effectuées sur la boutique Oro Verde. Les prix, taxes et frais de livraison sont calculés avant la validation du paiement selon le pays de destination. Tout contenu légal doit être validé par le propriétaire de l’entreprise et son conseiller juridique.',
        ar: 'تنظم هذه الشروط عمليات الشراء عبر متجر أوروفردي. يتم احتساب الأسعار والضرائب وتكاليف الشحن قبل تأكيد الدفع حسب بلد الوجهة. يجب مراجعة هذا النص القانوني واعتماده من قبل مالك النشاط ومستشاره القانوني.',
        en: 'These terms govern purchases placed on the Oro Verde online store. Final prices, configurable taxes, and shipping rates are calculated prior to payment according to the destination country. All legal text must be reviewed by the business owner and qualified legal counsel.',
      },
      updatedAt: now,
    },
    {
      slug: 'privacy',
      title: {
        fr: 'Politique de Confidentialité',
        ar: 'سياسة الخصوصية',
        en: 'Privacy Policy',
      },
      content: {
        fr: 'Oro Verde collecte uniquement les données nécessaires au traitement des commandes, à la facturation et au suivi logistique. Aucun numéro de carte bancaire n’est stocké sur nos serveurs.',
        ar: 'تجمع أوروفردي البيانات الضرورية فقط لمعالجة الطلبات وإصدار الفواتير وتتبع الشحن. لا يتم تخزين أي بيانات أو أرقام بطاقات بنكية على خوادمنا.',
        en: 'Oro Verde collects only the personal information required to process orders, issue invoices, and coordinate shipping. Payment card numbers and CVV codes are never stored in our database.',
      },
      updatedAt: now,
    },
    {
      slug: 'shipping',
      title: {
        fr: 'Politique d’Expédition Internationale',
        ar: 'سياسة الشحن الدولي',
        en: 'Shipping Policy',
      },
      content: {
        fr: 'Nous expédions vers la Tunisie, le Canada et une sélection de destinations internationales autorisées pour les denrées alimentaires. Les délais restent indicatifs et dépendent des contrôles douaniers éventuels.',
        ar: 'نشحن إلى تونس وكندا ومجموعة من الوجهات الدولية المسموح بها للمنتجات الغذائية. تبقى مواعيد التسليم تقديرية وتخضع لإجراءات التخليص الجمركي.',
        en: 'We ship to Tunisia, Canada, and selected international destinations permitting bottled olive oil imports. Delivery estimates are indicative and subject to carrier transit and customs inspection.',
      },
      updatedAt: now,
    },
    {
      slug: 'returns',
      title: {
        fr: 'Politique de Retour et Remboursement',
        ar: 'سياسة الإرجاع والاسترداد',
        en: 'Returns and Refund Policy',
      },
      content: {
        fr: 'Pour des raisons de sécurité alimentaire, seules les bouteilles non ouvertes ou endommagées durant le transport peuvent faire l’objet d’un remplacement ou d’un remboursement sous 14 jours après réception.',
        ar: 'لأسباب تتعلق بسلامة الغذاء، يقتصر الاستبدال أو الاسترداد على القوارير غير المفتوحة أو المتضررة أثناء النقل خلال 14 يوماً من الاستلام.',
        en: 'For food safety reasons, refunds or replacements apply strictly to unopened bottles or parcels damaged in transit within 14 days of delivery.',
      },
      updatedAt: now,
    },
    {
      slug: 'cookies',
      title: {
        fr: 'Politique des Cookies',
        ar: 'سياسة ملفات تعريف الارتباط',
        en: 'Cookie Policy',
      },
      content: {
        fr: 'Nous utilisons le stockage local du navigateur pour mémoriser votre langue, votre devise et le contenu de votre panier.',
        ar: 'نستخدم التخزين المحلي للمتصفح لحفظ لغتك المفضلة والعملة المختارة ومحتويات سلة التسوق.',
        en: 'We use essential browser storage strictly to remember your language preference, selected currency, and shopping cart items.',
      },
      updatedAt: now,
    },
    {
      slug: 'legal',
      title: {
        fr: 'Mentions Légales',
        ar: 'الإشعارات القانونية',
        en: 'Legal Notice',
      },
      content: {
        fr: 'Oro Verde Huilerie — Coordonnées éditables depuis le tableau de bord administrateur. Vérifiez les mentions d’immatriculation fiscale et commerciale avant la mise en production.',
        ar: 'معصرة أوروفردي — يمكن تعديل البيانات القانونية والتجارية من لوحة تحكم المدير قبل الإطلاق الرسمي.',
        en: 'Oro Verde Olive Oil Mill — Business registration and tax identification details are editable in the Administration Dashboard prior to live launch.',
      },
      updatedAt: now,
    },
  ];

  const siteSettings: SiteSettings = {
    brandName: 'Oro Verde',
    companyLegalName: 'Oro Verde Huilerie SARL',
    email: 'Abdelwehed@gmail.com',
    phone: '+21698686428',
    whatsapp: '+21698686428',
    millAddress: {
      fr: 'Meknassy, gouvernorat de Sidi Bouzid, Tunisie',
      ar: 'المكناسي، ولاية سيدي بوزيد، تونس',
      en: 'Meknassy, Sidi Bouzid Governorate, Tunisia',
    },
    millCoordinates: { lat: 34.672436, lng: 9.590324 },
    socialLinks: {
      instagram: 'https://instagram.com',
      facebook: 'https://facebook.com',
      linkedin: 'https://linkedin.com',
    },
    sellerRegisteredCountry: 'TN',
    stripeSupportedCurrencies: ['CAD', 'EUR', 'USD'],
    taxComplianceNote: {
      fr: 'Les taux de TVA et taxes d’exportation sont configurables dans l’administration et doivent être validés par votre comptable avant mise en ligne.',
      ar: 'نسب الضرائب قابلة للتعديل من لوحة الإدارة ويجب التحقق منها من قبل محاسب معتمد قبل التشغيل التجاري.',
      en: 'Tax rates are configurable in the Admin Dashboard and must be verified with a qualified tax professional before live trading.',
    },
  };

  return {
    users: [],
    customerProfiles: [],
    addresses: [],
    categories,
    products,
    exchangeRates,
    shippingZones,
    coupons,
    orders: [],
    payments: [],
    refunds: [],
    legalPages,
    siteSettings,
    auditLogs: [],
    contactMessages: [],
    newsletterSubscribers: [],
    supportRequests: [],
    emailLogs: [],
    adminClaimedHash: null,
  };
}

let cachedDb: DatabaseSchema | null = null;

const SEEDED_PRODUCT_IMAGES: Record<string, string[]> = {
  'prod-cuvee-domaine': ['/src/assets/images/product_extra_virgin_1795829072143.jpg'],
  'prod-recolte-precoce': ['/src/assets/images/product_early_harvest_1795829071938.jpg'],
  'prod-coffret-degustation': ['/src/assets/images/product_gift_coffret_1795829072940.jpg'],
  'prod-reserve-tradition': ['/src/assets/images/product_virgin_reserve_1795829072766.jpg'],
  'prod-edition-meule': ['/src/assets/images/product_special_centennial_1795874816906.jpg'],
};

export function getDb(): DatabaseSchema {
  if (cachedDb) return cachedDb;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw) as DatabaseSchema;
      let dataNormalized = false;
      for (const product of parsed.products || []) {
        const expected = SEEDED_PRODUCT_IMAGES[product.id];
        if (expected && JSON.stringify(product.images) !== JSON.stringify(expected)) {
          product.images = [...expected];
          dataNormalized = true;
        }
      }

      // Migrate only the original placeholder contact details; preserve any
      // contact information that an administrator has already customized.
      const settings = parsed.siteSettings;
      if (settings) {
        if (settings.email === 'contact@oroverde-mill.example') {
          settings.email = 'Abdelwehed@gmail.com';
          dataNormalized = true;
        }
        if (settings.phone === '+216 73 000 410') {
          settings.phone = '+21698686428';
          dataNormalized = true;
        }
        if (settings.whatsapp === '+21673000410') {
          settings.whatsapp = '+21698686428';
          dataNormalized = true;
        }
        if (settings.millCoordinates?.lat === 35.8256 && settings.millCoordinates?.lng === 10.6084) {
          settings.millCoordinates = { lat: 34.672436, lng: 9.590324 };
          dataNormalized = true;
        }
        if (settings.millAddress?.fr === 'Route des Oliviers Km 4, Domaine El Fahs / Sahel, Tunisie') {
          settings.millAddress = {
            fr: 'Meknassy, gouvernorat de Sidi Bouzid, Tunisie',
            ar: 'المكناسي، ولاية سيدي بوزيد، تونس',
            en: 'Meknassy, Sidi Bouzid Governorate, Tunisia',
          };
          dataNormalized = true;
        }
      }

      cachedDb = parsed;
      if (dataNormalized) {
        saveDb(cachedDb);
      }
      return cachedDb;
    } catch (err) {
      console.error('Failed to read database file, re-initializing:', err);
    }
  }
  cachedDb = createInitialData();
  saveDb(cachedDb);
  return cachedDb;
}

export function saveDb(db: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  cachedDb = db;
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}

export function appendAuditLog(
  db: DatabaseSchema,
  actorEmail: string,
  action: string,
  entityType: string,
  entityId: string,
  details: string
): void {
  db.auditLogs.unshift({
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    actorEmail,
    action,
    entityType,
    entityId,
    details,
    createdAt: new Date().toISOString(),
  });
  if (db.auditLogs.length > 500) {
    db.auditLogs = db.auditLogs.slice(0, 500);
  }
}
