import { useState } from "react"
import LoginError from "./LoginError"
import { Link, useNavigate } from "react-router-dom"
import { useDispatch } from "react-redux"
import { displayErrorMessage } from "../reducers/errorMessageReducer"
import  loginService from "../service/login"
const RegisterForm = (props) => {
    const [username,setUsername] = useState('')
    const [email,setEmail] =useState('')
    const [password,setPassword] = useState('')
    const [passwordRetyped,setPasswordRetyped] = useState('')
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const handleSubmit = async (e) => {
        e.preventDefault()
        if (password!==passwordRetyped){
            dispatch(displayErrorMessage('Hasła są niezgodne',3))
            return
        }
        try{
            await loginService.register({
            name:username,
            email,
            password
            })
            navigate('/login')
        }
        catch(error){
            dispatch(displayErrorMessage(error.message,5))
        } 

    }
    return (
    <>
      
      <div className="flex min-h-full flex-col justify-center px-6 py-12 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-sm">
          <img
            alt="Your Company"
            src="/src/assets/open-know-1.svg?color=white"
            className="mx-auto h-10 w-auto"
          />
          <h2 className="mt-10 text-center text-2xl/9 font-bold tracking-tight">Zarejestruj się w OpenKnow</h2>
        </div>

        <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
          <LoginError/>
          <form onSubmit={handleSubmit} action="#" method="POST" className="space-y-6">
            <div>
              <label htmlFor="username" className="block text-sm/6 font-medium text-gray-400">
                Nazwa użytkownika
              </label>
              <div className="mt-2">
                <input
                  id="username"
                  name="username"
                  type="text"
                  onChange={(e)=>setUsername(e.target.value)}
                  value={username}
                  required
                  autoComplete="email"
                  className="block w-full rounded-md bg-black/5 px-3 py-1.5 text-base  outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-open-know-secondary sm:text-sm/6"
                />
              </div>
            </div>
            <div>
              <label htmlFor="email" className="block text-sm/6 font-medium text-gray-400">
                Email
              </label>
              <div className="mt-2">
                <input
                  id="email"
                  name="username"
                  type="email"
                  onChange={(e) => setEmail(e.target.value)}
                  value={email}
                  required
                  autoComplete="email"
                  className="block w-full rounded-md bg-black/5 px-3 py-1.5 text-base  outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-open-know-secondary sm:text-sm/6"
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-sm/6 font-medium text-gray-400">
                  Hasło
                </label>
              </div>
              
              <div className="mt-2">
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  onChange={(e) =>setPassword(e.target.value)}
                  value={password}
                  autoComplete="current-password"
                  className="
                    block w-full 
                    rounded-md 
                    bg-black/5 
                    px-3 py-1.5 
                    text-base 
                    text-black 
                    outline-1 
                    -outline-offset-1 
                    outline-white/10 
                    placeholder:text-gray-500 
                    focus:outline-2 
                    focus:-outline-offset-2 
                    focus:outline-open-know-secondary
                    sm:text-sm/6"
                />
              </div>
            </div>

             <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-sm/6 font-medium text-gray-400">
                  Powtórz Hasło
                </label>
              </div>
              
              <div className="mt-2">
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  onChange={(e) =>setPasswordRetyped(e.target.value)}
                  value={passwordRetyped}
                  autoComplete="current-password"
                  className="
                    block w-full 
                    rounded-md 
                    bg-black/5 
                    px-3 py-1.5 
                    text-base 
                    text-black 
                    outline-1 
                    -outline-offset-1 
                    outline-white/10 
                    placeholder:text-gray-500 
                    focus:outline-2 
                    focus:-outline-offset-2 
                    focus:outline-open-know-secondary
                    sm:text-sm/6"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                className="flex w-full justify-center rounded-md bg-open-know-secondary px-3 py-1.5 text-sm/6 font-semibold text-white hover:bg-open-know-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
              >
                Zarejestruj
              </button>
            </div>
          </form>
        </div>
      </div>
      
    </>
  )
}
export default RegisterForm