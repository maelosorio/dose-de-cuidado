import api from './api'

export async function cadastrar({ nome, email, senha }) {
  const { data } = await api.post('/usuarios', { nome, email, senha })
  return data
}

export async function login(email, senha) {
  const { data } = await api.post('/login', { email, senha })
  localStorage.setItem('token', data.access_token)
  return data
}

export function logout() {
  localStorage.removeItem('token')
}
