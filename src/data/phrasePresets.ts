import type { SupportedLanguage } from '../types';

export interface LanguageConfig {
  code: SupportedLanguage;
  nativeLabel: string;
  englishLabel: string;
  bcp47: string;
  tapToSpeak: string;
  listeningText: string;
  speakPrompt: string;
  inputPlaceholder: string;
  welcomeMessage: string;
}

export const LANGUAGE_CONFIGS: Record<SupportedLanguage, LanguageConfig> = {
  te: {
    code: 'te',
    nativeLabel: 'తెలుగు',
    englishLabel: 'Telugu',
    bcp47: 'te-IN',
    tapToSpeak: 'మాట్లాడడానికి నొక్కండి',
    listeningText: 'వింటున్నాను... మాట్లాడండి',
    speakPrompt: 'మీ ఆరోగ్య సమస్య, ఊరు లేదా కావలసిన డాక్టర్ పేరు చెప్పండి.',
    inputPlaceholder: 'లేదా ఇక్కడ తెలుగు / ఇంగ్లీష్‌లో టైప్ చేయండి...',
    welcomeMessage:
      'నమస్కారం! నేను బోల్. మీ ఊరు మరియు ఆరోగ్య సమస్య చెబితే దగ్గరలోని డాక్టర్ అపాయింట్‌మెంట్ బుక్ చేస్తాను.',
  },
  hi: {
    code: 'hi',
    nativeLabel: 'हिन्दी',
    englishLabel: 'Hindi',
    bcp47: 'hi-IN',
    tapToSpeak: 'बोलने के लिए दबाएं',
    listeningText: 'सुन रहा हूँ... बोलिए',
    speakPrompt: 'अपनी परेशानी, शहर या डॉक्टर का नाम बोलकर बताएं।',
    inputPlaceholder: 'या यहाँ हिंदी / हिंग्लिश में लिखें...',
    welcomeMessage:
      'नमस्ते! मैं बोल हूँ। अपनी बीमारी या शहर बताएं, मैं पास के डॉक्टर की अपॉइंटमेंट बुक कर दूँगा।',
  },
  ta: {
    code: 'ta',
    nativeLabel: 'தமிழ்',
    englishLabel: 'Tamil',
    bcp47: 'ta-IN',
    tapToSpeak: 'பேச அழுத்தவும்',
    listeningText: 'கேட்கிறேன்... பேசுங்கள்',
    speakPrompt: 'உங்கள் உடல்நலப் பிரச்சனை, ஊர் அல்லது மருத்துவர் பெயரைச் சொல்லுங்கள்.',
    inputPlaceholder: 'அல்லது இங்கே தமிழ் / ஆங்கிலத்தில் தட்டச்சு செய்யவும்...',
    welcomeMessage:
      'வணக்கம்! நான் போல். உங்கள் ஊர் மற்றும் உடல்நலத் தேவையைச் சொன்னால் அருகிலுள்ள மருத்துவரிடம் நேரம் பதிவு செய்வேன்.',
  },
  en: {
    code: 'en',
    nativeLabel: 'English',
    englishLabel: 'English',
    bcp47: 'en-IN',
    tapToSpeak: 'Tap to Speak',
    listeningText: 'Listening... Speak naturally',
    speakPrompt: 'Speak your symptom, town, or preferred doctor in any language.',
    inputPlaceholder: 'Or type a message in English, Telugu, Hindi, or Tamil...',
    welcomeMessage:
      'Namaste! I am Bol. Tell me what kind of doctor you need, your town, and when you want to visit.',
  },
};

export interface SpokenDemoPhrase {
  id: string;
  language: SupportedLanguage;
  tag: string;
  spokenText: string;
  translation: string;
}

export const SPOKEN_DEMO_PHRASES: SpokenDemoPhrase[] = [
  {
    id: 'demo-te-1',
    language: 'te',
    tag: 'Telugu · Fever in Warangal',
    spokenText: 'నాకు జ్వరం ఉంది, వరంగల్ దగ్గర డాక్టర్ కావాలి',
    translation: 'I have fever, need a doctor near Warangal',
  },
  {
    id: 'demo-hi-1',
    language: 'hi',
    tag: 'Hindi · Child Specialist',
    spokenText: 'कल सुबह लखनऊ में बच्चों के डॉक्टर का अपॉइंटमेंट चाहिए',
    translation: 'Need a child specialist tomorrow morning in Lucknow',
  },
  {
    id: 'demo-ta-1',
    language: 'ta',
    tag: 'Tamil · Knee Pain',
    spokenText: 'எனக்கு முழங்கால் வலி, திருச்சியில் நாளை காலை டாக்டர் வேண்டும்',
    translation: 'I have knee pain, need a doctor in Trichy tomorrow morning',
  },
  {
    id: 'demo-mix-1',
    language: 'en',
    tag: 'Mixed · Family Booking',
    spokenText: 'Book Dr. Lakshmi tomorrow morning in Guntur for baby Raju',
    translation: 'Direct doctor + slot + patient booking',
  },
];
