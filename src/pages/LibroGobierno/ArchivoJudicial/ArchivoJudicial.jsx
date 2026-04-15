import { useState, useContext, useCallback, useEffect } from "react";
import {
  Box, Button, Radio, RadioGroup, FormControlLabel,
  TextField, Divider, Grid, Paper, Checkbox, FormHelperText, Tooltip
} from "@mui/material";
import { fetchCarpetaActorDemandado, changeEstadoCarpeta, fetchCarpetaByExpedienteAndEstado, devolverArchivoJudicial } from "../../../shared/services/CarpetaService";
import ConfirmationModal from "../../../components/Modal/ConfirmationModal";
import { useNavigate } from "react-router-dom";
import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";
import keycloakConf from "../../../api/keycloakConf";
import TableMovimientos from "components/Table/TableMovimientos";
import ArchiveIcon from '@mui/icons-material/Archive';
import UnarchiveIcon from '@mui/icons-material/Unarchive';

const ArchivoJudicial = () => {

  const [searchData, setSearchData] = useState({ numExpediente: "", year: "" });
  const { getToken } = useContext(keycloakConf);
  const token = getToken ? getToken() : null;
  const [expedientes, setExpedientes] = useState([]);
  const [selectedRadio, setSelectedRadio] = useState("enviar");
  const [selectedIds, setSelectedIds] = useState([]);
  const { showSnackbar } = useSnackbar();
  const [formDevolveroData, setFormDevolveroData] = useState({
    fechaTermino: '',
    urgente: false,
  });
  const [errorFechaTermino, setErrorFechaTermino] = useState('');
  const navigate = useNavigate();

  const [modalOpen, setModalOpen] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [modalOpenDevolver, setModalOpenDevolver] = useState(false);

  // Estado de tabla
  const [rows, setRows] = useState([]);
  const [rowCount, setRowCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // paginación v5
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);

  // orden v5
  const [sortModel, setSortModel] = useState([{ field: 'id', sort: 'desc' }]);

  // filtros del grid v5
  const [filterModel, setFilterModel] = useState({ items: [] });

  // filtros de barra 
  const [q, setQ] = useState('');


  const columnsTable = [
    { field: 'expediente', headerName: 'No. Expediente', flex: 1 },
    { field: 'actor', headerName: 'Actor', flex: 1 },
    { field: 'demandado', headerName: 'Demandado', flex: 1 },
    { field: 'tipoJuicio', headerName: 'Tipo de juicio', flex: 1 },
    {
      field: 'estado', headerName: 'Estatus', flex: 1,
      renderCell: (params) => (
        <>{params.row.estadoCarpeta === 'Archivo judicial solcitud' ? 'Solicitado al archivo judicial' :
          params.row.estadoCarpeta === 'Archivo judicial' ? 'Pendiente de recepción en el archivo judicial' :
            params.row.estadoCarpeta === 'Archivo judicial recibido' ? 'Recepcionado en el archivo judicial' :
              params.row.estadoCarpeta === 'Asignado' ? 'Asignado' : ''


        }</>
      )
    },

    {
      field: "Acciones", headerName: "Acciones", flex: 1, minWidth: 170,
      renderCell: (params) => (<>
        {params.row.estadoCarpeta === 'Asignado' && (
          <Tooltip title="Enviar a archivo judicial">
            <ArchiveIcon
              style={{ marginRight: '10px', cursor: 'pointer' }}
              className="icon-color"
              onClick={
                async () => {
                  try {
                    const payload = [params.row.idCarpeta];
                    await changeEstadoCarpeta(payload);

                    showSnackbar("Expediente enviado a archivo judicial.", "success");
                    handleRefresh();
                  } catch (error) {
                    console.error("Error al actualizar el estado:", error);
                    showSnackbar("Error al enviar los expedientes al archivo judicial.", "error");
                  }
                }

              }
            />
          </Tooltip>
        )}

        {params.row.estadoCarpeta === 'Archivo judicial recibido' && (
          <Tooltip title="Solicitar a archivo judicial">
            <UnarchiveIcon
              style={{ marginRight: '10px', cursor: 'pointer' }}
              className="icon-color"
              onClick={
                () => {
                  setModalOpenDevolver(true);
                }

              }
            />
          </Tooltip>
        )}

      </>)
    }
  ]


  const handleConfirm = async () => {

    if (selectedRadio === "enviar") {
      try {
        await changeEstadoCarpeta(selectedIds);
        showSnackbar("Expedientes enviados.", "success");
      } catch (error) {
        console.error("Error al actualizar el estado:", error);
        showSnackbar("Error al enviar los expedientes al archivo judicial.", "error");
      }
    } else if (selectedRadio === "devolver") {
      if (!formDevolveroData.fechaTermino) {
        setErrorFechaTermino("La fecha término es obligatoria");
        return;
      }
      try {
        await devolverArchivoJudicial({
          ids: selectedIds,
          urgente: formDevolveroData.urgente,
          fechaTermino: formDevolveroData.fechaTermino
        });
        showSnackbar("Expedientes devueltos.", "success");
      } catch (error) {
        console.error("Error al devolver los expedientes.", error);
        showSnackbar("Error al devolver los expedientes.", "error");
      }
    }

    setExpedientes([]);
    setSelectedIds([]);
    setModalOpen(false);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormDevolveroData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value, }));
    if (name === 'fechaTermino') { setErrorFechaTermino(''); }
  };

  const handleCancelClick = () => {
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleNavigateHome = () => {
    setOpenDialog(false);
    navigate("/");
  };

  const handleBuscar = useCallback(async (searchQuery = q) => {
    try {
      const query = (searchQuery || "").trim();
      if (!query) return;

      const parts = query.split("/");

      if (parts.length !== 2 || !parts[0]?.trim() || !parts[1]?.trim()) {
        showSnackbar("El expediente ingresado no tiene el formato correcto, favor de validarlo", "error");
        return;
      }

      const [expediente, anio] = parts.map((value) => value.trim());

      if (!/^\d{4}$/.test(anio)) {
        showSnackbar("El año introducido es incorrecto favor de validar", "error");
        return;
      }

      const data = {
        numExpediente: expediente,
        year: anio,
      };

      const response = await fetchCarpetaActorDemandado(data);
      console.log(response);

      response.expediente = query;

      setExpedientes([response]);
      setRows([response]);
      setRowCount(1);
      showSnackbar("Expediente localizado, por favor seleccione la acción que desea", "success");


    } catch (error) {
      const status = error?.response?.status || error?.status;
      if (status === 404) {
        showSnackbar("El expediente no existe o no lo tiene asignado, favor de verificar", "error");
        return;
      }
      showSnackbar(`Error al buscar el expediente ${searchQuery}`, "error");
      console.log(error);

    }
  }, [q, showSnackbar]);

  useEffect(() => {
    const handleEnterOnSearch = (event) => {
      if (event.key !== "Enter") return;
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;

      const inputEl =
        target.tagName?.toLowerCase() === "input"
          ? target
          : target.closest("input");
      if (!inputEl) return;

      const type = (inputEl.getAttribute("type") || "").toLowerCase();
      const placeholder = (inputEl.getAttribute("placeholder") || "").toLowerCase();
      const isSearchInput = type === "search" || placeholder.includes("buscar");
      if (!isSearchInput) return;

      event.preventDefault();
      handleBuscar(inputEl.value || q);
    };

    document.addEventListener("keydown", handleEnterOnSearch, true);
    return () => document.removeEventListener("keydown", handleEnterOnSearch, true);
  }, [handleBuscar, q]);



  const formularioDevolver = () => (
    <Grid container spacing={2} mt={1}>
      <Grid item xs={12}>
        <FormControlLabel
          control={
            <Checkbox
              checked={formDevolveroData.urgente}
              onChange={handleChange}
              name="urgente"
            />
          }
          label="¿Urgente?"
        />
      </Grid>

      <Grid item xs={12}>
        <TextField
          label="Fecha término"
          name="fechaTermino"
          type="date"
          fullWidth
          InputLabelProps={{ shrink: true }}
          value={formDevolveroData.fechaTermino}
          onChange={handleChange}
          error={!!errorFechaTermino}
        />
        {errorFechaTermino && (
          <FormHelperText error>{errorFechaTermino}</FormHelperText>
        )}
      </Grid>
    </Grid>
  );

  const handleConfirmDevolver = async () => {
    if (!formDevolveroData.fechaTermino) {
      setErrorFechaTermino("La fecha término es obligatoria");
      return;
    }

    try {
      await devolverArchivoJudicial({
        ids: [rows[0].idCarpeta],
        urgente: formDevolveroData.urgente,
        fechaTermino: formDevolveroData.fechaTermino
      });
      showSnackbar("Expedientes solicitados al archivo judicial.", "success");
      setModalOpenDevolver(false);
      handleRefresh();

    } catch (error) {
      console.error("Error al solicitar los expedientes.", error);
      showSnackbar("Error al solicitar los expedientes.", "error");
    }
  }

  const handleRefresh = () => {


    if (rows.length === 0) return;
    handleBuscar(rows[0].expediente);
  }


  return (
    <Box sx={{ width: "100%" }}>


      <ConfirmationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirm}
        title={selectedRadio === "enviar" ? "¿Desea enviar los expedientes al archivo judicial?" : "¿Desea devolver los expedientes?"}
        message={selectedRadio === "enviar" ? "Se enviarán a archivo judicial los expedientes seleccionados" : "Se devolveran los expedientes seleccionados"}
        confirmationButton={selectedRadio === "enviar" ? "Sí, enviar" : "Sí, devolver"}
        closeButton="No, cancelar"
        formulario={selectedRadio === "devolver" ? formularioDevolver : null}
        variant={selectedRadio === "devolver" ? 'medium' : null}
      ></ConfirmationModal>


      <ConfirmationModal
        open={modalOpenDevolver}
        onClose={() => setModalOpenDevolver(false)}
        onConfirm={handleConfirmDevolver}
        title={"¿Desea solicitar el expediente al archivo judicial?"}
        message={"Se devolveran los expedientes seleccionados"}
        confirmationButton={"Sí, solicitar"}
        closeButton="No, cancelar"
        formulario={formularioDevolver}
        variant={'medium'}
      ></ConfirmationModal>

      <ConfirmationModal
        open={openDialog}
        onClose={handleCloseDialog}
        onConfirm={handleNavigateHome}
        title="¿Seguro de que desea cancelar?"
        message="Se perderán los cambios"
        closeButton="No, cancelar"
        confirmationButton="Sí, salir"
      />

      <TableMovimientos
        titleTable={"Archivo judicial"}
        onRefresh={handleRefresh}
        q={q}
        setQ={setQ}
        rows={rows}
        rowCount={rowCount}
        loading={loading}
        getRowId={(row) => row.idCarpeta}
        page={page}
        setPage={setPage}
        pageSize={pageSize}
        setPageSize={setPageSize}
        sortModel={sortModel}
        setSortModel={setSortModel}
        filterModel={filterModel}
        setFilterModel={setFilterModel}
        errorFetch={error}
        columns={columnsTable}
      />
    </Box>
  );
};

export default ArchivoJudicial;
