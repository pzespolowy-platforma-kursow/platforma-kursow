import { createSlice } from '@reduxjs/toolkit'
const initialErrorState = {
    loginError:null,
    generalError:null
}
const errorMessageSlice = createSlice({
    name: 'errorMessage',
    initialState: initialErrorState,
    reducers: {
        setLoginError(state, action) {
            return {
                ...state,
                loginError:action.payload
            }
        },
        removeLoginError(state,action) {
            return {
                ...state,
                loginError:null
            }
        },
        setGeneralError(state,action){
            return {
                ...state,
                generalError:action.payload
            }
        },
        removeGeneralError(state,action){
            return {
                ...state,
                generalError:null
            }
        }
    },
})

export const actions = errorMessageSlice.actions
export const displayLoginError = (content, seconds) => {
    return (dispatch) => {
        dispatch(actions.setLoginError(content))
        setTimeout(() => dispatch(actions.removeLoginError()), seconds * 1000)
    }
}
export const displayGeneralError = (content) => {
    return dispatch => {
        dispatch(actions.setGeneralError(content))
    }
}
export const clearGeneralError = () => {
    return dispatch => {
        dispatch(actions.removeGeneralError())
    }
}
export default errorMessageSlice.reducer
