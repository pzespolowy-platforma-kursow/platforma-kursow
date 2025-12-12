import { useEffect, useState } from "react";
import LoginForm from "./components/LoginForm";
import { useDispatch, useSelector} from "react-redux";
import { displayErrorMessage } from './reducers/errorMessageReducer'
import loginService from './service/login'
import coursesService from "./service/courses";
import { setNewUser,deleteUser } from "./reducers/userReducer";
import AppNavbar from "./components/AppNavbar";
import Courses from "./components/Courses";
import Course from "./components/Course";
import CourseEditor from './components/CourseEditor'
import CreateCourse from './components/CreateCourse'
import ConfirmEnroll from './components/ConfirmEnroll'
import ConfirmUnenroll from './components/ConfirmUnenroll'
import Register from './components/Register'
import './App.css'
import { setNewCourses } from "./reducers/coursesReducer";
import { Navigate, Route, BrowserRouter as Router, Routes } from "react-router-dom";
import UserDashboard from "./components/UserDashboard";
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
      const courses= await coursesService.getAllCourses(user)
      dispatch(setNewCourses(courses))
    }
    dispatch(setNewUser(JSON.parse(window.localStorage.getItem('OpenKnowUser'))))
    setCourses(null)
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
            username={username}
            handlePasswordChange={({ target }) => setPassword(target.value)}
            handleUsernameChange={({ target }) => setUsername(target.value)}
          />
          :
          <Navigate replace to='/dashboard' />
          }/>
          <Route path='/register' element={user===null? <Register /> : <Navigate replace to='/dashboard' />} />
          <Route path='/' element={<Courses />} />
          <Route path='/course/:id' element={<Course />} />
          <Route path='/course-editor' element={<CourseEditor />} />
          <Route path='/course/:id/confirm-enroll' element={<ConfirmEnroll />} />
          <Route path='/course/:id/confirm-unenroll' element={<ConfirmUnenroll />} />
          <Route path='/create-course' element={user ? <CreateCourse /> : <Navigate replace to='/login' />} />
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
