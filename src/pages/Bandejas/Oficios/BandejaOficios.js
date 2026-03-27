import { useCallback, useEffect, useState } from "react";
import TableBandejaOficios from "./Grid/TableBandejaOficios";
import ConfirmationModal from "../../../components/Modal/ConfirmationModal";
import { useSnackbar } from '../../../hooks/SnackbarProvider/SnackbarProvider';
import { fetchOficios, cancelOficio } from "../../../shared/services/DocumentoService";
import { Grid } from "@mui/material";

const Bandeja = () => {
  const [bandejas, setData] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [pageable, setPageable] = useState({});
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [sortModel, setSortModel] =  useState([{ field: "fechaEmision", sort: "desc" }]);
  const [filterModel, setFilterModel] = useState({ items: [] });
  const [modalOpen, setModalOpen] = useState(false);
  const { showSnackbar } = useSnackbar();
  const [idDoc, setIdDoc] = useState({id: 0, folio: ''});

  const loadBandeja = useCallback(async () => {
    const buildServerFiltersFromGrid = (model) => {
      const parsed = {};
      (model?.items || []).forEach((it) => {
        const { columnField, value, operatorValue } = it || {};
        if (value == null || value === '') return;

        switch (columnField) {
          case 'expediente':
            parsed.numExpediente = value;
            break;
          case 'folio':
            parsed.folio = value;
            break;
          case 'asunto':
            parsed.asunto = value;
            break;
          case 'fechaEmision':
            if (operatorValue === 'between') {
              parsed.fechaEmisionFrom = value[0];
              parsed.fechaEmisionTo = value[1];
            } else {
              parsed.fechaEmisionFrom = value;
              parsed.fechaEmisionTo = "";
            }
            break;
          case 'fechaEntrega':
            if (operatorValue === 'between') {
              parsed.fechaEntregaFrom = value[0];
              parsed.fechaEntregaTo = value[1];
            } else {
              parsed.fechaEntregaFrom = value;
              parsed.fechaEntregaTo = "";
            }
            break;
          default: break;
        }
      });
      return parsed;
    };

    setLoading(true);
    try {
      const serverFilters = buildServerFiltersFromGrid(filterModel);
      const bandejaData = await fetchOficios({
        page,
        pageSize: rowsPerPage,
        sortModel,
        filters: {
          q: searchQuery || undefined,
          ...serverFilters
        }
      });
      setData(bandejaData.content);
      setPageable(bandejaData.page);
    } catch (error) {
      console.error("Error cargando registros:", error);
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, sortModel, filterModel, searchQuery]);

  useEffect(() => {
    loadBandeja();
  }, [loadBandeja]);

  //Cancela Oficio
  const handleConfirm = async () => {
   
    try {
      await cancelOficio(idDoc.id);
      loadBandeja();
      showSnackbar("Oficio "+ idDoc.folio +" cancelado con éxito", "success");
    } catch (error) {
      showSnackbar("Error al cancelar el oficio: " + idDoc.folio, "error");
    }
    setIdDoc({id: 0, folio: ''});
  }

  return (
    <>
    <Grid className="box-sombra">
      <TableBandejaOficios
        bandejas={bandejas}
        pageable={pageable}
        page={page}
        setPage={setPage}
        rowsPerPage={rowsPerPage}
        setRowsPerPage={setRowsPerPage}
        loadBandeja={loadBandeja}
        loading={loading}
        setModalOpen={setModalOpen}
        setIdDoc={setIdDoc}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        sortModel={sortModel}
        setSortModel={setSortModel}
        filterModel={filterModel}
        setFilterModel={setFilterModel}
      />
      </Grid>

      <ConfirmationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirm}
        title="¿Cancelar oficio?"
        message={<>
          Se cancelará el oficio con folio <strong>{idDoc.folio}</strong> de manera permanente.
        </>}
        confirmationButton="Sí, cancelar oficio"
        closeButton="No, salir"
      />
    </>
  );
};

export default Bandeja;
