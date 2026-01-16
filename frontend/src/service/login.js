import axios from "axios"
const PORT='3000'
const baseUrl=`http://localhost:${PORT}`
import {user} from '../data'
const login = async ({username,password}) => {
    //docelowo zapytanie do api /login
    // pobieranie 
    console.log(baseUrl)
    const user = (await axios.post(`${baseUrl}/auth/login`,{email:username,password})).data
    /*if(username!==user.username)
        throw new Error("Nieprawidłowy login")
    if (password!==user.password)
        throw new Error("Niepoprawne hasło")*/
    console.log(user)
    return user
}

const register = async (_user) => {
    const user = (await axios.post(`${baseUrl}/auth/register`,_user)).data
    return user
}
export default {login,register}