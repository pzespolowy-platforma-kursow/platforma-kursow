// src/service/courses.js
import api from "./api";

const getPublicCourses = async () => {
  const res = await api.get("/courses");

  return res.data.map(course => ({
    id: course.id,
    name: course.name,
    access: course.access,
    createdAt: course.created_at,
    authorId: course.author,
  }));
};

const getMyCourses = async () => {
  const res = await api.get("/courses/my");

  return res.data.map(course => ({
    id: course.id,
    name: course.name,
    access: course.access,
    createdAt: course.created_at,
    authorId: course.author,
  }));
};

export default {
  getPublicCourses,
  getMyCourses,
};
