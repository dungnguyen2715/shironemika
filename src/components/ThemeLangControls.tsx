import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ThemeLangControls: React.FC<{
  compact?: boolean;
  onContrast?: boolean;
}> = ({ compact = false, onContrast = false }) => {
  const { theme, toggleTheme, lang, setLang, t } = useApp();

  const borderCls = onContrast ? 'border-[var(--border-contrast)]' : 'border-[var(--border-hairline)]';
  const textCls = onContrast ? 'text-[var(--text-contrast)]' : 'text-[var(--text-main)]';
  const mutedCls = onContrast
    ? 'text-[var(--text-contrast-muted)] hover:text-[var(--text-contrast)]'
    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]';

  return (
    <div className="flex items-center gap-2">
      {/* Language Switcher */}
      <div
        role="group"
        aria-label={t('lang.label')}
        className={`inline-flex items-center border ${borderCls} p-0.5 text-[11px] font-semibold tracking-[0.14em]`}
      >
        <button
          type="button"
          onClick={() => setLang('vi')}
          aria-pressed={lang === 'vi'}
          className={`px-2 py-1 transition ${
            lang === 'vi' ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : mutedCls
          }`}
        >
          VI
        </button>
        <button
          type="button"
          onClick={() => setLang('en')}
          aria-pressed={lang === 'en'}
          className={`px-2 py-1 transition ${
            lang === 'en' ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : mutedCls
          }`}
        >
          EN
        </button>
      </div>

      {/* Theme Switcher */}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={theme === 'light' ? t('theme.switchToDark') : t('theme.switchToLight')}
        title={theme === 'light' ? t('theme.switchToDark') : t('theme.switchToLight')}
        className={`inline-flex items-center gap-1.5 border ${borderCls} px-2.5 py-1.5 text-[11px] font-semibold tracking-[0.12em] uppercase ${textCls} transition hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]`}
      >
        {theme === 'light' ? (
          <>
            <Sun className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.7} />
            {!compact && <span className="hidden sm:inline">{t('theme.starlight')}</span>}
          </>
        ) : (
          <>
            <Moon className="h-3.5 w-3.5" strokeWidth={1.7} />
            {!compact && <span className="hidden sm:inline">{t('theme.galaxy')}</span>}
          </>
        )}
      </button>
    </div>
  );
};
