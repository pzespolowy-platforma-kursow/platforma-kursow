import { configureStore } from '@reduxjs/toolkit'
import notificationReducer from './reducers/notificationReducer'
import errorMessageReducer from './reducers/errorMessageReducer'
import coursesReducer from './reducers/coursesReducer'
import userReducer from './reducers/userReducer'
const store = configureStore({
    reducer: {
        notification: notificationReducer,
        errorMessage: errorMessageReducer,
        user: userReducer,
        courses: coursesReducer,
    },
})

export default store
