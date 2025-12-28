import { createSlice } from "@reduxjs/toolkit";

const newCourseSlice = createSlice({
    name:'newCourse',
    initialState:null,
    reducers:{
        setCourse(state,action){
            return action.payload
        },
        addPage(state,action){
           
            return {...state,pages:[...state.pages,action.payload]}
             
        },
        updatePage(state,action){
            return {...state,pages:[...state.pages.map(p=>p.id!=action.payload.id?p:action.payload),]}
        },
        removePage(state,action){
            return {...state,pages:state.pages.filter(p=>p.id!=action.payload.id)}
        },

        removeCourse(state,action){
            return null
        },
        
    }
})

export const {setCourse,addPage,updatePage,removePage,removeCourse} = newCourseSlice.actions
export const setNewCourse = (newCourse) =>{
    return (dispatch) => {
        dispatch(setCourse(newCourse))
    }
}

export const addCoursePage = (course) => {
    return dispatch => {
        dispatch(addPage(course))
    }
}

export const deleteCourse = () => {
    return dispatch => {
        dispatch(removeCourse())
    }
}
export const updateCoursePage = (page) =>{
    return dispatch =>{
        dispatch(updatePage(page))
    }
}

export default newCourseSlice.reducer