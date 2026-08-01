export type Lang = 'fr' | 'en' | 'so' | 'ar';

export const LANG_LABELS: Record<Lang, string> = {
  fr: 'Français',
  en: 'English',
  so: 'Soomaali',
  ar: 'العربية',
};

export type Dict = {
  tabShop: string;
  tabCategories: string;
  tabSaved: string;
  tabDesk: string;
  tabOrders: string;
  tabAccount: string;
  deskOpen: string;
  deskClosed: string;
  deskSoon: string;
  deskOpenShort: string;
  deskClosedShort: string;
  deskWaiting: string;
  deskOpensIn: string;
  deskClosesIn: string;
  deskStatus: string;
  deskTabEyebrow: string;
  deskTabTitle: string;
  deskTabLead: string;
  deskRitual: string;
  deskHowItWorks: string;
  getTicketShort: string;
  shareTicket: string;
  shareTicketMsg: string;
  concernGuideEyebrow: string;
  deskNote: string;
  profileSectionDesk: string;
  profileSectionShop: string;
  profileSectionAccount: string;
  heroLine: string;
  heroSupport: string;
  ctaShop: string;
  ctaCounter: string;
  theShop: string;
  newIn: string;
  arrivingSoon: string;
  shelfNote: string;
  search: string;
  locationCity: string;
  forYou: string;
  featured: string;
  featuredNote: string;
  newArrivals: string;
  bestSellers: string;
  recommended: string;
  flashSale: string;
  shopByCategory: string;
  skinConcerns: string;
  hairConcerns: string;
  relatedProducts: string;
  recentSearches: string;
  popularSearches: string;
  clearHistory: string;
  moveToCart: string;
  seeAll: string;
  deliveryEstimate: string;
  stepAddress: string;
  stepPayment: string;
  stepReview: string;
  visitDeskLink: string;
  suitableFor: string;
  ship: string;
  shipDays: string;
  pay: string;
  payMethods: string;
  help: string;
  helpInApp: string;
  account: string;
  guest: string;
  notSignedIn: string;
  personalInfo: string;
  savedAddresses: string;
  orderHistory: string;
  savedItems: string;
  support: string;
  settings: string;
  logOut: string;
  notifications: string;
  notificationsHint: string;
  language: string;
  languageHint: string;
  privacy: string;
  terms: string;
  faq: string;
  backendLocal: string;
  backendCloud: string;
  welcomeBack: string;
  loginSubtitle: string;
  email: string;
  password: string;
  forgotPassword: string;
  logIn: string;
  continueGoogle: string;
  continueApple: string;
  newHere: string;
  /** Phone entry (Somalia only) — callback / login */
  phoneEnterTitle: string;
  phoneMobilePlaceholder: string;
  phoneContinue: string;
  phoneConsent: string;
  phoneSomaliaLabel: string;
  phoneInvalid: string;
  phoneOrEmail: string;
  phoneSaved: string;
  createAccount: string;
  signupSubtitle: string;
  name: string;
  phone: string;
  signUp: string;
  haveAccount: string;
  onboarding1Title: string;
  onboarding1Body: string;
  onboarding2Title: string;
  onboarding2Body: string;
  onboarding3Title: string;
  onboarding3Body: string;
  continue: string;
  enterShop: string;
  alreadyAccount: string;
  wishlist: string;
  wishlistEmpty: string;
  savedLead: string;
  savedCount: string;
  shareSaved: string;
  shareSavedMsg: string;
  comeForIt: string;
  comeForItHint: string;
  showSomeone: string;
  add: string;
  remove: string;
  goToCart: string;
  orders: string;
  ordersEmpty: string;
  browseProducts: string;
  cart: string;
  cartEmpty: string;
  checkout: string;
  bag: string;
  visitTitle: string;
  visitBack: string;
  visitIntroTitle: string;
  visitIntroBody: string;
  visitFreeBadge: string;
  visitFreeHint: string;
  visitStart: string;
  visitSeeTicket: string;
  visitSourceQ: string;
  visitSourceHint: string;
  visitNameQ: string;
  visitNamePlaceholder: string;
  visitNeedQ: string;
  visitProblemQ: string;
  visitProblemHint: string;
  visitProblemPlaceholder: string;
  visitGetTicket: string;
  visitTicketReady: string;
  visitTicketHello: string;
  visitTicketFree: string;
  visitTicketPos: string;
  visitDoctorBoard: string;
  visitSession: string;
  visitArrives: string;
  visitLeaves: string;
  visitWaiting: string;
  visitPerDay: string;
  visitRoom: string;
  visitExamNote: string;
  visitFoundVia: string;
  visitHelpWith: string;
  visitExamining: string;
  visitAfternoonNote: string;
  visitBackHome: string;
  visitCta: string;
  myTicket: string;
  helperName: string;
  helperSkip: string;
  helperNext: string;
  helperDone: string;
  helperRestart: string;
  helperWelcomeTitle: string;
  helperWelcomeBody: string;
  helperWelcomeHint: string;
  helperAuthTitle: string;
  helperAuthBody: string;
  helperAuthHint: string;
  helperHomeTitle: string;
  helperHomeBody: string;
  helperHomeHint: string;
  helperVisitTitle: string;
  helperVisitBody: string;
  helperVisitHint: string;
  helperBuyTitle: string;
  helperBuyBody: string;
  helperBuyHint: string;
  helperAccountTitle: string;
  helperAccountBody: string;
  helperAccountHint: string;
  yourCart: string;
  couponCode: string;
  apply: string;
  appliedCoupon: string;
  subtotal: string;
  discountLabel: string;
  shippingFee: string;
  totalLabel: string;
  estDelivery: string;
  emptyCartAlert: string;
  missingInfo: string;
  shippingAddress: string;
  phoneNumber: string;
  paymentMethod: string;
  orderSummary: string;
  placeOrder: string;
  payMobileMoney: string;
  payCard: string;
  payCOD: string;
  trackOrder: string;
  orderHash: string;
  shipTo: string;
  advanceStatus: string;
  orderConfirmed: string;
  thankYouShop: string;
  notifyOrderOn: string;
  notifyOrderOff: string;
  backToHome: string;
  productNotFound: string;
  inStock: string;
  outOfStock: string;
  description: string;
  ingredients: string;
  benefits: string;
  directions: string;
  customerReviews: string;
  noReviews: string;
  addToCart: string;
  addedToCart: string;
  buyNow: string;
  inWishlist: string;
  addToWishlist: string;
  reviewsCount: string;
  saved: string;
  profileUpdated: string;
  saveChanges: string;
  noAddresses: string;
  addAddress: string;
  addressLabel: string;
  addressLine: string;
  saveAddress: string;
  homeLabel: string;
  forgotTitle: string;
  forgotSubtitle: string;
  sendReset: string;
  backToLogin: string;
  checkEmail: string;
  resetSent: string;
  resetDemoHint: string;
  resetCloudHint: string;
  authLocalMode: string;
  verifyEmailSent: string;
  passwordHint: string;
  continueAsGuest: string;
  signInToCheckoutTitle: string;
  signInToCheckoutBody: string;
  paymentFailed: string;
  paymentRef: string;
  trackingPending: string;
  adminTitle: string;
  adminPin: string;
  adminPinHint: string;
  adminUnlock: string;
  adminBadPin: string;
  adminClinic: string;
  adminOrders: string;
  adminEmptyTickets: string;
  adminEmptyOrders: string;
  adminCall: string;
  adminDone: string;
  adminTracking: string;
  adminSaveTracking: string;
  supportTitle: string;
  supportSubtitle: string;
  whatsapp: string;
  chatWithUs: string;
  phoneCall: string;
  talkToSupport: string;
  commonQuestions: string;
  itemsCount: string;
  stepOrderReceived: string;
  stepPreparing: string;
  stepPending: string;
  stepConfirmed: string;
  stepProcessing: string;
  stepShipped: string;
  stepOutForDelivery: string;
  stepDelivered: string;
  stepCancelled: string;
  stepRefunded: string;
  orderNotes: string;
  currentOrders: string;
  pastOrders: string;
  orderDetails: string;
  paymentStatusLabel: string;
  loadingOrders: string;
  ordersLoadError: string;
  cancelOrder: string;
  markRefunded: string;
  editProfileTitle: string;
  addressesTitle: string;
  logInTitle: string;
  signUpTitle: string;
  productTitle: string;
  editProfile: string;
  edit: string;
  signInToEditProfile: string;
  profileCloudHint: string;
  profileDemoHint: string;
  changePhoto: string;
  uploadingPhoto: string;
  photoHint: string;
  emailLockedHint: string;
  accountDetails: string;
  addressesCloudHint: string;
  addressesDemoHint: string;
  noAddressesBody: string;
  editAddress: string;
  setDefault: string;
  setAsDefault: string;
  defaultBadge: string;
  addressUpdated: string;
  addressAdded: string;
  addressDeleted: string;
  defaultAddressSet: string;
  deleteAddressTitle: string;
  deleteAddressBody: string;
  clearCart: string;
  clearCartTitle: string;
  clearCartBody: string;
  cartEmptyBody: string;
  cartSyncing: string;
  cartSynced: string;
  cartSyncError: string;
  cartCloudHint: string;
  cartGuestHint: string;
  cartDemoHint: string;
  wishlistSyncing: string;
  wishlistSynced: string;
  wishlistSyncError: string;
  wishlistCloudHint: string;
  wishlistDemoHint: string;
};

