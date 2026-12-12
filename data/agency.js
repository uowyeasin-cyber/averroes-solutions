// ============================================================
// Agency settings. Everything that is ONLY for the agency site lives here.
// Projects, services, packages, FAQ and contact details come from
// data/content.js and data/projects.js, copies of the portfolio's data
// (run `npm run sync` to refresh them).
// ============================================================

const AGENCY = {
  name: "Averroes Solutions",
  short: "Averroes",
  // The founder's portfolio. Every "Founder" link goes here.
  portfolio: "https://yeasinarafatbd.vercel.app",
  url: "https://averroes-solutions.vercel.app",
  base: { en: "Kuala Lumpur · Dhaka · remote worldwide", bn: "কুয়ালালামপুর · ঢাকা · সারা বিশ্বে রিমোট" },
};

// Portfolio projects to hide from the agency (by name). The admin panel can change this.
const AGENCY_HIDE = ["Sakina Nest"];

const AGENCY_OVERRIDE = {
  "This portfolio": { k: "Personal website" },
};

const AGENCY_PRODUCTS = ["Amalnama", "Averroes Code"];

const AGENCY_PROJECTS = [
  { name: "Averroes Code", category: "apps", image: "bn-averroes-code", url: "https://uowyeasin-cyber.github.io/averroes-code/" },
  { name: "Amalnama", category: "apps", image: "bn-amalnama" },
  { name: "Easy Life", category: "apps", image: "dev-easy-life", label: "Free Android beta", description: "Keep notes, set reminders and track expenses, even offline.", url: "https://github.com/uowyeasin-cyber/super-note/releases/latest/download/easy-life-beta.apk" },
  { name: "Login Interface", category: "other", image: "bn-project-login-interface", label: "Android experiment", description: "A login interface and Android development experiment.", url: "https://github.com/uowyeasin-cyber/login-interface", source: true },
  { name: "Online Food Ordering System", category: "other", label: "University project", image: "dev-food-ordering", description: "A Java OOP application and companion website prototype.", url: "https://github.com/uowyeasin-cyber/OnlineFoodOrderingSystem", source: true },
  { name: "Spring Boot API", category: "other", image: "bn-project-spring-boot-api", label: "Java experiment", description: "A small Spring Boot REST API practice project.", url: "https://github.com/uowyeasin-cyber/java-spring-boot", source: true },
  { name: "GitHub Pages project", category: "other", image: "bn-project-github-pages", label: "Hosting & releases", description: "GitHub Pages repository and distribution site for Averroes Code.", url: "https://github.com/uowyeasin-cyber/uowyeasin-cyber.github.io", source: true },
  { name: "Sunnah Store", category: "websites", label: "Personal business website", image: "sunnah-store-live-product", url: "https://sunnahstore.vercel.app/" },
  { name: "Yeasin Arafat Portfolio", category: "websites", label: "Personal website", image: "dev-portfolio", description: "A portfolio of software, design and client work.", url: "https://yeasinarafatbd.vercel.app/" },
  { name: "DS Trad", category: "websites", image: "bn-project-ds-trad", label: "Personal business website", description: "A supplier, reseller and commerce integration project.", url: "https://dstrad.vercel.app/" },
  { name: "Store App Demo", category: "websites", image: "bn-project-store-app-demo", label: "Storefront demo", description: "A standalone demo storefront for testing store layouts.", url: "https://store-app-demo-five.vercel.app/" },
  { name: "Amalnama Push", category: "other", image: "bn-project-amalnama-push", label: "App infrastructure", description: "The companion deployment for Amalnama notifications.", url: "https://amalnama-push.vercel.app/" },
  { name: "Animated login & sign-up", category: "other", image: "bn-animated-login" },
  { name: "Tic Tac Toe: Unbeatable AI", category: "other", image: "bn-tic-tac-toe" },
];
// Case studies shown large, in this order (software by name, brand work by slug).
const AGENCY_FEATURED = ["Sunnah Store", "halal-gyro-spot", "AI Agent Front Desk"];

