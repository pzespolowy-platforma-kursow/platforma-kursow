import { useSelector,useDispatch } from "react-redux"
import { setDraftCourseName,setDraftCourseAccess,setDraftCourseTags, setDraftCourse, setCourseAccess } from "../reducers/draftCourseReducer"
import { PrimaryButtonSubmit } from "./PrimaryButton"
import SecondaryButton from "./SecondaryButton"
import { Navigate } from "react-router-dom"
import { useEffect } from "react"
export const CourseForm = ({handleSubmit,primaryLabel}) => {
    const draftCourse = useSelector(state=>state.draftCourse)
    const dispatch = useDispatch()
    const accessLevels=[
        {name:'public',id:1},
        {name:'partial',id:2},
        {name:'hidden',id:3},
    ]
    useEffect(()=>{
        dispatch(setDraftCourseAccess(accessLevels[0]))
    },[])
    if (!draftCourse)
        return <Navigate to="../"/>
    
    const cancelHandler = () => {
        dispatch(setDraftCourse(null))
    }
    return(
    <form className="w-7/10 flex flex-col gap-y-4" onSubmit={handleSubmit} method="POST">
            <div className="text-medium" >Nazwa kursu</div>
            <div >
                <input className="
                    block 
                    w-full
                    rounded-md 
                    px-3 py-1.5 
                    text-base 
                    text-black 
                    outline-2
                    outline-open-know-tertiary 
                    -outline-offset-1 
                    placeholder:text-gray-500 
                    focus:outline-2 
                    focus:-outline-offset-2 
                    focus:outline-open-know-secondary
                    sm:text-sm/6" 
                    required
                    value={draftCourse ? draftCourse.name : accessLevels[0].name}
                    onChange={(e)=>dispatch(setDraftCourseName(e.target.value))}
                    name='name'
                />
            </div>
            <div>Rodzaj dostępu</div>
            <div>
                <select name="accessLevel" 
                className="
                block 
                w-full
                rounded-md 
                px-3 py-2.5 
                text-base 
                text-black 
                outline-2
                outline-open-know-tertiary 
                -outline-offset-1 
                placeholder:text-gray-500 
                focus:outline-2 
                focus:-outline-offset-2 
                focus:outline-open-know-secondary
                sm:text-sm/6"
                 value={draftCourse && draftCourse.access.name}
                 onChange={(e)=>dispatch(setDraftCourseAccess(accessLevels.find(l=>l.name==e.target.value)))}
                 >
                    
                    {
                        accessLevels.map(_level=>
                            <option
                            value={_level.name} 
                            key={_level.id}
                            >
                                {_level.name}
                            </option>
                        )
                    }
                </select>
                
            </div>
            <div>Tagi</div>
            <div>
                 <input className="
                    block 
                    w-full
                    rounded-md 
                    px-3 py-1.5 
                    text-base 
                    text-black 
                    outline-2
                    outline-open-know-tertiary 
                    -outline-offset-1 
                    placeholder:text-gray-500 
                    focus:outline-2 
                    focus:-outline-offset-2 
                    focus:outline-open-know-secondary
                    sm:text-sm/6"  
                    placeholder="#openknow #docker #projekt-zespołowy"
                    value={draftCourse && draftCourse.tags}
                    onChange={(e)=>dispatch(setDraftCourseTags(e.target.value.split(' ')))}
                    name='tags'
                />
            </div>
            <div className="flex justify-end gap-x-2">
                 <SecondaryButton clickHandler={cancelHandler} href='../'>Anuluj</SecondaryButton>
                <PrimaryButtonSubmit>{primaryLabel}</PrimaryButtonSubmit>
            </div>
        
        </form>
   )
}