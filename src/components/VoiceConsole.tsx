import {
  BellRing,
  CalendarCheck,
  CheckCircle2,
  MapPin,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { LANGUAGE_CONFIGS, SPOKEN_DEMO_PHRASES } from '../data/phrasePresets';
import type {
  Appointment,
  ChatTurn,
  Doctor,
  EngineMode,
  SupportedLanguage,
} from '../types';

interface VoiceConsoleProps {
  language: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  autoSpeak: boolean;
  onToggleAutoSpeak: () => void;
  engineMode: EngineMode;
  onEngineModeChange: (mode: EngineMode) => void;
  aiConfigured: boolean;
  aiKeyNotice: string | null;
  isListening: boolean;
  isSpeaking: boolean;
  isProcessing: boolean;
  interimTranscript: string;
  micError: string | null;
  onDismissMicError: () => void;
  onStartListening: () => void;
  onStopListening: () => void;
  onStopSpeaking: () => void;
  onSpeakText: (text: string, lang?: SupportedLanguage) => void;
  onSendMessage: (text: string, langOverride?: SupportedLanguage) => void;
  onResetConversation: () => void;
  turns: ChatTurn[];
  quickReplies: string[];
  matchedDoctors: Doctor[];
  latestAppointment: Appointment | null;
  onDirectBookSlot: (doctor: Doctor, slotId: string, patientName: string) => Promise<void>;
  upcomingAppointments: Appointment[];
  onOpenBookings: () => void;
}

export function VoiceConsole({
  language,
  onLanguageChange,
  autoSpeak,
  onToggleAutoSpeak,
  engineMode,
  onEngineModeChange,
  aiConfigured,
  aiKeyNotice,
  isListening,
  isSpeaking,
  isProcessing,
  interimTranscript,
  micError,
  onDismissMicError,
  onStartListening,
  onStopListening,
  onStopSpeaking,
  onSpeakText,
  onSendMessage,
  onResetConversation,
  turns,
  quickReplies,
  matchedDoctors,
  latestAppointment,
  onDirectBookSlot,
  upcomingAppointments,
  onOpenBookings,
}: VoiceConsoleProps) {
  const [typedInput, setTypedInput] = useState('');
  const [selectedDoctorForSlot, setSelectedDoctorForSlot] = useState<Doctor | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [quickPatientName, setQuickPatientName] = useState('');
  const [bookingBusy, setBookingBusy] = useState(false);

  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const langConfig = LANGUAGE_CONFIGS[language];

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [turns, isProcessing]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedInput.trim() || isProcessing) return;
    onSendMessage(typedInput.trim());
    setTypedInput('');
  };

  const handleQuickConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoctorForSlot || !selectedSlotId || !quickPatientName.trim()) return;
    setBookingBusy(true);
    try {
      await onDirectBookSlot(selectedDoctorForSlot, selectedSlotId, quickPatientName.trim());
      setSelectedDoctorForSlot(null);
      setSelectedSlotId('');
      setQuickPatientName('');
    } finally {
      setBookingBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Editorial Intro + Language & Voice Controls */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium tracking-wide text-teal-800">
              Voice-First Healthcare Access · Telugu · Hindi · Tamil · English
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
              Healthcare access through conversation, not applications.
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Speak naturally in your language to find nearby doctors, check open clinic slots, book appointments for your family, and hear reminders.
            </p>
          </div>

          {/* Language & Voice Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Preferred spoken language"
              className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1"
            >
              {(Object.keys(LANGUAGE_CONFIGS) as SupportedLanguage[]).map((code) => {
                const active = language === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onLanguageChange(code)}
                    className={`min-h-[40px] rounded-lg px-3 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-teal-800 shadow-sm font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {LANGUAGE_CONFIGS[code].nativeLabel}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onToggleAutoSpeak}
              aria-pressed={autoSpeak}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                autoSpeak
                  ? 'border-teal-200 bg-teal-50 text-teal-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {autoSpeak ? (
                <Volume2 className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-500 shrink-0" aria-hidden="true" />
              )}
              <span>{autoSpeak ? 'Voice Replies On' : 'Voice Replies Muted'}</span>
            </button>
          </div>
        </div>

        {/* Engine Mode Strip (Honest zero-key vs optional Gemini AI state) */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <span className="font-medium text-slate-700">Conversation Engine:</span>
            <button
              type="button"
              onClick={() => onEngineModeChange('auto')}
              className={`min-h-[36px] rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                engineMode === 'auto'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {aiConfigured ? 'Gemini AI (Active)' : 'Auto (Offline Ready)'}
            </button>
            <button
              type="button"
              onClick={() => onEngineModeChange('gemini')}
              className={`min-h-[36px] rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                engineMode === 'gemini'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Gemini AI {aiConfigured ? '(Key Set)' : '(Key Not Set)'}
            </button>
            <button
              type="button"
              onClick={() => onEngineModeChange('offline')}
              className={`min-h-[36px] rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                engineMode === 'offline'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Offline Engine
            </button>
          </div>

          <button
            type="button"
            onClick={onResetConversation}
            className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>New Conversation</span>
          </button>
        </div>

        {aiKeyNotice && (
          <div
            role="status"
            className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900"
          >
            {aiKeyNotice}
          </div>
        )}
      </section>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left 7 Columns: Voice Interaction Pad + Conversation */}
        <div className="space-y-5 lg:col-span-7">
          {/* Tactile Voice Stage */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center">
            <div className="mx-auto flex max-w-lg flex-col items-center">
              <button
                type="button"
                onClick={isListening ? onStopListening : onStartListening}
                aria-label={isListening ? 'Stop listening' : langConfig.tapToSpeak}
                className={`relative flex h-24 w-24 items-center justify-center rounded-full text-white transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700 active:scale-95 ${
                  isListening
                    ? 'bg-rose-600 shadow-lg shadow-rose-600/25'
                    : 'bg-teal-700 shadow-lg shadow-teal-700/20 hover:bg-teal-800'
                }`}
              >
                {isListening && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full border-4 border-rose-300 animate-ping opacity-60"
                  />
                )}
                {isListening ? (
                  <MicOff className="h-9 w-9" aria-hidden="true" />
                ) : (
                  <Mic className="h-9 w-9" aria-hidden="true" />
                )}
              </button>

              <p className="mt-4 text-lg font-semibold text-slate-900">
                {isListening ? langConfig.listeningText : langConfig.tapToSpeak}
              </p>
              <p className="mt-1 text-sm text-slate-600">{langConfig.speakPrompt}</p>

              {isListening && (
                <div className="mt-3 w-full rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm font-medium text-teal-900">
                  {interimTranscript || '...'}
                </div>
              )}

              {isSpeaking && (
                <div className="mt-3 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-700">
                  <span>Bol is speaking aloud</span>
                  <button
                    type="button"
                    onClick={onStopSpeaking}
                    className="font-semibold text-teal-800 underline hover:text-teal-950"
                  >
                    Stop
                  </button>
                </div>
              )}

              {micError && (
                <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-left text-xs text-amber-900">
                  <span>{micError}</span>
                  <button
                    type="button"
                    onClick={onDismissMicError}
                    className="font-semibold underline shrink-0"
                  >
                    Dismiss
                  </button>
                </div>
              )}
            </div>

            {/* One-Tap Spoken Phrases for Instant Voice Demo */}
            <div className="mt-6 border-t border-slate-100 pt-5 text-left">
              <p className="text-xs font-semibold text-slate-500">
                Try speaking or tap a sample voice phrase:
              </p>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {SPOKEN_DEMO_PHRASES.map((phrase) => (
                  <button
                    key={phrase.id}
                    type="button"
                    disabled={isProcessing}
                    onClick={() => {
                      onLanguageChange(phrase.language);
                      onSendMessage(phrase.spokenText, phrase.language);
                    }}
                    className="flex min-h-[56px] flex-col items-start justify-center rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-left transition-colors hover:border-teal-300 hover:bg-teal-50/50 disabled:opacity-50"
                  >
                    <span className="text-xs font-medium text-teal-800">{phrase.tag}</span>
                    <span className="mt-0.5 text-sm font-medium text-slate-900">
                      “{phrase.spokenText}”
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Conversation Transcript */}
          <div className="rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <h2 className="text-sm font-semibold text-slate-900">Conversation</h2>
              <span className="text-xs text-slate-500">
                Speaks back in {LANGUAGE_CONFIGS[language].englishLabel}
              </span>
            </div>

            <div className="max-h-[420px] space-y-4 overflow-y-auto p-5">
              {turns.map((turn) => (
                <div
                  key={turn.id}
                  className={`flex flex-col ${
                    turn.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed whitespace-pre-line ${
                      turn.sender === 'user'
                        ? 'bg-teal-700 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-900'
                    }`}
                  >
                    {turn.text}
                  </div>
                  <div className="mt-1.5 flex items-center gap-2.5 px-1 text-xs text-slate-500">
                    <span>{turn.sender === 'user' ? 'You' : 'Bol'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{turn.timestamp}</span>
                    {turn.sender === 'bol' && turn.engineUsed && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          {turn.engineUsed === 'gemini' ? 'Gemini AI' : 'Offline Engine'}
                        </span>
                      </>
                    )}
                    {turn.sender === 'bol' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={() => onSpeakText(turn.speechText || turn.text, turn.language)}
                          className="inline-flex items-center gap-1 font-medium text-teal-800 hover:text-teal-950"
                        >
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Hear Reply</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}

              {isProcessing && (
                <div className="flex items-start">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                    Checking nearby clinics and open slots...
                  </div>
                </div>
              )}
              <div ref={threadEndRef} />
            </div>

            {/* Quick Voice Reply Suggestions */}
            {quickReplies.length > 0 && (
              <div className="flex flex-wrap gap-2 border-t border-slate-100 px-5 py-3">
                {quickReplies.map((qr) => (
                  <button
                    key={qr}
                    type="button"
                    disabled={isProcessing}
                    onClick={() => onSendMessage(qr)}
                    className="min-h-[38px] rounded-xl border border-teal-200 bg-teal-50/70 px-3.5 py-1.5 text-sm font-medium text-teal-900 transition-colors hover:bg-teal-100 disabled:opacity-50"
                  >
                    {qr}
                  </button>
                ))}
              </div>
            )}

            {/* Keyboard / Assisted Text Fallback */}
            <form
              onSubmit={handleFormSubmit}
              className="flex items-center gap-2 border-t border-slate-200 p-3.5"
            >
              <input
                type="text"
                value={typedInput}
                onChange={(e) => setTypedInput(e.target.value)}
                placeholder={langConfig.inputPlaceholder}
                aria-label="Message Bol"
                className="min-h-[44px] flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={!typedInput.trim() || isProcessing}
                aria-label="Send message"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-slate-900 px-4 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-40"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>

        {/* Right 5 Columns: Live Action Panel (Confirmed Pass / Matched Doctors / Upcoming) */}
        <aside className="space-y-5 lg:col-span-5">
          {/* Confirmed Appointment Card */}
          {latestAppointment && (
            <div className="rounded-2xl border border-emerald-200 bg-white p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Appointment Confirmed</span>
                  </div>
                  <h3 className="mt-1 text-xl font-bold text-slate-900">
                    {latestAppointment.doctorName}
                  </h3>
                  <p className="text-sm text-slate-600">
                    {latestAppointment.specialty} · {latestAppointment.clinicName}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-500">Token</span>
                  <p className="font-mono-tabular text-lg font-bold text-slate-900">
                    {latestAppointment.tokenNumber}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 border-y border-slate-100 py-3.5 text-sm">
                <div>
                  <span className="text-xs text-slate-500">Patient</span>
                  <p className="font-semibold text-slate-900">{latestAppointment.patientName}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-500">Time</span>
                  <p className="font-semibold text-slate-900 tabular-nums">
                    {latestAppointment.day === 'today' ? 'Today' : 'Tomorrow'} ·{' '}
                    {latestAppointment.slotTime}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-slate-500">Town</span>
                  <p className="font-medium text-slate-800">{latestAppointment.town}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-500">Clinic Fee</span>
                  <p className="font-mono-tabular font-semibold text-slate-900">
                    ₹{latestAppointment.feeInr}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                <div className="rounded-xl bg-slate-50 p-3.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <BellRing className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                    <span>Scheduled Voice Reminder</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                    “{latestAppointment.reminderText}”
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      onSpeakText(latestAppointment.reminderText, latestAppointment.language)
                    }
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 whitespace-nowrap"
                  >
                    <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Play Voice Reminder</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenBookings}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    All Bookings
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Matched Nearby Doctors from Current Conversation */}
          {matchedDoctors.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base font-semibold text-slate-900">
                  Matching Doctors Nearby
                </h2>
                <span className="text-xs text-slate-500 tabular-nums">
                  {matchedDoctors.length} found
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {matchedDoctors.map((doc) => {
                  const openSlots = doc.slots.filter((s) => s.available);
                  return (
                    <div key={doc.id} className="py-4 first:pt-3 last:pb-1">
                      <div className="flex items-start gap-3.5">
                        <img
                          src={doc.imageUrl}
                          alt={doc.name}
                          referrerPolicy="no-referrer"
                          className="h-14 w-14 rounded-xl object-cover bg-slate-100 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <h3 className="text-base font-semibold text-slate-900 truncate">
                            {doc.localNames[language]}
                          </h3>
                          <p className="text-xs text-slate-600">
                            {doc.specialty} · {doc.clinicName}
                          </p>
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                            <span>
                              {doc.town} · {doc.distanceKm} km · ₹{doc.feeInr}
                            </span>
                          </p>
                        </div>
                      </div>

                      {/* Quick-Tap Slot Buttons */}
                      <div className="mt-3 flex flex-wrap gap-2">
                        {openSlots.slice(0, 4).map((slot) => (
                          <button
                            key={slot.id}
                            type="button"
                            onClick={() => {
                              setSelectedDoctorForSlot(doc);
                              setSelectedSlotId(slot.id);
                            }}
                            className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-medium tabular-nums transition-colors ${
                              selectedSlotId === slot.id
                                ? 'border-teal-700 bg-teal-700 text-white'
                                : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-teal-400 hover:bg-teal-50'
                            }`}
                          >
                            {slot.day === 'today' ? 'Today' : 'Tmrw'} {slot.time}
                          </button>
                        ))}
                      </div>

                      {selectedDoctorForSlot?.id === doc.id && (
                        <form
                          onSubmit={handleQuickConfirm}
                          className="mt-3 flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:flex-row"
                        >
                          <input
                            type="text"
                            required
                            value={quickPatientName}
                            onChange={(e) => setQuickPatientName(e.target.value)}
                            placeholder="Patient name (e.g. Amma / Raju)"
                            className="min-h-[40px] flex-1 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                          />
                          <button
                            type="submit"
                            disabled={bookingBusy}
                            className="min-h-[40px] rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white hover:bg-teal-800 whitespace-nowrap"
                          >
                            {bookingBusy ? 'Booking...' : 'Confirm Slot'}
                          </button>
                        </form>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Default Guidance & Upcoming Family Visits */}
          {matchedDoctors.length === 0 && !latestAppointment && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  How Booking by Voice Works
                </h2>
                <ol className="mt-3 space-y-3 text-sm text-slate-600">
                  <li className="flex gap-3">
                    <span className="font-mono-tabular font-semibold text-teal-800">01.</span>
                    <span>
                      Tap the microphone and speak in Telugu, Hindi, Tamil, or English about your health need or town.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono-tabular font-semibold text-teal-800">02.</span>
                    <span>
                      Bol reads out nearby doctors, clinic fees, and open morning or evening times aloud.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono-tabular font-semibold text-teal-800">03.</span>
                    <span>
                      Say the patient name and confirm—your token and voice reminder are ready immediately.
                    </span>
                  </li>
                </ol>
              </div>

              {upcomingAppointments.length > 0 && (
                <div className="border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Next Scheduled Visit
                    </h3>
                    <button
                      type="button"
                      onClick={onOpenBookings}
                      className="text-xs font-semibold text-teal-800 hover:underline"
                    >
                      View all
                    </button>
                  </div>
                  <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {upcomingAppointments[0].doctorName}
                      </span>
                      <span className="font-mono-tabular text-xs font-semibold text-teal-800">
                        {upcomingAppointments[0].tokenNumber}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 tabular-nums">
                      {upcomingAppointments[0].patientName} ·{' '}
                      {upcomingAppointments[0].day === 'today' ? 'Today' : 'Tomorrow'} at{' '}
                      {upcomingAppointments[0].slotTime} · {upcomingAppointments[0].town}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onSpeakText(
                          upcomingAppointments[0].reminderText,
                          upcomingAppointments[0].language
                        )
                      }
                      className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 hover:text-teal-950"
                    >
                      <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Hear Appointment Reminder</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
