import axios from "axios"
import {courses} from "../data"
const PORT='3000'
const baseUrl=`http://localhost:${PORT}`
const getAllCourses = async (ctx) => {
        // ctx can be either a user object, or { user, token }
        try {
            const headers = {}
            const token = ctx?.token || (ctx?.user && ctx.user.token) || null
            const userObj = ctx?.user || ctx
            if (token) headers.Authorization = `Bearer ${token}`
            const res = await axios.get(`${baseUrl}/user/courses`, { headers, params: { userId: userObj?.id } }).catch(()=>null)
            if (res && res.data) return res.data
        } catch (e) {
            console.error(e)
        }
        // fallback to mocked data
        return courses
}

export default {getAllCourses}