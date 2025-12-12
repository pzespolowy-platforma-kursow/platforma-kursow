import { AcademicCapIcon,CircleStackIcon,ChartBarIcon,TrashIcon,PencilIcon } from "@heroicons/react/24/outline";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import PrimaryButton from "./PrimaryButton";
import { getUserProgress } from "../service/materials";
import { useNavigate } from 'react-router-dom'
import coursesService from '../service/courses'

const coursesTableHeaders = ['Nazwa kursu','Data utworzenia','Kategoria','Liczba uczestników']
const MyCourses = () =>{
    const user = useSelector(state=>state.user)
    const [myCourses, setMyCourses] = useState([])
    const navigate = useNavigate()
    useEffect(() => {
        async function load() {
            const local = JSON.parse(window.localStorage.getItem('OpenKnowUser'))
            const userId = (user?.id) || (local?.id)
            if (!userId){
                setMyCourses([])
                return
            }
            try {
                const list = await coursesService.getUserCourses(userId)
                setMyCourses(Array.isArray(list) ? list : [])
            } catch (err) {
                console.error('Nie udało się pobrać kursów użytkownika', err)
                setMyCourses([])
            }
        }
        load()
        const onEnroll = () => { load(); }
        window.addEventListener('enrollment-changed', onEnroll)
        return () => window.removeEventListener('enrollment-changed', onEnroll)
    }, [user])
    const handleCreate = () => {
        navigate('/create-course')
    }
    return (
        <div>
           
        <div className="flex ">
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
                    <PrimaryButton ariaCurent={undefined} onClick={handleCreate}>Utwórz kurs</PrimaryButton>
                </div>
            </div>

            <div className="my-8">
            <table >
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
                {myCourses.length === 0 ? (
                    <tr>
                        <td colSpan={5} className="px-2.5 py-3 text-gray-700">Brak aktywnych kursów</td>
                    </tr>
                ) : (
                    myCourses.map(course=>
                        <tr key={course.id}>
                            <td className="px-2.5 py-2  outline outline-open-know-tertiary">{course.title}</td>
                            <td className="px-2.5 py-2  outline outline-open-know-tertiary">{course.datetime}</td>
                            <td className="px-2.5 py-2  outline outline-open-know-tertiary">{course.category.title}</td>
                            <td className="px-2.5 py-2  outline outline-open-know-tertiary">{course.membersCount}</td>
                            <td className="px-2.5 py-2  ">
                                <div className="grid grid-cols-2 gap-x-2">
                                <button title="Usuń"><TrashIcon className="rounded-md h-6 w-6 text-gray-500 hover:text-red-400 " /></button>
                                <button title="Edytuj"><PencilIcon className="rounded-md h-6 w-6 text-gray-500 hover:text-open-know-primary " /></button>
                                </div>
                            </td>
                        </tr>
                    )
                )}
                </tbody>
            </table>
            </div>
            </div>
        </div>
        </div>
    )
}

