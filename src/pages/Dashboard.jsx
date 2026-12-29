import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import BotaoSair from '../components/BotaoSair'
import CardMedicamento from '../components/CardMedicamento'
import {
  listarMedicamentos,
  listarHistorico,
  confirmarDose,
  excluirMedicamento,
} from '../services/medicamentoService'
import { mensagemDeErro } from '../services/api'

// Data de hoje no formato da API (AAAA-MM-DD), no fuso local
const hoje = () => new Date().toLocaleDateString('en-CA')

function Dashboard() {
  const navigate = useNavigate()
  const [itens, setItens] = useState([])
  const [totalCadastrados, setTotalCadastrados] = useState(0)
  const [carregando, setCarregando] = useState(true)
  const [confirmando, setConfirmando] = useState('')
  const [erro, setErro] = useState('')

  async function carregar() {
    setErro('')
    try {
      const [medicamentos, doses] = await Promise.all([
        listarMedicamentos(),
        listarHistorico(),
      ])
      const dataHoje = hoje()

      // Cada horário de cada medicamento vira um item da agenda de hoje
      const agenda = medicamentos
        .flatMap((med) =>
          med.horarios
            .split(',')
            .map((h) => h.trim())
            .filter(Boolean)
            .map((horario) => ({
              chave: `${med.id}-${horario}`,
              medicamentoId: med.id,
              nome: med.nome,
              dose: med.dosagem,
              horario,
              status: doses.some(
                (d) =>
                  d.medicamento_id === med.id &&
                  d.data === dataHoje &&
                  d.hora.slice(0, 5) === horario
              )
                ? 'concluido'
                : 'pendente',
            }))
        )
        .sort((a, b) => a.horario.localeCompare(b.horario))

      setItens(agenda)
      setTotalCadastrados(medicamentos.length)
    } catch (err) {
      setErro(mensagemDeErro(err))
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => {
    carregar()
    // Atualiza a agenda quando uma dose é confirmada pelo alerta
    window.addEventListener('dose-confirmada', carregar)
    return () => window.removeEventListener('dose-confirmada', carregar)
  }, [])

  async function handleConfirmar(item) {
    setConfirmando(item.chave)
    setErro('')
    try {
      await confirmarDose(item.medicamentoId, hoje(), item.horario)
      // Recarrega a agenda e fecha o alerta dessa dose, se estiver aberto
      window.dispatchEvent(new Event('dose-confirmada'))
    } catch (err) {
      setErro(mensagemDeErro(err))
    } finally {
      setConfirmando('')
    }
  }

  async function handleExcluir(item) {
    // Pergunta antes: a exclusão não pode ser desfeita
    const certeza = window.confirm(
      `Tem certeza que deseja remover ${item.nome}? O histórico dele também será apagado.`
    )
    if (!certeza) return

    setErro('')
    try {
      await excluirMedicamento(item.medicamentoId)
      await carregar()
    } catch (err) {
      setErro(mensagemDeErro(err))
    }
  }

  const pendentes = itens.filter((i) => i.status === 'pendente').length
  const concluidos = itens.filter((i) => i.status === 'concluido').length

  return (
    <div className="min-h-screen flex bg-gray-50">

      {/* Menu lateral */}
      <aside className="w-64 bg-blue-800 text-white flex flex-col p-6">
        <h2 className="text-xl font-bold mb-8">Dose de Cuidado</h2>
        <nav className="flex flex-col gap-4 text-blue-100">
          <Link to="/dashboard" className="text-white font-semibold border-l-4 border-white pl-2 -ml-2.5">
            Dashboard
          </Link>
          <Link to="/novo-medicamento">Medicamento</Link>
          <Link to="/historico">Histórico</Link>
          <span className="opacity-50 cursor-not-allowed">Perfil</span>
          <BotaoSair />
        </nav>
      </aside>

      {/* Conteúdo */}
      <main className="flex-1 p-10">

        {/* Cards de estatística */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-5 border-l-4 border-yellow-500">
            <p className="text-3xl font-bold text-gray-900">{pendentes}</p>
            <p className="text-gray-500">Pendente hoje</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-5 border-l-4 border-green-500">
            <p className="text-3xl font-bold text-gray-900">{concluidos}</p>
            <p className="text-gray-500">Concluídos hoje</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-5 border-l-4 border-blue-500">
            <p className="text-3xl font-bold text-gray-900">{totalCadastrados}</p>
            <p className="text-gray-500">Medicamentos cadastrados</p>
          </div>
        </div>

        {/* Lista de medicamentos */}
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Agenda de hoje</h1>

        {erro && (
          <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2 mb-4">
            {erro}
          </p>
        )}

        {carregando ? (
          <p className="text-gray-500">Carregando...</p>
        ) : itens.length === 0 && !erro ? (
          <p className="text-gray-500">
            Nenhum medicamento cadastrado ainda.{' '}
            <Link to="/novo-medicamento" className="text-blue-700 font-medium">
              Cadastrar o primeiro
            </Link>
          </p>
        ) : (
          <div className="space-y-3">
            {itens.map((item) => (
              <CardMedicamento
                key={item.chave}
                nome={item.nome}
                dose={item.dose}
                horario={item.horario}
                status={item.status}
                confirmando={confirmando === item.chave}
                onConfirmar={() => handleConfirmar(item)}
                onEditar={() => navigate(`/editar-medicamento/${item.medicamentoId}`)}
                onExcluir={() => handleExcluir(item)}
              />
            ))}
          </div>
        )}

      </main>
    </div>
  )
}

export default Dashboard
