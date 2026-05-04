import axios from "axios"
const PORT='3000'
const baseUrl=`http://localhost:${PORT}`
import {user} from '../data'
const login = async ({username,password}) => {
    const user = (await axios.post(`${baseUrl}/auth/login`,{email:username,password})).data
    
    return user
}

const register = async (_user) => {
    const user = (await axios.post(`${baseUrl}/auth/register`,_user)).data
    return user
}

const recover = async (email) => {
    const response = (await axios.post(`${baseUrl}/auth/recover`,{email})).data
    return response
}

const resetPassword = async (token, newPassword) => {
    const response = (await axios.post(`${baseUrl}/auth/reset-password`, { token, newPassword })).data
    return response
}
export default {login, register, recover, resetPassword}