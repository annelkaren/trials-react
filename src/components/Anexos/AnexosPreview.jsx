import { Divider, Grid2, TextField, Typography } from "@mui/material";

export default function AnexosPreview({ previewAnexos }) {
  if (!previewAnexos?.length) return null;

  return (
    <Grid2 size={{ xs: 12 }} sx={{ mt: 2 }}>
      <Divider sx={{ mb: 2 }} />
      <Typography variant="subtitle1" color="textSecondary" fontWeight="bold" gutterBottom>
        Vista previa de anexos:
      </Typography>
      <Grid2 container spacing={2}>
        {previewAnexos.map((item, index) => (
          <Grid2 size={{ xs: 12, sm: 6, md: 4 }} key={`${item}-${index}`}>
            <TextField
              label={`Anexo ${index + 1}`}
              fullWidth
              InputProps={{ readOnly: true }}
              value={item}
              variant="filled"
            />
          </Grid2>
        ))}
      </Grid2>
    </Grid2>
  );
}
