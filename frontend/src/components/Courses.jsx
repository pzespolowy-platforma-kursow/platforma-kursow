import { useSelector } from "react-redux"
import Course from "./Course"
import { Link } from 'react-router-dom'
import { useState } from "react"
import { useNavigate } from 'react-router-dom'

const Courses = () => {
  const courses = useSelector(state=>state.courses)
  const [filter,setFilter] =useState('')
  const navigate = useNavigate()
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
                <button
                  type="button"
                  className="ml-3 bg-open-know-primary text-white rounded-md px-3 py-1.5"
                  onClick={() => navigate('/create-course')}
                >Utwórz kurs</button>
                <button
                  type="button"
                  className="ml-3 bg-open-know-secondary text-white rounded-md px-3 py-1.5"
                  onClick={() => navigate('/dashboard')}
                >Dashboard</button>
                
            </div>
          </div>
        

        </div>
        <div className="mx-auto mt-10 grid max-w-2xl grid-cols-1 gap-x-8 gap-y-16 border-t border-gray-700 pt-10 sm:mt-16 sm:pt-16 lg:mx-0 lg:max-w-none lg:grid-cols-3">
          {courses.filter(course=>course.title.startsWith(filter)).map((course) => (
            <div key={course.id}>
              <Course course={course}/>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Courses
