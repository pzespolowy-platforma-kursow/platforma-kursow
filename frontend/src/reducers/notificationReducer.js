import { createSlice } from '@reduxjs/toolkit'

const notificationSlice = createSlice({
    name: 'notification',
    initialState: '',
    reducers: {
        setNotification(state, action) {
            return action.payload
        },
        removeNotification() {
            return ''
        },
    },
})

export const { setNotification, removeNotification } = notificationSlice.actions
export const displayNotification = (content, seconds) => {
    return (dispatch) => {
        dispatch(setNotification(content))
        setTimeout(() => dispatch(removeNotification()), seconds * 1000)
    }
}
export default notificationSlice.reducer