// Products for sale. status "soon" shows the product under "Coming soon" (no checkout, a "Notify me" button instead).
// Every field, plan and price can be changed in the admin (Projects & shop). Prices here are starting suggestions.
const AGENCY_EXPERIMENTS = ["Animated login & sign-up", "Tic Tac Toe: Unbeatable AI"];
const AGENCY_SHOP = [
  { n: "E-commerce Studio", from: "Sunnah Store", tag: "Online store", img: "bn-ecommerce-studio", demo: "https://sunnahstore.vercel.app/", page: "https://yeasinarafatbd.vercel.app/ecommerce-studio/",
    lead: "The online store behind Sunnah Store, with catalog, checkout and courier options depending on your plan.",
    plans: [
      { t: "Starter", price: "USD 49", d: "Quick catalog setup", l: ["Your logo and colours", "Up to 5 products", "Messenger order button"] },
      { t: "Business", price: "USD 99", d: "Storefront setup", pop: true, l: ["Everything in Starter", "Up to 20 products", "Shopping cart and cash-on-delivery checkout", "Product and order admin"] },
      { t: "Premium", price: "USD 149", d: "Store with integrations", l: ["Everything in Business", "Up to 50 products", "One supported online payment method", "One supported courier integration"] },
    ] },
  { n: "Portfolio Studio", page: "https://yeasinarafatbd.vercel.app/projects/portfolio-studio/", tag: "Portfolio website", img: "bn-portfolio-studio", demo: "https://yeasinarafatbd.vercel.app/",
    lead: "A responsive portfolio website for showcasing your work, with optional case studies, résumé and a private editor.",
    plans: [
      { t: "Starter", price: "USD 49", d: "Quick one-page setup", l: ["Profile, selected work and contact details", "Up to 3 projects", "Responsive layout on a hosted subdomain"] },
      { t: "Business", price: "USD 99", d: "Expanded portfolio", pop: true, l: ["Everything in Starter", "Up to 6 projects and 2 case study pages", "Printable résumé", "Basic search metadata"] },
      { t: "Premium", price: "USD 149", d: "Editable portfolio", l: ["Everything in Business", "Private editor with version history", "Light and dark themes", "Connect your existing domain"] },
    ] },
  { n: "AI Front Desk", page: "https://yeasinarafatbd.vercel.app/projects/ai-agent-front-desk/", from: "AI Agent Front Desk", tag: "AI automation & chatbot", img: "bn-ai-front-desk", demo: "https://yeasinarafatbd.vercel.app/demo/ai-agent.html",
    lead: "An AI helper that answers customer questions, automates routine tasks and routes requests to your team.",
    feats: [["Customer chatbot", "Answers common questions using your FAQs."], ["Workflow automation", "Routes requests and connects a supported tool."], ["AI helper", "Keeps routine work moving and hands off to your team."]],
    plans: [
      { t: "Starter", price: "USD 49", d: "Quick FAQ setup", l: ["Branded web chat", "Answers from up to 10 FAQs", "One language"] },
      { t: "Business", price: "USD 99", d: "Chatbot and request routing", pop: true, l: ["Everything in Starter", "Up to 30 FAQs", "Request intake and routing", "Staff handoff"] },
      { t: "Premium", price: "USD 149", d: "Connected automation", l: ["Everything in Business", "English and Bangla", "One supported workflow integration"] },
    ] },
  { n: "Amalnama", page: "https://yeasinarafatbd.vercel.app/projects/amalnama/", tag: "Free app", img: "bn-amalnama", demo: "https://uowyeasin-cyber.github.io/AmalnamaForever/", freeApp: true, freeOnly: true, installLabel: "Install Amalnama",
    lead: "A completely free Islamic companion with prayer times, Quran and hadith, and offline access." },
  { n: "Averroes Code", page: "https://yeasinarafatbd.vercel.app/projects/averroes-code/", tag: "Free app", img: "bn-averroes-code", demo: "https://uowyeasin-cyber.github.io/averroes-code/", freeApp: true, installLabel: "Download & install",
    lead: "Install and use the offline code editor, compiler and programming courses for free. Live tournaments and certification are optional paid features.",
    plans: [{ t: "Tournaments & Certification", price: "USD 10 / year", d: "Optional annual feature pass", l: ["Access to live programming tournaments", "Access to certification assessments", "The app, editor, compiler and existing courses are free"] }] },
  { n: "Easy Life", page: "https://yeasinarafatbd.vercel.app/easy-life/", tag: "Free app", img: "dev-easy-life", demo: "https://github.com/uowyeasin-cyber/super-note/releases/latest/download/easy-life-beta.apk", freeApp: true, installLabel: "Download Android APK",
    lead: "Record notes in Bangla or English. Easy Life groups them by topic and schedules reminders on Android.",
    plans: [{ t: "Easy Life Premium", price: "USD 10 / year", d: "Optional annual pass", l: ["Advanced AI assistance", "Expanded voice notes and reminder options"] }] },
];

