import React, { createContext, useState, useMemo, useContext } from 'react';
import { createTheme, ThemeProvider } from '@mui/material/styles';

const ColorModeContext = createContext({ toggleColorMode: () => {} });

export const useColorMode = () => useContext(ColorModeContext);

export const ThemeModeProvider = ({ children }) => {
  const [mode, setMode] = useState('dark'); // Default to dark as requested earlier

  const colorMode = useMemo(
    () => ({
      toggleColorMode: () => {
        setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
      },
      mode,
    }),
    [mode]
  );

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: {
            main: '#3E4068',
          },
          secondary: {
            main: '#CDA052',
          },
          background: {
            default: mode === 'light' ? '#f5f5f5' : '#191919',
            paper: mode === 'light' ? '#ffffff' : '#1e1e1e',
          },
        },
        components: {
            MuiOutlinedInput: {
              styleOverrides: {
                root: {
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: mode === 'light' ? '#3E4068' : '#CDA052',
                    borderWidth: '2px',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#CDA052',
                  },
                },
              },
            },
            MuiInputLabel: {
              styleOverrides: {
                root: {
                  '&.Mui-focused': {
                    color: '#CDA052',
                  },
                },
              },
            },
            MuiTabs: {
              styleOverrides: {
                root: {
                  borderBottom: `1px solid ${mode === 'light' ? 'rgba(62, 64, 104, 0.2)' : 'rgba(205, 160, 82, 0.2)'}`,
                  boxShadow: '0px 0.5px 1px rgba(134, 134, 134, 0.74)',
                },
              },
            },
            MuiTab: {
              styleOverrides: {
                root: {
                  border: `2px solid ${mode === 'light' ? 'rgba(62, 64, 104, 0.1)' : 'rgba(205, 160, 82, 0.1)'}`,
                  marginRight: '8px',
                  fontWeight: 500,
                  color: mode === 'light' ? '#3E4068' : '#fff',
                  padding: '6px 12px',
                  borderTopLeftRadius: '4px',
                  borderTopRightRadius: '4px',
                  '&.Mui-selected': {
                    color: '#CDA052',
                    fontWeight: 750,
                    border: '2px solid #CDA052',
                    backgroundColor: mode === 'light' ? 'rgba(205, 160, 82, 0.05)' : 'rgba(205, 160, 82, 0.1)',
                  },
                  '&:hover': {
                    backgroundColor: 'rgba(62, 64, 104, 0.1)',
                  },
                },
              },
            },
            TableRow: {
              styleOverrides: {
                root: {
                  '&:hover': {
                    backgroundColor: mode === 'light' ? 'rgba(62, 64, 104, 0.05)' : 'rgba(205, 160, 82, 0.08)',
                  },
                },
              },
            },
            MuiButton: {
              styleOverrides: {
                root: {
                  borderRadius: '8px',
                  textTransform: 'none',
                  fontWeight: 600,
                  borderColor: mode === 'light' ? '#3E4068' : '#CDA052',
                  color: mode === 'light' ? '#3E4068' : '#CDA052',
                  '&:hover': {
                    backgroundColor: mode === 'light' ? '#3E4068' : '#CDA052',
                    color: '#fff',
                  },
                },
              },
            },
            MuiAppBar: {
              styleOverrides: {
                root: {
                    backgroundColor: mode === 'light' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(62, 64, 104, 0.7)',
                    color: mode === 'light' ? '#3E4068' : '#fff',
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)',
                    boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                }
              }
            }
        }
      }),
    [mode]
  );

  return (
    <ColorModeContext.Provider value={colorMode}>
      <ThemeProvider theme={theme}>
        {children}
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
};
