import { GoogleGenAI, Type } from '@google/genai';
import type {
  ConversationSessionState,
  ConverseResponse,
  HistoryItem,
  SupportedLanguage,
} from '../types';
import { ClinicStore } from './clinicsData';
import { detectLanguage, processVoiceOfflineNlu } from './voiceNlu';

function getApiKey(): string | undefined {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return undefined;
  return apiKey;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = getApiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export function isGeminiConfigured(): boolean {
  return Boolean(getApiKey());
}

async function generateWithSupportedModel(
  ai: GoogleGenAI,
  contentsPayload: string,
  systemInstruction: string
) {
  const schema = {
    type: Type.OBJECT,
    properties: {
      detectedLanguage: {
        type: Type.STRING,
        description: 'Language code of user message: te, hi, ta, or en',
      },
      action: {
        type: Type.STRING,
        description: 'One of: chat, recommend, ask_name, ask_confirm, book, view_bookings, cancel',
      },
      replyText: {
        type: Type.STRING,
        description:
          'Natural, warm, conversational reply in the exact language/script the user used (or preferredLanguage). Keep it concise and easy to listen to.',
      },
      matchedDoctorIds: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: 'Up to 3 matching doctor IDs from availableDoctors.',
      },
      selectedDoctorId: {
        type: Type.STRING,
        description: 'Doctor ID currently selected or being discussed.',
      },
      selectedSlotId: {
        type: Type.STRING,
        description: 'Available slot ID from the selected doctor.',
      },
      patientName: {
        type: Type.STRING,
        description:
          'Exact patient name provided by the user. Leave empty if the user has not stated a patient name yet. NEVER invent or guess a name.',
      },
      reason: {
        type: Type.STRING,
        description: 'Short health reason/symptom mentioned by the user.',
      },
      cancelAppointmentId: {
        type: Type.STRING,
        description: 'Appointment ID to cancel if action is cancel.',
      },
      quickReplies: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: '2-3 short natural follow-up phrases in the user language.',
      },
    },
    required: ['detectedLanguage', 'action', 'replyText', 'quickReplies'],
  };

  // Try gemini-4-hydrogen first (AI Studio platform default), and if the user's own
  // external Gemini API key returns 404 NOT_FOUND for that alias, retry with gemini-2.5-flash.
  const candidateModels = ['gemini-4-hydrogen', 'gemini-2.5-flash'];
  let lastError: unknown;

  for (const model of candidateModels) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: contentsPayload,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: schema,
        },
      });
      return response;
    } catch (err: unknown) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isModelNotFound =
        msg.includes('404') || msg.includes('NOT_FOUND') || msg.toLowerCase().includes('not found');
      if (!isModelNotFound) {
        throw err;
      }
    }
  }

  throw lastError;
}

