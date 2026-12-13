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

const CLASES_INPUT =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 placeholder-slate-400 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30";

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
      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-semibold text-slate-900">
            {editandoId
              ? `Editando tramo #${editandoId}`
              : "Nuevo tramo horario"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            La hora de fin debe ser posterior a la de inicio y sin solapes ese
            día
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex-1">
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Día
              </label>
              <select
                name="diaSemana"
                value={form.diaSemana}
                onChange={handleChange}
                required
                className={CLASES_INPUT}
              >
                {DIAS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:w-40">
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Hora inicio
              </label>
              <input
                name="horaInicio"
                type="time"
                value={form.horaInicio}
                onChange={handleChange}
                required
                className={CLASES_INPUT}
              />
            </div>

            <div className="sm:w-40">
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Hora fin
              </label>
              <input
                name="horaFin"
                type="time"
                value={form.horaFin}
                onChange={handleChange}
                required
                className={CLASES_INPUT}
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-dark"
            >
              {editandoId ? "Guardar cambios" : "Añadir tramo"}
            </button>
            {editandoId && (
              <button
                type="button"
                onClick={handleCancelarEdicion}
                className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                Cancelar
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <h2 className="font-semibold text-slate-900">Tramos horarios</h2>
            <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand">
              {visibles.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-sm text-slate-500">Filtrar por día</label>
            <select
              value={filtroDia}
              onChange={(e) => setFiltroDia(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30"
            >
              <option value="">Todos</option>
              {DIAS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        {cargando ? (
          <p className="p-6 text-sm text-slate-500">Cargando...</p>
        ) : visibles.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">
            No hay tramos para ese día.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-6 py-3 font-semibold">ID</th>
                  <th className="px-6 py-3 font-semibold">Día</th>
                  <th className="px-6 py-3 font-semibold">Inicio</th>
                  <th className="px-6 py-3 font-semibold">Fin</th>
                  <th className="px-6 py-3 text-right font-semibold">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibles.map((t) => (
                  <tr key={t.id} className="transition hover:bg-slate-50">
                    <td className="px-6 py-3 text-slate-500">{t.id}</td>
                    <td className="px-6 py-3 font-medium text-slate-900">
                      {t.diaSemana}
                    </td>
                    <td className="px-6 py-3">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                        {aHoraInput(t.horaInicio)}
                      </span>
                    </td>
                    <td className="px-6 py-3">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                        {aHoraInput(t.horaFin)}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-right whitespace-nowrap">
                      <button
                        onClick={() => handleEditar(t)}
                        className="cursor-pointer rounded-md px-2 py-1 text-sm font-medium text-brand transition hover:bg-brand-soft"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleEliminar(t.id)}
                        className="ml-1 cursor-pointer rounded-md px-2 py-1 text-sm font-medium text-red-600 transition hover:bg-red-50"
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
      </section>
    </div>
  );
}
