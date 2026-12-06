import type { Language } from '../../shared/types.ts';

export const COUNTRIES = [
  { code: 'TN', name: { fr: 'Tunisie', ar: 'تونس', en: 'Tunisia' } },
  { code: 'CA', name: { fr: 'Canada', ar: 'كندا', en: 'Canada' } },
  { code: 'FR', name: { fr: 'France', ar: 'فرنسا', en: 'France' } },
  { code: 'US', name: { fr: 'États-Unis', ar: 'الولايات المتحدة', en: 'United States' } },
  { code: 'GB', name: { fr: 'Royaume-Uni', ar: 'المملكة المتحدة', en: 'United Kingdom' } },
  { code: 'DE', name: { fr: 'Allemagne', ar: 'ألمانيا', en: 'Germany' } },
  { code: 'IT', name: { fr: 'Italie', ar: 'إيطاليا', en: 'Italy' } },
  { code: 'ES', name: { fr: 'Espagne', ar: 'إسبانيا', en: 'Spain' } },
  { code: 'BE', name: { fr: 'Belgique', ar: 'بلجيكا', en: 'Belgium' } },
  { code: 'CH', name: { fr: 'Suisse', ar: 'سويسرا', en: 'Switzerland' } },
];

export const TRANSLATIONS: Record<
  Language,
  {
    seo: {
      title: string;
      description: string;
    };
    nav: {
      home: string;
      shop: string;
      story: string;
      production: string;
      track: string;
      contact: string;
      account: string;
      admin: string;
      bag: string;
      market: string;
      markets: { TN: string; CA: string; INTL: string };
    };
    hero: {
      kicker: string;
      headline: string;
      subheadline: string;
      ctaPrimary: string;
      ctaSecondary: string;
      pillar1Title: string;
      pillar1Body: string;
      pillar2Title: string;
      pillar2Body: string;
      pillar3Title: string;
      pillar3Body: string;
    };
    home: {
      featuredTitle: string;
      featuredSubtitle: string;
      viewAll: string;
      bestSellersTitle: string;
      whyTitle: string;
      whySubtitle: string;
      whyPoints: { title: string; body: string }[];
      processTitle: string;
      processSteps: { step: string; title: string; body: string }[];
      testimonialsTitle: string;
      testimonials: { quote: string; author: string; role: string }[];
      deliveryTitle: string;
      deliverySubtitle: string;
      newsletterTitle: string;
      newsletterSubtitle: string;
      newsletterPlaceholder: string;
      newsletterBtn: string;
      newsletterSuccess: string;
      viewProduction: string;
      contactTitle: string;
      contactSubtitle: string;
      contactCta: string;
      millHours: string;
    };
    shop: {
      title: string;
      subtitle: string;
      allCategories: string;
      destinationFilter: string;
      inStock: string;
      lowStock: string;
      outOfStock: string;
      addToCart: string;
      notShippable: string;
      fromPrice: string;
      demoPrice: string;
      demoCatalogBanner: string;
      noProducts: string;
    };
    product: {
      backToShop: string;
      origin: string;
      extraction: string;
      harvest: string;
      cultivar: string;
      selectSize: string;
      quantity: string;
      availability: string;
      tastingNotes: string;
      technicalInfo: string;
      shippingNotice: string;
      relatedTitle: string;
      organicNotice: string;
    };
    story: {
      title: string;
      subtitle: string;
      p1Title: string;
      p1Body: string;
      p2Title: string;
      p2Body: string;
      p3Title: string;
      p3Body: string;
    };
    productionPage: {
      kicker: string;
      title: string;
      subtitle: string;
      specs: { label: string; value: string }[];
      harvestTitle: string;
      harvestBody: string;
      millTitle: string;
      millBody: string;
      storageTitle: string;
      storageBody: string;
      cultivarsTitle: string;
      cultivars: string[];
      blendsTitle: string;
      blends: string[];
      packagingFormatsTitle: string;
      packagingFormats: string[];
      ctaShop: string;
    };
    contact: {
      title: string;
      subtitle: string;
      formTitle: string;
      name: string;
      email: string;
      phone: string;
      subject: string;
      message: string;
      send: string;
      sentSuccess: string;
      directTitle: string;
      whatsappBtn: string;
      mapTitle: string;
      openGoogleMaps: string;
      coordinates: string;
    };
    cart: {
      title: string;
      empty: string;
      browseShop: string;
      subtotal: string;
      shippingCalc: string;
      checkoutBtn: string;
      remove: string;
    };
    checkout: {
      title: string;
      contactSection: string;
      shippingSection: string;
      fullName: string;
      email: string;
      phone: string;
      country: string;
      city: string;
      postalCode: string;
      address: string;
      billingDifferent: string;
      billingAddress: string;
      createAccount: string;
      password: string;
      shippingMethod: string;
      couponCode: string;
      applyCoupon: string;
      summary: string;
      subtotal: string;
      discount: string;
      shipping: string;
      freeShipping: string;
      tax: string;
      total: string;
      payableNow: string;
      freeThresholdMsg: string;
      payBtn: string;
      processing: string;
      testModeNotice: string;
      liveModeNotice: string;
      visualPreviewBanner: string;
      paymentMethodTitle: string;
      cardMethod: string;
      applePayMethod: string;
      googlePayMethod: string;
      cardHolderLabel: string;
      cardNumberLabel: string;
      cardExpiryLabel: string;
      cardCvcLabel: string;
      previewOrderBtn: string;
      visualConfirmedTitle: string;
      visualConfirmedBody: string;
      demoRefLabel: string;
      backToHome: string;
    };
    paymentGateway: {
      testBannerTitle: string;
      testBannerBody: string;
      liveSetupTitle: string;
      orderRef: string;
      txRef: string;
      amountDue: string;
      methodsLabel: string;
      simulateSuccess: string;
      simulateFail: string;
      simulateCancel: string;
      simulatePending: string;
    };
    order: {
      confirmedTitle: string;
      pendingTitle: string;
      failedTitle: string;
      cancelledTitle: string;
      trackTitle: string;
      trackSubtitle: string;
      orderNumberLabel: string;
      emailLabel: string;
      lookupBtn: string;
      paymentStatus: string;
      fulfillmentStatus: string;
      carrier: string;
      trackingNumber: string;
      printInvoice: string;
      invoiceTitle: string;
      retryPayment: string;
      statuses: Record<string, string>;
    };
    account: {
      title: string;
      signIn: string;
      register: string;
      resetPassword: string;
      logout: string;
      email: string;
      password: string;
      fullName: string;
      phone: string;
      profileTab: string;
      ordersTab: string;
      addressesTab: string;
      supportTab: string;
      saveProfile: string;
      addAddress: string;
      sendSupport: string;
      resetStep1: string;
      resetCodeLabel: string;
      newPasswordLabel: string;
    };
    footer: {
      rights: string;
      legalTitle: string;
      contactTitle: string;
      adminAccess: string;
    };
  }
