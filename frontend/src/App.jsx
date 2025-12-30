import { useEffect, useState } from "react";
import LoginForm from "./components/LoginForm";
import { useDispatch, useSelector } from "react-redux";
import { displayErrorMessage } from "./reducers/errorMessageReducer";
import loginService from "./service/login";
import coursesService from "./service/courses";
import { setNewUser, deleteUser } from "./reducers/userReducer";
import AppNavbar from "./components/AppNavbar";
import Courses from "./components/Courses";
import "./App.css";
import { setNewCourses } from "./reducers/coursesReducer";
import { Navigate, Route, BrowserRouter as Router, Routes } from "react-router-dom";
import UserDashboard from "./components/UserDashboard";

const App = () => {
  const dispatch = useDispatch();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const user = useSelector((state) => state.user);
  console.log("USER:", user);

  // ---------------- LOGIN ----------------
  const handleLogin = async (event) => {
    event.preventDefault();

    try {
      const response = await loginService.login({ username, password });
      //console.log("LOGIN RESPONSE:", response);
      // response = { user, access_token }

      dispatch(setNewUser(response.user));

      window.localStorage.setItem('token', response.accessToken)
      window.localStorage.setItem("user", JSON.stringify(response.user));

      setUsername("");
      setPassword("");
    } catch (error) {
      dispatch(displayErrorMessage(error.message || "Login error", 5));
      console.error(error);
    }
  };

  // ---------------- LOGOUT ----------------
  const handleLogout = () => {
    window.localStorage.removeItem("token");
    window.localStorage.removeItem("user");
    dispatch(deleteUser());
  };

  // ---------------- AUTO LOGIN ----------------
  useEffect(() => {
    const autoLogin = async () => {
      try {
        const token = window.localStorage.getItem("token");
        if (!token) return;

        const user = await loginService.getMe();
        dispatch(setNewUser(user));

      } catch {
        window.localStorage.clear();
        dispatch(deleteUser());
      }
    };

    const loadPublicCourses = async () => {
      try {
        const courses = await coursesService.getPublicCourses()
        console.log("PUBLIC COURSES FROM API:", courses)

        dispatch(setNewCourses(courses))
      } catch (e) {
        console.error("Cannot load public courses", e)
      }
    }

    autoLogin();
    loadPublicCourses()

  }, [dispatch]);

  // ---------------- ROUTER ----------------
  return (
    <Router>
      <AppNavbar logoutHandler={handleLogout} />

      <Routes>
        <Route
          path="/login"
          element={
            user === null ? (
              <LoginForm
                handleSubmit={handleLogin}
                password={password}
                username={username}
                handlePasswordChange={({ target }) => setPassword(target.value)}
                handleUsernameChange={({ target }) => setUsername(target.value)}
              />
            ) : (
              <Navigate replace to="/dashboard" />
            )
          }
        />

        <Route path="/" element={<Courses />} />

        <Route
          path="/dashboard"
          element={user ? <UserDashboard /> : <Navigate replace to="/login" />}
        />

        <Route path="/logout" element={<Navigate replace to="/" />} />
      </Routes>
    </Router>
  );
};

export default App;
