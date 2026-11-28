/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BellRing, Calendar, MapPin, Mic } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppointmentsView } from './components/AppointmentsView';
import { DoctorDirectory } from './components/DoctorDirectory';
import { type AppView, Header } from './components/Header';
import { VoiceConsole } from './components/VoiceConsole';
import { LANGUAGE_CONFIGS } from './data/phrasePresets';
import { useVoiceAssistant } from './hooks/useVoiceAssistant';
import type {
  Appointment,
  ChatTurn,
  ConversationSessionState,
  ConverseResponse,
  Doctor,
  EngineMode,
  SupportedLanguage,
} from './types';

function formatNowTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('voice');
  const [language, setLanguage] = useState<SupportedLanguage>('te');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [engineMode, setEngineMode] = useState<EngineMode>('auto');
  const [aiConfigured, setAiConfigured] = useState(false);
  const [aiKeyNotice, setAiKeyNotice] = useState<string | null>(null);

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [matchedDoctors, setMatchedDoctors] = useState<Doctor[]>([]);
  const [latestAppointment, setLatestAppointment] = useState<Appointment | null>(null);

  const [sessionState, setSessionState] = useState<ConversationSessionState>({ step: 'idle' });
  const [isProcessing, setIsProcessing] = useState(false);
  const [quickReplies, setQuickReplies] = useState<string[]>([
    'నాకు జ్వరం ఉంది, వరంగల్ లో డాక్టర్ కావాలి',
    'నా బుకింగ్స్ చూపించు',
  ]);

  const [turns, setTurns] = useState<ChatTurn[]>([
    {
      id: 'welcome-turn',
      sender: 'bol',
      text: LANGUAGE_CONFIGS.te.welcomeMessage,
      speechText: LANGUAGE_CONFIGS.te.welcomeMessage,
      language: 'te',
      timestamp: formatNowTime(),
    },
  ]);

  const sessionRef = useRef(sessionState);
  sessionRef.current = sessionState;
  const languageRef = useRef(language);
  languageRef.current = language;
  const autoSpeakRef = useRef(autoSpeak);
  autoSpeakRef.current = autoSpeak;
  const engineModeRef = useRef(engineMode);
  engineModeRef.current = engineMode;

  const refreshData = useCallback(async () => {
    try {
      const [docRes, aptRes] = await Promise.all([
        fetch('/api/doctors'),
        fetch('/api/appointments'),
      ]);
      if (docRes.ok) {
        const dJson = await docRes.json();
        setDoctors(dJson.doctors || []);
      }
      if (aptRes.ok) {
        const aJson = await aptRes.json();
        setAppointments(aJson.appointments || []);
      }
    } catch (err) {
      console.error('Failed to load clinic data:', err);
    }
  }, []);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((data) => setAiConfigured(Boolean(data?.aiConfigured)))
      .catch(() => setAiConfigured(false));
    refreshData();
  }, [refreshData]);

  // Ref holds speak fn to avoid circular dependency between handleSendMessage and useVoiceAssistant
  const speakRef = useRef<(text: string, lang?: SupportedLanguage) => void>(() => {});

  const turnsRef = useRef(turns);
  turnsRef.current = turns;

  const handleSendMessage = useCallback(
    async (text: string, langOverride?: SupportedLanguage) => {
      const clean = text.trim();
      if (!clean) return;
      const activeLang = langOverride || languageRef.current;

      const historyPayload = turnsRef.current.slice(-10).map((t) => ({
        sender: t.sender,
        text: t.text,
      }));

      const userTurn: ChatTurn = {
        id: `user-${Date.now()}`,
        sender: 'user',
        text: clean,
        language: activeLang,
        timestamp: formatNowTime(),
      };
      setTurns((prev) => [...prev, userTurn]);
      setIsProcessing(true);

      try {
        const res = await fetch('/api/converse', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: clean,
            language: langOverride || 'auto',
            sessionState: sessionRef.current,
            mode: engineModeRef.current,
            history: historyPayload,
          }),
        });
        const data: ConverseResponse = await res.json();

        if (data.aiKeyMissing) {
          setAiKeyNotice(
            'Gemini API key not set — running cleanly on Bol’s built-in offline multilingual voice engine.'
          );
        } else if (data.aiError) {
          setAiKeyNotice(data.aiError);
        } else {
          setAiKeyNotice(null);
        }

        const bolTurn: ChatTurn = {
          id: `bol-${Date.now()}`,
          sender: 'bol',
          text: data.replyText,
          speechText: data.speechText,
          language: data.detectedLanguage,
          timestamp: formatNowTime(),
          engineUsed: data.engineUsed,
          matchedDoctors: data.matchedDoctors,
          createdAppointment: data.createdAppointment,
        };

        setTurns((prev) => [...prev, bolTurn]);
        setLanguage(data.detectedLanguage);
        setSessionState(data.sessionState);
        setMatchedDoctors(data.matchedDoctors || []);
        setQuickReplies(data.quickReplies || []);

        if (data.createdAppointment) {
          setLatestAppointment(data.createdAppointment);
          await refreshData();
        } else if (data.cancelledAppointmentId) {
          await refreshData();
        }

        if (autoSpeakRef.current) {
          speakRef.current(data.speechText || data.replyText, data.detectedLanguage);
        }
      } catch {
        setTurns((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            sender: 'bol',
            text: 'Sorry, I could not reach the clinic booking server. Please try again.',
            language: activeLang,
            timestamp: formatNowTime(),
          },
        ]);
      } finally {
        setIsProcessing(false);
      }
    },
    [refreshData]
  );

  const voice = useVoiceAssistant(language, (transcript) => {
    handleSendMessage(transcript, language);
  });

  useEffect(() => {
    speakRef.current = voice.speak;
  }, [voice.speak]);

  const handleLanguageChange = (newLang: SupportedLanguage) => {
    setLanguage(newLang);
    if (turns.length <= 1) {
      const msg = LANGUAGE_CONFIGS[newLang].welcomeMessage;
      setTurns([
        {
          id: `welcome-${newLang}`,
          sender: 'bol',
          text: msg,
          speechText: msg,
          language: newLang,
          timestamp: formatNowTime(),
        },
      ]);
      setQuickReplies(
        newLang === 'te'
          ? ['నాకు జ్వరం ఉంది, వరంగల్ లో డాక్టర్ కావాలి', 'నా బుకింగ్స్ చూపించు']
          : newLang === 'hi'
          ? ['मुझे बुखार है, लखनऊ में डॉक्टर चाहिए', 'मेरी अपॉइंटमेंट दिखाओ']
          : newLang === 'ta'
          ? ['எனக்கு மூட்டு வலி, திருச்சியில் டாக்டர் வேண்டும்', 'என் பதிவுகள்']
          : ['I have fever in Warangal', 'Show my bookings']
      );
    }
  };

  const handleEngineModeChange = (mode: EngineMode) => {
    setEngineMode(mode);
    if (mode === 'gemini' && !aiConfigured) {
      setAiKeyNotice(
        'Gemini API key not set — Bol will keep working seamlessly on its built-in offline multilingual voice engine.'
      );
    } else {
      setAiKeyNotice(null);
    }
  };

  const handleResetConversation = () => {
    voice.stopSpeaking();
    const msg = LANGUAGE_CONFIGS[language].welcomeMessage;
    setSessionState({ step: 'idle' });
    setMatchedDoctors([]);
    setLatestAppointment(null);
    setTurns([
      {
        id: `welcome-reset-${Date.now()}`,
        sender: 'bol',
        text: msg,
        speechText: msg,
        language,
        timestamp: formatNowTime(),
      },
    ]);
  };

  const handleDirectBookSlot = async (
    doctor: Doctor,
    slotId: string,
    patientName: string
  ) => {
    const res = await fetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        doctorId: doctor.id,
        slotId,
        patientName,
        language,
        reason: doctor.specialty,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      const apt: Appointment = data.appointment;
      setLatestAppointment(apt);
      setActiveView('voice');
      const confirmMsg = apt.reminderText;
      setTurns((prev) => [
        ...prev,
        {
          id: `direct-book-${Date.now()}`,
          sender: 'bol',
          text: confirmMsg,
          speechText: confirmMsg,
          language,
          timestamp: formatNowTime(),
          createdAppointment: apt,
        },
      ]);
      if (autoSpeak) {
        voice.speak(confirmMsg, language);
      }
      await refreshData();
    }
  };

  const handleCancelAppointment = async (id: string) => {
    const res = await fetch(`/api/appointments/${id}/cancel`, { method: 'PATCH' });
    if (res.ok) {
      await refreshData();
    }
  };

  const handleToggleReminder = async (id: string) => {
    const res = await fetch(`/api/appointments/${id}/reminder`, { method: 'PATCH' });
    if (res.ok) {
      await refreshData();
    }
  };

  const handleGlobalStartVoice = () => {
    setActiveView('voice');
    setTimeout(() => {
      voice.startListening();
    }, 80);
  };

  const upcomingConfirmed = appointments.filter((a) => a.status === 'confirmed');

  return (
    <div className="min-h-screen bg-[#F6F8F9] pb-20 md:pb-12">
      <Header
        activeView={activeView}
        onNavigate={setActiveView}
        onStartVoice={handleGlobalStartVoice}
        bookingsCount={upcomingConfirmed.length}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {activeView === 'voice' && (
          <VoiceConsole
            language={language}
            onLanguageChange={handleLanguageChange}
            autoSpeak={autoSpeak}
            onToggleAutoSpeak={() => {
              if (autoSpeak) voice.stopSpeaking();
              setAutoSpeak((v) => !v);
            }}
            engineMode={engineMode}
            onEngineModeChange={handleEngineModeChange}
            aiConfigured={aiConfigured}
            aiKeyNotice={aiKeyNotice}
            isListening={voice.isListening}
            isSpeaking={voice.isSpeaking}
            isProcessing={isProcessing}
            interimTranscript={voice.interimTranscript}
            micError={voice.micError}
            onDismissMicError={voice.clearMicError}
            onStartListening={voice.startListening}
            onStopListening={voice.stopListening}
            onStopSpeaking={voice.stopSpeaking}
            onSpeakText={voice.speak}
            onSendMessage={handleSendMessage}
            onResetConversation={handleResetConversation}
            turns={turns}
            quickReplies={quickReplies}
            matchedDoctors={matchedDoctors}
            latestAppointment={latestAppointment}
            onDirectBookSlot={handleDirectBookSlot}
            upcomingAppointments={upcomingConfirmed}
            onOpenBookings={() => setActiveView('bookings')}
          />
        )}

        {activeView === 'clinics' && (
          <DoctorDirectory
            doctors={doctors}
            language={language}
            onBookSlot={handleDirectBookSlot}
            onSpeakText={voice.speak}
          />
        )}

        {(activeView === 'bookings' || activeView === 'reminders') && (
          <AppointmentsView
            mode={activeView}
            appointments={appointments}
            onCancelAppointment={handleCancelAppointment}
            onToggleReminder={handleToggleReminder}
            onSpeakText={voice.speak}
            onStartVoiceBooking={handleGlobalStartVoice}
          />
        )}
      </main>

      {/* Mobile Thumb-Zone Bottom Tab Bar (under 15% mobile viewport cap) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid h-16 grid-cols-4 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden"
      >
        <button
          type="button"
          onClick={() => setActiveView('voice')}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${
            activeView === 'voice' ? 'text-teal-800 font-semibold' : 'text-slate-600'
          }`}
        >
          <Mic className="h-5 w-5" aria-hidden="true" />
          <span>Voice</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveView('clinics')}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${
            activeView === 'clinics' ? 'text-teal-800 font-semibold' : 'text-slate-600'
          }`}
        >
          <MapPin className="h-5 w-5" aria-hidden="true" />
          <span>Clinics</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveView('bookings')}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${
            activeView === 'bookings' ? 'text-teal-800 font-semibold' : 'text-slate-600'
          }`}
        >
          <Calendar className="h-5 w-5" aria-hidden="true" />
          <span>Bookings</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveView('reminders')}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${
            activeView === 'reminders' ? 'text-teal-800 font-semibold' : 'text-slate-600'
          }`}
        >
          <BellRing className="h-5 w-5" aria-hidden="true" />
          <span>Reminders</span>
        </button>
      </nav>
    </div>
  );
}
