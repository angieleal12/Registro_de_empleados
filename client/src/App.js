import { useState, useEffect } from 'react';
import './App.css';
import { Link, Route, Routes } from 'react-router-dom';
import ExportarExcel from './ExportarExcel';
import CambiarTema from './CambiarTema';
import Dashboard from './pages/Dashboard';

const REGISTROS_POR_PAGINA = 5;


function App() {
  const [nombre, setNombre] = useState("");
  const [edad, setEdad] = useState(0);
  const [pais, setPais] = useState("");
  const [cargo, setCargo] = useState("");
  const [anios, setAnios] = useState(0);

  const [registros, setRegistros] = useState([]);
  const [pagina, setPagina] = useState(1);
  const [ordenamiento, setOrdenamiento] = useState({ campo: null, direccion: 'asc' });
  const [editar, setEditar] = useState(false); // Bandera para saber si estamos editando
  const [idEditar, setIdEditar] = useState(null); // Guardamos el ID real del empleado a editar

  const registrosOrdenados = ordenamiento.campo
    ? [...registros].sort((a, b) => {
      const comparacion = ['edad', 'anios'].includes(ordenamiento.campo)
        ? Number(a[ordenamiento.campo]) - Number(b[ordenamiento.campo])
        : String(a[ordenamiento.campo] ?? '').localeCompare(
          String(b[ordenamiento.campo] ?? ''),
          'es',
          { sensitivity: 'base', numeric: true }
        );
      return ordenamiento.direccion === 'asc' ? comparacion : -comparacion;
    })
    : registros;

  const totalPaginas = Math.ceil(registros.length / REGISTROS_POR_PAGINA);
  const paginaActual = Math.min(pagina, Math.max(totalPaginas, 1));
  const registrosPagina = registrosOrdenados.slice(
    (paginaActual - 1) * REGISTROS_POR_PAGINA,
    paginaActual * REGISTROS_POR_PAGINA
  );

  const ordenarPor = (campo) => {
    const mismaColumna = ordenamiento.campo === campo;
    const direccion = mismaColumna
      ? (ordenamiento.direccion === 'asc' ? 'desc' : 'asc')
      : (['edad', 'anios'].includes(campo) ? 'desc' : 'asc');

    setOrdenamiento({ campo, direccion });
    setPagina(1);
  };

  const encabezadoOrdenable = (campo, etiqueta) => {
    const activo = ordenamiento.campo === campo;
    const flecha = activo
      ? (ordenamiento.direccion === 'asc' ? '↑' : '↓')
      : '↕';

    return (
      <th
        key={campo}
        aria-sort={activo ? (ordenamiento.direccion === 'asc' ? 'ascending' : 'descending') : 'none'}
      >
        <button
          type="button"
          className="ordenar-header"
          onClick={() => ordenarPor(campo)}
          aria-label={`Ordenar por ${etiqueta}`}
        >
          {etiqueta}
          <span aria-hidden="true">{flecha}</span>
        </button>
      </th>
    );
  };

  // CARGAR EMPLEADOS AL INICIO
  useEffect(() => {
    obtenerEmpleados();
  }, []);

  const obtenerEmpleados = async () => {
    try {
      const response = await fetch('http://localhost:3001/empleados');
      const data = await response.json();
      setRegistros(data);
    } catch (error) {
      console.error("Error al cargar empleados", error);
    }
  };

  // FUNCION PRINCIPAL (REGISTRAR O ACTUALIZAR)
  const gestionarDatos = async (e) => {
    e.preventDefault();

    // VALIDACIÓN: No permitir campos vacíos
    if (!nombre || !pais || !cargo) {
      alert("Por favor completa los campos de texto");
      return;
    }

    if (editar) {
      // --- MODO ACTUALIZAR ---
      try {
        const response = await fetch(`http://localhost:3001/empleados/${idEditar}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nombre, edad, pais, cargo, anios })
        });

        if (response.ok) {
          alert('Empleado actualizado correctamente');
          limpiarCampos();
          setEditar(false);
          obtenerEmpleados(); // Recargamos la lista desde la BD
        } else {
          alert('Error al actualizar');
        }
      } catch (error) {
        alert('Error de conexión al actualizar');
      }

    } else {
      // --- MODO REGISTRAR ---
      try {
        const response = await fetch('http://localhost:3001/empleados', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nombre, edad, pais, cargo, anios })
        });

        if (response.ok) {
          alert('Empleado registrado correctamente');
          limpiarCampos();
          setPagina(1);
          obtenerEmpleados(); // Recargamos la lista para ver el nuevo ID
        } else {
          alert('Error al guardar');
        }
      } catch (error) {
        alert('Error de conexión al guardar');
      }
    }
  };

  // FUNCION ELIMINAR
  const eliminarRegistro = async (id) => {
    if (!window.confirm("¿Estás seguro de eliminar este empleado?")) return;

    try {
      const response = await fetch(`http://localhost:3001/empleados/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        alert('Empleado eliminado');
        obtenerEmpleados(); // Recargar lista
      } else {
        alert('No se pudo eliminar');
      }
    } catch (error) {
      alert('Error de conexión al eliminar');
    }
  };

  // PREPARAR FORMULARIO PARA EDITAR
  const cargarDatosEdicion = (val) => {
    setEditar(true);
    setIdEditar(val.id); // Guardamos el ID real de la BD

    setNombre(val.nombre);
    setEdad(val.edad);
    setPais(val.pais);
    setCargo(val.cargo);
    setAnios(val.anios);
  };

  const limpiarCampos = () => {
    setNombre("");
    setEdad(0);
    setPais("");
    setCargo("");
    setAnios(0);
    setEditar(false);
    setIdEditar(null);
  };

  return (
    <div className="App">
      <Routes>
        <Route
          path="/"
          element={
            <>
              <CambiarTema />

              <div className="datos">
                <label className="labelHead">Nombre: <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} /></label>
                <label className="labelHead">Edad: <input type="number" value={edad} onChange={(e) => setEdad(Number(e.target.value))} /></label>
                <label className="labelHead">País: <input type="text" value={pais} onChange={(e) => setPais(e.target.value)} /></label>
                <label className="labelHead">Cargo: <input type="text" value={cargo} onChange={(e) => setCargo(e.target.value)} /></label>
                <label className="labelHead">Años de Experiencia: <input type="number" value={anios} onChange={(e) => setAnios(Number(e.target.value))} /></label>

                <button onClick={gestionarDatos}>
                  {editar ? 'Actualizar' : 'Registrar'}
                </button>
                {editar && (
                  <button
                    type="button"
                    onClick={limpiarCampos}
                    style={{ backgroundColor: 'gray', marginLeft: '10px' }}
                  >
                    Cancelar
                  </button>
                )}
              </div>

              <div className="tabla-container">
                <div className="acciones-tabla">
                  <ExportarExcel registros={registros} />
                  <Link to="/dashboard" className="btn-dashboard">
                    📊 Ir al Dashboard
                  </Link>
                </div>

                <table className="tabla-registros">
                  <thead>
                    <tr>
                      {encabezadoOrdenable('nombre', 'Nombre')}
                      {encabezadoOrdenable('edad', 'Edad')}
                      {encabezadoOrdenable('pais', 'País')}
                      {encabezadoOrdenable('cargo', 'Cargo')}
                      {encabezadoOrdenable('anios', 'Años Experiencia')}
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registrosPagina.map((val) => (
                      <tr key={val.id}>
                        <td>{val.nombre}</td>
                        <td>{val.edad}</td>
                        <td>{val.pais}</td>
                        <td>{val.cargo}</td>
                        <td>{val.anios}</td>
                        <td>
                          <button className="btn-editar" onClick={() => cargarDatosEdicion(val)}>Editar</button>
                          <button className="btn-eliminar" onClick={() => eliminarRegistro(val.id)}>Eliminar</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {totalPaginas > 1 && (
                  <div className="paginacion" aria-label="Paginación de trabajadores">
                    <button
                      className="cambiopagina"
                      type="button"
                      onClick={() => setPagina(paginaActual - 1)}
                      disabled={paginaActual === 1}
                    >
                      Anterior
                    </button>
                    <span className="enumeracion" aria-live="polite">Página {paginaActual} de {totalPaginas}</span>
                    <button
                      className="cambiopagina"
                      type="button"
                      onClick={() => setPagina(paginaActual + 1)}
                      disabled={paginaActual === totalPaginas}
                    >
                      Siguiente
                    </button>
                  </div>
                )}
              </div>
            </>
          }
        />

        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </div>
  );
}

export default App;