import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/theme';
import { Button } from './ui/button';

export function ThemeToggle() {
  const {theme, toggleTheme} = useTheme();
  const label = theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro';
  return <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label={label} title={label}>
    {theme === 'dark' ? <Sun aria-hidden="true" className="h-4 w-4" /> : <Moon aria-hidden="true" className="h-4 w-4" />}
  </Button>;
}
