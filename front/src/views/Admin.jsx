import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/logo.jpg";
import Servicios from "./admin/Servicios";
import Tramos from "./admin/Tramos";
import Clientes from "./admin/Clientes";
import ModalConfirmacion from "../components/ModalConfirmacion";

const SECCIONES = [
  { id: "clientes", label: "Clientes" },
  { id: "servicios", label: "Servicios" },
  { id: "tramos", label: "Tramos horarios" },
];
export default function Admin() {
  const { usuario, logout } = useAuth();
  const [seccion, setSeccion] = useState("clientes");
  const [confirmarSalida, setConfirmarSalida] = useState(false);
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
              <p className="text-xs text-white/80">Panel de administración</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-white/80 sm:block">
              {usuario?.email}
            </span>
            <button
              onClick={() => setConfirmarSalida(true)}
              className="cursor-pointer rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-brand transition hover:bg-white/90"
            >
              Cerrar Sesión
            </button>
          </div>
          <ModalConfirmacion
            abierto={confirmarSalida}
            titulo="Cerrar sesión"
            mensaje="¿Estás seguro de que deseas cerrar sesión?"
            textoConfirmar="Continuar"
            textoCancelar="Cancelar"
            onConfirmar={() => {
              setConfirmarSalida(false);
              logout();
            }}
            onCancelar={() => setConfirmarSalida(false)}
          />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Administración</h1>
          <p className="mt-1 text-sm text-slate-500">
            Gestiona servicios, horarios y clientes de la óptica
          </p>
        </div>

        <nav className="flex gap-2 overflow-x-auto border-b border-slate-200 pb-px">
          <Link
            to="/citas"
            className="whitespace-nowrap rounded-t-lg border-b-2 border-transparent px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            Citas
          </Link>
          {SECCIONES.map((s) => {
            const activa = seccion === s.id;
            return (
              <button
                key={s.id}
                onClick={() => setSeccion(s.id)}
                className={`cursor-pointer whitespace-nowrap rounded-t-lg px-4 py-2.5 text-sm font-medium transition ${
                  activa
                    ? "border-b-2 border-brand bg-brand-soft text-brand"
                    : "border-b-2 border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </nav>

        <div className="mt-6">
          {seccion === "servicios" && <Servicios />}
          {seccion === "tramos" && <Tramos />}
          {seccion === "clientes" && <Clientes />}
        </div>
      </main>
    </div>
  );
}
