import { MD3DarkTheme, MD3LightTheme } from 'react-native-paper';

export const lightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#2563EB',
    secondary: '#0F766E',
    tertiary: '#D97706',
    error: '#DC2626'
  }
};

export const darkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#93C5FD',
    secondary: '#5EEAD4',
    tertiary: '#FBBF24',
    error: '#FCA5A5'
  }
};
