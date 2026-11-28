import type {
  ConversationSessionState,
  ConverseResponse,
  Doctor,
  DoctorSlot,
  SupportedLanguage,
} from '../types';
import { ClinicStore } from './clinicsData';

const TOWN_KEYWORDS: Record<string, string[]> = {
  Warangal: ['warangal', 'hanamkonda', 'వరంగల్', 'హన్మకొండ', 'वारंगल'],
  Guntur: ['guntur', 'గుంటూరు', 'गुंटूर'],
  Vellore: ['vellore', 'katpadi', 'வேலூர்', 'காட்பாடி', 'వెల్లూరు'],
  Tiruchirappalli: ['trichy', 'tiruchirappalli', 'srirangam', 'திருச்சி', 'ஸ்ரீரங்கம்'],
  Lucknow: ['lucknow', 'alambagh', 'लखनऊ', 'आलमबाग'],
  Varanasi: ['varanasi', 'ramnagar', 'banaras', 'वाराणसी', 'बनारस'],
  Karimnagar: ['karimnagar', 'కరీంనగర్', 'करीमनगर'],
};

const SPECIALTY_KEYWORDS: Record<string, string[]> = {
  'General Physician': [
    'fever', 'cold', 'cough', 'headache', 'bp', 'sugar', 'diabetes', 'general', 'physician', 'weakness', 'stomach',
    'జ్వరం', 'దగ్గు', 'జలుబు', 'నొప్పి', 'షుగర్', 'బీపీ', 'jwaram', 'daggu', 'jalubu',
    'बुखार', 'खांसी', 'जुकाम', 'सरदर्द', 'bukhar', 'khansi', 'tabiyat', 'doctor',
    'காய்ச்சல்', 'சளி', 'இருமல்', 'kaichal', 'sali', 'irumal',
  ],
  Pediatrician: [
    'child', 'baby', 'kid', 'kids', 'pediatric', 'pediatrician', 'son', 'daughter', 'vaccine', 'vaccination',
    'పిల్లల', 'పిల్లలు', 'పాప', 'బాబు', 'pillala', 'pilla', 'chinna',
    'बच्चा', 'बच्चों', 'बच्चे', 'शिशु', 'baccha', 'bacchon', 'bacha', 'bachche',
    'குழந்தை', 'குழந்தைகள்', 'பாப்பா', 'kuzhandhai', 'pappa',
  ],
  Gynecologist: [
    'gynec', 'gynecologist', 'pregnancy', 'pregnant', 'women', 'woman', 'lady', 'mother', 'maternal', 'period',
    'స్త్రీల', 'గర్భవతి', 'మహిళా', 'ఆడవాళ్ళ', 'mahila', 'garbhavati',
    'महिला', 'गर्भवती', 'औरत', 'लेडी', 'mahila', 'aurat', 'lady doctor',
    'மகளிர்', 'கர்ப்பிணி', 'பெண்கள்', 'pengal',
  ],
  Orthopedic: [
    'bone', 'joint', 'knee', 'back', 'fracture', 'ortho', 'orthopedic', 'shoulder', 'leg pain',
    'ఎముక', 'కీళ్ల', 'మోకాలు', 'నడుము', 'kaalu', 'mokaalu',
    'हड्डी', 'जोड़', 'घुटने', 'कमर', 'ghutne', 'haddi', 'kamar',
    'எலும்பு', 'மூட்டு', 'முழங்கால்', 'முதுகு', 'moottu', 'muzhangaal', 'elumbu',
  ],
  'Eye Specialist': [
    'eye', 'eyes', 'vision', 'cataract', 'glasses',
    'కంటి', 'కళ్ళు', 'kanti', 'kallu',
    'आँख', 'आंख', 'आँखों', 'नजर', 'aankh', 'aankhon',
    'கண்', 'கண்கள்', 'kann',
  ],
};

