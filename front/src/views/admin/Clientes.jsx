import { useEffect, useState } from "react";
import {
  listarClientes,
  crearCliente,
  actualizarCliente,
  eliminarCliente,
} from "../../services/clienteService";
import { listarCitas } from "../../services/citaService";

const FORM_INICIAL = {
  nombre: "",
  apellidos: "",
  telefono: "",
  email: "",
  password: "",
  dni: "",
};

const leerError = (err) => {
  const data = err.response?.data;
  if (!data) return "No se pudo conectar con el servidor";
  if (typeof data === "string") return data;
  if (data.message) return data.message;
  return Object.values(data).join(" · ");
};

const CLASES_INPUT =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 placeholder-slate-400 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30";

const CLASES_LABEL = "mb-1 block text-sm font-medium text-slate-700";
const COLOR_ESTADO = {
  PENDIENTE: "bg-amber-100 text-amber-700",
  COMPLETADA: "bg-emerald-100 text-emerald-700",
  CANCELADA: "bg-red-100 text-red-700",
};
export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [form, setForm] = useState(FORM_INICIAL);
  const [editandoId, setEditandoId] = useState(null);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);
  const [historialCliente, setHistorialCliente] = useState(null);
  const [citasHistorial, setCitasHistorial] = useState([]);
  const [cargandoHistorial, setCargandoHistorial] = useState(false);
  const [verPassword, setVerPassword] = useState(false);
  const cargar = () => listarClientes().then(setClientes);

  useEffect(() => {
    cargar()
      .catch(() => setError("Error cargando los clientes"))
      .finally(() => setCargando(false));
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const payload = {
      nombre: form.nombre.trim(),
      apellidos: form.apellidos.trim(),
      telefono: form.telefono.trim(),
      dni: form.dni.trim().toUpperCase(),
    };

    if (form.email.trim()) payload.email = form.email.trim();
    if (form.password) payload.password = form.password;

    if (!editandoId && (!payload.email || !payload.password)) {
      setError(
        "Al crear un cliente, el email y la contraseña son obligatorios",
      );
      return;
    }

    try {
      if (editandoId) {
        await actualizarCliente(editandoId, payload);
      } else {
        await crearCliente(payload);
      }
      setForm(FORM_INICIAL);
      setEditandoId(null);
      await cargar();
    } catch (err) {
      setError(leerError(err));
    }
  };

  const handleEditar = (cliente) => {
    setEditandoId(cliente.id);
    setForm({
      nombre: cliente.nombre,
      apellidos: cliente.apellidos,
      telefono: cliente.telefono,
      email: "",
      password: "",
      dni: cliente.dni ?? "",
    });
    setError("");
  };

  const handleCancelarEdicion = () => {
    setEditandoId(null);
    setForm(FORM_INICIAL);
    setError("");
  };

  const handleEliminar = async (id) => {
    if (
      !window.confirm(
        "¿Estás seguro de que deseas eliminar este cliente? Su cuenta de usuario NO se borra.",
      )
    ) {
      return;
    }
    setError("");
    try {
      await eliminarCliente(id);
      if (editandoId === id) handleCancelarEdicion();
      await cargar();
    } catch (err) {
      setError(leerError(err));
    }
  };

  const handleHistorial = async (cliente) => {
    setHistorialCliente(cliente);
    setCitasHistorial([]);
    setCargandoHistorial(true);
    try {
      const citas = await listarCitas({ idCliente: cliente.id });
      setCitasHistorial(
        [...citas].sort(
          (a, b) => new Date(b.fechaHora) - new Date(a.fechaHora),
        ),
      );
    } catch {
      setCitasHistorial([]);
    } finally {
      setCargandoHistorial(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-semibold text-slate-900">
            {editandoId ? `Editando cliente #${editandoId}` : "Nuevo cliente"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Al crear un cliente se genera su cuenta de acceso con rol CLIENTE
          </p>
          {historialCliente && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
              <div
                role="dialog"
                aria-modal="true"
                className="flex max-h-[80vh] w-full max-w-2xl flex-col rounded-xl bg-white shadow-xl"
              >
                <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
                  <div>
                    <h2 className="font-semibold text-slate-900">
                      Historial de {historialCliente.nombre}{" "}
                      {historialCliente.apellidos}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      {cargandoHistorial
                        ? "Cargando..."
                        : `${citasHistorial.length} cita(s)`}
                    </p>
                  </div>
                  <button
                    onClick={() => setHistorialCliente(null)}
                    className="cursor-pointer rounded-lg px-2 py-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    aria-label="Cerrar"
                  >
                    ✕
                  </button>
                </div>

                <div className="flex-1 overflow-auto">
                  {cargandoHistorial ? (
                    <p className="p-6 text-sm text-slate-500">
                      Cargando historial...
                    </p>
                  ) : citasHistorial.length === 0 ? (
                    <p className="p-6 text-sm text-slate-500">
                      Este cliente no tiene citas.
                    </p>
                  ) : (
                    <table className="min-w-full divide-y divide-slate-200 text-sm">
                      <thead className="sticky top-0 bg-slate-50">
                        <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                          <th className="px-6 py-3 font-semibold">Fecha</th>
                          <th className="px-6 py-3 font-semibold">Servicio</th>
                          <th className="px-6 py-3 font-semibold">Inicio</th>
                          <th className="px-6 py-3 font-semibold">Fin</th>
                          <th className="px-6 py-3 font-semibold">Estado</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {citasHistorial.map((c) => (
                          <tr key={c.id} className="hover:bg-slate-50">
                            <td className="px-6 py-3 text-slate-700">
                              {new Date(c.fechaHora).toLocaleDateString(
                                "es-ES",
                              )}
                            </td>
                            <td className="px-6 py-3 font-medium text-slate-900">
                              {c.nombreServicio}
                            </td>
                            <td className="px-6 py-3 text-slate-700">
                              {new Date(c.fechaHora).toLocaleTimeString(
                                "es-ES",
                                {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                },
                              )}
                            </td>
                            <td className="px-6 py-3 text-slate-700">
                              {new Date(c.horaFin).toLocaleTimeString("es-ES", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </td>
                            <td className="px-6 py-3">
                              <span
                                className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                                  COLOR_ESTADO[c.estado] ??
                                  "bg-slate-100 text-slate-600"
                                }`}
                              >
                                {c.estado}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                <div className="flex justify-end border-t border-slate-200 px-6 py-3">
                  <button
                    onClick={() => setHistorialCliente(null)}
                    className="cursor-pointer rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-dark"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={CLASES_LABEL}>Nombre</label>
              <input
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
                required
                maxLength={50}
                placeholder="Nombre"
                className={CLASES_INPUT}
              />
            </div>

            <div>
              <label className={CLASES_LABEL}>Apellidos</label>
              <input
                name="apellidos"
                value={form.apellidos}
                onChange={handleChange}
                required
                maxLength={100}
                placeholder="Apellidos"
                className={CLASES_INPUT}
              />
            </div>

            <div>
              <label className={CLASES_LABEL}>Teléfono</label>
              <input
                name="telefono"
                value={form.telefono}
                onChange={handleChange}
                required
                pattern="(\+34)?[0-9]{9}"
                title="9 dígitos, con o sin +34 delante"
                placeholder="612345678"
                className={CLASES_INPUT}
              />
            </div>
            <div>
              <label className={CLASES_LABEL}>DNI / NIF</label>
              <input
                name="dni"
                value={form.dni}
                onChange={handleChange}
                required
                maxLength={9}
                pattern="[0-9]{8}[A-Za-z]"
                title="8 números y una letra (ej. 12345678Z)"
                placeholder="12345678Z"
                className={CLASES_INPUT}
              />
            </div>

            <div>
              <label className={CLASES_LABEL}>Email</label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required={!editandoId}
                placeholder={
                  editandoId ? "Vacío = no cambiar" : "Email (será su usuario)"
                }
                className={CLASES_INPUT}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="password" className={CLASES_LABEL}>
                Contraseña
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={verPassword ? "text" : "password"}
                  value={form.password}
                  onChange={handleChange}
                  required={!editandoId}
                  minLength={8}
                  placeholder={
                    editandoId ? "Vacío = no cambiar" : "Mínimo 8 caracteres"
                  }
                  className={`${CLASES_INPUT} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setVerPassword(!verPassword)}
                  aria-label={
                    verPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                  }
                  title={
                    verPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                  }
                  className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center text-slate-500 hover:text-slate-800"
                >
                  {verPassword ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-dark"
            >
              {editandoId ? "Guardar cambios" : "Añadir cliente"}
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
          <h2 className="font-semibold text-slate-900">Clientes</h2>
          <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand">
            {clientes.length}
          </span>
        </div>

        {cargando ? (
          <p className="p-6 text-sm text-slate-500">Cargando...</p>
        ) : clientes.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">
            No hay clientes registrados.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-6 py-3 font-semibold">ID</th>
                  <th className="px-6 py-3 font-semibold">Nombre</th>
                  <th className="px-6 py-3 font-semibold">Apellidos</th>
                  <th className="px-6 py-3 font-semibold">DNI / NIF</th>
                  <th className="px-6 py-3 font-semibold">Teléfono</th>
                  <th className="px-6 py-3 font-semibold">Usuario</th>
                  <th className="px-6 py-3 text-right font-semibold">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {clientes.map((c) => (
                  <tr key={c.id} className="transition hover:bg-slate-50">
                    <td className="px-6 py-3 text-slate-500">{c.id}</td>
                    <td className="px-6 py-3 font-medium text-slate-900">
                      {c.nombre}
                    </td>
                    <td className="px-6 py-3 text-slate-700">{c.apellidos}</td>
                    <td className="px-6 py-3 text-slate-700">{c.dni ?? "—"}</td>
                    <td className="px-6 py-3 text-slate-700">{c.telefono}</td>
                    <td className="px-6 py-3 text-slate-500">#{c.idUsuario}</td>
                    <td className="px-6 py-3 text-right whitespace-nowrap">
                      <button
                        onClick={() => handleHistorial(c)}
                        className="cursor-pointer rounded-md px-2 py-1 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
                      >
                        Historial
                      </button>
                      <button
                        onClick={() => handleEditar(c)}
                        className="cursor-pointer rounded-md px-2 py-1 text-sm font-medium text-brand transition hover:bg-brand-soft"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleEliminar(c.id)}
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
