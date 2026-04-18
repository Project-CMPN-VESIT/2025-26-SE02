// Mock data for all modules — replaces real API calls until backend is ready
import { User } from '../store/authStore';

export const MOCK_USER: User = {
  id: '1',
  email: 'mock@sakhi.app',
  role: 'seller',
  createdAt: '2026-01-15T00:00:00Z',
  profile: {
    fullName: 'Priya Sharma',
    avatarUrl: undefined,
    village: 'Shantpur Village',
  },
  badges: ['learner', 'entrepreneur', 'health_aware'],
  progress: { skillsLearned: 3, productsListed: 4, articlesRead: 7 },
};

export const MOCK_SKILLS_CATEGORIES = [
  { id: '1', name_en: 'All', name_hi: 'सभी', name_mr: 'सर्व', icon: '📚' },
  { id: '2', name_en: 'Tailoring', name_hi: 'सिलाई', name_mr: 'शिलाई', icon: '🪡' },
  { id: '3', name_en: 'Beauty', name_hi: 'सौंदर्य', name_mr: 'सौंदर्य', icon: '💄' },
  { id: '4', name_en: 'Food Processing', name_hi: 'खाद्य', name_mr: 'अन्न प्रक्रिया', icon: '🥘' },
  { id: '5', name_en: 'Digital Basics', name_hi: 'डिजिटल', name_mr: 'डिजिटल कौशल्ये', icon: '📱' },
  { id: '6', name_en: 'Agriculture', name_hi: 'कृषि', name_mr: 'कृषी', icon: '🌾' },
];

