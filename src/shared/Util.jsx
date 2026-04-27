import { Box } from "@mui/material";

export const hasPermission = (policyName, scope) => {
    if (sessionStorage.getItem("policies") != null) {
        const policies = JSON.parse(sessionStorage.getItem("policies"));
        for (const policy of policies.permission) {
            if (policy.name == policyName) {
                if (policy.scopes.includes(scope)) {
                    return true;
                }
            }
        }
    }
    return false;
};

export const hasRole = (roles) => {
    if (sessionStorage.getItem("policies") != null) {
        const policies = JSON.parse(sessionStorage.getItem("policies"));
        var array = roles.split(",");
        for (const role of array) {
            if (policies.roles.includes(role)) {
                return true;
            }
        }
    }
    return false;
};

export const isCentroTrabajo = (centroTrabajo) => {
    if (sessionStorage.getItem("centroTrabajo") != null) {
        const ct = JSON.parse(sessionStorage.getItem("centroTrabajo"));
        return ct === centroTrabajo;
    }
    return false;
};

export const convertirExpediente = (expediente) => {
    const longitud = 6;
    const expedienteStr = expediente.toString();

    if (expedienteStr.length >= longitud) {
        return expedienteStr;
    }

    return expediente.padStart(longitud, '0');
};

export const formatPhoneCelNumbers = (value) => {
    if (value) {
        const numericValue = value.replace(/\D/g, '');

        if (numericValue.length === 0) {
            return '';
        } else if (numericValue.length <= 3) {
            return `(${numericValue}`;
        } else if (numericValue.length <= 6) {
            return `(${numericValue.slice(0, 3)}) ${numericValue.slice(3)}`;
        } else {
            return `(${numericValue.slice(0, 3)}) ${numericValue.slice(3, 6)} ${numericValue.slice(6, 10)}`;
        }
    }
};

export const downloadPdf = (file, fileName = "documento.pdf") => {
    if (!file) return;

    const blob = file instanceof Blob ? file : new Blob([file], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    link.remove();

    window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
}

//trasnforma elemento de para mostrarse completo.
export const WrappedCell = ({ value }) => {
    return (
        <Box
            sx={{
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
                overflow: "visible",
                textOverflow: "unset",
                lineHeight: 1.25,
            }}
        >
            {value ?? ""}
        </Box>
    );
}

export const handleChangeInput = (e, setFormData) => {
    const { name, value } = e.target;    
    setFormData(prevData => ({
        ...prevData,
        [name]: value
    }));
}

export const handleChangeSelects = (e, value, name, setFormData) => {
    setFormData(prevData => ({
        ...prevData,
        [name]: value
    }));
}


export const DefaultWrappedCell = ({ value })  => {
  return (
    <span style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis" }}>
      {value}
    </span>
  );
}
