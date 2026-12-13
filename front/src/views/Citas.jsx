import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  listarCitas,
  crearCita,
  obtenerDisponibilidad,
  cambiarEstadoCita,
  eliminarCita,
} from "../services/citaService";
import { listarClientes, miPerfil } from "../services/clienteService";
import { listarServicios } from "../services/servicioService";
import ModalConfirmacion from "../components/ModalConfirmacion";
import logo from "../assets/logo.jpg";

const FORM_INICIAL = { idCliente: "", idServicio: "", fecha: "", hora: "" };

const COLOR_ESTADO = {
  PENDIENTE: "bg-amber-100 text-amber-700",
  COMPLETADA: "bg-emerald-100 text-emerald-700",
  CANCELADA: "bg-red-100 text-red-700",
};

const CLASES_INPUT =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 placeholder-slate-400 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30";

const CLASES_LABEL = "mb-1 block text-sm font-medium text-slate-700";

export default function Citas() {
  const { usuario, logout } = useAuth();
  const esCliente = usuario?.rol === "CLIENTE";

  const [citas, setCitas] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [clientePropio, setClientePropio] = useState(null);
  const [horas, setHoras] = useState([]);
  const [form, setForm] = useState(FORM_INICIAL);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);
  const [confirmacion, setConfirmacion] = useState(null);

  const cargarCitas = () => listarCitas().then(setCitas);

  useEffect(() => {
    const tareas = [cargarCitas(), listarServicios().then(setServicios)];

    if (esCliente) {
      tareas.push(miPerfil().then(setClientePropio));
    } else {
      tareas.push(listarClientes().then(setClientes));
    }

    Promise.all(tareas)
      .catch(() => setError("Error cargando datos"))
      .finally(() => setCargando(false));
  }, [esCliente]);

  useEffect(() => {
    if (!form.fecha || !form.idServicio) return;

    let cancelado = false;

    obtenerDisponibilidad(form.fecha, Number(form.idServicio))
      .then((h) => {
        if (cancelado) return;
        setHoras(h);
        setForm((f) => ({ ...f, hora: "" }));
      })
      .catch(() => {
        if (!cancelado) setHoras([]);
      });

    return () => {
      cancelado = true;
    };
  }, [form.fecha, form.idServicio]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await crearCita({
        idCliente: esCliente ? clientePropio.id : Number(form.idCliente),
        idServicio: Number(form.idServicio),
        fechaHora: `${form.fecha}T${form.hora}:00`,
        estado: "PENDIENTE",
      });
      setForm(FORM_INICIAL);
      setHoras([]);
      setMostrarForm(false);
      await cargarCitas();
    } catch (err) {
      const data = err.response?.data;
      setError(
        typeof data === "object"
          ? Object.values(data).join(" · ")
          : "Error al crear la cita",
      );
    }
  };

  const aplicarEstado = async (id, estado) => {
    setError("");
    try {
      await cambiarEstadoCita(id, estado);
      await cargarCitas();
    } catch (err) {
      const data = err.response?.data;
      setError(
        typeof data === "object" ? data.message : "Error al cambiar el estado",
      );
    }
  };

  const handleEstado = (id, estado) => {
    if (estado === "CANCELADA") {
      setConfirmacion({
        titulo: "Cancelar cita",
        mensaje: "¿Estás seguro de que deseas cancelar esta cita?",
        accion: () => aplicarEstado(id, estado),
      });
      return;
    }
    aplicarEstado(id, estado);
  };

  const handleEliminar = (id) => {
    setConfirmacion({
      titulo: "Eliminar cita",
      mensaje: "¿Estás seguro de que deseas eliminar esta cita?",
      accion: async () => {
        setError("");
        try {
          await eliminarCita(id);
          await cargarCitas();
        } catch {
          setError("Error al eliminar la cita");
        }
      },
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-brand shadow-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src={logo}
              alt="Logo Mi Óptica"
              className="h-9 w-9 rounded-full object-cover ring-2 ring-white/60"
            />
            <div className="leading-tight">
              <p className="font-bold text-white">Mi Óptica</p>
              <p className="text-xs text-white/80">
                {esCliente ? "Mis citas" : "Gestión de citas"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-white/80 sm:block">
              {usuario?.email}
            </span>
            {!esCliente && (
              <Link
                to="/admin"
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-white transition hover:bg-white/15"
              >
                Administración
              </Link>
            )}
            {esCliente && (
              <Link
                to="/perfil"
                title="Mis datos"
                aria-label="Mis datos"
                className="rounded-lg p-1.5 text-white transition hover:bg-white/15"
              >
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
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                </svg>
              </Link>
            )}
            <button
              onClick={() =>
                setConfirmacion({
                  titulo: "Cerrar sesión",
                  mensaje: "¿Estás seguro de que deseas cerrar sesión?",
                  accion: logout,
                })
              }
              className="cursor-pointer rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-brand transition hover:bg-white/90"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {esCliente ? "Mis citas" : "Citas"}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {esCliente
                ? "Reserva una nueva cita o cancela las que no puedas atender"
                : "Todas las citas de la óptica"}
            </p>
          </div>

          <button
            onClick={() => setMostrarForm(!mostrarForm)}
            className="cursor-pointer rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-dark"
          >
            {mostrarForm ? "Cancelar" : "Nueva cita"}
          </button>
        </div>

        {error && (
          <p className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {mostrarForm && (
          <section className="mb-6 rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-6 py-4">
              <h2 className="font-semibold text-slate-900">Nueva cita</h2>
              <p className="mt-1 text-sm text-slate-500">
                Elige servicio, fecha y una hora disponible
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {esCliente ? (
                  <div className="sm:col-span-2 rounded-lg bg-brand-soft px-4 py-3 text-sm text-slate-700">
                    Cita para:{" "}
                    <strong className="text-slate-900">
                      {clientePropio?.nombre} {clientePropio?.apellidos}
                    </strong>
                  </div>
                ) : (
                  <div className="sm:col-span-2">
                    <label className={CLASES_LABEL}>Cliente</label>
                    <select
                      name="idCliente"
                      value={form.idCliente}
                      onChange={handleChange}
                      required
                      className={CLASES_INPUT}
                    >
                      <option value="">Selecciona cliente</option>
                      {clientes.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nombre} {c.apellidos}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="sm:col-span-2">
                  <label className={CLASES_LABEL}>Servicio</label>
                  <select
                    name="idServicio"
                    value={form.idServicio}
                    onChange={handleChange}
                    required
                    className={CLASES_INPUT}
                  >
                    <option value="">Selecciona servicio</option>
                    {servicios.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nombre} ({s.duracionMin} min)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={CLASES_LABEL}>Fecha</label>
                  <input
                    type="date"
                    name="fecha"
                    value={form.fecha}
                    onChange={handleChange}
                    required
                    className={CLASES_INPUT}
                  />
                </div>

                <div>
                  <label className={CLASES_LABEL}>Hora disponible</label>
                  <select
                    name="hora"
                    value={form.hora}
                    onChange={handleChange}
                    required
                    disabled={!form.fecha || !form.idServicio}
                    className={`${CLASES_INPUT} disabled:bg-slate-100 disabled:text-slate-400`}
                  >
                    <option value="">
                      {!form.fecha || !form.idServicio
                        ? "Elige servicio y fecha"
                        : horas.length === 0
                          ? "No hay disponibilidad"
                          : "Selecciona hora"}
                    </option>
                    {horas.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="cursor-pointer rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-dark"
              >
                Guardar cita
              </button>
            </form>
          </section>
        )}

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <h2 className="font-semibold text-slate-900">
              {esCliente ? "Mis citas" : "Listado de citas"}
            </h2>
            <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand">
              {citas.length}
            </span>
          </div>

          {cargando ? (
            <p className="p-6 text-sm text-slate-500">Cargando...</p>
          ) : citas.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              No tienes citas todavía.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50">
                  <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                    {!esCliente && (
                      <th className="px-6 py-3 font-semibold">ID</th>
                    )}
                    {!esCliente && (
                      <th className="px-6 py-3 font-semibold">Cliente</th>
                    )}
                    <th className="px-6 py-3 font-semibold">Servicio</th>
                    <th className="px-6 py-3 font-semibold">Inicio</th>
                    <th className="px-6 py-3 font-semibold">Fin</th>
                    <th className="px-6 py-3 font-semibold">Estado</th>
                    <th className="px-6 py-3 text-right font-semibold">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {citas.map((c) => (
                    <tr key={c.id} className="transition hover:bg-slate-50">
                      {!esCliente && (
                        <td className="px-6 py-3 text-slate-500">{c.id}</td>
                      )}
                      {!esCliente && (
                        <td className="px-6 py-3 font-medium text-slate-900">
                          {c.nombreCliente}
                        </td>
                      )}
                      <td className="px-6 py-3 text-slate-700">
                        {c.nombreServicio}
                      </td>
                      <td className="px-6 py-3 text-slate-700">
                        {new Date(c.fechaHora).toLocaleString("es-ES", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </td>
                      <td className="px-6 py-3 text-slate-700">
                        {new Date(c.horaFin).toLocaleString("es-ES", {
                          dateStyle: "short",
                          timeStyle: "short",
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
                      <td className="px-6 py-3 text-right whitespace-nowrap">
                        {esCliente ? (
                          c.estado === "PENDIENTE" && (
                            <button
                              onClick={() => handleEstado(c.id, "CANCELADA")}
                              className="cursor-pointer rounded-md px-2 py-1 text-sm font-medium text-red-600 transition hover:bg-red-50"
                            >
                              Cancelar
                            </button>
                          )
                        ) : (
                          <>
                            {c.estado === "PENDIENTE" && (
                              <>
                                <button
                                  onClick={() =>
                                    handleEstado(c.id, "COMPLETADA")
                                  }
                                  className="cursor-pointer rounded-md px-2 py-1 text-sm font-medium text-emerald-600 transition hover:bg-emerald-50"
                                >
                                  Completar
                                </button>
                                <button
                                  onClick={() =>
                                    handleEstado(c.id, "CANCELADA")
                                  }
                                  className="cursor-pointer rounded-md px-2 py-1 text-sm font-medium text-amber-600 transition hover:bg-amber-50"
                                >
                                  Cancelar
                                </button>
                              </>
                            )}
                            <button
                              onClick={() => handleEliminar(c.id)}
                              className="cursor-pointer rounded-md px-2 py-1 text-sm font-medium text-red-600 transition hover:bg-red-50"
                              title="Eliminar cita"
                            >
                              Eliminar
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <ModalConfirmacion
        abierto={!!confirmacion}
        titulo={confirmacion?.titulo}
        mensaje={confirmacion?.mensaje}
        textoConfirmar="Continuar"
        textoCancelar="Cancelar"
        onConfirmar={() => {
          const accion = confirmacion?.accion;
          setConfirmacion(null);
          accion?.();
        }}
        onCancelar={() => setConfirmacion(null)}
      />
    </div>
  );
}
