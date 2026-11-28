import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App';

const empleados = Array.from({ length: 7 }, (_, index) => ({
  id: index + 1,
  nombre: `Trabajador ${index + 1}`,
  edad: 30,
  pais: 'Chile',
  cargo: 'Desarrollador',
  anios: 5
}));

beforeEach(() => {
  global.fetch = jest.fn().mockResolvedValue({
    json: async () => empleados
  });
});

test('muestra cinco trabajadores por página y permite navegar al resto', async () => {
  render(<App />);

  await waitFor(() => {
    expect(screen.getByText('Trabajador 1')).toBeInTheDocument();
  });

  expect(screen.getAllByRole('row')).toHaveLength(6);
  expect(screen.queryByText('Trabajador 6')).not.toBeInTheDocument();
  expect(screen.getByText('Página 1 de 2')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }));

  expect(screen.getByText('Trabajador 6')).toBeInTheDocument();
  expect(screen.getByText('Trabajador 7')).toBeInTheDocument();
  expect(screen.queryByText('Trabajador 1')).not.toBeInTheDocument();
  expect(screen.getByText('Página 2 de 2')).toBeInTheDocument();
});

test('ordena los campos de texto alfabeticamente y los numericos de mayor a menor', async () => {
  global.fetch.mockResolvedValue({
    json: async () => [
      { id: 1, nombre: 'Zoe', edad: 25, pais: 'Chile', cargo: 'Analista', anios: 2 },
      { id: 2, nombre: 'Ana', edad: 42, pais: 'Argentina', cargo: 'Diseñadora', anios: 8 },
      { id: 3, nombre: 'Luis', edad: 31, pais: 'Perú', cargo: 'Gerente', anios: 5 }
    ]
  });
  render(<App />);

  await waitFor(() => {
    expect(screen.getByText('Zoe')).toBeInTheDocument();
  });

  const nombres = () => screen.getAllByRole('row').slice(1).map((fila) => fila.cells[0].textContent);

  fireEvent.click(screen.getByRole('button', { name: 'Ordenar por Nombre' }));
  expect(nombres()).toEqual(['Ana', 'Luis', 'Zoe']);

  fireEvent.click(screen.getByRole('button', { name: 'Ordenar por Nombre' }));
  expect(nombres()).toEqual(['Zoe', 'Luis', 'Ana']);

  fireEvent.click(screen.getByRole('button', { name: 'Ordenar por Edad' }));
  expect(nombres()).toEqual(['Ana', 'Luis', 'Zoe']);
});