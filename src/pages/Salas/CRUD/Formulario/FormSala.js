import React, { useState, useEffect } from 'react';
import {
  TextField,
  Button,
  Box,
  Grid,
  FormHelperText,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Divider
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { fetchSalasById, findAllBloques } from '../../../Salas/SalasService';

const FormSala = ({ token, onAddSala, salaToEdit }) => {
    const navigate = useNavigate();

    const [sala, setSala] = useState({
        id: '',
        nombre: '',
        estado: '',
        juez: '',
        bloque: '',
        juzgado: ''
 
    });

    const [bloques, setBloques]  = useState([]);
    const [jueces, setJuez] = useState([]);
    const [juzgados, setJuzgados] = useState([]);
    const [errorMessages, setErrorMessages] = useState({});

    useEffect(() => {
        loadBloques();
        if (salaToEdit) {
          getById();
        } else {
          resetForm();
        }
    
      }, [salaToEdit, token]);
    
      const getById = function (id) {
        const loadbyId = async () => {
          try {
            const sala = await fetchSalasById(token, salaToEdit.id);
            setSala(sala);
          } catch (error) {
            console.error('Error al obtener la sala:', error);
          }
        };
        loadbyId();
      };

    const resetForm = () => {
        setSala({
            id: '',
            nombre: '',
            estado: '',
            juez: '',
            bloque: '',
            juzgado: ''
        });
        setErrorMessages({});
      };

    const loadBloques = async () => {
        try {
            const bloques = await findAllBloques(token);
            setBloques(bloques);

        } catch (error) {
            console.log("Error al obtener los bloques");
        }
    };

    return (
            <>
                <p>hpla</p>
            </>
        )

}

export default FormSala;