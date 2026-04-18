import { PrismaClient } from '@prisma/client';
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

  // 2. Categories (Skills)
  const craftCat = await prisma.skillCategory.upsert({
    where: { id: 'cat-crafts' },
    update: {
      nameEn: "Handicrafts & Tailoring",
      nameHi: "शिल्प और सिलाई",
      nameMr: "हस्तकला आणि शिवणकाम",
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156835/17_cuimio.png"
    },
    create: {
      id: 'cat-crafts',
      nameEn: "Handicrafts & Tailoring",
      nameHi: "शिल्प और सिलाई",
      nameMr: "हस्तकला आणि शिवणकाम",
      description: "Traditional and modern handmade crafts",
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156835/17_cuimio.png",
    },
  });

  const sewingCat = await prisma.skillCategory.upsert({
    where: { id: 'cat-sewing' },
    update: {
      nameEn: "Sewing & Tailoring",
      nameHi: "सिलाई और सिलाई",
      nameMr: "शिवणकाम आणि टेलरिंग",
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156833/13_vnwih7.png"
    },
    create: {
      id: 'cat-sewing',
      nameEn: "Sewing & Tailoring",
      nameHi: "सिलाई और सिलाई",
      nameMr: "शिवणकाम आणि टेलरिंग",
      description: "Professional tailoring techniques",
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156833/13_vnwih7.png",
    },
  });

  const digitalCat = await prisma.skillCategory.upsert({
    where: { id: 'cat-digital' },
    update: {
      nameEn: "Digital Literacy",
      nameHi: "डिजिटल साक्षरता",
      nameMr: "डिजिटल साक्षरता",
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156834/9_d4moxp.png"
    },
    create: {
      id: 'cat-digital',
      nameEn: "Digital Literacy",
      nameHi: "डिजिटल साक्षरता",
      nameMr: "डिजिटल साक्षरता",
      description: "Essential technology skills for the modern world",
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156834/9_d4moxp.png",
    },
  });

  const healthWellnessCat = await prisma.skillCategory.upsert({
    where: { id: 'cat-health' },
    update: {
      nameEn: "Health & Wellness",
      nameHi: "स्वास्थ्य और कल्याण",
      nameMr: "आरोग्य आणि कल्याण",
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156834/15_pnk0xq.png"
    },
    create: {
      id: 'cat-health',
      nameEn: "Health & Wellness",
      nameHi: "स्वास्थ्य और कल्याण",
      nameMr: "आरोग्य आणि कल्याण",
      description: "Vital family health and hygiene skills",
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156834/15_pnk0xq.png",
    },
  });

  // Helper functions
  const createCourse = async (id: string, catId: string, titleEn: string, titleHi: string, titleMr: string, thumb: string, video: string) => {
    return await prisma.course.upsert({
      where: { id },
      update: {
        categoryId: catId,
        titleEn,
        titleHi,
        titleMr,
        thumbnailUrl: thumb,
        videoUrl: video,
        descriptionEn: `Learn everything about ${titleEn}`,
        descriptionHi: `${titleHi} के बारे में सब कुछ जानें`,
        descriptionMr: `${titleMr} बद्दल सर्वकाही जाणून घ्या`,
      },
      create: {
        id,
        categoryId: catId,
        titleEn,
        titleHi,
        titleMr,
        descriptionEn: `Learn everything about ${titleEn}`,
        descriptionHi: `${titleHi} के बारे में सब कुछ जानें`,
        descriptionMr: `${titleMr} बद्दल सर्वकाही जाणून घ्या`,
        thumbnailUrl: thumb,
        videoUrl: video,
      },
    });
  };

  const createLesson = async (id: string, courseId: string, titleEn: string, titleHi: string, titleMr: string, video: string, order: number, questions: any[] = []) => {
    return await prisma.lesson.upsert({
      where: { id },
      update: {
        titleEn,
        titleHi,
        titleMr,
        videoUrl: video,
        order,
        quiz: {
          upsert: {
            create: { questions, passingScore: 70 },
            update: { questions }
          }
        }
      },
      create: {
        id,
        courseId,
        titleEn,
        titleHi,
        titleMr,
        contentEn: `Instruction for ${titleEn}`,
        contentHi: `${titleHi} के लिए निर्देश`,
        contentMr: `${titleMr} साठी सूचना`,
        videoUrl: video,
        order,
        quiz: {
          create: {
            questions: questions.length > 0 ? questions : [
              { question: "Did you understand the lesson?", options: ["Yes", "No", "Maybe"], correctAnswer: "Yes" }
            ],
            passingScore: 70
          }
        }
      },
    });
  };

  // --- 3. Courses ---

  // Sewing & Embroidery
  await createCourse("c1", sewingCat.id, "Basic Hand Embroidery", "हाथ की कढ़ाई", "साधी हात भरतकाम", "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156833/14_eetmov.png", "https://res.cloudinary.com/dp7tueruu/video/upload/v1776160486/basic_hand_embroidery_chacdv.mp4");
  await createLesson("l1", "c1", "Introduction to Embroidery Tools", "कढ़ाई उपकरणों का परिचय", "भरतकाम साधनांची ओळख", "https://res.cloudinary.com/dp7tueruu/video/upload/v1776160486/basic_hand_embroidery_chacdv.mp4", 1, [
    { question: "Which tool is used to hold the fabric tight while embroidering?", options: ["Measuring Tape", "Embroidery Hoop", "Safety Pin"], correctAnswer: "Embroidery Hoop" },
    { question: "Which needle is usually used for basic embroidery?", options: ["Crewel Needle", "Machine Needle", "Leather Needle"], correctAnswer: "Crewel Needle" }
  ]);

  await createCourse("c2", sewingCat.id, "Advanced Machine Tailoring", "उन्नत मशीन सिलाई", "प्रगत मशीन शिलाई", "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156833/13_vnwih7.png", "https://res.cloudinary.com/dp7tueruu/video/upload/v1776159462/Class_1-_Essential_Sewing_tools_%E0%A4%B8%E0%A4%BF%E0%A4%B2%E0%A4%BE%E0%A4%88_%E0%A4%95%E0%A5%87_%E0%A4%B2%E0%A4%BF%E0%A4%8F_%E0%A4%9C%E0%A4%B0%E0%A5%82%E0%A4%B0%E0%A5%80_%E0%A4%B8%E0%A4%BE%E0%A4%AE%E0%A4%BE%E0%A4%A8_English_Subtitles_Stitch_By_Stitch_c1uide.mp4");
  await createLesson("l2", "c2", "Essential Sewing Tools", "जरूरी सिलाई सामान", "आवश्यक शिलाई साधने", "https://res.cloudinary.com/dp7tueruu/video/upload/v1776159462/Class_1-_Essential_Sewing_tools_%E0%A4%B8%E0%A4%BF%E0%A4%B2%E0%A4%BE%E0%A4%88_%E0%A4%95%E0%A5%87_%E0%A4%B2%E0%A4%BF%E0%A4%8F_%E0%A4%9C%E0%A4%B0%E0%A5%82%E0%A4%B0%E0%A5%80_%E0%A4%B8%E0%A4%BE%E0%A4%AE%E0%A4%BE%E0%A4%A8_English_Subtitles_Stitch_By_Stitch_c1uide.mp4", 1, [
    { question: "What is the standard tool used to take body measurements?", options: ["Wooden Ruler", "Measuring Tape", "String"], correctAnswer: "Measuring Tape" },
    { question: "Where should you place the machine when sewing for best comfort?", options: ["On the floor", "On a sturdy table", "On a bed"], correctAnswer: "On a sturdy table" }
  ]);

  // Craft & Business
  await createCourse("c3", craftCat.id, "Commercial Pickle Making", "व्यावसायिक अचार बनाना", "व्यावसायिक लोणचे बनवणे", "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156831/12_jedy6x.png", "https://res.cloudinary.com/dp7tueruu/video/upload/v1776159440/%E0%A4%86%E0%A4%AE_%E0%A4%95%E0%A4%BE_%E0%A4%85%E0%A4%9A%E0%A4%BE%E0%A4%B0_%E0%A4%87%E0%A4%B8_%E0%A4%A4%E0%A4%B0%E0%A5%80%E0%A4%95%E0%A5%87_%E0%A4%B8%E0%A5%87_%E0%A4%AC%E0%A4%A8%E0%A4%BE%E0%A4%8F%E0%A4%82%E0%A4%97%E0%A5%87_%E0%A4%A4%E0%A5%8B_%E0%A4%B8%E0%A4%BE%E0%A4%B2%E0%A5%8B%E0%A4%82_%E0%A4%A4%E0%A4%95_%E0%A4%96%E0%A4%BE%E0%A4%8F%E0%A4%82%E0%A4%97%E0%A5%87_%E0%A4%96%E0%A4%B0%E0%A4%BE%E0%A4%AC_%E0%A4%A8%E0%A4%B9%E0%A5%80%E0%A4%82_%E0%A4%B9%E0%A5%8B%E0%A4%82%E0%A4%97%E0%A5%87_Aam_ka_Achar_Pickle_Recipe_o9tqyk.mp4");
  await createLesson("l3", "c3", "Safe Preservation Techniques", "सुरक्षित संरक्षण तकनीक", "सुरक्षित जतन तंत्र", "https://res.cloudinary.com/dp7tueruu/video/upload/v1776159440/%E0%A4%86%E0%A4%AE_%E0%A4%95%E0%A4%BE_%E0%A4%85%E0%A4%9A%E0%A4%BE%E0%A4%B0_%E0%A4%87%E0%A4%B8_%E0%A4%A4%E0%A4%B0%E0%A5%80%E0%A4%95%E0%A5%87_%E0%A4%B8%E0%A5%87_%E0%A4%AC%E0%A4%A8%E0%A4%BE%E0%A4%8F%E0%A4%82%E0%A4%97%E0%A5%87_%E0%A4%A4%E0%A5%8B_%E0%A4%B8%E0%A4%BE%E0%A4%B2%E0%A5%8B%E0%A4%82_%E0%A4%A4%E0%A4%95_%E0%A4%96%E0%A4%BE%E0%A4%8F%E0%A4%82%E0%A4%97%E0%A5%87_%E0%A4%96%E0%A4%B0%E0%A4%BE%E0%A4%AC_%E0%A4%A8%E0%A4%B9%E0%A5%80%E0%A4%82_%E0%A4%B9%E0%A5%8B%E0%A4%82%E0%A4%97%E0%A5%87_Aam_ka_Achar_Pickle_Recipe_o9tqyk.mp4", 1, [
    { question: "What acts as a natural preservative in Indian pickles?", options: ["Water", "Oil and Salt", "Milk"], correctAnswer: "Oil and Salt" },
    { question: "Why must jars be completely dry before filling with pickle?", options: ["To prevent mold/spoilage", "To make it spicy", "To save space"], correctAnswer: "To prevent mold/spoilage" }
  ]);

  // Digital
  await createCourse("c6", digitalCat.id, "Smartphones for Beginners", "शुरुआती लोगों के लिए स्मार्टफोन", "सुरुवातींसाठी स्मार्टफोन", "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156834/16_eehzqd.png", "https://res.cloudinary.com/dp7tueruu/video/upload/v1776159445/Learn_How_to_Operate_Your_1st_Android_Smartphone_Tech_Tak_rx9lwl.mp4");
  await createLesson("l6", "c6", "Operating your Smartphone", "अपना स्मार्टफोन संचालित करना", "आपला स्मार्टफोन चालवणे", "https://res.cloudinary.com/dp7tueruu/video/upload/v1776159445/Learn_How_to_Operate_Your_1st_Android_Smartphone_Tech_Tak_rx9lwl.mp4", 1, [
    { question: "How do you download a new app on an Android phone?", options: ["Using Google Play Store", "By calling someone", "By taking a photo"], correctAnswer: "Using Google Play Store" },
    { question: "What should you do if your phone screen is frozen?", options: ["Restart the phone", "Throw it away", "Keep touching it"], correctAnswer: "Restart the phone" }
  ]);

  await createCourse("c7", digitalCat.id, "WhatsApp for Small Business", "व्यापार के लिए व्हाट्सएप", "लहान व्यवसायासाठी व्हॉट्सॲप", "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156834/11_xiuygq.png", "https://res.cloudinary.com/dp7tueruu/video/upload/v1776159421/How_To_Use_WhatsApp_Business_App_For_Sales_Growth_btsaqq.mp4");
  await createLesson("l7", "c7", "Building Customer Groups", "ग्राहक समूह बनाना", "ग्राहक गट तयार करणे", "https://res.cloudinary.com/dp7tueruu/video/upload/v1776159421/How_To_Use_WhatsApp_Business_App_For_Sales_Growth_btsaqq.mp4", 1, [
    { question: "What feature in WhatsApp Business helps show your products?", options: ["Status", "Catalog", "Call log"], correctAnswer: "Catalog" }
  ]);

  await createCourse("c9", digitalCat.id, "Safe Online Banking & UPI", "सुरक्षित ऑनलाइन बैंकिंग और यूपीआई", "सुरक्षित ऑनलाइन बँकिंग आणि यूपीआय", "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156834/9_d4moxp.png", "https://res.cloudinary.com/dp7tueruu/video/upload/v1776159377/How_UPI_Payment_Works_Benefits_of_UPI_Hindi_ttsawj.mp4");
  await createLesson("l9", "c9", "UPI & Netbanking Security", "यूपीआई और नेटबैंकिंग सुरक्षा", "यूपीआय आणि नेटबँकिंग सुरक्षा", "https://res.cloudinary.com/dp7tueruu/video/upload/v1776159377/How_UPI_Payment_Works_Benefits_of_UPI_Hindi_ttsawj.mp4", 1, [
    { question: "Should you share your UPI PIN or OTP with anyone claiming to be from the bank?", options: ["Yes, if they ask", "No, never", "Only if it is urgent"], correctAnswer: "No, never" },
    { question: "What is required to complete a UPI payment?", options: ["Just the phone number", "Your secret UPI PIN", "A photo of the money"], correctAnswer: "Your secret UPI PIN" }
  ]);

  // Health
  await createCourse("c10", healthWellnessCat.id, "Maternal & Child Health", "माता और बाल स्वास्थ्य", "माता आणि बाल आरोग्य", "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156833/8_frejpd.png", "https://res.cloudinary.com/dp7tueruu/video/upload/v1776159408/Breastfeeding_Hindi_n6egza.mp4");
  await createLesson("l10", "c10", "Importance of Breastfeeding", "स्तनपान का महत्व", "स्तनपानाचे महत्त्व", "https://res.cloudinary.com/dp7tueruu/video/upload/v1776159408/Breastfeeding_Hindi_n6egza.mp4", 1, [
    { question: "When should breastfeeding be initiated after birth?", options: ["After 24 hours", "Within the first hour", "After a week"], correctAnswer: "Within the first hour" }
  ]);

  await createCourse("c11", healthWellnessCat.id, "Family Nutrition & Meals", "परिवार का पोषण और भोजन", "कुटुंबाचे पोषण आणि आहार", "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156834/5_y614z3.png", "https://res.cloudinary.com/dp7tueruu/video/upload/v1776159429/What_is_Nutrition_and_its_importance_in_Hindi_Nutrition_%E0%A4%95%E0%A5%8D%E0%A4%AF%E0%A4%BE_%E0%A4%B9%E0%A5%8B%E0%A4%A4%E0%A4%BE_%E0%A4%B9%E0%A5%88_%E0%A4%94%E0%A4%B0_%E0%A4%9C%E0%A4%BC%E0%A4%B0%E0%A5%82%E0%A4%B0%E0%A5%80_%E0%A4%95%E0%A5%8D%E0%A4%AF%E0%A5%8B%E0%A4%82_%E0%A4%B9%E0%A5%88_ziihff.mp4");
  await createLesson("l11", "c11", "Understanding Balanced Diet", "संतुलित आहार को समझना", "संतुलित आहार समजून घेणे", "https://res.cloudinary.com/dp7tueruu/video/upload/v1776159429/What_is_Nutrition_and_its_importance_in_Hindi_Nutrition_%E0%A4%95%E0%A5%8D%E0%A4%AF%E0%A4%BE_%E0%A4%B9%E0%A5%8B%E0%A4%A4%E0%A4%BE_%E0%A4%B9%E0%A5%88_%E0%A4%94%E0%A4%B0_%E0%A4%9C%E0%A4%BC%E0%A4%B0%E0%A5%82%E0%A4%B0%E0%A5%80_%E0%A4%95%E0%A5%8D%E0%A4%AF%E0%A5%8B%E0%A4%82_%E0%A4%B9%E0%A5%88_ziihff.mp4", 1, [
    { question: "Which of these is a rich source of Iron?", options: ["White Bread", "Green Leafy Vegetables (Palak)", "Sugar"], correctAnswer: "Green Leafy Vegetables (Palak)" }
  ]);

  await createCourse("c12", healthWellnessCat.id, "Basic Home First Aid", "घर पर बुनियादी प्राथमिक उपचार", "घरगुती प्रथमोपचार", "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156833/7_yzqdp0.png", "https://res.cloudinary.com/dp7tueruu/video/upload/v1776159431/Introduction_to_First_Aid_Hindi_I_%E0%A4%AB%E0%A4%B0%E0%A5%8D%E0%A4%B8%E0%A5%8D%E0%A4%9F_%E0%A4%8F%E0%A4%A1_%E0%A4%B8%E0%A5%87_%E0%A4%AA%E0%A4%B0%E0%A4%BF%E0%A4%9A%E0%A4%AF_h6tnfm.mp4");
  await createLesson("l12", "c12", "Introduction to First Aid", "प्राथमिक उपचार का परिचय", "प्रथमोपचार परिचय", "https://res.cloudinary.com/dp7tueruu/video/upload/v1776159431/Introduction_to_First_Aid_Hindi_I_%E0%A4%AB%E0%A4%B0%E0%A5%8D%E0%A4%B8%E0%A5%8D%E0%A4%9F_%E0%A4%8F%E0%A4%A1_%E0%A4%B8%E0%A5%87_%E0%A4%AA%E0%A4%B0%E0%A4%BF%E0%A4%9A%E0%A4%AF_h6tnfm.mp4", 1, [
    { question: "What should you do first in an emergency?", options: ["Wait for help", "Ensure scene safety", "Move the victim immediately"], correctAnswer: "Ensure scene safety" }
  ]);


  // 4. Detailed Schemes
  const schemes = [
    {
      titleEn: "Mukhyamantri Majhi Ladki Bahin Yojana",
      titleHi: "मुख्यमंत्री माझी लड़की बहिन योजना",
      titleMr: "मुख्यमंत्री माझी लाडकी बहीण योजना",
      descriptionEn: "Monthly financial assistance of ₹1,500 to eligible women aged 21-60.",
      descriptionHi: "21-60 वर्ष की पात्र महिलाओं को ₹1,500 की मासिक वित्तीय सहायता।",
      descriptionMr: "२१-६० वयोगटातील पात्र महिलांना दरमहा १५०० रुपयांची आर्थिक मदत.",
      category: "Finance",
      link: "https://ladakibahin.maharashtra.gov.in",
      imageUrl: "icon:cash-outline",
      eligibility: ["Age 21-60 years", "Maharashtra resident", "Annual income below ₹2.5 lakh", "Must have bank account"],
      documents: ["Aadhaar Card", "Age Proof", "Income Certificate", "Bank Passbook", "Domicile Certificate"],
      steps: ["Visit village Gram Panchayat or CSC center", "Fill application form", "Attach required documents", "Submit to Gram Sevak", "SMS confirmation after verification"]
    },
    {
      titleEn: "PM Mudra Yojana (PMMY)",
      titleHi: "प्रधानमंत्री मुद्रा योजना",
      titleMr: "पंतप्रधान मुद्रा योजना (PMMY)",
      descriptionEn: "Business loans up to ₹10 lakh for small businesses without collateral.",
      descriptionHi: "बिना जमानत के छोटे व्यवसायों के लिए ₹10 लाख तक का व्यापार ऋण।",
      descriptionMr: "छोट्या व्यवसायांसाठी १० लाख रुपयांपर्यंतचे विनातारण कर्ज.",
      category: "Business",
      link: "https://www.mudra.org.in/",
      imageUrl: null,
      eligibility: ["Any Indian citizen", "Non-farm small business", "No default on prior loans"],
      documents: ["Aadhaar Card", "PAN Card", "Business Plan", "Bank Statements (6 months)", "Address Proof"],
      steps: ["Visit nearest bank or NBFC", "Fill Mudra Loan application", "Submit business plan", "Bank verification (7-10 days)", "Loan disbursed to account"]
    },
    {
      titleEn: "PM Matru Vandana Yojana",
      titleHi: "प्रधानमंत्री मातृ वंदना योजना",
      titleMr: "पंतप्रधान मातृ वंदना योजना",
      descriptionEn: "Maternity benefit program providing cash incentive of ₹5,000.",
      descriptionHi: "गर्भवती महिलाओं और स्तनपान कराने वाली माताओं के लिए ₹5,000 का नकद प्रोत्साहन।",
      descriptionMr: "गर्भवती महिला आणि स्तनदा मातांसाठी ५,००० रुपयांचे रोख प्रोत्साहन.",
      category: "Health",
      link: "https://pmmvy.wcd.gov.in/",
      imageUrl: null,
      eligibility: ["Pregnant women and lactating mothers", "First child birth", "Government employees excluded"],
      documents: ["MCP Card", "Aadhaar Card", "Bank Passbook", "Husband's Aadhaar"],
      steps: ["Register at nearest Anganwadi center", "Submit Form 1A with documents", "Verification by health officials", "Direct Benefit Transfer to bank account"]
    }
  ];

  for (const s of schemes) {
    await prisma.scheme.upsert({
      where: { titleEn: s.titleEn },
      update: {
        titleHi: s.titleHi,
        titleMr: s.titleMr,
        descriptionEn: s.descriptionEn,
        descriptionHi: s.descriptionHi,
        descriptionMr: s.descriptionMr,
        imageUrl: s.imageUrl,
        link: s.link,
        eligibility: s.eligibility,
        documents: s.documents,
        steps: s.steps
      },
      create: s
    });
  }

  // 5. Health Categories & Articles (CLEANED AND CATEGORIZED)
  await prisma.healthArticle.deleteMany({});
  await prisma.healthCategory.deleteMany({});

  const hCats = [
    { id: 'hc1', nameEn: 'Menstrual Health', nameHi: 'माहिक धर्म', nameMr: 'मासिक पाळीचे आरोग्य', imageUrl: null },
    { id: 'hc2', nameEn: 'Maternal Care', nameHi: 'मातृ देखभाल', nameMr: 'मातृ काळजी', imageUrl: null },
    { id: 'hc3', nameEn: 'Safe Disposal', nameHi: 'सुरक्षित निपटान', nameMr: 'सुरक्षित विल्हेवाट', imageUrl: null },
    { id: 'hc4', nameEn: 'Nutrition Tips', nameHi: 'पोषण युक्तियाँ', nameMr: 'पोषण टिप्स', imageUrl: null },
  ];

  for (const hc of hCats) {
    await prisma.healthCategory.create({ data: hc });
  }

  const articles = [
    {
      titleEn: "Complete Guide to Menstrual Hygiene",
      titleHi: "मासिक धर्म स्वच्छता के लिए पूर्ण गाइड",
      titleMr: "मासिक पाळी स्वच्छतेसाठी संपूर्ण मार्गदर्शक",
      contentEn: "1. Change sanitary pads every 4-6 hours to prevent infections. 2. Use clean water and mild soap for personal hygiene. 3. Dispose of used pads by wrapping them properly. 4. Maintain a cycle calendar to track regularity. 5. Always wash your hands before and after changing.",
      contentHi: "1. संक्रमण से बचने के लिए हर 4-6 घंटे में सैनिटरी पैड बदलें। 2. व्यक्तिगत स्वच्छता के लिए साफ पानी और हल्के साबुन का उपयोग करें। 3. इस्तेमाल किए गए पैड को ठीक से लपेटकर फेंकें। 4. नियमितता पर नज़र रखने के लिए एक चक्र कैलेंडर बनाए रखें। 5. बदलने से पहले और बाद में हमेशा अपने हाथ धोएं।",
      contentMr: "१. संसर्ग टाळण्यासाठी दर ४-६ तासांनी सॅनिटरी पॅड बदला. २. वैयक्तिक स्वच्छतेसाठी स्वच्छ पाणी आणि सौम्य साबण वापरा. ३. वापरलेले पॅड व्यवस्थित गुंडाळून विल्हेवाट लावा. ४. नियमिततेचा मागोवा घेण्यासाठी सायकल कॅलेंडर ठेवा. ५. पॅड बदलण्यापूर्वी आणि नंतर नेहमी हात धुवा.",
      categoryId: 'hc1',
      imageUrl: null,
      link: 'https://nhm.gov.in'
    },
    {
      titleEn: "Pregnancy & Maternal Care Basics",
      titleHi: "गर्भावस्था और मातृ देखभाल की मूल बातें",
      titleMr: "गर्भावस्था आणि मातृ काळजीची मूलभूत माहिती",
      contentEn: "1. Schedule monthly doctor checkups regularly. 2. Eat a balanced diet rich in iron, folic acid, and protein. 3. Ensure 8-10 hours of sleep every night. 4. Stay hydrated by drinking plenty of water. 5. Monitor fetal movement and report any unusual symptoms immediately.",
      contentHi: "1. नियमित रूप से मासिक डॉक्टर चेकअप का समय निर्धारित करें। 2. आयरन, फोलिक एसिड और प्रोटीन से भरपूर संतुलित आहार लें। 3. हर रात 8-10 घंटे की नींद सुनिश्चित करें। 4. खूब पानी पीकर हाइड्रेटेड रहें। 5. भ्रूण की हलचल की निगरानी करें और किसी भी असामान्य लक्षण की तुरंत रिपोर्ट करें।",
      contentMr: "१. नियमित मासिक डॉक्टर तपासणीचे वेळापत्रक करा. २. लोह, फॉलिक ॲसिड आणि प्रथिनांनी युक्त संतुलित आहार घ्या. ३. दररोज रात्री ८-१० तासांची झोप घ्या. ४. भरपूर पाणी पिऊन हायड्रेटेड राहा. ५. गर्भाच्या हालचालीवर लक्ष ठेवा आणि कोणत्याही असामान्य लक्षणांची त्वरित तक्रार करा.",
      categoryId: 'hc2',
      imageUrl: null,
      link: 'https://pmmvy.wcd.gov.in/'
    },
    {
      titleEn: "Essential Nutrition for Women",
      titleHi: "महिलाओं के लिए आवश्यक पोषण",
      titleMr: "महिलांसाठी आवश्यक पोषण",
      contentEn: "1. Include green leafy vegetables like spinach for iron. 2. Consume pulses and dairy for essential protein. 3. Eat local seasonal fruits for vitamins and minerals. 4. Use iodized salt in small quantities. 5. Avoid excessive sugary and processed foods to maintain energy levels.",
      contentHi: "1. आयरन के लिए पालक जैसी हरी पत्तेदार सब्जियों को शामिल करें। 2. आवश्यक प्रोटीन के लिए दालों और डेयरी का सेवन करें। 3. विटामिन और खनिजों के लिए स्थानीय मौसमी फल खाएं। 4. कम मात्रा में आयोडीन युक्त नमक का प्रयोग करें। 5. ऊर्जा के स्तर को बनाए रखने के लिए अत्यधिक शर्करा और प्रसंस्कृत खाद्य पदार्थों से बचें।",
      contentMr: "१. लोहासाठी पालकासारख्या पालेभाज्यांचा समावेश करा. २. प्रथिनांसाठी कडधान्ये आणि दुग्धजन्य पदार्थांचे सेवन करा. ३. जीवनसत्त्वे आणि खनिजांसाठी स्थानिक हंगामी फळे खा. ४. कमी प्रमाणात आयोडीनयुक्त मीठ वापरा. ५. साखरेचे आणि प्रक्रिया केलेले पदार्थ टाळा.",
      categoryId: 'hc4',
      imageUrl: null,
      link: 'https://www.nin.res.in'
    },
    {
      titleEn: "Handwashing & Personal Hygiene",
      titleHi: "हाथ धोना और व्यक्तिगत स्वच्छता",
      titleMr: "हात धुणे आणि वैयक्तिक स्वच्छता",
      contentEn: "1. Wash hands with soap before cooking and eating. 2. Always wash hands after using the toilet. 3. Keep your surroundings clean to prevent diseases like Malaria and Dengue. 4. Trim your nails regularly. 5. Bath daily and wear clean clothes.",
      contentHi: "1. खाना पकाने और खाने से पहले हाथों को साबुन से धोएं। 2. शौचालय के उपयोग के बाद हमेशा हाथ धोएं। 3. मलेरिया और डेंगू जैसी बीमारियों से बचने के लिए अपने आसपास सफाई रखें। 4. नियमित रूप से अपने नाखून काटें। 5. रोजाना नहाएं और साफ कपड़े पहनें।",
      contentMr: "१. स्वयंपाक करण्यापूर्वी आणि जेवण्यापूर्वी हात साबणाने धुवा. २. शौचालय वापरल्यानंतर नेहमी हात धुवा. ३. मलेरिया आणि डेंग्यूसारखे आजार टाळण्यासाठी आपला परिसर स्वच्छ ठेवा. ४. नखे नियमित कापून घ्या. ५. दररोज अंघोळ करा आणि स्वच्छ कपडे घाला.",
      categoryId: 'hc3',
      imageUrl: null,
      link: 'https://www.who.int'
    },
    {
      titleEn: "Child Vaccination Schedule",
      titleHi: "बाल टीकाकरण अनुसूची",
      titleMr: "बाल लसीकरण वेळापत्रक",
      contentEn: "1. BCG, OPV, and Hepatitis B at birth. 2. Pentavalent and Rotavirus vaccines at 6, 10, and 14 weeks. 3. Measles-Rubella (MR) at 9 months. 4. Booster doses at 16-24 months. 5. Keep the vaccination card safe and always carry it during health visits.",
      contentHi: "1. जन्म के समय बीसीजी, ओपीवी और हेपेटाइटिस बी। 2. 6, 10 और 14 सप्ताह में पेंटावेलेंट और रोटावायरस टीके। 3. 9 महीने में खसरा-रुबेला (एमआर)। 4. 16-24 महीनों में बूस्टर खुराक। 5. टीकाकरण कार्ड को सुरक्षित रखें और स्वास्थ्य यात्राओं के दौरान इसे हमेशा अपने साथ रखें।",
      contentMr: "१. जन्माच्या वेळी बीसीजी, ओपीव्ही आणि हिपॅटायटीस बी. २. ६, १० आणि १४ आठवड्यांत पेंटावॅलेंट आणि रोटाव्हायरस लस. ३. ९ महिन्यांत गोवर-रुबेला (एमआर). ४. १६-२४ महिन्यांत बूस्टर डोस. ५. लसीकरण कार्ड सुरक्षित ठेवा आणि आरोग्य भेटी दरम्यान ते नेहमी सोबत ठेवा.",
      categoryId: 'hc2',
      imageUrl: null,
      link: 'https://www.nhp.gov.in'
    },
    {
      titleEn: "Yoga for Daily Wellness",
      titleHi: "दैनिक कल्याण के लिए योग",
      titleMr: "दैनंदिन कल्याणासाठी योग",
      contentEn: "1. Practice 15-20 minutes of simple Yoga asanas daily. 2. Focus on breathing (Pranayama) to reduce stress. 3. Surya Namaskar is great for overall body flexibility. 4. Always practice on an empty stomach. 5. Keep your posture straight and mind relaxed.",
      contentHi: "1. रोजाना 15-20 मिनट सरल योगासनों का अभ्यास करें। 2. तनाव कम करने के लिए सांस (प्राणायाम) पर ध्यान केंद्रित करें। 3. सूर्य नमस्कार शरीर के लचीलेपन के लिए बेहतरीन है। 4. हमेशा खाली पेट अभ्यास करें। 5. अपनी मुद्रा सीधी और मन शांत रखें।",
      contentMr: "१. दररोज १५-२० मिनिटे सोप्या योगासनांचा सराव करा. २. तणाव कमी करण्यासाठी श्वसनावर (प्राणायाम) लक्ष केंद्रित करा. ३. सूर्य नमस्कार शरीराच्या लवचिकतेसाठी उत्तम आहे. ४. नेहमी रिकाम्या पोटी सराव करा. ५. तुमची मुद्रा सरळ आणि मन शांत ठेवा.",
      categoryId: 'hc4',
      imageUrl: null,
      link: 'https://www.ayush.gov.in'
    }
  ];

  for (const a of articles) {
    await prisma.healthArticle.create({ data: a });
  }

  // 6. Products
  const sellerUser = await prisma.user.upsert({
    where: { email: "seller@sakhi.com" },
    update: {},
    create: {
      email: "seller@sakhi.com",
      pin: hashedPin,
      role: "SELLER",
      profile: {
        create: { fullName: "Priya Rani", language: "hi" }
      },
      sellerProfile: {
        create: {
          businessName: "Priya Handicrafts",
          description: "Handmade local products",
          status: "APPROVED"
        }
      }
    },
    include: { sellerProfile: true }
  });

  const products = [
    {
      nameEn: "Hand Embroidered Saree",
      nameHi: "हाथ से कढ़ाई की हुई साड़ी",
      nameMr: "हाताने कशिदाकाम केलेली साडी",
      descriptionEn: "Beautiful hand-stitched saree with traditional patterns.",
      descriptionHi: "पारंपरिक पैटर्न के साथ सुंदर हाथ से सिली हुई साड़ी।",
      descriptionMr: "पारंपारिक नमुन्यांसह सुंदर हाताने शिवलेली साडी.",
      price: 2500,
      stock: 10,
      sellerId: sellerUser.sellerProfile!.id,
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156832/4_ufr7p8.png"
    },
    {
      nameEn: "Homemade Mango Pickle",
      nameHi: "घर का बना आम का अचार",
      nameMr: "घरी बनवलेले आंब्याचे लोणचे",
      descriptionEn: "Authentic spicy mango pickle made with organic ingredients.",
      descriptionHi: "जैविक सामग्री से बना असली तीखा आम का अचार।",
      descriptionMr: "सेंद्रिय घटकांपासून बनवलेले अस्सल मसालेदार आंब्याचे लोणचे.",
      price: 150,
      stock: 100,
      sellerId: sellerUser.sellerProfile!.id,
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156831/2_kujzoq.png"
    },
    {
      nameEn: "Eco-Friendly Jute Bag",
      nameHi: "इको-फ्रेंडली जूट बैग",
      nameMr: "इको-फ्रेंडली जूटची पिशवी",
      descriptionEn: "Strong and sustainable bag for everyday use.",
      descriptionHi: "रोजमर्रा के उपयोग के लिए मजबूत and टिकाऊ बैग।",
      descriptionMr: "दैनंदिन वापरासाठी मजबूत आणि टिकाऊ पिशवी.",
      price: 350,
      stock: 25,
      sellerId: sellerUser.sellerProfile!.id,
      imageUrl: "https://res.cloudinary.com/dp7tueruu/image/upload/v1776156832/1_dye9xv.png"
    }
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { nameEn: p.nameEn },
      update: {
        nameMr: p.nameMr,
        descriptionEn: p.descriptionEn,
        descriptionHi: p.descriptionHi,
        descriptionMr: p.descriptionMr,
        imageUrl: p.imageUrl
      },
      create: p
    });
  }

  // 7. Community Posts & Comments
  await prisma.post.deleteMany({});

  const post1 = await prisma.post.create({
    data: {
      userId: normalUser.id,
      content: "I started my tailoring shop from home and now I earn good income every month! Thank you Sakhi app!",
      comments: {
        create: [
          { userId: admin.id, content: "So inspiring, Sunita!" },
          { userId: sellerUser.id, content: "Can you share your shop location?" }
        ]
      }
    }
  });

  const post2 = await prisma.post.create({
    data: {
      userId: sellerUser.id,
      content: "Can someone tell me how to apply for Mudra Loan?",
    }
  });

  const post3 = await prisma.post.create({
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

  console.log("✅ Production seed complete with massive health hygiene improvement");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
