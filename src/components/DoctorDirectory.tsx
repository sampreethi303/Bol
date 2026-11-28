import { MapPin, Search, Stethoscope, Volume2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { LANGUAGE_CONFIGS } from '../data/phrasePresets';
import type { Doctor, SupportedLanguage } from '../types';

interface DoctorDirectoryProps {
  doctors: Doctor[];
  language: SupportedLanguage;
  onBookSlot: (doctor: Doctor, slotId: string, patientName: string) => Promise<void>;
  onSpeakText: (text: string, lang?: SupportedLanguage) => void;
}

export function DoctorDirectory({
  doctors,
  language,
  onBookSlot,
  onSpeakText,
}: DoctorDirectoryProps) {
  const [townFilter, setTownFilter] = useState('All');
  const [specialtyFilter, setSpecialtyFilter] = useState('All');
  const [langFilter, setLangFilter] = useState<'all' | SupportedLanguage>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [bookingDoctor, setBookingDoctor] = useState<Doctor | null>(null);
  const [bookingSlotId, setBookingSlotId] = useState('');
  const [patientName, setPatientName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const towns = useMemo(
    () => ['All', ...Array.from(new Set(doctors.map((d) => d.town))).sort()],
    [doctors]
  );
  const specialties = useMemo(
    () => ['All', ...Array.from(new Set(doctors.map((d) => d.specialty))).sort()],
    [doctors]
  );

  const filtered = useMemo(() => {
    return doctors.filter((doc) => {
      if (townFilter !== 'All' && doc.town !== townFilter) return false;
      if (specialtyFilter !== 'All' && doc.specialty !== specialtyFilter) return false;
      if (langFilter !== 'all' && !doc.languages.includes(langFilter)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          doc.name.toLowerCase().includes(q) ||
          doc.clinicName.toLowerCase().includes(q) ||
          doc.town.toLowerCase().includes(q) ||
          doc.specialty.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [doctors, townFilter, specialtyFilter, langFilter, searchQuery]);

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingDoctor || !bookingSlotId || !patientName.trim()) return;
    setSubmitting(true);
    try {
      await onBookSlot(bookingDoctor, bookingSlotId, patientName.trim());
      setBookingDoctor(null);
      setBookingSlotId('');
      setPatientName('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Nearby Clinics & Doctors
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Verified community clinics across semi-urban and rural hubs. Tap any slot to book or listen to doctor details.
            </p>
          </div>
          <div className="relative w-full lg:w-80">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search doctor, town, or clinic..."
              aria-label="Search nearby clinics"
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Filter Bar */}
        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
          <div>
            <label htmlFor="town-select" className="block text-xs font-medium text-slate-600">
              Town / District
            </label>
            <select
              id="town-select"
              value={townFilter}
              onChange={(e) => setTownFilter(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
            >
              {towns.map((t) => (
                <option key={t} value={t}>
                  {t === 'All' ? 'All Towns' : t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="specialty-select" className="block text-xs font-medium text-slate-600">
              Specialty
            </label>
            <select
              id="specialty-select"
              value={specialtyFilter}
              onChange={(e) => setSpecialtyFilter(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
            >
              {specialties.map((s) => (
                <option key={s} value={s}>
                  {s === 'All' ? 'All Specialties' : s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="lang-select" className="block text-xs font-medium text-slate-600">
              Doctor Speaks
            </label>
            <select
              id="lang-select"
              value={langFilter}
              onChange={(e) => setLangFilter(e.target.value as 'all' | SupportedLanguage)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
            >
              <option value="all">Any Language</option>
              <option value="te">Telugu (తెలుగు)</option>
              <option value="hi">Hindi (हिन्दी)</option>
              <option value="ta">Tamil (தமிழ்)</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-900">No clinics match these filters</p>
          <p className="mt-1 text-sm text-slate-600">
            Try clearing the town or specialty filter to view all community clinics.
          </p>
          <button
            type="button"
            onClick={() => {
              setTownFilter('All');
              setSpecialtyFilter('All');
              setLangFilter('all');
              setSearchQuery('');
            }}
            className="mt-4 min-h-[44px] rounded-xl bg-teal-700 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Show All Clinics
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filtered.map((doc) => {
            const openSlots = doc.slots.filter((s) => s.available);
            const langsLabel = doc.languages
              .map((l) => LANGUAGE_CONFIGS[l].englishLabel)
              .join(', ');
            const spokenSummary = `${doc.localNames[language]}, ${doc.localSpecialties[language]}, at ${doc.clinicName} in ${doc.town}. Consultation fee is ${doc.feeInr} rupees. ${openSlots.length} slots open.`;

            return (
              <article
                key={doc.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div>
                  <div className="flex items-start gap-4">
                    {failedImages[doc.id] ? (
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-800">
                        <Stethoscope className="h-8 w-8" aria-hidden="true" />
                      </div>
                    ) : (
                      <img
                        src={doc.imageUrl}
                        alt={doc.name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [doc.id]: true }))
                        }
                        className="h-20 w-20 shrink-0 rounded-2xl bg-slate-100 object-cover"
                      />
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h2 className="text-lg font-bold text-slate-900">
                            {doc.localNames[language]}
                          </h2>
                          <p className="text-sm font-medium text-teal-800">
                            {doc.localSpecialties[language]}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSpeakText(spokenSummary, language)}
                          aria-label={`Hear details for ${doc.name}`}
                          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-teal-800 shrink-0"
                        >
                          <Volume2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <p className="mt-2 text-sm font-medium text-slate-800">
                        {doc.clinicName}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-600">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                        <span>{doc.address}</span>
                      </p>
                      <p className="mt-2 text-xs text-slate-500 tabular-nums">
                        {doc.distanceKm} km away · Fee ₹{doc.feeInr} · {doc.experienceYears} yrs exp · Speaks {langsLabel}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Slot Picker */}
                <div className="mt-4 border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span className="font-semibold text-slate-700">Open Appointment Slots</span>
                    <span className="tabular-nums">{openSlots.length} available</span>
                  </div>

                  {openSlots.length === 0 ? (
                    <p className="mt-2 text-xs text-slate-500">All slots booked for now.</p>
                  ) : (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {openSlots.map((slot) => (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => {
                            setBookingDoctor(doc);
                            setBookingSlotId(slot.id);
                          }}
                          className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-xs font-medium tabular-nums transition-colors ${
                            bookingDoctor?.id === doc.id && bookingSlotId === slot.id
                              ? 'border-teal-700 bg-teal-700 text-white'
                              : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-teal-400 hover:bg-teal-50'
                          }`}
                        >
                          {slot.day === 'today' ? 'Today' : 'Tomorrow'} · {slot.time}
                        </button>
                      ))}
                    </div>
                  )}

                  {bookingDoctor?.id === doc.id && (
                    <form
                      onSubmit={handleConfirmBooking}
                      className="mt-3 flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:flex-row"
                    >
                      <input
                        type="text"
                        required
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                        placeholder="Patient full name"
                        className="min-h-[42px] flex-1 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={submitting}
                        className="min-h-[42px] rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white hover:bg-teal-800 whitespace-nowrap"
                      >
                        {submitting ? 'Booking...' : 'Book Appointment'}
                      </button>
                    </form>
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
