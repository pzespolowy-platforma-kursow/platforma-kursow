import { useParams, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import coursesService from '../service/courses'

export default function ConfirmEnroll(){
  const { id } = useParams()
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(()=>{
    async function load(){
      try{
        const c = await coursesService.getCourseById(id)
        setCourse(c)
      }catch(err){
        console.error('Failed to load course', err)
        setError('Nie można załadować kursu')
      }
    }
    load()
  },[id])

  const confirm = async () => {
    setLoading(true)
    setError('')
    try{
      const ok = await coursesService.enroll(Number(id))
      if (ok) {
        // notify other parts of the app that enrollment changed
        try { window.dispatchEvent(new CustomEvent('enrollment-changed', { detail: { courseId: Number(id), enrolled: true } })); } catch(e){}
        navigate(`/course/${id}`)
      } else {
        setError('Nie udało się zapisać na kurs')
      }
    }catch(err){
      console.error('Enroll error', err)
      setError('Błąd serwera podczas zapisu')
    } finally { setLoading(false) }
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Potwierdź zapis</h1>
      {error && <div className="text-red-600 mb-3">{error}</div>}
      {course ? (
        <div>
          <h2 className="text-xl font-medium">{course.title}</h2>
          <p className="text-sm text-gray-700 mb-4">{course.description}</p>
          <p className="mb-6">Czy na pewno chcesz zapisać się na ten kurs?</p>
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-gray-200 rounded" onClick={() => navigate(-1)}>Anuluj</button>
            <button className="px-4 py-2 bg-open-know-primary text-white rounded" disabled={loading} onClick={confirm}>Potwierdzam zapis na ten kurs</button>
          </div>
        </div>
      ) : (
        <div>Ładowanie kursu...</div>
      )}
    </div>
  )
}
