// src/reducers/coursesReducer.js
import { createSlice } from "@reduxjs/toolkit";

const coursesSlice = createSlice({
  name: "courses",
  initialState: [],
  reducers: {
    setCourses(state, action) {
      return action.payload;
    },
    addCourse(state, action) {
      state.push(action.payload);
    },
    updateCourse(state, action) {
      return state.map(course =>
        course.id === action.payload.id ? action.payload : course
      );
    },
    removeCourse(state, action) {
      return state.filter(course => course.id !== action.payload);
    },
  },
});

export const {
  setCourses,
  addCourse,
  updateCourse,
  removeCourse,
} = coursesSlice.actions;

export const setNewCourses = (courses) => dispatch => {
  dispatch(setCourses(courses));
};

export default coursesSlice.reducer;
