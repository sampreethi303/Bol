import type { Appointment, Doctor, SupportedLanguage } from '../types';

export const INITIAL_DOCTORS: Doctor[] = [
  {
    id: 'doc-ramesh',
    name: 'Dr. Ramesh Rao',
    localNames: {
      te: 'డాక్టర్ రమేష్ రావు',
      hi: 'डॉ. रमेश राव',
      ta: 'டாக்டர் ரமேஷ் ராவ்',
      en: 'Dr. Ramesh Rao',
    },
    specialty: 'General Physician',
    localSpecialties: {
      te: 'జనరల్ ఫిజీషియన్ (సాధారణ వైద్యుడు)',
      hi: 'सामान्य चिकित्सक (फिजीशियन)',
      ta: 'பொது மருத்துவர்',
      en: 'General Physician',
    },
    clinicName: 'Sri Sai Janaseva Clinic',
    town: 'Warangal',
    district: 'Hanamkonda',
    state: 'Telangana',
    address: 'Near Bus Stand Road, Hanamkonda, Warangal',
    distanceKm: 1.2,
    feeInr: 150,
    languages: ['te', 'hi', 'en'],
    experienceYears: 18,
    imageUrl: '/src/assets/images/doctor_ramesh_physician_1795849933972.jpg',
    slots: [
      { id: 'r-t-m1', day: 'today', period: 'morning', time: '10:30 AM', available: true },
      { id: 'r-t-e1', day: 'today', period: 'evening', time: '05:30 PM', available: true },
      { id: 'r-t-e2', day: 'today', period: 'evening', time: '06:30 PM', available: true },
      { id: 'r-tm-m1', day: 'tomorrow', period: 'morning', time: '09:30 AM', available: true },
      { id: 'r-tm-m2', day: 'tomorrow', period: 'morning', time: '11:00 AM', available: true },
      { id: 'r-tm-e1', day: 'tomorrow', period: 'evening', time: '05:00 PM', available: true },
    ],
  },
  {
    id: 'doc-lakshmi',
    name: 'Dr. Lakshmi Devi',
    localNames: {
      te: 'డాక్టర్ లక్ష్మీ దేవి',
      hi: 'डॉ. लक्ष्मी देवी',
      ta: 'டாக்டர் லட்சுமி தேவி',
      en: 'Dr. Lakshmi Devi',
    },
    specialty: 'Pediatrician',
    localSpecialties: {
      te: 'పిల్లల డాక్టర్ (పీడియాట్రిషియన్)',
      hi: 'बच्चों के डॉक्टर (बाल रोग विशेषज्ञ)',
      ta: 'குழந்தைகள் நல மருத்துவர்',
      en: 'Pediatrician (Child Specialist)',
    },
    clinicName: 'Aasha Community Clinic',
    town: 'Guntur',
    district: 'Guntur',
    state: 'Andhra Pradesh',
    address: 'Arundelpet 4th Line, Near Rythu Bazaar, Guntur',
    distanceKm: 1.8,
    feeInr: 200,
    languages: ['te', 'en'],
    experienceYears: 14,
    imageUrl: '/src/assets/images/doctor_lakshmi_pediatrician_1795849933700.jpg',
    slots: [
      { id: 'l-t-m1', day: 'today', period: 'morning', time: '11:00 AM', available: true },
      { id: 'l-t-e1', day: 'today', period: 'evening', time: '04:30 PM', available: true },
      { id: 'l-tm-m1', day: 'tomorrow', period: 'morning', time: '09:00 AM', available: true },
      { id: 'l-tm-m2', day: 'tomorrow', period: 'morning', time: '10:15 AM', available: true },
      { id: 'l-tm-e1', day: 'tomorrow', period: 'evening', time: '06:00 PM', available: true },
    ],
  },
  {
    id: 'doc-kavitha',
    name: 'Dr. Kavitha Sundaram',
    localNames: {
      te: 'డాక్టర్ కవిత సుందరం',
      hi: 'डॉ. कविता सुंदरम',
      ta: 'டாக்டர் கவிதா சுந்தரம்',
      en: 'Dr. Kavitha Sundaram',
    },
    specialty: 'Gynecologist',
    localSpecialties: {
      te: 'స్త్రీల మరియు ప్రసూతి వైద్యురాలు',
      hi: 'महिला एवं प्रसूति रोग विशेषज्ञ',
      ta: 'மகப்பேறு மற்றும் மகளிர் மருத்துவர்',
      en: 'Gynecologist & Maternal Care',
    },
    clinicName: 'Gramin Matru Seva Kendra',
    town: 'Vellore',
    district: 'Vellore',
    state: 'Tamil Nadu',
    address: 'Katpadi Main Road, Opposite Taluk Office, Vellore',
    distanceKm: 2.1,
    feeInr: 250,
    languages: ['ta', 'te', 'en'],
    experienceYears: 12,
    imageUrl: '/src/assets/images/doctor_kavitha_gynecologist_1795849933678.jpg',
    slots: [
      { id: 'k-t-m1', day: 'today', period: 'morning', time: '10:00 AM', available: true },
      { id: 'k-t-e1', day: 'today', period: 'evening', time: '05:00 PM', available: true },
      { id: 'k-tm-m1', day: 'tomorrow', period: 'morning', time: '09:45 AM', available: true },
      { id: 'k-tm-m2', day: 'tomorrow', period: 'morning', time: '11:30 AM', available: true },
      { id: 'k-tm-e1', day: 'tomorrow', period: 'evening', time: '05:30 PM', available: true },
    ],
  },
  {
    id: 'doc-arjun',
    name: 'Dr. Arjun Murugan',
    localNames: {
      te: 'డాక్టర్ అర్జున్ మురుగన్',
      hi: 'डॉ. अर्जुन मुरुगन',
      ta: 'டாக்டர் அர்ஜுன் முருகன்',
      en: 'Dr. Arjun Murugan',
    },
    specialty: 'Orthopedic',
    localSpecialties: {
      te: 'ఎముకలు మరియు కీళ్ల వైద్యుడు',
      hi: 'हड्डी और जोड़ रोग विशेषज्ञ',
      ta: 'எலும்பு மற்றும் மூட்டு மருத்துவர்',
      en: 'Orthopedic & Joint Care',
    },
    clinicName: 'Kaveri Bone & Joint Clinic',
    town: 'Tiruchirappalli',
    district: 'Trichy',
    state: 'Tamil Nadu',
    address: 'Amma Mandapam Road, Srirangam, Trichy',
    distanceKm: 2.4,
    feeInr: 300,
    languages: ['ta', 'en'],
    experienceYears: 11,
    imageUrl: '/src/assets/images/doctor_arjun_orthopedic_1795849934265.jpg',
    slots: [
      { id: 'a-t-e1', day: 'today', period: 'evening', time: '05:15 PM', available: true },
      { id: 'a-t-e2', day: 'today', period: 'evening', time: '06:45 PM', available: true },
      { id: 'a-tm-m1', day: 'tomorrow', period: 'morning', time: '09:15 AM', available: true },
      { id: 'a-tm-m2', day: 'tomorrow', period: 'morning', time: '10:45 AM', available: true },
      { id: 'a-tm-e1', day: 'tomorrow', period: 'evening', time: '06:00 PM', available: true },
    ],
  },
  {
    id: 'doc-sunita',
    name: 'Dr. Sunita Verma',
    localNames: {
      te: 'డాక్టర్ సునీత వర్మ',
      hi: 'डॉ. सुनीता वर्मा',
      ta: 'டாக்டர் சுனிதா வர்மா',
      en: 'Dr. Sunita Verma',
    },
    specialty: 'General Physician',
    localSpecialties: {
      te: 'జనరల్ ఫిజీషియన్',
      hi: 'सामान्य चिकित्सक (बुखार, बीपी, शुगर)',
      ta: 'பொது மருத்துவர்',
      en: 'General Physician',
    },
    clinicName: 'Swasthya Gramin Kendra',
    town: 'Lucknow',
    district: 'Lucknow',
    state: 'Uttar Pradesh',
    address: 'Sitapur Road, Bakshi Ka Talab, Lucknow',
    distanceKm: 0.9,
    feeInr: 120,
    languages: ['hi', 'en'],
    experienceYears: 16,
    imageUrl: '/src/assets/images/doctor_lakshmi_pediatrician_1795849933700.jpg',
    slots: [
      { id: 's-t-m1', day: 'today', period: 'morning', time: '10:00 AM', available: true },
      { id: 's-t-e1', day: 'today', period: 'evening', time: '04:45 PM', available: true },
      { id: 's-tm-m1', day: 'tomorrow', period: 'morning', time: '09:00 AM', available: true },
      { id: 's-tm-m2', day: 'tomorrow', period: 'morning', time: '10:30 AM', available: true },
      { id: 's-tm-e1', day: 'tomorrow', period: 'evening', time: '05:30 PM', available: true },
    ],
  },
  {
    id: 'doc-rajeshwar',
    name: 'Dr. Rajeshwar Tiwari',
    localNames: {
      te: 'డాక్టర్ రాజేశ్వర్ తివారీ',
      hi: 'डॉ. राजेश्वर तिवारी',
      ta: 'டாக்டர் ராஜேஸ்வர் திவாரி',
      en: 'Dr. Rajeshwar Tiwari',
    },
    specialty: 'Pediatrician',
    localSpecialties: {
      te: 'పిల్లల డాక్టర్',
      hi: 'बच्चों के डॉक्टर (शिशु रोग विशेषज्ञ)',
      ta: 'குழந்தைகள் மருத்துவர்',
      en: 'Pediatrician (Child Specialist)',
    },
    clinicName: 'Bal Swasthya Clinic',
    town: 'Varanasi',
    district: 'Varanasi',
    state: 'Uttar Pradesh',
    address: 'Chowk Road, Ramnagar, Varanasi',
    distanceKm: 1.6,
    feeInr: 180,
    languages: ['hi', 'en'],
    experienceYears: 15,
    imageUrl: '/src/assets/images/doctor_ramesh_physician_1795849933972.jpg',
    slots: [
      { id: 'rt-t-m1', day: 'today', period: 'morning', time: '11:15 AM', available: true },
      { id: 'rt-t-e1', day: 'today', period: 'evening', time: '05:45 PM', available: true },
      { id: 'rt-tm-m1', day: 'tomorrow', period: 'morning', time: '09:30 AM', available: true },
      { id: 'rt-tm-m2', day: 'tomorrow', period: 'morning', time: '11:00 AM', available: true },
      { id: 'rt-tm-e1', day: 'tomorrow', period: 'evening', time: '06:15 PM', available: true },
    ],
  },
  {
    id: 'doc-padma',
    name: 'Dr. Padma Reddy',
    localNames: {
      te: 'డాక్టర్ పద్మారెడ్డి',
      hi: 'डॉ. पद्मा रेड्डी',
      ta: 'டாக்டர் பத்மா ரெட்டி',
      en: 'Dr. Padma Reddy',
    },
    specialty: 'Gynecologist',
    localSpecialties: {
      te: 'స్త్రీల మరియు ప్రసూతి వైద్యురాలు',
      hi: 'महिला रोग विशेषज्ञ',
      ta: 'மகளிர் மருத்துவர்',
      en: 'Gynecologist & Family Care',
    },
    clinicName: 'Pragathi Maternal Clinic',
    town: 'Karimnagar',
    district: 'Karimnagar',
    state: 'Telangana',
    address: 'Tower Circle, Mukarampura, Karimnagar',
    distanceKm: 1.5,
    feeInr: 200,
    languages: ['te', 'hi'],
    experienceYears: 13,
    imageUrl: '/src/assets/images/doctor_kavitha_gynecologist_1795849933678.jpg',
    slots: [
      { id: 'p-t-e1', day: 'today', period: 'evening', time: '05:00 PM', available: true },
      { id: 'p-tm-m1', day: 'tomorrow', period: 'morning', time: '10:00 AM', available: true },
      { id: 'p-tm-m2', day: 'tomorrow', period: 'morning', time: '11:30 AM', available: true },
      { id: 'p-tm-e1', day: 'tomorrow', period: 'evening', time: '06:00 PM', available: true },
    ],
  },
  {
    id: 'doc-vivek',
    name: 'Dr. Vivek Nair',
    localNames: {
      te: 'డాక్టర్ వివేక్ నాయర్',
      hi: 'डॉ. विवेक नायर',
      ta: 'டாக்டர் விவேக் நாயர்',
      en: 'Dr. Vivek Nair',
    },
    specialty: 'Eye Specialist',
    localSpecialties: {
      te: 'కంటి వైద్యుడు',
      hi: 'नेत्र रोग विशेषज्ञ (आँखों के डॉक्टर)',
      ta: 'கண் மருத்துவர்',
      en: 'Eye & Vision Specialist',
    },
    clinicName: 'Jyoti Netra Kendra',
    town: 'Lucknow',
    district: 'Lucknow',
    state: 'Uttar Pradesh',
    address: 'Alambagh Chauraha, Lucknow',
    distanceKm: 2.7,
    feeInr: 150,
    languages: ['hi', 'en'],
    experienceYears: 10,
    imageUrl: '/src/assets/images/doctor_arjun_orthopedic_1795849934265.jpg',
    slots: [
      { id: 'v-t-m1', day: 'today', period: 'morning', time: '10:45 AM', available: true },
      { id: 'v-tm-m1', day: 'tomorrow', period: 'morning', time: '09:30 AM', available: true },
      { id: 'v-tm-e1', day: 'tomorrow', period: 'evening', time: '04:30 PM', available: true },
    ],
  },
];

