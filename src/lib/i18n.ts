export type LanguageCode = "en" | "es" | "fr" | "ja" | "ko" | "hi";

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeName: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: "en", label: "English", nativeName: "English" },
  { code: "es", label: "Spanish", nativeName: "Español" },
  { code: "fr", label: "French", nativeName: "Français" },
  { code: "ja", label: "Japanese", nativeName: "日本語" },
  { code: "ko", label: "Korean", nativeName: "한국어" },
  { code: "hi", label: "Hindi", nativeName: "हिन्दी" },
];

export interface UiStrings {
  brandSub: string;
  navHome: string;
  navStudio: string;
  navPlanner: string;
  navPublish: string;
  navTools: string;
  navCustomize: string;
  navPricing: string;
  btnGuide: string;
  btnPublishKit: string;
  btnUndo: string;
  heroKicker: string;
  heroTitle: string;
  heroSub: string;
  heroCtaStudio: string;
  heroCtaDraw: string;
  heroCtaGuide: string;
  aboutHeading: string;
  aboutBody: string;
  benefitsHeading: string;
  workflowHeading: string;
  stagePhone: string;
  stageSingle: string;
  stageDraw: string;
  stageScript: string;
  guideTitle: string;
  guideSearchPlaceholder: string;
  pricingKicker: string;
  pricingTitle: string;
  customizeTitle: string;
  lightingTitle: string;
  customColorsTitle: string;
  languageLabel: string;
  savedLocally: string;
}

