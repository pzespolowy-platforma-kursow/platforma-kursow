import { useNavigate, useParams } from "react-router-dom"
import PrimaryButton from "./PrimaryButton"
import { useDispatch, useSelector } from "react-redux"
import { GlobeAltIcon, LockClosedIcon, UserGroupIcon} from "@heroicons/react/24/outline"
import { WarnButton } from "./WarnButton"
import { useEffect, useState } from "react"
import coursesService from "../service/courses"
import { setNewUser } from "../reducers/userReducer"
import { WarnModal } from "./WarnModal"
const TreeElem = ({name,last}) => {
    return (
        <div className="flex gap-x-3">
            <div className="flex border-open-know-tertiary border-l-2 items-center w-[5%]">
                <hr className="text-open-know-tertiary outline-1 w-[100%]" />
            </div>
            <div>{name}</div>
        </div>
    )
}
const Tree = ({elems,title})=>{
    const main=elems.slice(0,-1)
    const last= elems[elems.length-1]
    return (
        <div className="flex flex-col mt-4 gap-2">
            <div className="text-lg">{title}</div>
            {main.map(m=>(
                <TreeElem key={m.id} name={m.title}/>
            ))}
            <div>{last.title} </div>
        </div>
    )
}

export const CourseView = () => {
    const dispatch = useDispatch()
    const user = useSelector(state=>state.user)
    const id = useParams().id
    const [modalVisible,setModalVisible] = useState(false)

    const modalAbortHandler = () => {
        setModalVisible(false)
    }
    const enrollHandler = async (e) => {
        user &&  await coursesService.enrollToCourse(id)
        const myCourses  = await coursesService.getActiveCourses()
        dispatch(setNewUser({
            ...user,
            courses:myCourses
        }))
    }
    const courseLeaveHandler = () => {
        // api request todo
        setModalVisible(false)
    }
    useEffect(()=>{
        async function getActiveCourses(){
            const myCourses  = await coursesService.getActiveCourses()
            console.log(myCourses)
            dispatch(setNewUser({
                ...user,
                courses:myCourses
            }))
        }
        user && getActiveCourses()
            
            
    },[])
    const currentCourse = user && user.courses &&  user.courses.filter(c=>c.id==id)[0]
    
    const accessCategories = [
        {access:'Publiczny', icon: <GlobeAltIcon className="size-5"/>},
        {access:'Chroniony', icon: <UserGroupIcon className="size-5"/>},
        {access:'Prywatny', icon: <LockClosedIcon className="size-5"/>}
    ]
    const materials = [
        {id:1,title:'Wstęp'},
        {id:2,title:'Rozwinięcie'},
        {id:3,title:'Zakończenie'},
        {id:4,title:'Quiz'}
    ]
    const courseDesc = "Lorem ipsum dolor sit amet consectetur, adipisicing elit. Impedit ducimus est quas delectus vel saepe eius? Ipsum dolore quidem similique aperiam. Beatae nesciunt laborum cupiditate praesentium repudiandae. Ratione culpa et, enim dolore, mollitia, hic praesentium rerum voluptatem dolor cum quis nesciunt ullam vero! Impedit excepturi assumenda natus. Id eaque fuga dolorem architecto error quidem beatae atque deserunt nostrum soluta. Inventore ab provident nesciunt magni fuga explicabo odio at est laudantium soluta aperiam, voluptatum quibusdam iure tenetur cum quia reiciendis neque libero voluptates, vero velit illum aspernatur. Aperiam, ab? Totam cupiditate deserunt fuga dolorem nam, dicta eum laborum amet culpa, sapiente qui quis alias sit? Ipsa expedita eius ex cupiditate tenetur sint incidunt omnis praesentium autem excepturi atque odio commodi nemo quas laborum labore tempora quisquam magnam itaque, fugit distinctio beatae voluptas! Molestias nisi aliquid unde."
    return (
        <div className="flex justify-center py-4 gap-y-1">
            {modalVisible && <WarnModal 
                abortHandler={modalAbortHandler} 
                confirmHandler={courseLeaveHandler}
                message='Czy na pewno chcesz opuścić kurs ?'
                /> }
            <div className="flex-col p-3 w-[70%]">
                <div className="flex justify-between">
                    <div className="text-2xl text-open-know-secondary">Nazwa kursu</div>
                    <div>
                        {
                        currentCourse ? 
                        <WarnButton clickHandler={()=>setModalVisible(true)}>Wypisz się</WarnButton>
                        :
                        <PrimaryButton clickHandler={enrollHandler} href={user ? null : '/login'}>Zapisz się</PrimaryButton>    
                        }
                    </div>
                </div>
                <div className="flex flex-col gap-y-1">
                    <div className="flex text-sm">Autor</div>
                    <div className="flex items-center text-sm gap-x-1">{accessCategories[0].icon} {accessCategories[0].access}</div>
                </div>
                
                <div className="mt-5">{courseDesc}</div>
                
                <Tree elems={materials} title={'Materiały'}/>
            </div>
        </div>
    )
}