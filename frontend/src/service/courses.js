import axios from "axios"
import {courses} from "../data"
const PORT='3000'
const baseUrl=`localhost:${PORT}`
const getAllCourses = async (user) => {
    //docelowo zapytanie chyba do api /user/courses
    // pobieranie 
    //const coursesData = await axios.get(`${baseUrl}/courses`,/*w body pewnie jakiś identyfikator usera i inne paramtery, np. wzorzec filtrujący */)
    return courses
}

export default {getAllCourses}