export async function processVoiceWithGemini(
  store: ClinicStore,
  message: string,
  preferredLang: SupportedLanguage | 'auto',
  prevState?: ConversationSessionState,
  history: HistoryItem[] = []
): Promise<ConverseResponse> {
  const ai = getGeminiClient();
  if (!ai) {
    const fallback = processVoiceOfflineNlu(store, message, preferredLang, prevState);
    return {
      ...fallback,
      aiKeyMissing: true,
    };
  }

  const fallbackLang = detectLanguage(message, preferredLang);
  const compactDoctors = store.doctors.map((d) => ({
    id: d.id,
    name: d.name,
    specialty: d.specialty,
    clinicName: d.clinicName,
    town: d.town,
    distanceKm: d.distanceKm,
    feeInr: d.feeInr,
    languages: d.languages,
    availableSlots: d.slots
      .filter((s) => s.available)
      .map((s) => ({ id: s.id, day: s.day, period: s.period, time: s.time })),
  }));

  const activeBookings = store.appointments
    .filter((a) => a.status === 'confirmed')
    .map((a) => ({
      id: a.id,
      tokenNumber: a.tokenNumber,
      doctorName: a.doctorName,
      clinicName: a.clinicName,
      town: a.town,
      day: a.day,
      slotTime: a.slotTime,
      patientName: a.patientName,
    }));

  const recentHistory = history.slice(-10);

  const systemInstruction =
    'You are Bol, a warm, empathetic, conversational voice-first healthcare appointment assistant for people in rural and semi-urban India.\n' +
    'Capabilities & Rules:\n' +
    '1. Converse naturally in the language the user speaks: Telugu, Hindi, Tamil, English, or mixed languages (Tenglish, Hinglish, Tanglish). Match their language and tone.\n' +
    '2. You can answer general questions about the available clinics, doctors, fees, towns, spoken languages, timings, and the user’s existing bookings, as well as guide them smoothly through booking or cancelling an appointment.\n' +
    '3. CRITICAL NAME RULE: Never invent, guess, or use example names (like Raju, Lakshmi, Kamala, Patient). Only set `patientName` if the user explicitly stated a person’s name in the conversation! If the user tells you their name (even as a single word like "Sampreethi" or "Ramesh"), preserve that exact spelling in `patientName`.\n' +
    '4. Never treat symptoms (fever, pain), towns (Warangal, Lucknow), or times (tomorrow, morning) as `patientName`.\n' +
    '5. Never invent doctors or slot IDs. Always pick `selectedDoctorId` and `selectedSlotId` from `availableDoctors`.\n' +
    '6. Set `action="book"` ONLY when `selectedDoctorId`, `selectedSlotId`, and a real user-provided `patientName` are all known and the user wants to book/confirm (or just provided the final missing piece like their name when asked for it).\n' +
    '7. Keep `replyText` warm, natural, and concise (2-4 short sentences) so it sounds great when read aloud.';

  const contentsPayload = JSON.stringify({
    conversationHistory: recentHistory,
    latestUserMessage: message,
    preferredUiLanguage: preferredLang,
    currentSessionState: prevState || { step: 'idle' },
    availableDoctors: compactDoctors,
    existingBookings: activeBookings,
  });

  try {
    const response = await generateWithSupportedModel(ai, contentsPayload, systemInstruction);
    const rawText = (response.text ?? '{}').trim();
    const parsed = JSON.parse(rawText);

    const lang: SupportedLanguage = ['te', 'hi', 'ta', 'en'].includes(parsed.detectedLanguage)
      ? parsed.detectedLanguage
      : fallbackLang;

    const matchedIds: string[] = Array.isArray(parsed.matchedDoctorIds)
      ? parsed.matchedDoctorIds
      : parsed.selectedDoctorId
      ? [parsed.selectedDoctorId]
      : [];

    const matchedDoctors = store.doctors.filter((d) => matchedIds.includes(d.id));
    const chosenDocId =
      parsed.selectedDoctorId || matchedDoctors[0]?.id || prevState?.matchedDoctorId;
    const chosenDoc = store.doctors.find((d) => d.id === chosenDocId);
    const chosenSlot =
      chosenDoc?.slots.find((s) => s.id === parsed.selectedSlotId && s.available) ||
      (prevState?.selectedSlotId
        ? chosenDoc?.slots.find((s) => s.id === prevState.selectedSlotId && s.available)
        : undefined) ||
      chosenDoc?.slots.find((s) => s.available);

    const rawPatientName =
      typeof parsed.patientName === 'string' && parsed.patientName.trim()
        ? parsed.patientName.trim()
        : prevState?.patientName;

    let createdAppointment = undefined;
    let cancelledAppointmentId = undefined;
    let nextStep: ConversationSessionState['step'] = 'idle';

    if (parsed.action === 'recommend') nextStep = 'choosing_doctor';
    if (parsed.action === 'ask_name') nextStep = 'awaiting_name';
    if (parsed.action === 'ask_confirm') nextStep = 'awaiting_confirm';
    if (parsed.action === 'view_bookings') nextStep = 'idle';

    if (parsed.action === 'cancel' && parsed.cancelAppointmentId) {
      const cancelled = store.cancelAppointment(String(parsed.cancelAppointmentId));
      if (cancelled) {
        cancelledAppointmentId = cancelled.id;
        nextStep = 'idle';
      }
    }

    if (parsed.action === 'book' && chosenDoc && chosenSlot && rawPatientName) {
      const res = store.bookAppointment({
        doctorId: chosenDoc.id,
        slotId: chosenSlot.id,
        patientName: rawPatientName,
        language: lang,
        reason: parsed.reason || prevState?.reason || 'Consultation',
      });
      if (res.appointment) {
        createdAppointment = res.appointment;
        nextStep = 'completed';
      }
    }

    const replyText =
      String(parsed.replyText || '').trim() ||
      'I am listening. How can I help you with a doctor visit today?';

    return {
      replyText,
      speechText: replyText.replace(/\n+/g, ' '),
      detectedLanguage: lang,
      engineUsed: 'gemini',
      sessionState:
        nextStep === 'completed'
          ? { step: 'completed' }
          : {
              step: nextStep,
              matchedDoctorId: chosenDoc?.id,
              selectedSlotId: chosenSlot?.id,
              selectedSlotTime: chosenSlot?.time,
              selectedDay: chosenSlot?.day,
              patientName: rawPatientName,
              reason: parsed.reason || prevState?.reason,
            },
      matchedDoctors:
        matchedDoctors.length > 0 ? matchedDoctors.slice(0, 3) : chosenDoc ? [chosenDoc] : [],
      createdAppointment,
      cancelledAppointmentId,
      quickReplies: Array.isArray(parsed.quickReplies) ? parsed.quickReplies.slice(0, 3) : [],
    };
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error('Gemini API error in /api/converse:', errMsg);

    let friendlyError = 'Gemini API call failed. Check your GEMINI_API_KEY and quota.';
    if (errMsg.includes('API_KEY_INVALID') || errMsg.includes('400')) {
      friendlyError = 'Your GEMINI_API_KEY appears invalid. Please verify the key in your .env or Secrets.';
    } else if (errMsg.includes('PERMISSION_DENIED') || errMsg.includes('403')) {
      friendlyError = 'Gemini API returned permission denied (403). Check your GEMINI_API_KEY permissions.';
    } else if (errMsg.includes('RESOURCE_EXHAUSTED') || errMsg.includes('429')) {
      friendlyError = 'Gemini API quota exceeded (429). Please wait or check your billing quota.';
    }

    return {
      replyText: friendlyError,
      speechText: friendlyError,
      detectedLanguage: fallbackLang,
      engineUsed: 'gemini',
      aiError: friendlyError,
      sessionState: prevState || { step: 'idle' },
      matchedDoctors: [],
      quickReplies: [],
    };
  }
}