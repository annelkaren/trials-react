import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";

/**
 * Crea un operador de filtro tipo select para columnas que representan enums.
 *
 * @param {Array<{ label: string, value: string }>} options — opciones del select
 * @param {string} [label="Es igual"] — etiqueta que aparece en el menú de operadores
 * @returns {object} operador de filtro compatible con MUI DataGrid v5
 *
 * @example
 * const statusOperator = buildSelectEnumOperator([
 *   { label: "Activo", value: "ACTIVE" },
 *   { label: "Inactivo", value: "INACTIVE" },
 * ]);
 *
 * // En la definición de columna:
 * { field: "estado", headerName: "Estatus", filterOperators: [statusOperator] }
 */
export function buildSelectEnumOperator(options = [], label = "Es igual") {
  return {
    label,
    value: "enumIs",
    getApplyFilterFn: (filterItem) => {
      if (!filterItem.value) return null;
      return () => true;
    },
    InputComponent: (props) => (
      <TextField
        label="Valor"
        select
        value={props.item.value || ""}
        onChange={(e) =>
          props.applyValue({ ...props.item, value: e.target.value })
        }
        size="small"
        sx={{ p: 1, minWidth: 160 }}
        fullWidth
      >
        {options.map((opt) => (
          <MenuItem key={opt.value} value={opt.value}>
            {opt.label}
          </MenuItem>
        ))}
      </TextField>
    ),
  };
}
