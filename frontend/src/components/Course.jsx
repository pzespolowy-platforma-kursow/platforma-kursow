import { Link } from "react-router-dom"
import StarRating from "./atoms/StarRating"
const Course = ({course}) => { 
    if (course==null) return null
    return(<>
    {/* blue boxes variant
    <article key={course.id} className="flex max-w-xl flex-col items-start bg-open-know-secondary py-4 px-2 rounded-md justify-between"> */}
    <article key={course.id} className="flex max-w-xl flex-col items-start justify-between"> 
            <div className="flex items-center gap-x-4 text-xs">
                    <time dateTime={course.datetime} className="text-black">
                    {course.created_at}
                    </time>
                    <Link
                    to={course.category ? course.category.href :null}
                    className="relative z-10 rounded-full bg-open-know-tertiary px-3 py-1.5 font-medium text-black hover:bg-open-know-secondary hover:text-white"
                    >
                    {course.access}
                    </Link>
                    
                </div>
                <div className="group relative grow">
                    <h3 className="mt-3 text-lg/6 font-semibold text-black group-hover:text-open-know-secondary">
                    <Link to={`course/${course.id}`}>
                        <span className="absolute inset-0" />
                        {course.name}
                    </Link>
                    </h3>
                    <p className="mt-5 line-clamp-3 text-sm/6 text-black">{course.shortDescription ? course.shortDescription : (course.description ? course.description : null)}</p>
                    {course.tags && course.tags.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-x-2 gap-y-1">
                            {course.tags.map((tag, i) => (
                                <span key={i} className="text-xs font-medium text-open-know-secondary">{tag}</span>
                            ))}
                        </div>
                    )}
                    <div className="mt-2">
                        <StarRating avgRating={course.avgRating} ratingCount={course.ratingCount} />
                    </div>
                </div>
                <div className="relative mt-8 flex items-center gap-x-4 justify-self-end">
                    {
                        //<img alt="" src={course.author.imageUrl ? course.author.imageUrl :null } className="size-10 rounded-full bg-gray-800" />
                    }
                    <div className="text-sm/6">
                    <p className="font-semibold text-black">
                        <Link to={course.author.href ? course.author.href : null}>
                        <span className="absolute inset-0" />
                        {course.author}
                        </Link>
                    </p>
                    <p className="text-gray-400">{course.author.role ? course.author.role :null}</p>
                    </div>
            </div>
    </article>    
   </> )
}

export default Course