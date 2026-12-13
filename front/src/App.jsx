import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./views/Login";
import Registro from "./views/Registro";
import Citas from "./views/Citas";
import RutaProtegida from "./components/RutaProtegida";
import Admin from "./views/Admin";
import RutaAdmin from "./components/RutaAdmin";
import Perfil from "./views/Perfil";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Registro />} />
      <Route
        path="/citas"
        element={
          <RutaProtegida>
            <Citas />
          </RutaProtegida>
        }
      />
      <Route
        path="/perfil"
        element={
          <RutaProtegida>
            <Perfil />
          </RutaProtegida>
        }
      />
      <Route
        path="/admin"
        element={
          <RutaAdmin>
            <Admin />
          </RutaAdmin>
        }
      />
      <Route path="*" element={<Navigate to="/citas" replace />} />
    </Routes>
  );
}
