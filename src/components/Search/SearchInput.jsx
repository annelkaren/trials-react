import { TextField, InputAdornment, Tooltip } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { styled } from '@mui/material/styles';

const StyledTextField = styled(TextField)(({ theme }) => ({
    '& .MuiOutlinedInput-root': {
        backgroundColor: theme.palette.mode === 'light' ? 'white' : 'rgba(255,255,255,0.05)',
        '& fieldset': {
            borderColor: theme.palette.mode === 'light' ? theme.palette.primary.main : '#CDA052',
        },
        '&:hover fieldset': {
            borderColor: '#CDA052',
        },
        '&.Mui-focused fieldset': {
            borderColor: '#CDA052',
        },
    },
}));

const SearchInput = ({ value, onChange, placeholder, ariaLabel, tooltipTitle, onKeyDown  }) => {
    return (
        <Tooltip title={tooltipTitle || "Buscar"}>
            <StyledTextField
                variant="outlined"
                type="search"
                value={value}
                onChange={onChange}
                onKeyDown={onKeyDown}
                placeholder={placeholder || "Buscar..."}
                aria-label={ariaLabel}
                
                InputProps={{
                    startAdornment: (
                        <InputAdornment position="start">
                            <SearchIcon />
                        </InputAdornment>
                    ),
                }}
            />
        </Tooltip>
    );
};

export default SearchInput;
