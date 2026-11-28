import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { cadastrar, login } from '../services/authService'
import { mensagemDeErro } from '../services/api'

function Cadastro() {
  const navigate = useNavigate()
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleCadastro = async (e) => {
    e.preventDefault()

    if (!nome || !email || !senha) {
      setErro('Preencha todos os campos.')
      return
    }

    setIsSubmitting(true)
    setErro('')
    try {
      await cadastrar({ nome, email, senha })
      await login(email, senha) // já entra logado
      navigate('/dashboard')
    } catch (err) {
      setErro(mensagemDeErro(err))
    } finally {
      setIsSubmitting(false)
    }
  }

  const classeInput =
    'w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-8">
      <div className="w-full max-w-sm">
        <h2 className="text-2xl font-bold text-gray-900 mb-1">Crie sua conta</h2>
        <p className="text-gray-500 mb-8">Comece a organizar sua rotina de cuidados</p>

        <form className="space-y-5" onSubmit={handleCadastro}>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Seu nome"
              className={classeInput}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seuemail@exemplo.com"
              className={classeInput}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Senha</label>
            <input
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="********"
              className={classeInput}
            />
          </div>

          {erro && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2">
              {erro}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-800 text-white font-semibold py-2 rounded-lg hover:bg-blue-900 transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'CRIANDO CONTA...' : 'CADASTRAR'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Já tem uma conta?{' '}
          <Link to="/" className="text-blue-700 font-medium">
            Entrar
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Cadastro
