const fs = require('fs');
const path = require('path');

const content = \`import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const hashedPin = await bcrypt.hash('1234', 10);

  console.log("Seeding started...");

  // 1. Core Users
  const admin = await prisma.user.upsert({
    where: { email: "admin@sakhi.com" },
    update: { role: "ADMIN" },
    create: {
      email: "admin@sakhi.com",
      pin: hashedPin,
      role: "ADMIN",
      profile: {
        create: {
          fullName: "Sakhi Admin",
          language: "en",
          city: "Mumbai",
          state: "Maharashtra",
        },
      },
    },
  });

  const testingAdmin = await prisma.user.upsert({
    where: { email: "sakhi.app.testing@gmail.com" },
    update: { role: "ADMIN" },
    create: {
      email: "sakhi.app.testing@gmail.com",
      pin: hashedPin,
      role: "ADMIN",
      profile: {
        create: {
          fullName: "Testing Admin",
          language: "en",
          city: "Mumbai",
          state: "Maharashtra",
        },
      },
    },
  });

  const normalUser = await prisma.user.upsert({
    where: { email: "user@sakhi.com" },
    update: {},
    create: {
      email: "user@sakhi.com",
      pin: hashedPin,
      role: "USER",
      profile: {
        create: {
          fullName: "Maya Patil",
          language: "mr",
          city: "Pune",
          state: "Maharashtra",
        },
      },
    },
  });

  const sellerUser = await prisma.user.upsert({
    where: { email: "seller@sakhi.com" },
    update: { role: "SELLER" },
    create: {
      email: "seller@sakhi.com",
      pin: hashedPin,
      role: "SELLER",
      profile: {
        create: {
          fullName: "Sunita Deshpande",
          language: "en",
          city: "Nashik",
          state: "Maharashtra",
        },
      },
      sellerProfile: {
        create: {
          businessName: "Sunita's Creations",
          description: "Handmade tailoring and embroidery products",
          category: "Handicrafts",
          status: "APPROVED"
        }
      }
    },
    include: { sellerProfile: true }
  });

  // 2. Skill Categories
  const skillCats = [
    { id: 'cat-tailoring', nameEn: "Tailoring & Embroidery", nameHi: "सिलाई और कढ़ाई", nameMr: "शिवणकाम आणि भरतकाम", img: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156835/17_cuimio.png" },
    { id: 'cat-digital', nameEn: "Digital Skills", nameHi: "डिजिटल कौशल", nameMr: "डिजिटल कौशल्ये", img: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156834/9_d4moxp.png" },
    { id: 'cat-health', nameEn: "Health & Wellness", nameHi: "स्वास्थ्य और कल्याण", nameMr: "सौंदर्य आणि आरोग्य", img: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156834/15_pnk0xq.png" },
    { id: 'cat-food', nameEn: "Food Processing", nameHi: "खाद्य प्रसंस्करण", nameMr: "अन्न प्रक्रिया", img: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156831/12_jedy6x.png" },
    { id: 'cat-business', nameEn: "Business Skills", nameHi: "व्यावसायिक कौशल", nameMr: "व्यावसायिक कौशल्ये", img: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156834/9_d4moxp.png" }
  ];

  for (const cat of skillCats) {
    await prisma.skillCategory.upsert({
      where: { id: cat.id },
      update: { nameEn: cat.nameEn, nameHi: cat.nameHi, nameMr: cat.nameMr, imageUrl: cat.img },
      create: { id: cat.id, nameEn: cat.nameEn, nameHi: cat.nameHi, nameMr: cat.nameMr, imageUrl: cat.img }
    });
  }

  // 3. Courses
  const courses = [
    // Tailoring & Embroidery
    {
      id: "c-embroidery",
      categoryId: "cat-tailoring",
      titleEn: "Basic Hand Embroidery",
      titleHi: "हाथ की कढ़ाई",
      titleMr: "हस्त भरतकाम",
      descriptionEn: "Master the fundamentals of hand embroidery and traditional patterns.",
      descriptionHi: "हाथ की कढ़ाई और पारंपरिक पैटर्न की बुनियादी बातों में महारत हासिल करें।",
      descriptionMr: "हस्त भरतकाम आणि पारंपारिक नमुन्यांच्या मूलभूत गोष्टींवर प्रभुत्व मिळवा.",
      videoUrl: "https://res.cloudinary.com/dp7tueruu/video/upload/v1776160486/basic_hand_embroidery_chacdv.mp4",
      thumbnailUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156833/14_eetmov.png"
    },
    {
      id: "c-tailoring-adv",
      categoryId: "cat-tailoring",
      titleEn: "Advanced Machine Tailoring",
      titleHi: "उन्नत मशीन सिलाई",
      titleMr: "प्रगत मशीन शिवणकाम",
      descriptionEn: "Learn professional tailoring techniques for complex garments.",
      descriptionHi: "जटिल कपड़ों के लिए पेशेवर सिलाई तकनीक सीखें।",
      descriptionMr: "जटिल कपड्यांसाठी व्यावसायिक शिवणकाम तंत्र शिका.",
      videoUrl: "https://res.cloudinary.com/dp7tueruu/video/upload/v1776159462/Class_1-_Essential_Sewing_tools_%E0%A4%B8%E0%A4%BF%E0%A4%B2%E0%A4%BE%E0%A4%88_%E0%A4%95%E0%A5%87_%E0%A4%B2%E0%A4%BF%E0%A4%8F_%E0%A4%9C%E0%A4%B0%E0%A5%82%E0%A4%B0%E0%A5%80_%E0%A4%B8%E0%A4%BE%E0%A4%AE%E0%A4%BE%E0%A4%A8_English_Subtitles_Stitch_By_Stitch_c1uide.mp4",
      thumbnailUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156833/13_vnwih7.png"
    },
    // Food Processing
    {
      id: "c-pickle",
      categoryId: "cat-food",
      titleEn: "Commercial Pickle Making",
      titleHi: "व्यावसायिक अचार बनाना",
      titleMr: "व्यावसायिक लोणचे तयार करणे",
      descriptionEn: "Start your own food business with authentic pickle recipes.",
      descriptionHi: "प्रामाणिक अचार व्यंजनों के साथ अपना खुद का खाद्य व्यवसाय शुरू करें।",
      descriptionMr: "अस्सल लोणच्याच्या रेसिपीसह तुमचा स्वतःचा खाद्य व्यवसाय सुरू करा.",
      videoUrl: "https://res.cloudinary.com/dp7tueruu/video/upload/v1776159440/%E0%A4%86%E0%A4%AE_%E0%A4%95%E0%A4%BE_%E0%A4%85%E0%A4%9A%E0%A4%BE%E0%A4%B0_%E0%A4%87%E0%A4%B8_%E0%A4%A4%E0%A4%B0%E0%A5%80%E0%A4%95%E0%A5%87_%E0%A4%B8%E0%A5%87_%E0%A4%AC%E0%A4%A8%E0%A4%BE%E0%A4%8F%E0%A4%82%E0%A4%97%E0%A5%87_%E0%A4%A4%E0%A5%8B_%E0%A4%B8%E0%A4%BE%E0%A4%B2%E0%A5%8B%E0%A4%82_%E0%A4%A4%E0%A4%95_%E0%A4%96%E0%A4%BE%E0%A4%8F%E0%A4%82%E0%A4%97%E0%A5%87_%E0%A4%96%E0%A4%B0%E0%A4%BE%E0%A4%AC_%E0%A4%A8%E0%A4%B9%E0%A5%80%E0%A4%82_%E0%A4%B9%E0%A5%8B%E0%A4%82%E0%A4%97%E0%A5%87_Aam_ka_Achar_Pickle_Recipe_o9tqyk.mp4",
      thumbnailUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156831/12_jedy6x.png"
    },
    // Digital Skills
    {
      id: "c-smartphones",
      categoryId: "cat-digital",
      titleEn: "Smartphones for Beginners",
      titleHi: "शुरुआती लोगों के लिए स्मार्टफोन",
      titleMr: "नवशिक्यांसाठी स्मार्टफोन",
      descriptionEn: "Learn how to use an Android phone efficiently.",
      descriptionHi: "एंड्रॉइड फोन का कुशलतापूर्वक उपयोग करना सीखें।",
      descriptionMr: "अँड्रॉइड फोन कार्यक्षमतेने कसा वापरायचा ते शिका.",
      videoUrl: "https://res.cloudinary.com/dp7tueruu/video/upload/v1776159445/Learn_How_to_Operate_Your_1st_Android_Smartphone_Tech_Tak_rx9lwl.mp4",
      thumbnailUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156834/16_eehzqd.png"
    },
    {
      id: "c-whatsapp",
      categoryId: "cat-digital",
      titleEn: "WhatsApp for Small Business",
      titleHi: "व्यापार के लिए व्हाट्सएप",
      titleMr: "व्यवसायासाठी व्हॉट्सॲप",
      descriptionEn: "Grow your business using WhatsApp Business features.",
      descriptionHi: "व्हाट्सएप बिजनेस सुविधाओं का उपयोग करके अपना व्यवसाय बढ़ाएं।",
      descriptionMr: "व्हॉट्सॲप बिझनेस फीचर्स वापरून तुमचा व्यवसाय वाढवा.",
      videoUrl: "https://res.cloudinary.com/dp7tueruu/video/upload/v1776159421/How_To_Use_WhatsApp_Business_App_For_Sales_Growth_btsaqq.mp4",
      thumbnailUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156834/11_xiuygq.png"
    },
    {
      id: "c-banking",
      categoryId: "cat-digital",
      titleEn: "Safe Online Banking & UPI",
      titleHi: "सुरक्षित ऑनलाइन बैंकिंग और यूपीआई",
      titleMr: "सुरक्षित ऑनलाइन बँकिंग आणि UPI",
      descriptionEn: "Secure your transactions and learn digital payments.",
      descriptionHi: "अपने लेनदेन को सुरक्षित करें और डिजिटल भुगतान सीखें।",
      descriptionMr: "तुमचे व्यवहार सुरक्षित करा आणि डिजिटल पेमेंट शिका.",
      videoUrl: "https://res.cloudinary.com/dp7tueruu/video/upload/v1776159377/How_UPI_Payment_Works_Benefits_of_UPI_Hindi_ttsawj.mp4",
      thumbnailUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156834/9_d4moxp.png"
    },
    // Health & Wellness
    {
      id: "c-nutrition",
      categoryId: "cat-health",
      titleEn: "Family Nutrition & Meals",
      titleHi: "परिवार का पोषण और भोजन",
      titleMr: "कुटुंबाचे पोषण आणि आहार",
      descriptionEn: "Balanced diet plans for all family members.",
      descriptionHi: "परिवार के सभी सदस्यों के लिए संतुलित आहार योजना।",
      descriptionMr: "कुटुंबातील सर्व सदस्यांसाठी संतुलित आहार योजना.",
      videoUrl: "https://res.cloudinary.com/dp7tueruu/video/upload/v1776159429/What_is_Nutrition_and_its_importance_in_Hindi_Nutrition_%E0%A4%95%E0%A5%8D%E0%A4%AF%E0%A4%BE_%E0%A4%B9%E0%A5%8B%E0%A4%A4%E0%A4%BE_%E0%A4%B9%E0%A5%88_%E0%A4%94%E0%A4%B0_%E0%A4%9C%E0%A4%BC%E0%A4%B0%E0%A5%82%E0%A4%B0%E0%A5%80_%E0%A4%95%E0%A5%8D%E0%A4%AF%E0%A5%8B%E0%A4%82_%E0%A4%B9%E0%A5%88_ziihff.mp4",
      thumbnailUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156834/5_y614z3.png"
    },
    {
      id: "c-firstaid",
      categoryId: "cat-health",
      titleEn: "Basic Home First Aid",
      titleHi: "घर पर बुनियादी प्राथमिक उपचार",
      titleMr: "घरी मूलभूत प्रथमोपचार",
      descriptionEn: "Essential first aid skills for every household.",
      descriptionHi: "हर घर के लिए आवश्यक प्राथमिक चिकित्सा कौशल।",
      descriptionMr: "प्रत्येक घरासाठी आवश्यक प्रथमोपचार कौशल्ये.",
      videoUrl: "https://res.cloudinary.com/dp7tueruu/video/upload/v1776159431/Introduction_to_First_Aid_Hindi_I_%E0%A4%AB%E0%A4%B0%E0%A5%8D%E0%A4%B8%E0%A5%8D%E0%A4%9F_%E0%A4%8F%E0%A4%A1_%E0%A4%B8%E0%A5%87_%E0%A4%AA%E0%A4%B0%E0%A4%BF%E0%A4%9A%E0%A4%AF_h6tnfm.mp4",
      thumbnailUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156833/7_yzqdp0.png"
    },
    {
      id: "c-maternal",
      categoryId: "cat-health",
      titleEn: "Maternal & Child Health",
      titleHi: "माता और बाल स्वास्थ्य",
      titleMr: "माता आणि बाल आरोग्य",
      descriptionEn: "Comprehensive guide for mothers and childcare.",
      descriptionHi: "माताओं और बच्चों की देखभाल के लिए व्यापक मार्गदर्शिका।",
      descriptionMr: "माता आणि बाल संगोपनासाठी सर्वसमावेशक मार्गदर्शक.",
      videoUrl: "https://res.cloudinary.com/dp7tueruu/video/upload/v1776159408/Breastfeeding_Hindi_n6egza.mp4",
      thumbnailUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156833/8_frejpd.png"
    }
  ];

  for (const c of courses) {
    await prisma.course.upsert({
      where: { id: c.id },
      update: c,
      create: c
    });
    
    // Add a basic lesson for each course
    const lessonId = 'l-' + c.id + '-1';
    await prisma.lesson.upsert({
      where: { id: lessonId },
      update: {},
      create: {
        id: lessonId,
        courseId: c.id,
        titleEn: "Introduction to " + c.titleEn,
        titleHi: "परिचय: " + c.titleHi,
        titleMr: "ओळख: " + c.titleMr,
        contentEn: "Welcome to this course! This lesson covers the basic tools and materials you will need.",
        order: 1,
        videoUrl: c.videoUrl
      }
    });
  }

  // 4. Schemes
  const schemes = [
    {
      titleEn: "Pradhan Mantri Matru Vandana Yojana",
      titleHi: "प्रधानमंत्री मातृ वंदना योजना",
      titleMr: "प्रधानमंत्री मातृ वंदना योजना",
      descriptionEn: "Financial support for pregnant and lactating mothers for the first living child of the family.",
      descriptionHi: "गर्भवती और स्तनपान कराने वाली माताओं के लिए वित्तीय सहायता।",
      descriptionMr: "गर्भवती आणि स्तनपान देणाऱ्या मातांसाठी आर्थिक मदत.",
      category: "Health",
      link: "https://wcd.nic.in/schemes/pradhan-mantri-vandana-yojana",
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156833/8_frejpd.png"
    },
    {
      titleEn: "Sukanya Samriddhi Yojana",
      titleHi: "सुकन्या समृद्धि योजना",
      titleMr: "सुकन्या समृद्धी योजना",
      descriptionEn: "Small deposit scheme for the girl child to build a fund for her education and marriage.",
      descriptionHi: "बेटी की शिक्षा और शादी के लिए बचत योजना।",
      descriptionMr: "मुलीच्या शिक्षणासाठी आणि लग्नासाठी बचत योजना.",
      category: "Finance",
      link: "https://www.indiapost.gov.in/",
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156835/17_cuimio.png"
    }
  ];

  for (const s of schemes) {
    await prisma.scheme.upsert({
      where: { titleEn: s.titleEn },
      update: s,
      create: s
    });
  }

  // 5. Health Categories
  const healthCats = [
    { nameEn: "Women's Health", nameHi: "महिला स्वास्थ्य", nameMr: "महिलांचे आरोग्य", img: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156833/6_ulwzio.png" },
    { nameEn: "Menstrual Hygiene", nameHi: "मासिक धर्म स्वच्छता", nameMr: "मासिक पाळी स्वच्छता", img: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156833/6_ulwzio.png" },
    { nameEn: "Maternal & Child Care", nameHi: "मातृ और शिशु देखभाल", nameMr: "माता आणि बाल संगोपन", img: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156833/8_frejpd.png" },
    { nameEn: "Hygiene & Sanitation", nameHi: "स्वच्छता और सफाई", nameMr: "स्वच्छता आणि आरोग्य", img: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156833/7_yzqdp0.png" },
    { nameEn: "Mental Well-being", nameHi: "मानसिक कल्याण", nameMr: "मानसिक आरोग्य", img: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156834/15_pnk0xq.png" }
  ];

  const dbHealthCats: any = {};
  for (const cat of healthCats) {
    dbHealthCats[cat.nameEn] = await prisma.healthCategory.upsert({
      where: { nameEn: cat.nameEn },
      update: { nameMr: cat.nameMr, imageUrl: cat.img },
      create: { nameEn: cat.nameEn, nameHi: cat.nameHi, nameMr: cat.nameMr, imageUrl: cat.img }
    });
  }

  // 6. Health Articles
  const articles = [
    {
      titleEn: "Menstrual Hygiene Guide",
      titleHi: "मासिक धर्म स्वच्छता गाइड",
      titleMr: "मासिक पाळी स्वच्छता मार्गदर्शक",
      descriptionEn: "Essential practices for safe and sustainable menstrual health.",
      descriptionHi: "सुरक्षित और टिकाऊ मासिक धर्म स्वास्थ्य के लिए आवश्यक अभ्यास।",
      descriptionMr: "सुरक्षित आणि शाश्वत मासिक पाळीच्या आरोग्यासाठी आवश्यक पद्धती.",
      contentEn: "Proper ways to dispose sanitary products to protect hygiene and the environment. Menstrual hygiene is a vital part of women's health.",
      contentHi: "स्वच्छता और पर्यावरण की रक्षा के लिए सैनिटरी उत्पादों के निपटान के उचित तरीके।",
      contentMr: "स्वच्छता आणि पर्यावरणाचे रक्षण करण्यासाठी सॅनिटरी पॅडची विल्हेवाट लावण्याचे योग्य मार्ग.",
      categoryId: dbHealthCats["Menstrual Hygiene"].id,
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156833/6_ulwzio.png",
      link: "https://www.unicef.org/wash/menstrual-hygiene"
    },
    {
      titleEn: "Anemia & Iron-Rich Foods",
      titleHi: "एनीमिया और आयरन युक्त खाद्य पदार्थ",
      titleMr: "ॲनिमिया आणि लोहयुक्त पदार्थ",
      descriptionEn: "Understand how to prevent anemia with simple dietary changes.",
      descriptionHi: "सरल आहार परिवर्तनों के साथ एनीमिया को रोकने का तरीका जानें।",
      descriptionMr: "सोप्या आहार बदलांसह ॲनिमिया कसा टाळावा हे समजून घ्या.",
      contentEn: "Learn about iron-rich foods like spinach and jaggery to prevent anemia.",
      contentHi: "एनीमिया से बचाव के लिए पालक और गुड़ जैसे आयरन युक्त खाद्य पदार्थों के बारे में जानें।",
      contentMr: "ॲनिमिया टाळण्यासाठी पालक आणि गूळ यांसारख्या लोहयुक्त पदार्थांबद्दल जाणून घ्या.",
      categoryId: dbHealthCats["Women's Health"].id,
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156834/5_y614z3.png",
      link: "https://www.who.int/news-room/fact-sheets/detail/anaemia"
    },
    {
      titleEn: "Stress & Mental Well-being",
      titleHi: "तनाव और मानसिक कल्याण",
      titleMr: "तणाव आणि मानसिक आरोग्य",
      descriptionEn: "Tips to manage daily stress and maintain mental peace.",
      descriptionHi: "दैनिक तनाव को प्रबंधित करने और मानसिक शांति बनाए रखने के लिए सुझाव।",
      descriptionMr: "दैनंदिन तणाव व्यवस्थापित करण्यासाठी आणि मानसिक शांती राखण्यासाठी टिपा.",
      contentEn: "Daily meditation and proper sleep can significantly reduce stress levels.",
      contentHi: "दैनिक ध्यान और उचित नींद तनाव के स्तर को काफी कम कर सकती है।",
      contentMr: "दैनंदिन ध्यान आणि योग्य झोप तणावाचे प्रमाण लक्षणीयरीत्या कमी करू शकते.",
      categoryId: dbHealthCats["Mental Well-being"].id,
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156831/3_myeirc.png",
      link: "https://www.who.int/news-room/fact-sheets/detail/mental-health-strengthening-our-response"
    }
  ];

  for (const art of articles) {
    await prisma.healthArticle.upsert({
      where: { titleEn: art.titleEn },
      update: art,
      create: art
    });
  }

  // 7. Products
  const products = [
    {
      nameEn: "Hand Embroidered Saree",
      nameHi: "हाथ से बनी साड़ी",
      nameMr: "हाताने बनवलेली साडी",
      price: 1500,
      descriptionEn: "Beautiful hand embroidered saree with traditional patterns.",
      category: "Clothing",
      stock: 5,
      sellerId: sellerUser.sellerProfile!.id,
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156832/4_ufr7p8.png"
    },
    {
      nameEn: "Homemade Mango Pickle",
      nameHi: "घर का बना आम का अचार",
      nameMr: "घरी बनवलेले आंब्याचे लोणचे",
      price: 150,
      descriptionEn: "Authentic homemade mango pickle without preservatives.",
      category: "Food",
      stock: 20,
      sellerId: sellerUser.sellerProfile!.id,
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156831/2_kujzoq.png"
    },
    {
      nameEn: "Eco-Friendly Jute Bag",
      nameHi: "पर्यावरण के अनुकूल जूट का थैला",
      nameMr: "पर्यावरणपूरक ज्यूट बॅग",
      price: 250,
      descriptionEn: "Durable and stylish jute bag for daily use.",
      category: "Bags",
      stock: 50,
      sellerId: sellerUser.sellerProfile!.id,
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156832/1_dye9xv.png"
    }
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { nameEn: p.nameEn },
      update: p,
      create: p
    });
  }

  // 8. User Progress
  console.log("Seeding user progress...");
  await prisma.userCourseProgress.upsert({
    where: { userId_courseId: { userId: normalUser.id, courseId: "c-embroidery" } },
    update: { progress: 1.0, isCompleted: true },
    create: { userId: normalUser.id, courseId: "c-embroidery", progress: 1.0, isCompleted: true }
  });

  console.log("✅ Seed complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
\`;

fs.writeFileSync(path.join(__dirname, 'prisma/seed.ts'), content, 'utf8');
console.log('Seed file written successfully with full course list and assets');
