import { useState } from 'react';

function ExportarExcel({ registros }) {
  const [paisFiltro, setPaisFiltro] = useState("TODOS");

  // Sacar los países únicos que existen en la tabla
  const paisesDisponibles = ["TODOS", ...new Set(registros.map((item) => item.pais).filter(Boolean))];

  // Pedir el archivo Excel al servidor
  const descargarExcel = () => {
    const baseUrl = 'http://localhost:3001/empleados/exportar';
    const url = paisFiltro === "TODOS"
      ? baseUrl
      : `${baseUrl}?pais=${encodeURIComponent(paisFiltro)}`;

    window.location.href = url;
  };

  return (
    <div className="barra-excel">
      <select
        className="select-pais"
        value={paisFiltro}
        onChange={(e) => setPaisFiltro(e.target.value)}
      >
        {paisesDisponibles.map((p) => (
          <option key={p} value={p}>
            {p === "TODOS" ? "Todos los países" : p}
          </option>
        ))}
      </select>

      <button
        type="button"
        className="btn-excel"
        onClick={descargarExcel}
      >
        Descargar Excel
      </button>
    </div>
  );
}

export default ExportarExcel;