import React, { useContext, useState } from 'react';
import Breadcrumbs from '../../../components/Breadcrumb/breadcrumbs';
import { Box, Grid, Paper } from '@mui/material';
import RefreshButton from '../../../components/Button/RefreshButton';
import PaginationGeneric from '../../../components/Pagination/PaginationGeneric';
import ProrrogasTable from './ProrrogasTable';
import keycloakConf from '../../../api/keycloakConf';

const Prorrogas = () => {
    const [bandeja, setData] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const { getToken } = useContext(keycloakConf);
    const [loading, setLoading] = useState(true);
    const [pageable, setPageable] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(25);
    const [cartItems, setCartItems] = useState([]);

    const handleRefresh = () => {

    }


    const loadBandejaProrrogas = () => {

    }

    return (
        <div>

            <Box sx={{ width: '100%' }}>
                <Grid className="box-sombra">
                    <Box mb={2} display="flex" alignItems="center">
                        <Breadcrumbs istitulo="true" className="title2" />
                        <Box display="flex" alignItems="center" sx={{ marginLeft: 2 }}>
                            <RefreshButton onClick={handleRefresh} />
                        </Box>
                    </Box>
                </Grid>

                <ProrrogasTable
                    bandeja={ bandeja }
                    pageable={ pageable }
                    page={ page }
                    setPage={ setPage  }
                    rowsPerPage={ rowsPerPage  }
                    setRowsPerPage={  setRowsPerPage }
                    loadBandejaProrrogas={ loadBandejaProrrogas }
                    loading={ loading  }
                    cartItems={  cartItems  }
                    setCartItems={  setCartItems }
                    setSearchQuery={ setSearchQuery  }
                />

            </Box>
        </div>
    );
};

export default Prorrogas;
