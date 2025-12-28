import { configureStore } from '@reduxjs/toolkit'
import notificationReducer from './reducers/notificationReducer'
import errorMessageReducer from './reducers/errorMessageReducer'
import coursesReducer from './reducers/coursesReducer'
import userReducer from './reducers/userReducer'
import newCourseReducer from './reducers/newCourseReducer'
const store = configureStore({
    reducer: {
        notification: notificationReducer,
        errorMessage: errorMessageReducer,
        user: userReducer,
        courses: coursesReducer,
        newCourse:newCourseReducer,
    },
})

export default store
