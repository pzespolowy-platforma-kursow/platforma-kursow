import axios from "axios"
import {courses} from "../data"
const PORT='3000'
const baseUrl=`http://localhost:${PORT}`
const getAllCourses = async (user) => {
    const coursesData = (await axios.get(`${baseUrl}/courses`)).data
    return coursesData
}
const getActiveCourses = async () => {
    const token = JSON.parse(window.localStorage.getItem('OpenKnowUser')).accessToken
    const myCourses = (await axios.get(`${baseUrl}/courses/my`,{
        headers:{
            Authorization:`Bearer ${token}`
        }
    })).data
    return myCourses
}

const getMyCourses = async () => {
    const token = JSON.parse(window.localStorage.getItem('OpenKnowUser')).accessToken
    const activeCourses = (await axios.get(`${baseUrl}/courses/authored`,{
        headers:{
            Authorization:`Bearer ${token}`
        }
    })).data
    return activeCourses
}
const createCourse = async (course) => {
    const token = JSON.parse(window.localStorage.getItem('OpenKnowUser')).accessToken
    const createdCourse = (await axios.post(`${baseUrl}/courses`,course,{
        headers:{
            Authorization:`Bearer ${token}`
        }
    })).data
    return createdCourse
}
const createCourseContent = async (content,id) => {
    const token = JSON.parse(window.localStorage.getItem('OpenKnowUser')).accessToken
    const createdContent = (await axios.post(`${baseUrl}/courses/${id}/content`,content,{
        headers:{
            Authorization:`Bearer ${token}`
        }
    })).data
    return createdContent
}
const enrollToCourse = async (id) => {
    const token = JSON.parse(window.localStorage.getItem('OpenKnowUser')).accessToken
    const enrollmentData = (await axios.post(`${baseUrl}/courses/${id}/enroll`,null,{
        headers:{
            Authorization:`Bearer ${token}`
        }
    })).data
    return enrollmentData
}
export default {getAllCourses,getMyCourses,getActiveCourses,createCourse,createCourseContent,enrollToCourse}