import axios from 'axios'

// Instância base: toda chamada à API passa por aqui
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
})

// Antes de cada requisição, anexa o token (se o usuário estiver logado)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Se o token expirou ou é inválido, volta para o login
api.interceptors.response.use(
  (resposta) => resposta,
  (erro) => {
    const veioDoLogin = erro.config?.url === '/login'
    if (erro.response?.status === 401 && !veioDoLogin) {
      localStorage.removeItem('token')
      window.location.href = '/'
    }
    return Promise.reject(erro)
  }
)

// Transforma o erro do Axios em uma mensagem amigável para a tela
export function mensagemDeErro(erro) {
  if (!erro.response) {
    return 'Não foi possível conectar à API. Verifique se ela está rodando.'
  }
  const detalhe = erro.response.data?.detail
  if (typeof detalhe === 'string') return detalhe
  if (Array.isArray(detalhe)) return 'Confira os campos preenchidos.'
  return 'Ocorreu um erro inesperado.'
}

export default api
