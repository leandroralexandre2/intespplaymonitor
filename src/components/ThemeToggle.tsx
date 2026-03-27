import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';

export default function ThemeToggle() {
  const [dark, setDark] = useState(() => {
    if (typeof window === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('confenplay_theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    const saved = localStorage.getItem('confenplay_theme');
    if (saved === 'dark') { setDark(true); }
    else if (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches) { setDark(true); }
  }, []);

  return (
    <Button variant="ghost" size="icon" onClick={() => setDark(!dark)} className="rounded-full">
      {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
    </Button>
  );
}
