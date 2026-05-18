import { useEffect, useState } from "react";
import LoginForm from "./components/LoginForm";
import { useDispatch, useSelector} from "react-redux";
import { displayLoginError } from './reducers/errorMessageReducer'
import loginService from './service/login'
import coursesService from "./service/courses";
import { setNewUser,deleteUser, setUserCourses } from "./reducers/userReducer";
import AppNavbar from "./components/AppNavbar";
import Courses from "./components/Courses";
import './App.css'
import { setNewCourses } from "./reducers/coursesReducer";
import { Navigate, Route, BrowserRouter as Router, Routes } from "react-router-dom";
import UserDashboard from "./components/UserDashboard";
import RegisterForm from "./components/RegisterForm";
import { CourseView } from "./components/CourseView";
import CourseMaterials from "./components/CourseMaterials";
import CourseMaterialPage from "./components/CourseMaterialPage";
import SolveQuizPage from "./components/Quiz/SolveQuizPage";
import { ErrorModal } from "./components/ErrorModal";
import InvitePage from "./components/InvitePage";
import ProfilePage from "./components/ProfilePage";
import { loginMessageProvider } from "./service/errorMessageProvider";
import { PasswordRecoveryForm } from "./components/PasswordRecoveryForm";
import ResetPasswordForm from "./components/ResetPasswordForm";
const App = () =>{
  const dispatch =useDispatch();
  const [username,setUsername] =useState('')
  const [password,setPassword] = useState('')
  const user = useSelector(state=>state.user)

  const handleLogin = async (event) => {
    event.preventDefault()
     
    try {
      const user = await loginService.login({ username, password })
      dispatch(setNewUser(user))
      setUsername('')
      setPassword('')
      window.localStorage.setItem('OpenKnowUser', JSON.stringify(user))
    } catch (error) {
      dispatch(displayLoginError(loginMessageProvider(error), 5))
      console.log(error)
    }
}
    const handleLogout = (event) => {
        window.localStorage.removeItem('OpenKnowUser')
        dispatch(deleteUser())
    }
  
  useEffect(() =>{
    async function setCourses(user){
      const courses= await coursesService.getAllCourses()
      dispatch(setNewCourses(courses))
    }
    async function getActiveCourses(){
          const myCourses  = await coursesService.getActiveCourses()
          console.log(myCourses)
          dispatch(setUserCourses(myCourses))
    }
    const storedUser = JSON.parse(window.localStorage.getItem('OpenKnowUser'))
    dispatch(setNewUser(storedUser))
    if (storedUser) {
      getActiveCourses()
    }
    setCourses(null)
  },[])
  return (
    <div>
      <Router>
        <AppNavbar logoutHandler={(event)=>handleLogout(event)} />
        <ErrorModal />
        <Routes>
          <Route path='/register' element={<RegisterForm />} />
          <Route path='/login' element={
            user===null?
            <LoginForm
            handleSubmit={handleLogin}
            password={password}
            username={username}
            handlePasswordChange={({ target }) => setPassword(target.value)}
            handleUsernameChange={({ target }) => setUsername(target.value)}
          />
          :
          <Navigate replace to='/dashboard' />
          }/>
          <Route path='/recovery' element={<PasswordRecoveryForm />} />
          <Route path='/reset-password' element={<ResetPasswordForm />} />
          <Route path='/' element={<Courses />} />
          <Route path='/dashboard/*' element={user && <UserDashboard/>} />
          <Route path='/profile' element={user ? <ProfilePage/> : <Navigate replace to='/login' />} />
          <Route path='/logout' 
            element={<Navigate replace to='/' />}
          />
          <Route path='/course/:id' element={<CourseView />}/>
          <Route path='/course/:id/materials' element={<CourseMaterials />}/>
          <Route path='/course/:id/materials/:materialId' element={<CourseMaterialPage />}/>
          <Route path='/course/:id/materials/:materialId/quiz' element={<SolveQuizPage />}/>
          <Route path='/invite/:code' element={<InvitePage />}/>
          <Route path="*" element={<Navigate to='/' />} />
        </Routes>
      
      
     
      </Router>
    </div>
  )
}

export default App
