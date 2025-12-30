// src/components/Course.jsx
        console.log("COURSES FROM REDUX:");
const Course = ({ course }) => {
    if (!course) return null;
    const courses = useSelector(state => state.courses);

    console.log("COURSES FROM REDUX:", courses);
        console.log("COURSES FROM REDUX:");

    return (
        <article className="flex max-w-xl flex-col justify-between border border-gray-300 rounded-md p-4">

            <div className="flex items-center gap-x-4 text-xs text-gray-600">
                <time dateTime={course.createdAt}>
                    {new Date(course.createdAt).toLocaleDateString()}
                </time>

                <span className="rounded-full bg-open-know-tertiary px-3 py-1 font-medium">
                    {course.access}
                </span>
            </div>

            <div className="mt-3">
                <h3 className="text-lg font-semibold text-black">
                    {course.name}
                </h3>

                <p className="mt-2 text-sm text-gray-700">
                    Publiczny kurs dostępny dla wszystkich użytkowników.
                </p>
            </div>

            <div className="mt-4 text-sm text-gray-500">
                Autor ID: {course.authorId}
            </div>

        </article>
    );
};

export default Course;