> = {
  fr: {
    seo: {
      title: 'Oro Verde – Huilerie & Boutique Internationale d’Huile d’Olive',
      description:
        'Découvrez les huiles d’olive vierge extra pressées à froid Oro Verde. Expédition internationale vers la Tunisie, le Canada et l’Europe.',
    },
    nav: {
      home: 'Accueil',
      shop: 'Boutique',
      story: 'À propos',
      production: 'Notre Production',
      track: 'Suivi',
      contact: 'Contact',
      account: 'Compte',
      admin: 'Administration',
      bag: 'Panier',
      market: 'Marché',
      markets: { TN: 'Tunisie (TND)', CA: 'Canada (CAD)', INTL: 'International (EUR)' },
    },
    hero: {
      kicker: 'Huilerie Familiale · Récolte 2025 / 2026',
      headline: 'L’huile d’olive d’exception, pressée au cœur des oliveraies.',
      subheadline:
        'Cueillies à la main et extraites à froid dans les six heures suivant la récolte, nos cuvées voyagent directement de notre moulin jusqu’à votre table au Canada, en Tunisie et à l’international.',
      ctaPrimary: 'Acheter maintenant',
      ctaSecondary: 'Découvrir l’huilerie',
      pillar1Title: 'Extraction à froid < 24°C',
      pillar1Body: 'Pressurage mécanique continu préservant arômes végétaux et fraîcheur.',
      pillar2Title: 'Traçabilité par lot',
      pillar2Body: 'Chaque bouteille indique le terroir, le cultivar et la campagne de récolte.',
      pillar3Title: 'Expédition contrôlée',
      pillar3Body: 'Envois suivis vers la Tunisie, le Canada et les destinations autorisées.',
    },
    home: {
      featuredTitle: 'Sélections de l’Huilerie',
      featuredSubtitle: 'Nos huiles vierge extra, récoltes précoces et coffrets dégustation disponibles à la commande.',
      viewAll: 'Voir tout le catalogue',
      bestSellersTitle: 'Les Plus Demandées',
      whyTitle: 'Pourquoi choisir Oro Verde ?',
      whySubtitle: 'Un contrôle intégral du verger jusqu’à la mise en bouteille.',
      whyPoints: [
        {
          title: 'Maîtrise directe au moulin',
          body: 'Aucun intermédiaire : les olives arrivent au moulin en caisses aérées le jour même de la cueillette.',
        },
        {
          title: 'Conditionnement anti-oxydation',
          body: 'Verre teinté foncé et céramique opaque pour protéger l’huile de la lumière pendant le transport.',
        },
        {
          title: 'Transparence tarifaire et douanière',
          body: 'Devises, taxes configurables et restrictions alimentaires affichées clairement avant tout paiement.',
        },
      ],
      processTitle: 'De l’arbre au flacon',
      processSteps: [
        {
          step: '01',
          title: 'Cueillette sélective',
          body: 'Olives Chetoui et Chemlali récoltées par peignage manuel sans contact avec le sol.',
        },
        {
          step: '02',
          title: 'Effeuillage et lavage à l’eau claire',
          body: 'Élimination immédiate des feuilles et rinçage à température ambiante avant broyage.',
        },
        {
          step: '03',
          title: 'Extraction mécanique à froid',
          body: 'Malaxage court sous atmosphère contrôlée à moins de 24°C sans aucun solvant.',
        },
        {
          step: '04',
          title: 'Repos en cuve inox et embouteillage',
          body: 'Décantation naturelle sous azote et mise en bouteille à la demande pour préserver le fruité.',
        },
      ],
      testimonialsTitle: 'Retours de nos clients & chefs',
      testimonials: [
        {
          quote:
            '« La Récolte Précoce apporte une intensité herbacée remarquable sur nos poissons grillés à Montréal. L’emballage est arrivé intact en sept jours. »',
          author: 'Karim Benali',
          role: 'Chef de cuisine, Bistro Côte-des-Neiges (Montréal)',
        },
        {
          quote:
            '« Nous commandons régulièrement la Cuvée du Domaine en cartons pour nos coffrets gastronomiques d’entreprise à Tunis et à Paris. »',
          author: 'Claire Deschamps',
          role: 'Acheteuse épicerie fine, Maison Deschamps (Lyon)',
        },
        {
          quote:
            '« Un goût pur d’amande verte et d’artichaut sans lourdeur. La traçabilité par campagne de récolte fait toute la différence. »',
          author: 'Nadia Trabelsi',
          role: 'Cliente fidèle, Sousse & Ottawa',
        },
      ],
      deliveryTitle: 'Livraison internationale & règles alimentaires',
      deliverySubtitle:
        'Nous expédions directement en Tunisie, au Canada et vers une sélection de pays européens et nord-américains. Les frais sont calculés au poids réel du colis.',
      newsletterTitle: 'Carnet de récolte Oro Verde',
      newsletterSubtitle: 'Recevez l’ouverture des nouvelles campagnes d’octobre et la disponibilité des éditions limitées.',
      newsletterPlaceholder: 'votre@email.com',
      newsletterBtn: 'S’inscrire',
      newsletterSuccess: 'Merci, votre adresse est enregistrée pour la prochaine récolte.',
      viewProduction: 'Découvrir notre production',
      contactTitle: 'Contacter l’huilerie',
      contactSubtitle: 'Commandes directes, exportation vers le Canada et l’Europe, et visites sur rendez-vous.',
      contactCta: 'Accéder à la page Contact',
      millHours: 'Lun – Sam · 08:30 – 17:30 CET',
    },
    shop: {
      title: 'Boutique Oro Verde',
      subtitle: 'Huiles d’olive vierge extra, vierge, éditions spéciales et coffrets cadeaux.',
      allCategories: 'Toutes les catégories',
      destinationFilter: 'Destination de livraison',
      inStock: 'En stock',
      lowStock: 'Stock limité',
      outOfStock: 'Rupture de stock',
      addToCart: 'Ajouter au panier',
      notShippable: 'Non expédiable vers cette destination',
      fromPrice: 'À partir de',
      demoPrice: 'Prix démo',
      demoCatalogBanner: 'Aperçu visuel Phase 1 : les prix affichés sont des tarifs de démonstration à titre indicatif.',
      noProducts: 'Aucun produit disponible dans cette catégorie pour le moment.',
    },
    product: {
      backToShop: 'Retour à la boutique',
      origin: 'Origine',
      extraction: 'Méthode d’extraction',
      harvest: 'Récolte',
      cultivar: 'Variété d’olive',
      selectSize: 'Format disponible',
      quantity: 'Quantité',
      availability: 'Disponibilité',
      tastingNotes: 'Notes de dégustation',
      technicalInfo: 'Informations techniques & conservation',
      shippingNotice: 'Vérification d’expédition',
      relatedTitle: 'Vous aimerez aussi',
      organicNotice: 'Mention d’origine et certification',
    },
    story: {
      title: 'Notre Histoire & Savoir-Faire',
      subtitle: 'Une huilerie enracinée dans le terroir méditerranéen, tournée vers l’exigence internationale.',
      p1Title: 'L’héritage du domaine',
      p1Body:
        'Oro Verde est née de la volonté de réunir vergers familiaux et extraction de précision. Implantée entre les collines calcaires du Nord et le Sahel tunisien, notre huilerie travaille exclusivement des variétés méditerranéennes adaptées au climat sec.',
      p2Title: 'Le respect absolu du fruit',
      p2Body:
        'La qualité d’une huile se joue dans les premières heures après la cueillette. Chaque lot est réceptionné, trié et pressé à froid sous 24°C le jour même afin d’éviter toute fermentation et de préserver l’équilibre aromatique naturel.',
      p3Title: 'Transparence sans promesses exagérées',
      p3Body:
        'Nous ne revendiquons aucune certification ou analyse non vérifiée : chaque cuvée indique fidèlement son année de récolte, son mode d’extraction et son statut exact de production.',
    },
    productionPage: {
      kicker: 'Méthode du Moulin · Extraction Continue à Froid',
      title: 'Notre Production & Qualité',
      subtitle: 'Chaque étape entre l’oliveraie et la cuve est maîtrisée au sein de notre moulin pour préserver les polyphénols et le fruité vert.',
      specs: [
        { label: 'Fenêtre de récolte', value: 'Oct – Jan' },
        { label: 'Délai cueillette-pressage', value: '< 6 heures' },
        { label: 'Température d’extraction', value: '< 24°C' },
        { label: 'Conservation', value: 'Inox sous azote' },
      ],
      harvestTitle: '1. Cueillette précoce et transport aéré',
      harvestBody:
        'Les olives Chetoui et Chemlali sont cueillies à la main et transportées en caisses ajourées afin d’éviter tout écrasement ou échauffement avant l’arrivée au moulin.',
      millTitle: '2. Lavage à l’eau claire et extraction deux phases',
      millBody:
        'Après effeuillage et rinçage, les olives passent en broyage mécanique puis en malaxage court sous 24°C. Notre décanteur centrifuge à deux phases sépare l’huile sans ajout d’eau chaude ni solvants.',
      storageTitle: '3. Repos en cuve inox et mise en bouteille à la demande',
      storageBody:
        'L’huile décante naturellement en cuves en acier inoxydable inertées à l’azote, à l’abri de l’oxygène et de la lumière, avant d’être embouteillée en verre teinté ou céramique.',
      cultivarsTitle: 'Nos variétés d’olives',
      cultivars: ['Chetoui', 'Chemlali', 'Arbequina', 'Arbosana', 'Koroneiki', 'Oueslati'],
      blendsTitle: 'Nos assemblages',
      blends: ['Délicat', 'Medium', 'Intense'],
      packagingFormatsTitle: 'Nos formats de conditionnement',
      packagingFormats: ['Bouteilles en verre', 'PET alimentaire', 'Bidons métalliques'],
      ctaShop: 'Découvrir nos cuvées',
    },
    contact: {
      title: 'Contacter l’Huilerie',
      subtitle: 'Commandes particulières, exportation au Canada ou en Europe, et renseignements sur les récoltes.',
      formTitle: 'Envoyer un message',
      name: 'Nom complet',
      email: 'Adresse e-mail',
      phone: 'Téléphone',
      subject: 'Objet',
      message: 'Votre message',
      send: 'Envoyer le message',
      sentSuccess: 'Votre message a bien été transmis à notre équipe.',
      directTitle: 'Coordonnées directes',
      whatsappBtn: 'Écrire sur WhatsApp',
      mapTitle: 'Localisation du moulin',
      openGoogleMaps: 'Ouvrir dans Google Maps',
      coordinates: 'Coordonnées GPS',
    },
    cart: {
      title: 'Votre Panier',
      empty: 'Votre panier est actuellement vide.',
      browseShop: 'Explorer la boutique',
      subtotal: 'Sous-total',
      shippingCalc: 'Frais de port et taxes calculés à la commande selon la destination.',
      checkoutBtn: 'Passer la commande',
      remove: 'Retirer',
    },
    checkout: {
      title: 'Finaliser la commande',
      contactSection: 'Coordonnées du client',
      shippingSection: 'Adresse de livraison',
      fullName: 'Nom complet',
      email: 'Adresse e-mail',
      phone: 'Téléphone',
      country: 'Pays de livraison',
      city: 'Ville',
      postalCode: 'Code postal',
      address: 'Adresse complète',
      billingDifferent: 'Utiliser une adresse de facturation différente',
      billingAddress: 'Adresse de facturation complète',
      createAccount: 'Créer un compte client pour suivre mes commandes',
      password: 'Mot de passe (8 caractères min.)',
      shippingMethod: 'Mode d’expédition',
      couponCode: 'Code promo',
      applyCoupon: 'Appliquer',
      summary: 'Récapitulatif vérifié',
      subtotal: 'Sous-total',
      discount: 'Remise',
      shipping: 'Livraison',
      freeShipping: 'Offerte',
      tax: 'Taxes applicables',
      total: 'Total commande',
      payableNow: 'Montant payable au prestataire',
      freeThresholdMsg: 'Plus que {amount} pour la livraison offerte sur cette zone.',
      payBtn: 'Procéder au paiement sécurisé',
      processing: 'Préparation de la session...',
      testModeNotice:
        'MODE TEST ACTIF : Aucun prélèvement bancaire réel ne sera effectué tant que les clés Stripe et l’éligibilité du pays vendeur ne sont pas activées.',
      liveModeNotice: 'Passerelle de paiement en ligne sécurisée (Visa, Mastercard, Amex, Apple Pay, Google Pay).',
      visualPreviewBanner:
        'APERÇU VISUEL (PHASE 1) : Maquette de paiement complète pour validation design. Aucune transaction bancaire réelle n’est exécutée.',
      paymentMethodTitle: 'Mode de paiement (aperçu visuel)',
      cardMethod: 'Carte bancaire (Visa · Mastercard · Amex)',
      applePayMethod: 'Apple Pay',
      googlePayMethod: 'Google Pay',
      cardHolderLabel: 'Titulaire de la carte',
      cardNumberLabel: 'Numéro de carte (visuel)',
      cardExpiryLabel: 'Expiration',
      cardCvcLabel: 'CVC',
      previewOrderBtn: 'Confirmer l’aperçu de commande',
      visualConfirmedTitle: 'Aperçu visuel — Commande enregistrée (Démo)',
      visualConfirmedBody:
        'Ceci est l’écran de confirmation visuel pour la revue Phase 1. Aucun prélèvement bancaire ni paiement en ligne n’a été traité.',
      demoRefLabel: 'Référence démo',
      backToHome: 'Retour à l’accueil',
    },
    paymentGateway: {
      testBannerTitle: 'PASSERELLE DE PAIEMENT — MODE TEST',
      testBannerBody:
        'Cette interface simule une session hébergée sécurisée avec webhook signé HMAC. Aucune carte réelle n’est débitée.',
      liveSetupTitle: 'Prérequis pour activer le mode réel (LIVE)',
      orderRef: 'Commande',
      txRef: 'Référence transaction',
      amountDue: 'Montant à régler',
      methodsLabel: 'Moyens pris en charge par le prestataire',
      simulateSuccess: 'Valider le paiement (Test Réussi)',
      simulateFail: 'Simuler un refus bancaire (Échec)',
      simulateCancel: 'Annuler le paiement',
      simulatePending: 'Laisser en attente',
    },
    order: {
      confirmedTitle: 'Commande confirmée & payée',
      pendingTitle: 'Paiement en attente de confirmation',
      failedTitle: 'Paiement refusé — commande non payée',
      cancelledTitle: 'Paiement annulé',
      trackTitle: 'Suivi de commande',
      trackSubtitle: 'Consultez le statut de paiement, l’expédition et imprimez votre facture.',
      orderNumberLabel: 'Numéro de commande',
      emailLabel: 'E-mail de commande',
      lookupBtn: 'Rechercher',
      paymentStatus: 'Statut du paiement',
      fulfillmentStatus: 'Statut logistique',
      carrier: 'Transporteur',
      trackingNumber: 'Numéro de suivi',
      printInvoice: 'Imprimer / Télécharger la facture',
      invoiceTitle: 'Facture Oro Verde',
      retryPayment: 'Réessayer le paiement',
      statuses: {
        PENDING: 'En attente',
        PAID: 'Payée',
        FAILED: 'Échouée',
        CANCELLED: 'Annulée',
        REFUNDED: 'Remboursée',
        PARTIALLY_REFUNDED: 'Partiellement remboursée',
        AWAITING_PAYMENT: 'Attente paiement',
        PREPARING: 'En préparation au moulin',
        SHIPPED: 'Expédiée',
        DELIVERED: 'Livrée',
      },
    },
    account: {
      title: 'Espace Client',
      signIn: 'Connexion',
      register: 'Créer un compte',
      resetPassword: 'Mot de passe oublié',
      logout: 'Déconnexion',
      email: 'Adresse e-mail',
      password: 'Mot de passe',
      fullName: 'Nom complet',
      phone: 'Téléphone',
      profileTab: 'Profil',
      ordersTab: 'Mes commandes',
      addressesTab: 'Adresses enregistrées',
      supportTab: 'Assistance',
      saveProfile: 'Enregistrer le profil',
      addAddress: 'Ajouter une adresse',
      sendSupport: 'Envoyer la demande',
      resetStep1: 'Recevoir un code de réinitialisation',
      resetCodeLabel: 'Code de vérification',
      newPasswordLabel: 'Nouveau mot de passe',
    },
    footer: {
      rights: 'Tous droits réservés.',
      legalTitle: 'Informations légales',
      contactTitle: 'Huilerie & Export',
      adminAccess: 'Accès Administration',
    },
  },
  ar: {
    seo: {
      title: 'أوروفردي – معصرة ومتجر دولي لزيت الزيتون البكر الممتاز',
      description:
        'اكتشف زيوت الزيتون البكر الممتاز المعصورة على البارد من معصرة أوروفردي. شحن دولي إلى تونس وكندا وأوروبا.',
    },
    nav: {
      home: 'الرئيسية',
      shop: 'المتجر',
      story: 'من نحن',
      production: 'إنتاجنا',
      track: 'تتبع الطلب',
      contact: 'اتصل بنا',
      account: 'حسابي',
      admin: 'الإدارة',
      bag: 'السلة',
      market: 'السوق',
      markets: { TN: 'تونس (TND)', CA: 'كندا (CAD)', INTL: 'دولي (EUR)' },
    },
    hero: {
      kicker: 'معصرة عائلية · موسم قطف 2025 / 2026',
      headline: 'زيت زيتون استثنائي معصور على البارد في قلب البساتين.',
      subheadline:
        'تُقطف ثمار الزيتون يدوياً وتُعصر خلال ست ساعات من الحصاد، لتصل مباشرة من معصرتنا إلى مائدتك في تونس وكندا ومختلف الوجهات الدولية.',
      ctaPrimary: 'تسوق الآن',
      ctaSecondary: 'اكتشف المعصرة',
      pillar1Title: 'عصر على البارد < 24°م',
      pillar1Body: 'عصر ميكانيكي يحافظ على النكهة النباتية الطازجة وجودة الزيت.',
      pillar2Title: 'تتبع كامل للمصدر',
      pillar2Body: 'توثيق واضح للمنطقة والصنف وموسم القطف على كل قارورة.',
      pillar3Title: 'شحن دولي منظم',
      pillar3Body: 'توصيل متتبع إلى تونس وكندا والدول المسموح استيراد الغذاء إليها.',
    },
    home: {
      featuredTitle: 'مختارات المعصرة',
      featuredSubtitle: 'زيوت بكر ممتازة، قطفة مبكرة وصناديق هدايا متوفرة للطلب المباشر.',
      viewAll: 'عرض جميع المنتجات',
      bestSellersTitle: 'الأكثر طلباً',
      whyTitle: 'لماذا تختار أوروفردي؟',
      whySubtitle: 'إشراف مباشر من البستان حتى التعبئة والتغليف.',
      whyPoints: [
        {
          title: 'إشراف مباشر داخل المعصرة',
          body: 'بدون وسطاء: تصل الثمار في صناديق مهواة وتُعصر في نفس يوم القطف.',
        },
        {
          title: 'تعبئة تحمي من الأكسدة',
          body: 'قوارير زجاجية داكنة وخزفية معتمة لحماية الزيت من الضوء أثناء الشحن.',
        },
        {
          title: 'وضوح الأسعار والجمارك',
          body: 'عرض العملات والضرائب والقيود الغذائية للوجهة بشكل شفاف قبل الدفع.',
        },
      ],
      processTitle: 'من الشجرة إلى القارورة',
      processSteps: [
        {
          step: '01',
          title: 'قطف يدوي انتقائي',
          body: 'جني أصناف الشتوي والشملالي بعناية ودون ملامسة الثمار للأرض.',
        },
        {
          step: '02',
          title: 'فرز وغسل بالماء العذب',
          body: 'إزالة الأوراق فوراً وغسل الثمار قبل الطحن مباشرة.',
        },
        {
          step: '03',
          title: 'عصر ميكانيكي على البارد',
          body: 'عجن قصير في درجة حرارة أقل من 24 درجة مئوية دون أي مذيبات.',
        },
        {
          step: '04',
          title: 'تخزين في خزانات فولاذية وتعبئة',
          body: 'تصفية طبيعية وحفظ محكم ثم تعبئة عند الطلب للحفاظ على النضارة.',
        },
      ],
      testimonialsTitle: 'آراء عملائنا والطهاة',
      testimonials: [
        {
          quote:
            '« القطفة المبكرة تمنح أطباقنا في مونتريال نكهة عشبية واضحة ومتوازنة. وصلت الشحنة مغلفة بعناية خلال سبعة أيام. »',
          author: 'كريم بن علي',
          role: 'طاهٍ تنفيذي، مطعم كوت دي نيج (مونتريال)',
        },
        {
          quote:
            '« نعتمد على إصدار الضيعة في هدايا الشركات الغذائية في تونس وباريس لجودته الثابتة وتغليفه الأنيق. »',
          author: 'كلير ديشان',
          role: 'مسؤولة مشتريات غذائية، ليون',
        },
        {
          quote:
            '« مذاق أصيل للوز الأخضر والخرشوف مع شفافية تامة في معلومات الحصاد والشحن الدولي. »',
          author: 'نادية الطرابلسي',
          role: 'عميلة دائمة، سوسة وأوتاوا',
        },
      ],
      deliveryTitle: 'الشحن الدولي ومتطلبات الاستيراد الغذائي',
      deliverySubtitle:
        'نشحن إلى تونس وكندا ومجموعة من الدول الأوروبية والأمريكية. تُحتسب تكلفة الشحن بدقة حسب الوزن والوجهة.',
      newsletterTitle: 'نشرة موسم القطف',
      newsletterSubtitle: 'كن أول من يعلم بتوفر عصرة أكتوبر والإصدارات الموسمية المحدودة.',
      newsletterPlaceholder: 'name@email.com',
      newsletterBtn: 'اشتراك',
      newsletterSuccess: 'شكراً لك، تم تسجيل بريدك الإلكتروني بنجاح.',
      viewProduction: 'اكتشف مراحل الإنتاج',
      contactTitle: 'التواصل مع المعصرة',
      contactSubtitle: 'للطلبات المباشرة، التصدير إلى كندا وأوروبا، وزيارات المعصرة بموعد مسبق.',
      contactCta: 'فتح صفحة التواصل',
      millHours: 'الإثنين – السبت · 08:30 – 17:30 CET',
    },
    shop: {
      title: 'متجر أوروفردي',
      subtitle: 'زيت زيتون بكر ممتاز، بكر، إصدارات خاصة وصناديق هدايا.',
      allCategories: 'جميع الفئات',
      destinationFilter: 'وجهة التوصيل',
      inStock: 'متوفر',
      lowStock: 'كمية محدودة',
      outOfStock: 'نفد المخزون',
      addToCart: 'أضف إلى السلة',
      notShippable: 'الشحن غير متاح لهذه الوجهة',
      fromPrice: 'ابتداءً من',
      demoPrice: 'سعر تجريبي',
      demoCatalogBanner: 'معاينة بصرية (المرحلة 1): الأسعار المعروضة هي أسعار تجريبية لأغراض العرض والتصميم.',
      noProducts: 'لا توجد منتجات متاحة في هذه الفئة حالياً.',
    },
    product: {
      backToShop: 'العودة إلى المتجر',
      origin: 'المنشأ',
      extraction: 'طريقة العصر',
      harvest: 'موسم القطف',
      cultivar: 'الصنف',
      selectSize: 'الأحجام المتوفرة',
      quantity: 'الكمية',
      availability: 'التوفر',
      tastingNotes: 'ملاحظات التذوق',
      technicalInfo: 'المعلومات التقنية والحفظ',
      shippingNotice: 'التحقق من الشحن',
      relatedTitle: 'منتجات ذات صلة',
      organicNotice: 'بيان المنشأ والاعتماد',
    },
    story: {
      title: 'من نحن والحرفية',
      subtitle: 'معصرة متجذرة في التراث المتوسطي وتلتزم بأعلى معايير التصدير.',
      p1Title: 'إرث الضيعة',
      p1Body:
        'تأسست أوروفردي للجمع بين العناية بالبساتين العائلية ودقة العصر الحديث. تقع معصرتنا بين تلال الشمال والساحل التونسي وتختص بالأصناف الأصيلة المتكيفة مع المناخ المتوسطي.',
      p2Title: 'احترام الثمرة',
      p2Body:
        'تتحدد جودة زيت الزيتون خلال الساعات الأولى بعد القطف. تُستقبل الثمار وتُعصر على البارد دون 24°م في اليوم نفسه للحفاظ على التوازن العطري الطبيعي.',
      p3Title: 'شفافية تامة بدون ادعاءات مبالغ فيها',
      p3Body:
        'لا نعرض شهادات عضوية أو نتائج مخبرية غير موثقة؛ كل منتج يوضح بدقة سنة القطف وطريقة الاستخلاص وحالة التوفر الفعلية.',
    },
    productionPage: {
      kicker: 'منهجية المعصرة · استخلاص مستمر على البارد',
      title: 'إنتاجنا ومعايير الجودة',
      subtitle: 'يتم التحكم في كل مرحلة بين البستان والخزان داخل معصرتنا للحفاظ على الطزاجة والنكهات النباتية.',
      specs: [
        { label: 'فترة القطف', value: 'أكتوبر – يناير' },
        { label: 'المدة حتى العصر', value: '< 6 ساعات' },
        { label: 'حرارة العصر', value: '< 24°م' },
        { label: 'التخزين', value: 'فولاذ مقاوم للصدأ' },
      ],
      harvestTitle: '1. القطف المبكر والنقل المهوى',
      harvestBody:
        'تُقطف ثمار الشتوي والشملالي يدوياً وتُوضع في صناديق مثقبة مهواة لتفادي أي تكدس أو ارتفاع في الحرارة قبل وصولها للمعصرة.',
      millTitle: '2. الغسل بالماء العذب والاستخلاص ثنائي الطور',
      millBody:
        'بعد إزالة الأوراق والغسل، تُطحن الثمار وتُعجن لفترة قصيرة تحت 24°م، ثم يُفصل الزيت عبر جهاز طرد مركزي ثنائي الطور دون ماء ساخن أو مذيبات.',
      storageTitle: '3. الحفظ في خزانات فولاذية والتعبئة عند الطلب',
      storageBody:
        'يستقر الزيت طبيعياً في خزانات من الفولاذ المقاوم للصدأ محمية بالنيتروجين بعيداً عن الضوء والأكسجين، ثم يُعبأ في زجاج داكن أو خزف.',
      cultivarsTitle: 'أصناف الزيتون لدينا',
      cultivars: ['الشتوي (Chetoui)', 'الشملالي (Chemlali)', 'Arbequina', 'Arbosana', 'Koroneiki', 'الوسلاتي (Oueslati)'],
      blendsTitle: 'توليفاتنا',
      blends: ['خفيف (Délicat)', 'متوسط (Medium)', 'قوي (Intense)'],
      packagingFormatsTitle: 'أنواع التعبئة',
      packagingFormats: ['قوارير زجاجية', 'عبوات PET غذائية', 'صفائح معدنية'],
      ctaShop: 'تصفح منتجاتنا',
    },
    contact: {
      title: 'التواصل مع المعصرة',
      subtitle: 'للطلبات الخاصة، التصدير إلى كندا وأوروبا، والاستفسارات.',
      formTitle: 'أرسل رسالة',
      name: 'الاسم الكامل',
      email: 'البريد الإلكتروني',
      phone: 'رقم الهاتف',
      subject: 'الموضوع',
      message: 'الرسالة',
      send: 'إرسال الرسالة',
      sentSuccess: 'تم استلام رسالتك وسيتواصل معك فريقنا قريباً.',
      directTitle: 'بيانات التواصل المباشر',
      whatsappBtn: 'تواصل عبر واتساب',
      mapTitle: 'موقع المعصرة',
      openGoogleMaps: 'فتح في خرائط Google',
      coordinates: 'الإحداثيات',
    },
    cart: {
      title: 'سلة التسوق',
      empty: 'سلة التسوق فارغة حالياً.',
      browseShop: 'تصفح المتجر',
      subtotal: 'المجموع الفرعي',
      shippingCalc: 'تُحتسب تكلفة الشحن والضرائب عند إتمام الطلب حسب الوجهة.',
      checkoutBtn: 'إتمام الشراء',
      remove: 'إزالة',
    },
    checkout: {
      title: 'إتمام الطلب',
      contactSection: 'معلومات العميل',
      shippingSection: 'عنوان التوصيل',
      fullName: 'الاسم الكامل',
      email: 'البريد الإلكتروني',
      phone: 'رقم الهاتف',
      country: 'دولة التوصيل',
      city: 'المدينة',
      postalCode: 'الرمز البريدي',
      address: 'العنوان الكامل',
      billingDifferent: 'استخدام عنوان فواتير مختلف',
      billingAddress: 'عنوان الفواتير الكامل',
      createAccount: 'إنشاء حساب عميل لتتبع طلباتي',
      password: 'كلمة المرور (8 أحرف على الأقل)',
      shippingMethod: 'طريقة الشحن',
      couponCode: 'رمز الخصم',
      applyCoupon: 'تطبيق',
      summary: 'ملخص الطلب المؤكد',
      subtotal: 'المجموع الفرعي',
      discount: 'الخصم',
      shipping: 'الشحن',
      freeShipping: 'مجاني',
      tax: 'الضرائب المطبقة',
      total: 'الإجمالي',
      payableNow: 'المبلغ المستحق عبر البوابة',
      freeThresholdMsg: 'أضف منتجات بقيمة {amount} للحصول على شحن مجاني.',
      payBtn: 'الانتقال إلى الدفع الآمن',
      processing: 'جاري تجهيز جلسة الدفع...',
      testModeNotice:
        'وضع الاختبار (TEST MODE): لن يتم خصم أي مبالغ حقيقية قبل تفعيل مفاتيح Stripe والتحقق من أهلية الحساب التجاري.',
      liveModeNotice: 'بوابة دفع إلكترونية آمنة (Visa، Mastercard، Amex، Apple Pay، Google Pay).',
      visualPreviewBanner:
        'معاينة بصرية (المرحلة 1): تصميم واجهة الدفع للمراجعة البصرية فقط دون تنفيذ أي عملية دفع أو خصم مالي فعلي.',
      paymentMethodTitle: 'وسيلة الدفع (معاينة بصرية)',
      cardMethod: 'بطاقة بنكية (Visa · Mastercard · Amex)',
      applePayMethod: 'Apple Pay',
      googlePayMethod: 'Google Pay',
      cardHolderLabel: 'اسم حامل البطاقة',
      cardNumberLabel: 'رقم البطاقة (بصري)',
      cardExpiryLabel: 'تاريخ الانتهاء',
      cardCvcLabel: 'رمز الأمان CVC',
      previewOrderBtn: 'معاينة تأكيد الطلب',
      visualConfirmedTitle: 'معاينة بصرية — تم تأكيد الطلب (تجريبي)',
      visualConfirmedBody:
        'هذه شاشة تأكيد بصرية لمراجعة التصميم في المرحلة الأولى. لم تتم معالجة أي دفع حقيقي.',
      demoRefLabel: 'المرجع التجريبي',
      backToHome: 'العودة إلى الرئيسية',
    },
    paymentGateway: {
      testBannerTitle: 'بوابة الدفع الإلكتروني — وضع الاختبار',
      testBannerBody:
        'تحاكي هذه الصفحة بوابة دفع آمنة مع التحقق عبر Webhook موقع إلكترونياً. لا يتم سحب أي أموال حقيقية.',
      liveSetupTitle: 'متطلبات تفعيل الدفع الحقيقي (LIVE)',
      orderRef: 'رقم الطلب',
      txRef: 'مرجع المعاملة',
      amountDue: 'المبلغ المطلوب',
      methodsLabel: 'وسائل الدفع المدعومة',
      simulateSuccess: 'تأكيد الدفع (نجاح تجريبي)',
      simulateFail: 'محاكاة رفض البطاقة (فشل)',
      simulateCancel: 'إلغاء عملية الدفع',
      simulatePending: 'ترك الدفع قيد الانتظار',
    },
    order: {
      confirmedTitle: 'تم تأكيد الطلب والدفع بنجاح',
      pendingTitle: 'الطلب بانتظار تأكيد الدفع',
      failedTitle: 'فشل الدفع — الطلب غير مدفوع',
      cancelledTitle: 'تم إلغاء الدفع',
      trackTitle: 'تتبع الطلب',
      trackSubtitle: 'راجع حالة الدفع والشحن واطبع الفاتورة الخاصة بك.',
      orderNumberLabel: 'رقم الطلب',
      emailLabel: 'البريد الإلكتروني للطلب',
      lookupBtn: 'بحث',
      paymentStatus: 'حالة الدفع',
      fulfillmentStatus: 'حالة الشحن',
      carrier: 'شركة الشحن',
      trackingNumber: 'رقم التتبع',
      printInvoice: 'طباعة / تحميل الفاتورة',
      invoiceTitle: 'فاتورة أوروفردي',
      retryPayment: 'إعادة محاولة الدفع',
      statuses: {
        PENDING: 'قيد الانتظار',
        PAID: 'مدفوع',
        FAILED: 'فاشل',
        CANCELLED: 'ملغى',
        REFUNDED: 'مسترد',
        PARTIALLY_REFUNDED: 'مسترد جزئياً',
        AWAITING_PAYMENT: 'بانتظار الدفع',
        PREPARING: 'قيد التجهيز في المعصرة',
        SHIPPED: 'تم الشحن',
        DELIVERED: 'تم التسليم',
      },
    },
    account: {
      title: 'حساب العميل',
      signIn: 'تسجيل الدخول',
      register: 'إنشاء حساب',
      resetPassword: 'استعادة كلمة المرور',
      logout: 'تسجيل الخروج',
      email: 'البريد الإلكتروني',
      password: 'كلمة المرور',
      fullName: 'الاسم الكامل',
      phone: 'رقم الهاتف',
      profileTab: 'الملف الشخصي',
      ordersTab: 'طلباتي',
      addressesTab: 'العناوين المحفوظة',
      supportTab: 'الدعم الفني',
      saveProfile: 'حفظ البيانات',
      addAddress: 'إضافة عنوان',
      sendSupport: 'إرسال الطلب',
      resetStep1: 'إرسال رمز التحقق',
      resetCodeLabel: 'رمز التحقق',
      newPasswordLabel: 'كلمة المرور الجديدة',
    },
    footer: {
      rights: 'جميع الحقوق محفوظة.',
      legalTitle: 'الصفحات القانونية',
      contactTitle: 'المعصرة والتصدير',
      adminAccess: 'لوحة الإدارة',
    },
  },
  en: {
    seo: {
      title: 'Oro Verde – International Olive Oil Mill & Online Store',
      description:
        'Discover cold-extracted Extra Virgin olive oils crafted at the Oro Verde mill. International delivery to Canada, Tunisia, and Europe.',
    },
    nav: {
      home: 'Home',
      shop: 'Shop',
      story: 'About Us',
      production: 'Our Production',
      track: 'Track Order',
      contact: 'Contact',
      account: 'Account',
      admin: 'Admin',
      bag: 'Bag',
      market: 'Market',
      markets: { TN: 'Tunisia (TND)', CA: 'Canada (CAD)', INTL: 'International (EUR)' },
    },
    hero: {
      kicker: 'Family Mill · 2025 / 2026 Harvest',
      headline: 'Single-mill olive oil, cold-extracted at peak harvest.',
      subheadline:
        'Hand-picked in small lots and pressed within six hours of harvest, Oro Verde olive oils ship directly from our mill to tables across Canada, Tunisia, and international destinations.',
      ctaPrimary: 'Shop Now',
      ctaSecondary: 'Explore Our Mill',
      pillar1Title: 'Cold Extracted < 24°C',
      pillar1Body: 'Mechanical two-phase pressing preserving fresh green aromatics.',
      pillar2Title: 'Lot-Level Provenance',
      pillar2Body: 'Every bottle states cultivar, terroir, and exact harvest campaign.',
      pillar3Title: 'Controlled Shipping',
      pillar3Body: 'Tracked courier dispatch for Tunisia, Canada, and eligible destinations.',
    },
    home: {
      featuredTitle: 'Mill Selections',
      featuredSubtitle: 'Extra virgin pressings, early harvest editions, and presentation gift boxes.',
      viewAll: 'View Full Catalogue',
      bestSellersTitle: 'Best Sellers',
      whyTitle: 'Why Choose Oro Verde?',
      whySubtitle: 'Direct stewardship from olive grove to sealed bottle.',
      whyPoints: [
        {
          title: 'Direct Mill Control',
          body: 'No brokers: fruit arrives in ventilated crates and enters cold extraction the same day.',
        },
        {
          title: 'Light-Shielded Packaging',
          body: 'Dark UV-filtering glass and opaque ceramic vessels protect oil quality in transit.',
        },
        {
          title: 'Transparent Duties & Currencies',
          body: 'Exact exchange rates, configurable taxes, and destination rules displayed prior to payment.',
        },
      ],
      processTitle: 'From Grove to Bottle',
      processSteps: [
        {
          step: '01',
          title: 'Selective Hand Harvest',
          body: 'Chetoui and Chemlali olives combed directly from branches without ground contact.',
        },
        {
          step: '02',
          title: 'Leaf Removal & Fresh Wash',
          body: 'Immediate sorting and ambient-temperature rinsing prior to crushing.',
        },
        {
          step: '03',
          title: 'Mechanical Cold Extraction',
          body: 'Short malaxation below 24°C with zero chemical solvents.',
        },
        {
          step: '04',
          title: 'Stainless Resting & Bottling',
          body: 'Natural gravity settling and small-batch bottling to preserve vibrancy.',
        },
      ],
      testimonialsTitle: 'Customer & Chef Perspectives',
      testimonials: [
        {
          quote:
            '"The Early Harvest brings crisp green intensity to grilled fish in Montreal. The shipment arrived intact in seven days."',
          author: 'Karim Benali',
          role: 'Executive Chef, Bistro Côte-des-Neiges (Montreal)',
        },
        {
          quote:
            '"We order the Estate Cuvée regularly for gourmet corporate hampers across Tunis and Lyon."',
          author: 'Claire Deschamps',
          role: 'Fine Food Buyer, Maison Deschamps (Lyon)',
        },
        {
          quote:
            '"Clean green almond and artichoke character with clear harvest dates and dependable international delivery."',
          author: 'Nadia Trabelsi',
          role: 'Returning Customer, Sousse & Ottawa',
        },
      ],
      deliveryTitle: 'International Delivery & Food Import Rules',
      deliverySubtitle:
        'We ship to Tunisia, Canada, and approved European and US destinations. Shipping fees are calculated by parcel weight and destination zone.',
      newsletterTitle: 'Oro Verde Harvest Dispatch',
      newsletterSubtitle: 'Receive updates when October early-harvest pressings and limited editions release.',
      newsletterPlaceholder: 'you@example.com',
      newsletterBtn: 'Subscribe',
      newsletterSuccess: 'Thank you—your email is registered for the next harvest dispatch.',
      viewProduction: 'Explore Our Production',
      contactTitle: 'Contact the Mill',
      contactSubtitle: 'Direct orders, exports to Canada & Europe, and mill visits by appointment.',
      contactCta: 'Open Contact Page',
      millHours: 'Mon – Sat · 08:30 – 17:30 CET',
    },
    shop: {
      title: 'Oro Verde Shop',
      subtitle: 'Extra virgin, virgin, premium selections, special editions, and gift boxes.',
      allCategories: 'All Categories',
      destinationFilter: 'Delivery Destination',
      inStock: 'In Stock',
      lowStock: 'Low Stock',
      outOfStock: 'Out of Stock',
      addToCart: 'Add to Cart',
      notShippable: 'Not shippable to this destination',
      fromPrice: 'From',
      demoPrice: 'Demo price',
      demoCatalogBanner: 'Phase 1 Visual Preview: displayed prices are demonstration prices for design review.',
      noProducts: 'No products are currently available in this category.',
    },
    product: {
      backToShop: 'Back to Shop',
      origin: 'Origin',
      extraction: 'Extraction Method',
      harvest: 'Harvest',
      cultivar: 'Olive Cultivar',
      selectSize: 'Bottle Size',
      quantity: 'Quantity',
      availability: 'Availability',
      tastingNotes: 'Tasting Notes',
      technicalInfo: 'Technical & Storage Details',
      shippingNotice: 'Destination Eligibility',
      relatedTitle: 'Related Selections',
      organicNotice: 'Certification & Provenance Note',
    },
    story: {
      title: 'About Us & Craftsmanship',
      subtitle: 'A Mediterranean olive mill dedicated to harvest precision and honest provenance.',
      p1Title: 'Estate Heritage',
      p1Body:
        'Oro Verde brings together family-tended olive groves and modern cold-extraction discipline across Tunisia’s northern limestone hills and Sahel coast.',
      p2Title: 'Respect for the Fruit',
      p2Body:
        'Olive oil quality is decided within hours of picking. Every harvest crate is sorted, rinsed, and cold-pressed below 24°C on the same day.',
      p3Title: 'Verified Provenance Only',
      p3Body:
        'We never publish unverified lab certificates or invented organic claims. Every release states its genuine harvest season, cultivar, and pressing method.',
    },
    productionPage: {
      kicker: 'Mill Craft · Continuous Cold Extraction',
      title: 'Our Production & Quality',
      subtitle: 'Every stage from grove to sealed bottle is overseen inside our mill to preserve freshness and green fruit character.',
      specs: [
        { label: 'Harvest Window', value: 'Oct – Jan' },
        { label: 'Pressing Delay', value: '< 6 hours' },
        { label: 'Extraction Temp', value: '< 24°C' },
        { label: 'Storage', value: 'Nitrogen Stainless' },
      ],
      harvestTitle: '1. Early Hand Harvest & Ventilated Crates',
      harvestBody:
        'Chetoui and Chemlali olives are hand-combed and placed into slatted ventilated crates to prevent bruising or fermentation before reaching the mill.',
      millTitle: '2. Fresh Water Rinse & Two-Phase Decanter',
      millBody:
        'Following leaf removal and ambient rinsing, olives undergo mechanical crushing and brief malaxation under 24°C. Our two-phase decanter extracts oil without added hot water or solvents.',
      storageTitle: '3. Stainless Steel Resting & Small-Batch Bottling',
      storageBody:
        'Oil rests naturally in nitrogen-blanketed stainless tanks shielded from oxygen and UV light before small-batch bottling in dark glass or opaque ceramic.',
      cultivarsTitle: 'Our Olive Varieties',
      cultivars: ['Chetoui', 'Chemlali', 'Arbequina', 'Arbosana', 'Koroneiki', 'Oueslati'],
      blendsTitle: 'Our Blends',
      blends: ['Delicate', 'Medium', 'Intense'],
      packagingFormatsTitle: 'Our Packaging Formats',
      packagingFormats: ['Glass bottles', 'Food-grade PET', 'Metal tins'],
      ctaShop: 'Browse Our Olive Oils',
    },
    contact: {
      title: 'Contact the Mill',
      subtitle: 'Retail inquiries, Canadian and European shipping questions, and seasonal harvest updates.',
      formTitle: 'Send a Message',
      name: 'Full Name',
      email: 'Email Address',
      phone: 'Telephone',
      subject: 'Subject',
      message: 'Message',
      send: 'Send Message',
      sentSuccess: 'Your message has been received by our mill team.',
      directTitle: 'Direct Channels',
      whatsappBtn: 'Message on WhatsApp',
      mapTitle: 'Mill Location',
      openGoogleMaps: 'Open in Google Maps',
      coordinates: 'GPS Coordinates',
    },
    cart: {
      title: 'Shopping Bag',
      empty: 'Your shopping bag is currently empty.',
      browseShop: 'Browse Shop',
      subtotal: 'Subtotal',
      shippingCalc: 'Shipping & taxes calculated at checkout by destination.',
      checkoutBtn: 'Proceed to Checkout',
      remove: 'Remove',
    },
    checkout: {
      title: 'Checkout',
      contactSection: 'Customer Contact',
      shippingSection: 'Delivery Address',
      fullName: 'Full Name',
      email: 'Email Address',
      phone: 'Telephone',
      country: 'Delivery Country',
      city: 'City',
      postalCode: 'Postal Code',
      address: 'Full Street Address',
      billingDifferent: 'Use a different billing address',
      billingAddress: 'Full Billing Address',
      createAccount: 'Create a customer account to track orders',
      password: 'Password (min. 8 characters)',
      shippingMethod: 'Shipping Method',
      couponCode: 'Coupon Code',
      applyCoupon: 'Apply',
      summary: 'Verified Order Summary',
      subtotal: 'Subtotal',
      discount: 'Discount',
      shipping: 'Shipping',
      freeShipping: 'Free',
      tax: 'Applicable Taxes',
      total: 'Order Total',
      payableNow: 'Payable Amount at Gateway',
      freeThresholdMsg: 'Add {amount} more to qualify for free shipping in this zone.',
      payBtn: 'Proceed to Secure Payment',
      processing: 'Preparing payment session...',
      testModeNotice:
        'TEST MODE ACTIVE: No real card charge occurs until live Stripe credentials and seller country eligibility are configured.',
      liveModeNotice: 'Secure hosted payment gateway (Visa, Mastercard, Amex, Apple Pay, Google Pay).',
      visualPreviewBanner:
        'VISUAL PREVIEW (PHASE 1): Complete checkout layout for design review. No real payment or card transaction is processed.',
      paymentMethodTitle: 'Payment Method (Visual Preview)',
      cardMethod: 'Credit / Debit Card (Visa · Mastercard · Amex)',
      applePayMethod: 'Apple Pay',
      googlePayMethod: 'Google Pay',
      cardHolderLabel: 'Cardholder Name',
      cardNumberLabel: 'Card Number (Visual)',
      cardExpiryLabel: 'Expiry Date',
      cardCvcLabel: 'CVC',
      previewOrderBtn: 'Preview Order Confirmation',
      visualConfirmedTitle: 'Visual Preview — Order Confirmed (Demo)',
      visualConfirmedBody:
        'This is a Phase 1 visual confirmation screen for design review. No real payment has been processed.',
      demoRefLabel: 'Demo Reference',
      backToHome: 'Back to Home',
    },
    paymentGateway: {
      testBannerTitle: 'PAYMENT GATEWAY — TEST MODE',
      testBannerBody:
        'This hosted checkout simulator validates totals server-side and dispatches HMAC-signed webhooks. No real charge is made.',
      liveSetupTitle: 'Requirements to Enable LIVE Payments',
      orderRef: 'Order',
      txRef: 'Transaction Reference',
      amountDue: 'Payable Amount',
      methodsLabel: 'Supported Payment Methods',
      simulateSuccess: 'Complete Payment (Test Success)',
      simulateFail: 'Simulate Card Decline (Failed)',
      simulateCancel: 'Cancel Payment',
      simulatePending: 'Leave Payment Pending',
    },
    order: {
      confirmedTitle: 'Order Confirmed & Paid',
      pendingTitle: 'Payment Pending Confirmation',
      failedTitle: 'Payment Failed — Order Unpaid',
      cancelledTitle: 'Payment Cancelled',
      trackTitle: 'Order Tracking',
      trackSubtitle: 'Check payment status, shipment tracking, and print your invoice.',
      orderNumberLabel: 'Order Number',
      emailLabel: 'Order Email',
      lookupBtn: 'Track Order',
      paymentStatus: 'Payment Status',
      fulfillmentStatus: 'Shipment Status',
      carrier: 'Carrier',
      trackingNumber: 'Tracking Number',
      printInvoice: 'Print / Save Invoice',
      invoiceTitle: 'Oro Verde Invoice',
      retryPayment: 'Retry Payment',
      statuses: {
        PENDING: 'Pending',
        PAID: 'Paid',
        FAILED: 'Failed',
        CANCELLED: 'Cancelled',
        REFUNDED: 'Refunded',
        PARTIALLY_REFUNDED: 'Partially Refunded',
        AWAITING_PAYMENT: 'Awaiting Payment',
        PREPARING: 'Preparing at Mill',
        SHIPPED: 'Shipped',
        DELIVERED: 'Delivered',
      },
    },
    account: {
      title: 'Customer Account',
      signIn: 'Sign In',
      register: 'Create Account',
      resetPassword: 'Reset Password',
      logout: 'Sign Out',
      email: 'Email Address',
      password: 'Password',
      fullName: 'Full Name',
      phone: 'Telephone',
      profileTab: 'Profile',
      ordersTab: 'Orders',
      addressesTab: 'Saved Addresses',
      supportTab: 'Support',
      saveProfile: 'Save Profile',
      addAddress: 'Add Address',
      sendSupport: 'Submit Request',
      resetStep1: 'Send Reset Code',
      resetCodeLabel: 'Verification Code',
      newPasswordLabel: 'New Password',
    },
    footer: {
      rights: 'All rights reserved.',
      legalTitle: 'Legal & Policies',
      contactTitle: 'Mill & Export',
      adminAccess: 'Administration',
    },
  },
};
