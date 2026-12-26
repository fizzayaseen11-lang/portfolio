import { useEffect, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';

interface HeaderProps {
  name: string;
  isDark: boolean;
  onToggleTheme: () => void;
}

const NAV_ITEMS = [
  { label: 'Work', href: '#work' },
  { label: 'Education', href: '#education' },
  { label: 'About', href: '#about' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
];

export function Header({ name, isDark, onToggleTheme }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E7E5E4] bg-[#FAFAF9]/95 backdrop-blur-md transition-colors dark:border-[#27272A] dark:bg-[#0D0D0F]/95">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 sm:px-8 lg:gap-8 lg:px-10">
        {/* Zone 1: Single-line wordmark */}
        <a
          href="#top"
          className="font-display text-xl font-bold tracking-[-0.025em] text-[#18181B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 dark:text-[#F4F4F5] sm:text-[22px]"
        >
          {name}
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 text-sm font-medium text-[#52525B] dark:text-[#A1A1AA] md:flex"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#18181B] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-accent after:transition-all after:duration-200 hover:after:w-full focus-visible:outline-2 focus-visible:outline-offset-4 dark:hover:text-white dark:after:bg-accent-light"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Theme toggle + primary action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={isDark}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#E7E5E4] bg-white text-[#18181B] transition-colors hover:bg-[#F4F4F3] focus-visible:outline-2 focus-visible:outline-offset-2 dark:border-[#27272A] dark:bg-[#161619] dark:text-[#F4F4F5] dark:hover:bg-[#232327] md:h-10 md:w-10"
          >
            {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
          </button>

          <a
            href="#contact"
            className="hidden min-h-[40px] items-center justify-center rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 md:inline-flex"
          >
            Contact
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#E7E5E4] bg-white text-[#18181B] transition-colors hover:bg-[#F4F4F3] focus-visible:outline-2 focus-visible:outline-offset-2 dark:border-[#27272A] dark:bg-[#161619] dark:text-[#F4F4F5] dark:hover:bg-[#232327] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-[#E7E5E4] bg-white px-5 pb-5 pt-2 shadow-sm dark:border-[#27272A] dark:bg-[#161619] md:hidden"
        >
          <div className="flex flex-col divide-y divide-[#F0EFEA] dark:divide-[#27272A]">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[48px] items-center text-base font-medium text-[#18181B] transition-colors hover:text-accent dark:text-[#F4F4F5] dark:hover:text-accent-light"
              >
                {item.label}
              </a>
            ))}
          </div>
          <a
            href="#contact"
            onClick={() => setMobileMenuOpen(false)}
            className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center rounded-lg bg-accent px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            Contact Me
          </a>
        </nav>
      )}
    </header>
  );
}
