import React, { useEffect, useRef, useState } from "react";
import { GoogleMap, useLoadScript, Marker } from "@react-google-maps/api";

const libraries = ["places"];
const mapContainerStyle = {
  width: "100%",
  height: "400px",
};
const defaultCenter = {
  lat: 19.0414,
  lng: -98.2063,
};

export default function MapaGoogle({
  inputRef,
  direccion,
  onDireccionSeleccionada,
}) {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: import.meta.env.REACT_APP_API_KEY_GOOGLE_MAPS,
    libraries,
  });

  const mapRef = useRef();
  const autocompleteRef = useRef();
  const [marker, setMarker] = useState(null);
  const [direccionInterna, setDireccionInterna] = useState("");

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
    setDireccionInterna(place.formatted_address);

    const datos = extraerDatosDireccion(place);
    onDireccionSeleccionada?.(datos);
  };

  useEffect(() => {
    if (
      isLoaded &&
      window.google &&
      inputRef.current &&
      direccion.length >= 4 &&
      direccion.length % 3 === 1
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
  }, [isLoaded, direccion]);

  const handleMapClick = async (e) => {
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    const position = { lat, lng };
    setMarker(position);

    const res = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${import.meta.env.REACT_APP_API_KEY_GOOGLE_MAPS}`
    );
    const data = await res.json();
    if (data.results[0]) {
      setDireccionInterna(data.results[0].formatted_address);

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
      setDireccionInterna("Dirección no encontrada");
    }
  };

  if (!isLoaded) return <div>Cargando mapa...</div>;

  return (
    <>
      <GoogleMap
        mapContainerStyle={mapContainerStyle}
        center={marker || defaultCenter}
        zoom={14}
        onClick={handleMapClick}
        onLoad={(map) => (mapRef.current = map)}
      >
        {marker && <Marker position={marker} />}
      </GoogleMap>

      {direccionInterna && (
        <div style={{ marginTop: "1rem" }}>
          <strong>Dirección:</strong> {direccionInterna}
        </div>
      )}
    </>
  );
}
