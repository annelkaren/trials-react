
import React, { useEffect, useState, useContext } from 'react';
import PersonasTable from './CRUD/PersonasTable';
import { fetchPersonaByCurp, fetchPersonas } from './PersonasService';
import KeycloakConf from '../../api/keycloakConf';
import { Box, Button, Grid, TextField } from '@mui/material';
import RefreshButton from '../../components/Button/RefreshButton';
import { useNavigate } from 'react-router-dom';
import ButtonAdd from '../../components/Button/ButtonAdd';
import GenericModal from '../../components/Modal/Modal';


const Personas = () => {
  const [personas, setPersonas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageable, setPageable] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [personaToEdit, setPersonaToEdit] = useState(null); 
  const { getToken } = useContext(KeycloakConf);
  const [isOpen, setIsOpen] = useState(false);
  const [curp, setCurp] = useState([]);
  const navigate = useNavigate();
  
  const handleOpen = () => setIsOpen(true);
  const handleClose = () => setIsOpen(false);

  const loadPersonas = async () => {
    setLoading(true);
    const token = getToken();
    try {
      const data = await fetchPersonas(token, page, rowsPerPage);
      setPersonas(data.data.content);
      setPageable(data.data.page);
    } catch (error) {
      console.error('Error cargando personas:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPersonas();
  }, [getToken, page, rowsPerPage]);

  const handleRefresh = () => {
    loadPersonas();
  };

  const updateCurp = function (event) {
    setCurp(event.target.value);
  };

  const handleEditPersona = (item) => {
    navigate('/api/core/personas/edit', { state: { item } });
  };

  const findByCurp = () => {
    const findByCurp = async () => {
      try {
        const data = await fetchPersonaByCurp(getToken(), curp);
        navigate('/api/core/personas/edit', { state: { item: data } });
      } catch (error) {
        navigate('/api/core/personas/edit', { state: { item: curp} });
        console.error('Error al obtener persona por curp:', error);
      }
    };
    findByCurp();
  };

  return (
    <div>
      <h1>Personas</h1>
      <Box mb={2}>
        <RefreshButton onClick={handleRefresh} />
        &nbsp;
        <ButtonAdd onClick={handleOpen} />
      </Box>
      <Box>
        <GenericModal isOpen={isOpen} handleClose={handleClose} title={"Buscar por CURP"} >
          <Grid container>
            <TextField
              name="curp"
              label="CURP"
              variant="outlined"
              onChange={updateCurp}
              fullWidth
            />
            <Button stype="button" variant="contained" color="success" onClick={findByCurp}>
              Validar
            </Button>
          </Grid>
        </GenericModal>
        {loading ? <p>Cargando...</p> : (
          <PersonasTable 
            personas={personas} 
            onEdit={handleEditPersona} // Pasamos la función de editar
            pageable = {pageable}
            page = {page}
            setPage = {setPage}
            rowsPerPage = {rowsPerPage}
            setRowsPerPage = {setRowsPerPage}
          />
        )}
      </Box>
    </div>
  );
};

export default Personas;
