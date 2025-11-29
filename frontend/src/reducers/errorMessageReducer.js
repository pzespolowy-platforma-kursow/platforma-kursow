import { createSlice } from '@reduxjs/toolkit'

const errorMessageSlice = createSlice({
    name: 'errorMessage',
    initialState: '',
    reducers: {
        setErrorMessage(state, action) {
            return action.payload
        },
        removeErrorMessage() {
            return ''
        },
    },
})

export const { setErrorMessage, removeErrorMessage } = errorMessageSlice.actions
export const displayErrorMessage = (content, seconds) => {
    return (dispatch) => {
        dispatch(setErrorMessage(content))
        setTimeout(() => dispatch(removeErrorMessage()), seconds * 1000)
    }
}
export default errorMessageSlice.reducer
