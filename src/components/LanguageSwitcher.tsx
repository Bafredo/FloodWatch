import { useAppStore } from '@/stores/appStore';
import { t } from '@/utils/translations';
import { Language } from '@/types/flood';
import { Globe } from 'lucide-react';

const languages: { code: Language; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'sw', label: 'Kiswahili' },
  { code: 'hi', label: 'हिन्दी' },
];

export default function LanguageSwitcher() {
  const { language, setLanguage } = useAppStore();

  return (
    <div className="flex items-center gap-1.5">
      <Globe className="w-4 h-4 text-muted-foreground" />
      <select
        value={language}
        onChange={(e) => setLanguage(e.target.value as Language)}
        className="text-sm bg-transparent border-none text-foreground cursor-pointer focus:outline-none focus:ring-0"
      >
        {languages.map(l => (
          <option key={l.code} value={l.code}>{l.label}</option>
        ))}
      </select>
    </div>
  );
}
