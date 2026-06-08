import { createSlice } from "@reduxjs/toolkit";

const initialCourse = {
    name:'',
    access:'public',
    tags:'',
    tokens: 0
}
const newCourseSlice = createSlice({
    name:'draftCourse',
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
        addDescription(state,action){
            return{
                ...state,
                description:action.payload
            }
        },
        setCourseName(state,action){
            return {
                ...state,
                name:action.payload
            }
        },
        setCourseTags(state,action) {
            return {
                ...state,
                tags: action.payload
            }
        },
        setCourseTokens(state, action) {
            return {
                ...state,
                tokens: action.payload
            }
        },
        setCourseAccess(state,action){
            return {
                ...state,
                access:action.payload
            }
        }
    }
})

export const {
    setCourse,
    addPage,
    updatePage,
    removePage,
    removeCourse,
    addDescription,
    setCourseName,
    setCourseAccess,
    setCourseTags,
    setCourseTokens
} = newCourseSlice.actions
export const setDraftCourse = (newCourse) =>{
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
export const addCourseDescription = (desc) => {
    return dispatch => {
        dispatch(addDescription(desc))
    }
}
export const setDraftCourseName = (name) => {
    return dispatch => {
        dispatch(setCourseName(name))
    }
}
export const setDraftCourseAccess = (access) => {
    return dispatch => {
        dispatch(setCourseAccess(access))
    }
}
export const setDraftCourseTags = (tags) => {
    return dispatch => {
        dispatch(setCourseTags(tags))
    }
}
export const setDraftCourseTokens = (tokens) => {
    return dispatch => {
        dispatch(setCourseTokens(tokens))
    }
}
export const initDraftCourse = () =>{
    return dispatch => {
        dispatch(setDraftCourse(initialCourse))
    }
}
export default newCourseSlice.reducer