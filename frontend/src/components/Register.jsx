import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import registerService from '../service/register'
import { setNewUser } from '../reducers/userReducer'

export default function Register(){
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [repeat, setRepeat] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!name.trim() || !email.trim() || !password.trim() || !repeat.trim()){
      setError('Wszystkie pola są wymagane')
      return
    }
    if (password !== repeat){
      setError('Hasła nie są identyczne')
      return
    }
    setLoading(true)
    try{
      const user = await registerService.register({ name, email, password })
      dispatch(setNewUser(user))
      navigate('/dashboard')
    }catch(err){
      setError(err.message)
    }finally{ setLoading(false) }
  }

  return (
    <div className="flex min-h-full flex-col justify-center px-6 py-12 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-sm">
        <img alt="OpenKnow" src="/src/assets/open-know-1.svg?color=white" className="mx-auto h-10 w-auto" />
        <h2 className="mt-10 text-center text-2xl/9 font-bold tracking-tight">Zarejestruj się</h2>
      </div>

      <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
        {error && <div className="mb-3 text-red-600">{error}</div>}
        <form onSubmit={onSubmit} className="space-y-6">
          <div>
            <label className="block text-sm/6 font-medium text-gray-400">Imię i nazwisko</label>
            <div className="mt-2">
              <input value={name} onChange={e=>setName(e.target.value)} className="block w-full rounded-md bg-black/5 px-3 py-1.5 text-base outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-open-know-secondary sm:text-sm/6" />
            </div>
          </div>
          <div>
            <label className="block text-sm/6 font-medium text-gray-400">Email</label>
            <div className="mt-2">
              <input type="email" value={email} onChange={e=>setEmail(e.target.value)} className="block w-full rounded-md bg-black/5 px-3 py-1.5 text-base outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-open-know-secondary sm:text-sm/6" />
            </div>
          </div>
          <div>
            <label className="block text-sm/6 font-medium text-gray-400">Hasło</label>
            <div className="mt-2">
              <input type="password" value={password} onChange={e=>setPassword(e.target.value)} className="block w-full rounded-md bg-black/5 px-3 py-1.5 text-base outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-open-know-secondary sm:text-sm/6" />
            </div>
          </div>
          <div>
            <label className="block text-sm/6 font-medium text-gray-400">Powtórz hasło</label>
            <div className="mt-2">
              <input type="password" value={repeat} onChange={e=>setRepeat(e.target.value)} className="block w-full rounded-md bg-black/5 px-3 py-1.5 text-base outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-open-know-secondary sm:text-sm/6" />
            </div>
          </div>
          <div>
            <button disabled={loading} type="submit" className="flex w-full justify-center rounded-md bg-open-know-secondary px-3 py-1.5 text-sm/6 font-semibold text-white hover:bg-open-know-primary">
              {loading ? 'Rejestracja...' : 'Zarejestruj się'}
            </button>
          </div>
        </form>
        <p className="mt-10 text-center text-sm/6 text-gray-400">
          Masz już konto? <a href="/login" className="font-semibold text-open-know-secondary">Zaloguj się</a>
        </p>
      </div>
    </div>
  )
}
