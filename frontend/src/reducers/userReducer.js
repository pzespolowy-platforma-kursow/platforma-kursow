import { createSlice } from '@reduxjs/toolkit'

const userSlice = createSlice({
    name: 'user',
    initialState: null,
    reducers: {
        setUser(state, action) {
            return action.payload
        },
        removeUser(state, action) {
            return null
        },
        setCourses(state,action) {
            return {
                ...state,
                courses:action.payload
            }
        },
        setAuthoredCourses(state,action){
            return {
                ...state,
                authoredCourses: action.payload
            }
        },
        addAuthoredCourse(state,action){
            return{
                ...state,
                authoredCourses:[...state.authoredCourses,action.payload]
            }
        },
        updateAuthoredCourse(state,action) {
            return {
                ...state,
                authoredCourses:state.authoredCourses.map(c=>c.id===action.payload.id ? action.payload : c)
            }
        }
    },
})

export const { 
    setUser, 
    removeUser,
    setCourses,
    setAuthoredCourses,
    addAuthoredCourse,
    updateAuthoredCourse
} = userSlice.actions
export const setNewUser = (user) => {
    return (dispatch) => {
        dispatch(setUser(user))
    }
}

export const deleteUser = () => {
    return (dispatch) => {
        dispatch(removeUser())
    }
}
export const setUserCourses = (courses) => {
    return (dispatch) => {
        dispatch(setCourses(courses))
    }
}
export const setUserAuthoredCourses = (courses) => {
        return (dispatch) =>{
            dispatch(setAuthoredCourses(courses))
        }
}
export const addUserAuthoredCourse = (course) => {
        return dispatch => {
            dispatch(addAuthoredCourse(course))
        }
}
export const updateUserAuthoredCourse = (course) => {
        return dispatch => {
            dispatch(updateUserAuthoredCourse(course))
        }
}
export default userSlice.reducer
