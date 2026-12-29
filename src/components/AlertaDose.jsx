import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  listarMedicamentos,
  listarHistorico,
  confirmarDose,
} from '../services/medicamentoService'
import { mensagemDeErro } from '../services/api'

// Por quantos minutos depois do horário o alerta ainda aparece.
// Serve para não perder a dose se o navegador atrasar a verificação.
const TOLERANCIA_MINUTOS = 5

const hoje = () => new Date().toLocaleDateString('en-CA')

const emMinutos = (horario) => {
  const [h, m] = horario.split(':').map(Number)
  return h * 60 + m
}

function AlertaDose() {
  const { pathname } = useLocation()
  const [alerta, setAlerta] = useState(null)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  // Alertas que o usuário já fechou (a dose continua pendente na agenda)
  const fechados = useRef(new Set())

  useEffect(() => {
    let ativo = true

    async function verificar() {
      // Sem login não há o que avisar
      if (!localStorage.getItem('token')) {
        setAlerta(null)
        return
      }
      try {
        const [medicamentos, doses] = await Promise.all([
          listarMedicamentos(),
          listarHistorico(),
        ])
        const agora = new Date()
        const minutosAgora = agora.getHours() * 60 + agora.getMinutes()
        const data = hoje()

        const pendentes = medicamentos.flatMap((med) =>
          med.horarios
            .split(',')
            .map((h) => h.trim())
            .filter(Boolean)
            .map((horario) => ({
              chave: `${data}-${med.id}-${horario}`,
              medicamentoId: med.id,
              nome: med.nome,
              dosagem: med.dosagem,
              data,
              horario,
            }))
            .filter((item) => {
              const atraso = minutosAgora - emMinutos(item.horario)
              const tomada = doses.some(
                (d) =>
                  d.medicamento_id === med.id &&
                  d.data === data &&
                  d.hora.slice(0, 5) === item.horario
              )
              return (
                atraso >= 0 &&
                atraso <= TOLERANCIA_MINUTOS &&
                !tomada &&
                !fechados.current.has(item.chave)
              )
            })
        )
        if (ativo) setAlerta(pendentes[0] || null)
      } catch {
        // Falhou agora: tenta de novo na próxima verificação
      }
    }

    verificar()
    const relogio = setInterval(verificar, 30000)
    window.addEventListener('dose-confirmada', verificar)
    return () => {
      ativo = false
      clearInterval(relogio)
      window.removeEventListener('dose-confirmada', verificar)
    }
  }, [pathname])

  function fechar() {
    fechados.current.add(alerta.chave)
    setAlerta(null)
    setErro('')
  }

  async function confirmar() {
    setSalvando(true)
    setErro('')
    try {
      await confirmarDose(alerta.medicamentoId, alerta.data, alerta.horario)
      fechados.current.add(alerta.chave)
      setAlerta(null)
      // Avisa as telas para atualizarem a agenda
      window.dispatchEvent(new Event('dose-confirmada'))
    } catch (err) {
      setErro(mensagemDeErro(err))
    } finally {
      setSalvando(false)
    }
  }

  if (!alerta) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div role="alertdialog" className="bg-white rounded-xl shadow-lg p-8 w-full max-w-sm text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Hora do remédio!</h2>
        <p className="text-lg text-gray-700">
          {alerta.nome} {alerta.dosagem}
        </p>
        <p className="text-gray-500 mb-6">Horário: {alerta.horario}</p>

        {erro && <p className="text-sm text-red-700 mb-4">{erro}</p>}

        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={confirmar}
            disabled={salvando}
            className="bg-blue-800 text-white font-semibold px-6 py-2 rounded-lg cursor-pointer hover:bg-blue-900 disabled:opacity-60"
          >
            {salvando ? 'Salvando...' : 'Confirmar'}
          </button>
          <button
            type="button"
            onClick={fechar}
            className="border border-gray-300 text-gray-700 font-semibold px-6 py-2 rounded-lg cursor-pointer hover:bg-gray-50"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  )
}

export default AlertaDose
