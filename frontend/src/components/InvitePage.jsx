import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import coursesService from '../service/courses'

const InvitePage = () => {
    const { code } = useParams()
    const navigate = useNavigate()
    const [error, setError] = useState(false)

    useEffect(() => {
        coursesService.getCourseIdFromInvite(code)
            .then(courseId => {
                navigate(`/course/${courseId}?invite=${encodeURIComponent(code)}`, { replace: true })
            })
            .catch(() => {
                setError(true)
            })
    }, [code])

    if (error) {
        return (
            <div className="flex justify-center py-16">
                <div className="text-center">
                    <div className="text-2xl text-open-know-secondary mb-2">Nieprawidłowy link zaproszenia</div>
                    <div className="text-gray-500">Link wygasł lub nie istnieje.</div>
                </div>
            </div>
        )
    }

    return null
}

export default InvitePage
