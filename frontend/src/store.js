import { configureStore } from '@reduxjs/toolkit'
import notificationReducer from './reducers/notificationReducer'
import errorMessageReducer from './reducers/errorMessageReducer'
import coursesReducer from './reducers/coursesReducer'
import userReducer from './reducers/userReducer'
import draftCourseReducer from './reducers/draftCourseReducer'
import draftMaterialReducer from './reducers/draftMaterial'
const store = configureStore({
    reducer: {
        notification: notificationReducer,
        errorMessage: errorMessageReducer,
        user: userReducer,
        courses: coursesReducer,
        draftCourse:draftCourseReducer,
        draftMaterial:draftMaterialReducer
    },
})

export default store
