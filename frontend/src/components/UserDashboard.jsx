import { AcademicCapIcon,CircleStackIcon,ChartBarIcon,TrashIcon,PencilIcon, ClipboardDocumentListIcon } from "@heroicons/react/24/outline";
import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import  PrimaryButton from "./PrimaryButton";
import { Route,Navigate,Routes,Link} from "react-router-dom";
import { NewCourseDescriptionForm, NewCourseForm, NewMaterial } from "./NewCourseForm";
import { CourseEditForm, EditDescription, EditGeneral, EditMaterial,NewMaterialChapterForm,NewMaterialForm} from "./CourseEditForm";
import coursesService from '../service/courses'
import { setNewUser, setUserCourses, setUserAuthoredCourses } from "../reducers/userReducer";
import { initDraftCourse } from "../reducers/draftCourseReducer";
import usersService from '../service/users'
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

const ActiveCourseBlock = (props) => {
    const [downloading, setDownloading] = useState(false)
    const completed = props.course.percentage === 100

    const handleDownloadCertificate = async () => {
        setDownloading(true)
        try {
            const { pdfUrl } = await coursesService.getCertificate(props.course.id)
            window.open(pdfUrl, '_blank')
        } catch (err) {
            console.error('Certificate generation failed', err)
        } finally {
            setDownloading(false)
        }
    }

    return (
        <div className="">
            <div className="h-full flex flex-col bg-open-know-secondary text-white px-3 py-6 rounded-md font-medium" >
                <div className="my-2.5 text-center">{props.course.name}</div>
                <div className="mt-auto">
                    <hr className="my-4"/>
                    <div className="my-2.5 text-center">Ukończono: {props.course.percentage} %</div>
                    <div className="my-2.5 text-center">Liczba punktów: 15</div>
                    <div className="flex justify-center"><PrimaryButton href={`/course/${props.course.id}/materials`}>Kontynuuj naukę</PrimaryButton></div>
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
    useEffect(()=>{
        async function getActiveCourses(){
            const myCourses  = await coursesService.getActiveCourses()
            console.log(myCourses)
            dispatch(setUserCourses(myCourses))
        }
        getActiveCourses()
        
        
    },[])
    if(!user.courses)
        return null
    return (
        <div className="text-gray-700">
            <h1 className="text-xl font-medium">Miło Cię widzieć, {user.user.name}</h1>
            <div className="my-4 text-black ">
                Mogą Cię zainteresować:
            <div className="flex gap-x-2 p-4" >
                
                {
                    
                   (user.courses.map(course =>
                        <div 
                        key={course.id}
                        className="rounded-full bg-open-know-primary text-white px-4 py-2"
                        >
                            {course.name}
                        </div>

                    )
                )
                }
            </div>
            </div>
            <div className="grid gap-4 grid-cols-3 items-stretch my-8 max-h-80 overflow-y-auto">
                {
                    user.courses.map(course =><ActiveCourseBlock key={course.id} course={course} />)
                }
            </div>
           
        </div>
    )
}

const Statistics = (props) =>{
    //To do
    return null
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
            <h1 className="text-xl font-medium">Aplikacje do moich kursów</h1>
            {applications.length === 0 ? (
                <div className="mt-6 rounded-md bg-open-know-tertiary px-4 py-3 text-black">
                    Brak zgłoszeń do Twoich kursów.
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


const menuItems=[
    ['Aktywne kursy',<AcademicCapIcon className="h-6 w-6 " />,'/dashboard/activecourses'],
    ['Moje kursy',<CircleStackIcon className="h-6 w-6 " />,'/dashboard/mycourses'],
    ['Aplikacje do kursów',<ClipboardDocumentListIcon className="h-6 w-6 " />,'/dashboard/applications'],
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
    const [showTokensModal, setShowTokensModal] = useState(false)
    const [busyPurchase, setBusyPurchase] = useState(false)

    const tokenOptions = [
        { amount: 20, price: 10 },
        { amount: 50, price: 20 },
        { amount: 100, price: 38 },
    ]

    const getTokensCount = () => {
        return user?.user?.tokens ?? user?.tokens ?? 0
    }

    const handleBuy = async (amount) => {
        setBusyPurchase(true)
        try {
            const result = await usersService.addTokens(amount)
            // result may contain updated user or tokens
            const stored = JSON.parse(window.localStorage.getItem('OpenKnowUser')) || user
            if (result?.user) {
                const updated = { ...stored, user: result.user }
                dispatch(setNewUser(updated))
                window.localStorage.setItem('OpenKnowUser', JSON.stringify(updated))
            } else if (typeof result?.tokens === 'number') {
                const updated = { ...stored }
                if (updated.user) updated.user.tokens = result.tokens
                else updated.tokens = result.tokens
                dispatch(setNewUser(updated))
                window.localStorage.setItem('OpenKnowUser', JSON.stringify(updated))
            } else {
                // fallback: increment locally
                const updated = { ...stored }
                if (updated.user) updated.user.tokens = (updated.user.tokens ?? 0) + amount
                else updated.tokens = (updated.tokens ?? 0) + amount
                dispatch(setNewUser(updated))
                window.localStorage.setItem('OpenKnowUser', JSON.stringify(updated))
            }
            setShowTokensModal(false)
        } catch (err) {
            console.error('Purchase failed', err)
        } finally {
            setBusyPurchase(false)
        }
    }
    
    return(
        <div className="flex max-h-80% h-[90vh] py-5 gap-x-2 mx-4 " >
            <div className="w-1/5 h-10/10 outline-2 outline-open-know-tertiary p-4 rounded-md gap-x-4 flex-grow ">
            {
                menuItems.map(i=>(
                    <div key={i} 
                     className={
                            i===selectedItem?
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
                <div className="flex justify-between items-center mb-4">
                    <div />
                    <div className="flex items-center gap-x-3">
                        <div className="text-sm text-gray-600">Tokeny: <span className="font-bold text-open-know-primary">{getTokensCount()}</span></div>
                        <button
                            onClick={() => setShowTokensModal(true)}
                            className="rounded-md bg-open-know-primary px-3 py-1 text-sm font-medium text-white"
                        >
                            Kup tokeny
                        </button>
                    </div>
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

                <Routes>
                    <Route path='/activecourses' element={<ActiveCourses />} />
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
                    <Route path='/statistics' element={<Statistics />} />
                </Routes>
            
            </div>
        </div>
    )
}

export default UserDashboard