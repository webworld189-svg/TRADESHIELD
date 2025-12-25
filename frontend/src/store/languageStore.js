import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useLanguageStore = create(
  persist(
    (set) => ({
      language: 'en',
      
      setLanguage: (lang) => {
        set({ language: lang });
      },
      
      toggleLanguage: () => {
        set((state) => ({
          language: state.language === 'en' ? 'hi' : 'en'
        }));
      },
    }),
    {
      name: 'tradeshield-language',
    }
  )
);

// Translation keys (UI only - no logic)
export const translations = {
  en: {
    // Header
    signIn: 'Sign In',
    startTrading: 'Start Trading',
    
    // Hero
    heroTitle: 'Trade with',
    heroTitleHighlight: 'Automated Protection',
    heroSubtitle: 'Advanced trading platform with built-in risk management, real-time option chain analytics, and AI-powered scanners.',
    startFreeTrial: 'Start Free Trial',
    watchDemo: 'Watch Demo',
    
    // Sections
    professionalTradingTools: 'Professional Trading Tools',
    everythingYouNeed: 'Everything you need to trade like a professional',
    realTimeOptionChain: 'Real-Time Option Chain Analytics',
    professionalGradeChain: 'Professional-grade option chain with live Greeks and IV analysis',
    aiPoweredScanners: 'AI-Powered Stock Scanners',
    findOpportunities: 'Find trading opportunities with advanced pattern recognition',
    topGainers: 'Top Gainers',
    topLosers: 'Top Losers',
    exploreAllScanners: 'Explore All Scanners',
    viewFullOptionChain: 'View Full Option Chain',
    readyToStart: 'Ready to Start Trading?',
    joinThousands: 'Join thousands of traders using TradeShield for professional-grade trading with automated risk management.',
    createFreeAccount: 'Create Free Account',
    
    // Footer
    product: 'Product',
    company: 'Company',
    support: 'Support',
    legal: 'Legal & Policies',
    resources: 'Resources',
    trust: 'Trust & Compliance',
    aboutUs: 'About Us',
    contactUs: 'Contact Us',
    careers: 'Careers',
    features: 'Features',
    scanner: 'Scanner',
    charts: 'Charts',
    education: 'Education',
    privacyPolicy: 'Privacy Policy',
    termsConditions: 'Terms & Conditions',
    disclaimer: 'Disclaimer',
    riskDisclosure: 'Risk Disclosure',
    refundPolicy: 'Refund Policy',
    cookiePolicy: 'Cookie Policy',
    dataProtection: 'Data Protection',
    gdpr: 'GDPR',
    noInvestmentAdvice: 'No Investment Advice',
    blog: 'Blog',
    helpCenter: 'Help Center',
    faqs: 'FAQs',
    securePlatform: 'Secure Platform Notice',
    dataPrivacy: 'Data Privacy Notice',
    complianceStatement: 'Compliance Statement',
    allRightsReserved: 'All rights reserved',
    tradingInvolvesRisk: 'Trading involves risk',
  },
  hi: {
    // Header
    signIn: 'साइन इन',
    startTrading: 'ट्रेडिंग शुरू करें',
    
    // Hero
    heroTitle: 'के साथ ट्रेड करें',
    heroTitleHighlight: 'स्वचालित सुरक्षा',
    heroSubtitle: 'अंतर्निहित जोखिम प्रबंधन, वास्तविक समय विकल्प श्रृंखला विश्लेषण, और AI-संचालित स्कैनर के साथ उन्नत ट्रेडिंग प्लेटफॉर्म।',
    startFreeTrial: 'मुफ्त ट्रायल शुरू करें',
    watchDemo: 'डेमो देखें',
    
    // Sections
    professionalTradingTools: 'व्यावसायिक ट्रेडिंग टूल',
    everythingYouNeed: 'व्यावसायिक रूप से ट्रेड करने के लिए आपको जो कुछ चाहिए',
    realTimeOptionChain: 'रियल-टाइम विकल्प श्रृंखला विश्लेषण',
    professionalGradeChain: 'लाइव ग्रीक्स और IV विश्लेषण के साथ व्यावसायिक-ग्रेड विकल्प श्रृंखला',
    aiPoweredScanners: 'AI-संचालित स्टॉक स्कैनर',
    findOpportunities: 'उन्नत पैटर्न पहचान के साथ ट्रेडिंग अवसर खोजें',
    topGainers: 'शीर्ष लाभ',
    topLosers: 'शीर्ष हानि',
    exploreAllScanners: 'सभी स्कैनर देखें',
    viewFullOptionChain: 'पूरी विकल्प श्रृंखला देखें',
    readyToStart: 'ट्रेडिंग शुरू करने के लिए तैयार?',
    joinThousands: 'स्वचालित जोखिम प्रबंधन के साथ व्यावसायिक-ग्रेड ट्रेडिंग के लिए TradeShield का उपयोग करने वाले हजारों ट्रेडर्स में शामिल हों।',
    createFreeAccount: 'मुफ्त खाता बनाएं',
    
    // Footer
    product: 'उत्पाद',
    company: 'कंपनी',
    support: 'सहायता',
    legal: 'कानूनी और नीतियां',
    resources: 'संसाधन',
    trust: 'विश्वास और अनुपालन',
    aboutUs: 'हमारे बारे में',
    contactUs: 'संपर्क करें',
    careers: 'करियर',
    features: 'विशेषताएं',
    scanner: 'स्कैनर',
    charts: 'चार्ट',
    education: 'शिक्षा',
    privacyPolicy: 'गोपनीयता नीति',
    termsConditions: 'नियम और शर्तें',
    disclaimer: 'अस्वीकरण',
    riskDisclosure: 'जोखिम प्रकटीकरण',
    refundPolicy: 'रिफंड नीति',
    cookiePolicy: 'कुकी नीति',
    dataProtection: 'डेटा संरक्षण',
    gdpr: 'GDPR',
    noInvestmentAdvice: 'कोई निवेश सलाह नहीं',
    blog: 'ब्लॉग',
    helpCenter: 'सहायता केंद्र',
    faqs: 'अक्सर पूछे जाने वाले प्रश्न',
    securePlatform: 'सुरक्षित प्लेटफॉर्म नोटिस',
    dataPrivacy: 'डेटा गोपनीयता नोटिस',
    complianceStatement: 'अनुपालन बयान',
    allRightsReserved: 'सभी अधिकार सुरक्षित',
    tradingInvolvesRisk: 'ट्रेडिंग में जोखिम शामिल है',
  }
};

