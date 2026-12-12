import { useEffect, useState } from "react";
import {
  listarTramos,
  crearTramo,
  actualizarTramo,
  eliminarTramo,
} from "../../services/tramoService";

const DIAS = [
  "LUNES",
  "MARTES",
  "MIERCOLES",
  "JUEVES",
  "VIERNES",
  "SABADO",
  "DOMINGO",
];

const FORM_INICIAL = {
  diaSemana: "LUNES",
  horaInicio: "09:00",
  horaFin: "13:00",
};

const leerError = (err) => {
  const data = err.response?.data;
  if (!data) return "No se pudo conectar con el servidor";
  if (typeof data === "string") return data;
  if (data.message) return data.message;
  return Object.values(data).join(" · ");
};

// El back devuelve "09:00:00"; el input type="time" necesita "09:00"
const aHoraInput = (hora) => (hora ? hora.slice(0, 5) : "");

export default function Tramos() {
  const [tramos, setTramos] = useState([]);
  const [form, setForm] = useState(FORM_INICIAL);
  const [editandoId, setEditandoId] = useState(null);
  const [filtroDia, setFiltroDia] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);

  const cargar = () => listarTramos().then(setTramos);

  useEffect(() => {
    cargar()
      .catch(() => setError("Error cargando los tramos"))
      .finally(() => setCargando(false));
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const payload = {
      diaSemana: form.diaSemana,
      horaInicio: form.horaInicio,
      horaFin: form.horaFin,
    };

    try {
      if (editandoId) {
        await actualizarTramo(editandoId, payload);
      } else {
        await crearTramo(payload);
      }
      setForm(FORM_INICIAL);
      setEditandoId(null);
      await cargar();
    } catch (err) {
      setError(leerError(err));
    }
  };

  const handleEditar = (tramo) => {
    setEditandoId(tramo.id);
    setForm({
      diaSemana: tramo.diaSemana,
      horaInicio: aHoraInput(tramo.horaInicio),
      horaFin: aHoraInput(tramo.horaFin),
    });
    setError("");
  };

  const handleCancelarEdicion = () => {
    setEditandoId(null);
    setForm(FORM_INICIAL);
    setError("");
  };

  const handleEliminar = async (id) => {
    if (!window.confirm("¿Estás seguro de que deseas eliminar este tramo?")) {
      return;
    }

    setError("");
    try {
      await eliminarTramo(id);
      if (editandoId === id) handleCancelarEdicion();
      await cargar();
    } catch (err) {
      setError(leerError(err));
    }
  };

  const visibles = filtroDia
    ? tramos.filter((t) => t.diaSemana === filtroDia)
    : tramos;

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-4 rounded shadow space-y-3"
      >
        <h2 className="font-semibold text-slate-800">
          {editandoId ? `Editando tramo #${editandoId}` : "Nuevo tramo horario"}
        </h2>

        {error && (
          <p className="text-sm text-red-700 bg-red-50 p-2 rounded">{error}</p>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <select
            name="diaSemana"
            value={form.diaSemana}
            onChange={handleChange}
            required
            className="flex-1 border rounded px-3 py-2"
          >
            {DIAS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <input
            name="horaInicio"
            type="time"
            value={form.horaInicio}
            onChange={handleChange}
            required
            className="sm:w-40 border rounded px-3 py-2"
          />

          <input
            name="horaFin"
            type="time"
            value={form.horaFin}
            onChange={handleChange}
            required
            className="sm:w-40 border rounded px-3 py-2"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            {editandoId ? "Guardar cambios" : "Añadir tramo"}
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

      <div className="flex items-center gap-3">
        <label className="text-sm text-slate-600">Filtrar por día:</label>
        <select
          value={filtroDia}
          onChange={(e) => setFiltroDia(e.target.value)}
          className="border rounded px-3 py-1 text-sm"
        >
          <option value="">Todos</option>
          {DIAS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      {cargando ? (
        <p className="text-slate-500">Cargando...</p>
      ) : visibles.length === 0 ? (
        <p className="text-slate-500">No hay tramos para ese día.</p>
      ) : (
        <div className="overflow-x-auto bg-white rounded shadow">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-200 text-left">
                <th className="p-2 border">ID</th>
                <th className="p-2 border">Día</th>
                <th className="p-2 border">Inicio</th>
                <th className="p-2 border">Fin</th>
                <th className="p-2 border">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="p-2 border">{t.id}</td>
                  <td className="p-2 border">{t.diaSemana}</td>
                  <td className="p-2 border">{aHoraInput(t.horaInicio)}</td>
                  <td className="p-2 border">{aHoraInput(t.horaFin)}</td>
                  <td className="p-2 border space-x-3 whitespace-nowrap">
                    <button
                      onClick={() => handleEditar(t)}
                      className="text-blue-600 hover:underline"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleEliminar(t.id)}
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
