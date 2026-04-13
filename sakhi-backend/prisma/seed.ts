const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('--- Seeding Sakhi Database (Production Content) ---');
  const hashedPin = await bcrypt.hash('1234', 10);

  // 1. Core Users
  const admin = await prisma.user.upsert({
    where: { email: "admin@sakhi.com" },
    update: { pin: hashedPin, role: 'ADMIN' },
    create: {
      email: "admin@sakhi.com", pin: hashedPin, role: 'ADMIN',
      profile: { create: { fullName: 'Sakhi Admin', city: 'New Delhi', state: 'Delhi', language: 'en' } },
    },
  });

  const testingAdmin = await prisma.user.upsert({
    where: { email: "sakhi.app.testing@gmail.com" },
    update: { pin: hashedPin, role: 'ADMIN' },
    create: {
      email: "sakhi.app.testing@gmail.com", pin: hashedPin, role: 'ADMIN',
      profile: { create: { fullName: 'Sakhi Testing Admin', city: 'Mumbai', state: 'Maharashtra', language: 'en' } },
    },
  });

  const normalUser = await prisma.user.upsert({
    where: { email: "user@sakhi.com" },
    update: { pin: hashedPin, role: 'USER' },
    create: {
      email: "user@sakhi.com", pin: hashedPin, role: 'USER',
      profile: { create: { fullName: 'Anjali Sharma', city: 'Mumbai', state: 'Maharashtra', language: 'hi' } },
    },
  });

  const sellerUser = await prisma.user.upsert({
    where: { email: "seller@sakhi.com" },
    update: { pin: hashedPin, role: 'SELLER' },
    create: {
      email: "seller@sakhi.com", pin: hashedPin, role: 'SELLER',
      profile: { create: { fullName: 'Priya Devi', city: 'Jaipur', state: 'Rajasthan', language: 'hi' } },
    },
  });

  // Ensure MarketplaceSeller profile exists (Product.sellerId → MarketplaceSeller.id)
  const marketplaceSeller = await prisma.marketplaceSeller.upsert({
    where: { userId: sellerUser.id },
    update: {},
    create: {
      userId: sellerUser.id,
      businessName: 'Priya Handicrafts',
      description: 'Authentic handcrafted products from Rajasthan.',
    },
  });

  // 2. Skill Categories
  const catCrafts = await prisma.skillCategory.upsert({
    where: { id: 'cat-crafts' },
    update: {},
    create: {
      id: 'cat-crafts',
      nameEn: 'Crafts & Tailoring',
      nameHi: 'शिल्प और सिलाई',
      description: 'Traditional skills for home businesses',
      imageUrl: 'https://images.unsplash.com/photo-1590736704728-f4730bb30770',
    },
  });

  const catDigital = await prisma.skillCategory.upsert({
    where: { id: 'cat-digital' },
    update: {},
    create: {
      id: 'cat-digital',
      nameEn: 'Digital Literacy',
      nameHi: 'डिजिटल कौशल',
      description: 'Master your smartphone and online tools',
      imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3',
    },
  });

  const catHealth = await prisma.skillCategory.upsert({
    where: { id: 'cat-health' },
    update: {},
    create: {
      id: 'cat-health',
      nameEn: 'Health & Wellness',
      nameHi: 'स्वास्थ्य और कल्याण',
      description: 'Care for yourself and your family',
      imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd',
    },
  });

  // 3. Courses helper function
  async function createCourse(catId: string, id: string, titleEn: string, titleHi: string, descEn: string, descHi: string, thumb: string) {
    return prisma.course.upsert({
      where: { id },
      update: {},
      create: {
        id, categoryId: catId, titleEn, titleHi, descriptionEn: descEn, descriptionHi: descHi,
        thumbnailUrl: thumb,
      },
    });
  }

  // --- Category: Crafts & Tailoring ---
  const courseEmbroidery = await createCourse(catCrafts.id, 'course-embroidery', 
    'Basic Hand Embroidery', 'हाथ की कढ़ाई', 
    'Learn fundamental embroidery stitches for sarees and suits.', 'साड़ियों और सूटों के लिए बुनियादी कढ़ाई के टांके सीखें।',
    'http://192.168.29.169:3000/public/images/course_crafts.png'
  );

  const courseTailoring = await createCourse(catCrafts.id, 'course-tailoring', 
    'Advanced Machine Tailoring', 'उन्नत मशीन सिलाई', 
    'Professional cutting and stitching for various garments.', 'विभिन्न कपड़ों के लिए पेशेवर कटिंग और सिलाई।',
    'http://192.168.29.169:3000/public/images/course_crafts.png'
  );

  const coursePickle = await createCourse(catCrafts.id, 'course-pickle', 
    'Commercial Pickle Making', 'व्यावसायिक अचार बनाना', 
    'Traditional recipes and preservation for home business.', 'घरेलू व्यवसाय के लिए पारंपरिक व्यंजन और संरक्षण।',
    'http://192.168.29.169:3000/public/images/course_crafts.png'
  );

  // --- Category: Digital Literacy ---
  const coursePhoneScale = await createCourse(catDigital.id, 'course-phone', 
    'Smartphones for Beginners', 'शुरुआती लोगों के लिए स्मार्टफोन', 
    'Learn to use apps, emails, and internet features safely.', 'ऐप्स, ईमेल और इंटरनेट सुविधाओं का सुरक्षित उपयोग करना सीखें।',
    'http://192.168.29.169:3000/public/images/course_digital.png'
  );

  const courseWhatsApp = await createCourse(catDigital.id, 'course-whatsapp', 
    'WhatsApp for Small Business', 'व्यापार के लिए व्हाट्सएप', 
    'How to find customers and manage orders on WhatsApp.', 'व्हाट्सएप पर ग्राहकों को खोजने और ऑर्डर प्रबंधित करने का तरीका।',
    'http://192.168.29.169:3000/public/images/course_digital.png'
  );

  const courseBanking = await createCourse(catDigital.id, 'course-banking', 
    'Safe Online Banking & UPI', 'सुरक्षित ऑनलाइन बैंकिंग और यूपीआई', 
    'Send money and pay bills safely using your phone.', 'अपने फोन से सुरक्षित पैसे भेजें और बिलों का भुगतान करें।',
    'http://192.168.29.169:3000/public/images/course_digital.png'
  );

  const courseNutrition = await createCourse(catHealth.id, 'course-nutrition', 
    'Family Nutrition & Meals', 'परिवार का पोषण और भोजन', 
    'Healthy and affordable recipes for the whole family.', 'पूरे परिवार के लिए स्वस्थ और किफायती व्यंजन।',
    'http://192.168.29.169:3000/public/images/course_digital.png'
  );

  const courseFirstAid = await createCourse(catHealth.id, 'course-firstaid', 
    'Basic Home First Aid', 'घर पर बुनियादी प्राथमिक उपचार', 
    'Manage minor injuries and health emergencies at home.', 'घर पर छोटी चोटों और स्वास्थ्य आपात स्थितियों का प्रबंधन करें।',
    'http://192.168.29.169:3000/public/images/course_digital.png'
  );

  const courseMaternal = await createCourse(catHealth.id, 'course-maternal', 
    'Maternal & Child Health', 'माता और बाल स्वास्थ्य', 
    'Essential care tips for mothers and newborns.', 'माताओं और नवजात शिशुओं के लिए आवश्यक देखभाल युक्तियाँ।',
    'http://192.168.29.169:3000/public/images/course_digital.png'
  );

  // 4. Lessons helper function
  async function createLesson(courseId: string, id: string, titleEn: string, titleHi: string, order: number, videoUrl: string, quizQuestions: any[]) {
    const lesson = await prisma.lesson.upsert({
      where: { id },
      update: { videoUrl },
      create: {
        id, courseId, titleEn, titleHi, order, videoUrl,
        contentEn: `In this lesson, you will learn essential skills for your business.`,
        contentHi: `इस पाठ में, आप अपने व्यवसाय के लिए आवश्यक कौशल सीखेंगे।`,
      },
    });

    await prisma.quiz.upsert({
      where: { lessonId: lesson.id },
      update: { questions: quizQuestions as any },
      create: {
        lessonId: lesson.id,
        passingScore: 70,
        questions: quizQuestions as any
      }
    });
    return lesson;
  }

  // Define relevant quizzes per course
  const courseQuizzes: Record<string, any[]> = {
    'course-embroidery': [
      { question: "Which needle is best for fine hand embroidery?", options: ["Crewel Needle", "Darning Needle", "Thick Punch Needle"], correctAnswer: "Crewel Needle" },
      { question: "What should you use to transfer a design to fabric?", options: ["Ink Pen", "Tracing Paper and Chalk", "Permanent Marker"], correctAnswer: "Tracing Paper and Chalk" }
    ],
    'course-tailoring': [
      { question: "How much extra fabric (seam allowance) is usually left at the sides?", options: ["0.5 inch", "1.5 - 2 inches", "No extra"], correctAnswer: "1.5 - 2 inches" },
      { question: "What is the first step in making a suit?", options: ["Cutting the fabric", "Stitching the neck", "Taking body measurements"], correctAnswer: "Taking body measurements" }
    ],
    'course-pickle': [
      { question: "What acts as a natural preservative in Indian pickles?", options: ["Sugar", "Mustard Oil and Salt", "Water"], correctAnswer: "Mustard Oil and Salt" },
      { question: "Why should the mango pieces be dried before pickling?", options: ["To make them soft", "To prevent fungal growth (mold)", "To change the color"], correctAnswer: "To prevent fungal growth (mold)" }
    ],
    'course-phone': [
      { question: "Where do you safely download new apps from?", options: ["Google Play Store", "Any website pop-up", "Random SMS links"], correctAnswer: "Google Play Store" },
      { question: "Why is it important to have a screen lock (PIN/Pattern)?", options: ["To make it look pretty", "To protect your personal data", "To save battery"], correctAnswer: "To protect your personal data" }
    ],
    'course-whatsapp': [
      { question: "Can you send photos of your products to multiple customers at once on WhatsApp?", options: ["Yes, using Broadcast lists", "No, only one by one", "Only if you call them first"], correctAnswer: "Yes, using Broadcast lists" }
    ],
    'course-banking': [
      { question: "Should you ever share your Bank OTP or PIN with anyone over the phone?", options: ["Yes, if they say they are from the bank", "Never share it with anyone", "Only with family members"], correctAnswer: "Never share it with anyone" }
    ],
    'course-nutrition': [
      { question: "Which food is high in iron and helps combat anemia?", options: ["White Rice", "Green Leafy Vegetables (Spinach)", "Sugary Biscuits"], correctAnswer: "Green Leafy Vegetables (Spinach)" }
    ],
    'course-firstaid': [
      { question: "What should you do first for a minor burn at home?", options: ["Apply Toothpaste", "Run cool tap water over it", "Apply boiling water"], correctAnswer: "Run cool tap water over it" }
    ],
    'course-maternal': [
      { question: "Is exclusive breastfeeding recommended for the first 6 months?", options: ["Yes, absolutely", "No, water is needed", "Only if the baby is hungry"], correctAnswer: "Yes, absolutely" }
    ]
  };

  const allCourses = [
    courseEmbroidery, courseTailoring, coursePickle,
    coursePhoneScale, courseWhatsApp, courseBanking,
    courseNutrition, courseFirstAid, courseMaternal
  ];

  for (const c of allCourses) {
    const questions = courseQuizzes[c.id] || [
      { question: "Did you follow this lesson?", options: ["Yes", "No", "Mostly"], correctAnswer: "Yes" }
    ];
    await createLesson(c.id, `${c.id}-l1`, 'Intro and Basics', 'परिचय और बुनियादी बातें', 1, 
      'http://res.cloudinary.com/demo/video/upload/v1689620593/samples/elephants.mp4',
      questions
    );
  }

  // 5. Rich Schemes
  const schemes = [
    {
      id: 'scheme-sukanya',
      titleEn: 'Sukanya Samriddhi Yojana (SSY)',
      titleHi: 'सुकन्या समृद्धि योजना (SSY)',
      descriptionEn: 'A government of India backed savings scheme targeted at the parents of girl children. The scheme encourages parents to build a fund for the future education and marriage expenses for their female child. It offers a high interest rate, currently around 8%, alongside significant tax benefits under section 80C. A minimum deposit of ₹250 is required annually.',
      descriptionHi: 'बालिकाओं के माता-पिता के उद्देश्य से भारत सरकार द्वारा समर्थित एक बचत योजना। यह योजना माता-पिता को अपनी बालिकाओं के भविष्य की शिक्षा और शादी के खर्च के लिए एक कोष बनाने के लिए प्रोत्साहित करती है। यह लगभग 8% की उच्च ब्याज दर के साथ धारा 80C के तहत महत्वपूर्ण कर लाभ प्रदान करता है। सालाना न्यूनतम ₹250 जमा करना आवश्यक है।',
      link: 'https://www.india.gov.in/sukanya-samriddhi-yojana',
      category: 'Child Welfare'
    },
    {
      id: 'scheme-matru',
      titleEn: 'Pradhan Mantri Matru Vandana Yojana',
      titleHi: 'प्रधानमंत्री मातृ वंदना योजना',
      descriptionEn: 'A maternity benefit program that provides conditional cash transfers (up to ₹5,000) to pregnant women and lactating mothers of 19 years of age or above for the first live birth. It is designed to provide partial compensation for the wage loss in terms of cash incentives so that the woman can take adequate rest before and after delivery.',
      descriptionHi: 'एक मातृत्व लाभ कार्यक्रम जो 19 वर्ष या उससे अधिक उम्र की गर्भवती महिलाओं और स्तनपान कराने वाली माताओं को पहले जीवित जन्म के लिए सशर्त नकद हस्तांतरण (₹5,000 तक) प्रदान करता है। यह नकद प्रोत्साहन के रूप में मजदूरी के नुकसान का आंशिक मुआवजा प्रदान करने के लिए डिज़ाइन किया गया है ताकि महिला प्रसव से पहले और बाद में पर्याप्त आराम कर सके।',
      link: 'https://wcd.nic.in/schemes',
      category: 'Health'
    },
    {
      id: 'scheme-mudra',
      titleEn: 'Mudra Yojana for Women',
      titleHi: 'महिलाओं के लिए मुद्रा योजना',
      descriptionEn: 'Pradhan Mantri Mudra Yojana (PMMY) specifically empowers women entrepreneurs by providing collateral-free micro-credit up to ₹10 Lakhs. The scheme categorizes loans into Shishu, Kishore, and Tarun, based on the stage of the business. It is ideal for tailoring shops, beauty parlors, and small home businesses.',
      descriptionHi: 'प्रधानमंत्री मुद्रा योजना (PMMY) विशेष रूप से महिला उद्यमियों को ₹10 लाख तक के संपार्श्विक-मुक्त सूक्ष्म ऋण प्रदान करके सशक्त बनाती है। यह योजना व्यवसाय के चरण के आधार पर ऋणों को शिशु, किशोर और तरुण में वर्गीकृत करती है। सिलाई की दुकानों, ब्यूटी पार्लर और छोटे घरेलू व्यवसायों के लिए आदर्श।',
      link: 'https://www.mudra.org.in/',
      category: 'Business'
    },
    {
      id: 'scheme-standup',
      titleEn: 'Stand-Up India Scheme',
      titleHi: 'स्टैंड-अप इंडिया योजना',
      descriptionEn: 'Facilitates bank loans between ₹10 lakh and ₹1 Crore to at least one women borrower per bank branch for setting up a greenfield enterprise. This enterprise may be in manufacturing, services, or the trading sector.',
      descriptionHi: 'बैंक शाखाओं के माध्यम से ₹10 लाख से ₹1 करोड़ के बीच ऋण की सुविधा। प्रत्येक बैंक शाखा से कम से कम एक महिला उद्यमी को ग्रीनफील्ड उद्यम स्थापित करने के लिए यह ऋण दिया जाता है। यह विनिर्माण, सेवाओं या व्यापार क्षेत्र में हो सकता है।',
      link: 'https://www.standupmitra.in/',
      category: 'Business'
    }
  ];

  for (const s of schemes) {
    await prisma.scheme.upsert({ where: { id: s.id }, update: {}, create: s });
  }

  // 5.8 Health Categories
  const healthCatWellness = await prisma.healthCategory.upsert({
    where: { id: 'health-cat-wellness' },
    update: {},
    create: {
      id: 'health-cat-wellness',
      nameEn: 'Women Health & Hygiene',
      nameHi: 'महिला स्वास्थ्य और स्वच्छता',
    }
  });

  // 6. Rich Health Articles
  const healthArticles = [
    {
      id: 'h-hygiene',
      categoryId: healthCatWellness.id,
      titleEn: 'Complete Guide to Menstrual Hygiene',
      titleHi: 'मासिक धर्म स्वच्छता का संपूर्ण मार्गदर्शक',
      contentEn: 'Maintaining proper menstrual hygiene is crucial for reproductive health. It prevents infections, reduces odors, and ensures overall comfort. \n\nKey Practices:\n1. Change your pad or tampon every 4-6 hours to prevent bacterial buildup and Toxic Shock Syndrome.\n2. Wash your vaginal area from front to back with clean water. Avoid harsh soaps or scented products.\n3. Wear comfortable, breathable cotton underwear.\n4. Ensure you properly wrap and dispose of used sanitary products in a dustbin. Do not flush them in the toilet.\n\nLack of hygiene can cause serious fungal or urinary tract infections. Remember, periods are a natural biological process—there is nothing to be ashamed of.',
      contentHi: 'प्रजनन स्वास्थ्य के लिए उचित मासिक धर्म स्वच्छता बनाए रखना महत्वपूर्ण है। यह संक्रमण को रोकता है, गंध को कम करता है, और समग्र आराम सुनिश्चित करता है। \n\nमुख्य अभ्यास:\n1. बैक्टीरियल निर्माण को रोकने के लिए हर 4-6 घंटे में अपना पैड या टैम्पोन बदलें।\n2. योनि क्षेत्र को साफ पानी से आगे से पीछे की ओर धोएं। कठोर साबुन से बचें।\n3. आरामदायक, सांस लेने योग्य सूती जांघिया पहनें।\n4. सुनिश्चित करें कि आप उपयोग किए गए उत्पादों को ठीक से लपेटकर कूड़ेदान में फेंकें। उन्हें शौचालय में न बहाएं।\n\nस्वच्छता की कमी से फंगल या मूत्र पथ के संक्रमण हो सकते हैं। याद रखें, मासिक धर्म एक प्राकृतिक प्रक्रिया है, शर्म करने की कोई बात नहीं है।',
    },
    {
      id: 'h-nutrition',
      categoryId: healthCatWellness.id,
      titleEn: 'Combatting Anemia: Iron-Rich Foods for Women',
      titleHi: 'एनीमिया से बचाव: महिलाओं के लिए आयरन से भरपूर भोजन',
      contentEn: 'Anemia is a condition where you lack enough healthy red blood cells to carry adequate oxygen to your body\'s tissues. In India, over 50% of women suffer from anemia, leading to chronic fatigue, weakness, and complications during pregnancy.\n\nHow to combat it naturally:\n1. Green Leafy Vegetables: Spinach (Palak), Fenugreek (Methi), and Amaranth are extremely rich in iron.\n2. Jaggery (Gur) and Roasted Gram: A classic combination that boosts iron absorption.\n3. Vitamin C: Iron is best absorbed when consumed with Vitamin C. Add a few drops of lemon juice to your iron-rich meals, or eat amla, oranges, and tomatoes.\n4. Avoid tea or coffee immediately after meals, as tannins reduce iron absorption.',
      contentHi: 'एनीमिया एक ऐसी स्थिति है जहां आपके शरीर के ऊतकों तक पर्याप्त ऑक्सीजन ले जाने के लिए पर्याप्त स्वस्थ लाल रक्त कोशिकाओं की कमी होती है। भारत में, 50% से अधिक महिलाएं एनीमिया से पीड़ित हैं, जिससे पुरानी थकान, कमजोरी और गर्भावस्था के दौरान जटिलताएं होती हैं।\n\nइसका प्राकृतिक रूप से मुकाबला कैसे करें:\n1. हरी पत्तेदार सब्जियां: पालक, मेथी और चौलाई आयरन से भरपूर होते हैं।\n2. गुड़ और भुना हुआ चना: एक क्लासिक संयोजन जो आयरन के अवशोषण को बढ़ाता है।\n3. विटामिन सी: विटामिन सी के साथ खाने पर आयरन सबसे अच्छी तरह अवशोषित होता है। अपने भोजन में नींबू के रस की कुछ बूंदें मिलाएं, या आंवला खाएं।\n4. भोजन के तुरंत बाद चाय या कॉफी पीने से बचें, क्योंकि यह आयरन के अवशोषण को कम करता है।',
    },
    {
      id: 'h-mental',
      categoryId: healthCatWellness.id,
      titleEn: 'Managing Stress and Mental Well-being',
      titleHi: 'तनाव और मानसिक भलाई का प्रबंधन',
      contentEn: 'Women often carry the dual burden of household chores and work, leading to high stress levels. Mental wellness is just as important as physical health.\n\nStress Relieving Practices:\n1. Take 15 minutes a day exclusively for yourself to relax or meditate.\n2. Deep breathing exercises can quickly lower heart rate and anxiety.\n3. Do not hesitate to share your feelings with trusted family members or friends.\n4. Seek professional counseling if feelings of sadness or anxiety persist for more than 2 weeks.',
      contentHi: 'महिलाएं अक्सर घर के कामों और नौकरी के दोहरे बोझ को उठाती हैं, जिससे तनाव का स्तर बढ़ जाता है। मानसिक स्वास्थ्य उतना ही महत्वपूर्ण है जितना कि शारीरिक स्वास्थ्य।\n\nतनाव दूर करने के अभ्यास:\n1. विश्राम या ध्यान के लिए दिन में 15 मिनट विशेष रूप से अपने लिए निकालें।\n2. गहरी सांस लेने के व्यायाम हृदय गति और चिंता को जल्दी से कम कर सकते हैं।\n3. विश्वसनीय परिवार के सदस्यों या दोस्तों के साथ अपनी भावनाओं को साझा करने में संकोच न करें।\n4. यदि उदासी या चिंता 2 सप्ताह से अधिक समय तक बनी रहे तो पेशेवर मदद लें।',
    }
  ];

  // ─── Products (safe upsert — avoids FK cascade issues) ─────────────────────

  await prisma.product.upsert({
    where: { id: 'prod-1' },
    update: { imageUrl: 'http://192.168.29.169:3000/public/images/saree.png' },
    create: {
      id: 'prod-1', sellerId: marketplaceSeller.id,
      nameEn: 'Hand Embroidered Saree', nameHi: 'हाथ की कढ़ाई वाली साड़ी',
      description: 'A beautiful hand embroidered Indian saree with intricate floral thread work.',
      price: 1500, stock: 10, category: 'Clothing',
      imageUrl: 'http://192.168.29.169:3000/public/images/saree.png'
    }
  });

  await prisma.product.upsert({
    where: { id: 'prod-2' },
    update: { imageUrl: 'http://192.168.29.169:3000/public/images/pickle.png' },
    create: {
      id: 'prod-2', sellerId: marketplaceSeller.id,
      nameEn: 'Homemade Mango Pickle', nameHi: 'घर का बना आम का अचार',
      description: 'Traditional homemade Indian mango pickle. Sweet, spicy, and tangy.',
      price: 250, stock: 50, category: 'Food',
      imageUrl: 'http://192.168.29.169:3000/public/images/pickle.png'
    }
  });

  await prisma.product.upsert({
    where: { id: 'prod-3' },
    update: { imageUrl: 'http://192.168.29.169:3000/public/images/bag.png' },
    create: {
      id: 'prod-3', sellerId: marketplaceSeller.id,
      nameEn: 'Eco-Friendly Jute Bag', nameHi: 'इको-फ्रेंडली जूट बैग',
      description: 'A stylish handmade eco-friendly jute tote bag with colorful tribal patterns.',
      price: 450, stock: 25, category: 'Accessories',
      imageUrl: 'http://192.168.29.169:3000/public/images/bag.png'
    }
  });

  console.log('✅ Products upserted with updated image URLs');

  console.log('✅ Production seed complete (9 Courses, Quizzes, Schemes, Health, Products)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
