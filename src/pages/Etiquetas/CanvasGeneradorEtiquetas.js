import { Box, Button, Grid, Paper } from "@mui/material";
import { useEffect, useRef, useState } from "react";

const CanvasGeneradorEtiquetas = () => {
    const ROWS = 10;
    const COLS = 3;
    const CELL_WIDTH = 90;
    const CELL_HEIGHT = 45;
    const canvasRef = useRef(null);
    const [selectedCell, setSelectedCell] = useState(null);

    useEffect(() => {
        drawGrid();
    }, [selectedCell]);



    const drawGrid = () => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (let row = 0; row < ROWS; row++) {
            for (let col = 0; col < COLS; col++) {
                let x = col * CELL_WIDTH;
                let y = row * CELL_HEIGHT;

                ctx.fillStyle =
                    selectedCell?.row === row && selectedCell?.col === col ? "#f39c12" : "#ecf0f1";
                ctx.fillRect(x, y, CELL_WIDTH, CELL_HEIGHT);
                ctx.strokeStyle = "#000";
                ctx.strokeRect(x, y, CELL_WIDTH, CELL_HEIGHT);

                if (selectedCell?.row === row && selectedCell?.col === col) {
                    ctx.fillStyle = "#fff";
                    ctx.font = "bold 15px Arial";
                    ctx.textAlign = "center";
                    ctx.fillText("✔", x + 45, y + 26);
                }
            }
        }
    };

    const handleCanvasClick = (event) => {
        const rect = canvasRef.current.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const col = Math.floor(x / CELL_WIDTH);
        const row = Math.floor(y / CELL_HEIGHT);

        setSelectedCell({ row, col });
    };

    const clearSelection = () => {
        setSelectedCell(null);
    };


    return <>
        <Grid container spacing={2} sx={{ mt: 2 }}>
            {/* 📌 Canvas de selección */}
            <Grid item lg={6} md={6} sm={12} display="flex" flexDirection="column">
                <Paper elevation={3} sx={{ p: 2, textAlign: "center" }}>
                    <canvas
                        ref={canvasRef}
                        width={COLS * CELL_WIDTH}
                        height={ROWS * CELL_HEIGHT}
                        style={{ border: "3px solid #ddd", cursor: "pointer" }}
                        onClick={handleCanvasClick}
                    />

                    <Box mt={2}>
                        <Button variant="contained" color="primary" onClick={clearSelection}>
                            Generar etiqueta
                        </Button>
                        <Button variant="contained" color="secondary" onClick={clearSelection}>
                            Limpiar Selección
                        </Button>
                    </Box>
                </Paper>
            </Grid>
        </Grid>
    </>

}

export default CanvasGeneradorEtiquetas;