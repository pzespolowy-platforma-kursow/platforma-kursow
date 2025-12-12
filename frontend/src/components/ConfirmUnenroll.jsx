import { useParams, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import coursesService from '../service/courses'

export default function ConfirmUnenroll(){
  const { id } = useParams()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const confirm = async () => {
    setLoading(true)
    setError('')
    try{
      const ok = await coursesService.unenroll(Number(id))
      if (ok) {
        try { window.dispatchEvent(new CustomEvent('enrollment-changed', { detail: { courseId: Number(id), enrolled: false } })); } catch(e){}
        navigate(`/course/${id}`)
      } else {
        setError('Nie udało się wypisać z kursu')
      }
    }catch(err){
      console.error('Unenroll error', err)
      setError('Błąd serwera podczas wypisania')
    } finally { setLoading(false) }
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Potwierdź wypisanie</h1>
      {error && <div className="text-red-600 mb-3">{error}</div>}
      <p className="mb-6">Czy na pewno chcesz wypisać się z tego kursu?</p>
      <div className="flex gap-2">
        <button className="px-4 py-2 bg-gray-200 rounded" onClick={() => navigate(-1)}>Anuluj</button>
        <button className="px-4 py-2 bg-open-know-secondary text-white rounded" disabled={loading} onClick={confirm}>Potwierdzam wypisanie z kursu</button>
      </div>
    </div>
  )
}
