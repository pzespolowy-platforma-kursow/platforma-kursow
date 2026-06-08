import { AcademicCapIcon,CircleStackIcon,ChartBarIcon,TrashIcon,PencilIcon, ClipboardDocumentListIcon, InboxIcon, KeyIcon, HeartIcon, ClockIcon } from "@heroicons/react/24/outline";
import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import  PrimaryButton from "./PrimaryButton";
import { PrimaryButtonSubmit } from "./PrimaryButton";
import { Route,Navigate,Routes,Link,useLocation} from "react-router-dom";
import { NewCourseDescriptionForm, NewCourseForm, NewMaterial } from "./NewCourseForm";
import { CourseEditForm, EditDescription, EditGeneral, EditMaterial,NewMaterialChapterForm,NewMaterialForm} from "./CourseEditForm";
import { EditQuizForm } from "./Quiz/EditQuizForm";
import coursesService from '../service/courses'
import Inbox from './Inbox'
import { setNewUser, setUserCourses, setUserAuthoredCourses } from "../reducers/userReducer";
import { initDraftCourse } from "../reducers/draftCourseReducer";
import usersService from '../service/users'
import { UserStatistics } from "./UserStatistics";
const coursesTableHeaders = ['Nazwa kursu','Data utworzenia','Dostęp','Liczba uczestników']
const MyCourses = () =>{
    const user = useSelector(state=>state.user)
    const dispatch = useDispatch()
    useEffect(()=>{
        async function getMyCourses(){
            const myCourses  = await coursesService.getMyCourses()
            console.log(myCourses)
            dispatch(setUserAuthoredCourses(myCourses))
        }
        getMyCourses()
        
        
    },[])
    if(!user.authoredCourses)
        return null
    return (
        <div>
           
        <div>
            <div>
            <h2 className="font-medium text-gray-700">Moje kursy</h2>
            <div className="grid grid-cols-2  my-8">
                <div>
                <input 
                placeholder="Szukaj"
                className="block w-6/10 outline-1 rounded-md outline-white/10 
                px-3 py-1.5 -outline-offset-1 bg-open-know-tertiary
                text-gray-700 focus:text-black"/>

                </div>
                <div className="px-5 flex justify-end">
                    <PrimaryButton ariaCurent={undefined} 
                        clickHandler = {()=>dispatch(initDraftCourse())} 
                        href='/dashboard/mycourses/new'>Utwórz kurs</PrimaryButton>
                </div>
            </div>

            <div className="my-8 ">
            <table className="w-10/10">
                <tbody>
                <tr >
                {
                    coursesTableHeaders.map(header=>
                        <th 
                            key={header}
                            className="bg-open-know-secondary outline outline-open-know-secondary text-white px-2.5 py-2 "
                        >
                            
                            {header}
                        </th>
                    )
                    
                }
                </tr>
                {
                    user.authoredCourses.map(course=>
                        <tr key={course.id}>
                            <td className="px-2.5 py-2  outline outline-open-know-tertiary">{course.name}</td>
                            <td className="px-2.5 py-2  outline outline-open-know-tertiary">{course.created_at}</td>
                            <td className="px-2.5 py-2  outline outline-open-know-tertiary">{course.access}</td>
                            <td className="px-2.5 py-2  outline outline-open-know-tertiary">{course.membersCount? course.membersCount : 0 }</td>
                            <td className="px-2.5 py-2  ">
                                <div className="grid grid-cols-2 gap-x-2">
                                <button title="Usuń"><TrashIcon className="rounded-md h-6 w-6 text-gray-500 hover:text-red-400 " /></button>
                                <Link to={`${course.id}/edit`} title="Edytuj"><PencilIcon className="rounded-md h-6 w-6 text-gray-500 hover:text-open-know-primary " /></Link>
                                </div>                                                                      
                            </td>
                        </tr>
                    )
                }
                </tbody>
            </table>
            </div>
            </div>
        </div>
        </div>
    )
}

