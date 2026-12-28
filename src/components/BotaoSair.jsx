import { useNavigate } from 'react-router-dom'
import { logout } from '../services/authService'

function BotaoSair() {
  const navigate = useNavigate()

  function sair() {
    logout() // apaga o token
    navigate('/') // volta pro login
  }

  return (
    <button
      type="button"
      onClick={sair}
      className="mt-8 text-left cursor-pointer hover:text-white"
    >
      Sair
    </button>
  )
}

export default BotaoSair
