import axios from 'axios'

const PORT='3000'
const baseUrl=`http://localhost:${PORT}`

const getToken = () => JSON.parse(window.localStorage.getItem('OpenKnowUser'))?.accessToken

const getAuthConfig = (required = false) => {
    const token = getToken()

    if (!token) {
        return required ? null : { headers: {} }
    }

    return {
        headers: {
            Authorization: `Bearer ${token}`
        }
    }
}

const addTokens = async (amount) => {
    const config = getAuthConfig(true)
    if (!config) throw new Error('Not authenticated')

    const response = await axios.post(`${baseUrl}/users/tokens`, { amount }, config)
    return response.data
}

export default { addTokens }
