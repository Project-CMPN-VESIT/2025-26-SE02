# Sakhi (सखी) - Empowering Women Together

**Sakhi** is a comprehensive platform designed to empower women by providing access to skills training, community support, business insights, and health resources. Our mission is to foster financial independence, social connectivity, and personal growth for women everywhere.

[![GitHub Repo](https://img.shields.io/badge/GitHub-haze--helloworld%2Fsakhi--app-blue?logo=github)](https://github.com/haze-helloworld/sakhi-app)

---

## 📱 App Highlights

<p align="center">
  <img src="image.png" width="30%" alt="Home Screen" />
  <img src="image-1.png" width="30%" alt="Business Screen" />
  <img src="image-2.png" width="30%" alt="Government Schemes" />
</p>
<p align="center">
  <img src="image-3.png" width="30%" alt="Community Screen" />
  <img src="image-4.png" width="30%" alt="Profile Screen" />
  <img src="image-5.png" width="30%" alt="Health Screen" />
</p>

---

## ✨ Features

- **🎓 Course-Based Learning**: Comprehensive educational modules with video lessons, categories, and progress tracking.
- **💼 Marketplace & Insights**: Manage your business, list products, and gain valuable sales insights and analytics.
- **🤝 Community Hub**: Connect with other women, participate in discussion forums, and share experiences.
- **🏥 Health & Wellness**: Curated resources and information specifically for women's health.
- **📋 Government Schemes**: Stay informed about the latest government initiatives and schemes designed for women.
- **🔐 Secure Auth & API**: Robust OTP-based authentication and token-protected API endpoints for a safe experience.
- **🌍 Multi-lingual Support**: Access the platform in multiple languages (i18next).
- **📄 Professional Certificates**: Earn and download PDF certificates upon course completion.

---

## 🛠️ Tech Stack

### Frontend (Mobile App)
- **Framework**: [React Native](https://reactnative.dev/) with [Expo](https://expo.dev/)
- **Language**: TypeScript
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Data Fetching**: [TanStack Query](https://tanstack.com/query/latest) (React Query)
- **Navigation**: [React Navigation](https://reactnavigation.org/)
- **UI Components**: custom styles, [Lottie Animations](https://lottiefiles.com/), [React Native Chart Kit](https://github.com/indiecodermm/react-native-chart-kit)

### Backend (API Service)
- **Framework**: [Node.js](https://nodejs.org/) with [Express.js](https://expressjs.com/)
- **Database ORM**: [Prisma](https://www.prisma.io/)
- **Type Safety**: TypeScript, Zod (Schema validation)
- **Security**: JWT (JSON Web Tokens), bcryptjs

### External Tools & Infrastructure
- **Media Storage**: [Cloudinary](https://cloudinary.com/) (Managed image/video hosting)
- **Caching & OTP**: [Redis](https://redis.io/) (Upstash/IORedis for fast session/OTP handling)
- **Database**: PostgreSQL / MongoDB (Prisma compatible)

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- npm / yarn
- Expo Go installed on your mobile device (to test the app)

### 1. Set Up the Backend
First, navigate to the backend directory and set up the server:
```bash
cd sakhi-backend
npm install
# Ensure you have your .env file configured (DATABASE_URL, REDIS_URL, etc.)
npm run dev
```

### 2. Set Up the Mobile App
Open a new terminal and start the mobile application:
```bash
cd sakhi-app
npm install
npx expo run
```

---

## 📂 Project Structure

```text
fieldproject/
├── sakhi-app/               # React Native Mobile Application
│   ├── src/                 # Source code (screens, components, store, etc.)
│   └── assets/              # Static assets (images, icons)
├── sakhi-backend/           # Node.js Express Backend
│   ├── src/                 # Source code (routes, controllers, models)
│   └── prisma/              # Database schema and migrations
└── README.md                # Project documentation
```

---

## 🙌 Acknowledgments
Built with ❤️ for the women of India. Special thanks to the React Native and Open Source communities for the powerful tools that made this possible.

---

**Built by [Tanvi Jagade](https://github.com/haze-helloworld)**
