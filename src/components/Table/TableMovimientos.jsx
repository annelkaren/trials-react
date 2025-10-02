import { Box, Divider, Paper, Typography } from "@mui/material";
import TopBar from "./TopBarTables";
import { DataGrid } from "@mui/x-data-grid";

const TableMovimientos = ({
    titleTable,
    onRefresh,
    q,
    setQ,
    rows,
    columns,
    rowCount,
    loading,
    page,
    setPage,
    pageSize,
    setPageSize,
    sortModel,
    setSortModel,
    filterModel,
    setFilterModel,
    errorFetch }) => {

    return (
        <Paper elevation={2} sx={{ p: 2 }}>
            <TopBar title={titleTable} onRefresh={onRefresh} q={q} setQ={setQ} />

            <Divider sx={{ mb: 2 }} />

            {/* Tabla */}
            <Box sx={{ height: 580, width: "100%" }}>
                <DataGrid
                    rows={rows}
                    columns={columns}
                    rowCount={rowCount}
                    loading={loading}
                    disableRowSelectionOnClick
                    getRowId={(row) => row.movimientoId}

                    // server-side
                    paginationMode="server"
                    sortingMode="server"
                    filterMode="server"

                    // paginación v5 (NO usar paginationModel aquí)
                    page={page}
                    onPageChange={(newPage) => setPage(newPage)}
                    pageSize={pageSize}
                    onPageSizeChange={(newSize) => setPageSize(newSize)}
                    rowsPerPageOptions={[1, 2, 3, 10, 20, 50]}

                    // orden v5
                    sortModel={sortModel}
                    onSortModelChange={(m) => {
                        setSortModel(m);
                        setPage(0);
                    }}

                    // filtros v5
                    filterModel={filterModel}
                    onFilterModelChange={(m) => {
                        setFilterModel(m);
                        setPage(0);
                    }}
                    showToolbar
                    sx={{
                        borderRadius: 2,
                        boxShadow: "0 3px 20px rgba(0,0,0,0.06)",
                        "& .MuiDataGrid-columnHeaders": {
                            bgcolor: "#5E5E68",
                            color: "#fff",
                            fontWeight: 700,
                            borderTopLeftRadius: 10,
                            borderTopRightRadius: 10,
                        },
                        "& .MuiDataGrid-iconSeparator": { display: "none" },
                        "& .MuiDataGrid-columnHeader, & .MuiDataGrid-cell": {
                            borderBottom: "1px solid #eee",
                        },
                        "& .MuiDataGrid-row:nth-of-type(odd)": {
                            backgroundColor: "#FAFAFC",
                        },
                        "& .MuiDataGrid-footerContainer": {
                            borderTop: "none",
                            backgroundColor: "#fff",
                        },
                    }}
                    rowHeight={72}

                />
            </Box>

            {errorFetch && (
                <Typography variant="body2" color="error" sx={{ mt: 1 }}>
                    {errorFetch} 😞
                </Typography>
            )}
        </Paper>
    );
}

export default TableMovimientos;