export function buildReminderMessage(
  lang: SupportedLanguage,
  patientName: string,
  doctorName: string,
  clinicName: string,
  day: 'today' | 'tomorrow',
  slotTime: string,
  tokenNumber: string
): string {
  const dayLabels: Record<SupportedLanguage, Record<'today' | 'tomorrow', string>> = {
    te: { today: 'ఈరోజు', tomorrow: 'రేపు' },
    hi: { today: 'आज', tomorrow: 'कल' },
    ta: { today: 'இன்று', tomorrow: 'நாளை' },
    en: { today: 'today', tomorrow: 'tomorrow' },
  };

  const d = dayLabels[lang][day];

  switch (lang) {
    case 'te':
      return `నమస్కారం ${patientName} గారు. ${d} ${slotTime} కి ${clinicName} లో ${doctorName} తో మీ అపాయింట్‌మెంట్ ఉంది. టోకెన్ నంబర్ ${tokenNumber}.`;
    case 'hi':
      return `नमस्ते ${patientName} जी। ${d} ${slotTime} बजे ${clinicName} में ${doctorName} के साथ आपकी अपॉइंटमेंट है। टोकन नंबर ${tokenNumber} है।`;
    case 'ta':
      return `வணக்கம் ${patientName}. ${d} ${slotTime} மணிக்கு ${clinicName} மருத்துவமனையில் ${doctorName} உடன் உங்கள் அப்பாயின்ட்மென்ட் உள்ளது. டோக்கன் எண் ${tokenNumber}.`;
    default:
      return `Hello ${patientName}. Reminder for your appointment ${d} at ${slotTime} with ${doctorName} at ${clinicName}. Your token number is ${tokenNumber}.`;
  }
}

