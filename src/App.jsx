import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Cadastro from './pages/Cadastro'
import Dashboard from './pages/Dashboard'
import NovoMedicamento from './pages/NovoMedicamento'
import Historico from './pages/Historico'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/novo-medicamento" element={<NovoMedicamento />} />
        <Route path="/historico" element={<Historico />} />
        <Route path="/editar-medicamento/:id" element={<NovoMedicamento />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
