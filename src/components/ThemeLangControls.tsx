import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useApp } from '@/context/AppContext';

export const ThemeLangControls: React.FC<{
  compact?: boolean;
  onContrast?: boolean;
}> = ({ compact = false, onContrast = false }) => {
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
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant={onContrast ? 'contrastOutline' : 'outline'}
            size="sm"
            onClick={toggleTheme}
            aria-label={themeTooltip}
            className="h-8 gap-1.5 px-2.5 text-[11px]"
          >
            {theme === 'light' ? (
              <>
                <Sun
                  className={`h-3.5 w-3.5 ${onContrast ? 'text-[var(--accent)]' : 'text-[var(--text-main)]'}`}
                  strokeWidth={1.7}
                />
                {!compact && <span className="hidden sm:inline">{t('theme.starlight')}</span>}
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" strokeWidth={1.7} />
                {!compact && <span className="hidden sm:inline">{t('theme.galaxy')}</span>}
              </>
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent>{themeTooltip}</TooltipContent>
      </Tooltip>
    </div>
  );
};