export class ClinicStore {
  doctors: Doctor[];
  appointments: Appointment[];
  private tokenCounter = 103;

  constructor() {
    this.doctors = JSON.parse(JSON.stringify(INITIAL_DOCTORS));
    this.appointments = [
      {
        id: 'apt-seed-1',
        tokenNumber: 'BOL-101',
        doctorId: 'doc-ramesh',
        doctorName: 'Dr. Ramesh Rao',
        specialty: 'General Physician',
        clinicName: 'Sri Sai Janaseva Clinic',
        town: 'Warangal',
        address: 'Near Bus Stand Road, Hanamkonda, Warangal',
        day: 'tomorrow',
        slotTime: '09:30 AM',
        slotId: 'r-tm-m1',
        patientName: 'Satyamma Garu',
        language: 'te',
        reason: 'BP & Fever Checkup',
        feeInr: 150,
        status: 'confirmed',
        reminderEnabled: true,
        reminderText: buildReminderMessage(
          'te',
          'Satyamma Garu',
          'డాక్టర్ రమేష్ రావు',
          'Sri Sai Janaseva Clinic',
          'tomorrow',
          '09:30 AM',
          'BOL-101'
        ),
        createdAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
      },
      {
        id: 'apt-seed-2',
        tokenNumber: 'BOL-102',
        doctorId: 'doc-sunita',
        doctorName: 'Dr. Sunita Verma',
        specialty: 'General Physician',
        clinicName: 'Swasthya Gramin Kendra',
        town: 'Lucknow',
        address: 'Sitapur Road, Bakshi Ka Talab, Lucknow',
        day: 'today',
        slotTime: '04:45 PM',
        slotId: 's-t-e1',
        patientName: 'Rohan Kumar',
        language: 'hi',
        reason: 'Seasonal Cold & Cough',
        feeInr: 120,
        status: 'confirmed',
        reminderEnabled: true,
        reminderText: buildReminderMessage(
          'hi',
          'Rohan Kumar',
          'डॉ. सुनीता वर्मा',
          'Swasthya Gramin Kendra',
          'today',
          '04:45 PM',
          'BOL-102'
        ),
        createdAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
      },
    ];

    // Mark seeded slots as booked
    for (const apt of this.appointments) {
      const doc = this.doctors.find((d) => d.id === apt.doctorId);
      const slot = doc?.slots.find((s) => s.id === apt.slotId);
      if (slot) slot.available = false;
    }
  }

