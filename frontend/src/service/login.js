import axios from "axios"
const PORT='3000'
const baseUrl=`http://localhost:${PORT}`

const register = async ({email, name, password}) => {
    // send to backend auth/register
    const res = await axios.post(`${baseUrl}/auth/register`, { email, name, password }).catch(e=>{ throw new Error(e.response?.data?.error || e.message) })
    // res.data -> { user, token }
    return res.data
}

const login = async ({email, password}) => {
    // send to backend auth/login
    const res = await axios.post(`${baseUrl}/auth/login`, { email, password }).catch(e=>{ throw new Error(e.response?.data?.error || e.message) })
    // res.data -> { user, token }
    return res.data
}

export default { register, login }