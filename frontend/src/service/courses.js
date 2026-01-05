import axios from "axios"
import {courses} from "../data"
const PORT='3000'
const baseUrl=`http://localhost:${PORT}`
const getAllCourses = async (user) => {
    const coursesData = (await axios.get(`${baseUrl}/courses`)).data
    return coursesData
}
const getMyCourses = async () => {
    const token = JSON.parse(window.localStorage.getItem('OpenKnowUser')).accessToken
    const myCourses = (await axios.get(`${baseUrl}/courses/my`,{
        headers:{
            Authorization:`Bearer ${token}`
        }
    })).data
    return myCourses
}

export default {getAllCourses,getMyCourses}