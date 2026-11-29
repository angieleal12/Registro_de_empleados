import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

import './Dashboard.css';

const COLORES_CARGOS = [
  '#4F46E5', '#06B6D4', '#10B981', '#F59E0B',
  '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6',
  '#F97316', '#3B82F6', '#84CC16', '#6366F1'
];

const normalizarPais = (valor) => {
  const limpio = (valor || 'Sin país').trim();
  const minuscula = limpio.toLowerCase();

  if (minuscula === 'colmbia' || minuscula === 'colombia') {
    return 'Colombia';
  }
  if (minuscula === 'peru' || minuscula === 'perú') {
    return 'Perú';
  }
  if (minuscula === 'venezuela') {
    return 'Venezuela';
  }

  return limpio.charAt(0).toUpperCase() + limpio.slice(1);
};

const normalizarCargo = (valor) => {
  const limpio = (valor || 'Sin cargo').trim().replace(/\s+/g, ' ');
  return limpio;
};

function Dashboard() {
  const [empleados, setEmpleados] = useState([]);

  useEffect(() => {
    obtenerEmpleados();
  }, []);

  const obtenerEmpleados = async () => {
    try {
      const response = await fetch('http://localhost:3001/empleados');
      const data = await response.json();
      setEmpleados(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error al obtener empleados', error);
      setEmpleados([]);
    }
  };

  // ESTADÍSTICAS
  const totalEmpleados = empleados.length;

  const promedioEdad = totalEmpleados
    ? (
        empleados.reduce((total, emp) => total + Number(emp.edad || 0), 0) /
        totalEmpleados
      ).toFixed(1)
    : 0;

  const promedioExperiencia = totalEmpleados
    ? (
        empleados.reduce((total, emp) => total + Number(emp.anios || 0), 0) /
        totalEmpleados
      ).toFixed(1)
    : 0;

  const totalCargos = new Set(
    empleados
      .map((emp) => normalizarCargo(emp.cargo).toLowerCase())
      .filter((c) => c && c !== 'sin cargo')
  ).size;

  // EMPLEADOS POR PAÍS
  const empleadosPorPais = Object.values(
    empleados.reduce((acc, emp) => {
      const pais = normalizarPais(emp.pais);

      if (!acc[pais]) {
        acc[pais] = { pais, cantidad: 0 };
      }

      acc[pais].cantidad++;
      return acc;
    }, {})
  );

  // EMPLEADOS POR CARGO
  const empleadosPorCargo = Object.values(
    empleados.reduce((acc, emp) => {
      const cargo = normalizarCargo(emp.cargo);
      const clave = cargo.toLowerCase();

      if (!acc[clave]) {
        acc[clave] = { cargo, cantidad: 0 };
      }

      acc[clave].cantidad++;
      return acc;
    }, {})
  );

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p>Resumen general de empleados</p>
        </div>

        <div className="dashboard-actions">
          <Link to="/" className="btn-volver">
            ← Volver a empleados
          </Link>
          <button onClick={obtenerEmpleados} className="btn-actualizar">
            Actualizar datos
          </button>
        </div>
      </div>

      {/* TARJETAS DE ESTADÍSTICAS */}
      <div className="cards">
        <div className="card">
          <h3>Total empleados</h3>
          <h1>{totalEmpleados}</h1>
          <p>Empleados registrados</p>
        </div>

        <div className="card">
          <h3>Promedio de edad</h3>
          <h1>{promedioEdad}</h1>
          <p>Años de edad</p>
        </div>

        <div className="card">
          <h3>Experiencia promedio</h3>
          <h1>{promedioExperiencia}</h1>
          <p>Años de experiencia</p>
        </div>

        <div className="card">
          <h3>Cargos diferentes</h3>
          <h1>{totalCargos}</h1>
          <p>Cargos registrados</p>
        </div>
      </div>

      {/* GRÁFICOS */}
      <div className="graficos">
        <div className="grafico-card">
          <h2>Empleados por país</h2>

          <ResponsiveContainer width="100%" height={320}>
            <BarChart
              data={empleadosPorPais}
              margin={{ top: 12, right: 16, left: 0, bottom: 12 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="pais" interval={0} />
              <YAxis allowDecimals={false} />
              <Tooltip formatter={(value) => [`${value} empleado(s)`, 'Cantidad']} />
              <Bar dataKey="cantidad" fill="#6366f1" barSize={44} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="grafico-card">
          <h2>Empleados por cargo</h2>

          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={empleadosPorCargo}
                dataKey="cantidad"
                nameKey="cargo"
                cx="50%"
                cy="38%"
                innerRadius={45}
                outerRadius={82}
                paddingAngle={2}
                labelLine={false}
              >
                {empleadosPorCargo.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORES_CARGOS[index % COLORES_CARGOS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, name) => [`${value} empleado(s)`, name]}
                contentStyle={{
                  borderRadius: '8px',
                  border: 'none',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                }}
              />
              <Legend
                layout="horizontal"
                verticalAlign="bottom"
                align="center"
                iconType="circle"
                iconSize={10}
                wrapperStyle={{
                  paddingTop: '12px',
                  fontSize: '12px',
                  lineHeight: '20px'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* TABLA */}
      <div className="tabla-dashboard">
        <h2>Últimos empleados registrados</h2>

        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Edad</th>
              <th>País</th>
              <th>Cargo</th>
              <th>Experiencia</th>
            </tr>
          </thead>

          <tbody>
            {empleados.slice(-5).reverse().map((emp) => (
              <tr key={emp.id}>
                <td>{emp.nombre}</td>
                <td>{emp.edad}</td>
                <td>{normalizarPais(emp.pais)}</td>
                <td>{normalizarCargo(emp.cargo)}</td>
                <td>{emp.anios} años</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Dashboard;