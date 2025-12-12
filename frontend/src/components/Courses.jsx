import { useSelector } from "react-redux"
import Course from "./Course"
import { Link } from 'react-router-dom'
import { useState } from "react"

const Courses = () => {
  const courses = useSelector(state=>state.courses)
  const [filter,setFilter] =useState('')
  return (
    <div className="py-24 sm:py-16">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto grid lg:grid-cols-2 gap-4">
          <div className="mx-auto max-w-2xl lg:mx-0">
          <h2 className="text-4xl font-semibold tracking-tight text-pretty text-black sm:text-5xl">
            Nasze kursy
         </h2>
          <p className="mt-2 text-lg/8 text-black">
          Rozwijaj się, szukaj inspiracji, twórz!
          </p>
          </div>
          <div className="lg:mx-0 py-6">
            <div className="flex mx-auto justify-center lg:justify-end">
              <input 
                placeholder="Szukaj kursów"
                className="block w-6/10 outline-1 rounded-md outline-white/10 px-3 py-1.5 -outline-offset-1 bg-open-know-tertiary text-gray-700 focus:text-black"
                value={filter}
                onChange={(e)=>setFilter(e.target.value)}
                />
                
            </div>
          </div>
        

        </div>
        <div className="mx-auto mt-10 grid max-w-2xl grid-cols-1 gap-x-8 gap-y-16 border-t border-gray-700 pt-10 sm:mt-16 sm:pt-16 lg:mx-0 lg:max-w-none lg:grid-cols-3">
          {courses.filter(course=>course.title.startsWith(filter)).map((course) => (
            <Link
              key={course.id}
              to={`/course/${course.id}`}
              onClick={(e) => {
                // Prevent navigation when inner buttons are clicked
                const isButton = e.target.closest && e.target.closest('button');
                if (isButton) {
                  e.preventDefault();
                  e.stopPropagation();
                }
              }}
            >
              <Course course={course}/>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Courses
