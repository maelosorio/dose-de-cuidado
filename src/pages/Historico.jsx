import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import BotaoSair from '../components/BotaoSair'
import { listarMedicamentos, listarHistorico } from '../services/medicamentoService'
import { mensagemDeErro } from '../services/api'

// "2026-11-28" -> "28/11"
const formatarData = (data) => `${data.slice(8, 10)}/${data.slice(5, 7)}`

function Historico() {
  const [registros, setRegistros] = useState([])
  const [dias, setDias] = useState(7)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  useEffect(() => {
    async function carregar() {
      try {
        const [medicamentos, doses] = await Promise.all([
          listarMedicamentos(),
          listarHistorico(),
        ])
        const porId = Object.fromEntries(medicamentos.map((m) => [m.id, m]))

        const lista = doses
          .map((d) => ({
            id: d.id,
            data: d.data,
            horario: d.hora.slice(0, 5),
            item: porId[d.medicamento_id]
              ? `${porId[d.medicamento_id].nome} ${porId[d.medicamento_id].dosagem}`
              : 'Medicamento removido',
            status: d.status,
          }))
          .sort((a, b) => `${b.data} ${b.horario}`.localeCompare(`${a.data} ${a.horario}`))

        setRegistros(lista)
      } catch (err) {
        setErro(mensagemDeErro(err))
      } finally {
        setCarregando(false)
      }
    }
    carregar()
  }, [])

  // Filtro "Últimos 7 / 30 dias"
  const limite = new Date()
  limite.setDate(limite.getDate() - dias)
  const dataLimite = limite.toLocaleDateString('en-CA')
  const visiveis = registros.filter((r) => r.data >= dataLimite)

  return (
    <div className="min-h-screen flex bg-gray-50">

      {/* Menu lateral */}
      <aside className="w-64 bg-blue-800 text-white flex flex-col p-6">
        <h2 className="text-xl font-bold mb-8">Dose de Cuidado</h2>
        <nav className="flex flex-col gap-4 text-blue-100">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/novo-medicamento">Medicamento</Link>
          <Link to="/historico" className="text-white font-semibold border-l-4 border-white pl-2 -ml-2.5">
            Histórico
          </Link>
          <span className="opacity-50 cursor-not-allowed">Perfil</span>
          <BotaoSair />
        </nav>
      </aside>

      {/* Conteúdo */}
      <main className="flex-1 p-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Histórico</h1>
            <p className="text-gray-500">Acompanhe tudo o que já foi feito</p>
          </div>
          <select
            value={dias}
            onChange={(e) => setDias(Number(e.target.value))}
            className="border border-gray-300 rounded-lg px-4 py-2 text-gray-700"
          >
            <option value={7}>Últimos 7 dias</option>
            <option value={30}>Últimos 30 dias</option>
          </select>
        </div>

        {erro && (
          <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2 mb-4">
            {erro}
          </p>
        )}

        {carregando ? (
          <p className="text-gray-500">Carregando...</p>
        ) : (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-blue-800 text-white">
                <tr>
                  <th className="px-6 py-3">Data</th>
                  <th className="px-6 py-3">Horário</th>
                  <th className="px-6 py-3">Item</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {visiveis.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-6 text-gray-500">
                      Nenhum registro neste período.
                    </td>
                  </tr>
                )}
                {visiveis.map((registro) => (
                  <tr key={registro.id} className="border-t border-gray-100">
                    <td className="px-6 py-4">{formatarData(registro.data)}</td>
                    <td className="px-6 py-4">{registro.horario}</td>
                    <td className="px-6 py-4">{registro.item}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          registro.status === 'concluido'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {registro.status === 'concluido' ? 'Concluído' : 'Não realizado'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}

export default Historico
