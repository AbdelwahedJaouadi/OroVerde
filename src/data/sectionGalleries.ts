import type { Language } from '../../shared/types.ts';

export interface GalleryMediaItem {
  id: string;
  src: string;
  alt: Record<Language, string>;
  caption: Record<Language, string>;
}

const image = (number: number) => `/images/IMG_${number}.jpg`;

const media = (
  id: string,
  number: number,
  fr: string,
  ar: string,
  en: string,
): GalleryMediaItem => ({
  id,
  src: image(number),
  alt: { fr, ar, en },
  caption: { fr, ar, en },
});

/** Accueil — Hero principal : bouteilles et oliveraies */
export const HOME_HERO_IMAGE: GalleryMediaItem = {
  id: 'home-hero-bottles',
  src: 'https://www.babnet.net/images/3b/6989eaa4c378a3.18651589_npelqmjhfiokg.jpg',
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

/** Huile d’olive — contrôle, analyse et dégustation de l’huile. */
export const OLIVE_OIL_GALLERY: GalleryMediaItem[] = [
  media('oil-lab-refractometer', 8916,
    'Contrôle de la qualité de l’huile au laboratoire',
    'فحص جودة الزيت في المختبر',
    'Olive oil quality testing in the laboratory'),
  media('oil-tasting', 8917,
    'Échantillon d’huile d’olive préparé pour la dégustation',
    'عينة زيت زيتون محضّرة للتذوق',
    'Olive oil sample prepared for tasting'),
  media('oil-lab-analysis', 8918,
    'Analyse d’échantillons d’huile dans le laboratoire',
    'تحليل عينات الزيت داخل المختبر',
    'Oil samples being analysed in the laboratory'),
  media('oil-quality-analysis', 8919,
    'Analyse physique et contrôle des échantillons d’huile',
    'التحليل الفيزيائي ومراقبة عينات الزيت',
    'Physical analysis and testing of oil samples'),
];

/** Récolte et réception — olives sur convoyeur, réception et tri. */
export const HARVEST_GALLERY: GalleryMediaItem[] = [
  media('harvest-olive-conveyor', 8907,
    'Olives acheminées sur le convoyeur de réception',
    'ثمار الزيتون على ناقل الاستقبال',
    'Olives moving along the intake conveyor'),
  media('harvest-intake', 8910,
    'Réception des olives dans une trémie de collecte',
    'استقبال الزيتون في حوض التجميع',
    'Olives received in an intake hopper'),
  media('harvest-sorting', 8914,
    'Opérateur surveillant le tri et le nettoyage des olives',
    'عامل يراقب فرز الزيتون وتنظيفه',
    'Operator monitoring olive sorting and cleaning'),
];

/** Fabrication — équipements de séparation, extraction et conduite du moulin. */
export const FABRICATION_GALLERY: GalleryMediaItem[] = [
  media('mill-processing-line', 8906,
    'Ligne industrielle de traitement des olives',
    'خط صناعي لمعالجة الزيتون',
    'Industrial olive processing line'),
  media('mill-decanter', 8908,
    'Équipement de séparation au moulin',
    'معدات الفصل داخل المعصرة',
    'Separation equipment at the mill'),
  media('mill-separator', 8911,
    'Séparateur centrifuge utilisé dans le processus d’extraction',
    'فاصل بالطرد المركزي ضمن عملية الاستخلاص',
    'Centrifugal separator used in the extraction process'),
  media('mill-pieralisi', 8913,
    'Équipement industriel Pieralisi de traitement de l’huile',
    'معدات صناعية لمعالجة الزيت',
    'Pieralisi industrial olive oil processing equipment'),
  media('mill-production-floor', 8920,
    'Opérateurs travaillant sur la ligne de production',
    'عمال يشرفون على خط الإنتاج',
    'Operators working on the production line'),
  media('mill-technician', 8921,
    'Technicien contrôlant les équipements du moulin',
    'فني يراقب معدات المعصرة',
    'Technician inspecting mill equipment'),
  media('mill-press', 8923,
    'Opérateur devant une machine de traitement au moulin',
    'عامل أمام آلة معالجة داخل المعصرة',
    'Operator beside a processing machine at the mill'),
  media('mill-automated-line', 8924,
    'Vue générale des équipements de production',
    'مشهد عام لمعدات الإنتاج',
    'Overview of the production equipment'),
  media('mill-extraction-equipment', 8926,
    'Équipement de traitement et d’extraction au moulin',
    'معدات المعالجة والاستخلاص في المعصرة',
    'Processing and extraction equipment at the mill'),
  media('mill-control-operator', 8928,
    'Opérateur pilotant une machine de production',
    'عامل يشغّل آلة الإنتاج',
    'Operator running a production machine'),
];

/** Emballage — remplissage et présentation des bouteilles. */
export const PACKAGING_GALLERY: GalleryMediaItem[] = [
  media('packaging-filling', 8922,
    'Remplissage automatisé des bouteilles d’huile',
    'تعبئة قوارير الزيت آلياً',
    'Automated filling of olive oil bottles'),
  media('packaging-bottles', 8927,
    'Ligne de conditionnement et de présentation des bouteilles',
    'خط توضيب وعرض القوارير',
    'Bottle packaging and presentation line'),
];

/** À propos — installations et espaces de stockage. */
export const ABOUT_GALLERY: GalleryMediaItem[] = [
  media('about-storage-aisle', 8909,
    'Cuves inoxydables dans l’espace de stockage',
    'خزانات من الفولاذ المقاوم للصدأ في فضاء التخزين',
    'Stainless steel tanks in the storage area'),
  media('about-storage-tanks', 8912,
    'Grandes cuves de stockage en acier inoxydable',
    'خزانات تخزين كبيرة من الفولاذ المقاوم للصدأ',
    'Large stainless steel storage tanks'),
  media('about-facility', 8915,
    'Allée entre les cuves de stockage de l’huilerie',
    'ممر بين خزانات تخزين المعصرة',
    'Aisle between the mill storage tanks'),
];
