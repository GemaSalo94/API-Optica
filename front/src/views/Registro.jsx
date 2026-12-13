import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import fondo from "../assets/fondo.jpg";
import logo from "../assets/logo.jpg";

const INICIAL = {
  nombre: "",
  apellidos: "",
  telefono: "",
  dni: "",
  email: "",
  password: "",
};

export default function Registro() {
  const { registro } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(INICIAL);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const [verPassword, setVerPassword] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setCargando(true);
    try {
      await registro(form);
      navigate("/citas");
    } catch (err) {
      const data = err.response?.data;
      const mensaje =
        typeof data === "object"
          ? Object.values(data).join(" · ")
          : "Error al registrarse";
      setError(mensaje);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 bg-slate-900 bg-cover bg-center"
      style={{
        backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.55), rgba(15, 23, 42, 0.55)), url(${fondo})`,
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 p-8 space-y-5"
      >
        <div className="text-center space-y-2">
          <img
            src={logo}
            alt="Logo Mi Óptica"
            className="mx-auto h-12 w-12 rounded-full object-cover"
          />
          <h1 className="text-2xl font-bold text-slate-900">Crear cuenta</h1>
          <p className="text-sm text-slate-500">
            Reserva y gestiona tus citas en Mi Óptica
          </p>
        </div>

        {error && (
          <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-2">
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block text-sm font-medium text-slate-700">
            Nombre
            <input
              name="nombre"
              value={form.nombre}
              onChange={handleChange}
              required
              maxLength={50}
              placeholder="Nombre"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Apellidos
            <input
              name="apellidos"
              value={form.apellidos}
              onChange={handleChange}
              required
              maxLength={100}
              placeholder="Apellidos"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
            />
          </label>

          <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
            Teléfono
            <input
              name="telefono"
              value={form.telefono}
              onChange={handleChange}
              required
              pattern="(\+34)?[0-9]{9}"
              title="9 dígitos, con o sin +34 delante"
              placeholder="612345678"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
            DNI / NIF
            <input
              name="dni"
              value={form.dni}
              onChange={handleChange}
              required
              maxLength={9}
              pattern="[0-9]{8}[A-Za-z]"
              title="8 números y una letra (ej. 12345678Z)"
              placeholder="12345678Z"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
            />
          </label>

          <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
            Email
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              placeholder="tu@email.com"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
            />
          </label>

          <div className="sm:col-span-2 space-y-1">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-slate-700"
            >
              Contraseña
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={verPassword ? "text" : "password"}
                value={form.password}
                onChange={handleChange}
                required
                minLength={8}
                placeholder="Mínimo 8 caracteres"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 pr-11 text-slate-900 placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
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

        <button
          type="submit"
          disabled={cargando}
          className="w-full cursor-pointer rounded-lg bg-blue-600 py-2.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {cargando ? "Creando..." : "Registrarse"}
        </button>

        <p className="text-center text-sm text-slate-600">
          ¿Ya tienes cuenta?{" "}
          <Link
            to="/login"
            className="font-medium text-blue-600 hover:underline"
          >
            Inicia sesión
          </Link>
        </p>
      </form>
    </div>
  );
}
