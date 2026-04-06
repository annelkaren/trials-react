import { createTheme } from '@mui/material/styles';
import { esES } from '@mui/x-data-grid';

export const dataGridStyles = {
  root: {
    border: 0,
    width: '100%',
    minWidth: 750,
    '& .MuiDataGrid-main': {
      width: '100%',
      overflow: 'hidden',
    },
    '& .MuiDataGrid-virtualScrollerContent': {
      width: '100% !important',
    },
  },
  columnHeaders: {
    backgroundColor: '#f5f5f5',
    fontWeight: 'bold',
    fontSize: '0.875rem',
    borderBottom: '1px solid rgba(224, 224, 224, 1)',
    '& .MuiDataGrid-columnHeaderTitle': {
      fontWeight: 'bold',
    },
  },
  cells: {
    borderBottom: '1px solid rgba(224, 224, 224, 1)',
    fontSize: '0.875rem',
    padding: '8px 16px',
    display: 'flex',
    alignItems: 'center',
    whiteSpace: 'normal !important',
    wordWrap: 'break-word',
    lineHeight: '1.5',
  },
  rows: {
    '&:nth-of-type(odd)': {
      backgroundColor: 'rgba(0, 0, 0, 0.04)',
    },
    '&:hover': {
      backgroundColor: 'rgba(0, 0, 0, 0.08)',
    },
    '&.Mui-selected': {
      backgroundColor: 'rgba(25, 118, 210, 0.16)',
      '&:hover': {
        backgroundColor: 'rgba(25, 118, 210, 0.24)',
      },
    },
  },
  icons: {
    '& .MuiDataGrid-iconButtonContainer': {
      '& .MuiSvgIcon-root': {
        color: 'white',
        '&:hover': {
          color: 'rgba(255, 255, 255, 0.8)',
        },
      },
    },
    '& .MuiDataGrid-menuIcon': {
      '& .MuiSvgIcon-root': {
        color: 'white',
        '&:hover': {
          color: 'rgba(255, 255, 255, 0.8)',
        },
      },
    },
    '& .MuiDataGrid-sortIcon': {
      color: 'white',
    },
    '& .MuiDataGrid-columnHeader--sorted': {
      '& .MuiSvgIcon-root': {
        color: 'white',
      },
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
