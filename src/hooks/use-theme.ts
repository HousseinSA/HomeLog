import { theme } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function useTheme() {
  const scheme = useColorScheme();
  return scheme === 'dark' ? theme.dark : theme.light;
}