const ActiveCourseBlock = ({ course, savedType, onSave, onUnsave }) => {
    const [downloading, setDownloading] = useState(false)
    const [busy, setBusy] = useState(false)
    const completed = course.percentage === 100

    const handleDownloadCertificate = async () => {
        setDownloading(true)
        try {
            const pdfUrl = await coursesService.getCertificate(course.id)
            window.open(pdfUrl, '_blank')
        } catch (err) {
            console.error('Certificate generation failed', err)
        } finally {
            setDownloading(false)
        }
    }

    const handleSave = async (type) => {
        if (busy) return
        setBusy(true)
        try {
            if (savedType === type) {
                await onUnsave(course.id)
            } else {
                await onSave(course.id, type)
            }
        } finally {
            setBusy(false)
        }
    }

    return (
        <div className="">
            <div className="h-full flex flex-col bg-open-know-secondary text-white px-3 py-6 rounded-md font-medium" >
                <div className="flex items-start justify-between mb-2">
                    <span className="flex-1 text-center">{course.name}</span>
                    <div className="flex gap-x-1 ml-2 shrink-0">
                        <button
                            type="button"
                            title="Ulubione"
                            disabled={busy}
                            onClick={() => handleSave('FAVORITE')}
                            className={`rounded p-0.5 ${savedType === 'FAVORITE' ? 'text-red-300' : 'text-white/50 hover:text-white'}`}
                        >
                            <HeartIcon className="h-4 w-4" />
                        </button>
                        <button
                            type="button"
                            title="Na później"
                            disabled={busy}
                            onClick={() => handleSave('WATCH_LATER')}
                            className={`rounded p-0.5 ${savedType === 'WATCH_LATER' ? 'text-yellow-300' : 'text-white/50 hover:text-white'}`}
                        >
                            <ClockIcon className="h-4 w-4" />
                        </button>
                    </div>
                </div>
                <div className="mt-auto">
                    <hr className="my-4"/>
                    <div className="my-2.5 text-center">Ukończono: {course.percentage} %</div>
                    <div className="my-2.5 text-center">Liczba punktów: 15</div>
                    <div className="flex justify-center"><PrimaryButton href={`/course/${course.id}/materials`}>Kontynuuj naukę</PrimaryButton></div>
                    {completed && (
                        <div className="flex justify-center mt-3">
                            <button
                                type="button"
                                onClick={handleDownloadCertificate}
                                disabled={downloading}
                                className="rounded-md bg-white text-open-know-secondary px-4 py-2 text-sm font-semibold disabled:opacity-60"
                            >
                                {downloading ? 'Generowanie...' : 'Pobierz certyfikat'}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
const ActiveCourses = (props) => {
    const user = useSelector(state=>state.user)
    const dispatch = useDispatch()
    const [showTokensModal, setShowTokensModal] = useState(false)
    const [busyPurchase, setBusyPurchase] = useState(false)
    const [savedMap, setSavedMap] = useState({})
    const tokenOptions = [
        { amount: 20, price: 10 },
        { amount: 50, price: 20 },
        { amount: 100, price: 38 },
    ]
    const getTokensCount = () => user?.user?.tokens ?? user?.tokens ?? 0
    const handleBuy = async (amount) => {
        setBusyPurchase(true)
        try {
            const result = await usersService.addTokens(amount)
            const newTokens = typeof result?.tokens === 'number'
                ? result.tokens
                : (user?.user?.tokens ?? user?.tokens ?? 0) + amount
            let updated
            if (user?.user) {
                updated = { ...user, user: { ...user.user, tokens: newTokens } }
            } else {
                updated = { ...user, tokens: newTokens }
            }
            dispatch(setNewUser(updated))
            window.localStorage.setItem('OpenKnowUser', JSON.stringify(updated))
            setShowTokensModal(false)
        } catch (err) {
            console.error('Purchase failed', err)
        } finally {
            setBusyPurchase(false)
        }
    }
    useEffect(()=>{
        async function getActiveCourses(){
            const [myCourses, savedData] = await Promise.all([
                coursesService.getActiveCourses(),
                coursesService.getSavedCourses().catch(() => []),
            ])
            dispatch(setUserCourses(myCourses))
            const map = {}
            savedData.forEach(s => { map[s.id] = s.savedType })
            setSavedMap(map)
        }
        getActiveCourses()
    },[])

    const handleSaveCourse = async (courseId, type) => {
        await coursesService.saveCourse(courseId, type)
        setSavedMap(prev => ({ ...prev, [courseId]: type }))
    }

    const handleUnsaveCourse = async (courseId) => {
        await coursesService.unsaveCourse(courseId)
        setSavedMap(prev => { const next = { ...prev }; delete next[courseId]; return next })
    }
    if(!user.courses)
        return null
    return (
        <div className="text-gray-700">
            <div className="flex justify-end items-center gap-x-3 mb-4">
                <div className="text-sm text-gray-600">Tokeny: <span className="font-bold text-open-know-primary">{getTokensCount()}</span></div>
                <button
                    onClick={() => setShowTokensModal(true)}
                    className="rounded-md bg-open-know-primary px-3 py-1 text-sm font-medium text-white"
                >
                    Kup tokeny
                </button>
            </div>
            {showTokensModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="absolute inset-0 bg-black opacity-40" onClick={() => setShowTokensModal(false)} />
                    <div className="bg-white rounded-md p-6 z-10 w-96">
                        <h3 className="text-lg font-medium mb-4">Kup tokeny</h3>
                        <table className="w-full mb-4">
                            <tbody>
                                {tokenOptions.map(opt => (
                                    <tr key={opt.amount} className="border-b">
                                        <td className="py-3">{opt.amount} tokenów</td>
                                        <td className="py-3 text-right">
                                            <button
                                                onClick={() => handleBuy(opt.amount)}
                                                disabled={busyPurchase}
                                                className="rounded-md bg-open-know-primary px-3 py-1 text-sm font-medium text-white"
                                            >
                                                {opt.price} zł
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div className="flex justify-end">
                            <button onClick={() => setShowTokensModal(false)} className="px-3 py-1 text-sm">Zamknij</button>
                        </div>
                    </div>
                </div>
            )}
            <h1 className="text-xl font-medium">Miło Cię widzieć, {user.user.name}</h1>
            <div className="my-4 text-black ">
                Poświęć dziś chwilę na Twój rozwój!
            </div>
                { user.courses.length>0 ?
                    (
                        <div className="grid gap-4 grid-cols-3 items-stretch my-8 max-h-80 overflow-y-auto">
                            {user.courses.map(course =><ActiveCourseBlock key={course.id} course={course} savedType={savedMap[course.id]} onSave={handleSaveCourse} onUnsave={handleUnsaveCourse} />)}
                        </div>
                    )
                    :
                    (
                        <div className="flex w-full py-10 justify-center">
                        <div className="flex flex-col justify-center gap-y-4 items-center w-max h-[100%] ">
                            <div>Czas rozpocząć swoją przygodę!</div>
                            <div><PrimaryButton href='/'>Odkrywaj nasze kursy</PrimaryButton></div>
                        </div>
                        </div>
                    )
                }
            </div>
           
    )
}

const Statistics = (props) =>{
    //To do
    return <UserStatistics />
}

const InviteManager = () => {
    const user = useSelector(state => state.user)
    const dispatch = useDispatch()
    const authoredCourses = user?.authoredCourses || []
    const [invites, setInvites] = useState([])
    const [creating, setCreating] = useState(false)
    const [copiedCode, setCopiedCode] = useState(null)
    const [form, setForm] = useState({ friendlyName: '', courseId: '', validTo: '', maxUses: 1 })

    useEffect(() => {
        if (!user?.authoredCourses) {
            coursesService.getMyCourses().then(courses => dispatch(setUserAuthoredCourses(courses))).catch(() => {})
        }
        coursesService.getMyInvites().then(setInvites).catch(() => {})
    }, [])

    const handleCreate = async (e) => {
        e.preventDefault()
        try {
            await coursesService.createInvite({
                friendlyName: form.friendlyName,
                courseId: Number(form.courseId),
                validFrom: new Date().toISOString(),
                validTo: new Date(form.validTo).toISOString(),
                maxUses: Number(form.maxUses),
            })
            const updated = await coursesService.getMyInvites()
            setInvites(updated)
            setCreating(false)
            setForm({ friendlyName: '', courseId: '', validTo: '', maxUses: 1 })
        } catch {
            alert('Nie udało się utworzyć zaproszenia')
        }
    }

    const handleCopy = (code) => {
        navigator.clipboard.writeText(`${window.location.origin}/invite/${code}`)
        setCopiedCode(code)
        setTimeout(() => setCopiedCode(null), 2000)
    }

    const handleDelete = async (inviteId) => {
        try {
            await coursesService.deleteInvite(inviteId)
            setInvites(invites.filter(i => i.uniqueId !== inviteId))
        } catch {
            alert('Nie udało się usunąć zaproszenia')
        }
    }

    const hiddenCourses = authoredCourses.filter(c => c.access === 'hidden')

    return (
        <div className="text-gray-700">
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-xl font-medium">Zaproszenia do kursów ukrytych</h1>
                <PrimaryButton clickHandler={() => setCreating(c => !c)}>
                    {creating ? 'Anuluj' : 'Nowe zaproszenie'}
                </PrimaryButton>
            </div>

            {creating && (
                <form onSubmit={handleCreate} className="mb-6 p-4 rounded-md bg-open-know-tertiary flex flex-col gap-y-3">
                    <div>
                        <div className="text-sm font-medium mb-1">Kurs ukryty</div>
                        <select
                            required
                            value={form.courseId}
                            onChange={e => setForm({...form, courseId: e.target.value})}
                            className="block w-full rounded-md px-3 py-2 text-sm outline-2 outline-open-know-tertiary focus:outline-2 focus:outline-open-know-secondary"
                        >
                            <option value="">Wybierz kurs</option>
                            {hiddenCourses.map(c => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                        {hiddenCourses.length === 0 && (
                            <div className="text-xs text-gray-400 mt-1">Nie masz kursów z dostępem „ukryty”.</div>
                        )}
                    </div>
                    <div>
                        <div className="text-sm font-medium mb-1">Nazwa zaproszenia</div>
                        <input
                            required
                            value={form.friendlyName}
                            onChange={e => setForm({...form, friendlyName: e.target.value})}
                            className="block w-full rounded-md px-3 py-1.5 text-sm outline-2 outline-open-know-tertiary focus:outline-2 focus:outline-open-know-secondary"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-x-3">
                        <div>
                            <div className="text-sm font-medium mb-1">Ważne do</div>
                            <input
                                type="date"
                                required
                                value={form.validTo}
                                onChange={e => setForm({...form, validTo: e.target.value})}
                                className="block w-full rounded-md px-3 py-1.5 text-sm outline-2 outline-open-know-tertiary focus:outline-2 focus:outline-open-know-secondary"
                            />
                        </div>
                        <div>
                            <div className="text-sm font-medium mb-1">Maks. użyć</div>
                            <input
                                type="number"
                                min="1"
                                required
                                value={form.maxUses}
                                onChange={e => setForm({...form, maxUses: e.target.value})}
                                className="block w-full rounded-md px-3 py-1.5 text-sm outline-2 outline-open-know-tertiary focus:outline-2 focus:outline-open-know-secondary"
                            />
                        </div>
                    </div>
                    <div className="flex justify-end">
                        <PrimaryButtonSubmit>Utwórz</PrimaryButtonSubmit>
                    </div>
                </form>
            )}

            {invites.length === 0 ? (
                <div className="rounded-md bg-open-know-tertiary px-4 py-3 text-black">
                    Brak zaproszeń. Utwórz zaproszenie dla kursu ukrytego.
                </div>
            ) : (
                <div className="flex flex-col gap-y-2 overflow-y-auto max-h-[60vh]">
                    {invites.map(invite => (
                        <div key={invite.uniqueId} className="rounded-md border border-open-know-tertiary px-4 py-3">
                            <div className="flex justify-between items-start gap-x-4">
                                <div className="flex flex-col gap-y-1 text-sm min-w-0">
                                    <div className="font-semibold">{invite.friendlyName}</div>
                                    <div className="text-gray-400 text-xs">
                                        Kurs ID: {invite.courseId}
                                        &nbsp;·&nbsp;Ważne do: {new Date(invite.validTo).toLocaleDateString()}
                                        &nbsp;·&nbsp;Użycia: {invite.usesCount}/{invite.maxUses}
                                    </div>
                                    <div className="flex items-center gap-x-2 mt-1 flex-wrap">
                                        <span className="text-xs text-gray-400 font-mono break-all">
                                            {window.location.origin}/invite/{invite.code}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => handleCopy(invite.code)}
                                            className="rounded px-2 py-0.5 text-xs bg-open-know-secondary text-white hover:opacity-80 whitespace-nowrap"
                                        >
                                            {copiedCode === invite.code ? 'Skopiowano!' : 'Kopiuj link'}
                                        </button>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => handleDelete(invite.uniqueId)}
                                    title="Usuń"
                                    className="text-gray-400 hover:text-red-400 shrink-0"
                                >
                                    <TrashIcon className="h-5 w-5" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

const Applications = () => {
    const [applications, setApplications] = useState([])
    const [busyId, setBusyId] = useState(null)

    useEffect(() => {
        async function getApplications() {
            const applicationsData = await coursesService.getCourseApplications()
            setApplications(applicationsData)
        }

        getApplications()
    }, [])

    const updateApplicationStatus = (applicationId, status) => {
        setApplications(currentApplications =>
            currentApplications.map(application =>
                application.uniqueId === applicationId
                    ? { ...application, status }
                    : application,
            ),
        )
    }

    const acceptApplicationHandler = async (applicationId) => {
        try {
            setBusyId(applicationId)
            const result = await coursesService.acceptCourseApplication(applicationId)
            if (result?.success) {
                updateApplicationStatus(applicationId, result.status)
            }
        } finally {
            setBusyId(null)
        }
    }

    const rejectApplicationHandler = async (applicationId) => {
        try {
            setBusyId(applicationId)
            const result = await coursesService.rejectCourseApplication(applicationId)
            if (result?.success) {
                updateApplicationStatus(applicationId, result.status)
            }
        } finally {
            setBusyId(null)
        }
    }

    return (
        <div className="text-gray-700">
            <h1 className="text-xl font-medium">Zgłoszenia na moje kursy</h1>
            {applications.length === 0 ? (
                <div className="mt-6 rounded-md bg-open-know-tertiary px-4 py-3 text-black">
                    Brak zgłoszeń.
                </div>
            ) : (
                <div className="mt-6 space-y-4">
                    {applications.map((application) => (
                        <div
                            key={application.uniqueId}
                            className="rounded-md border border-open-know-tertiary px-4 py-4"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <div className="flex min-w-0 flex-1 flex-wrap gap-x-8 gap-y-2 text-sm text-black">
                                    <div>
                                        <span className="font-semibold">Użytkownik: </span>
                                        {application.applicantName}
                                    </div>
                                    <div>
                                        <span className="font-semibold">Kurs: </span>
                                        {application.courseName}
                                    </div>
                                    <div>
                                        <span className="font-semibold">Data zgłoszenia: </span>
                                        {new Date(application.appliedAt).toLocaleString()}
                                    </div>
                                    <div>
                                        <span className="font-semibold">Status: </span>
                                        {application.status === 'accepted' ? 'zaakceptowany' : 'niezaakceptowany'}
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <button
                                        type="button"
                                        onClick={() => acceptApplicationHandler(application.uniqueId)}
                                        disabled={busyId === application.uniqueId}
                                        className="rounded-md bg-open-know-primary px-3 py-2 text-sm font-medium text-white"
                                    >
                                        Zaakceptuj
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => rejectApplicationHandler(application.uniqueId)}
                                        disabled={busyId === application.uniqueId}
                                        className="rounded-md bg-open-know-warn px-3 py-2 text-sm font-medium text-white"
                                    >
                                        Odrzuć
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}


const FavoriteCourses = () => {
    const [savedCourses, setSavedCourses] = useState(null)
    const [activeTab, setActiveTab] = useState('FAVORITE')

    useEffect(() => {
        coursesService.getSavedCourses().then(setSavedCourses).catch(() => setSavedCourses([]))
    }, [])

    const handleUnsave = async (courseId) => {
        try {
            await coursesService.unsaveCourse(courseId)
            setSavedCourses(prev => prev.filter(c => c.id !== courseId))
        } catch {
            // ignore
        }
    }

    if (savedCourses === null) return <div className="px-4 py-4 text-gray-700">Ładowanie...</div>

    const filtered = savedCourses.filter(c => c.savedType === activeTab)

    return (
        <div className="text-gray-700">
            <h1 className="text-xl font-medium mb-4">Ulubione kursy</h1>
            <div className="flex gap-x-2 mb-6">
                <button
                    type="button"
                    onClick={() => setActiveTab('FAVORITE')}
                    className={`rounded-md px-4 py-2 text-sm font-medium ${activeTab === 'FAVORITE' ? 'bg-open-know-primary text-white' : 'bg-open-know-tertiary text-gray-700'}`}
                >
                    ❤️ Ulubione
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('WATCH_LATER')}
                    className={`rounded-md px-4 py-2 text-sm font-medium ${activeTab === 'WATCH_LATER' ? 'bg-open-know-primary text-white' : 'bg-open-know-tertiary text-gray-700'}`}
                >
                    🕐 Na później
                </button>
            </div>
            {filtered.length === 0 ? (
                <div className="rounded-md bg-open-know-tertiary px-4 py-3 text-black">
                    {activeTab === 'FAVORITE' ? 'Brak ulubionych kursów.' : 'Brak kursów oznaczonych jako „Na później".'}
                </div>
            ) : (
                <div className="grid grid-cols-2 gap-4">
                    {filtered.map(course => (
                        <div key={course.id} className="rounded-md border border-open-know-tertiary px-4 py-4 flex items-start justify-between gap-x-4">
                            <div className="flex flex-col gap-y-1 min-w-0">
                                <Link to={`/course/${course.id}/materials`} className="font-medium text-open-know-secondary hover:underline">
                                    {course.name}
                                </Link>
                                {course.shortDescription && (
                                    <p className="text-sm text-gray-600 line-clamp-2">{course.shortDescription}</p>
                                )}
                                <div className="text-xs text-gray-400">Ukończono: {course.percentage}%</div>
                            </div>
                            <button
                                type="button"
                                title="Usuń z listy"
                                onClick={() => handleUnsave(course.id)}
                                className="shrink-0 text-gray-400 hover:text-red-400"
                            >
                                <TrashIcon className="h-4 w-4" />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

const menuItems=[
    ['Aktywne kursy',<AcademicCapIcon className="h-6 w-6 " />,'/dashboard/activecourses'],
    ['Ulubione',<HeartIcon className="h-6 w-6 " />,'/dashboard/favorites'],
    ['Moje kursy',<CircleStackIcon className="h-6 w-6 " />,'/dashboard/mycourses'],
    ['Zgłoszenia na kursy',<ClipboardDocumentListIcon className="h-6 w-6 " />,'/dashboard/applications'],
    ['Skrzynka odbiorcza',<InboxIcon className="h-6 w-6 " />,'/dashboard/inbox'],
    ['Zaproszenia',<KeyIcon className="h-6 w-6 " />,'/dashboard/invites'],
    ['Statystyki',<ChartBarIcon className="h-6 w-6 " />,'/dashboard/statistics'] 
]
const MenuItem = (props) => {
    return(
        <div  className="px-4 py-2">
           <Link
            className="flex gap-x-4 my-1 font-bold"
            to={props.item[2]}
            onClick={props.onClickHandler}
           >
            {props.item[1]}
            {props.item[0]}
            </Link> 
        </div>
    )
}

const UserDashboard = () =>{
    const newCourse = useSelector(state=>state.draftCourse)
    const user = useSelector(state=>state.user)
    const dispatch = useDispatch()
    const [selectedItem,setSelectedItem] = useState(menuItems[0])
    const location = useLocation()
    const activeItem = menuItems.find(i => location.pathname.startsWith(i[2])) ?? selectedItem
    return(
        <div className="flex max-h-80% h-[90vh] py-5 gap-x-2 mx-4 " >
            <div className="w-1/5 h-10/10 outline-2 outline-open-know-tertiary p-4 rounded-md gap-x-4 flex-grow ">
            {
                menuItems.map(i=>(
                    <div key={i[0]} 
                     className={
                            i===activeItem?
                            "text-open-know-secondary underline underline-offset-auto":
                            "text-gray-700"
                        }>
                    <MenuItem 

                        item={i} 
                        onClickHandler={()=>setSelectedItem(i)} 
                    />
                    </div>
                ))
            }
            </div>
            <div className="w-4/5 h-10/10 outline-2 outline-open-know-tertiary p-4 rounded-md gap-x-4 flex-grow">
                <Routes>
                    <Route path='/activecourses' element={<ActiveCourses />} />
                    <Route path='/favorites' element={<FavoriteCourses />} />
                    <Route path='/' element={ <Navigate replace to='/dashboard/activecourses' />} />
                    <Route path='/mycourses'  >
                        <Route path="" element={<MyCourses />} />
                        <Route path="new" >
                            <Route path="" element={<NewCourseForm />} />
                            <Route path="description" element={<NewCourseDescriptionForm/>} />
                        </Route>
                        <Route path=':courseId/edit' >
                            <Route path="" element={<CourseEditForm />}/>
                            <Route path="general" element={<EditGeneral/>}/>
                            <Route path="description" element={<EditDescription/>}/>
                            <Route path="materials" >
                                <Route path=":materialId" >
                                    <Route path=":pageId" element={<EditMaterial/> } />
                                    <Route path="quiz/:pageId" element={<EditQuizForm/>} />
                                    <Route path="quiz" element={<EditQuizForm/>} />
                                    <Route path="new/:pageId" element={<NewMaterial/>} />
                                </Route>
                                <Route path="new" >
                                    <Route path="" element={<NewMaterialForm/>}/>
                                </Route>
                                <Route path="" element={<Navigate to="../" />} />
                            </Route>
                            
                        </Route>
                        
                    </Route>
                    <Route path='/applications' element={<Applications />} />
                    <Route path='/inbox' element={<Inbox />} />
                    <Route path='/invites' element={<InviteManager />} />
                    <Route path='/statistics' element={<Statistics />} />
                </Routes>
            
            </div>
        </div>
    )
}

export default UserDashboard