const DICTIONARY: Record<LanguageCode, UiStrings> = {
  en: {
    brandSub: "COMIC PRODUCTION WORKSPACE",
    navHome: "Home",
    navStudio: "Studio",
    navPlanner: "Planner",
    navPublish: "Publish",
    navTools: "Tools",
    navCustomize: "Customize",
    navPricing: "Pricing",
    btnGuide: "Guide",
    btnPublishKit: "Publish Kit",
    btnUndo: "Undo",
    heroKicker: "THE DIGITAL DRAFTING TABLE FOR COMIC CREATORS",
    heroTitle: "Sketch, ink, letter, preview, and ship every episode in one warm studio.",
    heroSub:
      "Panel & Ink brings together pressure-sensitive stylus drawing, live mobile pacing, readability audits, reusable styles, and multi-platform exports—running privately in your browser.",
    heroCtaStudio: "Open Comic Studio",
    heroCtaDraw: "Launch Stylus Ink Canvas",
    heroCtaGuide: "Open Interactive Guide",
    aboutHeading: "About Panel & Ink",
    aboutBody:
      "Created for indie webtoon, manga, and graphic novel artists tired of juggling five separate apps just to ship one chapter. Keep your rough sketches, ink overlays, scripts, phone pacing, and platform slices together on a calm, customizable drafting table.",
    benefitsHeading: "Why creators spend their whole workflow here",
    workflowHeading: "Explore the 4-stage production pipeline",
    stagePhone: "Phone Scroll",
    stageSingle: "Single Page",
    stageDraw: "Draw / Ink",
    stageScript: "Script & Notes",
    guideTitle: "Panel & Ink Studio Guide",
    guideSearchPlaceholder: "Search tools, stylus tips, exports, shortcuts...",
    pricingKicker: "TRANSPARENT PRICING · 4 CLEAR TIERS",
    pricingTitle: "Start free forever, grow only when your studio needs cloud sync.",
    customizeTitle: "Tailor your drafting table, lighting, colors, styles & language.",
    lightingTitle: "Studio Lighting & Atmosphere",
    customColorsTitle: "Custom Interface Color Palette",
    languageLabel: "Workspace Language",
    savedLocally: "Saved locally",
  },
  es: {
    brandSub: "ESTUDIO DE PRODUCCIÓN DE CÓMICS",
    navHome: "Inicio",
    navStudio: "Estudio",
    navPlanner: "Planificador",
    navPublish: "Publicar",
    navTools: "Herramientas",
    navCustomize: "Personalizar",
    navPricing: "Precios",
    btnGuide: "Guía",
    btnPublishKit: "Kit de Envío",
    btnUndo: "Deshacer",
    heroKicker: "LA MESA DE DIBUJO DIGITAL PARA CREADORES DE CÓMICS",
    heroTitle: "Boceta, entinta, rotula, previsualiza y publica cada episodio en un solo lugar.",
    heroSub:
      "Panel & Ink reúne dibujo con lápiz óptico sensible a la presión, ritmo móvil en vivo, revisión de legibilidad, estilos reutilizables y exportación multiplataforma en tu navegador.",
    heroCtaStudio: "Abrir Estudio de Cómics",
    heroCtaDraw: "Abrir Lienzo de Dibujo",
    heroCtaGuide: "Abrir Guía Interactiva",
    aboutHeading: "Acerca de Panel & Ink",
    aboutBody:
      "Creado para artistas independientes de webtoon y manga que quieren evitar saltar entre cinco aplicaciones para publicar un capítulo. Mantén tus bocetos, tintas, guiones y cortes en una sola mesa de trabajo.",
    benefitsHeading: "Por qué los creadores eligen este espacio",
    workflowHeading: "Explora el flujo de producción en 4 pasos",
    stagePhone: "Vista Móvil",
    stageSingle: "Página Única",
    stageDraw: "Dibujar / Tinta",
    stageScript: "Guión y Notas",
    guideTitle: "Guía de Panel & Ink",
    guideSearchPlaceholder: "Buscar herramientas, lápiz, exportación, atajos...",
    pricingKicker: "PRECIOS TRANSPARENTES · 4 PLANES CLAROS",
    pricingTitle: "Empieza gratis para siempre y escala solo cuando lo necesites.",
    customizeTitle: "Personaliza tu mesa, iluminación, colores, estilos e idioma.",
    lightingTitle: "Iluminación y Ambiente del Estudio",
    customColorsTitle: "Colores Personalizados de la Interfaz",
    languageLabel: "Idioma del Espacio",
    savedLocally: "Guardado localmente",
  },
  fr: {
    brandSub: "ATELIER DE PRODUCTION BD & WEBTOON",
    navHome: "Accueil",
    navStudio: "Atelier",
    navPlanner: "Planifier",
    navPublish: "Publier",
    navTools: "Outils",
    navCustomize: "Personnaliser",
    navPricing: "Tarifs",
    btnGuide: "Guide",
    btnPublishKit: "Kit Export",
    btnUndo: "Annuler",
    heroKicker: "LA TABLE À DESSIN NUMÉRIQUE DES AUTEURS DE BD",
    heroTitle: "Esquissez, encrez, lettrez, prévisualisez et publiez chaque épisode au même endroit.",
    heroSub:
      "Panel & Ink réunit dessin au stylet sensible à la pression, aperçu mobile en direct, vérification de lisibilité, styles réutilisables et exports multi-plateformes dans votre navigateur.",
    heroCtaStudio: "Ouvrir l'Atelier BD",
    heroCtaDraw: "Lancer le Canevas Stylet",
    heroCtaGuide: "Ouvrir le Guide Interactif",
    aboutHeading: "À propos de Panel & Ink",
    aboutBody:
      "Conçu pour les auteurs indépendants de webtoon et de manga qui veulent un seul atelier chaleureux et privé, de l'esquisse au découpage final pour chaque plateforme.",
    benefitsHeading: "Pourquoi les créateurs travaillent ici",
    workflowHeading: "Découvrez le flux de production en 4 étapes",
    stagePhone: "Scroll Mobile",
    stageSingle: "Page Seule",
    stageDraw: "Dessin / Encre",
    stageScript: "Scénario & Notes",
    guideTitle: "Guide Panel & Ink",
    guideSearchPlaceholder: "Rechercher outils, stylet, exports, raccourcis...",
    pricingKicker: "TARIFS TRANSPARENTS · 4 FORMULES CLAIRES",
    pricingTitle: "Commencez gratuitement, évoluez uniquement selon vos besoins.",
    customizeTitle: "Personnalisez l'éclairage, les couleurs, les styles et la langue.",
    lightingTitle: "Éclairage et Ambiance de l'Atelier",
    customColorsTitle: "Couleurs Personnalisées de l'Interface",
    languageLabel: "Langue de l'Interface",
    savedLocally: "Enregistré localement",
  },
  ja: {
    brandSub: "コミック制作ワークスペース",
    navHome: "ホーム",
    navStudio: "スタジオ",
    navPlanner: "企画・管理",
    navPublish: "書き出し",
    navTools: "ツール",
    navCustomize: "カスタマイズ",
    navPricing: "料金プラン",
    btnGuide: "ガイド",
    btnPublishKit: "書き出しキット",
    btnUndo: "元に戻す",
    heroKicker: "インディー漫画・ウェブトゥーン作家のためのデジタル作画机",
    heroTitle: "下書き・ペン入れ・写植・スマホ確認・書き出しまで、この机ひとつで。",
    heroSub:
      "筆圧対応のスタイラス作画、リアルタイムのスマホ縦読み確認、可読性チェック、再利用スタイル、複数プラットフォーム対応の自動スライスをブラウザ内で完結。",
    heroCtaStudio: "スタジオを開く",
    heroCtaDraw: "ペン入れキャンバスを開く",
    heroCtaGuide: "使い方ガイドを見る",
    aboutHeading: "Panel & Ink について",
    aboutBody:
      "複数のアプリを行き来せず、1話のラフから仕上げ・書き出しまで集中して制作したい漫画家のために設計されたローカルファーストの作画ワークスペースです。",
    benefitsHeading: "制作のすべてを支える機能",
    workflowHeading: "4ステップの制作ワークフロー",
    stagePhone: "スマホ縦読み",
    stageSingle: "単ページ",
    stageDraw: "作画 / ペン入れ",
    stageScript: "脚本・メモ",
    guideTitle: "Panel & Ink 制作ガイド",
    guideSearchPlaceholder: "ペン設定、書き出し、ショートカットを検索...",
    pricingKicker: "明確な料金体系 · 4つのプラン",
    pricingTitle: "基本機能はずっと無料。必要な時だけ拡張できます。",
    customizeTitle: "照明、配色、スタイル、言語を自由にカスタマイズ。",
    lightingTitle: "スタジオ照明モード",
    customColorsTitle: "カスタム配色パレット",
    languageLabel: "表示言語",
    savedLocally: "ブラウザ保存済み",
  },
  ko: {
    brandSub: "웹툰·만화 제작 워크스페이스",
    navHome: "홈",
    navStudio: "스튜디오",
    navPlanner: "기획·관리",
    navPublish: "발행·내보내기",
    navTools: "도구",
    navCustomize: "맞춤 설정",
    navPricing: "요금제",
    btnGuide: "가이드",
    btnPublishKit: "발행 키트",
    btnUndo: "실행 취소",
    heroKicker: "웹툰·만화 창작자를 위한 디지털 드래프팅 테이블",
    heroTitle: "스케치, 펜선, 식자, 모바일 미리보기, 다중 플랫폼 내보내기까지 한곳에서.",
    heroSub:
      "필압 지원 스타일러스 드로잉, 실시간 모바일 스크롤 연출, 가독성 점검, 재사용 스타일, 플랫폼별 자동 슬라이스를 브라우저에서 안전하게 처리하세요.",
    heroCtaStudio: "스튜디오 열기",
    heroCtaDraw: "스타일러스 캔버스 열기",
    heroCtaGuide: "인터랙티브 가이드",
    aboutHeading: "Panel & Ink 소개",
    aboutBody:
      "한 화를 완성하기 위해 여러 앱을 오가는 번거로움을 줄이기 위해 만들었습니다. 스케치, 펜선 레이어, 대본, 컷 간격, 플랫폼 규격 내보내기를 한 작업대에서 끝내세요.",
    benefitsHeading: "창작자가 오래 머무는 이유",
    workflowHeading: "4단계 웹툰 제작 워크플로우",
    stagePhone: "모바일 스크롤",
    stageSingle: "단일 페이지",
    stageDraw: "드로잉 / 펜선",
    stageScript: "대본 및 메모",
    guideTitle: "Panel & Ink 사용 가이드",
    guideSearchPlaceholder: "브러시, 내보내기, 단축키 검색...",
    pricingKicker: "투명한 요금제 · 4가지 플랜",
    pricingTitle: "핵심 제작 기능은 무료로, 필요할 때만 확장하세요.",
    customizeTitle: "조명, 인터페이스 색상, 스타일, 언어를 자유롭게 설정하세요.",
    lightingTitle: "스튜디오 조명 모드",
    customColorsTitle: "사용자 지정 인터페이스 색상",
    languageLabel: "언어 설정",
    savedLocally: "로컬 저장됨",
  },
  hi: {
    brandSub: "कॉमिक और वेबटून प्रोडक्शन स्टूडियो",
    navHome: "होम",
    navStudio: "स्टूडियो",
    navPlanner: "प्लानर",
    navPublish: "पब्लिश",
    navTools: "टूल्स",
    navCustomize: "कस्टमाइज़",
    navPricing: "प्लान और कीमत",
    btnGuide: "गाइड",
    btnPublishKit: "पब्लिश किट",
    btnUndo: "अंडू",
    heroKicker: "कॉमिक और वेबटून कलाकारों के लिए डिजिटल ड्राफ्टिंग टेबल",
    heroTitle: "स्केच, इंक, लेटरिंग, मोबाइल प्रीव्यू और हर प्लेटफ़ॉर्म के लिए एक्सपोर्ट — एक ही जगह।",
    heroSub:
      "स्टाइलस और हाथ से ड्राइंग, लाइव फ़ोन स्क्रॉल प्रीव्यू, रीडेबिलिटी जाँच, रियूज़ेबल स्टाइल्स और मल्टी-प्लेटफ़ॉर्म एक्सपोर्ट — सब कुछ सुरक्षित रूप से आपके ब्राउज़र में।",
    heroCtaStudio: "कॉमिक स्टूडियो खोलें",
    heroCtaDraw: "स्टाइलस ड्राइंग शुरू करें",
    heroCtaGuide: "इंटरैक्टिव गाइड खोलें",
    aboutHeading: "Panel & Ink के बारे में",
    aboutBody:
      "इंडिपेंडेंट कॉमिक और वेबटून कलाकारों के लिए बनाया गया एक शांत, कस्टमाइज़ेबल वर्कस्पेस जहाँ आप बिना किसी दूसरे ऐप में जाए पूरी कहानी बना, सजा और एक्सपोर्ट कर सकते हैं।",
    benefitsHeading: "कलाकारों को मिलने वाले मुख्य फ़ायदे",
    workflowHeading: "4-स्टेप कॉमिक प्रोडक्शन वर्कफ़्लो",
    stagePhone: "फ़ोन स्क्रॉल",
    stageSingle: "सिंगल पेज",
    stageDraw: "ड्राइंग / इंक",
    stageScript: "स्क्रिप्ट और नोट्स",
    guideTitle: "Panel & Ink गाइड",
    guideSearchPlaceholder: "ड्राइंग टूल्स, एक्सपोर्ट, शॉर्टकट खोजें...",
    pricingKicker: "पारदर्शी कीमत · 4 स्पष्ट प्लान",
    pricingTitle: "हमेशा के लिए फ़्री शुरू करें, क्लाउड सिंक तभी चुनें जब ज़रूरत हो।",
    customizeTitle: "अपनी लाइटिंग, रंग, स्टाइल और भाषा अपनी पसंद से चुनें।",
    lightingTitle: "स्टूडियो लाइटिंग मोड",
    customColorsTitle: "कस्टम इंटरफ़ेस रंग चुनें",
    languageLabel: "वेबसाइट की भाषा",
    savedLocally: "ब्राउज़र में सुरक्षित",
  },
};

export function getStrings(lang: LanguageCode): UiStrings {
  return DICTIONARY[lang] || DICTIONARY.en;
}
