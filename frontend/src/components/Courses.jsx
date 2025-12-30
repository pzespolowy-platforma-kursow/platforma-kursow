const Course = ({ course }) => {
  if (!course) return null

  return (
    <div className="border rounded-lg p-4 shadow-sm bg-white text-black">
      <h3 className="text-xl font-semibold mb-2">
        {course.name}
      </h3>

      <p className="text-sm text-gray-600 mb-1">
        Access: {course.access}
      </p>

      <p className="text-sm text-gray-600 mb-4">
        Author ID: {course.author}
      </p>

      <button className="px-4 py-2 bg-blue-600 text-white rounded">
        Zobacz kurs
      </button>
    </div>
  )
}

export default Course
