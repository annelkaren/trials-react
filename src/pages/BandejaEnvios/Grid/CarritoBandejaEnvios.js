import { Box, Modal, IconButton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper
  } from "@mui/material";
  import CloseIcon from "@mui/icons-material/Close";
  
  const CarritoBandejaEnvios = ({ 
    isModalOpen, 
    setModalOpen,
    cartItems,
    handleRemoveFromCart,
  }) => {
    const modalStyle = {
      position: "absolute",
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      width: "50%",
      bgcolor: "background.paper",
      boxShadow: 24,
      p: 4,
      maxHeight: "80vh",
      overflowY: "auto",
    };
  
    return (
      <Modal
          open={isModalOpen}
          onClose={() => setModalOpen(false)}
          aria-labelledby="modal-carrito-title"
          aria-describedby="modal-carrito-description"
        >
          <Box sx={modalStyle}>
            <h3 id="modal-carrito-title">Oficios cargados</h3>
            {cartItems.length === 0 ? (
              <p id="modal-carrito-description">No hay elementos cargados.</p>
            ) : (
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell align="center">Folio</TableCell>
                      <TableCell align="center">Destino</TableCell>
                      <TableCell align="center">Origen</TableCell>
                      <TableCell align="center">Estado</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {cartItems.map((item) => (
                      <TableRow key={item.documentoId}>
                        <TableCell align="center">{item.documentoId}</TableCell>
                        <TableCell align="center">{item.destino}</TableCell>
                        <TableCell align="center">{item.origen}</TableCell>
                        <TableCell align="center">{item.estatusEnvio ? item.estatusEnvio : item.estatusOficio}</TableCell>
                        <TableCell align="center">
                          <IconButton
                            onClick={() => handleRemoveFromCart(item.documentoId)}
                          >
                            <CloseIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
            {cartItems.length === 0 ? (
              <></>
            ) : (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: 2,
                  marginBottom: -4,
                }}
              >
                <p>Total de registros: {cartItems.length}</p>
              </Box>
            )}
          </Box>
        </Modal>
    );
  };
  
  export default CarritoBandejaEnvios;
  