// Same-size banners (1600x1000) for the work cards, in each project's own colours.
const AGENCY_BANNERS = { "Sunnah Store": "sunnah-store-live-product", "halal-gyro-spot": "bn-halal-gyro-spot", "AI Agent Front Desk": "bn-ai-front-desk" };

// How a project runs. The order is real: each step needs the one before it.
const AGENCY_PROCESS = [
  { en: ["Brief", "Tell us the goal on WhatsApp or the form. We ask the questions that matter and reply within 24 hours.", "Day 1"],
    bn: ["ব্রিফ", "WhatsApp বা ফর্মে লক্ষ্যটা বলুন। দরকারি প্রশ্ন করে ২৪ ঘণ্টার মধ্যে উত্তর দিই।", "১ম দিন"] },
  { en: ["Fixed quote", "Scope, price and dates in writing. Nothing starts until you approve it.", "Day 2–3"],
    bn: ["নির্দিষ্ট কোটেশন", "কাজের পরিধি, দাম আর তারিখ লিখিতভাবে। আপনার অনুমোদন ছাড়া কাজ শুরু হয় না।", "২–৩ দিন"] },
  { en: ["Design & build", "You follow progress on a live preview link every week and comment right on it.", "Weekly previews"],
    bn: ["ডিজাইন ও তৈরি", "প্রতি সপ্তাহে লাইভ প্রিভিউ লিংকে অগ্রগতি দেখবেন, সেখানেই মন্তব্য করবেন।", "সাপ্তাহিক প্রিভিউ"] },
  { en: ["Launch & care", "We publish it, hand over the files and code, and stay on for fixes after launch.", "Launch day →"],
    bn: ["লঞ্চ ও সাপোর্ট", "আমরা লাইভ করি, ফাইল ও কোড বুঝিয়ে দিই, লঞ্চের পরেও পাশে থাকি।", "লঞ্চের পরেও"] },
];

// Bangla text for the portfolio's service cards (matched by their "go" slug).
const SERVICE_BN = {
  "app-development": ["মোবাইল ও ওয়েব অ্যাপ", "অফলাইনে চলে, একাধিক ভাষায়, লগইন, ডেটা আর পেমেন্টসহ অ্যাপ।"],
  "website-development": ["ওয়েবসাইট ও অনলাইন স্টোর", "দ্রুত ব্যবসায়িক সাইট ও স্টোর, গুগলে র‍্যাংক করার মতো করে বানানো।"],
  "ui-ux-design": ["ওয়েব ডিজাইন ও UI/UX", "Figma-তে ওয়্যারফ্রেম, অ্যাপ স্ক্রিন আর ডিজাইন সিস্টেম।"],
  "seo-services": ["SEO ও গুগল র‍্যাংকিং", "কাস্টমার যেন গুগলে আপনাকে খুঁজে পায়: কিওয়ার্ড, স্পিড, Google Business Profile।"],
  "ai-automation": ["AI এজেন্ট ও অটোমেশন", "AI কাস্টমারের উত্তর দেয়, বুকিং ও অর্ডার নেয়, একঘেয়ে কাজ নিজে করে।"],
  "portfolio-website": ["পোর্টফোলিও ওয়েবসাইট", "আপনার কাজ, রেজিউমে আর নিজে আপডেট করার এডিটরসহ পোর্টফোলিও।"],
  "logo-design": ["ব্র্যান্ড আইডেন্টিটি", "ছোট অ্যাপ আইকন থেকে দোকানের সাইনবোর্ড, সব জায়গায় মানানসই লোগো।"],
  "menu-design": ["মেনু ও প্রিন্ট", "পড়তে সহজ, প্রিন্টের জন্য তৈরি মেনু, ব্রোশিওর আর ফর্ম।"],
  "led-menu-board": ["LED ও স্ক্রিন মেনু", "কাউন্টারের ডিজিটাল মেনু বোর্ড, লাইন থেকেই দাম পড়া যায়।"],
  "social-media-design": ["সোশ্যাল মিডিয়া ডিজাইন", "পোস্ট, কভার আর রিল, পুরো ফিড যেন এক ব্র্যান্ডের মতো লাগে।"],
  "video-editing": ["ভিডিও এডিটিং", "মোশন গ্রাফিক্স আর সাউন্ডসহ প্রোমো ও ডিসপ্লে ভিডিও।"],
};

