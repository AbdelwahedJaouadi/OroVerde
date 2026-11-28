import type { Language } from '../../shared/types.ts';

export interface GalleryMediaItem {
  id: string;
  src: string;
  alt: Record<Language, string>;
  caption: Record<Language, string>;
}

/** Accueil — Hero principal : bouteilles et oliveraies */
export const HOME_HERO_IMAGE: GalleryMediaItem = {
  id: 'home-hero-bottles',
  src: '/src/assets/images/hero_olive_grove_bottles_1795829071020.jpg',
  alt: {
    fr: 'Bouteilles d’huile d’olive Oro Verde face aux oliveraies',
    ar: 'قوارير زيت الزيتون أوروفردي أمام بساتين الزيتون',
    en: 'Oro Verde olive oil bottles overlooking Mediterranean olive groves',
  },
  caption: {
    fr: 'Cuvées Oro Verde au cœur du domaine',
    ar: 'إصدارات أوروفردي في قلب الضيعة',
    en: 'Oro Verde bottles at the estate',
  },
};

/** Huile d’olive — Huile et présentation culinaire */
export const OLIVE_OIL_GALLERY: GalleryMediaItem[] = [
  {
    id: 'olive-oil-presentation-pour',
    src: '/src/assets/images/gallery_olive_oil_pour_1795874813937.jpg',
    alt: {
      fr: 'Présentation et dégustation d’huile d’olive vierge extra dorée',
      ar: 'تقديم وتذوق زيت الزيتون البكر الممتاز الذهبي',
      en: 'Golden-emerald extra virgin olive oil poured into tasting dish',
    },
    caption: {
      fr: 'Présentation à la dégustation — robe dorée et reflets verts',
      ar: 'تقديم الزيت للتذوق — لون ذهبي بلمسات خضراء',
      en: 'Tasting presentation — golden hue with green highlights',
    },
  },
];

/** Récolte des olives — Oliviers, olives et cueillette */
export const HARVEST_GALLERY: GalleryMediaItem[] = [
  {
    id: 'harvest-grove-crates',
    src: '/src/assets/images/gallery_olive_harvest_1795874815066.jpg',
    alt: {
      fr: 'Récolte manuelle des olives sur les oliviers en caisses ajourées',
      ar: 'القطف اليدوي للزيتون من الأشجار في صناديق مهواة',
      en: 'Hand-harvesting fresh olives into ventilated slatted crates',
    },
    caption: {
      fr: 'Cueillette sélective dans les vergers d’oliviers',
      ar: 'القطف اليدوي في بساتين الزيتون',
      en: 'Selective hand harvest in the olive groves',
    },
  },
];

/** Fabrication — Moulin et extraction mécanique à froid */
export const FABRICATION_GALLERY: GalleryMediaItem[] = [
  {
    id: 'fabrication-cold-extraction',
    src: '/src/assets/images/gallery_mill_fabrication_1795874814887.jpg',
    alt: {
      fr: 'Ligne d’extraction mécanique à froid en acier inoxydable au moulin',
      ar: 'خط الاستخلاص الميكانيكي على البارد بالفولاذ المقاوم للصدأ',
      en: 'Stainless steel cold extraction line inside the olive mill',
    },
    caption: {
      fr: 'Extraction continue à froid (< 24°C) au moulin',
      ar: 'الاستخلاص المستمر على البارد (< 24°م) داخل المعصرة',
      en: 'Continuous cold extraction (< 24°C) at the mill',
    },
  },
  {
    id: 'fabrication-mill-baskets',
    src: '/src/assets/images/story_mill_harvest_1795829071703.jpg',
    alt: {
      fr: 'Réception et broyage des olives fraîchement cueillies au moulin',
      ar: 'استقبال وطحن ثمار الزيتون الطازجة داخل المعصرة',
      en: 'Freshly harvested olive baskets at the stone mill',
    },
    caption: {
      fr: 'Réception des lots le jour même et meule du moulin',
      ar: 'استقبال الثمار في نفس اليوم والطحن داخل المعصرة',
      en: 'Same-day batch intake and mill pressing',
    },
  },
];

/** Emballage — Bouteilles, coffrets et cartons d’expédition */
export const PACKAGING_GALLERY: GalleryMediaItem[] = [
  {
    id: 'packaging-bottles-cartons',
    src: '/src/assets/images/gallery_packaging_cartons_1795874816616.jpg',
    alt: {
      fr: 'Bouteilles calées en alvéoles moulées et cartons d’expédition renforcés',
      ar: 'قوارير معبأة في فواصل واقية وصناديق كرتون مخصصة للشحن',
      en: 'Olive oil bottles secured with molded dividers inside kraft shipping cartons',
    },
    caption: {
      fr: 'Conditionnement antichoc et cartons d’exportation',
      ar: 'تعبئة محمية وكراتين مخصصة للتصدير',
      en: 'Protective bottle inserts and export shipping cartons',
    },
  },
];

/** À propos — L’entreprise et le domaine du moulin */
export const ABOUT_GALLERY: GalleryMediaItem[] = [
  {
    id: 'about-estate-mill',
    src: '/src/assets/images/gallery_about_estate_1795874817115.jpg',
    alt: {
      fr: 'Domaine en pierre et huilerie Oro Verde entourés d’oliveraies en terrasses',
      ar: 'مبنى المعصرة الحجري أوروفردي وسط مدرجات الزيتون',
      en: 'Oro Verde stone olive mill estate surrounded by terraced groves',
    },
    caption: {
      fr: 'Le domaine et l’huilerie familiale Oro Verde',
      ar: 'مقر ومعصرة أوروفردي العائلية',
      en: 'The Oro Verde estate and family olive mill',
    },
  },
];