const NON_NAME_WORDS = new Set([
  'fever', 'cold', 'cough', 'pain', 'checkup', 'today', 'tomorrow', 'morning', 'evening',
  'doctor', 'clinic', 'appointment', 'slot', 'yes', 'no', 'ok', 'okay', 'please', 'book',
  'confirm', 'warangal', 'guntur', 'lucknow', 'varanasi', 'vellore', 'trichy', 'karimnagar',
  'my', 'the', 'a', 'an', 'me', 'us', 'this', 'that', 'is', 'am', 'are',
]);

export function detectLanguage(text: string, preferred: SupportedLanguage | 'auto'): SupportedLanguage {
  if (/[\u0C00-\u0C7F]/.test(text)) return 'te';
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta';

  const lower = text.toLowerCase();
  const teHits = ['naaku', 'kavali', 'repu', 'udayam', 'sayantram', 'cheyandi', 'peru', 'undhi', 'undi', 'amma', 'garu', 'ee roju'].filter((w) =>
    lower.includes(w)
  ).length;
  const hiHits = ['mujhe', 'chahiye', 'kal', 'subah', 'shaam', 'bukhar', 'karo', 'naam', 'mera', 'aaj', 'baje', 'ke liye'].filter((w) =>
    lower.includes(w)
  ).length;
  const taHits = ['enakku', 'venum', 'naalai', 'kaalai', 'maalai', 'pannunga', 'peyar', 'irukku', 'indru', 'maruthuvar'].filter((w) =>
    lower.includes(w)
  ).length;

  if (teHits > hiHits && teHits > taHits && teHits > 0) return 'te';
  if (hiHits > teHits && hiHits > taHits && hiHits > 0) return 'hi';
  if (taHits > teHits && taHits > hiHits && taHits > 0) return 'ta';

  return preferred === 'auto' ? 'en' : preferred;
}

function detectTown(text: string): string | undefined {
  const lower = text.toLowerCase();
  for (const [town, kws] of Object.entries(TOWN_KEYWORDS)) {
    if (kws.some((k) => lower.includes(k))) return town;
  }
  return undefined;
}

function detectSpecialty(text: string): string | undefined {
  const lower = text.toLowerCase();
  const ordered = ['Pediatrician', 'Gynecologist', 'Orthopedic', 'Eye Specialist', 'General Physician'];
  for (const spec of ordered) {
    if (SPECIALTY_KEYWORDS[spec].some((k) => lower.includes(k))) {
      return spec;
    }
  }
  return undefined;
}

function detectDay(text: string): 'today' | 'tomorrow' | undefined {
  const lower = text.toLowerCase();
  if (/(tomorrow|repu|రేపు|kal|कल|naalai|நாளை)/.test(lower)) return 'tomorrow';
  if (/(today|ee roju|ఈరోజు|aaj|आज|indru|இன்று)/.test(lower)) return 'today';
  return undefined;
}

function detectPeriod(text: string): 'morning' | 'evening' | undefined {
  const lower = text.toLowerCase();
  if (/(morning|udayam|ఉదయం|subah|सुबह|kaalai|காலை|\bam\b)/.test(lower)) return 'morning';
  if (/(evening|night|sayantram|సాయంత్రం|shaam|शाम|maalai|மாலை|\bpm\b)/.test(lower)) return 'evening';
  return undefined;
}

function isAffirmative(text: string): boolean {
  const lower = text.toLowerCase().trim();
  return /^(yes|yeah|ok|okay|sure|confirm|book|ha|haan|haa|ji|avunu|sare|cheyandi|aama|sari|pannunga|హా|అవును|సరే|हाँ|जी|हां|ஆம்|சரி)/.test(
    lower
  ) || /(confirm|book it|book karo|book cheyandi|book pannunga|proceed)/.test(lower);
}

function isViewBookings(text: string): boolean {
  const lower = text.toLowerCase();
  return /(my appointment|my booking|show booking|check booking|appointments|bookings|నా బుకింగ్|मेरी अपॉइंटमेंट|बुकिंग दिखाओ|என் அப்பாயின்ட்மென்ட்)/.test(
    lower
  );
}

