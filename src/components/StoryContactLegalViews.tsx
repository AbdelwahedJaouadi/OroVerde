import React, { useState } from 'react';
import { ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import {
  ABOUT_GALLERY,
  FABRICATION_GALLERY,
  HARVEST_GALLERY,
  PACKAGING_GALLERY,
} from '../data/sectionGalleries.ts';
import { SectionGallery } from './SectionGallery.tsx';

export const StoryView: React.FC = () => <LegacyProductionView />;

const LegacyProductionView: React.FC = () => {
  const { navigate, t } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-14">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold text-[#9A7B3E] tracking-wide">
          {t.productionPage.kicker}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#182018]">
          {t.productionPage.title}
        </h1>
        <p className="text-base sm:text-lg text-[#5B6358] leading-relaxed">
          {t.productionPage.subtitle}
        </p>
      </div>

      {/* Mill Specifications Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {t.productionPage.specs.map((spec, idx) => (
          <div key={idx} className="bg-white border border-[#E6E1D6] rounded-lg p-5 space-y-1">
            <div className="text-xs text-[#5B6358]">{spec.label}</div>
            <div className="text-xl font-semibold text-[#283D2B] font-mono tabular-nums">
              {spec.value}
            </div>
          </div>
        ))}
      </div>

      {/* Section-by-Section Galleries: Récolte des olives · Fabrication · Emballage */}
      <div className="space-y-8">
        {/* Récolte des olives */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-2.5 h-full flex flex-col justify-center">
            <h2 className="font-display text-2xl font-semibold text-[#182018]">
              {t.productionPage.harvestTitle}
            </h2>
            <p className="text-sm text-[#475145] leading-relaxed">{t.productionPage.harvestBody}</p>
          </div>
          <div className="lg:col-span-7">
            <SectionGallery items={HARVEST_GALLERY} columns={3} />
          </div>
        </div>

        {/* Fabrication */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-4 bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-2.5 h-full flex flex-col justify-center">
            <h2 className="font-display text-2xl font-semibold text-[#182018]">
              {t.productionPage.millTitle}
            </h2>
            <p className="text-sm text-[#475145] leading-relaxed">{t.productionPage.millBody}</p>
          </div>
          <div className="lg:col-span-8">
            <SectionGallery items={FABRICATION_GALLERY} columns={2} />
          </div>
        </div>

        {/* Emballage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-2.5 h-full flex flex-col justify-center">
            <h2 className="font-display text-2xl font-semibold text-[#182018]">
              {t.productionPage.storageTitle}
            </h2>
            <p className="text-sm text-[#475145] leading-relaxed">{t.productionPage.storageBody}</p>
          </div>
          <div className="lg:col-span-7">
            <SectionGallery items={PACKAGING_GALLERY} />
          </div>
        </div>
      </div>

      {/* Cultivars, blends and packaging formats */}
      <section className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#182018]">{t.productionPage.cultivarsTitle}</h2>
            <div className="flex flex-wrap gap-2">
              {t.productionPage.cultivars.map((cultivar) => <span key={cultivar} className="px-3 py-2 rounded-full bg-[#F4F1EA] text-sm text-[#283D2B]">{cultivar}</span>)}
            </div>
          </div>
          <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#182018]">{t.productionPage.blendsTitle}</h2>
            <div className="flex flex-wrap gap-2">
              {t.productionPage.blends.map((blend) => <span key={blend} className="px-3 py-2 rounded-full bg-[#F4F1EA] text-sm text-[#283D2B]">{blend}</span>)}
            </div>
          </div>
          <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#182018]">{t.productionPage.packagingFormatsTitle}</h2>
            <ul className="space-y-2 text-sm text-[#475145]">
              {t.productionPage.packagingFormats.map((format) => <li key={format} className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-[#9A7B3E]" />{format}</li>)}
            </ul>
          </div>
        </div>
      </section>

      {/* 4-Step Process & CTA */}
      <div className="bg-[#F4F1EA] border border-[#E6E1D6] rounded-lg p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="font-display text-3xl font-semibold text-[#182018]">
            {t.home.processTitle}
          </h2>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="px-5 py-2.5 bg-[#283D2B] hover:bg-[#1E2F21] text-white text-sm font-medium rounded-md transition-colors cursor-pointer self-start sm:self-auto"
          >
            {t.productionPage.ctaShop}
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {t.home.processSteps.map((s) => (
            <div key={s.step} className="bg-white border border-[#E6E1D6] rounded-md p-5 space-y-2">
              <div className="font-mono text-sm font-semibold text-[#9A7B3E] tabular-nums">{s.step}</div>
              <h3 className="text-base font-semibold text-[#182018]">{s.title}</h3>
              <p className="text-sm text-[#5B6358] leading-relaxed">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ProductionView: React.FC = () => {
  const { language, navigate } = useApp();
  const content = {
    fr: {
      eyebrow: "L’huile d’olive Oro Verde", title: "Nos huiles d’olive",
      intro: "Des variétés méditerranéennes sélectionnées, des profils aromatiques distincts et des présentations pensées pour préserver la qualité de chaque huile.",
      varietyTitle: "Plus de 6 variétés d’huile d’olive · Nos Variétés", varietyIntro: "L’oléiculture a été au cœur de notre activité. Nous avons sélectionné des variétés méditerranéennes : Arbequina, Arbosana, Koroneiki, Chetoui et Chemlali.",
      names: ["Chetoui, la fraîcheur robuste", "Chemlali, le mariage des sens", "Arbequina, l’huile qui ne doit jamais vous manquer", "Arbosana, une douceur au bouquet unique", "Koroneiki, réveillez vos papilles", "Oueslati, le goût de la montagne", "Coffret Prestige"],
      descriptions: ["Idéal pour le pain, les salades traditionnelles, les grillades, les pâtes à l’italienne et le carpaccio.", "Disponible aussi en Bio. Idéal pour du pain, une salade verte, du miel, du fromage frais et les plats traditionnels tunisiens.", "Idéal pour la salade verte, les plats à base de sauce, les fritures et la pâtisserie.", "Idéal pour la salade verte, les plats cuisinés, le carpaccio et la pâtisserie.", "Disponible aussi en Bio. Idéal pour du pain, les salades traditionnelles, les grillades, les pâtes à l’italienne et le carpaccio.", "Idéal pour les salades vertes, la cuisson et les plats typiquement tunisiens.", "Découvrez notre coffret cadeau disponible en monovariétal ou en coupage medium parfaitement équilibré."],
      blendTitle: "Choisissez par intensité · Nos coupages (blends) d’huile d’olive", blendIntro: "Découvrez nos coupages Délicat, Medium et Intense, selon vos préférences de fruité, d’amertume et de piquant.",
      blendNames: ["Coupage Délicat", "Coupage Medium", "Coupage Intense"], blendDescriptions: ["Explorez votre côté douceur : une huile élégante et fine, au fruité doux et aux sensations d’amer et de piquant très légères.", "Un parfait équilibre, avec des notes d’amer et de piquant en parfaite harmonie.", "Un fruité intense de type vert, dominé par des notes prononcées d’amer et de piquant en parfait équilibre."],
      packTitle: "Choisissez votre emballage · Nos emballages pour huile d’olive", packIntro: "Découvrez nos présentations en verre, PET alimentaires et emballages métalliques.",
      packNames: ["En verre", "PET alimentaires", "Métalliques"], packDescriptions: ["Opaques pour bien conserver l’huile, idéales pour les usages quotidiens à table et pour les cadeaux. Formats indiqués sur le site de référence : 0,5L, 0,75L et 1L.", "Format économique et léger, idéal pour la 3oula, à conserver à l’abri de la lumière. Formats indiqués sur le site de référence : 1L, 2L, 3L, 5L et 10L.", "Opaques, adaptés à la conservation, au transport et aux voyages. Formats indiqués sur le site de référence : 2L, 3L et 5L."],
      note: "Les formats et assemblages réellement disponibles peuvent varier selon la récolte et le stock.", shop: "Voir les huiles disponibles"
    },
    ar: {
      eyebrow: "زيت الزيتون أوروفردي", title: "زيوت الزيتون لدينا",
      intro: "أصناف متوسطية مختارة وخصائص ذوقية متنوعة وطرق تعبئة تراعي حماية جودة الزيت.",
      varietyTitle: "ستة أصناف، وست بصمات من الأرض", varietyIntro: "تعرّفوا على أصناف الزيتون ضمن تشكيلتنا. وتتأثر خصائصها بالمنطقة ودرجة نضج الثمار وظروف القطف.",
      names: ["الشتوي Chetoui", "الشملالي Chemlali", "Arbequina", "Arbosana", "Koroneiki", "الوسلاتي Oueslati", "علبة Prestige"],
      descriptions: ["صنف تونسي بطابع واضح، يتميز غالباً بنفحات نباتية وبنية ذوقية متوازنة.", "من أبرز الأصناف التونسية، بطابع لطيف واستعمالات متعددة.", "صنف إسباني بطابع فاكهي ناعم، قد تظهر فيه نكهات اللوز والتفاح.", "صنف إسباني متوازن، بطابع فاكهي رقيق ومرارة معتدلة.", "صنف يوناني بنكهة فاكهية واضحة ونفحات عشبية محتملة.", "صنف تونسي تقليدي يرتبط بهوية المنطقة وخصائصها العطرية.", "علبة هدايا متوفرة بتشكيلة من صنف واحد أو بمزيج متوسط."],
      blendTitle: "خلطات زيت الزيتون", blendIntro: "ثلاث درجات من الشدة لتناسب استعمالات مختلفة. وتتحدد تركيبة كل خلطة وفق الدفعات المتوفرة.",
      blendNames: ["خفيف Délicat", "متوسط Medium", "قوي Intense"], blendDescriptions: ["نكهة فاكهية لطيفة مع مرارة وحرارة خفيفتين جداً. مناسب للسلطات والخضروات والأسماك.", "توازن بين النكهة الفاكهية والمرارة والحرارة. مناسب للاستعمال اليومي والطهي.", "نكهة خضراء قوية مع مرارة وحرارة أوضح، تناسب الأطباق الغنية وإضافة الزيت عند التقديم."],
      packTitle: "طرق التعبئة والتغليف", packIntro: "نختار العبوة بما يساعد على حماية الزيت من الضوء ويسهّل استعماله ونقله.",
      packNames: ["عبوات زجاجية", "عبوات PET غذائية", "صفائح معدنية"], packDescriptions: ["تقديم أنيق، ويساعد الزجاج الداكن أو المعتم على الحد من تعرض الزيت للضوء.", "خفيفة وعملية، على أن تكون مخصصة ومعتمدة لملامسة الأغذية.", "متينة ومعتمة، مناسبة للتخزين والنقل إذا كانت مخصصة لزيت الطعام."],
      note: "قد تختلف الأحجام والخلطات المتاحة فعلياً حسب موسم الإنتاج والمخزون.", shop: "اكتشف الزيوت المتوفرة"
    },
    en: {
      eyebrow: "Oro Verde olive oil", title: "Our olive oils",
      intro: "Selected Mediterranean cultivars, distinctive sensory profiles and packaging designed to help protect each oil’s quality.",
      varietyTitle: "Six cultivars, six expressions of terroir", varietyIntro: "Explore the cultivars represented in our range. Their character varies with growing area, fruit maturity and harvest conditions.",
      names: ["Chetoui", "Chemlali", "Arbequina", "Arbosana", "Koroneiki", "Oueslati", "Prestige Gift Box"],
      descriptions: ["A Tunisian cultivar with a distinctive character, often showing green notes and a structured profile.", "A major Tunisian cultivar, valued for its softer character and everyday versatility.", "A Spanish cultivar known for a smooth, fruity profile with almond and apple notes.", "A Spanish cultivar with balanced fruitiness and moderate bitterness.", "A Greek cultivar with expressive fruitiness and possible herbal notes.", "A traditional Tunisian cultivar with an aromatic identity linked to its region.", "A gift box available as a single-variety selection or a balanced medium blend."],
      blendTitle: "Our blends", blendIntro: "Three intensity profiles for different culinary uses. Each blend’s composition depends on the lots available.",
      blendNames: ["Delicate", "Medium", "Intense"], blendDescriptions: ["Soft fruitiness with very light bitterness and pungency. A match for salads, vegetables and delicate fish.", "A balanced combination of fruitiness, bitterness and pungency. Versatile for cooking and table use.", "A pronounced green-fruit profile with clear bitter and peppery notes, suited to robust dishes and finishing."],
      packTitle: "Our packaging", packIntro: "Packaging is selected to help protect oil from light while making storage and transport practical.",
      packNames: ["Glass", "Food-grade PET", "Metal tins"], packDescriptions: ["An elegant presentation. Tinted or opaque glass helps reduce exposure to light.", "Lightweight and practical. Use only containers certified for food contact.", "Durable and opaque, suitable for storage and transport when designed for food-grade olive oil."],
      note: "Actual sizes and blends may vary with the harvest and available stock.", shop: "Explore available olive oils"
    }
  }[language];
  const varietyImages = ["https://www.uthina.com.tn/wp-content/uploads/2019/12/Chetoui.png", "https://www.uthina.com.tn/wp-content/uploads/2020/01/Chemali.png", "https://www.uthina.com.tn/wp-content/uploads/2019/12/Arbequina.png", "https://www.uthina.com.tn/wp-content/uploads/2019/12/Arbosana.png", "https://www.uthina.com.tn/wp-content/uploads/2019/12/Koroneiki.png", "https://www.uthina.com.tn/wp-content/uploads/2020/01/Oueslati-2.png", "https://www.uthina.com.tn/wp-content/uploads/2023/03/variete-pack-prestige.jpg"];
  const blendImages = ["https://www.uthina.com.tn/wp-content/uploads/2019/12/D%C3%A9licat.jpg", "https://www.uthina.com.tn/wp-content/uploads/2019/12/Medium.jpg", "https://www.uthina.com.tn/wp-content/uploads/2019/12/Intense.jpg"];
  const packImages = ["https://www.uthina.com.tn/wp-content/uploads/2019/12/En-Verre.png", "https://www.uthina.com.tn/wp-content/uploads/2019/12/Plastic.png", "https://www.uthina.com.tn/wp-content/uploads/2019/12/M%C3%A9talliques.png"];
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-16">
      <header className="relative overflow-hidden rounded-xl min-h-[350px] flex items-end bg-[#243728]">
        <img src="https://cdn.salla.sa/qQzbY/93dd56a7-90af-498d-9e3b-03fb3990cdd2-1000x545.45454545455-DuECyHhogkCh2ZDGJY0pNSrT5Io8kvP8VNK0onoe.jpg" alt="Huile d’olive, olives fraîches et oliveraie méditerranéenne" className="absolute inset-0 w-full h-full object-cover opacity-45" />
        <div className="relative z-10 max-w-3xl p-8 sm:p-12 space-y-3 text-white">
          <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#E8D7AD]">{content.eyebrow}</p>
          <h1 className="font-display text-4xl sm:text-6xl font-semibold">{content.title}</h1>
          <p className="text-base sm:text-lg leading-relaxed text-white/90">{content.intro}</p>
        </div>
      </header>
      <section className="space-y-7">
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#9A7B3E]">01 · Cultivars</p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#182018]">{content.varietyTitle}</h2>
          <p className="text-[#5B6358] leading-relaxed">{content.varietyIntro}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {content.names.map((name, i) => <article key={name} className="bg-white border border-[#E6E1D6] rounded-lg overflow-hidden">
            <img src={varietyImages[i]} alt="" className="w-full h-48 object-cover" loading="lazy" />
            <div className="p-5 space-y-2"><h3 className="font-display text-xl font-semibold text-[#182018]">{name}</h3><p className="text-sm text-[#5B6358] leading-relaxed">{content.descriptions[i]}</p></div>
          </article>)}
        </div>
      </section>
      <section className="space-y-7">
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#9A7B3E]">02 · Blends</p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#182018]">{content.blendTitle}</h2>
          <p className="text-[#5B6358] leading-relaxed">{content.blendIntro}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {content.blendNames.map((name, i) => <article key={name} className="bg-white border border-[#E6E1D6] rounded-lg overflow-hidden">
            <img src={blendImages[i]} alt="" className="w-full h-52 object-cover" loading="lazy" />
            <div className="p-6 space-y-3"><span className="text-xs font-semibold tracking-[0.16em] text-[#9A7B3E]">0{i + 1}</span><h3 className="font-display text-2xl font-semibold text-[#182018]">{name}</h3><p className="text-sm text-[#5B6358] leading-relaxed">{content.blendDescriptions[i]}</p></div>
          </article>)}
        </div>
      </section>
      <section className="space-y-7">
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#9A7B3E]">03 · Packaging</p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#182018]">{content.packTitle}</h2>
          <p className="text-[#5B6358] leading-relaxed">{content.packIntro}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {content.packNames.map((name, i) => <article key={name} className="bg-white border border-[#E6E1D6] rounded-lg overflow-hidden">
            <img src={packImages[i]} alt="" className="w-full h-56 object-cover" loading="lazy" />
            <div className="p-6 space-y-2"><h3 className="font-display text-xl font-semibold text-[#182018]">{name}</h3><p className="text-sm text-[#5B6358] leading-relaxed">{content.packDescriptions[i]}</p></div>
          </article>)}
        </div>
        <p className="text-xs text-[#777D72]">{content.note}</p>
      </section>
      <div className="bg-[#F4F1EA] border border-[#E6E1D6] rounded-lg p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <p className="text-sm text-[#5B6358]">{content.note}</p>
        <button type="button" onClick={() => navigate("/shop")} className="px-6 py-3 bg-[#283D2B] hover:bg-[#1E2F21] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer">{content.shop}</button>
      </div>
    </div>
  );
};

export const ContactView: React.FC = () => {
  const { language, bootstrap, t } = useApp();
  const settings = bootstrap?.siteSettings;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    setErrorMsg('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, subject, message, language }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setErrorMsg(data.error || 'Unable to send message.');
        setStatus('error');
        return;
      }
      setStatus('sent');
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch {
      setStatus('error');
      setErrorMsg('Network error');
    }
  };

  const lat = settings?.millCoordinates.lat ?? 35.8256;
  const lng = settings?.millCoordinates.lng ?? 10.6084;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  const whatsappUrl = `https://wa.me/${(settings?.whatsapp || '').replace(/[^0-9]/g, '')}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <div className="max-w-2xl space-y-2">
        <h1 className="font-display text-4xl font-semibold text-[#182018]">{t.contact.title}</h1>
        <p className="text-base text-[#5B6358]">{t.contact.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white border border-[#E6E1D6] rounded-lg p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-2xl font-semibold text-[#182018]">{t.contact.formTitle}</h2>

          {status === 'sent' ? (
            <div className="p-4 bg-[#EEF3EE] border border-[#283D2B]/30 rounded-md text-sm text-[#1F2F21]">
              {t.contact.sentSuccess}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#475145]">{t.contact.name}</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#475145]">{t.contact.email}</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#475145]">{t.contact.phone}</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#475145]">{t.contact.subject}</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-[#475145]">{t.contact.message}</label>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D5CEBF] rounded-md text-sm bg-[#FAF9F6]"
                />
              </div>

              {status === 'error' && <p className="text-xs text-[#B91C1C]">{errorMsg}</p>}

              <button
                type="submit"
                disabled={status === 'sending'}
                className="px-6 py-3 bg-[#283D2B] hover:bg-[#1E2F21] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer min-h-[44px]"
              >
                {t.contact.send}
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#182018]">{t.contact.directTitle}</h2>
            <div className="space-y-3 text-sm text-[#475145]">
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#283D2B] shrink-0" />
                <span>{settings?.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#283D2B] shrink-0" />
                <span className="font-mono tabular-nums" dir="ltr">{settings?.phone}</span>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#283D2B] shrink-0 mt-0.5" />
                <span>{settings?.millAddress[language]}</span>
              </div>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-[#283D2B] hover:bg-[#1E2F21] text-white text-sm font-medium rounded-md transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{t.contact.whatsappBtn}</span>
            </a>
          </div>

          {/* Mill Location Map Card (without Google Maps JS key, with direct Maps link) */}
          <div className="bg-[#F4F1EA] border border-[#E6E1D6] rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-[#182018]">{t.contact.mapTitle}</h3>
              <span className="text-xs font-mono tabular-nums text-[#5B6358]">
                {lat.toFixed(4)}° N, {lng.toFixed(4)}° E
              </span>
            </div>

            <div className="relative h-48 rounded-md bg-gradient-to-br from-[#DCE3D7] via-[#ECE7DA] to-[#D8D1C2] border border-[#D5CEBF] flex flex-col items-center justify-center p-4 text-center overflow-hidden">
              <svg viewBox="0 0 320 140" className="absolute inset-0 w-full h-full opacity-35" aria-hidden="true">
                <path d="M0 95 Q 80 65, 160 85 T 320 60" fill="none" stroke="#283D2B" strokeWidth="1.5" />
                <path d="M0 45 Q 110 75, 210 35 T 320 50" fill="none" stroke="#9A7B3E" strokeWidth="1" strokeDasharray="4 4" />
                <circle cx="160" cy="70" r="24" fill="none" stroke="#283D2B" strokeWidth="1" />
              </svg>
              <div className="relative z-10 flex flex-col items-center gap-2">
                <div className="w-9 h-9 rounded-full bg-[#283D2B] text-white flex items-center justify-center shadow">
                  <MapPin className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-[#182018]">Oro Verde Huilerie</span>
                <span className="text-[11px] text-[#475145] max-w-[26ch]">
                  {settings?.millAddress[language]}
                </span>
              </div>
            </div>

            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-white border border-[#D5CEBF] hover:border-[#283D2B] text-[#182018] text-xs font-semibold rounded-md transition-colors"
            >
              <span>{t.contact.openGoogleMaps}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export const LegalView: React.FC<{ slug: string }> = ({ slug }) => {
  const { language, bootstrap, navigate, t } = useApp();
  const page = bootstrap?.legalPages.find((p) => p.slug === slug);

  if (!page) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-[#5B6358]">Document not found.</p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="px-4 py-2 bg-[#283D2B] text-white text-sm rounded-md cursor-pointer"
        >
          {t.nav.shop}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="space-y-2 border-b border-[#E6E1D6] pb-6">
        <h1 className="font-display text-4xl font-semibold text-[#182018]">{page.title[language]}</h1>
        <p className="text-xs text-[#5B6358] font-mono tabular-nums">
          {page.updatedAt.slice(0, 10)}
        </p>
      </div>
      <div className="bg-white border border-[#E6E1D6] rounded-lg p-6 sm:p-8 text-sm sm:text-base text-[#343C32] leading-relaxed whitespace-pre-line">
        {page.content[language]}
      </div>
      {bootstrap?.siteSettings.taxComplianceNote && (
        <p className="text-xs text-[#5B6358]">{bootstrap.siteSettings.taxComplianceNote[language]}</p>
      )}
    </div>
  );
};
