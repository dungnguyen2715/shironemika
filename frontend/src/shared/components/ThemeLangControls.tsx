import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/components/ui/tooltip';
import { useApp } from '@/shared/context/AppContext';

export const ThemeLangControls: React.FC<{
  compact?: boolean;
  onContrast?: boolean;
}> = ({ onContrast = false }) => {
  const { theme, toggleTheme, lang, setLang, t } = useApp();

  const borderCls = onContrast
    ? 'border-[var(--border-contrast)]'
    : 'border-[var(--border-hairline)]';
  const mutedCls = onContrast
    ? 'text-[var(--text-contrast-muted)] hover:text-[var(--text-contrast)]'
    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]';

  const themeTooltip =
    theme === 'light' ? t('theme.switchToDark') : t('theme.switchToLight');

  return (
    <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
      {/* Language Switcher */}
      <div
        role="group"
        aria-label={t('lang.label')}
        className={`inline-flex shrink-0 items-center border ${borderCls} p-0.5 text-[11px] font-semibold tracking-[0.14em]`}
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

      {/* Unified Fixed-Width Theme Switcher (identical footprint across Starlight & Galaxy) */}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant={onContrast ? 'contrastOutline' : 'outline'}
            size="icon"
            onClick={toggleTheme}
            aria-label={themeTooltip}
            className="h-8 w-8 shrink-0"
          >
            {theme === 'light' ? (
              <Sun className="h-3.5 w-3.5" strokeWidth={1.7} />
            ) : (
              <Moon className="h-3.5 w-3.5" strokeWidth={1.7} />
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent>{themeTooltip}</TooltipContent>
      </Tooltip>
    </div>
  );
};
