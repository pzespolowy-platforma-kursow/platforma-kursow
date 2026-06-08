import axios from "axios"
import {courses} from "../data"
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

const getAllCourses = async (user) => {
    const coursesData = (await axios.get(`${baseUrl}/courses`)).data
    return coursesData
}
const getActiveCourses = async () => {
    const myCourses = (await axios.get(`${baseUrl}/courses/my`, getAuthConfig(true))).data
    return myCourses
}

const getMyCourses = async () => {
    const activeCourses = (await axios.get(`${baseUrl}/courses/authored`, getAuthConfig(true))).data
    return activeCourses
}
const getCourseApplications = async () => {
    const applications = (await axios.get(`${baseUrl}/courses/applications`, getAuthConfig(true))).data
    return applications
}
const acceptCourseApplication = async (applicationId) => {
    const result = (await axios.post(`${baseUrl}/courses/applications/${applicationId}/accept`,null, getAuthConfig(true))).data
    return result
}
const rejectCourseApplication = async (applicationId) => {
    const result = (await axios.post(`${baseUrl}/courses/applications/${applicationId}/reject`,null, getAuthConfig(true))).data
    return result
}
const getMaterials = async (courseId) => {
  const response = await axios.get(`${baseUrl}/courses/${courseId}/materials`, getAuthConfig())

  return response.data
}
const getMaterialPage = async (courseId, materialId, page = 1) => {
    const response = await axios.get(`${baseUrl}/courses/${courseId}/materials/${materialId}/page/${page}`, getAuthConfig())
    return response.data
}
const viewMaterialPage = async (courseId, materialId, page) => {
    const authConfig = getAuthConfig()

    if (!authConfig?.headers?.Authorization) {
        return null
    }

    const response = await axios.post(`${baseUrl}/courses/${courseId}/materials/${materialId}/page/${page}/view`, null, authConfig)
    return response.data
}
const createCourse = async (course) => {
    const createdCourse = (await axios.post(`${baseUrl}/courses`,course, getAuthConfig(true))).data
    return createdCourse
}
const createCourseContent = async (content,id) => {
    const createdContent = (await axios.post(`${baseUrl}/courses/${id}/content`,content, getAuthConfig(true))).data
    return createdContent
}
const enrollToCourse = async (id, inviteCode) => {
    const body = inviteCode ? { code: inviteCode } : null
    const enrollmentData = (await axios.post(`${baseUrl}/courses/${id}/enroll`, body, getAuthConfig(true))).data
    return enrollmentData
}
const applyToPartialCourse = async (id) => {
    const applicationData = (await axios.post(`${baseUrl}/courses/${id}/apply`,null, getAuthConfig(true))).data
    return applicationData
}
const leaveCourse = async (id) => {
    const resultData = (await axios.post(`${baseUrl}/courses/${id}/unenroll`,null, getAuthConfig(true))).data
    return resultData
}
const getCourseDescription = async (id, inviteCode) =>{
    const params = inviteCode ? { code: inviteCode } : {}
    const resultData = (await axios.get(`${baseUrl}/courses/${id}/description`, { ...getAuthConfig(), params })).data
    return resultData
}
const getCourseIdFromInvite = async (code) => {
    const result = (await axios.get(`${baseUrl}/invite/code/${code}/course_id`)).data
    return result
}
const getMyInvites = async () => {
    const result = (await axios.get(`${baseUrl}/invite/by_me`, getAuthConfig(true))).data
    return result
}
const createInvite = async (dto) => {
    const result = (await axios.post(`${baseUrl}/invite`, dto, getAuthConfig(true))).data
    return result
}
const deleteInvite = async (inviteId) => {
    await axios.delete(`${baseUrl}/invite/${inviteId}`, getAuthConfig(true))
}
const updateCourseDescription = async (description,id) => {
    const result = (await axios.post(`${baseUrl}/courses/${id}/description`,{description},getAuthConfig(true))).data
    return result
}
const rateCourse = async (id, rating) => {
    const result = (await axios.post(`${baseUrl}/courses/${id}/rate`, { rating }, getAuthConfig(true))).data
    return result
}
const getReviews = async (id) => {
    const result = (await axios.get(`${baseUrl}/courses/${id}/reviews`)).data
    return result
}
const addReview = async (id, content) => {
    const result = (await axios.post(`${baseUrl}/courses/${id}/review`, { content }, getAuthConfig(true))).data
    return result
}
const createMaterialPage = async (content, courseId,materialId) => {
    const result = (await axios.post(`${baseUrl}/courses/${courseId}/materials/${materialId}/pages`,{content},getAuthConfig(true)))
    return result
}
const getQuizForAdmin = async (materialId, pageNumber = 1) => {
    const result = (await axios.get(`${baseUrl}/quiz/${materialId}/${pageNumber}/admin`, getAuthConfig(true))).data
    return result
}

