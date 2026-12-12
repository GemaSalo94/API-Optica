import { useEffect, useState } from "react";
import {
  listarServicios,
  crearServicio,
  actualizarServicio,
  eliminarServicio,
} from "../../services/servicioService";

const FORM_INICIAL = { nombre: "", duracionMin: "" };

// Traduce la respuesta de error del back (Map de validación o {message})
const leerError = (err) => {
  const data = err.response?.data;
  if (!data) return "No se pudo conectar con el servidor";
  if (typeof data === "string") return data;
  if (data.message) return data.message;
  return Object.values(data).join(" · ");
};

export default function Servicios() {
  const [servicios, setServicios] = useState([]);
  const [form, setForm] = useState(FORM_INICIAL);
  const [editandoId, setEditandoId] = useState(null);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);

  const cargar = () => listarServicios().then(setServicios);

  useEffect(() => {
    cargar()
      .catch(() => setError("Error cargando los servicios"))
      .finally(() => setCargando(false));
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const payload = {
      nombre: form.nombre.trim(),
      duracionMin: Number(form.duracionMin),
    };

    try {
      if (editandoId) {
        await actualizarServicio(editandoId, payload);
      } else {
        await crearServicio(payload);
      }
      setForm(FORM_INICIAL);
      setEditandoId(null);
      await cargar();
    } catch (err) {
      setError(leerError(err));
    }
  };

  const handleEditar = (servicio) => {
    setEditandoId(servicio.id);
    setForm({ nombre: servicio.nombre, duracionMin: servicio.duracionMin });
    setError("");
  };

  const handleCancelarEdicion = () => {
    setEditandoId(null);
    setForm(FORM_INICIAL);
    setError("");
  };

  const handleEliminar = async (id) => {
    if (
      !window.confirm("¿Estás seguro de que deseas eliminar este servicio?")
    ) {
      return;
    }

    setError("");
    try {
      await eliminarServicio(id);
      if (editandoId === id) handleCancelarEdicion();
      await cargar();
    } catch (err) {
      setError(leerError(err));
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-4 rounded shadow space-y-3"
      >
        <h2 className="font-semibold text-slate-800">
          {editandoId ? `Editando servicio #${editandoId}` : "Nuevo servicio"}
        </h2>

        {error && (
          <p className="text-sm text-red-700 bg-red-50 p-2 rounded">{error}</p>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            required
            maxLength={100}
            placeholder="Nombre (ej. Revisión de vista)"
            className="flex-1 border rounded px-3 py-2"
          />
          <input
            name="duracionMin"
            type="number"
            min="1"
            max="120"
            value={form.duracionMin}
            onChange={handleChange}
            required
            placeholder="Duración (min)"
            className="sm:w-44 border rounded px-3 py-2"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            {editandoId ? "Guardar cambios" : "Añadir servicio"}
          </button>
          {editandoId && (
            <button
              type="button"
              onClick={handleCancelarEdicion}
              className="bg-slate-200 text-slate-800 px-4 py-2 rounded hover:bg-slate-300"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      {cargando ? (
        <p className="text-slate-500">Cargando...</p>
      ) : servicios.length === 0 ? (
        <p className="text-slate-500">No hay servicios creados.</p>
      ) : (
        <div className="overflow-x-auto bg-white rounded shadow">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-200 text-left">
                <th className="p-2 border">ID</th>
                <th className="p-2 border">Nombre</th>
                <th className="p-2 border">Duración</th>
                <th className="p-2 border">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {servicios.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="p-2 border">{s.id}</td>
                  <td className="p-2 border">{s.nombre}</td>
                  <td className="p-2 border">{s.duracionMin} min</td>
                  <td className="p-2 border space-x-3 whitespace-nowrap">
                    <button
                      onClick={() => handleEditar(s)}
                      className="text-blue-600 hover:underline"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleEliminar(s.id)}
                      className="text-red-600 hover:underline"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
