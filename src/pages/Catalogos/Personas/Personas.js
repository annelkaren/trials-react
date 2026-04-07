import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Tooltip, Grid, TextField, Typography, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { fetchPersonaByCurp, fetchPersonas, deletePersonas } from 'shared/services/PersonasService';
import ButtonAdd from '../../../components/Button/ButtonAdd';
import TableMovimientos from '../../../components/Table/TableMovimientos';
import ConfirmationDialog from '../../../components/Alert/ConfirmationDialog/ConfirmationDialogGeneric';
import { useSnackbar } from '../../../hooks/SnackbarProvider/SnackbarProvider';
import { buildServerFiltersFromGrid } from "shared/utils/gridServerFilterUtils";
import useDebounce from "../../../hooks/useDebounce";
import GenericModal from '../../../components/Modal/Modal';
import { validateCurp } from '../../../components/CURP/validationCurp';
import ConfirmationModal from '../../../components/Modal/ConfirmationModal';
import { formatPhoneCelNumbers } from 'shared/Util';
import { buildSelectEnumOperator } from 'components/Table/filtersCustom/operators/selectEnumOperator';

const Personas = () => {
  const [rows, setRows] = useState([]);
  const [rowCount, setRowCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorFetch, setErrorFetch] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [sortModel, setSortModel] = useState([{ field: "nombre", sort: "asc" }]);
  const [filterModel, setFilterModel] = useState({ items: [] });
  const [q, setQ] = useState("");
  const debouncedQ = useDebounce(q, 500);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMessage, setDialogMessage] = useState("");
  const [itemToDelete, setItemToDelete] = useState(null);
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [curp, setCurp] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [curpData, setCurpData] = useState();

  const handleOpen = () => setIsOpen(true);
  const handleClose = () => setIsOpen(false);

  const gridFilterMapping = useMemo(() => ({
    nombre: "nombre",
    centroTrabajo: "centroTrabajo",
    email: "email",
    celular: "celular",
    estatus: "estatus"
  }), []);

  const loadList = useCallback(async () => {
    setLoading(true);
    setErrorFetch("");

    try {
      const serverFiltersFromGrid = buildServerFiltersFromGrid(filterModel, gridFilterMapping);
      const { rows: fetchedRows, total } = await fetchPersonas({
        page,
        pageSize,
        sortModel,
        filters: {
          key: debouncedQ || undefined,
          ...serverFiltersFromGrid,
        }
      });

      setRows(fetchedRows);
      setRowCount(total);
    } catch (error) {
      console.error("Error cargando personas:", error);
      setErrorFetch("No fue posible cargar personas.");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, sortModel, filterModel, debouncedQ, gridFilterMapping]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  const handleDelete = (id) => {
    setDialogMessage("El registro seleccionado será permanentemente eliminado del sistema.");
    setItemToDelete(id);
    setDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) {
      setDialogOpen(false);
      return;
    }

    try {
      await deletePersonas(itemToDelete);
      showSnackbar("Registro eliminado con éxito", "success", "Éxito");
      await loadList();
    } catch (error) {
      console.error("Error eliminando registro:", error);
      const errorMessage = error.response?.data?.[0]?.message || "El registro no fue eliminado";
      showSnackbar(errorMessage, "error", "Error");
    } finally {
      setDialogOpen(false);
      setItemToDelete(null);
    }
  };

  const handleCloseDialog = () => setDialogOpen(false);

  const handleRefresh = () => {
    setPage(0);
    loadList();
  };

  const updateCurp = (event) => {
    setCurp(event.target.value.toUpperCase());
  };

  const handleEdit = useCallback((item) => {
    navigate('/api/core/personal/edit', { state: { item } });
  }, [navigate]);

  const findByCurp = async () => {
    if (!validateCurp(curp)) {
      showSnackbar('CURP con formato incorrecto', 'error');
      return;
    }

    try {
      const result = await fetchPersonaByCurp(curp);
      setCurpData(result);
      setModalOpen(true);
    } catch (error) {
      navigate('/api/core/personal/edit', { state: { item: curp } });
      console.log('No se encontró la curp registrada', error);
    }
  };

  const handleConfirm = async () => {
    setModalOpen(false);
    navigate('/api/core/personal/edit', { state: { item: curpData } });
  };

  const columns = useMemo(
    () => [
      { field: "nombre", headerName: "Nombre", flex: 1, minWidth: 180 },
      { field: "centroTrabajo", headerName: "Centro de trabajo", flex: 1.5, minWidth: 220 },
      { field: "email", headerName: "Correo Electrónico", flex: 1.5, minWidth: 220 },
      {
        field: "celular",
        headerName: "Teléfono",
        flex: 1,
        minWidth: 150,
        valueFormatter: (params) => formatPhoneCelNumbers(params.value)
      },
      {
        field: "estatus",
        headerName: "Estatus",
        flex: 1,
        minWidth: 120,
        filterOperators: [
          buildSelectEnumOperator([
            { label: "Activo", value: "ACTIVE" },
            { label: "Inactivo", value: "INACTIVE" },
          ]),
        ],
        valueGetter: (params) => (params?.row?.estatus === "ACTIVE" ? "Activo" : "Inactivo"),
      },
      {
        field: "acciones",
        headerName: "Acciones",
        sortable: false,
        filterable: false,
        minWidth: 140,
        renderCell: (params) => (
          <Box display="flex" alignItems="center" justifyContent="center" gap={1} width="100%">
            <Tooltip title="Editar">
              <EditIcon
                className="icon-color"
                sx={{ cursor: "pointer" }}
                onClick={(event) => {
                  event.stopPropagation();
                  handleEdit(params.row);
                }}
              />
            </Tooltip>
            <Tooltip title="Eliminar">
              <DeleteIcon
                className="icon-color"
                sx={{ cursor: "pointer" }}
                onClick={(event) => {
                  event.stopPropagation();
                  handleDelete(params.row.id);
                }}
              />
            </Tooltip>
          </Box>
        ),
      },
    ],
    [handleEdit]
  );

  const actionsTopBar = useMemo(
    () => [
      {
        key: "nueva-persona",
        render: () => <ButtonAdd onClick={handleOpen} />,
      },
    ],
    []
  );

  return (
    <>
      <TableMovimientos
        titleTable="Personas"
        onRefresh={handleRefresh}
        q={q}
        setQ={setQ}
        rows={rows}
        rowCount={rowCount}
        loading={loading}
        page={page}
        setPage={setPage}
        pageSize={pageSize}
        setPageSize={setPageSize}
        sortModel={sortModel}
        setSortModel={setSortModel}
        filterModel={filterModel}
        setFilterModel={setFilterModel}
        errorFetch={errorFetch}
        columns={columns}
        actionsTopBar={actionsTopBar}
        getRowId={(row) => row.id}
        onRowClick={(params) => handleEdit(params.row)}
        typeCursor="pointer"
      />

      <GenericModal isOpen={isOpen} handleClose={handleClose} title={"Buscar por CURP"} >
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              name="curp"
              label="CURP"
              variant="outlined"
              onChange={updateCurp}
              fullWidth
              value={curp}
              inputProps={{ style: { textTransform: 'uppercase' } }}
            />
            <Typography mt={2}>
              Consulta la CURP en : <a href="https://www.gob.mx/curp/" target="_blank" rel="noopener noreferrer">www.gob.mx/curp/</a>
            </Typography>
          </Grid>

          <Grid item xs={12}>
            <Button
              className='button-validation'
              type="button"
              variant="contained"
              color="success"
              onClick={findByCurp}
            >
              Validar
            </Button>
          </Grid>
        </Grid>
      </GenericModal>

      <ConfirmationDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        onConfirm={handleConfirmDelete}
        title={"¿Eliminar el registro?"}
        message={dialogMessage}
        btnLeft={"No, cancelar"}
        btnRight={"Sí, eliminar"}
      />

      <ConfirmationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirm}
        title="Usuario registrado previamente"
        message="La CURP proporcionada ya se encuentra registrada en el sistema, ¿Cargar los datos?"
        confirmationButton="Sí, cargar"
        closeButton="No, cancelar"
      />
    </>
  );
};

export default Personas;
