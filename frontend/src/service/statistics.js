import api from '../api';

const getPopularCourses = async () => {
    return (await api.get(`/statistics/popularcourses`)).data
}
const getRevenueDetails = async () => {
    return (await api.get(`/statistics/coursesrevenue`)).data
}
const getCoursesSummary = async () => {
    return (await api.get(`/statistics/coursessummary`)).data
}
export default{
    getPopularCourses,
    getRevenueDetails,
    getCoursesSummary
}