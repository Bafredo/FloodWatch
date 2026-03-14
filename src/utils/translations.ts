import { Translations, Language } from '@/types/flood';

export const translations: Translations = {
  'app.title': { en: 'Flood Early Warning System', sw: 'Mfumo wa Onyo la Mapema ya Mafuriko', hi: 'बाढ़ पूर्व चेतावनी प्रणाली' },
  'nav.dashboard': { en: 'Dashboard', sw: 'Dashibodi', hi: 'डैशबोर्ड' },
  'nav.alerts': { en: 'Alerts', sw: 'Tahadhari', hi: 'अलर्ट' },
  'nav.historical': { en: 'Historical', sw: 'Kihistoria', hi: 'ऐतिहासिक' },
  'nav.register': { en: 'Register', sw: 'Jisajili', hi: 'पंजीकरण' },
  'nav.admin': { en: 'Admin', sw: 'Msimamizi', hi: 'व्यवस्थापक' },
  'risk.green': { en: 'Normal', sw: 'Kawaida', hi: 'सामान्य' },
  'risk.yellow': { en: 'Watch', sw: 'Angalia', hi: 'निगरानी' },
  'risk.orange': { en: 'Warning', sw: 'Onyo', hi: 'चेतावनी' },
  'risk.red': { en: 'Critical', sw: 'Hatari', hi: 'गंभीर' },
  'station.waterLevel': { en: 'Water Level', sw: 'Kiwango cha Maji', hi: 'जल स्तर' },
  'station.rainfall': { en: 'Rainfall', sw: 'Mvua', hi: 'वर्षा' },
  'station.soilMoisture': { en: 'Soil Moisture', sw: 'Unyevu wa Udongo', hi: 'मिट्टी की नमी' },
  'station.battery': { en: 'Battery', sw: 'Betri', hi: 'बैटरी' },
  'station.rateOfRise': { en: 'Rate of Rise', sw: 'Kiwango cha Kupanda', hi: 'वृद्धि दर' },
  'pred.6h': { en: '6h Prediction', sw: 'Utabiri wa Saa 6', hi: '6 घंटे का पूर्वानुमान' },
  'pred.12h': { en: '12h Prediction', sw: 'Utabiri wa Saa 12', hi: '12 घंटे का पूर्वानुमान' },
  'pred.24h': { en: '24h Prediction', sw: 'Utabiri wa Saa 24', hi: '24 घंटे का पूर्वानुमान' },
  'register.title': { en: 'Register for SMS Alerts', sw: 'Jisajili kwa Tahadhari za SMS', hi: 'SMS अलर्ट के लिए पंजीकरण करें' },
  'register.phone': { en: 'Phone Number', sw: 'Nambari ya Simu', hi: 'फोन नंबर' },
  'register.language': { en: 'Preferred Language', sw: 'Lugha Unayopendelea', hi: 'पसंदीदा भाषा' },
  'register.submit': { en: 'Register', sw: 'Jisajili', hi: 'पंजीकरण करें' },
  'register.success': { en: 'Registration successful! You will receive a verification SMS.', sw: 'Usajili umefaulu! Utapokea SMS ya uthibitisho.', hi: 'पंजीकरण सफल! आपको एक सत्यापन SMS प्राप्त होगा।' },
  'admin.title': { en: 'Admin Panel', sw: 'Paneli ya Msimamizi', hi: 'व्यवस्थापक पैनल' },
  'admin.stations': { en: 'Manage Stations', sw: 'Simamia Vituo', hi: 'स्टेशन प्रबंधन' },
  'admin.users': { en: 'Registered Users', sw: 'Watumiaji Waliosajiliwa', hi: 'पंजीकृत उपयोगकर्ता' },
  'admin.sendAlert': { en: 'Send Manual Alert', sw: 'Tuma Tahadhari ya Mikono', hi: 'मैन्युअल अलर्ट भेजें' },
};

export function t(key: string, lang: Language): string {
  return translations[key]?.[lang] || translations[key]?.en || key;
}
