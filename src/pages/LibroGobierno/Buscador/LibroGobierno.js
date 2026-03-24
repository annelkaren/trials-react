import { Box, Divider } from "@mui/material";
import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchLibroGobierno } from "../../../shared/services/CarpetaService";
import { useLocation, useNavigate } from "react-router-dom";
import { useItem } from "../../../components/ItemProvider/ItemContext";
import TableMovimientos from "components/Table/TableMovimientos";
import useDebounce from "hooks/useDebounce";
import { dateBetweenOperator } from "components/Table/filtersCustom/operators/dateBetweenOperator";
import { dateIsSameDayOperator } from "components/Table/filtersCustom/operators/dateIsSameDayOperator";
import { useSnackbar } from "hooks/SnackbarProvider/SnackbarProvider";
const LibroGobierno = () => {

  const location = useLocation();
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();

  //Estado Hook:
  const { item, setItem } = useItem();

  // Estado de tabla
  const [rows, setRows] = useState([]);
  const [rowCount, setRowCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // paginación v5
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);

  // orden v5
  const [sortModel, setSortModel] = useState([{ field: 'fechaHora', sort: 'desc' }]);

  // filtros del grid v5
  const [filterModel, setFilterModel] = useState({ items: [] });

  // filtros de barra 
  const [q, setQ] = useState('');
  // espera 500 milisegudnos para ejecutar la consulta despues del ultimo tipeo, esto para no saturar a la API con llamados por cada tipeo.
  const debouncedQ = useDebounce(q, 500);


  const fechaHoraOperators = [
    dateBetweenOperator,
    dateIsSameDayOperator
  ];

  const columns = useMemo(() => {
    return [
      { field: 'numExpediente', headerName: 'No. Expediente', flex: 1 },
      {
        field: 'fechaHora',
        headerName: 'Fecha y hora',
        flex: 1,
        type: "dateTime",
        filterOperators: fechaHoraOperators,
        valueGetter: (params) => params.value,
        renderCell: (params) => params.value ? new Date(params.value).toLocaleString() : null
      },
      { field: 'tipoJuicio', headerName: 'Descripción', flex: 1 },
      { field: 'actor', headerName: 'Actor', flex: 1 },
      { field: 'demandado', headerName: 'Demandado', flex: 1 },
      { field: 'cujus', headerName: 'Cujus', flex: 1 }
    ]
  }, [])

  const buildServerFiltersFromGrid = (model) => {

    const parsed = {};

    (model?.items || []).forEach((it) => {
      console.log(it);

      const { columnField, value, operatorValue } = it || {};
      if (value == null || value === '') return;

      // mapea columna → parámetro del back
      switch (columnField) {
        case 'numExpediente':
          parsed.numExpediente = value;
          break;
        case 'fechaHora':
          if (operatorValue === 'between') {
            parsed.fechaFrom = value[0];
            parsed.fechaTo = value[1];
          } else {
            parsed.fechaFrom = value;
            parsed.fechaTo = "";
            //parsed.fechaHora = value;
          }

          break;
        case 'tipoJuicio':
          parsed.descripcion = value;
          break;
        case 'actor':
          parsed.actor = value;
          break;
        case 'demandado':
          parsed.demandado = value;
          break;
        case 'cujus':
          parsed.cujus = value;
          break;

        default: parsed.q = value;
      }

    });
    return parsed;
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const serverFiltersFromGrid = buildServerFiltersFromGrid(filterModel);
      console.log(serverFiltersFromGrid);


      const { rows: r, total } = await fetchLibroGobierno({
        page,
        pageSize,
        sortModel,
        filters: {
          key: debouncedQ || undefined,
          ...serverFiltersFromGrid,
        },
      });

      setRows(r);
      setRowCount(total);
    } catch (e) {
      console.error(e);
      setError('No se pudo cargar la bandeja.');
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, sortModel, filterModel, debouncedQ])



  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadData]);


  const refreshData = async () => {
    await loadData();
  }

  const verExpediente = (expediente) => {
    
    if(expediente.migrado === 'SI' && expediente.estadoMigracion !== 'EXPEDIENTE_TURNADO'){
      showSnackbar(`Èl expediente ${expediente.numExpediente} ha sido migrado pero NO ha sido turnado, no es posible visualizarlo.`, 'info')
      return;
    }

    expediente.carpetaId = expediente.id; //asignamos carpetaId.
    

    if (expediente.tipoEntrada !== 'Promocion' && expediente.estatus !== 'Turnado') {
      setItem(expediente);
      navigate('/api/bandeja/expediente', {
        state: {
          carpetaId: expediente.carpetaId,
          tabnav: 0,
          isConsulta: !expediente.asignado,
          from: location.pathname
        }
      });
    }
  }

  return (
    <>

      <Box sx={{ marginTop: 2, marginBottom: 2 }}>
        <Divider />
      </Box>

      <TableMovimientos
        titleTable={"Libro de gobierno"}
        onRefresh={refreshData}
        q={q}
        setQ={setQ}
        rows={rows}
        rowCount={rowCount}
        loading={loading}
        getRowId={(row) => row.id}
        page={page}
        setPage={setPage}
        pageSize={pageSize}
        setPageSize={setPageSize}
        sortModel={sortModel}
        setSortModel={setSortModel}
        filterModel={filterModel}
        setFilterModel={setFilterModel}
        errorFetch={error}
        columns={columns}
        typeCursor="pointer"
        onRowClick={(params) => verExpediente(params.row)}
      />

    </>
  );
};

export default LibroGobierno;
