import { useDispatch, useSelector } from "react-redux"
import { addCourseDescription, setDraftCourse } from "../reducers/draftCourseReducer"
import { PrimaryButtonSubmit } from "./PrimaryButton"
import SecondaryButton from "./SecondaryButton"
import { Navigate } from "react-router-dom"
export const DescriptionForm = ({handleSubmit}) => {
    const dispatch = useDispatch()
    const draftCourse= useSelector(state=>state.draftCourse)
    if(!draftCourse)
        return <Navigate to="../"/>
    const cancelHandler = () => {
        dispatch(setDraftCourse(null))
    }
    
    return (
    <form className="flex w-full h-full flex-col justify-start gap-y-2"
        onSubmit={handleSubmit}
        method="POST"
    >
        <div className="flex flex-col h-[70%] w-full">
            <textarea
                className="block 
                w-full
                h-full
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
                sm:text-sm/6
                resize-none"
                spellCheck="true"
                value={draftCourse.description}
                onChange={(e) =>dispatch(addCourseDescription(e.target.value)) }
                required
            ></textarea>
        </div>
        <div className="flex w-full justify-end">
            <div className="flex gap-x-2">
                <SecondaryButton clickHandler={cancelHandler} href="../">Anuluj</SecondaryButton>
                <PrimaryButtonSubmit>Zapisz</PrimaryButtonSubmit>
            </div>
            
        </div>
    </form>
    )
}