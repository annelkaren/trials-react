import React, { useCallback, useMemo, useState } from 'react';
import { Box, Tooltip, Grid, TextField, Typography, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import BlockIcon from "@mui/icons-material/Block";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import EditIcon from "@mui/icons-material/Edit";
import {
  fetchPersonaByCurp,
  fetchPersonaById,
  findAll,
  updatePersona,
  GRID_CONFIG,
} from "@/shared/services/PersonasService";
import ButtonAdd from '@/components/Button/ButtonAdd';
import TableMovimientos from '@/components/Table/TableMovimientos';
import ConfirmationDialog from '@/components/Alert/ConfirmationDialog/ConfirmationDialogGeneric';
import { useSnackbar } from '@/hooks/SnackbarProvider/SnackbarProvider';
import GenericModal from '@/components/Modal/Modal';
import { validateCurp } from '@/components/Caracteres/caracteresEspeciales';
import ConfirmationModal from '@/components/Modal/ConfirmationModal';
import { formatPhoneCelNumbers } from "@/shared/Util";
import { buildSelectEnumOperator } from "@/components/Table/filtersCustom/operators/selectEnumOperator";
import useServerDataGrid from "@/hooks/useServerDataGrid";

const buildPersonaPayload = (persona, nextEstado) => ({
  persona: {
    id: persona.id,
    version: persona.version,
    nombre: persona.nombre,
    apellidoPaterno: persona.apellidoPaterno,
    apellidoMaterno: persona.apellidoMaterno,
    curp: persona.curp,
    rfc: persona.rfc,
    fechaNacimiento: persona.fechaNacimiento,
    correoElectronico: persona.correoElectronico,
    telefono: persona.telefono,
    celular: persona.celular,
    sexo: persona.sexo,
    ocupacion: persona.ocupacion,
    estado: nextEstado,
    estadoCivil: persona.estadoCivilId ? { id: persona.estadoCivilId } : null,
    escolaridad: { id: persona.escolaridadId ?? null },
    juzgado: persona.juzgadoId ? { id: persona.juzgadoId } : null,
    oficialia: persona.oficialiaId ? { id: persona.oficialiaId } : null,
    domicilio: persona.domicilio ? { ...persona.domicilio } : { calle: "" },
    usuario: persona.usuario,
    audit: {},
  },
  roles: (persona.permisos || []).map((rol) => ({
    id: rol.id,
    name: rol.name,
  })),
  rolPrincipal: persona.rolPrincipal ?? persona.permisos?.[0]?.id ?? "",
});

const Personas = () => {
  const {
    rows,
    rowCount,
    loading,
    errorFetch,
    paginationModel,
    onPaginationModelChange,
    sortModel,
    setSortModel,
    filterModel,
    setFilterModel,
    q,
    setQ,
    loadList,
    handleRefresh,
  } = useServerDataGrid(findAll, {
    filterMapping: GRID_CONFIG.filterMapping,
    initialSort: [{ field: "nombre", sort: "asc" }],
  });

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMessage, setDialogMessage] = useState("");
  const [itemToToggle, setItemToToggle] = useState(null);
  const [actionType, setActionType] = useState("DESACTIVAR");
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [curp, setCurp] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [curpData, setCurpData] = useState();

  const handleOpen = () => setIsOpen(true);
  const handleClose = () => setIsOpen(false);

  const handleToggleStatus = useCallback((row) => {
    const isActive = row.estatus === "ACTIVE";
    setActionType(isActive ? "DESACTIVAR" : "ACTIVAR");
    setDialogMessage(
      isActive
        ? "El registro seleccionado sera desactivado del sistema."
        : "El registro seleccionado sera activado en el sistema."
    );
    setItemToToggle(row);
    setDialogOpen(true);
  }, []);

  const handleConfirmToggle = useCallback(async () => {
    if (!itemToToggle) {
      setDialogOpen(false);
      return;
    }

    try {
      const personaData = await fetchPersonaById(itemToToggle.id);
      const nextEstado = itemToToggle.estatus === "ACTIVE" ? "INACTIVE" : "ACTIVE";
      const payload = buildPersonaPayload(personaData, nextEstado);

      await updatePersona(payload);
      showSnackbar(
        `Registro ${nextEstado === "ACTIVE" ? "activado" : "desactivado"} con exito`,
        "success",
        "Exito"
      );
      loadList();
    } catch (error) {
      console.error("Error actualizando estatus del registro:", error);
      const errorMessage = error.response?.data?.[0]?.message || "El estatus del registro no fue actualizado";
      showSnackbar(errorMessage, "error", "Error");
    } finally {
      setDialogOpen(false);
      setItemToToggle(null);
    }
  }, [itemToToggle, loadList, showSnackbar]);

  const handleCloseDialog = () => setDialogOpen(false);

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
      console.log('No se encontro la curp registrada', error);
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
      { field: "email", headerName: "Correo Electronico", flex: 1.5, minWidth: 220 },
      {
        field: "celular",
        headerName: "Telefono",
        flex: 1,
        minWidth: 150,
        valueFormatter: (params) => formatPhoneCelNumbers(params.value),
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
        valueGetter: (value, row) => (row?.estatus === "ACTIVE" ? "Activo" : "Inactivo"),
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
            <Tooltip title={params.row.estatus === "ACTIVE" ? "Desactivar" : "Activar"}>
              {params.row.estatus === "ACTIVE" ? (
                <BlockIcon
                  className="icon-color"
                  sx={{ cursor: "pointer" }}
                  onClick={(event) => {
                    event.stopPropagation();
                    handleToggleStatus(params.row);
                  }}
                />
              ) : (
                <CheckCircleIcon
                  className="icon-color"
                  sx={{ cursor: "pointer" }}
                  onClick={(event) => {
                    event.stopPropagation();
                    handleToggleStatus(params.row);
                  }}
                />
              )}
            </Tooltip>
          </Box>
        ),
      },
    ],
    [handleEdit, handleToggleStatus]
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
        paginationModel={paginationModel}
        onPaginationModelChange={onPaginationModelChange}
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
          <Grid size={{ xs: 12 }}>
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

          <Grid size={{ xs: 12 }}>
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
        onConfirm={handleConfirmToggle}
        title={actionType === "ACTIVAR" ? "Activar el registro?" : "Desactivar el registro?"}
        message={dialogMessage}
        btnLeft={"No, cancelar"}
        btnRight={actionType === "ACTIVAR" ? "Si, activar" : "Si, desactivar"}
      />

      <ConfirmationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirm}
        title="Usuario registrado previamente"
        message="La CURP proporcionada ya se encuentra registrada en el sistema, Cargar los datos?"
        confirmationButton="Si, cargar"
        closeButton="No, cancelar"
      />
    </>
  );
};

export default Personas;
