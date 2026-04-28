import { configureStore } from '@reduxjs/toolkit'
import notificationReducer from './reducers/notificationReducer'
import errorMessageReducer from './reducers/errorMessageReducer'
import coursesReducer from './reducers/coursesReducer'
import userReducer from './reducers/userReducer'
import draftCourseReducer from './reducers/draftCourseReducer'
import draftMaterialReducer from './reducers/draftMaterial'
import draftPage from './reducers/draftPage'
const store = configureStore({
    reducer: {
        notification: notificationReducer,
        errorMessage: errorMessageReducer,
        user: userReducer,
        courses: coursesReducer,
        draftCourse:draftCourseReducer,
        draftMaterial:draftMaterialReducer,
        draftPage:draftPage
    },
})

export default store
