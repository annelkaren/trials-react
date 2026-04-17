import React, { createContext, useState, useMemo, useContext, useEffect } from 'react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { getCookie, setCookie } from './CookieUtils';

const ColorModeContext = createContext({ toggleColorMode: () => { } });

export const useColorMode = () => useContext(ColorModeContext);

export const ThemeModeProvider = ({ children }) => {
  // Inicializar desde la cookie o default 'light'
  const [mode, setMode] = useState(() => {
    const savedTheme = getCookie('app-theme');
    return savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', mode);
    // Asegurar que la cookie esté seteada en el primer render si no existía
    if (!getCookie('app-theme')) {
      setCookie('app-theme', mode);
    }
  }, [mode]);

  const colorMode = useMemo(
    () => ({
      toggleColorMode: () => {
        setMode((prevMode) => {
          const nextMode = prevMode === 'light' ? 'dark' : 'light';
          setCookie('app-theme', nextMode);
          return nextMode;
        });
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
            main: mode === 'light' ? '#3E4068' : '#CDA052',
          },
          secondary: {
            main: mode === 'light' ? '#CDA052' : '#3E4068',
          },
          error: {
            main: mode === 'light' ? '#D32F2F' : '#F44336',
          },
          success: {
            main: mode === 'light' ? '#2E7D32' : '#66BB6A',
          },
          warning: {
            main: mode === 'light' ? '#ED6C02' : '#FFA726',
          },
          info: {
            main: mode === 'light' ? '#1976D2' : '#29B6F6',
          },
          background: {
            default: mode === 'light' ? '#f5f5f5' : '#191919',
            paper: mode === 'light' ? '#ffffff' : '#1e1e1e',
          },
          DataGrid: {
            bg: mode === 'light' ? '#ffffff' : '#1e1e1e',
            headerBg: mode === 'light' ? '#3E4068' : '#CDA052',
            pinnedBg: mode === 'light' ? '#f5f5f5' : '#252525',
          },
          text: {
            primary: mode === 'light' ? '#333333' : '#ffffff',
            secondary: mode === 'light' ? '#6b7280' : '#b0b0b0',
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
          MuiTable: {
            styleOverrides: {
              root: {
                backgroundColor: 'transparent',
              },
            },
          },
          MuiTableHead: {
            styleOverrides: {
              root: {
                backgroundColor: '#3E4068',
                '& .MuiTableCell-root': {
                  color: '#fff',
                  fontWeight: 700,
                },
              },
            },
          },
          MuiTableRow: {
            styleOverrides: {
              root: {
                '&:nth-of-type(odd)': {
                  backgroundColor: mode === 'light' ? '#FAFAFC' : '#252525',
                },
                '&:nth-of-type(even)': {
                  backgroundColor: mode === 'light' ? '#ffffff' : '#1e1e1e',
                },
                '&:last-child td, &:last-child th': {
                  border: 0,
                },
                '&.Mui-selected': {
                  backgroundColor: mode === 'light' ? 'rgba(205, 160, 82, 0.12)' : 'rgba(205, 160, 82, 0.2)',
                },
                '&:hover': {
                  backgroundColor: `${mode === 'light' ? 'rgba(62, 64, 104, 0.07)' : 'rgba(205, 160, 82, 0.08)'} !important`,
                },
              },
            },
          },
          MuiTableCell: {
            styleOverrides: {
              root: {
                borderBottom: `1px solid ${mode === 'light' ? 'rgba(0, 0, 0, 0.12)' : 'rgba(255, 255, 255, 0.12)'}`,
                color: mode === 'light' ? 'rgba(0, 0, 0, 0.87)' : '#fff',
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
                '&.MuiButton-contained': {
                  color: '#fff',
                  '&:hover': {
                    color: '#fff',
                  },
                },
              },
            },
          },
          MuiPaper: {
            styleOverrides: {
              root: {
                backgroundColor: mode === 'light' ? '#ffffff' : '#1e1e1e',
                backgroundImage: 'none',
                boxShadow: mode === 'light'
                  ? '0px 2px 1px -1px rgba(0,0,0,0.2), 0px 1px 1px 0px rgba(0,0,0,0.14), 0px 1px 3px 0px rgba(0,0,0,0.12)'
                  : '0px 0px 15px -3px rgba(205, 160, 82, 0.4)', // Subtle gold glow
                transition: 'box-shadow 0.3s ease-in-out, background-color 0.3s ease-in-out',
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
          },
          MuiTypography: {
            styleOverrides: {
              h4: { color: mode === 'light' ? '#333' : '#fff', fontWeight: 700 },
              h5: { color: mode === 'light' ? '#333' : '#fff', fontWeight: 700 },
              h6: { color: mode === 'light' ? '#333' : '#fff', fontWeight: 600 },
              body1: { color: mode === 'light' ? '#4b5563' : '#ffffff' },
              body2: { color: mode === 'light' ? '#6b7280' : '#d1d5db' },
            },
          },
          MuiSvgIcon: {
            styleOverrides: {
              root: {

                color: 'inherit',
              },
            },
          },
          MuiToggleButton: {
            styleOverrides: {
              root: {
                '&.Mui-selected': {
                  backgroundColor: 'var(--primary-gold)',
                  color: '#fff',
                  fontWeight: 'bold',
                  borderColor: 'var(--primary-gold)',
                  '&:hover': {
                    backgroundColor: 'var(--primary-gold)',
                    filter: 'brightness(0.92)',
                  },
                },
              },
            },
          },
          MuiDataGrid: {
            styleOverrides: {
              root: {
                border: 'none',
                // Filas alternas
                '& .MuiDataGrid-row': {
                  '&:nth-of-type(odd)': {
                    backgroundColor: mode === 'light' ? '#FAFAFC' : '#252525',
                  },
                  '&:nth-of-type(even)': {
                    backgroundColor: mode === 'light' ? '#ffffff' : '#1e1e1e',
                  },
                },
                // v8: el background del header lo controla palette.DataGrid.headerBg
                // Aquí solo aplicamos color de texto e iconos
                '& .MuiDataGrid-container--top [role=row]': {
                  color: '#fff',
                },
                '& .MuiDataGrid-columnHeader': {
                  color: '#fff',
                },
                '& .MuiDataGrid-columnHeaderTitle': {
                  fontWeight: 'bold',
                  color: '#fff',
                },
                '& .MuiDataGrid-sortIcon': {
                  color: '#fff',
                },
                '& .MuiDataGrid-menuIconButton': {
                  color: '#fff',
                },
                '& .MuiDataGrid-iconButtonContainer .MuiIconButton-root': {
                  color: '#fff',
                },
                '& .MuiDataGrid-iconSeparator': {
                  display: 'none',
                },
                // Celdas: forzar flex para que renderCell alinee correctamente
                '& .MuiDataGrid-cell': {
                  display: 'flex !important',
                  alignItems: 'center !important',
                  lineHeight: 'normal !important',
                },
                // Footer
                '& .MuiDataGrid-footerContainer': {
                  backgroundColor: mode === 'light' ? '#ffffff' : '#1e1e1e',
                  color: mode === 'light' ? '#374151' : '#fff',
                },
              },
            },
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
