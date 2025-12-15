import { createSlice } from "@reduxjs/toolkit";

const newCourseSlice = createSlice({
    name:'newCourse',
    initialState:null,
    reducers:{
        setCourse(state,action){
            return action.payload
        },
        setPage(state,action){
           
            return {...state,pages:[...state.pages,action.payload]}
             
        },
        removePage(state,action){
            return {...state,pages:state.pages.filter(p=>p.id!=action.payload.id)}
        },

        removeCourse(state,action){
            return null
        },
        
    }
})

export const {setCourse,setPage,removePage,removeCourse} = newCourseSlice.actions
export const setNewCourse = (newCourse) =>{
    return (dispatch) => {
        dispatch(setCourse(newCourse))
    }
}

export const setCoursePage = (course) => {
    return dispatch => {
        dispatch(setPage(course))
    }
}

export const deleteCourse = () => {
    return dispatch => {
        dispatch(removeCourse())
    }
}

export default newCourseSlice.reducer