import { Mic } from 'lucide-react';

export type AppView = 'voice' | 'clinics' | 'bookings' | 'reminders';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onStartVoice: () => void;
  bookingsCount: number;
}

export function Header({
  activeView,
  onNavigate,
  onStartVoice,
  bookingsCount,
}: HeaderProps) {
  const navItems: { id: AppView; label: string }[] = [
    { id: 'voice', label: 'Voice Desk' },
    { id: 'clinics', label: 'Nearby Clinics' },
    { id: 'bookings', label: bookingsCount > 0 ? `My Bookings (${bookingsCount})` : 'My Bookings' },
    { id: 'reminders', label: 'Reminders' },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single text wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('voice')}
          className="text-left text-2xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700"
        >
          Bol
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700 ${
                  isActive
                    ? 'text-teal-800 font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-teal-700"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onStartVoice}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            <Mic className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Speak Now</span>
          </button>
        </div>
      </div>
    </header>
  );
}