export const MOCK_COURSES = [
  {
    id: '1', category_id: '2', category: 'Tailoring',
    title_en: 'Basic Stitching', title_hi: 'बुनियादी सिलाई', title_mr: 'मूलभूत शिलाई',
    titleEn: 'Basic Stitching', titleHi: 'बुनियादी सिलाई', titleMr: 'मूलभूत शिलाई',
    description_en: 'Learn basic hand and machine stitching techniques', description_hi: 'बुनियादी हाथ और मशीन सिलाई तकनीक सीखें', description_mr: 'मूलभूत हाथ आणि मशीन शिलाई तंत्र शिका',
    descriptionEn: 'Learn basic hand and machine stitching techniques', descriptionHi: 'बुनियादी हाथ और मशीन सिलाई तकनीक सीखें', descriptionMr: 'मूलभूत हाथ आणि मशीन शिलाई तंत्र शिका',
    thumbnail_url: require('../../assets/images/course_tailoring.jpg'), thumbnailUrl: require('../../assets/images/course_tailoring.jpg'),
    duration: '2h 30m', lessons: 5, enrolled: true, progress: 100, certified: true,
  },
  {
    id: '2', category_id: '2', category: 'Tailoring',
    title_en: 'Blouse & Salwar Making', title_hi: 'ब्लाउज और सलवार बनाना', title_mr: 'ब्लाउज आणि सलवार बनवणे',
    titleEn: 'Blouse & Salwar Making', titleHi: 'ब्लाउज और सलवार बनाना', titleMr: 'ब्लाउज आणि सलवार बनवणे',
    description_en: 'Design and stitch traditional Indian outfits', description_hi: 'पारंपरिक भारतीय पोशाक डिज़ाइन करें और सिलें', description_mr: 'पारंपरिक भारतीय पोशाख डिझाइन करा आणि शिवा',
    descriptionEn: 'Design and stitch traditional Indian outfits', descriptionHi: 'पारंपरिक भारतीय पोशाक डिज़ाइन करें और सिलें', descriptionMr: 'पारंपरिक भारतीय पोशाख डिझाइन करा आणि शिवा',
    thumbnail_url: require('../../assets/images/course_tailoring.jpg'), thumbnailUrl: require('../../assets/images/course_tailoring.jpg'),
    duration: '3h 15m', lessons: 7, enrolled: true, progress: 60, certified: false,
  },
  {
    id: '3', category_id: '3', category: 'Beauty',
    title_en: 'Mehendi (Henna) Art', title_hi: 'मेहंदी कला', title_mr: 'मेहंदी कला',
    titleEn: 'Mehendi (Henna) Art', titleHi: 'मेहंदी कला', titleMr: 'मेहंदी कला',
    description_en: 'Traditional and modern henna design techniques', description_hi: 'पारंपरिक और आधुनिक मेहंदी डिज़ाइन तकनीकें', description_mr: 'पारंपरिक आणि आधुनिक मेहंदी डिझाइन तंत्र',
    descriptionEn: 'Traditional and modern henna design techniques', descriptionHi: 'पारंपरिक और आधुनिक मेहंदी डिज़ाइन तकनीकें', descriptionMr: 'पारंपरिक आणि आधुनिक मेहंदी डिझाइन तंत्र',
    thumbnail_url: require('../../assets/images/course_mehendi.jpg'), thumbnailUrl: require('../../assets/images/course_mehendi.jpg'),
    duration: '1h 45m', lessons: 4, enrolled: false, progress: 0, certified: false,
  },
  {
    id: '4', category_id: '4', category: 'Food Processing',
    title_en: 'Pickle Making', title_hi: 'अचार बनाना', title_mr: 'लोणचे बनवणे',
    titleEn: 'Pickle Making', titleHi: 'अचार बनाना', titleMr: 'लोणचे बनवणे',
    description_en: 'Make and sell homemade pickles and preserves', description_hi: 'घर पर अचार और संरक्षित खाद्य पदार्थ बनाएं और बेचें', description_mr: 'घरी लोणचे आणि संरक्षित पदार्थ बनवा आणि विका',
    descriptionEn: 'Make and sell homemade pickles and preserves', descriptionHi: 'घर पर अचार और संरक्षित खाद्य पदार्थ बनाएं और बेचें', descriptionMr: 'घरी लोणचे आणि संरक्षित पदार्थ बनवा आणि विका',
    thumbnail_url: require('../../assets/images/course_pickle.jpg'), thumbnailUrl: require('../../assets/images/course_pickle.jpg'),
    duration: '1h 30m', lessons: 3, enrolled: true, progress: 100, certified: true,
  },
  {
    id: '5', category_id: '4', category: 'Food Processing',
    title_en: 'Bakery & Biscuits', title_hi: 'बेकरी और बिस्कुट', title_mr: 'बेकरी आणि बिस्किटे',
    titleEn: 'Bakery & Biscuits', titleHi: 'बेकरी और बिस्कुट', titleMr: 'बेकरी आणि बिस्किटे',
    description_en: 'Bake cakes, cookies and start a home bakery', description_hi: 'केक, कुकीज़ बेक करें और घर पर बेकरी शुरू करें', description_mr: 'केक, कुकीज बेक करा आणि घरी बेकरी सुरू करा',
    descriptionEn: 'Bake cakes, cookies and start a home bakery', descriptionHi: 'केक, कुकीज़ बेक करें और घर पर बेकरी शुरू करें', descriptionMr: 'केक, कुकीज बेक करा आणि घरी बेकरी सुरू करा',
    thumbnail_url: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=400&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=400&q=80',
    duration: '2h 10m', lessons: 6, enrolled: false, progress: 0, certified: false,
  },
];

