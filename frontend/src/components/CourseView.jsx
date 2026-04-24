import {useParams } from "react-router-dom"
import PrimaryButton from "./PrimaryButton"
import { useDispatch, useSelector } from "react-redux"
import { GlobeAltIcon, LockClosedIcon, UserGroupIcon} from "@heroicons/react/24/outline"
import { WarnButton } from "./WarnButton"
import { useEffect, useState } from "react"
import coursesService from "../service/courses"
import { setUserCourses } from "../reducers/userReducer"
import { WarnModal } from "./WarnModal"
import StarRating from "./atoms/StarRating"
const TreeElem = ({name}) => {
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
    if(!elems || elems.length==0){
        return null
    }
    const main=elems.slice(0,-1)
    const last= elems[elems.length-1]
    
    return (
        <div className="flex flex-col mt-4 gap-2">
            <div className="text-lg text-open-know-secondary">{title}</div>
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
    const [description,setDescription] = useState({})
    const [isApplying, setIsApplying] = useState(false)
    const [hasApplied, setHasApplied] = useState(false)
    const [hoverRating, setHoverRating] = useState(0)
    const [userRating, setUserRating] = useState(0)
    const modalAbortHandler = () => {
        setModalVisible(false)
    }
    const enrollHandler = async (e) => {
        user &&  await coursesService.enrollToCourse(id)
        const myCourses  = await coursesService.getActiveCourses()
        dispatch(setUserCourses(myCourses))
    }
    const applyToPartialCourseHandler = async () => {
        if (!user) {
            return
        }

        try {
            setIsApplying(true)
            const result = await coursesService.applyToPartialCourse(id)
            if (result?.success) {
                setHasApplied(true)
            }
        } catch (error) {
            alert('Nie udało się wysłać zgłoszenia. Spróbój ponownie')
        } finally {
            setIsApplying(false)
        }
    }
    const courseLeaveHandler = () => {
        try{
            coursesService.leaveCourse(id)
            dispatch(setUserCourses( user.courses.filter(c=>c.id!=id)))
        }
        catch (error){
            alert('Nie udało się wypisać z kursu. Spróbój ponownie')
        }
        
        setModalVisible(false)
    }
    useEffect(()=>{
        async function  getDescription(){
            const description = await coursesService.getCourseDescription(id);
            setDescription(description)
        }
        getDescription()  
    },[])

    const handleRate = async (rating) => {
        if (!user) return
        const updated = await coursesService.rateCourse(id, rating)
        setDescription(prev => ({ ...prev, ...updated }))
        setUserRating(rating)
    }
    const currentCourse = user && user.courses &&  user.courses.filter(c=>c.id==id)[0]
    const isPartialCourse = description.access === 'partial'
    const canApplyToPartialCourse = isPartialCourse && !currentCourse
    
    const accessCategories = [
        {name:'Publiczny',apiName:'public', icon: <GlobeAltIcon className="size-5"/>},
        {name:'Chroniony',apiName:'partial', icon: <UserGroupIcon className="size-5"/>},
        {name:'Prywatny',apiName:'hidden', icon: <LockClosedIcon className="size-5"/>}
    ]
    const courseDesc = "Lorem ipsum dolor sit amet consectetur, adipisicing elit. Impedit ducimus est quas delectus vel saepe eius? Ipsum dolore quidem similique aperiam. Beatae nesciunt laborum cupiditate praesentium repudiandae. Ratione culpa et, enim dolore, mollitia, hic praesentium rerum voluptatem dolor cum quis nesciunt ullam vero! Impedit excepturi assumenda natus. Id eaque fuga dolorem architecto error quidem beatae atque deserunt nostrum soluta. Inventore ab provident nesciunt magni fuga explicabo odio at est laudantium soluta aperiam, voluptatum quibusdam iure tenetur cum quia reiciendis neque libero voluptates, vero velit illum aspernatur. Aperiam, ab? Totam cupiditate deserunt fuga dolorem nam, dicta eum laborum amet culpa, sapiente qui quis alias sit? Ipsa expedita eius ex cupiditate tenetur sint incidunt omnis praesentium autem excepturi atque odio commodi nemo quas laborum labore tempora quisquam magnam itaque, fugit distinctio beatae voluptas! Molestias nisi aliquid unde."
    const isEnrolled = Boolean(currentCourse)
    const hasMaterials = Array.isArray(description.materials) && description.materials.length > 0
    return (
        <div className="flex justify-center py-4 gap-y-1">
            {modalVisible && <WarnModal 
                abortHandler={modalAbortHandler} 
                confirmHandler={courseLeaveHandler}
                message='Czy na pewno chcesz opuścić kurs ?'
                /> }
            <div className="flex-col p-3 w-[70%]">
                <div className="flex justify-between">
                    <div className="text-2xl text-open-know-secondary">{description.name}</div>
                    <div>
                        {
                        currentCourse ? 
                        <WarnButton clickHandler={()=>setModalVisible(true)}>Wypisz się</WarnButton>
                        : canApplyToPartialCourse && user ?
                        <button
                            type="button"
                            onClick={applyToPartialCourseHandler}
                            disabled={isApplying || hasApplied}
                            className="bg-open-know-primary text-white dark:open-know-primary rounded-md px-3 py-2 text-sm font-medium disabled:opacity-80"
                        >
                            {hasApplied ? 'Zgłoszenie wysłane' : isApplying ? 'Zapisywanie...' : 'Zapisz się'}
                        </button>
                        :
                        <PrimaryButton clickHandler={enrollHandler} href={user ? null : '/login'}>Zapisz się</PrimaryButton>    
                        }
                    </div>
                </div>
                <div className="flex flex-col gap-y-1">
                    <div className="flex text-sm">{description.author || 'Autor'}</div>
                    <div className="flex items-center text-sm gap-x-1">
                        {accessCategories.filter(c=>c.apiName==description.access)[0]?.icon} 
                        {accessCategories.filter(c=>c.apiName==description.access)[0]?.name}
                    </div>
                    <div className="flex items-center gap-x-3 mt-1">
                        <StarRating avgRating={description.avgRating} ratingCount={description.ratingCount} />
                        {user && (
                            <div className="flex items-center gap-x-1 text-sm text-gray-400">
                                <span>Oceń:</span>
                                {[1,2,3,4,5].map(i => (
                                    <button
                                        key={i}
                                        className={`text-xl leading-none ${
                                            i <= (hoverRating || userRating) ? 'text-open-know-secondary' : 'text-gray-300'
                                        } hover:text-open-know-secondary`}
                                        onMouseEnter={() => setHoverRating(i)}
                                        onMouseLeave={() => setHoverRating(0)}
                                        onClick={() => handleRate(i)}
                                    >
                                        ★
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
                
                <div className="mt-5">{description.description || courseDesc}</div>
                
                <Tree elems={description.materials} title={'Materiały'}/>
                    {isEnrolled && (
                      <div className="mt-auto flex justify-end pt-6">
                        <PrimaryButton href={`/course/${id}/materials`}>
                          Zobacz materiały
                        </PrimaryButton>
                      </div>
                    )}
            </div>
        </div>
    )
}