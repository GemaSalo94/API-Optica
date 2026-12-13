import { useEffect, useState } from "react";
import {
  listarServicios,
  crearServicio,
  actualizarServicio,
  eliminarServicio,
} from "../../services/servicioService";

const FORM_INICIAL = { nombre: "", duracionMin: "" };

const leerError = (err) => {
  const data = err.response?.data;
  if (!data) return "No se pudo conectar con el servidor";
  if (typeof data === "string") return data;
  if (data.message) return data.message;
  return Object.values(data).join(" · ");
};

const CLASES_INPUT =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 placeholder-slate-400 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30";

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
      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-semibold text-slate-900">
            {editandoId ? `Editando servicio #${editandoId}` : "Nuevo servicio"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Nombre y duración en minutos (máx. 120)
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
                Nombre
              </label>
              <input
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
                required
                maxLength={100}
                placeholder="Ej. Revisión de vista"
                className={CLASES_INPUT}
              />
            </div>

            <div className="sm:w-48">
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Duración (min)
              </label>
              <input
                name="duracionMin"
                type="number"
                min="1"
                max="120"
                value={form.duracionMin}
                onChange={handleChange}
                required
                placeholder="30"
                className={CLASES_INPUT}
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-dark"
            >
              {editandoId ? "Guardar cambios" : "Añadir servicio"}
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
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="font-semibold text-slate-900">Servicios</h2>
          <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand">
            {servicios.length}
          </span>
        </div>

        {cargando ? (
          <p className="p-6 text-sm text-slate-500">Cargando...</p>
        ) : servicios.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">
            No hay servicios creados.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-6 py-3 font-semibold">ID</th>
                  <th className="px-6 py-3 font-semibold">Nombre</th>
                  <th className="px-6 py-3 font-semibold">Duración</th>
                  <th className="px-6 py-3 text-right font-semibold">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {servicios.map((s) => (
                  <tr key={s.id} className="transition hover:bg-slate-50">
                    <td className="px-6 py-3 text-slate-500">{s.id}</td>
                    <td className="px-6 py-3 font-medium text-slate-900">
                      {s.nombre}
                    </td>
                    <td className="px-6 py-3 text-slate-700">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                        {s.duracionMin} min
                      </span>
                    </td>
                    <td className="px-6 py-3 text-right whitespace-nowrap">
                      <button
                        onClick={() => handleEditar(s)}
                        className="cursor-pointer rounded-md px-2 py-1 text-sm font-medium text-brand transition hover:bg-brand-soft"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleEliminar(s.id)}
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