function isValidCandidateName(candidate: string): boolean {
  const cleaned = candidate.trim();
  if (cleaned.length < 2 || cleaned.length > 36) return false;
  if (/\d/.test(cleaned)) return false;
  const words = cleaned.toLowerCase().split(/\s+/);
  if (words.every((w) => NON_NAME_WORDS.has(w))) return false;
  if (detectTown(cleaned) || detectSpecialty(cleaned) || detectDay(cleaned) || detectPeriod(cleaned)) {
    return false;
  }
  return true;
}

function extractName(text: string, step: ConversationSessionState['step']): string | undefined {
  const explicitPatterns = [
    /(?:my name is|patient name is|patient is|name is|call me|i am|i'm|this is)\s+([a-zA-Z\u0900-\u097F\u0C00-\u0C7F\u0B80-\u0BFF .]{2,32})/i,
    /(?:naa peru|na peru|నా పేరు|పేరు)\s+([a-zA-Z\u0C00-\u0C7F .]{2,32})/i,
    /(?:mera naam|naam|मेरा नाम|नाम)\s+([a-zA-Z\u0900-\u097F .]{2,32})/i,
    /(?:en peyar|peyar|என் பெயர்|பெயர்)\s+([a-zA-Z\u0B80-\u0BFF .]{2,32})/i,
    /(?:for patient|for my mother|for my father|for my son|for my daughter|for baby)\s+([a-zA-Z\u0900-\u097F\u0C00-\u0C7F\u0B80-\u0BFF .]{2,32})/i,
  ];
  for (const re of explicitPatterns) {
    const m = text.match(re);
    if (m?.[1]) {
      const candidate = m[1]
        .replace(/\b(hai|undi|irukku|garu|ji|please|book|confirm)\b/gi, '')
        .trim();
      if (isValidCandidateName(candidate)) {
        return candidate;
      }
    }
  }

  // If the assistant just asked for the patient's name (awaiting_name or choosing_doctor without a name),
  // accept a bare name response like "Sampreethi" or "Ravi Kumar".
  if (step === 'awaiting_name' || step === 'choosing_doctor') {
    const cleaned = text
      .replace(/^(my name is|name is|i am|i'm|mera naam|naa peru|en peyar|for)\s+/i, '')
      .replace(/\b(hai|undi|irukku|garu|ji|please)\b/gi, '')
      .trim();
    if (!isAffirmative(cleaned) && isValidCandidateName(cleaned) && cleaned.split(/\s+/).length <= 3) {
      return cleaned;
    }
  }

  return undefined;
}

function findDoctorMentioned(text: string, doctors: Doctor[]): Doctor | undefined {
  const lower = text.toLowerCase();
  for (const doc of doctors) {
    const last = doc.name.replace('Dr. ', '').toLowerCase().split(' ')[0];
    if (lower.includes(last) || lower.includes(doc.name.toLowerCase())) {
      return doc;
    }
  }
  if (/(first|1st|one|మొదటి|पहला|முதல்)/.test(lower) && doctors[0]) return doctors[0];
  if (/(second|2nd|two|రెండవ|दूसरा|இரண்டாவது)/.test(lower) && doctors[1]) return doctors[1];
  return undefined;
}

function pickBestSlot(
  doctor: Doctor,
  preferredDay?: 'today' | 'tomorrow',
  preferredPeriod?: 'morning' | 'evening',
  text?: string
): DoctorSlot | undefined {
  const available = doctor.slots.filter((s) => s.available);
  if (!available.length) return undefined;

  if (text) {
    const timeMatch = text.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/i);
    if (timeMatch) {
      const hr = timeMatch[1].padStart(2, '0');
      const byHour = available.find((s) => s.time.startsWith(hr) || s.time.startsWith(timeMatch[1]));
      if (byHour && (!preferredDay || byHour.day === preferredDay)) return byHour;
    }
  }

  const exact = available.find(
    (s) =>
      (!preferredDay || s.day === preferredDay) &&
      (!preferredPeriod || s.period === preferredPeriod)
  );
  if (exact) return exact;

  if (preferredDay) {
    const sameDay = available.find((s) => s.day === preferredDay);
    if (sameDay) return sameDay;
  }

  return available[0];
}

function dayWord(lang: SupportedLanguage, day: 'today' | 'tomorrow'): string {
  const map: Record<SupportedLanguage, Record<'today' | 'tomorrow', string>> = {
    te: { today: 'ఈరోజు', tomorrow: 'రేపు' },
    hi: { today: 'आज', tomorrow: 'कल' },
    ta: { today: 'இன்று', tomorrow: 'நாளை' },
    en: { today: 'today', tomorrow: 'tomorrow' },
  };
  return map[lang][day];
}

function formatDoctorsListPrompt(
  lang: SupportedLanguage,
  docs: Doctor[],
  preferredDay?: 'today' | 'tomorrow',
  preferredPeriod?: 'morning' | 'evening'
): { reply: string; quickReplies: string[] } {
  const top = docs.slice(0, 2);
  const first = top[0];
  const slot1 = pickBestSlot(first, preferredDay, preferredPeriod);
  const slotStr1 = slot1 ? `${dayWord(lang, slot1.day)} ${slot1.time}` : '';

  if (lang === 'te') {
    const listText = top
      .map(
        (d, idx) =>
          `${idx + 1}. ${d.localNames.te} (${d.localSpecialties.te}) — ${d.clinicName}, ${d.town}, ఫీజు ₹${d.feeInr}`
      )
      .join('\n');
    return {
      reply: `మీ దగ్గరలో ఉన్న డాక్టర్లు:\n${listText}\n\n${first.localNames.te} గారితో ${slotStr1} స్లాట్ ఖాళీగా ఉంది. నేను దీనిని బుక్ చేయనా? పేషెంట్ పేరు చెప్పండి.`,
      quickReplies: [
        `${first.name} తో బుక్ చేయండి`,
        slot1 ? `${slotStr1} స్లాట్ బుక్ చేయండి` : 'మరో సమయం చూపించు',
      ],
    };
  }

  if (lang === 'hi') {
    const listText = top
      .map(
        (d, idx) =>
          `${idx + 1}. ${d.localNames.hi} (${d.localSpecialties.hi}) — ${d.clinicName}, ${d.town}, फीस ₹${d.feeInr}`
      )
      .join('\n');
    return {
      reply: `आपके पास ये डॉक्टर उपलब्ध हैं:\n${listText}\n\n${first.localNames.hi} के पास ${slotStr1} का समय खाली है। क्या मैं यह अपॉइंटमेंट बुक कर दूँ? कृपया मरीज का नाम बताएं।`,
      quickReplies: [
        `${first.name} के साथ बुक करें`,
        slot1 ? `${slotStr1} का समय बुक करें` : 'दूसरा समय दिखाएं',
      ],
    };
  }

  if (lang === 'ta') {
    const listText = top
      .map(
        (d, idx) =>
          `${idx + 1}. ${d.localNames.ta} (${d.localSpecialties.ta}) — ${d.clinicName}, ${d.town}, கட்டணம் ₹${d.feeInr}`
      )
      .join('\n');
    return {
      reply: `உங்களுக்கு அருகிலுள்ள மருத்துவர்கள்:\n${listText}\n\n${first.localNames.ta} அவர்களிடம் ${slotStr1} நேரம் காலியாக உள்ளது. இதை பதிவு செய்யலாமா? நோயாளியின் பெயரைச் சொல்லுங்கள்.`,
      quickReplies: [
        `${first.name} உடன் பதிவு செய்`,
        slot1 ? `${slotStr1} நேரம் பதிவு செய்` : 'வேறு நேரம் காட்டு',
      ],
    };
  }

  const listText = top
    .map(
      (d, idx) =>
        `${idx + 1}. ${d.name} (${d.specialty}) — ${d.clinicName}, ${d.town}, Fee ₹${d.feeInr}`
    )
    .join('\n');
  return {
    reply: `Here are nearby doctors available:\n${listText}\n\n${first.name} has an open slot ${slotStr1}. Would you like me to book this? Please tell me the patient's name.`,
    quickReplies: [`Book ${first.name} for ${slotStr1}`, 'Show evening slots'],
  };
}

export function processVoiceOfflineNlu(
  store: ClinicStore,
  message: string,
  preferredLang: SupportedLanguage | 'auto',
  prevState?: ConversationSessionState
): ConverseResponse {
  const lang = detectLanguage(message, preferredLang);
  const state: ConversationSessionState = { ...(prevState || { step: 'idle' }) };

  if (isViewBookings(message)) {
    const active = store.appointments.filter((a) => a.status === 'confirmed');
    const summary =
      active.length === 0
        ? lang === 'te'
          ? 'ప్రస్తుతం మీకు ఎలాంటి అపాయింట్‌మెంట్లు లేవు.'
          : lang === 'hi'
          ? 'अभी आपकी कोई बुकिंग नहीं है।'
          : lang === 'ta'
          ? 'தற்போது உங்களுக்கு எந்த முன்பதிவும் இல்லை.'
          : 'You have no active appointments right now.'
        : active
            .slice(0, 2)
            .map((a) => `${a.tokenNumber}: ${a.doctorName} (${dayWord(lang, a.day)} ${a.slotTime})`)
            .join('; ');

    const prefix: Record<SupportedLanguage, string> = {
      te: `మీ అపాయింట్‌మెంట్లు: ${summary}. కొత్త బుకింగ్ కావాలంటే డాక్టర్ లేదా సమస్య చెప్పండి.`,
      hi: `आपकी बुकिंग: ${summary}। नई बुकिंग के लिए अपनी समस्या या डॉक्टर बताएं।`,
      ta: `உங்கள் முன்பதிவுகள்: ${summary}. புதிய பதிவு செய்ய மருத்துவரைச் சொல்லுங்கள்.`,
      en: `Your upcoming bookings: ${summary}. Speak a symptom or town to book another visit.`,
    };
    return {
      replyText: prefix[lang],
      speechText: prefix[lang],
      detectedLanguage: lang,
      engineUsed: 'offline-nlu',
      sessionState: { step: 'idle' },
      matchedDoctors: [],
      quickReplies:
        lang === 'te'
          ? ['జ్వరం డాక్టర్ కావాలి', 'పిల్లల డాక్టర్ చూపించు']
          : lang === 'hi'
          ? ['बुखार के डॉक्टर चाहिए', 'कल सुबह अपॉइंटमेंट बुक करें']
          : lang === 'ta'
          ? ['காய்ச்சலுக்கு டாக்டர் வேண்டும்', 'நாளை காலை நேரம்']
          : ['Find fever doctor nearby', 'Book child specialist tomorrow'],
    };
  }

  const town = detectTown(message) || state.town;
  const specialty = detectSpecialty(message) || state.specialty;
  const day = detectDay(message) || state.selectedDay;
  const period = detectPeriod(message);
  const mentionedDoc = findDoctorMentioned(message, store.doctors);
  const newlyExtractedName = extractName(message, state.step);
  const patientName = newlyExtractedName || state.patientName;

  if (town) state.town = town;
  if (specialty) state.specialty = specialty;
  if (day) state.selectedDay = day;
  if (patientName) state.patientName = patientName;

  if (
    state.matchedDoctorId &&
    state.selectedSlotId &&
    state.patientName &&
    (isAffirmative(message) || state.step === 'awaiting_confirm')
  ) {
    const result = store.bookAppointment({
      doctorId: state.matchedDoctorId,
      slotId: state.selectedSlotId,
      patientName: state.patientName,
      language: lang,
      reason: state.specialty || 'Health Checkup',
    });

    if (result.appointment) {
      const apt = result.appointment;
      const dWord = dayWord(lang, apt.day);
      const confirmMessages: Record<SupportedLanguage, string> = {
        te: `ధన్యవాదాలు! ${apt.patientName} గారి కోసం ${apt.doctorName} (${apt.clinicName}, ${apt.town}) అపాయింట్‌మెంట్ ${dWord} ${apt.slotTime} కి ఖరారైంది. మీ టోకెన్ నంబర్ ${apt.tokenNumber}. సమయానికి ముందు వాయిస్ రిమైండర్ వస్తుంది.`,
        hi: `धन्यवाद! ${apt.patientName} जी के लिए ${apt.doctorName} (${apt.clinicName}, ${apt.town}) का अपॉइंटमेंट ${dWord} ${apt.slotTime} बजे बुक हो गया है। आपका टोकन नंबर ${apt.tokenNumber} है। समय से पहले आपको वॉयस रिमाइंडर मिलेगा।`,
        ta: `நன்றி! ${apt.patientName} அவர்களுக்கு ${apt.doctorName} (${apt.clinicName}, ${apt.town}) உடன் ${dWord} ${apt.slotTime} மணிக்கு முன்பதிவு உறுதியானது. டோக்கன் எண் ${apt.tokenNumber}. நேரத்திற்கு முன் குரல் நினைவூட்டல் வரும்.`,
        en: `Confirmed! Appointment booked for ${apt.patientName} with ${apt.doctorName} at ${apt.clinicName}, ${apt.town} for ${dWord} at ${apt.slotTime}. Token number is ${apt.tokenNumber}. A voice reminder is scheduled.`,
      };

      return {
        replyText: confirmMessages[lang],
        speechText: confirmMessages[lang],
        detectedLanguage: lang,
        engineUsed: 'offline-nlu',
        sessionState: { step: 'completed' },
        matchedDoctors: store.doctors.filter((d) => d.id === apt.doctorId),
        createdAppointment: apt,
        quickReplies:
          lang === 'te'
            ? ['నా బుకింగ్స్ చూపించు', 'మరో అపాయింట్‌మెంట్ బుక్ చేయి']
            : lang === 'hi'
            ? ['मेरी बुकिंग दिखाएं', 'नया अपॉइंटमेंट बुक करें']
            : lang === 'ta'
            ? ['என் பதிவுகளை காட்டு', 'புதிய பதிவு செய்']
            : ['Show my bookings', 'Book another appointment'],
      };
    }
  }

  if (mentionedDoc) {
    state.matchedDoctorId = mentionedDoc.id;
    const slot = pickBestSlot(mentionedDoc, day, period, message);
    if (slot) {
      state.selectedSlotId = slot.id;
      state.selectedSlotTime = slot.time;
      state.selectedDay = slot.day;
    }
  }

  if (state.matchedDoctorId && state.selectedSlotId && !state.patientName) {
    const doc = store.doctors.find((d) => d.id === state.matchedDoctorId)!;
    const slot = doc.slots.find((s) => s.id === state.selectedSlotId);
    const dWord = dayWord(lang, slot?.day || 'tomorrow');
    const askName: Record<SupportedLanguage, string> = {
      te: `సరే, ${doc.localNames.te} గారితో ${dWord} ${slot?.time} స్లాట్ ఎంచుకున్నాను. పేషెంట్ పేరు ఏమిటి?`,
      hi: `ठीक है, मैंने ${doc.localNames.hi} के साथ ${dWord} ${slot?.time} का समय चुना है। कृपया मरीज का नाम बताएं?`,
      ta: `சரி, ${doc.localNames.ta} உடன் ${dWord} ${slot?.time} நேரம் தேர்வு செய்யப்பட்டது. நோயாளியின் பெயர் என்ன?`,
      en: `Great, I selected ${doc.name} for ${dWord} at ${slot?.time}. What is the patient's name?`,
    };
    state.step = 'awaiting_name';
    return {
      replyText: askName[lang],
      speechText: askName[lang],
      detectedLanguage: lang,
      engineUsed: 'offline-nlu',
      sessionState: state,
      matchedDoctors: [doc],
      quickReplies: [],
    };
  }

  if (state.matchedDoctorId && state.selectedSlotId && state.patientName) {
    const doc = store.doctors.find((d) => d.id === state.matchedDoctorId)!;
    const slot = doc.slots.find((s) => s.id === state.selectedSlotId)!;

    if (
      newlyExtractedName ||
      state.step === 'awaiting_name' ||
      /(book|confirm|చేయండి|करो|करें|பதிவு)/.test(message.toLowerCase())
    ) {
      const result = store.bookAppointment({
        doctorId: doc.id,
        slotId: slot.id,
        patientName: state.patientName,
        language: lang,
        reason: state.specialty || 'Consultation',
      });
      if (result.appointment) {
        const apt = result.appointment;
        const dWord = dayWord(lang, apt.day);
        const msg: Record<SupportedLanguage, string> = {
          te: `ఖరారైంది! ${apt.patientName} గారికి ${apt.doctorName} (${apt.clinicName}) లో ${dWord} ${apt.slotTime} కి అపాయింట్‌మెంట్ బుక్ అయింది. టోకెన్ ${apt.tokenNumber}.`,
          hi: `बुक हो गया! ${apt.patientName} जी के लिए ${apt.doctorName} (${apt.clinicName}) में ${dWord} ${apt.slotTime} बजे का अपॉइंटमेंट पक्का है। टोकन नंबर ${apt.tokenNumber} है।`,
          ta: `உறுதியானது! ${apt.patientName} அவர்களுக்கு ${apt.doctorName} (${apt.clinicName}) இல் ${dWord} ${apt.slotTime} மணிக்கு முன்பதிவு முடிந்தது. டோக்கன் ${apt.tokenNumber}.`,
          en: `Booked! ${apt.patientName}'s consultation with ${apt.doctorName} at ${apt.clinicName} is confirmed for ${dWord} at ${apt.slotTime}. Token: ${apt.tokenNumber}.`,
        };
        return {
          replyText: msg[lang],
          speechText: msg[lang],
          detectedLanguage: lang,
          engineUsed: 'offline-nlu',
          sessionState: { step: 'completed' },
          matchedDoctors: [doc],
          createdAppointment: apt,
          quickReplies:
            lang === 'te'
              ? ['నా బుకింగ్స్ చూపించు', 'మరో డాక్టర్ కావాలి']
              : lang === 'hi'
              ? ['मेरी बुकिंग देखें', 'नया अपॉइंटमेंट']
              : lang === 'ta'
              ? ['என் பதிவுகள்', 'புதிய பதிவு']
              : ['View my bookings', 'Book another visit'],
        };
      }
    }

    const dWord = dayWord(lang, slot.day);
    const confirmAsk: Record<SupportedLanguage, string> = {
      te: `${state.patientName} గారి కోసం ${doc.localNames.te} తో ${dWord} ${slot.time} కి బుక్ చేయమంటారా? (ఫీజు ₹${doc.feeInr})`,
      hi: `क्या ${state.patientName} जी के लिए ${doc.localNames.hi} के साथ ${dWord} ${slot.time} बजे बुक कर दूँ? (फीस ₹${doc.feeInr})`,
      ta: `${state.patientName} அவர்களுக்கு ${doc.localNames.ta} உடன் ${dWord} ${slot.time} மணிக்கு பதிவு செய்யலாமா? (கட்டணம் ₹${doc.feeInr})`,
      en: `Should I confirm ${doc.name} for ${state.patientName} ${dWord} at ${slot.time} (Fee ₹${doc.feeInr})?`,
    };
    state.step = 'awaiting_confirm';
    return {
      replyText: confirmAsk[lang],
      speechText: confirmAsk[lang],
      detectedLanguage: lang,
      engineUsed: 'offline-nlu',
      sessionState: state,
      matchedDoctors: [doc],
      quickReplies:
        lang === 'te'
          ? ['అవును, బుక్ చేయండి', 'వేరే సమయం చూపించు']
          : lang === 'hi'
          ? ['हाँ, बुक कर दो', 'दूसरा समय बताओ']
          : lang === 'ta'
          ? ['ஆம், பதிவு செய்யுங்கள்', 'வேறு நேரம் காட்டு']
          : ['Yes, confirm booking', 'Pick another time'],
    };
  }

  let matches = store.listDoctors({ town, specialty });
  if (matches.length === 0 && town) {
    matches = store.listDoctors({ town });
  }
  if (matches.length === 0 && specialty) {
    matches = store.listDoctors({ specialty });
  }
  if (matches.length === 0) {
    matches = store.listDoctors({ language: lang });
    if (matches.length === 0) matches = store.doctors;
  }

  matches = [...matches].sort((a, b) => {
    const aLang = a.languages.includes(lang) ? 0 : 1;
    const bLang = b.languages.includes(lang) ? 0 : 1;
    if (aLang !== bLang) return aLang - bLang;
    return a.distanceKm - b.distanceKm;
  });

  const bestDoc = matches[0];
  const bestSlot = pickBestSlot(bestDoc, day, period, message);

  const nextState: ConversationSessionState = {
    ...state,
    step: 'awaiting_name',
    matchedDoctorId: bestDoc.id,
    selectedSlotId: bestSlot?.id,
    selectedSlotTime: bestSlot?.time,
    selectedDay: bestSlot?.day,
  };

  const isGreetingOnly =
    !town &&
    !specialty &&
    !day &&
    !period &&
    /^(hi|hello|namaste|namaskaram|vanakkam|నమస్కారం|नमस्ते|வணக்கம்)/i.test(message.trim());

  if (isGreetingOnly) {
    const greet: Record<SupportedLanguage, string> = {
      te: 'నమస్కారం! నేను బోల్. మీకు ఏ డాక్టర్ కావాలి? మీ ఊరు మరియు ఆరోగ్య సమస్య చెప్పండి.',
      hi: 'नमस्ते! मैं बोल हूँ। आपको किस डॉक्टर से मिलना है? अपना शहर और परेशानी बताएं।',
      ta: 'வணக்கம்! நான் போல். உங்களுக்கு எந்த மருத்துவர் வேண்டும்? உங்கள் ஊர் மற்றும் உடல்நலப் பிரச்சனையைச் சொல்லுங்கள்.',
      en: 'Namaste! I am Bol. Tell me your health concern, town, or which doctor you want to visit.',
    };
    return {
      replyText: greet[lang],
      speechText: greet[lang],
      detectedLanguage: lang,
      engineUsed: 'offline-nlu',
      sessionState: { step: 'idle' },
      matchedDoctors: matches.slice(0, 3),
      quickReplies:
        lang === 'te'
          ? ['నాకు జ్వరం ఉంది, వరంగల్ లో డాక్టర్ కావాలి', 'పిల్లల డాక్టర్ చూపించు']
          : lang === 'hi'
          ? ['मुझे बुखार है, लखनऊ में डॉक्टर चाहिए', 'कल सुबह बच्चों के डॉक्टर']
          : lang === 'ta'
          ? ['எனக்கு மூட்டு வலி, திருச்சியில் டாக்டர் வேண்டும்', 'நாளை காலை நேரம்']
          : ['I have fever in Warangal', 'Child specialist tomorrow morning'],
    };
  }

  const formatted = formatDoctorsListPrompt(lang, matches, day, period);
  return {
    replyText: formatted.reply,
    speechText: formatted.reply.replace(/\n+/g, ' '),
    detectedLanguage: lang,
    engineUsed: 'offline-nlu',
    sessionState: nextState,
    matchedDoctors: matches.slice(0, 3),
    quickReplies: formatted.quickReplies,
  };
}
