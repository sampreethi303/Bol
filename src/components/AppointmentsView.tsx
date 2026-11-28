import {
  Bell,
  BellOff,
  CheckCircle2,
  MapPin,
  Mic,
  Volume2,
  XCircle,
} from 'lucide-react';
import { LANGUAGE_CONFIGS } from '../data/phrasePresets';
import type { Appointment, SupportedLanguage } from '../types';

interface AppointmentsViewProps {
  mode: 'bookings' | 'reminders';
  appointments: Appointment[];
  onCancelAppointment: (id: string) => Promise<void>;
  onToggleReminder: (id: string) => Promise<void>;
  onSpeakText: (text: string, lang?: SupportedLanguage) => void;
  onStartVoiceBooking: () => void;
}

export function AppointmentsView({
  mode,
  appointments,
  onCancelAppointment,
  onToggleReminder,
  onSpeakText,
  onStartVoiceBooking,
}: AppointmentsViewProps) {
  const confirmed = appointments.filter((a) => a.status === 'confirmed');
  const displayList = mode === 'reminders' ? confirmed : appointments;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {mode === 'reminders'
              ? 'Spoken Voice & SMS Reminders'
              : 'My Family Appointments'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {mode === 'reminders'
              ? 'Bol calls or sends a spoken audio reminder in the patient’s own language 1 day and 2 hours before the clinic visit.'
              : 'Track confirmed tokens, hear visit details read aloud, or cancel an appointment to free up the slot.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onStartVoiceBooking}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 whitespace-nowrap shrink-0"
        >
          <Mic className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Book Another by Voice</span>
        </button>
      </div>

      {displayList.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-900">
            No upcoming appointments yet
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Speak to Bol in Telugu, Hindi, Tamil, or English to book a nearby clinic visit.
          </p>
          <button
            type="button"
            onClick={onStartVoiceBooking}
            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-teal-700 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            <Mic className="h-4 w-4" aria-hidden="true" />
            <span>Speak to Book</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {displayList.map((apt) => {
            const isConfirmed = apt.status === 'confirmed';
            const langLabel = LANGUAGE_CONFIGS[apt.language].nativeLabel;

            return (
              <article
                key={apt.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-semibold">
                        {isConfirmed ? (
                          <span className="inline-flex items-center gap-1.5 text-emerald-800">
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            <span>Confirmed</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-slate-500">
                            <XCircle className="h-4 w-4" aria-hidden="true" />
                            <span>Cancelled</span>
                          </span>
                        )}
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className="text-slate-600">Language: {langLabel}</span>
                      </div>
                      <h2 className="mt-1.5 text-lg font-bold text-slate-900">
                        {apt.doctorName}
                      </h2>
                      <p className="text-sm text-slate-600">
                        {apt.specialty} · {apt.clinicName}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-xs text-slate-500">Token</span>
                      <p className="font-mono-tabular text-base font-bold text-slate-900">
                        {apt.tokenNumber}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-y border-slate-100 py-3 text-sm">
                    <div>
                      <span className="text-xs text-slate-500">Patient</span>
                      <p className="font-semibold text-slate-900">{apt.patientName}</p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">Appointment</span>
                      <p className="font-semibold text-slate-900 tabular-nums">
                        {apt.day === 'today' ? 'Today' : 'Tomorrow'} · {apt.slotTime}
                      </p>
                    </div>
                    <div className="col-span-2 flex items-center gap-1.5 text-xs text-slate-600">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                      <span>
                        {apt.address} · Fee ₹{apt.feeInr}
                      </span>
                    </div>
                  </div>

                  {/* Spoken Reminder Preview */}
                  <div className="mt-4 rounded-xl bg-slate-50 p-3.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">
                        Spoken Reminder Script
                      </span>
                      <span className="text-slate-500">
                        {apt.reminderEnabled ? 'Active (2h before)' : 'Paused'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                      “{apt.reminderText}”
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onSpeakText(apt.reminderText, apt.language)}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 whitespace-nowrap"
                  >
                    <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Play Spoken Reminder</span>
                  </button>

                  {isConfirmed && (
                    <>
                      <button
                        type="button"
                        onClick={() => onToggleReminder(apt.id)}
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                      >
                        {apt.reminderEnabled ? (
                          <>
                            <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Pause Reminder</span>
                          </>
                        ) : (
                          <>
                            <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Enable Reminder</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onCancelAppointment(apt.id)}
                        className="inline-flex min-h-[42px] items-center rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50 whitespace-nowrap"
                      >
                        Cancel Visit
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
