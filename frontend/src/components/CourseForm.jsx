import { useSelector,useDispatch } from "react-redux"
import { setDraftCourseName,setDraftCourseAccess,setDraftCourseTags, setDraftCourse, setCourseAccess, setDraftCourseTokens } from "../reducers/draftCourseReducer"
import { PrimaryButtonSubmit } from "./PrimaryButton"
import SecondaryButton from "./SecondaryButton"
import { Navigate } from "react-router-dom"
import { useEffect } from "react"
import { InputField } from "./atoms/InputField"
import { SelectField } from "./atoms/SelectField"
import { accessLevels } from "../assets/labelDictionary"
export const CourseForm = ({handleSubmit,primaryLabel}) => {
    const draftCourse = useSelector(state=>state.draftCourse)
    const dispatch = useDispatch()
    
    useEffect(()=>{
        if(draftCourse)
            dispatch(setDraftCourseAccess(accessLevels.find(a => a.name == draftCourse.access)))
    },[])
    if (!draftCourse)
        return <Navigate to="../"/>
    
    const cancelHandler = () => {
        dispatch(setDraftCourse(null))
    }
    console.log(draftCourse)
    return(
    <form className="w-7/10 flex flex-col gap-y-4" onSubmit={handleSubmit} method="POST">
            <div className="text-medium" >Nazwa kursu</div>
            <div >
                <InputField
                    value={draftCourse ? draftCourse.name : ''}
                    onChange={(e)=>dispatch(setDraftCourseName(e.target.value))}
                    name='name'
                />
            </div>
            <div>Rodzaj dostępu</div>
            <div>
                <SelectField options={accessLevels} selectedId={draftCourse.access.id} onSelect={(id) =>dispatch(setDraftCourseAccess(accessLevels.find(l=>l.id==id)))} />
                
            </div>
            <div>Tagi</div>
            <div>
                 <InputField 
                    placeholder="#openknow #docker #projekt-zespołowy"
                    value={draftCourse && (Array.isArray(draftCourse.tags) ? draftCourse.tags.join(' ') : (draftCourse.tags || ''))}
                    onChange={(e)=>dispatch(setDraftCourseTags(e.target.value.split(' ').filter(t => t !== '')))}
                    name='tags'
                    required={false}
                />
            </div>
            <div>Cena kursu (tokeny)</div>
            <div>
                <InputField
                    type="number"
                    min="0"
                    value={Number.isFinite(draftCourse?.tokens) ? draftCourse.tokens : 0}
                    onChange={(e)=>dispatch(setDraftCourseTokens(Math.max(0, parseInt(e.target.value || '0', 10))))}
                    name='tokens'
                    required={false}
                />
            </div>
            <div className="flex justify-end gap-x-2">
                 <SecondaryButton clickHandler={cancelHandler} href='../'>Anuluj</SecondaryButton>
                <PrimaryButtonSubmit>{primaryLabel}</PrimaryButtonSubmit>
            </div>
        
        </form>
   )
}