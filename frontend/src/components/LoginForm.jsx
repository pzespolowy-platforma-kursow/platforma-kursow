import LoginError from "./LoginError"
import { Link } from "react-router-dom"

const LoginForm = ({
    password,
    email,
    name,
    handleSubmit,
    handlePasswordChange,
    handleEmailChange,
    handleNameChange,
    isRegistering
}) => {

  return (
    <>
      
      <div className="flex min-h-full flex-col justify-center px-6 py-12 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-sm">
          <img
            alt="Your Company"
            src="/src/assets/open-know-1.svg?color=white"
            className="mx-auto h-10 w-auto"
          />
          <h2 className="mt-10 text-center text-2xl/9 font-bold tracking-tight">
            {isRegistering ? "Zarejestruj się w OpenKnow" : "Zaloguj się do OpenKnow"}
          </h2>
        </div>

        <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
          <LoginError/>
          <form onSubmit={handleSubmit} action="#" method="POST" className="space-y-6">
            {isRegistering && (
              <div>
                <label htmlFor="name" className="block text-sm/6 font-medium text-gray-400">
                  Imię/Nazwa
                </label>
                <div className="mt-2">
                  <input
                    id="name"
                    name="name"
                    type="text"
                    onChange={handleNameChange}
                    value={name}
                    required
                    className="block w-full rounded-md bg-black/5 px-3 py-1.5 text-base  outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-open-know-secondary sm:text-sm/6"
                  />
                </div>
              </div>
            )}
            
            <div>
              <label htmlFor="email" className="block text-sm/6 font-medium text-gray-400">
                Email
              </label>
              <div className="mt-2">
                <input
                  id="email"
                  name="email"
                  type="email"
                  onChange={handleEmailChange}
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
                {!isRegistering && (
                  <div className="text-sm">
                    <a href="#" className="font-semibold text-open-know-secondary hover:text-indigo-300">
                      Zapomniałeś hasło?
                    </a>
                  </div>
                )}
              </div>
              <div className="mt-2">
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  onChange={handlePasswordChange}
                  value={password}
                  autoComplete={isRegistering ? "new-password" : "current-password"}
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
                {isRegistering ? "Zarejestruj się" : "Zaloguj"}
              </button>
            </div>
          </form>

          <p className="mt-10 text-center text-sm/6 text-gray-400">
            {isRegistering ? (
              <>
                Masz już konto?{' '}
                <Link to="/login" className="font-semibold text-open-know-secondary hover:text-open-know-secondary">
                  Zaloguj się
                </Link>
              </>
            ) : (
              <>
                Nie masz konta?{' '}
                <Link to="/register" className="font-semibold text-open-know-secondary hover:text-open-know-secondary">
                  Zarejestruj się
                </Link>
              </>
            )}
          </p>
        </div>
      </div>
      
    </>
  )
}


export default LoginForm