const PACKAGE_TABS_BN = { apps: "অ্যাপ", dev: "ওয়েবসাইট", uiux: "UI/UX", seo: "SEO", ai: "AI এজেন্ট", design: "ডিজাইন ও ভিডিও" };

// Interface text in both languages. Keys are used by data-i="..." in home.html.
// A key ending in "Em" is the highlighted part of a heading.
const UI = {
  en: {
    navServices: "Custom builds", navWork: "Work", navProducts: "Products", navShop: "Shop", navProcess: "Process", navPricing: "Pricing", navFounder: "About", navContact: "Get a quote",
    heroPill: "Ready-made websites, apps & AI · launch in days",
    heroA: "Launch your business online,", heroEm: "in days, not months.",
    heroLead: "Try any product free. If you are happy with the demo, choose a plan and we will confirm the scope and price with you before sending an invoice.",
    heroCta: "Shop products", heroCta2: "Get a custom quote",
    trust1: "Try the live demo first", trust2: "Your brand, set up and launched", trust3: "Fixed price, no surprises",
    stat1: "building since", stat2: "projects shipped", stat3: "own apps live", stat4: "reply on every brief",
    servicesEyebrow: "Custom builds", servicesA: "Need something custom?", servicesEm: "We build it for you.",
    servicesLead: "When a ready-made product is not enough, our team designs and builds it from scratch, with a fixed price agreed before work starts.",
    from: "From", details: "Details", ask: "Ask about this",
    workEyebrow: "Recent work", workA: "Proof it works.", workEm: "Live and in use.",
    workLead: "Real businesses run on what we build. Open any project and see it live.",
    caseStudy: "Full case study", liveDemo: "Live demo", moreWork: "More work",
    workAll: "All", workSoftware: "Apps & software", workBrand: "Brand & design",
    productsEyebrow: "Our own products", productsA: "We ship", productsEm: "our own apps.",
    productsLead: "We design, build and run these ourselves. Your project gets the same care.",
    getQuote: "Get a quote", allProjects: "See all projects", navFaq: "FAQ",
    brandLine: "Digital product studio",
    stPlans: "See plans & prices", soonTag: "Coming soon", soonShort: "Join the list", soonBtn: "Notify me", soonH2: "Coming soon", soonLead: "In final testing. Leave your email and we'll tell you first.",
    soonH: "Be the first to know", soonP: "This product is in final testing. Leave your email and we'll send you launch pricing before anyone else.", soonDone: "Thank you. You're on the list.",
    st_product: "Choose a plan", st_checkout: "Checkout", st_done: "Confirmation", stWhat: "What you get", stHow: "How it works",
    stHow1: "Place your order", stHow1p: "Try the free demo first. If you are happy with it, choose a plan and send your details.", stHow2: "We confirm and invoice", stHow2p: "We check the details with you and email a secure invoice within 24 hours.",
    stHow3: "We set up and launch", stHow3p: "Once paid, we add your brand, set it up and hand it over, live.",
    stChoose: "Choose your plan", stFree: "Try it free", stFreeP: "Open the live demo before you buy", stFreeTag: "Free", stContinue: "Continue to checkout", stTry: "Try the live demo",
    stSafe: "Try the demo free. Continue to a paid plan only when you are happy with it.", stTalkH: "Prefer to talk first?", stTalkP: "Ask anything before you order. A real person replies, usually within a few hours.", stCall: "Book a call",
    coH: "Your details", coP: "We use these to confirm your order and send the invoice. Nothing is charged today.", coName: "Full name", coEmail: "Email", coPhone: "WhatsApp or phone", coBiz: "Business name",
    coCountry: "Country", coDomain: "Domain (if you have one)", coNotes: "Anything we should know?", coNotesPh: "Your brand colours, products, a date you need it by…", coPay: "How would you like to pay?",
    payOpts: [["Bank transfer", "View bank details and the amount in your confirmed invoice."], ["DuitNow merchant QR", "Request a QR invoice for Malaysia."], ["bKash Merchant", "Request a merchant invoice for Bangladesh."], ["Hosted checkout", "Request a secure payment link."]],
    coAgree: "I am happy with the demo and want to proceed with the selected plan.", coBack: "Back", coPlace: "Place order", coSum: "Order summary", coTotal: "Total", coAfter: "Pay after we confirm. Secure invoice by email.",
    coNeed: "Please fill in your name, a valid email, your phone and tick the box.", coSending: "Sending your order…", coFail: "Could not send. Please try again or message us on WhatsApp.",
    doneH: "Order received. Thank you!", stMore: "Full product details", trackNav: "Track order", trackH: "Track your order", trackP: "Enter your order number and the email you used at checkout to see its status and receipt.", trackId: "Order number", trackBtn: "Track order", trackMine: "Orders on this device", trackNone: "Orders you place on this device appear here.", trackNot: "We could not find that order. Check the order number and the email you used at checkout.", rcTitle: "Order receipt", rcNote: "No payment was taken on the website. We confirm your order first, then send a secure invoice. Keep this receipt to track your order.", rcPrint: "Print or save PDF", rcCopy: "Copy order number", rcCopied: "Copied", rcTrack: "Track this order", rcScan: "Scan to track", chatName: "Averroes assistant", chatSub: "AI · replies in seconds", chatGreet: "Hi! I can help you choose a product, explain plans and prices, or track your order. What are you looking for?", chatPh: "Ask about products, prices or your order", chatNotes: "", chatFab: "Ask us", chatFoot: "AI answers can be wrong. For anything important,", chatHuman: "message us on WhatsApp", chatOff: "The assistant is offline right now. Message us on WhatsApp and we reply within 24 hours.", chatChips: [["Which product fits me?", "Which ready-made product fits my business?"], ["Prices", "What are your prices and plans?"], ["Track my order", "I want to track my order."], ["Custom project", "I need something custom built. How does it work?"]], doneP: "Your order number is {id}. We'll contact you within 24 hours to confirm the details and send your invoice.", doneNo: "Order",
    done1: "We review your order", done1p: "Usually within a few hours.", done2: "You get an invoice", done2p: "By email, with your chosen payment method.", done3: "We build and launch", done3p: "You see progress and approve before launch.",
    doneWa: "Message us about this order", doneBack: "Back to the shop",
    heroSvc: "Service", heroEx: "Example project", heroSvcMore: "Explore this service", heroSeeProj: "See",
    shopEyebrow: "Shop", shopA: "Ready-made products,", shopEm: "launched for you.",
    shopLead: "Every product here is finished, tested and live. Try the demo, pick a plan, and we set it up under your brand.",
    shopPrice: "Price", shopAsk: "On request", shopBuy: "Buy now",
    processEyebrow: "How we work", processA: "Four steps.", processEm: "No surprises.",
    pricingEyebrow: "Pricing", pricingA: "Clear prices,", pricingEm: "fixed quotes.",
    pricingLead: "Starting prices for each kind of project. You get an exact quote before work begins.",
    popular: "Most popular", choose: "Choose this",
    founderEyebrow: "Meet the founder", founderA: "Founder-led.", founderEm: "Senior hands on every project.",
    founderBody: "Averroes Solutions was founded in 2017 by Yeasin Arafat. He leads every project personally, from the first call to launch day, so you always speak with the person building your product.",
    founderCta: "About the founder", bookCall: "Book a call with the founder", alsoDo: "We also do",
    faqEyebrow: "Questions", faqA: "Before you", faqEm: "ask.", faqLead: "Still unsure? Send a message and get a straight answer within a day.",
    contactEyebrow: "Start a project", contactA: "Have a project", contactEm: "in mind?",
    contactLead: "Tell us what you need and get a fixed quote within 24 hours.",
    fName: "Your name", fService: "What do you need?", fBudget: "Budget", fDetails: "A few lines about the project",
    fSend: "Send on WhatsApp", fCopy: "Copy message", copied: "Copied", fNeed: "Please add your name, a valid email and a few lines about the project.",
    orEmail: "Email", footer: "A digital studio for apps, websites, AI and brands.", footFounder: "About the founder",
    footServices: "Services", footStudio: "Studio", footContact: "Contact", likeThis: "I want something like this",
    annText: "New: a complete online store, live in 7 days, with",
    annLink: "E-commerce Studio",
    heroBadge: "New",
    trustedBy: "Trusted by businesses in the USA, Malaysia and Bangladesh",
    slReady: "Ready to buy",
    slOf: "of",
    slPrev: "Previous product",
    slNext: "Next product",
    shopAll: "All products",
    soonTitle: "Launching next",
    footShop: "Shop",
    spotEyebrow: "Best seller",
    spotPlans: "Pick a plan",
    spotTry: "Try the live demo free",
    whyEyebrow: "Why Averroes",
    whyA: "Buy with",
    whyEm: "complete confidence.",
    whyLead: "No risk, no hidden costs, and a real team behind every product.",
    why1: "Try before you buy",
    why1p: "Every product has a free live demo. Click around as long as you like before you decide.",
    why2: "Pay after we confirm",
    why2p: "Try the live demo free. If you are happy and choose to proceed, we confirm the plan with you before sending an invoice.",
    why3: "Live in days",
    why3p: "Products are finished and tested, so we only add your brand, set it up and launch.",
    why4: "Real support",
    why4p: "A real person answers on WhatsApp and email, before and long after launch.",
    ctaEyebrow: "Let's build it",
    ctaA: "Ready to launch",
    ctaEm: "your next big thing?",
    ctaLead: "Buy a ready-made product today, or tell us what you need and get a fixed quote within 24 hours.",
    qH: "Get a custom quote",
    qP: "Tell us what you need. We reply within 24 hours with a fixed price.",
    qSend: "Request my quote",
    qOr: "Prefer WhatsApp?",
    qOrLink: "Message us",
    qSending: "Sending…",
    qDone: "Thank you! Your reference is {id}. We'll reply within 24 hours with a fixed quote.",
    founderRole: "Founder & lead engineer · Computer Science, UOW Malaysia",
    revEyebrow: "Client reviews", revA: "What our clients", revEm: "say about us.", revWrite: "Write a review", revLeave: "Leave a review", revOf: "from", revCount: "reviews",
    revH: "Share your experience", revP: "Worked with us? Tell other business owners how it went. We read every review before it goes on the site.",
    revRating: "Your rating", revCompany: "Business name", revRole: "Your role", revProject: "What did we build for you?", revText: "Your review",
    revSend: "Send review", revThanks: "Thank you! Your review was received and will appear after a quick check.", revNeed: "Please add your name, a valid email and a few words about your experience.",
    svOk1: "Fixed price before work starts", svOk2: "Weekly live previews", svOk3: "You own the code and files",
    budgetOpts: ["Not sure yet", "Under USD 300", "USD 300 – 1,000", "USD 1,000 – 3,000", "USD 3,000+"],
  },
  bn: {
    navServices: "সার্ভিস", navWork: "কাজ", navProducts: "প্রোডাক্ট", navProcess: "ধাপ", navPricing: "দাম", navFounder: "প্রতিষ্ঠাতা", navContact: "প্রজেক্ট শুরু করুন",
    heroPill: "নতুন প্রজেক্ট নিচ্ছি · ২৪ ঘণ্টায় উত্তর",
    heroA: "আপনার ব্যবসা বড় করার অ্যাপ, ওয়েবসাইট আর AI", heroEm: "আমরা বানাই।",
    heroLead: "Averroes Solutions একটি ডিজিটাল স্টুডিও: অ্যাপ, অনলাইন স্টোর, AI এজেন্ট আর ব্র্যান্ড। প্রথম স্কেচ থেকে লঞ্চের দিন পর্যন্ত এক টিম, কাজ শুরুর আগেই নির্দিষ্ট কোটেশন।",
    heroCta: "প্রজেক্ট শুরু করুন", heroCta2: "আমাদের কাজ দেখুন",
    trust1: "শুরুর আগে নির্দিষ্ট দাম", trust2: "প্রতি সপ্তাহে লাইভ প্রিভিউ", trust3: "যুক্তরাষ্ট্র, মালয়েশিয়া ও বাংলাদেশে ক্লায়েন্ট",
    stat1: "সাল থেকে কাজ করছি", stat2: "প্রজেক্ট সম্পন্ন", stat3: "নিজস্ব অ্যাপ চালু", stat4: "এর মধ্যে উত্তর",
    servicesEyebrow: "সার্ভিস", servicesA: "লঞ্চের জন্য যা যা লাগে,", servicesEm: "সব এক জায়গায়।",
    servicesLead: "একটা সার্ভিস নিন, অথবা পুরো লঞ্চ আমাদের দিন: ব্র্যান্ড, ওয়েবসাইট বা অ্যাপ, পেমেন্ট, SEO আর কাস্টমারের উত্তর দেওয়া AI।",
    from: "শুরু", details: "বিস্তারিত", ask: "এটা নিয়ে জানতে চাই",
    workEyebrow: "বাছাই করা কাজ", workA: "আসল প্রজেক্ট।", workEm: "লাইভ লিংক।",
    workLead: "এখানের প্রতিটা প্রজেক্ট লাইভ, অথবা খুলে দেখার মতো ডেমো আছে।",
    caseStudy: "পুরো কেস স্টাডি", liveDemo: "লাইভ খুলুন", moreWork: "আরও কাজ",
    workAll: "সব", workSoftware: "অ্যাপ ও সফটওয়্যার", workBrand: "ব্র্যান্ড ও ডিজাইন",
    productsEyebrow: "আমাদের নিজস্ব প্রোডাক্ট", productsA: "নিজেদের অ্যাপ", productsEm: "নিজেরাই চালাই।",
    productsLead: "এগুলো আমরা নিজেরা ডিজাইন করেছি, বানিয়েছি, চালাচ্ছি। আপনার প্রজেক্টেও একই যত্ন।",
    processEyebrow: "কীভাবে কাজ করি", processA: "চারটা ধাপ।", processEm: "কোনো চমক নেই।",
    pricingEyebrow: "দাম", pricingA: "পরিষ্কার দাম,", pricingEm: "নির্দিষ্ট কোটেশন।",
    pricingLead: "প্রতিটা ধরনের প্রজেক্টের শুরুর দাম। কাজ শুরুর আগে সঠিক কোটেশন পাবেন।",
    popular: "সবচেয়ে জনপ্রিয়", choose: "এটা নিতে চাই",
    founderEyebrow: "প্রতিষ্ঠাতা", founderA: "যিনি বানান,", founderEm: "তিনিই উত্তর দেন।",
    founderBody: "Averroes Solutions চালান ইয়াসিন আরাফাত, ইউনিভার্সিটি অব ওলংগং মালয়েশিয়ার কম্পিউটার সায়েন্সের ছাত্র, ২০১৭ থেকে ক্লায়েন্টদের জন্য ডিজাইন ও ডেভেলপ করছেন। প্রথম মেসেজ থেকে লঞ্চ পর্যন্ত সরাসরি তাঁর সাথেই কথা বলবেন।",
    founderCta: "প্রতিষ্ঠাতার পোর্টফোলিও দেখুন",
    faqEyebrow: "প্রশ্ন", faqA: "জিজ্ঞেস করার", faqEm: "আগেই উত্তর।", faqLead: "এখনও প্রশ্ন আছে? মেসেজ দিন, এক দিনের মধ্যে সোজা উত্তর পাবেন।",
    contactEyebrow: "প্রজেক্ট শুরু করুন", contactA: "মাথায় কোনো", contactEm: "প্রজেক্ট আছে?",
    contactLead: "তিনটা জিনিস লিখুন। ফর্মটা আপনার জন্য একটা WhatsApp মেসেজ বানিয়ে দেবে, আপনি সেন্ড না চাপলে কিছুই যাবে না।",
    fName: "আপনার নাম", fService: "কী দরকার?", fBudget: "বাজেট", fDetails: "প্রজেক্ট নিয়ে কয়েক লাইন",
    fSend: "WhatsApp-এ পাঠান", fCopy: "মেসেজ কপি করুন", copied: "কপি হয়েছে", fNeed: "নাম আর প্রজেক্ট নিয়ে কয়েক লাইন লিখুন।",
    orEmail: "ইমেইল", footer: "অ্যাপ, ওয়েবসাইট, AI আর ব্র্যান্ডের ডিজিটাল স্টুডিও।", footFounder: "প্রতিষ্ঠাতার পোর্টফোলিও",
    footServices: "সার্ভিস", footStudio: "স্টুডিও", footContact: "যোগাযোগ", likeThis: "এরকম কিছু চাই",
    budgetOpts: ["এখনও ঠিক করিনি", "USD 300 এর কম", "USD 300 – 1,000", "USD 1,000 – 3,000", "USD 3,000+"],
  },
};
