import React, { useEffect, useRef, useState } from "react";
import { APIProvider, Map, AdvancedMarker, useApiIsLoaded } from "@vis.gl/react-google-maps";

const mapContainerStyle = { width: "100%", height: "400px" };
const defaultCenter = { lat: 19.0414, lng: -98.2063 };

function MapaInterna({ inputRef, direccion, onDireccionSeleccionada }) {
  const isLoaded = useApiIsLoaded();
  const autocompleteRef = useRef();
  const [marker, setMarker] = useState(null);
  const [direccionInterna, setDireccionInterna] = useState("");
  const [center, setCenter] = useState(defaultCenter);
  const [zoom, setZoom] = useState(14);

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
    if (!place.geometry?.location) return;

    const position = {
      lat: place.geometry.location.lat(),
      lng: place.geometry.location.lng(),
    };

    setMarker(position);
    setCenter(position);
    setDireccionInterna(place.formatted_address);
    onDireccionSeleccionada?.(extraerDatosDireccion(place));
  };

  useEffect(() => {
    if (
      !isLoaded ||
      !inputRef.current ||
      direccion.length < 4 ||
      direccion.length % 3 !== 1
    ) return;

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded, direccion]);

  const handleMapClick = async (e) => {
    const lat = e.detail.latLng.lat;
    const lng = e.detail.latLng.lng;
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
        geometry: { location: { lat: () => lat, lng: () => lng } },
        formatted_address: data.results[0].formatted_address,
      };
      onDireccionSeleccionada?.(extraerDatosDireccion(fakePlace));
    } else {
      setDireccionInterna("Dirección no encontrada");
    }
  };

  if (!isLoaded) return <div>Cargando mapa...</div>;

  return (
    <>
      <Map
        style={mapContainerStyle}
        center={center}
        zoom={zoom}
        onCameraChanged={(e) => {
          setCenter(e.detail.center);
          setZoom(e.detail.zoom);
        }}
        onClick={handleMapClick}
        mapId={import.meta.env.REACT_APP_GOOGLE_MAP_ID}
      >
        {marker && <AdvancedMarker position={marker} />}
      </Map>

      {direccionInterna && (
        <div style={{ marginTop: "1rem" }}>
          <strong>Dirección:</strong> {direccionInterna}
        </div>
      )}
    </>
  );
}

export default function MapaGoogle({ inputRef, direccion, onDireccionSeleccionada }) {
  return (
    <APIProvider
      apiKey={import.meta.env.REACT_APP_API_KEY_GOOGLE_MAPS}
      libraries={["places"]}
    >
      <MapaInterna
        inputRef={inputRef}
        direccion={direccion}
        onDireccionSeleccionada={onDireccionSeleccionada}
      />
    </APIProvider>
  );
}
