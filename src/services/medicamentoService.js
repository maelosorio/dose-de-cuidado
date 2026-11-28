import api from './api'

export async function listarMedicamentos() {
  const { data } = await api.get('/medicamentos')
  return data
}

export async function cadastrarMedicamento(medicamento) {
  const { data } = await api.post('/medicamentos', medicamento)
  return data
}

export async function editarMedicamento(id, medicamento) {
  const { data } = await api.put(`/medicamentos/${id}`, medicamento)
  return data
}

export async function excluirMedicamento(id) {
  await api.delete(`/medicamentos/${id}`)
}

// data: "2026-11-28" | hora: "08:00"
export async function confirmarDose(medicamentoId, data, hora) {
  const horaCompleta = hora.length === 5 ? `${hora}:00` : hora
  const resposta = await api.post(`/medicamentos/${medicamentoId}/doses`, {
    data,
    hora: horaCompleta,
  })
  return resposta.data
}

export async function listarHistorico() {
  const { data } = await api.get('/historico')
  return data
}
