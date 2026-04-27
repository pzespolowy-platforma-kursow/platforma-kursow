import axios from 'axios'

const PORT = '3000'
const baseUrl = `http://localhost:${PORT}`

const getToken = () => JSON.parse(window.localStorage.getItem('OpenKnowUser'))?.accessToken

const getAuthConfig = () => {
    const token = getToken()
    return { headers: { Authorization: `Bearer ${token}` } }
}

const getInbox = async () => {
    const result = (await axios.get(`${baseUrl}/inbox`, getAuthConfig())).data
    return result
}

const getUnreadCount = async () => {
    const result = (await axios.get(`${baseUrl}/inbox/unread-count`, getAuthConfig())).data
    return result
}

const markAsRead = async (id) => {
    const result = (await axios.post(`${baseUrl}/inbox/${id}/read`, null, getAuthConfig())).data
    return result
}

const markAllAsRead = async () => {
    const result = (await axios.post(`${baseUrl}/inbox/read-all`, null, getAuthConfig())).data
    return result
}

const sendQuestion = async (courseId, subject, body) => {
    const result = (await axios.post(`${baseUrl}/inbox/question/${courseId}`, { subject, body }, getAuthConfig())).data
    return result
}

const sendReply = async (messageId, body) => {
    const result = (await axios.post(`${baseUrl}/inbox/${messageId}/reply`, { body }, getAuthConfig())).data
    return result
}

export default { getInbox, getUnreadCount, markAsRead, markAllAsRead, sendQuestion, sendReply }