export const MOCK_LESSONS = [
  { id: 'l1', course_id: '1', title_en: 'Intro to Sewing Machine', title_hi: 'सिलाई मशीन का परिचय', duration: 900, order: 1, completed: true, videoUrl: 'https://res.cloudinary.com/dqfwkavre/video/upload/v1774557508/5815277-hd_1920_1080_25fps_cjzpjy.mp4' },
  { id: 'l2', course_id: '1', title_en: 'Basic Stitches', title_hi: 'बुनियादी टाँके', duration: 1200, order: 2, completed: true, videoUrl: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4' },
  { id: 'l3', course_id: '1', title_en: 'Hemming Techniques', title_hi: 'हेमिंग तकनीकें', duration: 800, order: 3, completed: true, videoUrl: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4' },
];

export const MOCK_QUIZ = [
  { id: 'q1', question_en: 'What is the first step in using a sewing machine?', question_hi: 'सिलाई मशीन का पहला कदम क्या है?', options: ['Thread the needle', 'Plug in', 'Insert fabric', 'Press pedal'], correct_index: 1 },
  { id: 'q2', question_en: 'Which stitch is used for hemming?', question_hi: 'हेमिंग के लिए कौन सा टाँका प्रयोग होता है?', options: ['Running stitch', 'Blanket stitch', 'Slip stitch', 'Chain stitch'], correct_index: 2 },
  { id: 'q3', question_en: 'What does tension control do?', question_hi: 'तनाव नियंत्रण क्या करता है?', options: ['Controls speed', 'Controls thread tightness', 'Adjusts needle', 'Moves bobbin'], correct_index: 1 },
];

export const MOCK_PRODUCTS = [
  { id: 'p1', seller_id: 'u2', seller_name: 'Sunita Devi', seller_location: 'Nagpur', category: 'Tailoring', name_en: 'Handmade Kurti Set', name_hi: 'हस्तनिर्मित कुर्ती सेट', price: 450, description: 'Beautiful hand-stitched kurti with matching dupatta', images: [require('../../assets/images/course_tailoring.jpg')], is_mine: false },
  { id: 'p2', seller_id: 'u2', seller_name: 'Meera Joshi', seller_location: 'Satara', category: 'Food Processing', name_en: 'Mixed Pickle (500g)', name_hi: 'मिश्रित अचार (500g)', price: 120, description: 'Homemade mixed vegetable pickle, no preservatives', images: [require('../../assets/images/course_pickle.jpg')], is_mine: false },
  { id: 'p3', seller_id: '1', seller_name: 'Priya Sharma', seller_location: 'Pune Rural', category: 'Beauty', name_en: 'Mehendi Cones (Pack of 10)', name_hi: 'मेहंदी कोन (10 का पैक)', price: 80, description: 'Natural henna cones, ready to use', images: [require('../../assets/images/course_mehendi.jpg')], is_mine: true },
  { id: 'p4', seller_id: '1', seller_name: 'Priya Sharma', seller_location: 'Pune Rural', category: 'Food Processing', name_en: 'Ghee (500ml)', name_hi: 'घी (500ml)', price: 280, description: 'Pure desi cow ghee, made at home', images: ['https://images.unsplash.com/photo-1589927986089-35812388d1f4?auto=format&fit=crop&w=400&q=80'], is_mine: true },
];

export const MOCK_ORDERS = [
  { id: 'o1', product: 'Handmade Kurti Set', amount: 450, status: 'delivered', date: '2026-01-10', is_seller: false },
  { id: 'o2', product: 'Mixed Pickle (500g)', amount: 120, status: 'processing', date: '2026-03-20', is_seller: false },
  { id: 'o3', product: 'Mehendi Cones', amount: 80, status: 'shipped', date: '2026-03-22', is_seller: true, buyer: 'Anjali Sharma' },
];

export const MOCK_POSTS = [
  {
    id: 'post1', user_name: 'Sunita Patil', user_avatar: null, time_ago: '2 hours ago', category: 'Success Story',
    body_hi: 'मैंने अपनी सिलाई की दुकान घर से शुरू की और अब मुझे हर महीने अच्छी आमदनी हो रही है! धन्यवाद Sakhi app!',
    body_en: 'I started my tailoring shop from home and now I earn good income every month! Thank you Sakhi app!',
    likes: 45, comments: 2, liked: false,
    comment_list: [
      { id: 'c1', user_name: 'Anita Verma', user_avatar: null, body: 'So inspiring, Sunita!', time_ago: '1h ago', is_mine: false },
      { id: 'c2', user_name: 'Meera Joshi', user_avatar: null, body: 'Can you share your shop location?', time_ago: '30m ago', is_mine: false }
    ]
  },
  { id: 'post2', user_name: 'Meera Joshi', user_avatar: null, time_ago: '5 hours ago', category: 'Question', body_hi: 'क्या कोई मुझे बता सकता है कि Mudra Loan के लिए कैसे आवेदन करें?', body_en: 'Can someone tell me how to apply for Mudra Loan?', likes: 8, comments: 0, liked: true, comment_list: [] },
  { id: 'post3', user_name: 'Rekha Singh', user_avatar: null, time_ago: '1 day ago', category: 'Tip', body_hi: 'अचार बनाने के लिए हमेशा साफ और सूखे बर्तन का उपयोग करें। इससे अचार लंबे समय तक ताजा रहता है।', body_en: 'Always use clean and dry containers for making pickle. This keeps it fresh for a longer time.', likes: 23, comments: 1, liked: false, comment_list: [{ id: 'c3', user_name: 'Kavita Rao', user_avatar: null, body: 'Very useful tip!', time_ago: '20h ago', is_mine: false }] },
  { id: 'post4', user_name: 'Kavita Rao', user_avatar: null, time_ago: '2 days ago', category: 'Success Story', body_hi: 'Sakhi app पर सीखकर मैंने अपना ब्यूटी पार्लर शुरू किया! पहले महीने में ₹8000 कमाए!', body_en: 'Learning on Sakhi app I started my beauty parlor! Earned ₹8000 in the first month!', likes: 67, comments: 0, liked: false, comment_list: [] },
  { id: 'post5', user_name: 'Anita Verma', user_avatar: null, time_ago: '3 days ago', category: 'General', body_hi: 'क्या कोई Nashik से है? हम एक SHG ग्रुप बनाना चाहते हैं।', body_en: 'Is anyone from Nashik? We want to form an SHG group.', likes: 15, comments: 0, liked: false, comment_list: [] },
];

export const MOCK_HEALTH_CATEGORIES = [
  { id: 'hc1', name_en: 'Menstrual Health', name_hi: 'माहिक धर्म', name_mr: 'मासिक पाळीचे आरोग्य', icon: '🩸', color: '#FF6B6B' },
  { id: 'hc2', name_en: 'Maternal Care', name_hi: 'मातृ देखभाल', name_mr: 'मातृ काळजी', icon: '🤱', color: '#2DB67D' },
  { id: 'hc3', name_en: 'Safe Disposal', name_hi: 'सुरक्षित निपटान', name_mr: 'सुरक्षित विल्हेवाट', icon: '♻️', color: '#F5A623' },
  { id: 'hc4', name_en: 'Nutrition Tips', name_hi: 'पोषण युक्तियाँ', name_mr: 'पोषण टिप्स', icon: '🥗', color: '#8B5CF6' },
];

export const MOCK_HEALTH_ARTICLES = [
  { id: 'ha1', category_id: 'hc1', title_en: 'Understanding Periods', title_hi: 'माहिक धर्म को समझना', title_mr: 'मासिक पाळी समजून घेणे', body_en: 'Menstruation is a natural process. Learn about cycle length, what is normal, and when to see a doctor.', body_hi: 'माहिक धर्म एक प्राकृतिक प्रक्रिया है। चक्र की लंबाई, सामान्य क्या है और डॉक्टर से कब मिलें, इसके बारे में जानें।', body_mr: 'मासिक पाळी ही एक नैसर्गिक प्रक्रिया आहे. सायकलची लांबी आणि डॉक्टरांना कधी भेटावे याबद्दल जाणून घ्या.', icon: '🩸', read: false, link: 'https://nhm.gov.in' },
  { id: 'ha2', category_id: 'hc1', title_en: 'Managing Pain', title_hi: 'दर्द का प्रबंधन', title_mr: 'वेदनांचे व्यवस्थापन', body_en: 'Simple home remedies and exercises that can help manage menstrual cramps naturally.', body_hi: 'सरल घरेलू उपाय और व्यायाम जो माहिक दर्द को स्वाभाविक रूप से प्रबंधित करने में मदद कर सकते हैं।', body_mr: 'साधे घरगुती उपाय आणि व्यायाम जे मासिक पाळीच्या वेदना नैसर्गिकरित्या व्यवस्थापित करण्यास मदत करतात.', icon: '💊', read: true, link: 'https://www.unicef.org/india/what-we-do/menstrual-hygiene-management' },
  { id: 'ha3', category_id: 'hc2', title_en: 'Antenatal Care', title_hi: 'प्रसव पूर्व देखभाल', title_mr: 'प्रसूतीपूर्व काळजी', body_en: 'Importance of regular check-ups, nutrition, and rest during pregnancy for mother and baby health.', body_hi: 'माँ और शिशु के स्वास्थ्य के लिए गर्भावस्था के दौरान नियमित जाँच, पोषण और आराम का महत्व।', body_mr: 'आई आणि बाळाच्या आरोग्यासाठी गरोदरपणात नियमित तपासणी, पोषण आणि आरामाचे महत्त्व.', icon: '🤱', read: false, link: 'https://pmmvy.wcd.gov.in/' },
  { id: 'ha4', category_id: 'hc2', title_en: 'Breastfeeding Basics', title_hi: 'स्तनपान की मूल बातें', title_mr: 'स्तनपानाच्या मूलभूत गोष्टी', body_en: 'Benefits of breastfeeding for both mother and child, and how to overcome common challenges.', body_hi: 'माँ और बच्चे दोनों के लिए स्तनपान के फायदे और आम चुनौतियों को कैसे दूर करें।', body_mr: 'आई आणि मूल दोघांसाठी स्तनपानाचे फायदे आणि आव्हाने कशी दूर करावीत.', icon: '🍼', read: false, link: 'https://mohfw.gov.in' },
  { id: 'ha5', category_id: 'hc3', title_en: 'Safe Pad Disposal', title_hi: 'पैड का सुरक्षित निपटान', title_mr: 'पॅडची सुरक्षित विल्हेवाट', body_en: 'Proper ways to dispose sanitary products to protect hygiene and the environment.', body_hi: 'स्वच्छता और पर्यावरण की रक्षा के लिए सैनिटरी उत्पादों के निपटान के उचित तरीके।', body_mr: 'स्वच्छता आणि पर्यावरणाचे रक्षण करण्यासाठी सॅनिटरी पॅडची विल्हेवाट लावण्याचे योग्य मार्ग.', icon: '♻️', read: true, link: 'https://ddws.gov.in' },
  { id: 'ha6', category_id: 'hc4', title_en: 'Iron-Rich Foods', title_hi: 'आयरन युक्त खाद्य पदार्थ', title_mr: 'लोहयुक्त पदार्थ', body_en: 'Affordable local foods rich in iron that help prevent anaemia — common among rural women.', body_hi: 'आयरन से भरपूर सस्ते स्थानीय खाद्य पदार्थ जो एनीमिया को रोकने में मदद करते हैं।', body_mr: 'लोहाने समृद्ध स्वस्त स्थानिक पदार्थ जे ग्रामीण महिलांमध्ये आढळणारा अशक्तपणा टाळण्यास मदत करतात.', icon: '🥗', read: false, link: 'https://www.nin.res.in' },
];

export const MOCK_SCHEMES = [
  {
    id: 's1',
    name_en: 'Mukhyamantri Majhi Ladki Bahin Yojana',
    name_hi: 'मुख्यमंत्री माझी लड़की बहिन योजना',
    name_mr: 'मुख्यमंत्री माझी लाडकी बहीण योजना',
    benefit_en: 'Monthly financial assistance of ₹1,500 to eligible women aged 21-60',
    benefit_hi: '21-60 वर्ष की पात्र महिलाओं को ₹1,500 की मासिक वित्तीय सहायता',
    icon: '👩',
    color: '#FF6B6B',
    eligibility: ['Age 21-60 years', 'Maharashtra resident', 'Annual income below ₹2.5 lakh', 'Must have bank account'],
    documents: ['Aadhaar Card', 'Age Proof', 'Income Certificate', 'Bank Passbook', 'Domicile Certificate'],
    steps: ['Visit village Gram Panchayat or CSC center', 'Fill application form', 'Attach required documents', 'Submit to Gram Sevak', 'SMS confirmation after verification'],
    official_url: 'https://ladakibahin.maharashtra.gov.in',
  },
  {
    id: 's2',
    name_en: 'PM Mudra Yojana (PMMY)',
    name_hi: 'प्रधानमंत्री मुद्रा योजना',
    name_mr: 'पंतप्रधान मुद्रा योजना (PMMY)',
    benefit_en: 'Business loans up to ₹10 lakh for small businesses without collateral',
    benefit_hi: 'बिना जमानत के छोटे व्यवसायों के लिए ₹10 लाख तक का व्यापार ऋण',
    benefit_mr: 'छोट्या व्यवसायांसाठी १० लाख रुपयांपर्यंतचे विनातारण कर्ज',
    icon: '💰',
    color: '#F5A623',
    eligibility: ['Any Indian citizen', 'Non-farm small business', 'No default on prior loans'],
    documents: ['Aadhaar Card', 'PAN Card', 'Business Plan', 'Bank Statements (6 months)', 'Address Proof'],
    steps: ['Visit nearest bank or NBFC', 'Fill Mudra Loan application', 'Submit business plan', 'Bank verification (7-10 days)', 'Loan disbursed to account'],
    official_url: 'https://www.mudra.org.in/',
  },
  {
    id: 's3',
    name_en: 'PM Matru Vandana Yojana (PMMVY)',
    name_hi: 'प्रधानमंत्री मातृ वंदना योजना',
    name_mr: 'पंतप्रधान मातृ वंदना योजना (PMMVY)',
    benefit_en: 'Cash incentive of ₹5,000 for pregnant women and lactating mothers',
    benefit_hi: 'गर्भवती महिलाओं और स्तनपान कराने वाली माताओं के लिए ₹5,000 का नकद प्रोत्साहन',
    benefit_mr: 'गर्भवती महिला आणि स्तनदा मातांसाठी ५,००० रुपयांचे रोख प्रोत्साहन',
    icon: '🤱',
    color: '#2DB67D',
    eligibility: ['Pregnant women and lactating mothers', 'First child birth', 'Government employees excluded'],
    documents: ['MCP Card', 'Aadhaar Card', 'Bank Passbook', 'Husband\'s Aadhaar'],
    steps: ['Register at nearest Anganwadi center', 'Submit Form 1A with documents', 'Verification by health officials', 'Direct Benefit Transfer to bank account'],
    official_url: 'https://pmmvy.wcd.gov.in/',
  },
  {
    id: 's3',
    name_en: 'NRLM / SHG Formation',
    name_hi: 'राष्ट्रीय ग्रामीण आजीविका मिशन / SHG',
    name_mr: 'राष्ट्रीय ग्रामीण उपजीविका अभियान / SHG',
    benefit_en: 'Form self-help groups, access credit linkage and government subsidies',
    benefit_hi: 'स्व-सहायता समूह बनाएं, ऋण लिंकेज और सरकारी सब्सिडी प्राप्त करें',
    icon: '🤝',
    color: '#2DB67D',
    eligibility: ['Rural women', 'Group of 10-20 women', 'Same village/locality'],
    documents: ['Member list', 'Group meeting minutes', 'Savings passbook', 'Aadhaar of all members'],
    steps: ['Form a group of 10-20 women', 'Open joint savings account', 'Regular meetings & savings', 'Apply for credit linkage', 'Access NRLM subsidies'],
    official_url: 'https://aajeevika.gov.in',
  },
  {
    id: 's4',
    name_en: 'Janani Suraksha Yojana (JSY)',
    name_hi: 'जननी सुरक्षा योजना',
    name_mr: 'जननी सुरक्षा योजना (JSY)',
    benefit_en: 'Cash assistance of ₹1,400 (rural) for institutional delivery',
    benefit_hi: 'सरकारी अस्पताल में प्रसव के लिए ₹1,400 (ग्रामीण) नकद सहायता',
    icon: '🏥',
    color: '#8B5CF6',
    eligibility: ['Pregnant women', 'BPL family preferred', 'Delivery at govt. health facility'],
    documents: ['MCH Card', 'Aadhaar Card', 'BPL Card (if applicable)', 'Bank Account Details'],
    steps: ['Register at nearest ANM/ASHA worker', 'Get MCH card', 'Deliver at govt hospital', 'ASHA submits claim', 'Amount credited to account'],
    official_url: 'https://nhm.gov.in/index1.php?lang=1&level=3&sublinkid=841&lid=309',
  },
  {
    id: 's5',
    name_en: 'PM Kaushal Vikas Yojana (PMKVY)',
    name_hi: 'प्रधानमंत्री कौशल विकास योजना',
    name_mr: 'पंतप्रधान कौशल्य विकास योजना (PMKVY)',
    benefit_en: 'Free skill training and certification with ₹8,000 reward on completion',
    benefit_hi: 'मुफ्त कौशल प्रशिक्षण और पूर्णता पर ₹8,000 पुरस्कार के साथ प्रमाणपत्र',
    icon: '🎓',
    color: '#F5A623',
    eligibility: ['Age 18-45 years', 'Indian citizen', 'Class 10 pass preferred'],
    documents: ['Aadhaar Card', 'Educational certificates', 'Bank account details', 'Passport size photo'],
    steps: ['Find nearest PMKVY training center', 'Enroll in preferred skill course', 'Complete training (3-6 months)', 'Appear for assessment', 'Receive certificate and reward'],
    official_url: 'https://pmkvyofficial.org',
  },
  {
    id: 's6',
    name_en: 'PM Jan Dhan Yojana',
    name_hi: 'प्रधानमंत्री जन धन योजना',
    name_mr: 'पंतप्रधान जन धन योजना',
    benefit_en: 'Zero balance bank account with ₹10,000 overdraft and ₹2 lakh accident insurance',
    benefit_hi: 'शून्य बैलेंस बैंक खाता, ₹10,000 ओवरड्राफ्ट और ₹2 लाख दुर्घटना बीमा',
    icon: '🏦',
    color: '#2DB67D',
    eligibility: ['Any Indian citizen', 'Age 10+ years', 'No existing bank account required'],
    documents: ['Aadhaar Card', 'PAN Card (or Form 60)', 'Passport photo'],
    steps: ['Visit any nationalized bank branch', 'Fill Jan Dhan account opening form', 'Submit Aadhaar & photo', 'Account opened same day', 'Get RuPay debit card'],
    official_url: 'https://pmjdy.gov.in',
  },
];

export const MOCK_BUSINESS_STATS = {
  total_revenue: 12450,
  revenue_change: 18.5,
  items_sold: 23,
  monthly_sales: [3200, 4100, 2800, 5600, 7200, 6900],
  months: ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'],
};

export const INSIGHTS_DATA = {
  totalOrders: 154,
  totalRevenue: 24500,
  monthlySales: [2500, 3200, 1800, 4500, 6000, 4200],
  labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
  topProducts: [
    { id: '1', name_en: 'Handmade Soap', name_hi: 'हस्तनिर्मित साबुन', sales: 45, revenue: 4500 },
    { id: '2', name_en: 'Earthen Pots', name_hi: 'मिट्टी के बर्तन', sales: 38, revenue: 7600 },
    { id: '3', name_en: 'Embroidered Saree', name_hi: 'कढ़ाई वाली साड़ी', sales: 12, revenue: 12000 },
  ],
  stats: {
    pastMonth: 4200,
    thisMonth: 6000,
    thisYear: 24500
  }
};
