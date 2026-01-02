import axios from "axios"
const PORT='3000'
const baseUrl=`localhost:${PORT}`
import {user} from '../data'
const login = async ({username,password}) => {
    //docelowo zapytanie do api /login
    // pobieranie 
    //const user = await axios.get(`${baseUrl}/login`,{username,password})
    if(username!==user.username)
        throw new Error("Nieprawidłowy login")
    if (password!==user.password)
        throw new Error("Niepoprawne hasło")
    console.log(user)
    return user
}

export default {login}