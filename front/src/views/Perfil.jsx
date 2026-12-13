import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { miPerfil, actualizarMiPerfil } from "../services/clienteService";
import ModalConfirmacion from "../components/ModalConfirmacion";
import logo from "../assets/logo.jpg";

const CLASES_INPUT =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 placeholder-slate-400 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30";
const CLASES_LABEL = "mb-1 block text-sm font-medium text-slate-700";

export default function Perfil() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nombre: "",
    apellidos: "",
    telefono: "",
    direccion: "",
    password: "",
  });
  const [verPassword, setVerPassword] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [cargando, setCargando] = useState(true);
  const [confirmarSalida, setConfirmarSalida] = useState(false);

  useEffect(() => {
    miPerfil()
      .then((c) =>
        setForm({
          nombre: c.nombre,
          apellidos: c.apellidos,
          telefono: c.telefono,
          direccion: c.direccion ?? "",
          password: "",
        }),
      )
      .catch(() => setError("No se pudieron cargar tus datos"))
      .finally(() => setCargando(false));
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setOk("");

    const payload = {
      nombre: form.nombre.trim(),
      apellidos: form.apellidos.trim(),
      telefono: form.telefono.trim(),
      direccion: form.direccion.trim(),
    };
    if (form.password) payload.password = form.password;

    try {
      await actualizarMiPerfil(payload);
      setForm((f) => ({ ...f, password: "" }));
      setOk("Datos guardados correctamente");
    } catch (err) {
      const data = err.response?.data;
      setError(
        !data
          ? "No se pudo conectar con el servidor"
          : typeof data === "string"
            ? data
            : (data.message ?? Object.values(data).join(" · ")),
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-brand shadow-sm">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src={logo}
              alt="Logo Mi Óptica"
              className="h-9 w-9 rounded-full object-cover ring-2 ring-white/60"
            />
            <div className="leading-tight">
              <p className="font-bold text-white">Mi Óptica</p>
              <p className="text-xs text-white/80">Mis datos</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/citas"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-white transition hover:bg-white/15"
            >
              Mis citas
            </Link>
            <button
              onClick={() => setConfirmarSalida(true)}
              className="cursor-pointer rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-brand transition hover:bg-white/90"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900">Mis datos</h1>
        <p className="mt-1 text-sm text-slate-500">
          {usuario?.email} · puedes cambiar tu teléfono y tu contraseña
        </p>

        <section className="mt-6 rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="font-semibold text-slate-900">Datos personales</h2>
            <p className="mt-1 text-sm text-slate-500">
              El email y el DNI no se pueden cambiar: identifican tu cuenta{" "}
            </p>
          </div>

          {cargando ? (
            <p className="p-6 text-sm text-slate-500">Cargando...</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              {error && (
                <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </p>
              )}
              {ok && (
                <p className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
                  {ok}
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
                    className={CLASES_INPUT}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={CLASES_LABEL}>Teléfono</label>
                  <input
                    name="telefono"
                    value={form.telefono}
                    onChange={handleChange}
                    required
                    pattern="(\+34)?[0-9]{9}"
                    title="9 dígitos, con o sin +34 delante"
                    className={CLASES_INPUT}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={CLASES_LABEL}>Dirección</label>
                  <input
                    name="direccion"
                    value={form.direccion}
                    onChange={handleChange}
                    maxLength={150}
                    placeholder="Calle, número, piso, CP y ciudad"
                    className={CLASES_INPUT}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="password" className={CLASES_LABEL}>
                    Nueva contraseña (opcional)
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      name="password"
                      type={verPassword ? "text" : "password"}
                      value={form.password}
                      onChange={handleChange}
                      minLength={8}
                      placeholder="Déjalo vacío para no cambiarla"
                      className={`${CLASES_INPUT} pr-11`}
                    />
                    <button
                      type="button"
                      onClick={() => setVerPassword(!verPassword)}
                      aria-label={
                        verPassword
                          ? "Ocultar contraseña"
                          : "Mostrar contraseña"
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
                  Guardar cambios
                </button>
                <Link
                  to="/citas"
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                >
                  Volver
                </Link>
              </div>
            </form>
          )}
        </section>
      </main>

      <ModalConfirmacion
        abierto={confirmarSalida}
        titulo="Cerrar sesión"
        mensaje="¿Estás seguro de que deseas cerrar sesión?"
        textoConfirmar="Continuar"
        textoCancelar="Cancelar"
        onConfirmar={() => {
          setConfirmarSalida(false);
          logout();
          navigate("/login");
        }}
        onCancelar={() => setConfirmarSalida(false)}
      />
    </div>
  );
}
