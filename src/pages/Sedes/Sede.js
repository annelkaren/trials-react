
import React, { useEffect, useState, useContext } from 'react';
import { findAll, remove } from './SedeService';
import KeycloakConf from '../../api/keycloakConf';
import { Box } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import SweetAlert from '../../components/Alert/SweetAlertDelete/SweetAlertDelete';
import ButtonAdd from '../../components/Button/ButtonAdd';
import SedeTable from './Grid/SedeTable';
import RefreshButton from '../../components/Button/RefreshButton';

const Sede = () => {
    const [sedes, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pageable, setPageable] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(25);
    const { getToken } = useContext(KeycloakConf);

    const navigate = useNavigate();
    const loadList = async () => {
        setLoading(true);
        const token = getToken();
        try {
            const data = await findAll(token, page, rowsPerPage);
            setData(data.content);
            setPageable(data.page);
        } catch (error) {
            console.error('Error cargando la lista:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadList();
    }, [getToken, page, rowsPerPage]);


    const handleDelete = async (id, itemName) => {
        const confirmed = await SweetAlert.confirmDeletion(itemName);
        if (confirmed) {
            const token = getToken();
            try {
                await remove(token, id);
                setData(sedes.filter(sede => sede.id !== id));
                SweetAlert.showSuccess(itemName);
            } catch (error) {
                console.error('Error eliminando registro:', error);
                SweetAlert.showError(itemName);
            }
        } else {
            SweetAlert.showError(itemName);
        }
    };

    const handleRefresh = () => {
        loadList();
    };

    const handleEdit = (item) => {
        navigate('/api/core/sedes/edit', { state: { item } });
    };

    return (
        <div>
            <h1>Sedes</h1>
            <Box mb={2}>
                <RefreshButton onClick={handleRefresh} />
                &nbsp;
                <Link to="/api/core/sedes/add">
                    <ButtonAdd />
                </Link>
            </Box>
            <Box>
                {loading ? <p>Cargando...</p> : (
                    <SedeTable
                        sedes={sedes}
                        onDelete={handleDelete}
                        onEdit={handleEdit}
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

export default Sede;

