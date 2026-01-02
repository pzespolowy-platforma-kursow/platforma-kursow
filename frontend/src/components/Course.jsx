import { Link } from "react-router-dom"
const Course = ({course}) => {
    if (course==null) return null
    return(<>
    {/* blue boxes variant
    <article key={course.id} className="flex max-w-xl flex-col items-start bg-open-know-secondary py-4 px-2 rounded-md justify-between"> */}
    <article key={course.id} className="flex max-w-xl flex-col items-start justify-between"> 
            <div className="flex items-center gap-x-4 text-xs">
                    <time dateTime={course.datetime} className="text-black">
                    {course.date}
                    </time>
                    <span className="font-medium">{course.tags[0]}</span>
                    <Link
                    to={course.category.href}
                    className="relative z-10 rounded-full bg-open-know-tertiary px-3 py-1.5 font-medium text-black hover:bg-open-know-secondary hover:text-white"
                    >
                    {course.category.title}
                    </Link>
                    
                </div>
                <div className="group relative grow">
                    <h3 className="mt-3 text-lg/6 font-semibold text-black group-hover:text-open-know-secondary">
                    <Link to={course.href}>
                        <span className="absolute inset-0" />
                        {course.title}
                    </Link>
                    </h3>
                    <p className="mt-5 line-clamp-3 text-sm/6 text-black">{course.description}</p>
                </div>
                <div className="relative mt-8 flex items-center gap-x-4 justify-self-end">
                    <img alt="" src={course.author.imageUrl} className="size-10 rounded-full bg-gray-800" />
                    <div className="text-sm/6">
                    <p className="font-semibold text-black">
                        <Link to={course.author.href}>
                        <span className="absolute inset-0" />
                        {course.author.name}
                        </Link>
                    </p>
                    <p className="text-gray-400">{course.author.role}</p>
                    </div>
            </div>
    </article>    
   </> )
}

export default Course