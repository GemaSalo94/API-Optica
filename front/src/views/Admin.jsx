import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const SECCIONES = [
  { id: "servicios", label: "Servicios" },
  { id: "tramos", label: "Tramos horarios" },
  { id: "clientes", label: "Clientes" },
];

export default function Admin() {
  const { usuario, logout } = useAuth();
  const [seccion, setSeccion] = useState("servicios");

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Administración</h1>
          <p className="text-sm text-slate-600">
            {usuario?.email} · {usuario?.rol}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/citas" className="text-blue-600 hover:underline text-sm">
            Ir a citas
          </Link>
          <button
            onClick={logout}
            className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      <nav className="flex gap-2 mb-6 border-b">
        {SECCIONES.map((s) => (
          <button
            key={s.id}
            onClick={() => setSeccion(s.id)}
            className={`px-4 py-2 -mb-px border-b-2 ${
              seccion === s.id
                ? "border-blue-600 text-blue-600 font-semibold"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            {s.label}
          </button>
        ))}
      </nav>

      {seccion === "servicios" && (
        <p className="text-slate-500">Servicios: pendiente</p>
      )}
      {seccion === "tramos" && (
        <p className="text-slate-500">Tramos: pendiente</p>
      )}
      {seccion === "clientes" && (
        <p className="text-slate-500">Clientes: pendiente</p>
      )}
    </div>
  );
}
