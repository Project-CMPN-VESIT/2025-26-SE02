import { PrismaClient, Role } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting production seed...");

  // ── Cleanup (order matters: children first) ──────────────────────────
  await prisma.lessonProgress.deleteMany({});
  await prisma.userCourseProgress.deleteMany({});
  await prisma.certificate.deleteMany({});
  await prisma.quiz.deleteMany({});
  await prisma.lesson.deleteMany({});
  await prisma.course.deleteMany({});
  await prisma.skillCategory.deleteMany({});
  await prisma.healthArticle.deleteMany({});
  await prisma.healthCategory.deleteMany({});
  await prisma.scheme.deleteMany({});
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.like.deleteMany({});
  await prisma.comment.deleteMany({});
  await prisma.post.deleteMany({});
  // Keep users — they have Firebase auth links

  // ── 1. Users ─────────────────────────────────────────────────────────
  const adminUser = await prisma.user.upsert({
    where: { email: 'sakhi.app.testing@gmail.com' },
    update: { role: Role.ADMIN },
    create: {
      email: 'sakhi.app.testing@gmail.com',
      pin: '1234',
      role: Role.ADMIN,
      profile: {
        create: {
          fullName: 'Sakhi Admin',
        }
      }
    }
  });

  const sellerUser = await prisma.user.upsert({
    where: { email: 'seller@sakhi.com' },
    update: { role: Role.SELLER },
    create: {
      email: 'seller@sakhi.com',
      pin: '1234',
      role: Role.SELLER,
      profile: {
        create: {
          fullName: 'Anita Tailor',
        }
      },
      sellerProfile: {
        create: {
          businessName: 'Anita Creations',
          description: 'Handmade products and tailoring services',
          category: 'Tailoring',
          status: 'APPROVED'
        }
      }
    },
    include: { sellerProfile: true }
  });

  const normalUser = await prisma.user.upsert({
    where: { email: 'user@sakhi.com' },
    update: { role: Role.USER },
    create: {
      email: 'user@sakhi.com',
      pin: '1234',
      role: Role.USER,
      profile: {
        create: {
          fullName: 'Sunita Patil',
        }
      }
    }
  });

  // ── 2. Skill Categories & Courses ────────────────────────────────────
  const tailoring = await prisma.skillCategory.create({
    data: {
      nameEn: "Tailoring", nameHi: "सिलाई", nameMr: "शिलाई",
      description: "Learn professional tailoring and dressmaking.",
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156831/13_yos38c.png"
    }
  });

  const cooking = await prisma.skillCategory.create({
    data: {
      nameEn: "Cooking", nameHi: "खाना पकाना", nameMr: "स्वयंपाक",
      description: "Master traditional and modern cooking techniques.",
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156832/5_tbtlyh.png"
    }
  });

  const beauty = await prisma.skillCategory.create({
    data: {
      nameEn: "Beauty", nameHi: "सौंदर्य", nameMr: "सौंदर्य",
      description: "Professional beauty and makeup courses.",
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156833/15_m9b9st.png"
    }
  });

  // Tailoring course with lesson
  await prisma.course.create({
    data: {
      categoryId: tailoring.id,
      titleEn: "Basic Sewing Machine Skills",
      titleHi: "सिलाई मशीन के बुनियादी कौशल",
      titleMr: "शिलाई मशीनची मूलभूत कौशल्ये",
      descriptionEn: "Learn how to operate and maintain a sewing machine.",
      descriptionHi: "सिलाई मशीन चलाना और उसका रखरखाव करना सीखें।",
      descriptionMr: "शिलाई मशीन कशी चालवायची आणि त्याची निगा कशी राखायची ते शिका.",
      thumbnailUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156835/11_zly9nd.png",
      videoUrl: "https://www.youtube.com/watch?v=1",
      lessons: {
        create: [
          {
            titleEn: "Introduction to Sewing", titleHi: "सिलाई का परिचय", titleMr: "शिलाईची ओळख",
            contentEn: "Lesson on basic sewing tools and techniques.",
            contentHi: "बुनियादी सिलाई उपकरणों और तकनीकों पर पाठ।",
            contentMr: "मूलभूत शिलाई साधने आणि तंत्रांवरील धडा.",
            order: 1
          }
        ]
      }
    }
  });

  // Cooking course
  await prisma.course.create({
    data: {
      categoryId: cooking.id,
      titleEn: "Traditional Pickle Making",
      titleHi: "पारंपरिक अचार बनाना",
      titleMr: "पारंपरिक लोणचे बनवणे",
      descriptionEn: "Learn to make traditional pickles for home business.",
      descriptionHi: "घरेलू व्यवसाय के लिए पारंपरिक अचार बनाना सीखें।",
      descriptionMr: "घरगुती व्यवसायासाठी पारंपरिक लोणचे बनवायला शिका.",
      thumbnailUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156831/2_kujzoq.png",
      lessons: {
        create: [
          {
            titleEn: "Choosing Ingredients", titleHi: "सामग्री चुनना", titleMr: "साहित्य निवडणे",
            contentEn: "How to select the best ingredients for pickle making.",
            contentHi: "अचार बनाने के लिए सबसे अच्छी सामग्री कैसे चुनें।",
            contentMr: "लोणच्यासाठी सर्वोत्तम साहित्य कसे निवडावे.",
            order: 1
          }
        ]
      }
    }
  });

  // ── 3. Health Categories & Articles ──────────────────────────────────
  const hygiene = await prisma.healthCategory.create({
    data: { nameEn: "Hygiene", nameHi: "स्वच्छता", nameMr: "स्वच्छता", imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156832/3_idpx6z.png" }
  });

  const nutrition = await prisma.healthCategory.create({
    data: { nameEn: "Nutrition", nameHi: "पोषण", nameMr: "पोषण", imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156832/5_tbtlyh.png" }
  });

  const menstrual = await prisma.healthCategory.create({
    data: { nameEn: "Menstrual Health", nameHi: "मासिक स्वास्थ्य", nameMr: "मासिक आरोग्य", imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156832/4_is648y.png" }
  });

  await prisma.healthArticle.create({
    data: {
      categoryId: menstrual.id,
      titleEn: "Menstrual Hygiene Guide",
      titleHi: "मासिक धर्म स्वच्छता गाइड",
      titleMr: "मासिक पाळी स्वच्छता मार्गदर्शिका",
      contentEn: "1. Change pads every 4-6 hours. 2. Wash hands before and after changing pads. 3. Use clean cotton underwear. 4. Take warm baths for cramp relief.",
      contentHi: "1. हर 4-6 घंटे में पैड बदलें। 2. पैड बदलने से पहले और बाद में हाथ धोएं। 3. साफ सूती अंडरवियर का उपयोग करें। 4. ऐंठन से राहत के लिए गर्म पानी से नहाएं।",
      contentMr: "1. दर 4-6 तासांनी पॅड बदला. 2. पॅड बदलण्यापूर्वी आणि नंतर हात धुवा. 3. स्वच्छ सुती अंतर्वस्त्रे वापरा. 4. पेटदुखीसाठी कोमट पाण्याने आंघोळ करा.",
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156832/4_is648y.png",
      link: "https://www.unicef.org/wash/menstrual-hygiene"
    }
  });

  await prisma.healthArticle.create({
    data: {
      categoryId: nutrition.id,
      titleEn: "Balanced Diet for Women",
      titleHi: "महिलाओं के लिए संतुलित आहार",
      titleMr: "महिलांसाठी संतुलित आहार",
      contentEn: "1. Include iron-rich foods like spinach and lentils. 2. Eat calcium-rich foods for strong bones. 3. Add fruits and vegetables daily. 4. Stay hydrated with at least 8 glasses of water.",
      contentHi: "1. पालक और दाल जैसे आयरन युक्त खाद्य पदार्थ शामिल करें। 2. मजबूत हड्डियों के लिए कैल्शियम युक्त खाद्य पदार्थ खाएं। 3. रोज़ फल और सब्जियां खाएं। 4. कम से कम 8 गिलास पानी पीकर हाइड्रेटेड रहें।",
      contentMr: "1. पालक आणि डाळ यांसारखे लोहयुक्त पदार्थ खा. 2. मजबूत हाडांसाठी कॅल्शियमयुक्त पदार्थ खा. 3. दररोज फळे आणि भाज्या खा. 4. दिवसातून किमान 8 ग्लास पाणी प्या.",
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156832/5_tbtlyh.png",
      link: "https://www.nutrition.org.uk/life-stages/women/"
    }
  });

  await prisma.healthArticle.create({
    data: {
      categoryId: hygiene.id,
      titleEn: "Basic Handwashing Steps",
      titleHi: "हाथ धोने के बुनियादी कदम",
      titleMr: "हात धुण्याच्या मूलभूत पायऱ्या",
      contentEn: "1. Wet hands with clean water. 2. Apply soap and lather well. 3. Scrub for at least 20 seconds. 4. Rinse and dry with clean towel.",
      contentHi: "1. साफ पानी से हाथ गीले करें। 2. साबुन लगाएं और अच्छी तरह झाग बनाएं। 3. कम से कम 20 सेकंड तक रगड़ें। 4. साफ तौलिये से धोएं और सुखाएं।",
      contentMr: "1. स्वच्छ पाण्याने हात ओले करा. 2. साबण लावा आणि चांगला फेस करा. 3. किमान 20 सेकंद घासा. 4. स्वच्छ टॉवेलने पुसा.",
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156832/3_idpx6z.png",
      link: "https://www.cdc.gov/handwashing/when-how-handwashing.html"
    }
  });

  // ── 4. Products ──────────────────────────────────────────────────────
  // Only create if seller profile exists
  const seller = await prisma.marketplaceSeller.findUnique({ where: { userId: sellerUser.id } });
  if (seller) {
    await prisma.product.create({
      data: {
        nameEn: "Handmade Pickle", nameHi: "हाथ से बना अचार", nameMr: "हाताने बनवलेले लोणचे",
        descriptionEn: "Authentic spicy mango pickle made with organic ingredients.",
        descriptionHi: "जैविक सामग्री से बना असली तीखा आम का अचार।",
        descriptionMr: "सेंद्रिय घटकांपासून बनवलेले अस्सल मसालेदार आंब्याचे लोणचे.",
        price: 150, stock: 100, sellerId: seller.id,
        imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156831/2_kujzoq.png"
      }
    });
    await prisma.product.create({
      data: {
        nameEn: "Eco-Friendly Jute Bag", nameHi: "इको-फ्रेंडली जूट बैग", nameMr: "इको-फ्रेंडली जूटची पिशवी",
        descriptionEn: "Strong and sustainable bag for everyday use.",
        descriptionHi: "रोजमर्रा के उपयोग के लिए मजबूत और टिकाऊ बैग।",
        descriptionMr: "दैनंदिन वापरासाठी मजबूत आणि टिकाऊ पिशवी.",
        price: 350, stock: 25, sellerId: seller.id,
        imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156832/1_dye9xv.png"
      }
    });
  }

  // ── 5. Government Schemes (RICH METADATA) ────────────────────────────
  const schemesData = [
    {
      titleEn: "PM Matru Vandana Yojana",
      titleHi: "प्रधानमंत्री मातृ वंदना योजना",
      titleMr: "प्रधानमंत्री मातृ वंदना योजना",
      descriptionEn: "Maternity benefit of ₹5,000 for pregnant women and lactating mothers.",
      descriptionHi: "गर्भवती महिलाओं और स्तनपान कराने वाली माताओं के लिए ₹5,000 का मातृत्व लाभ।",
      descriptionMr: "गर्भवती महिलांना आणि स्तनपान देणाऱ्या मातांना ५,००० रुपयांचा प्रसूती लाभ.",
      category: "Health",
      link: "https://wcd.nic.in/schemes/pradhan-mantri-matru-vandana-yojana",
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156833/8_frejpd.png",
      eligibility: ["First-time pregnant women", "Lactating mothers for first child", "Citizen of India", "Over 19 years old"],
      documents: ["Aadhaar Card", "Bank Passbook", "MCP Card (Mother and Child Protection)"],
      steps: ["Visit your nearest Anganwadi center", "Register the pregnancy within 150 days", "Submit Form 1-A with documents"]
    },
    {
      titleEn: "Ujjwala Yojana 2.0",
      titleHi: "उज्ज्वला योजना 2.0",
      titleMr: "उज्ज्वला योजना २.0",
      descriptionEn: "Free LPG connection for women from BPL households.",
      descriptionHi: "बीपीएल परिवारों की महिलाओं के लिए मुफ्त एलपीजी कनेक्शन।",
      descriptionMr: "बीपीएल कुटुंबातील महिलांना मोफत गॅस सिलेंडर जोडणी.",
      category: "Home",
      link: "https://www.pmuy.gov.in",
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156831/13_yos38c.png",
      eligibility: ["Woman applicant above 18 years", "Must belong to BPL household", "No other LPG connection in same household"],
      documents: ["BPL Ration Card", "Aadhaar Card", "Bank Account Details", "Recent Passport Photo"],
      steps: ["Apply online or at nearest LPG distributor", "Fill KYC form and attach documents", "Verification by distributor"]
    },
    {
      titleEn: "NRLM / SHG Formation",
      titleHi: "राष्ट्रीय ग्रामीण आजीविका मिशन / SHG",
      titleMr: "राष्ट्रीय ग्रामीण उपजीविका अभियान / SHG",
      descriptionEn: "Form self-help groups, access credit linkage and government subsidies.",
      descriptionHi: "स्व-सहायता समूह बनाएं, ऋण लिंकेज और सरकारी सब्सिडी प्राप्त करें।",
      descriptionMr: "स्वयं-सहायता गट तयार करा, कर्ज जोडणी आणि सरकारी अनुदानाचा लाभ घ्या.",
      category: "Business",
      link: "https://aajeevika.gov.in",
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156835/17_cuimio.png",
      eligibility: ["Available for rural women", "Minimum 10 members for SHG", "Active savings bank account"],
      documents: ["Aadhaar cards of members", "SHG Resolution copy", "Photograph of members"],
      steps: ["Contact local NRLM coordinator", "Establish group bylaws", "Open SHG bank account"]
    },
    {
      titleEn: "Janani Suraksha Yojana (JSY)",
      titleHi: "जननी सुरक्षा योजना",
      titleMr: "जननी सुरक्षा योजना (JSY)",
      descriptionEn: "Cash assistance of ₹1,400 (rural) for institutional delivery.",
      descriptionHi: "सरकारी अस्पताल में प्रसव के लिए ₹1,400 (ग्रामीण) नकद सहायता।",
      descriptionMr: "शासकीय रुग्णालयात प्रसूतीसाठी ₹१,४०० (ग्रामीण) रोख मदत.",
      category: "Health",
      link: "https://nhm.gov.in",
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156833/8_frejpd.png",
      eligibility: ["BPL pregnant women", "SC/ST pregnant women", "Delivery in Govt health facility"],
      documents: ["MCP card", "BPL Certificate", "Aadhaar Card", "Bank details for cash transfer"],
      steps: ["Register at Govt hospital during early pregnancy", "Keep MCP card updated", "Cash is disbursed post-delivery"]
    },
    {
      titleEn: "PM Kaushal Vikas Yojana (PMKVY)",
      titleHi: "प्रधानमंत्री कौशल विकास योजना",
      titleMr: "पंतप्रधान कौशल्य विकास योजना (PMKVY)",
      descriptionEn: "Free skill training and certification with ₹8,000 reward on completion.",
      descriptionHi: "मुफ्त कौशल प्रशिक्षण और पूर्णता पर ₹8,000 पुरस्कार के साथ प्रमाणपत्र।",
      descriptionMr: "विनामूल्य कौशल्य प्रशिक्षण आणि यशस्वी पूर्णतेवर ₹८,००० बक्षीस.",
      category: "Education",
      link: "https://pmkvyofficial.org",
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156834/9_d4moxp.png",
      eligibility: ["Indian Citizen", "Unemployed youth or school/college dropouts", "Aadhar linked bank account"],
      documents: ["Aadhaar Card", "Education certificates", "Passport size photos"],
      steps: ["Enroll at a certified training center", "Complete the training hours", "Pass the certification exam"]
    },
    {
      titleEn: "PM Jan Dhan Yojana",
      titleHi: "प्रधानमंत्री जन धन योजना",
      titleMr: "पंतप्रधान जन धन योजना",
      descriptionEn: "Zero balance bank account with ₹10,000 overdraft and ₹2 lakh accident insurance.",
      descriptionHi: "शून्य बैलेंस बैंक खाता, ₹10,000 ओवरड्राफ्ट और ₹2 लाख दुर्घटना बीमा।",
      descriptionMr: "शून्य शिल्लक बँक खाते आणि ₹१०,००० ओव्हरड्राफ्ट सुविधा.",
      category: "Finance",
      link: "https://pmjdy.gov.in",
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156834/9_d4moxp.png",
      eligibility: ["Indian Citizen", "Anyone above 10 years can open"],
      documents: ["Aadhaar Card", "PAN card (optional)", "Ration card (for address proof)"],
      steps: ["Visit any bank branch", "Fill the PMJDY account opening form", "Complete the E-KYC"]
    }
  ];

  for (const s of schemesData) {
    await prisma.scheme.create({ data: s });
  }

  // ── 6. Community Posts & Comments ────────────────────────────────────
  await prisma.post.create({
    data: {
      userId: normalUser.id,
      content: "I started my tailoring shop from home and now I earn good income every month! Thank you Sakhi app!",
      comments: {
        create: [
          { userId: adminUser.id, content: "So inspiring, Sunita!" },
          { userId: sellerUser.id, content: "Can you share your shop location?" }
        ]
      }
    }
  });

  await prisma.post.create({
    data: {
      userId: sellerUser.id,
      content: "Can someone tell me how to apply for Mudra Loan?",
    }
  });

  await prisma.post.create({
    data: {
      userId: normalUser.id,
      content: "Always use clean and dry containers for making pickle. This keeps it fresh for a longer time.",
      comments: {
        create: [
          { userId: sellerUser.id, content: "Very useful tip!" }
        ]
      }
    }
  });

  await prisma.post.create({
    data: {
      userId: normalUser.id,
      content: "Learning on Sakhi app I started my beauty parlor! Earned ₹8000 in the first month!",
    }
  });

  await prisma.post.create({
    data: {
      userId: sellerUser.id,
      content: "Is anyone from Nashik? We want to form an SHG group.",
    }
  });

  console.log("✅ Production seed complete with rich metadata!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
