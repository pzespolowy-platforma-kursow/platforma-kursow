import { useEffect, useState } from "react";
import LoginForm from "./components/LoginForm";
import { useDispatch, useSelector} from "react-redux";
import { displayErrorMessage } from './reducers/errorMessageReducer'
import loginService from './service/login'
import coursesService from "./service/courses";
import { setNewUser,deleteUser } from "./reducers/userReducer";
import AppNavbar from "./components/AppNavbar";
import Courses from "./components/Courses";
import './App.css'
import { setNewCourses } from "./reducers/coursesReducer";
import { Navigate, Route, BrowserRouter as Router, Routes } from "react-router-dom";
import UserDashboard from "./components/UserDashboard";
const App = () =>{
  const dispatch =useDispatch();
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [isRegistering, setIsRegistering] = useState(false)
  const user = useSelector(state=>state.user)

  const handleRegister = async (event) => {
    event.preventDefault()
    try {
      const res = await loginService.register({ email, name, password })
      // res = { user, token }
      dispatch(setNewUser(res.user))
      setEmail('')
      setName('')
      setPassword('')
      window.localStorage.setItem('OpenKnowUser', JSON.stringify(res.user))
      if (res.token) window.localStorage.setItem('OpenKnowToken', res.token)
      setIsRegistering(false)
    } catch (error) {
      dispatch(displayErrorMessage(error.message, 5))
      console.log(error)
    }
  }

  const handleLogin = async (event) => {
    event.preventDefault()
     
    try {
      const res = await loginService.login({ email, password })
      // res = { user, token }
      dispatch(setNewUser(res.user))
      setEmail('')
      setPassword('')
      window.localStorage.setItem('OpenKnowUser', JSON.stringify(res.user))
      if (res.token) window.localStorage.setItem('OpenKnowToken', res.token)
    } catch (error) {
      dispatch(displayErrorMessage(error.message, 5))
      console.log(error)
    }
}
    const handleLogout = (event) => {
        window.localStorage.removeItem('OpenKnowUser')
        dispatch(deleteUser())
    }
  
  useEffect(() =>{
    async function setCourses(user){
      const token = window.localStorage.getItem('OpenKnowToken')
      const courses= await coursesService.getAllCourses({ user, token })
      dispatch(setNewCourses(courses))
    }
    const storedUser = JSON.parse(window.localStorage.getItem('OpenKnowUser'))
    dispatch(setNewUser(storedUser))
    setCourses(storedUser)
  },[])
  return (
    <div>
      <Router>
        <AppNavbar logoutHandler={(event)=>handleLogout(event)} />
        <Routes>
          
          <Route path='/login' element={
            user===null?
            <LoginForm
            handleSubmit={handleLogin}
            password={password}
            email={email}
            handlePasswordChange={({ target }) => setPassword(target.value)}
            handleEmailChange={({ target }) => setEmail(target.value)}
            isRegistering={false}
          />
          :
          <Navigate replace to='/dashboard' />
          }/>
          <Route path='/register' element={
            user===null?
            <LoginForm
            handleSubmit={handleRegister}
            password={password}
            email={email}
            name={name}
            handlePasswordChange={({ target }) => setPassword(target.value)}
            handleEmailChange={({ target }) => setEmail(target.value)}
            handleNameChange={({ target }) => setName(target.value)}
            isRegistering={true}
          />
          :
          <Navigate replace to='/dashboard' />
          }/>
          <Route path='/' element={<Courses />} />
          <Route path='/dashboard' element={user && <UserDashboard/>} />
          <Route path='/logout' 
            element={<Navigate replace to='/' />}
          />
        </Routes>
      
      
     
      </Router>
    </div>
  )
}

export default App
