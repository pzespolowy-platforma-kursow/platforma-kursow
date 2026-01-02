import { createSlice } from "@reduxjs/toolkit";

const coursesSlice = createSlice({
    name:'courses',
    initialState:[],
    reducers:{
        setCourses(state,action){
            return action.payload
        },
        addCourse(state,action){
            state.push(action.payload)
            return state
             
        },
        removeCourse(state,action){
            return state.filter(course=>course!==action.payload)
        },
        setCourse(state,action){
            return state.map(
                course=>course.id===action.payload.id? 
                action.payload:
                course
            )
        }
    }
})

export const {setCourses,addCourse,removeCourse,setCourse} = coursesSlice.actions
export const setNewCourses = (newCourses) =>{
    return (dispatch) => {
        dispatch(setCourses(newCourses))
    }
}

export const addNewCourse = (course) => {
    return dispatch => {
        dispatch(addCourse(course))
    }
}

export const deleteCourse = (course) => {
    return dispatch => {
        dispatch(removeCourse(course))
    }
}
export const updateCourse = (course) => {
    return dispatch => {
        dispatch(setCourse(course))
    }
}

export default coursesSlice.reducer