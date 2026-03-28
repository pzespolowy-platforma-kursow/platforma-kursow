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
const getCourseApplications = async () => {
    const token = JSON.parse(window.localStorage.getItem('OpenKnowUser')).accessToken
    const applications = (await axios.get(`${baseUrl}/courses/applications`,{
        headers:{
            Authorization:`Bearer ${token}`
        }
    })).data
    return applications
}
const acceptCourseApplication = async (applicationId) => {
    const token = JSON.parse(window.localStorage.getItem('OpenKnowUser')).accessToken
    const result = (await axios.post(`${baseUrl}/courses/applications/${applicationId}/accept`,null,{
        headers:{
            Authorization:`Bearer ${token}`
        }
    })).data
    return result
}
const rejectCourseApplication = async (applicationId) => {
    const token = JSON.parse(window.localStorage.getItem('OpenKnowUser')).accessToken
    const result = (await axios.post(`${baseUrl}/courses/applications/${applicationId}/reject`,null,{
        headers:{
            Authorization:`Bearer ${token}`
        }
    })).data
    return result
}
const getMaterials = async (courseId) => {
  const token = JSON.parse(window.localStorage.getItem("OpenKnowUser"))?.accessToken

  const response = await axios.get(`${baseUrl}/courses/${courseId}/materials`, {
    headers: token
      ? { Authorization: `Bearer ${token}` }
      : {},
  })

  return response.data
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
const applyToPartialCourse = async (id) => {
    const token = JSON.parse(window.localStorage.getItem('OpenKnowUser')).accessToken
    const applicationData = (await axios.post(`${baseUrl}/courses/${id}/apply`,null,{
        headers:{
            Authorization:`Bearer ${token}`
        }
    })).data
    return applicationData
}
const leaveCourse = async (id) => {
    const token = JSON.parse(window.localStorage.getItem('OpenKnowUser')).accessToken
    const resultData = (await axios.post(`${baseUrl}/courses/${id}/unenroll`,null,{
        headers:{
            Authorization:`Bearer ${token}`
        }
    })).data
    return resultData
}
const getCourseDescription = async (id) =>{
    const resultData = (await axios.get(`${baseUrl}/courses/${id}/description`)).data
    return resultData
}
export default {
    getAllCourses,
    getMyCourses,
    getCourseApplications,
    acceptCourseApplication,
    rejectCourseApplication,
    getActiveCourses,
    createCourse,
    createCourseContent,
    enrollToCourse,
    applyToPartialCourse,
    leaveCourse,
    getCourseDescription,
    getMaterials
}