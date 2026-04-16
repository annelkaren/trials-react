import { createTheme } from '@mui/material/styles';
import { esES } from '@mui/x-data-grid';

export const dataGridStyles = {
  root: {
    border: 0,
    width: '100%',
    minWidth: 750,
    borderRadius: 2,
    overflow: 'hidden',
    '& .MuiDataGrid-main': {
      width: '100%',
      overflow: 'hidden',
    },
    '& .MuiDataGrid-virtualScrollerContent': {
      width: '100% !important',
    },
  },
  columnHeaders: {
    backgroundColor: '#fafafa',
    fontWeight: 'bold',
    fontSize: '0.875rem',
    borderRadius: '10px 10px 0 0',
    '& .MuiDataGrid-columnHeaderTitle': {
      fontWeight: 'bold',
    },
  },
  cells: {
    fontSize: '0.875rem',
    padding: '12px 16px',
    display: 'flex',
    alignItems: 'center',
    whiteSpace: 'normal !important',
    wordWrap: 'break-word',
    lineHeight: '1.5',
  },
  rows: {
    '&:nth-of-type(odd)': {
      backgroundColor: 'rgba(0, 0, 0, 0.02)',
    },
    '&:hover': {
      backgroundColor: 'rgba(0, 0, 0, 0.04)',
    },
    '&.Mui-selected': {
      backgroundColor: 'rgba(25, 118, 210, 0.12)',
      '&:hover': {
        backgroundColor: 'rgba(25, 118, 210, 0.2)',
      },
    },
  },
  icons: {
    '& .MuiIconButton-root': {
      color: 'inherit',
      padding: '6px',
      '&:hover': {
        backgroundColor: 'rgba(0, 0, 0, 0.04)',
      },
    },
    '& .MuiSvgIcon-root': {
      color: 'inherit',
      flexShrink: 0,
    },
  },
};

export const dataGridTheme = createTheme({
  components: {
    MuiDataGrid: {
      styleOverrides: {
        root: dataGridStyles.root,
        columnHeaders: dataGridStyles.columnHeaders,
        cell: dataGridStyles.cells,
        row: dataGridStyles.rows,
        ...dataGridStyles.icons,
      },
    },
  },
}, esES); 
