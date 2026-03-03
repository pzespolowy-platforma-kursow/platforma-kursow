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
        }
    },
})

export const { setUser, removeUser,setCourses } = userSlice.actions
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
export default userSlice.reducer
