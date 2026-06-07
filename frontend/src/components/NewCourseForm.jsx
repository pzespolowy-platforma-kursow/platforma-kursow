import { PrimaryButtonSubmit } from "./PrimaryButton"
import { useSelector,useDispatch  } from "react-redux"
import { addCourseDescription} from "../reducers/draftCourseReducer";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import coursesService from "../service/courses";
import { CourseForm } from "./CourseForm";
import { DescriptionForm } from "./DescriptionForm";
import { addUserAuthoredCourse } from "../reducers/userReducer";
import { NewMaterialChapterForm } from "./CourseEditForm";
import { ChapterForm } from "./ChapterForm";
import { initPage } from "../reducers/draftPage";

const NewCourseDescriptionForm = () => {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const newCourse = useSelector(state=>state.draftCourse)
    if(!newCourse)
        return <Navigate to="../" />
    
    const handleSubmit = async (e) => {
        e.preventDefault()
        dispatch(addCourseDescription(newCourse.description))
        const createdCourse = await coursesService.createCourse({
            name : newCourse.name,
            access : newCourse.access.name,
            description:newCourse.description,
            tags: Array.isArray(newCourse.tags) ? newCourse.tags.filter(t => t.trim() !== '') : [],
            tokens: Number(newCourse.tokens ?? 0)
        })
        dispatch(addUserAuthoredCourse(createdCourse))
        navigate(`../../${createdCourse.id}/edit`)
    }
   return(
           <div className="flex h-full w-[100%] justify-center">
               <div className="flex flex-col h-full w-[80%] items-center gap-y-2">
                   <div className="flex justify-start text-open-know-secondary text-2xl">Opis</div>
                   <div className="flex w-full justify-start">Podaj szczegółowy i precyzyjny opis, który zachęci użytkowników do udziału w kursie.</div>
                   <DescriptionForm handleSubmit={handleSubmit}/>
               </div>
           </div>
       )
}
const NewCourseForm = () => {
    const navigate = useNavigate()
    const onSubmit = (e) => {
        e.preventDefault()
        navigate('description')
    }
    return(
            <div className="flex w-[100%] justify-center">
                <div className="flex flex-col w-[100%] items-center ">
                    <div className="flex w-[100%] justify-center text-open-know-secondary text-2xl">
                        Nowy kurs
                    </div>
                    <CourseForm handleSubmit={onSubmit} primaryLabel='Dalej'/>
                </div>
            </div>
        )
}
export const NewMaterial = () =>{
    const {courseId,materialId} = useParams();
    const draftPage = useSelector(state=>state.draftPage)
    const dispatch = useDispatch()
    if(!draftPage)
        return <Navigate to="../" />
    const handleSave = async (callback) => {
        try{
            const createdPage = await coursesService.createMaterialPage(draftPage.content,courseId,materialId);
            dispatch(initPage())
            if(callback){
                callback()
            }
                
        }
        catch(error) {
            alert("Nie można zapisać strony")
        }
        
    }
    return (
           // <NewMaterialChapterForm handleSave={()=>handleSave()}/>
           <ChapterForm handleSave={handleSave}/>
        )
        /*:
        (
            //NewQuiz
            <div>ToDo</div>
        )*/
}
export {NewCourseForm,NewCourseDescriptionForm}