  listDoctors(filters?: {
    town?: string;
    specialty?: string;
    language?: SupportedLanguage | string;
    q?: string;
  }): Doctor[] {
    let result = this.doctors;
    if (filters?.town) {
      const t = filters.town.toLowerCase();
      result = result.filter(
        (d) =>
          d.town.toLowerCase().includes(t) ||
          d.district.toLowerCase().includes(t) ||
          d.state.toLowerCase().includes(t)
      );
    }
    if (filters?.specialty) {
      const sp = filters.specialty.toLowerCase();
      result = result.filter((d) => d.specialty.toLowerCase().includes(sp));
    }
    if (filters?.language && filters.language !== 'all') {
      const lang = filters.language as SupportedLanguage;
      result = result.filter((d) => d.languages.includes(lang));
    }
    if (filters?.q) {
      const q = filters.q.toLowerCase();
      result = result.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.specialty.toLowerCase().includes(q) ||
          d.clinicName.toLowerCase().includes(q) ||
          d.town.toLowerCase().includes(q)
      );
    }
    return result;
  }

  bookAppointment(input: {
    doctorId: string;
    slotId: string;
    patientName: string;
    language: SupportedLanguage;
    reason?: string;
  }): { appointment?: Appointment; error?: string } {
    const doctor = this.doctors.find((d) => d.id === input.doctorId);
    if (!doctor) return { error: 'Doctor not found' };
    const slot = doctor.slots.find((s) => s.id === input.slotId);
    if (!slot) return { error: 'Time slot not found' };
    if (!slot.available) return { error: 'This time slot was just booked. Please pick another slot.' };

    slot.available = false;
    const tokenNumber = `BOL-${this.tokenCounter++}`;
    const cleanName = input.patientName.trim() || 'Patient';

    const appointment: Appointment = {
      id: `apt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      tokenNumber,
      doctorId: doctor.id,
      doctorName: doctor.name,
      specialty: doctor.specialty,
      clinicName: doctor.clinicName,
      town: doctor.town,
      address: doctor.address,
      day: slot.day,
      slotTime: slot.time,
      slotId: slot.id,
      patientName: cleanName,
      language: input.language,
      reason: input.reason?.trim() || 'Consultation',
      feeInr: doctor.feeInr,
      status: 'confirmed',
      reminderEnabled: true,
      reminderText: buildReminderMessage(
        input.language,
        cleanName,
        doctor.localNames[input.language],
        doctor.clinicName,
        slot.day,
        slot.time,
        tokenNumber
      ),
      createdAt: new Date().toISOString(),
    };

    this.appointments.unshift(appointment);
    return { appointment };
  }

  cancelAppointment(id: string): Appointment | null {
    const apt = this.appointments.find((a) => a.id === id);
    if (!apt) return null;
    apt.status = 'cancelled';
    const doc = this.doctors.find((d) => d.id === apt.doctorId);
    const slot = doc?.slots.find((s) => s.id === apt.slotId);
    if (slot) slot.available = true;
    return apt;
  }

  toggleReminder(id: string): Appointment | null {
    const apt = this.appointments.find((a) => a.id === id);
    if (!apt) return null;
    apt.reminderEnabled = !apt.reminderEnabled;
    return apt;
  }
}
