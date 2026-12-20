// Génère les pages statiques du site produit et des pages légales dans public/.
// Relancer après modification des textes : node scripts/write-site.mjs
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const pub = path.join(root, 'public');

const APP = '../';
const SITE = {
  fr: { home: './', privacy: '../privacy/', support: '../support/', terms: '../terms/', app: '../' },
  en: { home: './', privacy: '../../en/privacy/', support: '../../en/support/', terms: '../../en/terms/', app: '../../' },
  ar: { home: './', privacy: '../../ar/privacy/', support: '../../ar/support/', terms: '../../ar/terms/', app: '../../' },
};

function write(rel, html) {
  const file = path.join(pub, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

function landing(lang) {
  const t = LANDING[lang];
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const css = lang === 'fr' ? './site.css' : '../site.css';
  const icon = lang === 'fr' ? './icon-192.png' : '../icon-192.png';
  const fav = lang === 'fr' ? './favicon.png' : '../favicon.png';
  const fontFix = lang === 'fr' ? '' : '';
  const links = SITE[lang];
  const langHref = {
    fr: lang === 'fr' ? './' : '../',
    en: lang === 'fr' ? './en/' : lang === 'en' ? './' : '../en/',
    ar: lang === 'fr' ? './ar/' : lang === 'ar' ? './' : '../ar/',
  };
  const features = t.features.map((f) => `<article class="card"><h3>${f.h}</h3><p>${f.p}</p></article>`).join('\n        ');
  const steps = t.steps.map((f) => `<article class="card"><h3>${f.h}</h3><p>${f.p}</p></article>`).join('\n        ');
  return `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${t.title}</title>
  <meta name="description" content="${t.description}">
  <meta name="robots" content="index,follow">
  <link rel="canonical" href="https://mohamadalhabib92.github.io/arabgram/site/${lang === 'fr' ? '' : lang + '/'}">
  <link rel="alternate" hreflang="fr" href="https://mohamadalhabib92.github.io/arabgram/site/">
  <link rel="alternate" hreflang="en" href="https://mohamadalhabib92.github.io/arabgram/site/en/">
  <link rel="alternate" hreflang="ar" href="https://mohamadalhabib92.github.io/arabgram/site/ar/">
  <link rel="icon" href="${fav}">
  <link rel="stylesheet" href="${css}">
</head>
<body>
  <a class="skip" href="#contenu">${t.skip}</a>
  <header class="site">
    <div class="wrap bar">
      <a class="brand" href="${links.home}"><img src="${icon}" alt=""> ArabGram</a>
      <nav class="nav" aria-label="${t.navLabel}">
        <a href="#fonctions">${t.navFeatures}</a>
        <a href="#telecharger">${t.navDownload}</a>
        <a href="${links.app}">${t.navApp}</a>
      </nav>
      <p class="langs" dir="ltr">
        ${lang === 'fr' ? '<span aria-current="page">FR</span>' : `<a href="${langHref.fr}" hreflang="fr">FR</a>`}
        ${lang === 'en' ? '<span aria-current="page">EN</span>' : `<a href="${langHref.en}" hreflang="en">EN</a>`}
        ${lang === 'ar' ? '<span aria-current="page" lang="ar">العربية</span>' : `<a href="${langHref.ar}" hreflang="ar" lang="ar">العربية</a>`}
      </p>
    </div>
  </header>
  <main id="contenu" class="wrap">
    <section class="hero">
      <div>
        <p class="kicker">${t.kicker}</p>
        <h1>${t.h1}</h1>
        <p class="lead">${t.lead}</p>
        <div class="actions">
          <a class="btn btn-primary" href="${links.app}">${t.ctaApp}</a>
          <a class="btn btn-secondary" href="#telecharger">${t.ctaStores}</a>
        </div>
      </div>
      <aside class="hero-card" aria-label="${t.cardLabel}">
        <p class="ar" lang="ar" dir="rtl">اِقْرَأْ</p>
        <p>${t.cardText}</p>
      </aside>
    </section>

    <section id="fonctions">
      <h2>${t.featuresTitle}</h2>
      <p class="section-lead">${t.featuresLead}</p>
      <div class="grid cols-2">
        ${features}
      </div>
    </section>

    <section>
      <h2>${t.howTitle}</h2>
      <div class="grid cols-3">
        ${steps}
      </div>
    </section>

    <section>
      <h2>${t.privacyTitle}</h2>
      <p class="section-lead">${t.privacyLead}</p>
      <p class="note">${t.privacyNote}</p>
    </section>

    <section id="telecharger">
      <h2>${t.downloadTitle}</h2>
      <p class="section-lead">${t.downloadLead}</p>
      <div class="stores">
        <div class="badge"><strong>App Store</strong><span>${t.comingSoon}</span></div>
        <div class="badge"><strong>Google Play</strong><span>${t.comingSoon}</span></div>
      </div>
      <p class="section-lead" style="margin-top:18px">${t.downloadWeb}</p>
      <p><a class="btn btn-primary" href="${links.app}">${t.ctaApp}</a></p>
    </section>
  </main>
  <footer class="site">
    <div class="wrap">
      <nav aria-label="${t.footerNav}">
        <a href="${links.app}">${t.navApp}</a>
        <a href="${links.privacy}">${t.privacy}</a>
        <a href="${links.support}">${t.support}</a>
        <a href="${links.terms}">${t.terms}</a>
      </nav>
      <p>${t.footer}</p>
    </div>
  </footer>
</body>
</html>
`;
}

function legalShell({ lang, dir, title, cssHref, homeHref, langsHtml, body, foot }) {
  return `<!doctype html>
<html lang="${lang}"${dir ? ` dir="${dir}"` : ''}>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="robots" content="index,follow">
  <link rel="stylesheet" href="${cssHref}">
</head>
<body>
  <p class="top"><a href="${homeHref}">ArabGram</a></p>
  <p class="langs" dir="ltr">${langsHtml}</p>
  ${body}
  <nav class="foot">${foot}</nav>
</body>
</html>
`;
}

function langSwitch(kind, current) {
  const items = [
    ['fr', 'FR', current === 'fr' ? (kind === 'privacy' || kind === 'support' || kind === 'terms' ? `../${kind}/` : '') : ''],
  ];
  // Built per page below.
  return items;
}

const LANDING = {
  fr: {
    title: 'ArabGram — apprendre à lire l’arabe',
    description: 'ArabGram aide à lire l’arabe lettre après lettre, avec le tashkīl, des révisions espacées et une course de lecture. Hors ligne, sans compte.',
    skip: 'Aller au contenu',
    navLabel: 'Navigation principale',
    navFeatures: 'Fonctions',
    navDownload: 'Télécharger',
    navApp: 'Ouvrir l’app web',
    kicker: 'Lancement public prévu le 27 janvier 2027',
    h1: 'Apprendre à lire l’arabe, lettre après lettre.',
    lead: 'ArabGram est une application d’éducation : alphabet, voyelles (tashkīl), leçons courtes, révisions et lecture. Interface en français, arabe et anglais. Les données restent sur l’appareil.',
    ctaApp: 'Ouvrir l’app web',
    ctaStores: 'Applications mobiles',
    cardLabel: 'Exemple de lecture',
    cardText: 'Lire avec les voyelles, à son rythme, sans compte et sans publicité.',
    featuresTitle: 'Ce que l’application propose',
    featuresLead: 'Les fonctions ci-dessous existent dans l’application actuelle. Rien n’est promis au-delà de ce que le code contient.',
    features: [
      { h: 'Parcours de lecture', p: '11 unités et environ 25 leçons : formes des lettres, ḥarakāt, voyelles longues, tanwīn, shadda, puis mots, salutations, famille, nombres et phrase nominale.' },
      { h: 'Grammaire A1 à C1', p: 'Séances courtes d’environ 5 minutes, avec un test de placement. Les exemples sont vocalisés ; ce qui n’est pas sûr est marqué « à vérifier ».' },
      { h: 'Révisions Leitner', p: 'Cinq boîtes, intervalles de 0, 1, 3, 7 et 16 jours. Une erreur renvoie l’élément en première boîte.' },
      { h: 'Course de lecture', p: '« سباق المرشد » : lire au rythme d’un guide. L’allure s’adapte. Un mode sans chrono est disponible.' },
      { h: 'Test de tashkīl', p: 'Affichage des diacritiques, composeur lettre + signe, et quiz de paires minimales.' },
      { h: 'Livre, formes et Focus', p: 'Ebook lisible dans l’app, exercice des formes de lettres, et sessions Focus minutées.' },
      { h: 'Audio local', p: 'La prononciation utilise la voix arabe déjà installée sur l’appareil. Aucun service audio payant.' },
      { h: 'Accessibilité', p: 'Texte et taille de l’arabe réglables, contraste élevé, thèmes clair et sombre, translittération masquable, animations réduites.' },
    ],
    howTitle: 'Comment commencer',
    steps: [
      { h: '1. Choisir la langue', p: 'Français, العربية ou English. L’arabe s’affiche de droite à gauche.' },
      { h: '2. Indiquer un point de départ', p: 'Unité 1, 5 ou 7, puis un objectif quotidien.' },
      { h: '3. Lire et réviser', p: 'Les leçons, les révisions et la course fonctionnent hors ligne une fois l’app ouverte.' },
    ],
    privacyTitle: 'Données et confidentialité',
    privacyLead: 'ArabGram ne demande pas de compte. Pas de publicité, pas de mesure d’audience, pas de vente de données.',
    privacyNote: 'La progression et les préférences restent sur l’appareil (stockage local, ou stockage du navigateur pour l’app web). L’hébergement GitHub Pages peut journaliser des informations techniques selon la politique de GitHub.',
    downloadTitle: 'Applications mobiles',
    downloadLead: 'Les fiches App Store et Google Play ne sont pas encore publiées. Aucun lien de magasin n’est indiqué tant qu’il n’est pas vérifié.',
    comingSoon: 'Bientôt disponible',
    downloadWeb: 'En attendant, l’application web fonctionne dans le navigateur. Sur iPhone ou iPad : Safari, puis Partager → Sur l’écran d’accueil.',
    privacy: 'Confidentialité',
    support: 'Assistance',
    terms: 'Conditions',
    footerNav: 'Liens du site',
    footer: 'Éditeur : Mohamed El Habib Ba, Prilly, Suisse. Lancement public prévu le 27 janvier 2027.',
  },
  en: {
    title: 'ArabGram — learn to read Arabic',
    description: 'ArabGram helps you read Arabic letter by letter, with tashkīl, spaced review and a reading race. Offline, no account.',
    skip: 'Skip to content',
    navLabel: 'Main navigation',
    navFeatures: 'Features',
    navDownload: 'Download',
    navApp: 'Open the web app',
    kicker: 'Public launch planned for 27 January 2027',
    h1: 'Learn to read Arabic, letter by letter.',
    lead: 'ArabGram is an education app: alphabet, vowels (tashkīl), short lessons, review and reading. Interface in French, Arabic and English. Data stays on the device.',
    ctaApp: 'Open the web app',
    ctaStores: 'Mobile apps',
    cardLabel: 'Reading sample',
    cardText: 'Read with the vowels, at your own pace, with no account and no ads.',
    featuresTitle: 'What the app includes',
    featuresLead: 'The features below exist in the current app. Nothing is promised beyond what the code contains.',
    features: [
      { h: 'Reading path', p: '11 units and about 25 lessons: letter forms, ḥarakāt, long vowels, tanwīn, shadda, then words, greetings, family, numbers and the nominal sentence.' },
      { h: 'Grammar A1 to C1', p: 'Short sessions of about 5 minutes, plus a placement test. Examples are vocalised; uncertain points are marked “to be confirmed”.' },
      { h: 'Leitner review', p: 'Five boxes, intervals of 0, 1, 3, 7 and 16 days. A mistake sends the item back to the first box.' },
      { h: 'Reading race', p: '“سباق المرشد”: read at a guide’s pace. The speed adapts. An untimed mode is available.' },
      { h: 'Tashkīl test', p: 'Diacritic display, letter + mark composer, and a minimal-pair quiz.' },
      { h: 'Book, letter forms and Focus', p: 'An ebook readable in the app, a letter-form drill, and timed Focus sessions.' },
      { h: 'On-device audio', p: 'Pronunciation uses the Arabic voice already installed on the device. No paid audio service.' },
      { h: 'Accessibility', p: 'Adjustable text and Arabic size, high contrast, light and dark themes, hideable transliteration, reduced motion.' },
    ],
    howTitle: 'How to start',
    steps: [
      { h: '1. Choose a language', p: 'French, العربية or English. Arabic is laid out right to left.' },
      { h: '2. Pick a starting point', p: 'Unit 1, 5 or 7, then a daily goal.' },
      { h: '3. Read and review', p: 'Lessons, review and the race work offline once the app is open.' },
    ],
    privacyTitle: 'Data and privacy',
    privacyLead: 'ArabGram does not ask for an account. No ads, no audience measurement, no sale of data.',
    privacyNote: 'Progress and preferences stay on the device (local storage, or browser storage for the web app). GitHub Pages hosting may log technical information under GitHub’s own policy.',
    downloadTitle: 'Mobile apps',
    downloadLead: 'The App Store and Google Play listings are not published yet. No store link is shown until it is verified.',
    comingSoon: 'Coming soon',
    downloadWeb: 'Meanwhile, the web app runs in the browser. On iPhone or iPad: Safari, then Share → Add to Home Screen.',
    privacy: 'Privacy',
    support: 'Support',
    terms: 'Terms',
    footerNav: 'Site links',
    footer: 'Publisher: Mohamed El Habib Ba, Prilly, Switzerland. Public launch planned for 27 January 2027.',
  },
  ar: {
    title: 'ArabGram — تعلّم قراءة العربية',
    description: 'يساعد ArabGram على قراءة العربية حرفًا حرفًا، مع التشكيل والمراجعة المتباعدة وسباق القراءة. دون اتصال، بلا حساب.',
    skip: 'تخطَّ إلى المحتوى',
    navLabel: 'التنقل الرئيسي',
    navFeatures: 'الميزات',
    navDownload: 'التنزيل',
    navApp: 'افتح تطبيق الويب',
    kicker: 'الإطلاق العلني متوقع في 27 يناير 2027',
    h1: 'تعلّم قراءة العربية حرفًا حرفًا.',
    lead: 'ArabGram تطبيق تعليمي: الحروف، والحركات (التشكيل)، ودروس قصيرة، ومراجعة، وقراءة. الواجهة بالفرنسية والعربية والإنجليزية. تبقى البيانات على الجهاز.',
    ctaApp: 'افتح تطبيق الويب',
    ctaStores: 'تطبيقات الجوال',
    cardLabel: 'مثال للقراءة',
    cardText: 'اقرأ مع الحركات، على مهلك، بلا حساب وبلا إعلانات.',
    featuresTitle: 'ما يقدمه التطبيق',
    featuresLead: 'الميزات أدناه موجودة في التطبيق الحالي. لا وعد بما لا يتضمنه الرمز.',
    features: [
      { h: 'مسار القراءة', p: '11 وحدة ونحو 25 درسًا: أشكال الحروف، والحركات، والمدود، والتنوين، والشدة، ثم كلمات وتحيات وأسرة وأعداد والجملة الاسمية.' },
      { h: 'القواعد من A1 إلى C1', p: 'جلسات قصيرة نحو 5 دقائق، مع اختبار تحديد المستوى. الأمثلة مشكولة، وما لم يُتحقق منه يُعلَّم «للتأكيد».' },
      { h: 'مراجعة لايتنر', p: 'خمسة صناديق، بفواصل 0 و1 و3 و7 و16 يومًا. الخطأ يعيد العنصر إلى الصندوق الأول.' },
      { h: 'سباق القراءة', p: '«سباق المرشد»: اقرأ على إيقاع الدليل. يتغير الإيقاع حسب أدائك. يتوفر وضع بلا مؤقت.' },
      { h: 'اختبار التشكيل', p: 'عرض الحركات، وتركيب حرف + علامة، واختبار أزواج صغرى.' },
      { h: 'الكتاب والأشكال والتركيز', p: 'كتاب يُقرأ داخل التطبيق، وتمرين أشكال الحروف، وجلسات تركيز موقوتة.' },
      { h: 'صوت محلي', p: 'يعتمد النطق على الصوت العربي المثبّت على الجهاز. لا خدمة صوت مدفوعة.' },
      { h: 'إمكانية الوصول', p: 'حجم النص والعربية قابلان للضبط، وتباين عالٍ، ومظهر فاتح وداكن، وإخفاء النقل الحرفي، وتقليل الحركة.' },
    ],
    howTitle: 'كيف تبدأ',
    steps: [
      { h: '1. اختر اللغة', p: 'الفرنسية أو العربية أو الإنجليزية. تُعرض العربية من اليمين إلى اليسار.' },
      { h: '2. حدّد نقطة البداية', p: 'الوحدة 1 أو 5 أو 7، ثم هدف يومي.' },
      { h: '3. اقرأ وراجع', p: 'الدروس والمراجعة والسباق تعمل دون اتصال بعد فتح التطبيق.' },
    ],
    privacyTitle: 'البيانات والخصوصية',
    privacyLead: 'لا يطلب ArabGram حسابًا. لا إعلانات، ولا قياس للجمهور، ولا بيع للبيانات.',
    privacyNote: 'يبقى التقدم والتفضيلات على الجهاز (التخزين المحلي، أو تخزين المتصفح لتطبيق الويب). قد تسجّل استضافة GitHub Pages معلومات تقنية وفق سياسة GitHub.',
    downloadTitle: 'تطبيقات الجوال',
    downloadLead: 'صفحات App Store وGoogle Play غير منشورة بعد. لا يُعرض رابط متجر قبل التحقق منه.',
    comingSoon: 'قريبًا',
    downloadWeb: 'إلى ذلك الحين، يعمل تطبيق الويب في المتصفح. على iPhone أو iPad: Safari ثم مشاركة ← إضافة إلى الشاشة الرئيسية.',
    privacy: 'الخصوصية',
    support: 'المساعدة',
    terms: 'الشروط',
    footerNav: 'روابط الموقع',
    footer: 'الناشر: Mohamed El Habib Ba، بريلي، سويسرا. الإطلاق العلني متوقع في 27 يناير 2027.',
  },
};

write('site/index.html', landing('fr'));
write('site/en/index.html', landing('en'));
write('site/ar/index.html', landing('ar'));

function langs(kind, locale) {
  const href = {
    fr: locale === 'fr' ? './' : locale === 'en' || locale === 'de' || locale === 'ar' ? `../../${kind}/` : `../${kind}/`,
    en: locale === 'en' ? './' : locale === 'fr' ? `../en/${kind}/` : `../../en/${kind}/`,
    ar: locale === 'ar' ? './' : locale === 'fr' ? `../ar/${kind}/` : `../../ar/${kind}/`,
    de: locale === 'de' ? './' : locale === 'fr' ? `../de/${kind}/` : `../../de/${kind}/`,
  };
  // French pages live at /privacy/, others at /en/privacy/. Adjust FR hrefs.
  if (locale === 'fr') {
    href.fr = './';
    href.en = `../en/${kind}/`;
    href.ar = `../ar/${kind}/`;
    href.de = `../de/${kind}/`;
  } else {
    href.fr = `../../${kind}/`;
    href.en = locale === 'en' ? './' : `../../en/${kind}/`;
    href.ar = locale === 'ar' ? './' : `../../ar/${kind}/`;
    href.de = locale === 'de' ? './' : `../../de/${kind}/`;
  }
  const label = { fr: 'FR', en: 'EN', ar: 'العربية', de: 'DE' };
  return ['fr', 'en', 'ar', 'de']
    .map((code) => {
      if (code === locale) {
        return `<span aria-current="page"${code === 'ar' ? ' lang="ar"' : ''}>${label[code]}</span>`;
      }
      return `<a href="${href[code]}" hreflang="${code}"${code === 'ar' ? ' lang="ar"' : ''}>${label[code]}</a>`;
    })
    .join(' · ');
}

function paths(locale, kind) {
  if (locale === 'fr') {
    return {
      css: '../legal.css',
      home: '../site/',
      app: '../',
      privacy: kind === 'privacy' ? './' : '../privacy/',
      support: kind === 'support' ? './' : '../support/',
      terms: kind === 'terms' ? './' : '../terms/',
    };
  }
  return {
    css: '../../legal.css',
    home: locale === 'en' ? '../../site/en/' : locale === 'ar' ? '../../site/ar/' : '../../site/',
    app: '../../',
    privacy: kind === 'privacy' ? './' : '../privacy/',
    support: kind === 'support' ? './' : '../support/',
    terms: kind === 'terms' ? './' : '../terms/',
  };
}

const PRIVACY = {
  fr: {
    title: 'Confidentialité — ArabGram',
    body: `<h1>Politique de confidentialité — ArabGram</h1>
<p class="muted">Dernière mise à jour : 20 décembre 2026</p>
<p><strong>En bref :</strong> ArabGram ne collecte aucune donnée personnelle. Pas de compte sur nos serveurs, pas de publicité, pas de suivi. Ce que vous saisissez reste sur votre appareil.</p>
<h2>1. Responsable</h2>
<p>Mohamed El Habib Ba<br>Chemin de la Suettaz 17, 1008 Prilly, Suisse<br>Contact : voir la <a href="../support/">page d'assistance</a>.</p>
<h2>2. Données enregistrées par l'app</h2>
<ul><li>Votre progression (XP, série de jours, leçons réussies, boîtes de révision, scores) ;</li><li>Vos préférences (langue, niveau, objectif quotidien, accessibilité).</li></ul>
<p>Toutes ces données sont enregistrées uniquement sur votre appareil (stockage local de l'app ; sur le web : stockage du navigateur). Elles ne sont envoyées à aucun serveur, ni à nous, ni à des tiers.</p>
<h2>3. Autorisations de l'appareil</h2>
<ul><li>Aucune autorisation particulière. La prononciation utilise la synthèse vocale intégrée à votre appareil, qui fonctionne localement.</li></ul>
<p>Chaque autorisation est demandée au moment où elle est utile et peut être retirée à tout moment dans les Réglages de l'appareil. L'app reste utilisable sans elles.</p>
<h2>4. Tiers, publicité et suivi</h2>
<p>L'app ne contient aucun outil de mesure d'audience, aucune publicité et aucun SDK de suivi. Elle n'échange aucune donnée personnelle avec des tiers.</p>
<p>Nous ne vendons, ne louons et ne partageons aucune donnée. Aucun suivi publicitaire (pas d'identifiant publicitaire, pas d'App Tracking Transparency nécessaire).</p>
<p>Le site produit et les pages légales n'utilisent ni cookie de suivi, ni outil d'audience.</p>
<h2>5. Hébergement</h2>
<p>La version web, le site produit et les pages légales sont servis par GitHub Pages (GitHub, Inc.), qui peut enregistrer des journaux techniques (adresse IP, navigateur) pour la sécurité du service, selon sa propre politique de confidentialité. L'app iOS / Android ne contacte pas nos serveurs.</p>
<h2>6. Durée de conservation et suppression</h2>
<p>Les données restent sur votre appareil tant que vous ne les supprimez pas. Vous pouvez supprimer les données à tout moment en désinstallant l'app (sur le web : en effaçant les données du site dans votre navigateur).</p>
<h2>7. Enfants</h2>
<p>L'app ne s'adresse pas spécifiquement aux enfants et ne collecte aucune donnée les concernant sur nos serveurs.</p>
<h2>8. Vos droits</h2>
<p>Conformément à la loi fédérale sur la protection des données (nLPD) et, le cas échéant, au RGPD, vous pouvez nous contacter pour toute question. Comme nous ne détenons aucune donnée vous concernant, vos données sont entièrement sous votre contrôle sur votre appareil.</p>
<h2>9. Modifications</h2>
<p>Si une future version ajoute une synchronisation en ligne, un compte ou un paiement réel, cette politique sera mise à jour avant la mise en service et la date ci-dessus modifiée.</p>`,
    foot: (p) => `<a href="${p.app}">Ouvrir l'app</a> · <a href="${p.home}">Site</a> · <a href="${p.support}">Assistance</a> · <a href="${p.terms}">Conditions</a>`,
  },
  en: {
    title: 'Privacy — ArabGram',
    body: `<h1>Privacy Policy — ArabGram</h1>
<p class="muted">Last updated: 20 December 2026</p>
<p><strong>In short:</strong> ArabGram does not collect any personal data. No account on our servers, no advertising, no tracking. What you enter stays on your device.</p>
<h2>1. Controller</h2>
<p>Mohamed El Habib Ba<br>Chemin de la Suettaz 17, 1008 Prilly, Switzerland<br>Contact: see the <a href="../support/">support page</a>.</p>
<h2>2. Data stored by the app</h2>
<ul><li>Your progress (XP, day streak, lessons passed, review boxes, scores);</li><li>Your preferences (language, level, daily goal, accessibility).</li></ul>
<p>All of this data is stored only on your device (local storage of the app; on the web: browser storage). It is not sent to any server, neither to us nor to third parties.</p>
<h2>3. Device permissions</h2>
<ul><li>No special permission. Pronunciation uses the speech synthesis built into your device, which runs locally.</li></ul>
<p>Each permission is requested when it is useful and can be withdrawn at any time in the device Settings. The app remains usable without them.</p>
<h2>4. Third parties, advertising and tracking</h2>
<p>The app contains no audience-measurement tool, no advertising and no tracking SDK. It does not exchange any personal data with third parties.</p>
<p>We do not sell, rent or share any data. No advertising tracking (no advertising identifier, no App Tracking Transparency required).</p>
<p>The product website and legal pages use neither tracking cookies nor audience measurement.</p>
<h2>5. Hosting</h2>
<p>The web version, the product website and the legal pages are served by GitHub Pages (GitHub, Inc.), which may record technical logs (IP address, browser) for the security of the service, according to its own privacy policy. The iOS / Android app does not contact our servers.</p>
<h2>6. Retention period and deletion</h2>
<p>The data stays on your device until you delete it. You can delete the data at any time by uninstalling the app (on the web: by clearing the site data in your browser).</p>
<h2>7. Children</h2>
<p>The app is not specifically aimed at children and does not collect any data about them on our servers.</p>
<h2>8. Your rights</h2>
<p>In accordance with the Federal Act on Data Protection (nLPD) and, where applicable, the GDPR, you can contact us with any question. As we hold no data about you, your data is entirely under your control on your device.</p>
<h2>9. Changes</h2>
<p>If a future version adds online synchronization, an account or a real payment, this policy will be updated before it goes into service and the date above will be changed.</p>`,
    foot: (p) => `<a href="${p.app}">Open the app</a> · <a href="${p.home}">Website</a> · <a href="${p.support}">Support</a> · <a href="${p.terms}">Terms</a>`,
  },
  ar: {
    title: 'الخصوصية — ArabGram',
    body: `<h1>سياسة الخصوصية — ArabGram</h1>
<p class="muted">آخر تحديث: 20 ديسمبر 2026</p>
<p><strong>باختصار:</strong> لا يجمع <bdi>ArabGram</bdi> أي بيانات شخصية. لا حساب على خوادمنا، ولا إعلانات، ولا تتبّع. ما تُدخله يبقى على جهازك.</p>
<h2>1. المسؤول</h2>
<p>Mohamed El Habib Ba<br><bdi dir="ltr">Chemin de la Suettaz 17, 1008 Prilly</bdi>، سويسرا<br>للتواصل: راجع <a href="../support/">صفحة المساعدة</a>.</p>
<h2>2. البيانات التي يحفظها التطبيق</h2>
<ul><li>تقدّمك (<bdi>XP</bdi>، أيام متتالية، الدروس الناجحة، صناديق المراجعة، النتائج)؛</li><li>تفضيلاتك (اللغة، المستوى، الهدف اليومي، إمكانية الوصول).</li></ul>
<p>تُحفظ كل هذه البيانات على جهازك فقط (التخزين المحلي للتطبيق؛ على الويب: تخزين المتصفح). ولا تُرسل إلى أي خادم، لا إلينا ولا إلى أطراف ثالثة.</p>
<h2>3. أذونات الجهاز</h2>
<ul><li>لا يوجد إذن خاص. يستخدم النطق تركيب الكلام المدمج في جهازك، ويعمل محليًا.</li></ul>
<p>يُطلب كل إذن عندما يكون مفيدًا، ويمكن سحبه في أي وقت من إعدادات الجهاز. ويبقى التطبيق قابلًا للاستخدام من دونها.</p>
<h2>4. الأطراف الثالثة والإعلانات والتتبّع</h2>
<p>لا يتضمن التطبيق أي أداة لقياس الجمهور، ولا أي إعلان، ولا أي <bdi>SDK</bdi> للتتبّع. ولا يتبادل أي بيانات شخصية مع أطراف ثالثة.</p>
<p>لا نبيع أي بيانات ولا نؤجرها ولا نشاركها. لا تتبّع إعلاني (لا معرّف إعلاني، ولا حاجة إلى <bdi>App Tracking Transparency</bdi>).</p>
<p>لا يستخدم موقع المنتج ولا الصفحات القانونية ملفات تعريف ارتباط للتتبّع ولا أداة لقياس الجمهور.</p>
<h2>5. الاستضافة</h2>
<p>تُقدَّم نسخة الويب وموقع المنتج والصفحات القانونية عبر <bdi>GitHub Pages (GitHub, Inc.)</bdi>. وقد تسجّل <bdi>GitHub Pages</bdi> سجلات تقنية (عنوان <bdi>IP</bdi>، المتصفح) لأمن الخدمة، وفق سياسة الخصوصية الخاصة بها. لا يتصل تطبيق <bdi>iOS / Android</bdi> بخوادمنا.</p>
<h2>6. مدة الاحتفاظ والحذف</h2>
<p>تبقى البيانات على جهازك ما لم تحذفها. يمكنك حذف البيانات في أي وقت بإلغاء تثبيت التطبيق (على الويب: بمسح بيانات الموقع في متصفحك).</p>
<h2>7. الأطفال</h2>
<p>لا يتوجه التطبيق تحديدًا إلى الأطفال، ولا يجمع أي بيانات تخصهم على خوادمنا.</p>
<h2>8. حقوقك</h2>
<p>وفقًا للقانون الاتحادي لحماية البيانات (<bdi>nLPD</bdi>)، وعند الاقتضاء للائحة العامة لحماية البيانات (<bdi>GDPR</bdi>)، يمكنك التواصل معنا لأي سؤال. وبما أنه لا توجد لدينا أي بيانات تخصّك، فإن بياناتك بالكامل تحت سيطرتك على جهازك.</p>
<h2>9. التعديلات</h2>
<p>إذا أضافت نسخة مقبلة مزامنة عبر الإنترنت أو حسابًا أو دفعًا حقيقيًا، فستُحدَّث هذه السياسة قبل وضعها في الخدمة، ويُعدَّل التاريخ أعلاه.</p>`,
    foot: (p) => `<a href="${p.app}">فتح التطبيق</a> · <a href="${p.home}">الموقع</a> · <a href="${p.support}">المساعدة</a> · <a href="${p.terms}">الشروط</a>`,
  },
  de: {
    title: 'Datenschutz — ArabGram',
    body: `<h1>Datenschutzerklärung — ArabGram</h1>
<p class="muted">Zuletzt aktualisiert: 20. Dezember 2026</p>
<p><strong>Kurz gesagt:</strong> ArabGram erhebt keine personenbezogenen Daten. Kein Konto auf unseren Servern, keine Werbung, kein Tracking. Was Sie eingeben, bleibt auf Ihrem Gerät.</p>
<h2>1. Verantwortlicher</h2>
<p>Mohamed El Habib Ba<br>Chemin de la Suettaz 17, 1008 Prilly, Schweiz<br>Kontakt: siehe die <a href="../support/">Hilfeseite</a>.</p>
<h2>2. Von der App gespeicherte Daten</h2>
<ul><li>Ihr Fortschritt (XP, Serie von Tagen, bestandene Lektionen, Wiederholungsboxen, Punktzahlen);</li><li>Ihre Präferenzen (Sprache, Niveau, Tagesziel, Barrierefreiheit).</li></ul>
<p>Alle diese Daten werden ausschließlich auf Ihrem Gerät gespeichert (lokaler Speicher der App; im Web: Browserspeicher). Sie werden an keinen Server gesendet, weder an uns noch an Dritte.</p>
<h2>3. Geräteberechtigungen</h2>
<ul><li>Keine besondere Berechtigung. Die Aussprache verwendet die in Ihrem Gerät integrierte Sprachsynthese, die lokal funktioniert.</li></ul>
<p>Jede Berechtigung wird dann angefordert, wenn sie nützlich ist, und kann jederzeit in den Einstellungen des Geräts entzogen werden. Die App bleibt ohne sie nutzbar.</p>
<h2>4. Dritte, Werbung und Tracking</h2>
<p>Die App enthält kein Tool zur Reichweitenmessung, keine Werbung und kein Tracking-SDK. Sie tauscht keine personenbezogenen Daten mit Dritten aus.</p>
<p>Wir verkaufen, vermieten und teilen keine Daten. Kein Werbe-Tracking (keine Werbekennung, keine App Tracking Transparency erforderlich).</p>
<p>Die Produktwebsite und die rechtlichen Seiten verwenden weder Tracking-Cookies noch Reichweitenmessung.</p>
<h2>5. Hosting</h2>
<p>Die Webversion, die Produktwebsite und die rechtlichen Seiten werden von GitHub Pages (GitHub, Inc.) bereitgestellt. GitHub Pages kann technische Logs (IP-Adresse, Browser) zur Sicherheit des Dienstes aufzeichnen, gemäß der eigenen Datenschutzerklärung von GitHub Pages. Die App für iOS / Android kontaktiert unsere Server nicht.</p>
<h2>6. Aufbewahrungsdauer und Löschung</h2>
<p>Die Daten bleiben auf Ihrem Gerät, solange Sie sie nicht löschen. Sie können die Daten jederzeit löschen, indem Sie die App deinstallieren (im Web: indem Sie die Daten der Website in Ihrem Browser löschen).</p>
<h2>7. Kinder</h2>
<p>Die App richtet sich nicht speziell an Kinder und erhebt auf unseren Servern keine sie betreffenden Daten.</p>
<h2>8. Ihre Rechte</h2>
<p>Gemäß dem Bundesgesetz über den Datenschutz (nLPD) und gegebenenfalls der DSGVO können Sie uns bei jeder Frage kontaktieren. Da wir keine Daten über Sie besitzen, stehen Ihre Daten vollständig unter Ihrer Kontrolle auf Ihrem Gerät.</p>
<h2>9. Änderungen</h2>
<p>Wenn eine künftige Version eine Online-Synchronisierung, ein Konto oder eine echte Zahlung hinzufügt, wird diese Erklärung vor der Inbetriebnahme aktualisiert und das obenstehende Datum geändert.</p>`,
    foot: (p) => `<a href="${p.app}">App öffnen</a> · <a href="${p.home}">Website</a> · <a href="${p.support}">Hilfe</a> · <a href="${p.terms}">Nutzungsbedingungen</a>`,
  },
};

const SUPPORT = {
  fr: {
    title: 'Assistance — ArabGram',
    body: `<h1>Assistance — ArabGram</h1>
<p>Apprenez à lire l'arabe lettre après lettre, avec les voyelles (tashkīl), des révisions espacées et une course de lecture. 100 % hors ligne.</p>
<h2>Nous contacter</h2>
<p>Signalez un problème ou posez une question en ouvrant un ticket : <a href="https://github.com/mohamadalhabib92/arabgram/issues">github.com/mohamadalhabib92/arabgram/issues</a>.</p>
<p>Éditeur : Mohamed El Habib Ba, Chemin de la Suettaz 17, 1008 Prilly, Suisse.</p>
<h2>Questions fréquentes</h2>
<p><strong>Faut-il un compte ?</strong> Non. Vos données restent sur votre appareil.</p>
<p><strong>L'app fonctionne-t-elle hors ligne ?</strong> Oui, une fois installée.</p>
<p><strong>Comment effacer mes données ?</strong> Désinstallez l'app (sur le web : effacez les données du site dans votre navigateur).</p>
<p><strong>Où sont les apps mobiles ?</strong> Elles ne sont pas encore publiées sur l'App Store ni sur Google Play. En attendant, utilisez l'app web.</p>
<p><strong>Version web :</strong> <a href="../">ouvrir l'app web</a> — sur iPhone ou iPad, ouvrez-la dans Safari puis Partager → « Sur l'écran d'accueil ».</p>
<p><strong>Site produit :</strong> <a href="../site/">présentation d'ArabGram</a>.</p>`,
    foot: (p) => `<a href="${p.privacy}">Politique de confidentialité</a> · <a href="${p.terms}">Conditions</a> · <a href="${p.home}">Site</a>`,
  },
  en: {
    title: 'Support — ArabGram',
    body: `<h1>Support — ArabGram</h1>
<p>Learn to read Arabic letter by letter, with the vowels (tashkīl), spaced review and a reading race. 100% offline.</p>
<h2>Contact us</h2>
<p>Report a problem or ask a question by opening a ticket: <a href="https://github.com/mohamadalhabib92/arabgram/issues">github.com/mohamadalhabib92/arabgram/issues</a>.</p>
<p>Publisher: Mohamed El Habib Ba, Chemin de la Suettaz 17, 1008 Prilly, Switzerland.</p>
<h2>Frequently asked questions</h2>
<p><strong>Do I need an account?</strong> No. Your data stays on your device.</p>
<p><strong>Does the app work offline?</strong> Yes, once installed.</p>
<p><strong>How do I erase my data?</strong> Uninstall the app (on the web: clear the site data in your browser).</p>
<p><strong>Where are the mobile apps?</strong> They are not published on the App Store or Google Play yet. Meanwhile, use the web app.</p>
<p><strong>Web version:</strong> <a href="../../">open the web app</a> — on iPhone or iPad, open it in Safari, then Share → “Add to Home Screen”.</p>
<p><strong>Product website:</strong> <a href="../../site/en/">ArabGram overview</a>.</p>`,
    foot: (p) => `<a href="${p.privacy}">Privacy Policy</a> · <a href="${p.terms}">Terms</a> · <a href="${p.home}">Website</a>`,
  },
  ar: {
    title: 'المساعدة — ArabGram',
    body: `<h1>المساعدة — ArabGram</h1>
<p>تعلّم قراءة العربية حرفًا حرفًا، مع الحركات (التشكيل)، ومراجعات متباعدة، وسباق قراءة. <bdi dir="ltr">100%</bdi> دون اتصال.</p>
<h2>اتصل بنا</h2>
<p>أبلغ عن مشكلة أو اطرح سؤالًا بفتح تذكرة:<br><a dir="ltr" href="https://github.com/mohamadalhabib92/arabgram/issues">github.com/mohamadalhabib92/arabgram/issues</a></p>
<p>الناشر:<br><bdi dir="ltr">Mohamed El Habib Ba</bdi><br><bdi dir="ltr">Chemin de la Suettaz 17, 1008 Prilly</bdi><br>سويسرا.</p>
<h2>الأسئلة الشائعة</h2>
<p><strong>هل يلزم حساب؟</strong> لا. تبقى بياناتك على جهازك.</p>
<p><strong>هل يعمل التطبيق دون اتصال؟</strong> نعم، بعد تثبيته.</p>
<p><strong>كيف أمسح بياناتي؟</strong> ألغِ تثبيت التطبيق (على الويب: امسح بيانات الموقع في متصفحك).</p>
<p><strong>أين تطبيقات الجوال؟</strong> لم تُنشر بعد على App Store أو Google Play. إلى ذلك الحين، استخدم تطبيق الويب.</p>
<p><strong>نسخة الويب:</strong> <a href="../../">افتح تطبيق الويب</a><br>على <bdi dir="ltr">iPhone</bdi> أو <bdi dir="ltr">iPad</bdi>، افتحها في <bdi dir="ltr">Safari</bdi> ثم مشاركة → «إضافة إلى الشاشة الرئيسية».</p>
<p><strong>موقع المنتج:</strong> <a href="../../site/ar/">تعريف ArabGram</a>.</p>`,
    foot: (p) => `<a href="${p.privacy}">سياسة الخصوصية</a> · <a href="${p.terms}">الشروط</a> · <a href="${p.home}">الموقع</a>`,
  },
  de: {
    title: 'Hilfe — ArabGram',
    body: `<h1>Hilfe — ArabGram</h1>
<p>Lernen Sie, Arabisch Buchstabe für Buchstabe zu lesen, mit den Vokalen (tashkīl), verteilten Wiederholungen und einem Leserennen. 100 % offline.</p>
<h2>Kontaktieren Sie uns</h2>
<p>Melden Sie ein Problem oder stellen Sie eine Frage, indem Sie ein Ticket öffnen: <a href="https://github.com/mohamadalhabib92/arabgram/issues">github.com/mohamadalhabib92/arabgram/issues</a>.</p>
<p>Herausgeber: Mohamed El Habib Ba, Chemin de la Suettaz 17, 1008 Prilly, Schweiz.</p>
<h2>Häufige Fragen</h2>
<p><strong>Ist ein Konto nötig?</strong> Nein. Ihre Daten bleiben auf Ihrem Gerät.</p>
<p><strong>Funktioniert die App offline?</strong> Ja, sobald sie installiert ist.</p>
<p><strong>Wie lösche ich meine Daten?</strong> Deinstallieren Sie die App (im Web: löschen Sie die Daten der Website in Ihrem Browser).</p>
<p><strong>Wo sind die mobilen Apps?</strong> Sie sind noch nicht im App Store oder bei Google Play veröffentlicht. Nutzen Sie in der Zwischenzeit die Web-App.</p>
<p><strong>Webversion:</strong> <a href="../../">Web-App öffnen</a> — auf iPhone oder iPad öffnen Sie sie in Safari und dann Teilen → «Zum Home-Bildschirm».</p>
<p><strong>Produktwebsite:</strong> <a href="../../site/">ArabGram im Überblick</a> (Französisch, Englisch, Arabisch).</p>`,
    foot: (p) => `<a href="${p.privacy}">Datenschutzerklärung</a> · <a href="${p.terms}">Nutzungsbedingungen</a> · <a href="${p.home}">Website</a>`,
  },
};

const TERMS = {
  fr: {
    title: 'Conditions — ArabGram',
    body: `<h1>Conditions d’utilisation — ArabGram</h1>
<p class="muted">Dernière mise à jour : 20 décembre 2026</p>
<p>Ces conditions s’appliquent à l’application ArabGram (iOS, Android, web) et au site de présentation. En utilisant l’application ou le site, vous acceptez ces conditions.</p>
<h2>1. Éditeur</h2>
<p>Mohamed El Habib Ba<br>Chemin de la Suettaz 17, 1008 Prilly, Suisse<br>Contact : <a href="../support/">page d’assistance</a>.</p>
<h2>2. Objet</h2>
<p>ArabGram est un outil d’apprentissage de la lecture de l’arabe. Il ne délivre ni diplôme, ni certification officielle, ni avis religieux ou juridique.</p>
<h2>3. Accès</h2>
<p>L’application fonctionne sans compte. L’app web est disponible dans le navigateur. Les versions App Store et Google Play ne sont pas encore publiées ; aucun lien de magasin n’est fourni tant qu’il n’est pas vérifié. Le lancement public est prévu le 27 janvier 2027.</p>
<h2>4. Données</h2>
<p>La progression et les préférences restent sur votre appareil. Le détail figure dans la <a href="../privacy/">politique de confidentialité</a>.</p>
<h2>5. Usage acceptable</h2>
<p>Vous pouvez utiliser ArabGram pour un usage personnel d’apprentissage. Vous ne devez pas tenter de perturber le service, d’en extraire le code de façon abusive, ni d’utiliser le nom ArabGram pour tromper autrui.</p>
<h2>6. Contenus et licences</h2>
<p>Les leçons indiquent leur licence dans l’application (écran Sources et licences). Des textes du domaine public (proverbes, poésie classique) peuvent apparaître avec une traduction originale. Une leçon de lecture longue reste un emplacement réservé, signalé comme tel.</p>
<h2>7. Disponibilité</h2>
<p>L’application est fournie en l’état. L’audio dépend de la voix arabe installée sur l’appareil. Le tuteur IA n’est pas activé dans cette version.</p>
<h2>8. Responsabilité</h2>
<p>Dans les limites permises par le droit suisse, l’éditeur n’est pas responsable des dommages indirects liés à l’usage de l’application, ni de l’absence de voix arabe sur un appareil.</p>
<h2>9. Droit applicable</h2>
<p>Le droit suisse s’applique. Le for est celui prévu par les règles impératives, notamment au domicile du consommateur lorsque celles-ci le prévoient.</p>
<h2>10. Modifications</h2>
<p>Ces conditions peuvent être mises à jour. La date en tête de page sera alors modifiée.</p>`,
    foot: (p) => `<a href="${p.privacy}">Confidentialité</a> · <a href="${p.support}">Assistance</a> · <a href="${p.home}">Site</a> · <a href="${p.app}">Ouvrir l’app</a>`,
  },
  en: {
    title: 'Terms — ArabGram',
    body: `<h1>Terms of use — ArabGram</h1>
<p class="muted">Last updated: 20 December 2026</p>
<p>These terms apply to the ArabGram app (iOS, Android, web) and the product website. By using the app or the site, you accept these terms.</p>
<h2>1. Publisher</h2>
<p>Mohamed El Habib Ba<br>Chemin de la Suettaz 17, 1008 Prilly, Switzerland<br>Contact: <a href="../support/">support page</a>.</p>
<h2>2. Purpose</h2>
<p>ArabGram is a tool for learning to read Arabic. It does not award a diploma, an official certificate, or a religious or legal opinion.</p>
<h2>3. Access</h2>
<p>The app works without an account. The web app is available in the browser. The App Store and Google Play versions are not published yet; no store link is provided until it is verified. The public launch is planned for 27 January 2027.</p>
<h2>4. Data</h2>
<p>Progress and preferences stay on your device. Details are in the <a href="../privacy/">privacy policy</a>.</p>
<h2>5. Acceptable use</h2>
<p>You may use ArabGram for personal learning. You must not try to disrupt the service, extract the code abusively, or use the ArabGram name to mislead others.</p>
<h2>6. Content and licences</h2>
<p>Lessons show their licence in the app (Sources and licences screen). Public-domain texts (proverbs, classical poetry) may appear with an original translation. One long-reading lesson remains a placeholder and is labelled as such.</p>
<h2>7. Availability</h2>
<p>The app is provided as is. Audio depends on the Arabic voice installed on the device. The AI tutor is not active in this version.</p>
<h2>8. Liability</h2>
<p>To the extent permitted by Swiss law, the publisher is not liable for indirect damages arising from use of the app, or for the absence of an Arabic voice on a device.</p>
<h2>9. Governing law</h2>
<p>Swiss law applies. The forum is the one required by mandatory rules, including the consumer’s domicile where those rules so provide.</p>
<h2>10. Changes</h2>
<p>These terms may be updated. The date at the top of the page will then change.</p>`,
    foot: (p) => `<a href="${p.privacy}">Privacy</a> · <a href="${p.support}">Support</a> · <a href="${p.home}">Website</a> · <a href="${p.app}">Open the app</a>`,
  },
  ar: {
    title: 'الشروط — ArabGram',
    body: `<h1>شروط الاستخدام — ArabGram</h1>
<p class="muted">آخر تحديث: 20 ديسمبر 2026</p>
<p>تنطبق هذه الشروط على تطبيق <bdi>ArabGram</bdi> (iOS وAndroid والويب) وعلى موقع التعريف. باستخدام التطبيق أو الموقع فإنك توافق على هذه الشروط.</p>
<h2>1. الناشر</h2>
<p><bdi dir="ltr">Mohamed El Habib Ba</bdi><br><bdi dir="ltr">Chemin de la Suettaz 17, 1008 Prilly</bdi>، سويسرا<br>للتواصل: <a href="../support/">صفحة المساعدة</a>.</p>
<h2>2. الغرض</h2>
<p>ArabGram أداة لتعلّم قراءة العربية. وهو لا يمنح شهادة أو دبلومًا رسميًا، ولا رأيًا دينيًا أو قانونيًا.</p>
<h2>3. الوصول</h2>
<p>يعمل التطبيق بلا حساب. تطبيق الويب متاح في المتصفح. نسختا App Store وGoogle Play غير منشورتين بعد، ولا يُعطى رابط متجر قبل التحقق منه. الإطلاق العلني متوقع في 27 يناير 2027.</p>
<h2>4. البيانات</h2>
<p>يبقى التقدم والتفضيلات على جهازك. التفاصيل في <a href="../privacy/">سياسة الخصوصية</a>.</p>
<h2>5. الاستخدام المقبول</h2>
<p>يمكنك استخدام ArabGram للتعلّم الشخصي. لا يجوز محاولة تعطيل الخدمة، أو استخراج الرمز على نحو مسيء، أو استخدام اسم ArabGram لتضليل الغير.</p>
<h2>6. المحتوى والتراخيص</h2>
<p>تعرض الدروس ترخيصها داخل التطبيق (شاشة المصادر والتراخيص). قد تظهر نصوص من الملك العام (أمثال وشعر كلاسيكي) مع ترجمة أصلية. يبقى درس قراءة طويلة موضعًا محجوزًا ومعلَّمًا كذلك.</p>
<h2>7. التوفر</h2>
<p>يُقدَّم التطبيق كما هو. يعتمد الصوت على الصوت العربي المثبّت على الجهاز. المعلّم الذكي غير مفعّل في هذه النسخة.</p>
<h2>8. المسؤولية</h2>
<p>في الحدود التي يجيزها القانون السويسري، لا يُسأل الناشر عن الأضرار غير المباشرة الناتجة عن استخدام التطبيق، ولا عن غياب صوت عربي على جهاز ما.</p>
<h2>9. القانون الواجب التطبيق</h2>
<p>يطبق القانون السويسري. ويكون الاختصاص وفق القواعد الآمرة، بما فيها موطن المستهلك عندما تنص تلك القواعد على ذلك.</p>
<h2>10. التعديلات</h2>
<p>يمكن تحديث هذه الشروط. عندئذ يُغيَّر التاريخ أعلى الصفحة.</p>`,
    foot: (p) => `<a href="${p.privacy}">الخصوصية</a> · <a href="${p.support}">المساعدة</a> · <a href="${p.home}">الموقع</a> · <a href="${p.app}">فتح التطبيق</a>`,
  },
  de: {
    title: 'Nutzungsbedingungen — ArabGram',
    body: `<h1>Nutzungsbedingungen — ArabGram</h1>
<p class="muted">Zuletzt aktualisiert: 20. Dezember 2026</p>
<p>Diese Bedingungen gelten für die App ArabGram (iOS, Android, Web) und die Produktwebsite. Mit der Nutzung der App oder der Website akzeptieren Sie diese Bedingungen.</p>
<h2>1. Herausgeber</h2>
<p>Mohamed El Habib Ba<br>Chemin de la Suettaz 17, 1008 Prilly, Schweiz<br>Kontakt: <a href="../support/">Hilfeseite</a>.</p>
<h2>2. Zweck</h2>
<p>ArabGram ist ein Werkzeug zum Lesenlernen des Arabischen. Es vergibt weder ein Diplom noch ein amtliches Zeugnis noch eine religiöse oder rechtliche Stellungnahme.</p>
<h2>3. Zugang</h2>
<p>Die App funktioniert ohne Konto. Die Web-App ist im Browser verfügbar. Die Versionen für den App Store und Google Play sind noch nicht veröffentlicht; ein Store-Link wird erst angegeben, wenn er geprüft ist. Die öffentliche Einführung ist für den 27. Januar 2027 geplant.</p>
<h2>4. Daten</h2>
<p>Fortschritt und Einstellungen bleiben auf Ihrem Gerät. Einzelheiten stehen in der <a href="../privacy/">Datenschutzerklärung</a>.</p>
<h2>5. Zulässige Nutzung</h2>
<p>Sie dürfen ArabGram zum persönlichen Lernen nutzen. Sie dürfen den Dienst nicht stören, den Code nicht missbräuchlich auslesen und den Namen ArabGram nicht verwenden, um andere zu täuschen.</p>
<h2>6. Inhalte und Lizenzen</h2>
<p>Die Lektionen zeigen ihre Lizenz in der App (Bildschirm Quellen und Lizenzen). Gemeinfreie Texte (Sprichwörter, klassische Dichtung) können mit einer eigenen Übersetzung erscheinen. Eine lange Leselektion bleibt ein Platzhalter und ist als solcher gekennzeichnet.</p>
<h2>7. Verfügbarkeit</h2>
<p>Die App wird ohne Mängelgewähr bereitgestellt. Die Audioausgabe hängt von der auf dem Gerät installierten arabischen Stimme ab. Der KI-Tutor ist in dieser Version nicht aktiv.</p>
<h2>8. Haftung</h2>
<p>Soweit das schweizerische Recht es zulässt, haftet der Herausgeber nicht für indirekte Schäden aus der Nutzung der App und nicht für das Fehlen einer arabischen Stimme auf einem Gerät.</p>
<h2>9. Anwendbares Recht</h2>
<p>Es gilt schweizerisches Recht. Gerichtsstand ist der von zwingenden Vorschriften vorgesehene Ort, einschliesslich des Wohnsitzes der Konsumentin oder des Konsumenten, wenn diese Vorschriften das vorsehen.</p>
<h2>10. Änderungen</h2>
<p>Diese Bedingungen können aktualisiert werden. Dann wird das Datum oben auf der Seite geändert.</p>`,
    foot: (p) => `<a href="${p.privacy}">Datenschutz</a> · <a href="${p.support}">Hilfe</a> · <a href="${p.home}">Website</a> · <a href="${p.app}">App öffnen</a>`,
  },
};

for (const locale of ['fr', 'en', 'ar', 'de']) {
  const dir = locale === 'ar' ? 'rtl' : undefined;
  for (const [kind, pack] of [
    ['privacy', PRIVACY],
    ['support', SUPPORT],
    ['terms', TERMS],
  ]) {
    const p = paths(locale, kind);
    const rel = locale === 'fr' ? `${kind}/index.html` : `${locale}/${kind}/index.html`;
    write(
      rel,
      legalShell({
        lang: locale,
        dir,
        title: pack[locale].title,
        cssHref: p.css,
        homeHref: p.home,
        langsHtml: langs(kind, locale),
        body: pack[locale].body,
        foot: pack[locale].foot(p),
      }),
    );
  }
}

console.log('Pages statiques écrites dans public/');
