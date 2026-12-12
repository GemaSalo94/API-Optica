import { useEffect, useState } from "react";
import {
  listarClientes,
  crearCliente,
  actualizarCliente,
  eliminarCliente,
} from "../../services/clienteService";

const FORM_INICIAL = {
  nombre: "",
  apellidos: "",
  telefono: "",
  email: "",
  password: "",
};

const leerError = (err) => {
  const data = err.response?.data;
  if (!data) return "No se pudo conectar con el servidor";
  if (typeof data === "string") return data;
  if (data.message) return data.message;
  return Object.values(data).join(" · ");
};

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [form, setForm] = useState(FORM_INICIAL);
  const [editandoId, setEditandoId] = useState(null);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);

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

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-4 rounded shadow space-y-3"
      >
        <h2 className="font-semibold text-slate-800">
          {editandoId ? `Editando cliente #${editandoId}` : "Nuevo cliente"}
        </h2>

        {error && (
          <p className="text-sm text-red-700 bg-red-50 p-2 rounded">{error}</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            required
            maxLength={50}
            placeholder="Nombre"
            className="border rounded px-3 py-2"
          />
          <input
            name="apellidos"
            value={form.apellidos}
            onChange={handleChange}
            required
            maxLength={100}
            placeholder="Apellidos"
            className="border rounded px-3 py-2"
          />
          <input
            name="telefono"
            value={form.telefono}
            onChange={handleChange}
            required
            pattern="(\+34)?[0-9]{9}"
            title="9 dígitos, con o sin +34 delante"
            placeholder="Teléfono (ej. 612345678)"
            className="border rounded px-3 py-2"
          />
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            required={!editandoId}
            placeholder={
              editandoId
                ? "Email (vacío = no cambiar)"
                : "Email (será su usuario)"
            }
            className="border rounded px-3 py-2"
          />
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            required={!editandoId}
            minLength={8}
            placeholder={
              editandoId
                ? "Contraseña (vacío = no cambiar)"
                : "Contraseña (mín. 8)"
            }
            className="border rounded px-3 py-2 sm:col-span-2"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            {editandoId ? "Guardar cambios" : "Añadir cliente"}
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
      ) : clientes.length === 0 ? (
        <p className="text-slate-500">No hay clientes registrados.</p>
      ) : (
        <div className="overflow-x-auto bg-white rounded shadow">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-200 text-left">
                <th className="p-2 border">ID</th>
                <th className="p-2 border">Nombre</th>
                <th className="p-2 border">Apellidos</th>
                <th className="p-2 border">Teléfono</th>
                <th className="p-2 border">ID usuario</th>
                <th className="p-2 border">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {clientes.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="p-2 border">{c.id}</td>
                  <td className="p-2 border">{c.nombre}</td>
                  <td className="p-2 border">{c.apellidos}</td>
                  <td className="p-2 border">{c.telefono}</td>
                  <td className="p-2 border">{c.idUsuario}</td>
                  <td className="p-2 border space-x-3 whitespace-nowrap">
                    <button
                      onClick={() => handleEditar(c)}
                      className="text-blue-600 hover:underline"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleEliminar(c.id)}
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
