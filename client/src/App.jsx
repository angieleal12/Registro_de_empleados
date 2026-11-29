import { Routes, Route, Link } from 'react-router-dom';
import Empleados from './pages/Empleados';
import Dashboard from './pages/Dashboard';
import './App.css';

function App() {
  return (
    <div className="App">
      {/* MENÚ DE NAVEGACIÓN */}
      <nav className="navbar">
        <h2>Sistema de Empleados</h2>

        <div className="nav-links">
          <Link to="/">Empleados</Link>
        </div>
      </nav>

      {/* PÁGINAS */}
      <Routes>
        <Route path="/" element={<Empleados />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </div>
  );
}

export default App;