import React, { useEffect, useRef, useState } from "react";
import { GoogleMap, useLoadScript, Marker } from "@react-google-maps/api";
import TextField from "@mui/material/TextField";
import Box from "@mui/material/Box";

const libraries = ["places"];
const mapContainerStyle = {
  width: "100%",
  height: "400px",
};
const defaultCenter = {
  lat: 19.0414,
  lng: -98.2063,
};

export default function MapaGoogle({ onDireccionSeleccionada }) {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.REACT_APP_API_KEY_GOOGLE_MAPS,
    libraries,
  });

  const mapRef = useRef();
  const autocompleteRef = useRef();
  const inputRef = useRef();

  const [inputValue, setInputValue] = useState("");
  const [marker, setMarker] = useState(null);
  const [direccion, setDireccion] = useState("");

  // Extrae cada componente específico
  const extraerDatosDireccion = (place) => {
    const components = place.address_components;
    const get = (type) =>
      components.find((c) => c.types.includes(type))?.long_name || "";

    return {
      estado: get("administrative_area_level_1"),
      ciudad: get("locality") || get("administrative_area_level_2"),
      calle: get("route"),
      colonia: get("sublocality_level_1") || get("neighborhood"),
      codigoPostal: get("postal_code"),
      municipio: get("administrative_area_level_2"),
      exterior: get("street_number"),
      interior: "",
      latitud: place.geometry.location.lat(),
      longitud: place.geometry.location.lng(),
    };
  };

  const onPlaceChanged = () => {
    const place = autocompleteRef.current.getPlace();
    if (!place.geometry || !place.geometry.location) return;

    const position = {
      lat: place.geometry.location.lat(),
      lng: place.geometry.location.lng(),
    };

    setMarker(position);
    mapRef.current.panTo(position);
    setDireccion(place.formatted_address);
    setInputValue(place.formatted_address);

    const datos = extraerDatosDireccion(place);
    onDireccionSeleccionada?.(datos);
  };

  useEffect(() => {
    if (
      isLoaded &&
      window.google &&
      inputRef.current &&
      inputValue.length >= 4 &&
      inputValue.length % 3 === 1 
    ) {
      if (!autocompleteRef.current) {
        const autocomplete = new window.google.maps.places.Autocomplete(
          inputRef.current,
          {
            types: ["geocode"],
            fields: ["address_components", "geometry", "formatted_address"],
          }
        );
        autocomplete.addListener("place_changed", onPlaceChanged);
        autocompleteRef.current = autocomplete;
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded, inputValue]);

  const handleMapClick = async (e) => {
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    const position = { lat, lng };
    setMarker(position);

    const res = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${process.env.REACT_APP_API_KEY_GOOGLE_MAPS}`
    );
    const data = await res.json();
    if (data.results[0]) {
      console.log(data.results[0]);

      setDireccion(data.results[0].formatted_address);
      setInputValue(data.results[0].formatted_address);

      const fakePlace = {
        address_components: data.results[0].address_components,
        geometry: {
          location: {
            lat: () => lat,
            lng: () => lng,
          },
        },
        formatted_address: data.results[0].formatted_address,
      };

      const datos = extraerDatosDireccion(fakePlace);
      onDireccionSeleccionada?.(datos);
    } else {
      setDireccion("Dirección no encontrada");
    }
  };

  if (!isLoaded) return <div>Cargando mapa...</div>;

  return (
    <>
      <TextField
        inputRef={inputRef}
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        label="Buscar dirección"
        fullWidth
        variant="outlined"
        sx={{ mb: 2 }}
      />

      <GoogleMap
        mapContainerStyle={mapContainerStyle}
        center={marker || defaultCenter}
        zoom={14}
        onClick={handleMapClick}
        onLoad={(map) => (mapRef.current = map)}
      >
        {marker && <Marker position={marker} />}
      </GoogleMap>

      <Box sx={{ mt: 2 }}>
        <strong>Dirección:</strong> {direccion}
      </Box>
    </>
  );
}