const getQuizForUser = async (materialId, pageNumber = 1) => {
    const result = (await axios.get(`${baseUrl}/quiz/${materialId}/${pageNumber}`, getAuthConfig(true))).data
    return result
}

const createQuiz = async (materialId, pageNumber = 1, quizData) => {
    const result = (await axios.post(`${baseUrl}/quiz/${materialId}`, quizData, getAuthConfig(true))).data
    return result
}

const updateQuiz = async (materialId, pageNumber = 1, quizData) => {
    const result = (await axios.patch(`${baseUrl}/quiz/${materialId}/${pageNumber}`, quizData, getAuthConfig(true))).data
    return result
}

const deleteQuiz = async (materialId, pageNumber = 1) => {
    await axios.delete(`${baseUrl}/quiz/${materialId}/${pageNumber}`, getAuthConfig(true))
}

const getCertificate = async (courseId) => {
    const result = (await axios.get(`${baseUrl}/certificate/course/${courseId}`, getAuthConfig(true))).data
    return result
}

const submitAttachment = async (courseId, materialId, page, file) => {
    const formData = new FormData()
    formData.append('file', file)
    const config = getAuthConfig(true)
    const result = (await axios.post(
        `${baseUrl}/courses/${courseId}/materials/${materialId}/pages/${page}/submit`,
        formData,
        { ...config, headers: { ...config.headers, 'Content-Type': 'multipart/form-data' } }
    )).data
    return result
}

const createBookmark = async (pageId, note) => {
    const result = (await axios.post(`${baseUrl}/courses/bookmarks`, { pageId, note }, getAuthConfig(true)))
    return result
}

const removeBookmark = async (pageId) => {
    const result = (await axios.delete(`${baseUrl}/courses/bookmarks`, { ...getAuthConfig(true), data: { pageId } }))
    return result
}

const getBookmarksForMaterial = async (materialId) => {
    const result = (await axios.get(`${baseUrl}/courses/bookmarks/${materialId}`, getAuthConfig(true))).data
    return result
}

const saveCourse = async (courseId, type) => {
    const result = (await axios.post(`${baseUrl}/courses/${courseId}/save`, { type }, getAuthConfig(true))).data
    return result
}

const unsaveCourse = async (courseId) => {
    const result = (await axios.delete(`${baseUrl}/courses/${courseId}/save`, getAuthConfig(true))).data
    return result
}

const getSavedCourses = async () => {
    const result = (await axios.get(`${baseUrl}/courses/saved`, getAuthConfig(true))).data
    return result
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
    getMaterials,
    getMaterialPage,
    viewMaterialPage,
    updateCourseDescription,
    createMaterialPage,
    getCourseIdFromInvite,
    getMyInvites,
    createInvite,
    deleteInvite,
    rateCourse,
    getReviews,
    addReview,
    getCertificate,
    submitAttachment,
    getQuizForAdmin,
    getQuizForUser,
    createQuiz,
    updateQuiz,
    deleteQuiz,
    createBookmark,
    removeBookmark,
    getBookmarksForMaterial,
    saveCourse,
    unsaveCourse,
    getSavedCourses,
}