export const dictionaries: Record<Lang, Dict> = {
  so: {
    tabShop: 'Dukaanka',
    tabCategories: 'Qaybaha',
    tabSaved: 'Kaydsan',
    tabDesk: 'Miiska',
    tabOrders: 'Dalabada',
    tabAccount: 'Akoonka',
    deskOpen: 'Miiska waa furan',
    deskClosed: 'Miiska waa xiran — berri galabta',
    deskSoon: 'Miisku wuxuu furmayaa {time} gudahood',
    deskOpenShort: 'Furan',
    deskClosedShort: 'Xiran',
    deskWaiting: '{n} qof ayaa sugaya',
    deskOpensIn: 'Furitaanka: {time}',
    deskClosesIn: 'Xiritaanka: {time}',
    deskStatus: 'Xaaladda',
    deskTabEyebrow: 'KILIINIKKA',
    deskTabTitle: 'Miiska quruxda',
    deskTabLead: 'Galabtii 14:00–18:00. Hel tigidh bilaash ah, sug si deggan, la hadal miiska.',
    deskRitual: 'Keen wajigaaga nadiif ah, qor waxa ku dhibaya, oo iman waqtigaaga — cadaadis ma jiro.',
    deskHowItWorks: 'Sidee buu miisku u shaqeeyaa?',
    getTicketShort: 'Hel tigidh',
    shareTicket: 'La wadaag tigidhka',
    shareTicketMsg: 'SO GOOD Beauty — tigidhkayga {code}. {name}, booska #{pos}. Miiska 14:00–18:00.',
    concernGuideEyebrow: 'KA DIB MIISKA',
    deskNote: 'Tigidhka miiska',
    profileSectionDesk: 'Miiska',
    profileSectionShop: 'Dukaanka',
    profileSectionAccount: 'Akoonka',
    heroLine: 'Dukaan quruxeed oo deggan.',
    heroSupport: 'Daryeelka maqaarka iyo timaha — si taxadar leh loo doortay, aan buuxin.',
    ctaShop: 'Eeg alaabta',
    ctaCounter: 'Soo booqo',
    theShop: 'DUKAANKA',
    newIn: 'Cusub',
    arrivingSoon: 'Dhawaan ayaa imanaya',
    shelfNote: 'Khaanadaha weli waa madhan — marka hore miiska. Alaabtu waxay imanaysaa si nadiif ah, cad.',
    search: 'Raadi',
    locationCity: 'Muqdisho',
    forYou: 'Adiga loogu talagalay',
    featured: 'La soo xulay',
    featuredNote: 'SO GOOD · dukaanka',
    newArrivals: 'Cusub',
    bestSellers: 'Ugu iibka badan',
    recommended: 'Lagugula taliyay',
    flashSale: 'Qiimo dhimis',
    shopByCategory: 'Qaybaha',
    skinConcerns: 'Daryeelka maqaarka',
    hairConcerns: 'Daryeelka timaha',
    relatedProducts: 'La xiriira',
    recentSearches: 'Raadinta dhawaan',
    popularSearches: 'Caanka ah',
    clearHistory: 'Tirtir',
    moveToCart: 'U rar boorsada',
    seeAll: 'Dhammaan',
    deliveryEstimate: 'Rarid: 3–5 maalmood',
    stepAddress: 'Cinwaanka',
    stepPayment: 'Bixinta',
    stepReview: 'Hubi',
    visitDeskLink: 'Miiska / tigidh',
    suitableFor: 'Ku habboon',
    ship: 'Rarid',
    shipDays: '3–5 maalmood',
    pay: 'Bixinta',
    payMethods: 'Kaadh · Mobile · COD',
    help: 'Caawimo',
    helpInApp: 'Gudaha app-ka',
    account: 'Akoonka',
    guest: 'Marti',
    notSignedIn: 'Weli lama gelin',
    personalInfo: 'Macluumaadka shakhsiyeed',
    savedAddresses: 'Cinwaanada la kaydiyay',
    orderHistory: 'Taariikhda dalabada',
    savedItems: 'Alaabta la kaydiyay',
    support: 'Taageero',
    settings: 'Dejinta',
    logOut: 'Ka bax',
    notifications: 'Ogeysiisyada',
    notificationsHint: 'Warbixinta dalabka iyo talooyinka',
    language: 'Luqadda',
    languageHint: 'Hadda Soomaali — luqadaha kale waan hagaajin doonnaa',
    privacy: 'Asturnaanta',
    terms: 'Shuruudaha',
    faq: 'Su\'aalaha',
    backendLocal: 'Habka maxalliga ah',
    backendCloud: 'Supabase waa la xidhay',
    welcomeBack: 'Soo dhawoow mar kale',
    loginSubtitle: 'Gali si aad u sii wadato SO GOOD Beauty',
    email: 'Email',
    password: 'Furaha sirta',
    forgotPassword: 'Ma illowday furaha?',
    logIn: 'Gali',
    continueGoogle: 'Sii wad Google',
    continueApple: 'Sii wad Apple',
    newHere: 'Cusub? Isdiiwaangeli',
    phoneEnterTitle: 'Geli lambarkaaga telefoonka',
    phoneMobilePlaceholder: 'Lambarka telefoonka',
    phoneContinue: 'Sii wad',
    phoneConsent:
      'Marka aad sii wadato, waxaad ogolaatay in SO GOOD Beauty ay kugu soo wacdo ama kuu soo diro SMS / WhatsApp lambarkan — si ay kuugu soo wacaan.',
    phoneSomaliaLabel: 'Soomaaliya',
    phoneInvalid: 'Geli lambar Soomaali sax ah (tusaale 61xxxxxxx).',
    phoneOrEmail: 'ama email',
    phoneSaved: 'Lambarka waa la kaydiyay — waan ku soo wici doonnaa.',
    createAccount: 'Samee akoon',
    signupSubtitle: 'Ku biir SO GOOD Beauty',
    name: 'Magaca',
    phone: 'Telefoon',
    signUp: 'Isdiiwaangeli',
    haveAccount: 'Akoon ma leedahay? Gali',
    onboarding1Title: 'Soo gal.',
    onboarding1Body: 'Dukaan quruxeed oo deggan — aan buuxin.',
    onboarding2Title: 'Hel waxa kugu habboon.',
    onboarding2Body: 'Alaab cad. Faahfaahin daacad ah. Buuq la’aan.',
    onboarding3Title: 'Guri u geeya.',
    onboarding3Body: 'Bixinta iyo raadraaca — fudud sida rasiidh.',
    continue: 'Sii wad',
    enterShop: 'Gali dukaanka',
    alreadyAccount: 'Akoon ayaan leeyahay',
    wishlist: 'Kaydsan',
    wishlistEmpty: 'Weli wax lama kaydin. Taabo ♡ alaabta — si aad u soo noqoto ama u tusto qof.',
    savedLead: 'Kaydi alaabta aad rabto — soo noqo dambe, ama tus qof. Desk-ka ayaad ka heli kartaa.',
    savedCount: '{n} la kaydiyay',
    shareSaved: 'La wadaag kaydsanka',
    shareSavedMsg: 'SO GOOD Beauty — alaabtayda la kaydiyay:\n{list}\n\nSoo booqo miiska si aad u hesho.',
    comeForIt: 'Ka soo qaado miiska',
    comeForItHint: 'Kaydi hadda, ka soo qaado dukaanka / miiska marka aad timaado.',
    showSomeone: 'Tus qof',
    add: 'Kudar',
    remove: 'Ka saar',
    goToCart: 'Tag gaariga',
    orders: 'Dalabada',
    ordersEmpty: 'Weli dalab ma jiro. Ka bilow gaariga.',
    browseProducts: 'Eeg alaabta',
    cart: 'Gaariga',
    cartEmpty: 'Gaariga waa madhan.',
    checkout: 'Bixi',
    bag: 'Boorsada',
    visitTitle: 'Boqodka',
    visitBack: 'Dib',
    visitIntroTitle: 'Maxaad noogu timid?',
    visitIntroBody:
      'Haddii aad TikTok, Instagram, ama meel kale naga soo aragtay — waxaan ku weydiinaynaa: magacaaga, maxaad ka rabtaa caawimo, iyo maxaa kugu dhibaya. Kadib waxaad heli doontaa tigidh bilaash ah oo galabta — booskaaga ka hor kuwa danbe.',
    visitFreeBadge: 'Tigidh bilaash · app-ka waa cusub',
    visitFreeHint: 'Hadda tigidhka waa bilaash. Ma aad iibin kartid — qaado fursadda, booskaaga waa la xafidaa.',
    visitStart: 'Bilow su’aalaha',
    visitSeeTicket: 'Eeg tigidhkayga',
    visitSourceQ: 'Xaggee naga soo aragtay?',
    visitSourceHint: 'TikTok? Instagram? Ama meel kale?',
    visitNameQ: 'Magacaagu waa maxay?',
    visitNamePlaceholder: 'Magacaaga',
    visitNeedQ: 'Maxaad ka rabtaa caawimo?',
    visitProblemQ: 'Maxaa kugu dhacay / maxaa kugu dhibaya?',
    visitProblemHint: 'Qor si cad — tusaale: dhibaato waji, maqaar, timo…',
    visitProblemPlaceholder: 'U sheeg naftaada…',
    visitGetTicket: 'Hel tigidh bilaash',
    visitTicketReady: 'Tigidhkaaga waa diyaar.',
    visitTicketHello:
      'Mahadsanid, {name}. Dhakhtar ayaa imanaya galabta — tigidhkaagu wuxuu ku siinayaa boos ka hor dadka kale.',
    visitTicketFree: 'TIGIDH BILAASH',
    visitTicketPos: 'Booskaaga: #{pos} · {ahead} qof ayaa kaa horreeya',
    visitDoctorBoard: 'MACLUUMAADKA KULANKA (magac la’aan)',
    visitSession: 'Fadhiga',
    visitArrives: 'Imaanshaha',
    visitLeaves: 'Bixitaanka',
    visitWaiting: 'Dadka sugaya hadda',
    visitPerDay: 'Macaamiil maalintii',
    visitRoom: 'Goobta',
    visitExamNote: 'Wuxuu ku baari doonaa waxa aad sheegtay — ma magaca dhakhtarka, ee daryeelka.',
    visitFoundVia: 'Naga soo aragtay',
    visitHelpWith: 'Caawimada',
    visitExamining: 'Waxa la baarayo',
    visitAfternoonNote: 'Galabta · tigidh bilaa lacag · booskaaga waa la xafiday',
    visitBackHome: 'Ku noqo dukaanka',
    visitCta: 'Hel tigidh / boqo',
    myTicket: 'Tigidhkayga',
    helperName: 'CAAWIYE',
    helperSkip: 'Ka bood',
    helperNext: 'Xiga',
    helperDone: 'Waan fahmay',
    helperRestart: 'Bilow caawiyaha mar kale',
    helperWelcomeTitle: 'Aniga ayaa ku caawinaya.',
    helperWelcomeBody:
      'Marka aad app-ka soo gasho, waxaan ku tusiyaa waddada: gelitaanka, dukaanka, tigidhka, iyo sida wax loo iibsado.',
    helperWelcomeHint: 'Taabo Xiga — tallaabo tallaabo ayaan kuu sheegi doonaa.',
    helperAuthTitle: 'Gelitaanka & akoon cusub',
    helperAuthBody:
      'Login = akoon hore. Sign up = akoon cusub. Email ama Google/Apple. Kadib waxaad gasha dukaanka.',
    helperAuthHint: 'Login & Sign up waa diyaar — email ama Google/Apple ka hor dukaanka.',
    helperHomeTitle: 'Halkan waa dukaanka.',
    helperHomeBody:
      'Bogga hore: logo, boorsada, iyo hero. Alaabtu weli way soo socotaa — khaanadaha waa madhan ilaa liiska yimaado.',
    helperHomeHint: 'Sare: qofka (akoonga) iyo boorsada (iibsiga).',
    helperVisitTitle: 'Tigidh / boqo',
    helperVisitBody:
      'Tab-ka dhexe “Miiska”: xaaladda furitaanka, tigidh bilaash, iyo talooyin ka dib booqashada.',
    helperVisitHint: 'Riix Miiska hoose — waa halka aad ka bilowdo.',
    helperBuyTitle: 'Sida wax loo iibsado',
    helperBuyBody:
      'Marka alaabtu yimaado: fur alaab → ku dar gaariga → Checkout. Boorsada sare ayaa ku geeynaysa gaariga.',
    helperBuyHint: 'Hadda gaariga wuu madhan yahay — waddada iibsiga waa diyaar.',
    helperAccountTitle: 'Akoonkaaga',
    helperAccountBody:
      'Profile: tigidhka, cinwaannada, dalabada, settings (luuqadaha). Caawiyahaan mar kale ka fur halkan.',
    helperAccountHint: 'Hoos: Dukaanka · Kaydsan · Dalabada · Akoonka.',
    yourCart: 'Gaarigaaga',
    couponCode: 'Koodka coupon-ka',
    apply: 'Codso',
    appliedCoupon: 'La adeegsaday: {code} · Taabo si aad u saarto',
    subtotal: 'Wadar-hoosaad',
    discountLabel: 'Dhimis',
    shippingFee: 'Rarid',
    totalLabel: 'Wadarta',
    estDelivery: 'Qiyaasta gaarsiinta: 3–5 maalmood · Isku day SOGOOD10 ama FREESHIP',
    emptyCartAlert: 'Ku dar alaab ka hor checkout-ka.',
    missingInfo: 'Macluumaad ayaa maqan',
    shippingAddress: 'Cinwaanka rarida',
    phoneNumber: 'Telefoonka',
    paymentMethod: 'Habka lacag-bixinta',
    orderSummary: 'Soo koobidda dalabka',
    placeOrder: 'Dir dalabka',
    payMobileMoney: 'Mobile Money',
    payCard: 'Kaarka deynta',
    payCOD: 'Lacag marka la keeno',
    trackOrder: 'Raadi dalabka',
    orderHash: 'Dalab #{id}',
    shipTo: 'Loo raro',
    advanceStatus: 'Hormari xaaladda (demo)',
    orderConfirmed: 'Dalabka waa la xaqiijiyay!',
    thankYouShop: 'Mahadsanid oo SO GOOD ka iibsaday.',
    notifyOrderOn: 'Waan ku ogeysiinaynaa marka dalabkaagu dhaqaaqo.',
    notifyOrderOff: 'Fur ogeysiisyada Settings si aad u hesho cusbooneysiin.',
    backToHome: 'Ku noqo guriga',
    productNotFound: 'Alaabta lama helin.',
    inStock: 'Waa jiraa',
    outOfStock: 'Ma jiraan',
    description: 'Sharaxaad',
    ingredients: 'Qaybaha',
    benefits: 'Faa’iidooyinka',
    directions: 'Sida loo isticmaalo',
    customerReviews: 'Faallooyinka macaamiisha',
    noReviews: 'Weli faallo ma jirto.',
    addToCart: 'Ku dar gaariga',
    addedToCart: 'La daray ✓',
    buyNow: 'Hadda iibso',
    inWishlist: '♥ Kaydsan',
    addToWishlist: '♡ Ku dar kaydsan',
    reviewsCount: '{n} faallo',
    saved: 'La keydiyay',
    profileUpdated: 'Profile-kaaga waa la cusbooneysiiyay.',
    saveChanges: 'Keydi isbeddelada',
    noAddresses: 'Weli cinwaan ma jiro. Ku dar mid hoose.',
    addAddress: 'Ku dar cinwaan',
    addressLabel: 'Summad',
    addressLine: 'Cinwaan',
    saveAddress: 'Keydi cinwaanka',
    homeLabel: 'Guriga',
    forgotTitle: 'Password-ka ma xusuusato',
    forgotSubtitle: 'Geli email-kaaga — waxaan kuu soo diri doonaa xiriir cusbooneysiin.',
    sendReset: 'Dir xiriirka',
    backToLogin: 'Ku noqo gelitaanka',
    checkEmail: 'Hubi email-ka',
    resetSent: 'Haddii akoon u jiro {email}, xiriir ayaa la diray. (Demo — Supabase ayaa u baahan email dhabta.)',
    resetDemoHint: 'Email-ka cloud wuxuu shaqeeyaa marka furayaasha Supabase la daro.',
    resetCloudHint: 'Hubi sanduuqaaga email-ka si aad u cusbooneysiiso password-ka.',
    authLocalMode: 'Habka maxaliga — ku dar furayaasha Supabase si aad u hesho login dhabta',
    verifyEmailSent:
      'Waxaan u dirnay xiriir xaqiijin {email}. Fadlan hubi sanduuqaaga ka hor intaadan gelin.',
    passwordHint: 'Ugu yaraan 6 xaraf.',
    continueAsGuest: 'Sii wad marti ahaan',
    signInToCheckoutTitle: 'Gal si aad u dalbato',
    signInToCheckoutBody:
      'Habka cloud wuxuu u baahan yahay akoon si aad u dhammaystirto dalabka. Waad daawan kartaa oo cart gelin kartaa adigoon gelin.',
    paymentFailed: 'Lacag-bixinta waa fashilantay. Isku day mar kale.',
    paymentRef: 'Tixraaca lacagta',
    trackingPending: 'Lambarka raadraaca wuxuu imanayaa marka la diro.',
    adminTitle: 'Miiska maamulka',
    adminPin: 'PIN maamul',
    adminPinHint: 'Geli PIN-ka shaqaalaha si aad u maamusho tigidhada iyo dalabada.',
    adminUnlock: 'Fur',
    adminBadPin: 'PIN khaldan',
    adminClinic: 'Kiliinik',
    adminOrders: 'Dalabada',
    adminEmptyTickets: 'Weli tigidh ma jiro.',
    adminEmptyOrders: 'Weli dalab ma jiro.',
    adminCall: 'Wac',
    adminDone: 'Dhammeeyay',
    adminTracking: 'Raadraac',
    adminSaveTracking: 'Keydi raadraaca',
    supportTitle: 'Taageerada macaamiisha',
    supportSubtitle: 'Waan kuu jirnaa',
    whatsapp: 'WhatsApp',
    chatWithUs: 'Nala sheekeyso',
    phoneCall: 'Wac',
    talkToSupport: 'La hadal taageerada',
    commonQuestions: 'Su’aalaha caadiga ah',
    itemsCount: '{n} shay',
    stepOrderReceived: 'Dalabka la helay',
    stepPreparing: 'Waa la diyaarinayaa',
    stepPending: 'Sugaya',
    stepConfirmed: 'La xaqiijiyay',
    stepProcessing: 'Waa la diyaarinayaa',
    stepShipped: 'Waa la raray',
    stepOutForDelivery: 'Waa la geeyaa',
    stepDelivered: 'La gaarsiiyay',
    stepCancelled: 'La joojiyay',
    stepRefunded: 'Lacagta waa la celiyay',
    orderNotes: 'Falanqayn (ikhtiyaari)',
    currentOrders: 'Dalabada hadda',
    pastOrders: 'Dalabadii hore',
    orderDetails: 'Faahfaahinta dalabka',
    paymentStatusLabel: 'Xaaladda lacag-bixinta',
    loadingOrders: 'Dalabada waa la soo rarayaa…',
    ordersLoadError: 'Dalabada lama soo rarayn karin.',
    cancelOrder: 'Jooji dalabka',
    markRefunded: 'Calaamadee celin',
    editProfileTitle: 'Macluumaadka shakhsiyeed',
    addressesTitle: 'Cinwaannada la keydiyay',
    logInTitle: 'Gal',
    signUpTitle: 'Is-diiwaangeli',
    productTitle: 'Alaabta',
    editProfile: 'Wax ka beddel profile-ka',
    edit: 'Wax ka beddel',
    signInToEditProfile: 'Gal si aad u wax ka beddesho profile-kaaga.',
    profileCloudHint: 'Isbeddellada waxay ku kaydsan yihiin akoonkaaga cloud.',
    profileDemoHint: 'Habka demo — isbeddelladu waxay ku jiraan qalabkan.',
    changePhoto: 'Beddel sawirka',
    uploadingPhoto: 'Waa la rarayaa…',
    photoHint: 'Sawir cad oo waji ah ayaa ugu fiican.',
    emailLockedHint: 'Email-ka waxaa maamula Supabase Auth — waa la beddeli kari waayaa halkan.',
    accountDetails: 'Faahfaahinta akoonka',
    addressesCloudHint: 'Cinwaannada waxaa la ilaaliyaa akoonkaaga (RLS).',
    addressesDemoHint: 'Habka demo — cinwaannadu waxay ku jiraan qalabkan.',
    noAddressesBody: 'Kudar cinwaan si aad ugu dhaqso checkout-ka.',
    editAddress: 'Wax ka beddel cinwaanka',
    setDefault: 'Ka dhig asalka',
    setAsDefault: 'Ka dhig cinwaanka asalka ah',
    defaultBadge: 'Asalka',
    addressUpdated: 'Cinwaanka waa la cusbooneysiiyay.',
    addressAdded: 'Cinwaanka waa lagu daray.',
    addressDeleted: 'Cinwaanka waa la tiray.',
    defaultAddressSet: 'Cinwaanka asalka ah waa la dejiyay.',
    deleteAddressTitle: 'Tirtir cinwaanka?',
    deleteAddressBody: 'Ficilkan dib looma celin karo.',
    clearCart: 'Nadiifi',
    clearCartTitle: 'Nadiifi gaariga?',
    clearCartBody: 'Dhammaan alaabta waa laga saarayaa gaariga.',
    cartEmptyBody: 'Ku dar alaabta aad jeceshahay — waxaan kuu kaydinaynaa.',
    cartSyncing: 'Gaariga cloud waa la synceynayaa…',
    cartSynced: 'Gaariga wuxuu la mid yahay cloud-ka.',
    cartSyncError: 'Sync-gu wuu fashilmay. Isku day mar kale.',
    cartCloudHint: 'Isbeddellada gaariga waxaa loo kaydiyaa akoonkaaga.',
    cartGuestHint: 'Gaariga martida wuxuu ku jiraa qalabkan — gal si aad ugu kaydiso cloud.',
    cartDemoHint: 'Habka demo — gaariga wuxuu ku jiraa qalabkan.',
    wishlistSyncing: 'Kaydsan cloud waa la synceynayaa…',
    wishlistSynced: 'Kaydsan wuxuu la mid yahay cloud-ka.',
    wishlistSyncError: 'Wishlist sync wuu fashilmay.',
    wishlistCloudHint: 'Alaabta kaydsan waxaa loo synceynayaa akoonkaaga.',
    wishlistDemoHint: 'Habka demo — kaydsan wuxuu ku jiraa qalabkan.',
  },
  en: {
    tabShop: 'Shop',
    tabCategories: 'Categories',
    tabSaved: 'Saved',
    tabDesk: 'Desk',
    tabOrders: 'Orders',
    tabAccount: 'Account',
    deskOpen: 'Desk is open',
    deskClosed: 'Desk closed — tomorrow afternoon',
    deskSoon: 'Desk opens in {time}',
    deskOpenShort: 'Open',
    deskClosedShort: 'Closed',
    deskWaiting: '{n} waiting now',
    deskOpensIn: 'Opens in {time}',
    deskClosesIn: 'Closes in {time}',
    deskStatus: 'Status',
    deskTabEyebrow: 'THE CLINIC',
    deskTabTitle: 'Beauty desk',
    deskTabLead: 'Afternoons 14:00–18:00. Take a free ticket, wait calmly, talk at the desk.',
    deskRitual: 'Come with a clean face, note what bothers you, arrive in your window — no pressure.',
    deskHowItWorks: 'How does the desk work?',
    getTicketShort: 'Get ticket',
    shareTicket: 'Share ticket',
    shareTicketMsg: 'SO GOOD Beauty — my ticket {code}. {name}, position #{pos}. Desk 14:00–18:00.',
    concernGuideEyebrow: 'AFTER THE DESK',
    deskNote: 'Desk ticket',
    profileSectionDesk: 'Desk',
    profileSectionShop: 'Shop',
    profileSectionAccount: 'Account',
    heroLine: 'A quieter kind of beauty shop.',
    heroSupport: 'Skincare and hair care, chosen with care — curated, not crowded.',
    ctaShop: 'Shop the edit',
    ctaCounter: 'Visit the counter',
    theShop: 'THE SHOP',
    newIn: 'New in',
    arrivingSoon: 'Arriving soon',
    shelfNote: 'Shelves stay empty for now — desk first. Products arrive clean and clear.',
    search: 'Search',
    locationCity: 'Mogadishu',
    forYou: 'For you',
    featured: 'Featured',
    featuredNote: 'SO GOOD · the shop',
    newArrivals: 'New arrivals',
    bestSellers: 'Best sellers',
    recommended: 'Recommended',
    flashSale: 'Flash sale',
    shopByCategory: 'Shop by category',
    skinConcerns: 'Skin concerns',
    hairConcerns: 'Hair concerns',
    relatedProducts: 'Related',
    recentSearches: 'Recent searches',
    popularSearches: 'Popular',
    clearHistory: 'Clear',
    moveToCart: 'Move to bag',
    seeAll: 'See all',
    deliveryEstimate: 'Delivery: 3–5 days',
    stepAddress: 'Address',
    stepPayment: 'Payment',
    stepReview: 'Review',
    visitDeskLink: 'Desk / visit ticket',
    suitableFor: 'Suitable for',
    ship: 'Ship',
    shipDays: '3–5 days',
    pay: 'Pay',
    payMethods: 'Card · Mobile · COD',
    help: 'Help',
    helpInApp: 'In-app support',
    account: 'Account',
    guest: 'Guest',
    notSignedIn: 'Not signed in',
    personalInfo: 'Personal information',
    savedAddresses: 'Saved addresses',
    orderHistory: 'Order history',
    savedItems: 'Saved items',
    support: 'Support',
    settings: 'Settings',
    logOut: 'Log out',
    notifications: 'Push notifications',
    notificationsHint: 'Order updates and beauty tips',
    language: 'Language',
    languageHint: 'Somali is on for now — more languages next',
    privacy: 'Privacy Policy',
    terms: 'Terms of Service',
    faq: 'FAQ',
    backendLocal: 'Local demo mode',
    backendCloud: 'Supabase connected',
    welcomeBack: 'Welcome back',
    loginSubtitle: 'Log in to continue shopping SO GOOD',
    email: 'Email',
    password: 'Password',
    forgotPassword: 'Forgot Password?',
    logIn: 'Log in',
    continueGoogle: 'Continue with Google',
    continueApple: 'Continue with Apple',
    newHere: 'New here? Sign Up',
    phoneEnterTitle: 'Enter your mobile number',
    phoneMobilePlaceholder: 'Mobile number',
    phoneContinue: 'Continue',
    phoneConsent:
      'By continuing, you consent to get calls, WhatsApp or SMS from SO GOOD Beauty and its team to the number provided — so we can call you back.',
    phoneSomaliaLabel: 'Somalia',
    phoneInvalid: 'Enter a valid Somalia number (e.g. 61xxxxxxx).',
    phoneOrEmail: 'or email',
    phoneSaved: 'Number saved — we will call you.',
    createAccount: 'Create account',
    signupSubtitle: 'Join SO GOOD Beauty',
    name: 'Name',
    phone: 'Phone',
    signUp: 'Sign Up',
    haveAccount: 'Already have an account? Log in',
    onboarding1Title: 'Walk in.',
    onboarding1Body: 'A beauty shop that feels calm — not crowded.',
    onboarding2Title: 'Find what fits.',
    onboarding2Body: 'Clear products. Honest details. No noise.',
    onboarding3Title: 'Take it home.',
    onboarding3Body: 'Checkout and tracking, simple as a receipt.',
    continue: 'Continue',
    enterShop: 'Enter the shop',
    alreadyAccount: 'I already have an account',
    wishlist: 'Saved',
    wishlistEmpty: 'Nothing saved yet. Tap ♡ on a product to come back for it or show someone.',
    savedLead: 'Save what you want — come back later, show a friend, or pick it up at the desk.',
    savedCount: '{n} saved',
    shareSaved: 'Share my saved list',
    shareSavedMsg: 'SO GOOD Beauty — my saved picks:\n{list}\n\nVisit the desk to get them.',
    comeForIt: 'Come for it at the desk',
    comeForItHint: 'Save now, pick up in store when you visit.',
    showSomeone: 'Show someone',
    add: 'Add',
    remove: 'Remove',
    goToCart: 'Go to cart',
    orders: 'Orders',
    ordersEmpty: 'No orders yet. Place your first order from the cart.',
    browseProducts: 'Browse products',
    cart: 'Bag',
    cartEmpty: 'Cart is empty.',
    checkout: 'Checkout',
    bag: 'Bag',
    visitTitle: 'Visit desk',
    visitBack: 'Back',
    visitIntroTitle: 'Why are you here?',
    visitIntroBody:
      'Found us on TikTok, Instagram, or elsewhere? We’ll ask your name, what you need help with, and what’s wrong. Then you get a free afternoon ticket — your place ahead of people who come later.',
    visitFreeBadge: 'Free ticket · new app',
    visitFreeHint: 'Tickets are free for now. No purchase — claim yours and keep your spot in line.',
    visitStart: 'Start questions',
    visitSeeTicket: 'See my ticket',
    visitSourceQ: 'Where did you find us?',
    visitSourceHint: 'TikTok? Instagram? Or somewhere else?',
    visitNameQ: 'What is your name?',
    visitNamePlaceholder: 'Your name',
    visitNeedQ: 'What do you need help with?',
    visitProblemQ: 'What happened / what’s bothering you?',
    visitProblemHint: 'Be clear — face problem, skin, hair…',
    visitProblemPlaceholder: 'Tell us in your words…',
    visitGetTicket: 'Get free ticket',
    visitTicketReady: 'Your ticket is ready.',
    visitTicketHello:
      'Thanks, {name}. A doctor comes this afternoon — your ticket holds your place before others.',
    visitTicketFree: 'FREE TICKET',
    visitTicketPos: 'Your place: #{pos} · {ahead} people ahead of you',
    visitDoctorBoard: 'SESSION BOARD (no personal name)',
    visitSession: 'Session',
    visitArrives: 'Arrives',
    visitLeaves: 'Leaves',
    visitWaiting: 'Waiting now',
    visitPerDay: 'Customers / day',
    visitRoom: 'Room',
    visitExamNote: 'They will examine what you shared — care focused, not a public name.',
    visitFoundVia: 'Found us via',
    visitHelpWith: 'Help with',
    visitExamining: 'Examining',
    visitAfternoonNote: 'Afternoon · free ticket · your place is held',
    visitBackHome: 'Back to shop',
    visitCta: 'Get ticket / visit',
    myTicket: 'My ticket',
    helperName: 'HELPER',
    helperSkip: 'Skip',
    helperNext: 'Next',
    helperDone: 'Got it',
    helperRestart: 'Start helper again',
    helperWelcomeTitle: 'I’ll guide you.',
    helperWelcomeBody:
      'When you open the app, I’ll show the path: login, shop, free ticket, and how to buy.',
    helperWelcomeHint: 'Tap Next — I’ll walk you step by step.',
    helperAuthTitle: 'Log in & sign up',
    helperAuthBody:
      'Log in = existing account. Sign up = new account. Email or Google/Apple. Then you enter the shop.',
    helperAuthHint: 'Login & Sign up are ready — email or Google/Apple before the shop.',
    helperHomeTitle: 'This is the shop.',
    helperHomeBody:
      'Home: logo, bag, and hero. Products are coming — shelves stay empty until your list arrives.',
    helperHomeHint: 'Top: person (account) and bag (buying).',
    helperVisitTitle: 'Ticket / visit',
    helperVisitBody:
      'Center tab “Desk”: open/closed status, free ticket, and calm tips after your visit.',
    helperVisitHint: 'Tap Desk in the tab bar — that’s where you start.',
    helperBuyTitle: 'How to buy',
    helperBuyBody:
      'When products arrive: open a product → add to bag → Checkout. The bag icon opens your cart.',
    helperBuyHint: 'Cart is empty for now — the buy path is ready.',
    helperAccountTitle: 'Your account',
    helperAccountBody:
      'Profile: ticket, addresses, orders, settings (languages). Restart this helper from here anytime.',
    helperAccountHint: 'Bottom tabs: Shop · Saved · Orders · Account.',
    yourCart: 'Your Cart',
    couponCode: 'Coupon code',
    apply: 'Apply',
    appliedCoupon: 'Applied: {code} · Tap to remove',
    subtotal: 'Subtotal',
    discountLabel: 'Discount',
    shippingFee: 'Shipping',
    totalLabel: 'Total',
    estDelivery: 'Est. delivery: 3–5 days · Try SOGOOD10 or FREESHIP',
    emptyCartAlert: 'Add products before checkout.',
    missingInfo: 'Missing info',
    shippingAddress: 'Shipping Address',
    phoneNumber: 'Phone Number',
    paymentMethod: 'Payment Method',
    orderSummary: 'Order Summary',
    placeOrder: 'Place Order',
    payMobileMoney: 'Mobile Money',
    payCard: 'Credit Card',
    payCOD: 'Cash on Delivery',
    trackOrder: 'Track Order',
    orderHash: 'Order #{id}',
    shipTo: 'Ship to',
    advanceStatus: 'Advance status (demo)',
    orderConfirmed: 'Order Confirmed!',
    thankYouShop: 'Thank you for shopping SO GOOD.',
    notifyOrderOn: 'We’ll notify you as your order moves.',
    notifyOrderOff: 'Turn on notifications in Settings for live updates.',
    backToHome: 'Back to Home',
    productNotFound: 'Product not found.',
    inStock: 'In stock',
    outOfStock: 'Out of stock',
    description: 'Description',
    ingredients: 'Ingredients',
    benefits: 'Benefits',
    directions: 'Directions',
    customerReviews: 'Customer reviews',
    noReviews: 'No reviews yet.',
    addToCart: 'Add to Cart',
    addedToCart: 'Added ✓',
    buyNow: 'Buy Now',
    inWishlist: '♥ In Wishlist',
    addToWishlist: '♡ Add to Wishlist',
    reviewsCount: '{n} reviews',
    saved: 'Saved',
    profileUpdated: 'Your profile was updated.',
    saveChanges: 'Save Changes',
    noAddresses: 'No addresses yet. Add one below.',
    addAddress: 'Add address',
    addressLabel: 'Label',
    addressLine: 'Address',
    saveAddress: 'Save Address',
    homeLabel: 'Home',
    forgotTitle: 'Forgot password',
    forgotSubtitle: 'Enter your email and we’ll send a reset link.',
    sendReset: 'Send reset link',
    backToLogin: 'Back to Log in',
    checkEmail: 'Check email',
    resetSent:
      'If an account exists for {email}, a reset link was sent. (Demo — connect Supabase for real emails.)',
    resetDemoHint: 'Cloud email reset activates when Supabase keys are added.',
    resetCloudHint: 'Check your inbox for the password reset link.',
    authLocalMode: 'Local mode — add Supabase keys for real login',
    verifyEmailSent:
      'We sent a confirmation link to {email}. Please verify before signing in.',
    passwordHint: 'At least 6 characters.',
    continueAsGuest: 'Continue as guest',
    signInToCheckoutTitle: 'Sign in to place your order',
    signInToCheckoutBody:
      'Cloud mode requires an account to complete checkout. You can still browse and add to cart as a guest.',
    paymentFailed: 'Payment failed. Try again.',
    paymentRef: 'Payment ref',
    trackingPending: 'Tracking number appears once shipped.',
    adminTitle: 'Admin desk',
    adminPin: 'Admin PIN',
    adminPinHint: 'Staff PIN to manage clinic tickets and orders.',
    adminUnlock: 'Unlock',
    adminBadPin: 'Wrong PIN',
    adminClinic: 'Clinic',
    adminOrders: 'Orders',
    adminEmptyTickets: 'No tickets yet.',
    adminEmptyOrders: 'No orders yet.',
    adminCall: 'Call',
    adminDone: 'Done',
    adminTracking: 'Tracking',
    adminSaveTracking: 'Save tracking',
    supportTitle: 'Customer Support',
    supportSubtitle: 'We’re here to help',
    whatsapp: 'WhatsApp',
    chatWithUs: 'Chat with us',
    phoneCall: 'Phone Call',
    talkToSupport: 'Talk to support',
    commonQuestions: 'Common questions',
    itemsCount: '{n} items',
    stepOrderReceived: 'Order Received',
    stepPreparing: 'Preparing',
    stepPending: 'Pending',
    stepConfirmed: 'Confirmed',
    stepProcessing: 'Processing',
    stepShipped: 'Shipped',
    stepOutForDelivery: 'Out for Delivery',
    stepDelivered: 'Delivered',
    stepCancelled: 'Cancelled',
    stepRefunded: 'Refunded',
    orderNotes: 'Order notes (optional)',
    currentOrders: 'Current orders',
    pastOrders: 'Previous orders',
    orderDetails: 'Order details',
    paymentStatusLabel: 'Payment status',
    loadingOrders: 'Loading orders…',
    ordersLoadError: 'Could not load orders.',
    cancelOrder: 'Cancel order',
    markRefunded: 'Mark refunded',
    editProfileTitle: 'Personal Information',
    addressesTitle: 'Saved Addresses',
    logInTitle: 'Log in',
    signUpTitle: 'Sign up',
    productTitle: 'Product',
    editProfile: 'Edit profile',
    edit: 'Edit',
    signInToEditProfile: 'Sign in to edit your profile.',
    profileCloudHint: 'Changes sync to your cloud account.',
    profileDemoHint: 'Demo mode — changes stay on this device.',
    changePhoto: 'Change photo',
    uploadingPhoto: 'Uploading…',
    photoHint: 'A clear face photo works best.',
    emailLockedHint: 'Email is managed by Supabase Auth and can’t be changed here.',
    accountDetails: 'Account details',
    addressesCloudHint: 'Addresses are saved to your account (RLS).',
    addressesDemoHint: 'Demo mode — addresses stay on this device.',
    noAddressesBody: 'Add an address to speed up checkout.',
    editAddress: 'Edit address',
    setDefault: 'Set default',
    setAsDefault: 'Set as default address',
    defaultBadge: 'Default',
    addressUpdated: 'Address updated.',
    addressAdded: 'Address added.',
    addressDeleted: 'Address removed.',
    defaultAddressSet: 'Default address updated.',
    deleteAddressTitle: 'Delete address?',
    deleteAddressBody: 'This can’t be undone.',
    clearCart: 'Clear',
    clearCartTitle: 'Clear cart?',
    clearCartBody: 'All items will be removed from your cart.',
    cartEmptyBody: 'Add products you love — we’ll keep them ready for you.',
    cartSyncing: 'Syncing cart to cloud…',
    cartSynced: 'Cart is synced to your account.',
    cartSyncError: 'Cart sync failed. Try again shortly.',
    cartCloudHint: 'Cart changes save to your account.',
    cartGuestHint: 'Guest cart stays on this device — sign in to sync across devices.',
    cartDemoHint: 'Demo mode — cart is saved on this device.',
    wishlistSyncing: 'Syncing saved items…',
    wishlistSynced: 'Saved items are synced.',
    wishlistSyncError: 'Wishlist sync failed.',
    wishlistCloudHint: 'Saved items sync to your account.',
    wishlistDemoHint: 'Demo mode — wishlist stays on this device.',
  },
  fr: {
    tabShop: 'Boutique',
    tabCategories: 'Catégories',
    tabSaved: 'Favoris',
    tabDesk: 'Comptoir',
    tabOrders: 'Commandes',
    tabAccount: 'Compte',
    deskOpen: 'Comptoir ouvert',
    deskClosed: 'Comptoir fermé — demain après-midi',
    deskSoon: 'Ouverture dans {time}',
    deskOpenShort: 'Ouvert',
    deskClosedShort: 'Fermé',
    deskWaiting: '{n} en attente',
    deskOpensIn: 'Ouvre dans {time}',
    deskClosesIn: 'Ferme dans {time}',
    deskStatus: 'Statut',
    deskTabEyebrow: 'LA CLINIQUE',
    deskTabTitle: 'Comptoir beauté',
    deskTabLead: 'Après-midi 14:00–18:00. Ticket gratuit, attente calme, échange au comptoir.',
    deskRitual: 'Visage propre, notez ce qui gêne, venez dans votre créneau — sans pression.',
    deskHowItWorks: 'Comment fonctionne le comptoir ?',
    getTicketShort: 'Prendre un ticket',
    shareTicket: 'Partager le ticket',
    shareTicketMsg: 'SO GOOD Beauty — mon ticket {code}. {name}, place #{pos}. Comptoir 14:00–18:00.',
    concernGuideEyebrow: 'APRÈS LE COMPTOIR',
    deskNote: 'Ticket comptoir',
    profileSectionDesk: 'Comptoir',
    profileSectionShop: 'Boutique',
    profileSectionAccount: 'Compte',
    heroLine: 'Une boutique beauté plus calme.',
    heroSupport: 'Soins visage et cheveux, choisis avec soin — triés, pas encombrés.',
    ctaShop: 'Voir la sélection',
    ctaCounter: 'Aller au comptoir',
    theShop: 'LA BOUTIQUE',
    newIn: 'Nouveautés',
    arrivingSoon: 'Bientôt disponible',
    shelfNote: 'Rayons vides pour l’instant — le comptoir d’abord. Les produits arriveront clairs.',
    search: 'Rechercher',
    locationCity: 'Mogadiscio',
    forYou: 'Pour vous',
    featured: 'Sélection',
    featuredNote: 'SO GOOD · la boutique',
    newArrivals: 'Nouveautés',
    bestSellers: 'Meilleures ventes',
    recommended: 'Recommandé',
    flashSale: 'Promo flash',
    shopByCategory: 'Par catégorie',
    skinConcerns: 'Besoins peau',
    hairConcerns: 'Besoins cheveux',
    relatedProducts: 'Associés',
    recentSearches: 'Récentes',
    popularSearches: 'Populaires',
    clearHistory: 'Effacer',
    moveToCart: 'Ajouter au sac',
    seeAll: 'Tout voir',
    deliveryEstimate: 'Livraison : 3–5 jours',
    stepAddress: 'Adresse',
    stepPayment: 'Paiement',
    stepReview: 'Vérifier',
    visitDeskLink: 'Comptoir / ticket',
    suitableFor: 'Convient à',
    ship: 'Livraison',
    shipDays: '3–5 jours',
    pay: 'Paiement',
    payMethods: 'Carte · Mobile · COD',
    help: 'Aide',
    helpInApp: 'Support dans l’app',
    account: 'Compte',
    guest: 'Invité',
    notSignedIn: 'Non connecté',
    personalInfo: 'Informations personnelles',
    savedAddresses: 'Adresses enregistrées',
    orderHistory: 'Historique des commandes',
    savedItems: 'Articles enregistrés',
    support: 'Support',
    settings: 'Réglages',
    logOut: 'Se déconnecter',
    notifications: 'Notifications',
    notificationsHint: 'Suivi des commandes et conseils',
    language: 'Langue',
    languageHint: 'Somali pour l’instant — autres langues ensuite',
    privacy: 'Confidentialité',
    terms: 'Conditions',
    faq: 'FAQ',
    backendLocal: 'Mode démo local',
    backendCloud: 'Supabase connecté',
    welcomeBack: 'Bon retour',
    loginSubtitle: 'Connectez-vous pour continuer chez SO GOOD',
    email: 'E-mail',
    password: 'Mot de passe',
    forgotPassword: 'Mot de passe oublié ?',
    logIn: 'Connexion',
    continueGoogle: 'Continuer avec Google',
    continueApple: 'Continuer avec Apple',
    newHere: 'Nouveau ? S’inscrire',
    phoneEnterTitle: 'Entrez votre numéro de mobile',
    phoneMobilePlaceholder: 'Numéro de mobile',
    phoneContinue: 'Continuer',
    phoneConsent:
      'En continuant, vous acceptez que SO GOOD Beauty vous appelle ou vous envoie SMS / WhatsApp à ce numéro — pour vous rappeler.',
    phoneSomaliaLabel: 'Somalie',
    phoneInvalid: 'Entrez un numéro somalien valide (ex. 61xxxxxxx).',
    phoneOrEmail: 'ou e-mail',
    phoneSaved: 'Numéro enregistré — nous vous appellerons.',
    createAccount: 'Créer un compte',
    signupSubtitle: 'Rejoindre SO GOOD Beauty',
    name: 'Nom',
    phone: 'Téléphone',
    signUp: 'S’inscrire',
    haveAccount: 'Déjà un compte ? Connexion',
    onboarding1Title: 'Entrez.',
    onboarding1Body: 'Une boutique beauté calme — pas bondée.',
    onboarding2Title: 'Trouvez ce qui convient.',
    onboarding2Body: 'Produits clairs. Détails honnêtes. Sans bruit.',
    onboarding3Title: 'Emportez chez vous.',
    onboarding3Body: 'Paiement et suivi, simples comme un reçu.',
    continue: 'Continuer',
    enterShop: 'Entrer dans la boutique',
    alreadyAccount: 'J’ai déjà un compte',
    wishlist: 'Favoris',
    wishlistEmpty: 'Rien d’enregistré. Touchez ♡ pour y revenir ou le montrer.',
    savedLead: 'Gardez ce que vous voulez — revenez plus tard, montrez à quelqu’un, ou récupérez au comptoir.',
    savedCount: '{n} enregistré(s)',
    shareSaved: 'Partager ma liste',
    shareSavedMsg: 'SO GOOD Beauty — mes favoris :\n{list}\n\nPassez au comptoir pour les récupérer.',
    comeForIt: 'Récupérer au comptoir',
    comeForItHint: 'Enregistrez maintenant, récupérez en boutique.',
    showSomeone: 'Montrer à quelqu’un',
    add: 'Ajouter',
    remove: 'Retirer',
    goToCart: 'Voir le panier',
    orders: 'Commandes',
    ordersEmpty: 'Pas encore de commande.',
    browseProducts: 'Voir les produits',
    cart: 'Panier',
    cartEmpty: 'Le panier est vide.',
    checkout: 'Payer',
    bag: 'Panier',
    visitTitle: 'Bureau visite',
    visitBack: 'Retour',
    visitIntroTitle: 'Pourquoi êtes-vous là ?',
    visitIntroBody:
      'Venus de TikTok, Instagram ou ailleurs ? Nom, besoin d’aide, et ce qui vous gêne — puis un ticket gratuit pour l’après-midi, avant les autres.',
    visitFreeBadge: 'Ticket gratuit · nouvelle app',
    visitFreeHint: 'Gratuit pour l’instant. Pas d’achat — réservez votre place.',
    visitStart: 'Commencer',
    visitSeeTicket: 'Voir mon ticket',
    visitSourceQ: 'Où nous avez-vous trouvés ?',
    visitSourceHint: 'TikTok ? Instagram ? Ou ailleurs ?',
    visitNameQ: 'Quel est votre nom ?',
    visitNamePlaceholder: 'Votre nom',
    visitNeedQ: 'De quoi avez-vous besoin ?',
    visitProblemQ: 'Que s’est-il passé / qu’est-ce qui vous gêne ?',
    visitProblemHint: 'Soyez clair — visage, peau, cheveux…',
    visitProblemPlaceholder: 'Dites-le avec vos mots…',
    visitGetTicket: 'Obtenir le ticket gratuit',
    visitTicketReady: 'Votre ticket est prêt.',
    visitTicketHello:
      'Merci, {name}. Un médecin vient cet après-midi — votre ticket garde votre place.',
    visitTicketFree: 'TICKET GRATUIT',
    visitTicketPos: 'Votre place : #{pos} · {ahead} personnes devant vous',
    visitDoctorBoard: 'TABLEAU (sans nom personnel)',
    visitSession: 'Séance',
    visitArrives: 'Arrive',
    visitLeaves: 'Part',
    visitWaiting: 'En attente',
    visitPerDay: 'Clients / jour',
    visitRoom: 'Salle',
    visitExamNote: 'Examen selon ce que vous avez décrit — sans afficher un nom.',
    visitFoundVia: 'Trouvé via',
    visitHelpWith: 'Aide pour',
    visitExamining: 'Examen',
    visitAfternoonNote: 'Après-midi · ticket gratuit · place réservée',
    visitBackHome: 'Retour boutique',
    visitCta: 'Ticket / visite',
    myTicket: 'Mon ticket',
    helperName: 'GUIDE',
    helperSkip: 'Passer',
    helperNext: 'Suivant',
    helperDone: 'Compris',
    helperRestart: 'Relancer le guide',
    helperWelcomeTitle: 'Je vais vous guider.',
    helperWelcomeBody:
      'À l’ouverture, je montre le chemin : connexion, boutique, ticket gratuit, et comment acheter.',
    helperWelcomeHint: 'Appuyez sur Suivant — étape par étape.',
    helperAuthTitle: 'Connexion & inscription',
    helperAuthBody:
      'Connexion = compte existant. Inscription = nouveau. Email ou Google/Apple. Puis la boutique.',
    helperAuthHint: 'Les écrans Login et Sign up sont prêts — avant d’acheter.',
    helperHomeTitle: 'Voici la boutique.',
    helperHomeBody:
      'Accueil : logo, sac, hero. Les produits arrivent — rayons vides jusqu’à votre liste.',
    helperHomeHint: 'Haut : profil et sac (achat).',
    helperVisitTitle: 'Ticket / visite',
    helperVisitBody:
      'Onglet central « Comptoir » : ouvert/fermé, ticket gratuit, conseils après la visite.',
    helperVisitHint: 'Touchez Comptoir en bas — c’est le départ.',
    helperBuyTitle: 'Comment acheter',
    helperBuyBody:
      'Quand les produits arrivent : ouvrir → panier → paiement. L’icône sac ouvre le panier.',
    helperBuyHint: 'Panier vide pour l’instant — le chemin d’achat est prêt.',
    helperAccountTitle: 'Votre compte',
    helperAccountBody:
      'Profil : ticket, adresses, commandes, réglages. Relancez le guide ici.',
    helperAccountHint: 'Onglets : Boutique · Sauvé · Commandes · Compte.',
    yourCart: 'Votre panier',
    couponCode: 'Code promo',
    apply: 'Appliquer',
    appliedCoupon: 'Appliqué : {code} · Toucher pour retirer',
    subtotal: 'Sous-total',
    discountLabel: 'Remise',
    shippingFee: 'Livraison',
    totalLabel: 'Total',
    estDelivery: 'Livraison est. : 3–5 jours · Essayez SOGOOD10 ou FREESHIP',
    emptyCartAlert: 'Ajoutez des produits avant le paiement.',
    missingInfo: 'Infos manquantes',
    shippingAddress: 'Adresse de livraison',
    phoneNumber: 'Téléphone',
    paymentMethod: 'Mode de paiement',
    orderSummary: 'Récapitulatif',
    placeOrder: 'Passer la commande',
    payMobileMoney: 'Mobile Money',
    payCard: 'Carte bancaire',
    payCOD: 'Paiement à la livraison',
    trackOrder: 'Suivre la commande',
    orderHash: 'Commande #{id}',
    shipTo: 'Livrer à',
    advanceStatus: 'Avancer le statut (démo)',
    orderConfirmed: 'Commande confirmée !',
    thankYouShop: 'Merci d’avoir acheté chez SO GOOD.',
    notifyOrderOn: 'Nous vous préviendrons à chaque étape.',
    notifyOrderOff: 'Activez les notifications dans Réglages.',
    backToHome: 'Retour à l’accueil',
    productNotFound: 'Produit introuvable.',
    inStock: 'En stock',
    outOfStock: 'Rupture',
    description: 'Description',
    ingredients: 'Ingrédients',
    benefits: 'Bienfaits',
    directions: 'Mode d’emploi',
    customerReviews: 'Avis clients',
    noReviews: 'Pas encore d’avis.',
    addToCart: 'Ajouter au panier',
    addedToCart: 'Ajouté ✓',
    buyNow: 'Acheter',
    inWishlist: '♥ Dans la liste',
    addToWishlist: '♡ Ajouter à la liste',
    reviewsCount: '{n} avis',
    saved: 'Enregistré',
    profileUpdated: 'Profil mis à jour.',
    saveChanges: 'Enregistrer',
    noAddresses: 'Aucune adresse. Ajoutez-en une.',
    addAddress: 'Ajouter une adresse',
    addressLabel: 'Libellé',
    addressLine: 'Adresse',
    saveAddress: 'Enregistrer l’adresse',
    homeLabel: 'Domicile',
    forgotTitle: 'Mot de passe oublié',
    forgotSubtitle: 'Entrez votre e-mail pour un lien de réinitialisation.',
    sendReset: 'Envoyer le lien',
    backToLogin: 'Retour à la connexion',
    checkEmail: 'Vérifiez l’e-mail',
    resetSent:
      'Si un compte existe pour {email}, un lien a été envoyé. (Démo — Supabase pour les vrais e-mails.)',
    resetDemoHint: 'L’e-mail cloud s’active avec les clés Supabase.',
    resetCloudHint: 'Vérifiez votre boîte mail pour le lien de réinitialisation.',
    authLocalMode: 'Mode local — ajoutez les clés Supabase pour une vraie connexion',
    verifyEmailSent:
      'Nous avons envoyé un lien de confirmation à {email}. Vérifiez avant de vous connecter.',
    passwordHint: 'Au moins 6 caractères.',
    continueAsGuest: 'Continuer en invité',
    signInToCheckoutTitle: 'Connectez-vous pour commander',
    signInToCheckoutBody:
      'Le mode cloud exige un compte pour finaliser. Vous pouvez toujours parcourir et remplir le panier en invité.',
    paymentFailed: 'Paiement échoué. Réessayez.',
    paymentRef: 'Réf. paiement',
    trackingPending: 'Le numéro de suivi apparaît après l’expédition.',
    adminTitle: 'Bureau admin',
    adminPin: 'PIN admin',
    adminPinHint: 'PIN du personnel pour gérer tickets et commandes.',
    adminUnlock: 'Déverrouiller',
    adminBadPin: 'PIN incorrect',
    adminClinic: 'Clinique',
    adminOrders: 'Commandes',
    adminEmptyTickets: 'Aucun ticket.',
    adminEmptyOrders: 'Aucune commande.',
    adminCall: 'Appeler',
    adminDone: 'Terminé',
    adminTracking: 'Suivi',
    adminSaveTracking: 'Enregistrer le suivi',
    supportTitle: 'Support client',
    supportSubtitle: 'Nous sommes là',
    whatsapp: 'WhatsApp',
    chatWithUs: 'Discutez avec nous',
    phoneCall: 'Appel',
    talkToSupport: 'Parler au support',
    commonQuestions: 'Questions fréquentes',
    itemsCount: '{n} articles',
    stepOrderReceived: 'Commande reçue',
    stepPreparing: 'Préparation',
    stepPending: 'En attente',
    stepConfirmed: 'Confirmée',
    stepProcessing: 'En préparation',
    stepShipped: 'Expédiée',
    stepOutForDelivery: 'En livraison',
    stepDelivered: 'Livrée',
    stepCancelled: 'Annulée',
    stepRefunded: 'Remboursée',
    orderNotes: 'Notes (optionnel)',
    currentOrders: 'Commandes en cours',
    pastOrders: 'Commandes passées',
    orderDetails: 'Détails de la commande',
    paymentStatusLabel: 'Statut du paiement',
    loadingOrders: 'Chargement des commandes…',
    ordersLoadError: 'Impossible de charger les commandes.',
    cancelOrder: 'Annuler la commande',
    markRefunded: 'Marquer remboursée',
    editProfileTitle: 'Informations personnelles',
    addressesTitle: 'Adresses enregistrées',
    logInTitle: 'Connexion',
    signUpTitle: 'Inscription',
    productTitle: 'Produit',
    editProfile: 'Modifier le profil',
    edit: 'Modifier',
    signInToEditProfile: 'Connectez-vous pour modifier votre profil.',
    profileCloudHint: 'Les changements se synchronisent avec le cloud.',
    profileDemoHint: 'Mode démo — les changements restent sur cet appareil.',
    changePhoto: 'Changer la photo',
    uploadingPhoto: 'Envoi…',
    photoHint: 'Une photo claire du visage est idéale.',
    emailLockedHint: 'L’e-mail est géré par Supabase Auth et ne peut pas être changé ici.',
    accountDetails: 'Détails du compte',
    addressesCloudHint: 'Adresses enregistrées sur votre compte (RLS).',
    addressesDemoHint: 'Mode démo — adresses locales sur cet appareil.',
    noAddressesBody: 'Ajoutez une adresse pour accélérer le paiement.',
    editAddress: 'Modifier l’adresse',
    setDefault: 'Définir par défaut',
    setAsDefault: 'Définir comme adresse par défaut',
    defaultBadge: 'Par défaut',
    addressUpdated: 'Adresse mise à jour.',
    addressAdded: 'Adresse ajoutée.',
    addressDeleted: 'Adresse supprimée.',
    defaultAddressSet: 'Adresse par défaut mise à jour.',
    deleteAddressTitle: 'Supprimer l’adresse ?',
    deleteAddressBody: 'Cette action est définitive.',
    clearCart: 'Vider',
    clearCartTitle: 'Vider le panier ?',
    clearCartBody: 'Tous les articles seront retirés.',
    cartEmptyBody: 'Ajoutez vos favoris — nous les gardons prêts.',
    cartSyncing: 'Synchronisation du panier…',
    cartSynced: 'Panier synchronisé avec le compte.',
    cartSyncError: 'Échec de la sync du panier.',
    cartCloudHint: 'Le panier est enregistré sur votre compte.',
    cartGuestHint: 'Panier invité sur cet appareil — connectez-vous pour sync.',
    cartDemoHint: 'Mode démo — panier local sur cet appareil.',
    wishlistSyncing: 'Synchronisation des favoris…',
    wishlistSynced: 'Favoris synchronisés.',
    wishlistSyncError: 'Échec de la sync des favoris.',
    wishlistCloudHint: 'Les favoris se synchronisent avec le compte.',
    wishlistDemoHint: 'Mode démo — favoris locaux sur cet appareil.',
  },
  ar: {
    tabShop: 'المتجر',
    tabCategories: 'الفئات',
    tabSaved: 'المحفوظات',
    tabDesk: 'المكتب',
    tabOrders: 'الطلبات',
    tabAccount: 'الحساب',
    deskOpen: 'المكتب مفتوح',
    deskClosed: 'المكتب مغلق — غدًا بعد الظهر',
    deskSoon: 'يفتح خلال {time}',
    deskOpenShort: 'مفتوح',
    deskClosedShort: 'مغلق',
    deskWaiting: '{n} في الانتظار',
    deskOpensIn: 'يفتح خلال {time}',
    deskClosesIn: 'يغلق خلال {time}',
    deskStatus: 'الحالة',
    deskTabEyebrow: 'العيادة',
    deskTabTitle: 'مكتب الجمال',
    deskTabLead: 'بعد الظهر ١٤:٠٠–١٨:٠٠. تذكرة مجانية، انتظار هادئ، حديث عند المكتب.',
    deskRitual: 'وجها نظيفًا، دوّن ما يزعجك، احضر في وقتك — بلا ضغط.',
    deskHowItWorks: 'كيف يعمل المكتب؟',
    getTicketShort: 'احصل على تذكرة',
    shareTicket: 'مشاركة التذكرة',
    shareTicketMsg: 'SO GOOD Beauty — تذكرتي {code}. {name}، الموقع #{pos}. المكتب ١٤:٠٠–١٨:٠٠.',
    concernGuideEyebrow: 'بعد المكتب',
    deskNote: 'تذكرة المكتب',
    profileSectionDesk: 'المكتب',
    profileSectionShop: 'المتجر',
    profileSectionAccount: 'الحساب',
    heroLine: 'متجر جمال أكثر هدوءًا.',
    heroSupport: 'عناية بالبشرة والشعر، مختارة بعناية — مرتبة وليست مزدحمة.',
    ctaShop: 'تسوق المجموعة',
    ctaCounter: 'اذهب إلى الكاونتر',
    theShop: 'المتجر',
    newIn: 'وصل حديثًا',
    arrivingSoon: 'قريبًا',
    shelfNote: 'الرفوف فارغة الآن — المكتب أولًا. المنتجات ستصل واضحة.',
    search: 'بحث',
    locationCity: 'مقديشو',
    forYou: 'لك',
    featured: 'مميز',
    featuredNote: 'SO GOOD · المتجر',
    newArrivals: 'وصل حديثًا',
    bestSellers: 'الأكثر مبيعًا',
    recommended: 'موصى به',
    flashSale: 'تخفيض سريع',
    shopByCategory: 'حسب الفئة',
    skinConcerns: 'احتياجات البشرة',
    hairConcerns: 'احتياجات الشعر',
    relatedProducts: 'ذات صلة',
    recentSearches: 'عمليات بحث حديثة',
    popularSearches: 'شائع',
    clearHistory: 'مسح',
    moveToCart: 'انقل إلى الحقيبة',
    seeAll: 'عرض الكل',
    deliveryEstimate: 'التوصيل: ٣–٥ أيام',
    stepAddress: 'العنوان',
    stepPayment: 'الدفع',
    stepReview: 'مراجعة',
    visitDeskLink: 'المكتب / تذكرة',
    suitableFor: 'مناسب لـ',
    ship: 'الشحن',
    shipDays: '٣–٥ أيام',
    pay: 'الدفع',
    payMethods: 'بطاقة · موبايل · عند الاستلام',
    help: 'مساعدة',
    helpInApp: 'دعم داخل التطبيق',
    account: 'الحساب',
    guest: 'زائر',
    notSignedIn: 'غير مسجّل الدخول',
    personalInfo: 'المعلومات الشخصية',
    savedAddresses: 'العناوين المحفوظة',
    orderHistory: 'سجل الطلبات',
    savedItems: 'العناصر المحفوظة',
    support: 'الدعم',
    settings: 'الإعدادات',
    logOut: 'تسجيل الخروج',
    notifications: 'الإشعارات',
    notificationsHint: 'تحديثات الطلب ونصائح الجمال',
    language: 'اللغة',
    languageHint: 'الصومالية الآن — باقي اللغات لاحقًا',
    privacy: 'الخصوصية',
    terms: 'الشروط',
    faq: 'الأسئلة',
    backendLocal: 'وضع تجريبي محلي',
    backendCloud: 'Supabase متصل',
    welcomeBack: 'مرحبًا بعودتك',
    loginSubtitle: 'سجّل الدخول لمتابعة التسوق في SO GOOD',
    email: 'البريد',
    password: 'كلمة المرور',
    forgotPassword: 'نسيت كلمة المرور؟',
    logIn: 'تسجيل الدخول',
    continueGoogle: 'المتابعة مع Google',
    continueApple: 'المتابعة مع Apple',
    newHere: 'جديد؟ أنشئ حسابًا',
    phoneEnterTitle: 'أدخل رقم هاتفك المحمول',
    phoneMobilePlaceholder: 'رقم الجوال',
    phoneContinue: 'متابعة',
    phoneConsent:
      'بالمتابعة، توافق على تلقي مكالمات أو واتساب أو رسائل من SO GOOD Beauty على هذا الرقم — حتى نتمكن من الاتصال بك.',
    phoneSomaliaLabel: 'الصومال',
    phoneInvalid: 'أدخل رقمًا صوماليًا صالحًا (مثل 61xxxxxxx).',
    phoneOrEmail: 'أو البريد',
    phoneSaved: 'تم حفظ الرقم — سنتصل بك.',
    createAccount: 'إنشاء حساب',
    signupSubtitle: 'انضم إلى SO GOOD Beauty',
    name: 'الاسم',
    phone: 'الهاتف',
    signUp: 'إنشاء حساب',
    haveAccount: 'لديك حساب؟ سجّل الدخول',
    onboarding1Title: 'ادخل.',
    onboarding1Body: 'متجر جمال هادئ — غير مزدحم.',
    onboarding2Title: 'اعثر على ما يناسبك.',
    onboarding2Body: 'منتجات واضحة. تفاصيل صادقة. بلا ضجيج.',
    onboarding3Title: 'خذها إلى المنزل.',
    onboarding3Body: 'الدفع والتتبع، ببساطة كإيصال.',
    continue: 'متابعة',
    enterShop: 'ادخل المتجر',
    alreadyAccount: 'لدي حساب بالفعل',
    wishlist: 'المحفوظات',
    wishlistEmpty: 'لا شيء محفوظ بعد. اضغط ♡ للعودة لاحقًا أو لإظهاره لشخص.',
    savedLead: 'احفظ ما تريد — عد لاحقًا، أظهره لصديق، أو استلمه من المكتب.',
    savedCount: '{n} محفوظ',
    shareSaved: 'مشاركة قائمتي',
    shareSavedMsg: 'SO GOOD Beauty — اختياراتي المحفوظة:\n{list}\n\nزر المكتب لاستلامها.',
    comeForIt: 'استلم من المكتب',
    comeForItHint: 'احفظ الآن واستلم في المتجر عند الزيارة.',
    showSomeone: 'أظهر لشخص',
    add: 'أضف',
    remove: 'إزالة',
    goToCart: 'إلى السلة',
    orders: 'الطلبات',
    ordersEmpty: 'لا طلبات بعد.',
    browseProducts: 'تصفح المنتجات',
    cart: 'السلة',
    cartEmpty: 'السلة فارغة.',
    checkout: 'إتمام الشراء',
    bag: 'السلة',
    visitTitle: 'مكتب الزيارة',
    visitBack: 'رجوع',
    visitIntroTitle: 'لماذا جئت إلينا؟',
    visitIntroBody:
      'وجدتنا على تيك توك أو إنستغرام؟ نسأل عن اسمك، بما تحتاج المساعدة، وما الذي يزعجك — ثم تذكرة مجانية بعد الظهر قبل الآخرين.',
    visitFreeBadge: 'تذكرة مجانية · التطبيق جديد',
    visitFreeHint: 'مجانية الآن بلا شراء — احجز مكانك في الطابور.',
    visitStart: 'ابدأ الأسئلة',
    visitSeeTicket: 'عرض تذكرتي',
    visitSourceQ: 'من أين وجدتنا؟',
    visitSourceHint: 'تيك توك؟ إنستغرام؟ أو مكان آخر؟',
    visitNameQ: 'ما اسمك؟',
    visitNamePlaceholder: 'اسمك',
    visitNeedQ: 'بماذا تحتاج المساعدة؟',
    visitProblemQ: 'ماذا حدث / ما الذي يزعجك؟',
    visitProblemHint: 'وضح — مشكلة في الوجه، البشرة، الشعر…',
    visitProblemPlaceholder: 'اكتب بكلماتك…',
    visitGetTicket: 'احصل على تذكرة مجانية',
    visitTicketReady: 'تذكرتك جاهزة.',
    visitTicketHello: 'شكرًا {name}. يأتي الطبيب بعد الظهر — تذكرتك تحفظ مكانك.',
    visitTicketFree: 'تذكرة مجانية',
    visitTicketPos: 'مكانك: #{pos} · {ahead} أمامك',
    visitDoctorBoard: 'لوحة الجلسة (بدون اسم شخصي)',
    visitSession: 'الجلسة',
    visitArrives: 'يصل',
    visitLeaves: 'يغادر',
    visitWaiting: 'المنتظرون الآن',
    visitPerDay: 'عملاء / يوم',
    visitRoom: 'المكان',
    visitExamNote: 'سيفحص ما ذكرت — تركيز على الرعاية وليس الاسم.',
    visitFoundVia: 'وجدتنا عبر',
    visitHelpWith: 'المساعدة في',
    visitExamining: 'ما يُفحص',
    visitAfternoonNote: 'بعد الظهر · تذكرة مجانية · مكانك محجوز',
    visitBackHome: 'العودة للمتجر',
    visitCta: 'تذكرة / زيارة',
    myTicket: 'تذكرتي',
    helperName: 'المرشد',
    helperSkip: 'تخطّي',
    helperNext: 'التالي',
    helperDone: 'فهمت',
    helperRestart: 'أعد تشغيل المرشد',
    helperWelcomeTitle: 'سأرشدك.',
    helperWelcomeBody:
      'عند فتح التطبيق أعرض المسار: تسجيل الدخول، المتجر، التذكرة المجانية، وكيف تشتري.',
    helperWelcomeHint: 'اضغط التالي — خطوة بخطوة.',
    helperAuthTitle: 'تسجيل الدخول وإنشاء حساب',
    helperAuthBody:
      'تسجيل الدخول = حساب موجود. إنشاء حساب = جديد. بريد أو Google/Apple ثم المتجر.',
    helperAuthHint: 'شاشات الدخول والتسجيل جاهزة — قبل التسوق.',
    helperHomeTitle: 'هذا هو المتجر.',
    helperHomeBody:
      'الرئيسية: الشعار، الحقيبة، والصورة. المنتجات قادمة — الرفوف فارغة حتى تصل قائمتك.',
    helperHomeHint: 'أعلى: الحساب والحقيبة.',
    helperVisitTitle: 'تذكرة / زيارة',
    helperVisitBody:
      'تبويب الوسط «المكتب»: مفتوح/مغلق، تذكرة مجانية، ونصائح بعد الزيارة.',
    helperVisitHint: 'اضغط المكتب في الشريط السفلي — من هنا تبدأ.',
    helperBuyTitle: 'كيف تشتري',
    helperBuyBody:
      'عندما تصل المنتجات: افتح منتجًا → أضفه للحقيبة → الدفع. أيقونة الحقيبة تفتح السلة.',
    helperBuyHint: 'السلة فارغة الآن — مسار الشراء جاهز.',
    helperAccountTitle: 'حسابك',
    helperAccountBody:
      'الملف: التذكرة، العناوين، الطلبات، الإعدادات. أعد تشغيل المرشد من هنا.',
    helperAccountHint: 'الأسفل: المتجر · المحفوظ · الطلبات · الحساب.',
    yourCart: 'سلتك',
    couponCode: 'رمز الخصم',
    apply: 'تطبيق',
    appliedCoupon: 'مُطبَّق: {code} · اضغط للإزالة',
    subtotal: 'المجموع الفرعي',
    discountLabel: 'الخصم',
    shippingFee: 'الشحن',
    totalLabel: 'الإجمالي',
    estDelivery: 'التسليم المتوقع: 3–5 أيام · جرّب SOGOOD10 أو FREESHIP',
    emptyCartAlert: 'أضف منتجات قبل الدفع.',
    missingInfo: 'معلومات ناقصة',
    shippingAddress: 'عنوان الشحن',
    phoneNumber: 'رقم الهاتف',
    paymentMethod: 'طريقة الدفع',
    orderSummary: 'ملخص الطلب',
    placeOrder: 'إتمام الطلب',
    payMobileMoney: 'محفظة موبايل',
    payCard: 'بطاقة ائتمان',
    payCOD: 'الدفع عند الاستلام',
    trackOrder: 'تتبع الطلب',
    orderHash: 'طلب #{id}',
    shipTo: 'الشحن إلى',
    advanceStatus: 'تقدّم الحالة (تجريبي)',
    orderConfirmed: 'تم تأكيد الطلب!',
    thankYouShop: 'شكرًا لتسوقك من SO GOOD.',
    notifyOrderOn: 'سنُخطرك مع تقدّم طلبك.',
    notifyOrderOff: 'فعّل الإشعارات من الإعدادات.',
    backToHome: 'العودة للرئيسية',
    productNotFound: 'المنتج غير موجود.',
    inStock: 'متوفر',
    outOfStock: 'غير متوفر',
    description: 'الوصف',
    ingredients: 'المكونات',
    benefits: 'الفوائد',
    directions: 'طريقة الاستخدام',
    customerReviews: 'آراء العملاء',
    noReviews: 'لا مراجعات بعد.',
    addToCart: 'أضف إلى السلة',
    addedToCart: 'تمت الإضافة ✓',
    buyNow: 'اشترِ الآن',
    inWishlist: '♥ في المحفوظات',
    addToWishlist: '♡ أضف للمحفوظات',
    reviewsCount: '{n} مراجعة',
    saved: 'تم الحفظ',
    profileUpdated: 'تم تحديث ملفك.',
    saveChanges: 'حفظ التغييرات',
    noAddresses: 'لا عناوين بعد. أضف واحدًا أدناه.',
    addAddress: 'إضافة عنوان',
    addressLabel: 'التسمية',
    addressLine: 'العنوان',
    saveAddress: 'حفظ العنوان',
    homeLabel: 'المنزل',
    forgotTitle: 'نسيت كلمة المرور',
    forgotSubtitle: 'أدخل بريدك وسنرسل رابط إعادة التعيين.',
    sendReset: 'إرسال الرابط',
    backToLogin: 'العودة لتسجيل الدخول',
    checkEmail: 'تحقق من البريد',
    resetSent:
      'إذا وُجد حساب لـ {email} أُرسل رابط. (تجريبي — Supabase للبريد الحقيقي.)',
    resetDemoHint: 'بريد السحابة يعمل عند إضافة مفاتيح Supabase.',
    resetCloudHint: 'تحقق من بريدك لرابط إعادة تعيين كلمة المرور.',
    authLocalMode: 'وضع محلي — أضف مفاتيح Supabase لتسجيل دخول حقيقي',
    verifyEmailSent:
      'أرسلنا رابط تأكيد إلى {email}. يرجى التحقق قبل تسجيل الدخول.',
    passwordHint: '٦ أحرف على الأقل.',
    continueAsGuest: 'المتابعة كزائر',
    signInToCheckoutTitle: 'سجّل الدخول لإتمام الطلب',
    signInToCheckoutBody:
      'الوضع السحابي يتطلب حسابًا لإتمام الدفع. يمكنك التصفح وإضافة المنتجات كزائر.',
    paymentFailed: 'فشل الدفع. حاول مرة أخرى.',
    paymentRef: 'مرجع الدفع',
    trackingPending: 'رقم التتبع يظهر بعد الشحن.',
    adminTitle: 'مكتب الإدارة',
    adminPin: 'رمز الإدارة',
    adminPinHint: 'رمز الموظفين لإدارة التذاكر والطلبات.',
    adminUnlock: 'فتح',
    adminBadPin: 'رمز خاطئ',
    adminClinic: 'العيادة',
    adminOrders: 'الطلبات',
    adminEmptyTickets: 'لا تذاكر بعد.',
    adminEmptyOrders: 'لا طلبات بعد.',
    adminCall: 'استدعاء',
    adminDone: 'تم',
    adminTracking: 'التتبع',
    adminSaveTracking: 'حفظ التتبع',
    supportTitle: 'دعم العملاء',
    supportSubtitle: 'نحن هنا للمساعدة',
    whatsapp: 'واتساب',
    chatWithUs: 'تحدث معنا',
    phoneCall: 'اتصال',
    talkToSupport: 'تحدث مع الدعم',
    commonQuestions: 'أسئلة شائعة',
    itemsCount: '{n} عنصر',
    stepOrderReceived: 'تم استلام الطلب',
    stepPreparing: 'قيد التحضير',
    stepPending: 'قيد الانتظار',
    stepConfirmed: 'تم التأكيد',
    stepProcessing: 'قيد المعالجة',
    stepShipped: 'تم الشحن',
    stepOutForDelivery: 'خرج للتسليم',
    stepDelivered: 'تم التسليم',
    stepCancelled: 'ملغى',
    stepRefunded: 'مسترد',
    orderNotes: 'ملاحظات الطلب (اختياري)',
    currentOrders: 'الطلبات الحالية',
    pastOrders: 'الطلبات السابقة',
    orderDetails: 'تفاصيل الطلب',
    paymentStatusLabel: 'حالة الدفع',
    loadingOrders: 'جاري تحميل الطلبات…',
    ordersLoadError: 'تعذر تحميل الطلبات.',
    cancelOrder: 'إلغاء الطلب',
    markRefunded: 'تعليم التحديد كمسترد',
    editProfileTitle: 'المعلومات الشخصية',
    addressesTitle: 'العناوين المحفوظة',
    logInTitle: 'تسجيل الدخول',
    signUpTitle: 'إنشاء حساب',
    productTitle: 'منتج',
    editProfile: 'تعديل الملف',
    edit: 'تعديل',
    signInToEditProfile: 'سجّل الدخول لتعديل ملفك.',
    profileCloudHint: 'التغييرات تُزامَن مع حسابك السحابي.',
    profileDemoHint: 'الوضع التجريبي — التغييرات على هذا الجهاز فقط.',
    changePhoto: 'تغيير الصورة',
    uploadingPhoto: 'جاري الرفع…',
    photoHint: 'صورة وجه واضحة أفضل.',
    emailLockedHint: 'البريد يديره Supabase Auth ولا يمكن تغييره هنا.',
    accountDetails: 'تفاصيل الحساب',
    addressesCloudHint: 'العناوين محفوظة في حسابك (RLS).',
    addressesDemoHint: 'الوضع التجريبي — العناوين على هذا الجهاز.',
    noAddressesBody: 'أضف عنوانًا لتسريع الدفع.',
    editAddress: 'تعديل العنوان',
    setDefault: 'تعيين افتراضي',
    setAsDefault: 'اجعله العنوان الافتراضي',
    defaultBadge: 'افتراضي',
    addressUpdated: 'تم تحديث العنوان.',
    addressAdded: 'تمت إضافة العنوان.',
    addressDeleted: 'تم حذف العنوان.',
    defaultAddressSet: 'تم تحديث العنوان الافتراضي.',
    deleteAddressTitle: 'حذف العنوان؟',
    deleteAddressBody: 'لا يمكن التراجع عن هذا.',
    clearCart: 'مسح',
    clearCartTitle: 'مسح السلة؟',
    clearCartBody: 'ستُزال كل المنتجات من السلة.',
    cartEmptyBody: 'أضف منتجاتك المفضلة — سنحتفظ بها لك.',
    cartSyncing: 'مزامنة السلة…',
    cartSynced: 'السلة متزامنة مع حسابك.',
    cartSyncError: 'فشلت مزامنة السلة.',
    cartCloudHint: 'تُحفظ تغييرات السلة في حسابك.',
    cartGuestHint: 'سلة الزائر على هذا الجهاز — سجّل الدخول للمزامنة.',
    cartDemoHint: 'الوضع التجريبي — السلة على هذا الجهاز.',
    wishlistSyncing: 'مزامنة المحفوظات…',
    wishlistSynced: 'المحفوظات متزامنة.',
    wishlistSyncError: 'فشلت مزامنة قائمة الأمنيات.',
    wishlistCloudHint: 'المحفوظات تُزامَن مع حسابك.',
    wishlistDemoHint: 'الوضع التجريبي — المحفوظات على هذا الجهاز.',
  },
};