const ActiveCourseBlock = (props) => {
    return (
        <div className="">
            <div className="h-full flex flex-col bg-open-know-secondary text-white px-3 py-6 rounded-md font-medium" >
                <div className="my-2.5 text-center">{props.course.title}</div>
                <div className="mt-auto">
                    <hr className="my-4"/>
                    <div className="my-2.5 text-center">Ukończono: 60%</div>
                    <div className="my-2.5 text-center">Liczba punktów: 15</div>
                    <div className="flex justify-center">{props.children}</div>
                </div>
            </div>
        </div>
    )
}
const ActiveCourses = (props) => {
    const user = useSelector(state=>state.user)
    const [progress, setProgress] = useState([])
    const [userCourses, setUserCourses] = useState([])
    useEffect(() => {
        async function load() {
            const local = JSON.parse(window.localStorage.getItem('OpenKnowUser'))
            const userId = (user?.id) || (local?.id)
            if (!userId) return
            const p = await getUserProgress(userId)
            setProgress(Array.isArray(p) ? p : [])
            try {
                const list = await coursesService.getUserCourses(userId)
                setUserCourses(Array.isArray(list) ? list : [])
            } catch (err) {
                console.error('Nie udało się pobrać kursów użytkownika', err)
                setUserCourses([])
            }
        }
        load()
        const onEnroll = () => { load(); }
        window.addEventListener('enrollment-changed', onEnroll)
        return () => window.removeEventListener('enrollment-changed', onEnroll)
    }, [user])
    const navigate = useNavigate()

    const displayName = user?.name || 'Użytkowniku'
    const showDefaultWelcome = !user || !user?.name
    return (
        <div className="text-gray-700">
            <h1 className="text-xl font-medium">Miło Cię widzieć, {displayName}</h1>
            {showDefaultWelcome && (
                <p className="mt-2 text-sm text-gray-600">Witaj w OpenKnow! Zaloguj się, aby zobaczyć i zarządzać swoimi kursami.</p>
            )}
            <div className="my-4 text-black ">
                Mogą Cię zainteresować:
            <div className="flex gap-x-2 p-4" >
                
                {
                    userCourses.map(course =>
                        <button
                          key={course.id}
                          type="button"
                          onClick={() => navigate(`/course/${course.id}`)}
                          className="rounded-full bg-open-know-primary text-white px-4 py-2 hover:bg-open-know-secondary transition-colors"
                          aria-label={`Przejdź do kursu ${course.title}`}
                        >
                          {course.title}
                        </button>

                    )
                }
            </div>
            </div>
            <div className="my-6">
                <h2 className="text-lg font-semibold text-gray-700">Aktywne kursy</h2>
                {userCourses.length === 0 ? (
                    <div className="mt-3 rounded-md bg-black/5 p-4 text-gray-700">Brak aktywnych kursów</div>
                ) : (
                    <div className="grid gap-4 grid-cols-3 items-stretch my-4 max-h-80 overflow-y-auto">
                        {userCourses.map(course => (
                            <ActiveCourseBlock key={course.id} course={course}>
                                <PrimaryButton onClick={() => navigate(`/course/${course.id}`)}>Kontynuuj naukę</PrimaryButton>
                            </ActiveCourseBlock>
                        ))}
                    </div>
                )}
            </div>
           
        </div>
    )
}

const Statistics = (props) =>{
    //To do
    return null
}

const CourseCreateForm = () =>{
    return null
}
const menuItems=[
    ['Aktywne kursy',<AcademicCapIcon className="h-6 w-6 " />,<ActiveCourses/>],
    ['Moje kursy',<CircleStackIcon className="h-6 w-6 " />,<MyCourses />],
    ['Statystyki',<ChartBarIcon className="h-6 w-6 " />,<Statistics />] 
]
const MenuItem = (props) => {
    return(
        <div onClick={props.onClickHandler} className="px-4 py-2">
           <a
            className="flex gap-x-4 my-1 font-bold"
            href='#'
           >
            {props.item[1]}
            {props.item[0]}
            </a> 
        </div>
    )
}

const UserDashboard = () =>{
    const user = useSelector(state=>state.user)
    const local = JSON.parse(window.localStorage.getItem('OpenKnowUser') || 'null')
    const isGuest = !user && !local

    const [selectedItem,setSelectedItem] = useState(menuItems[0])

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
                {isGuest && (
                    <div className="mb-4 rounded-md bg-black/5 p-3 text-gray-700">
                        Jesteś niezalogowany. Zaloguj się lub zarejestruj, aby zapisywać się na kursy.
                        <div className="mt-2 flex gap-2">
                            <a href="/login" className="px-3 py-1.5 rounded-md bg-open-know-primary text-white">Zaloguj się</a>
                            <a href="/register" className="px-3 py-1.5 rounded-md bg-open-know-secondary text-white">Zarejestruj się</a>
                        </div>
                    </div>
                )}
                {selectedItem[2]}
            </div>
        </div>
    )
}

export default UserDashboard