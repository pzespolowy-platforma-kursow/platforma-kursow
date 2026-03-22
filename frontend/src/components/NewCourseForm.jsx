import { PrimaryButtonSubmit } from "./PrimaryButton"
import { useSelector,useDispatch  } from "react-redux"
import { addCourseDescription} from "../reducers/draftCourseReducer";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import coursesService from "../service/courses";
import { CourseForm } from "./CourseForm";
import { DescriptionForm } from "./DescriptionForm";
import { addUserAuthoredCourse } from "../reducers/userReducer";
import { NewMaterialChapterForm } from "./CourseEditForm";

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
            access : newCourse.access, //minus 1, bo różnica indeksowań
            description:newCourse.description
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
    const {courseId} = useParams();
    const draftMaterial = useSelector(state=>state.draftMaterial)
    if(!draftMaterial)
        return <Navigate to="../" />
    const handleSave = async () => {
        const createdContent = await coursesService.createCourseContent({
            name : draftMaterial.name,
            type: draftMaterial.type,
            content:{
               points:draftMaterial.points,
               difficulty:draftMaterial.difficulty,
               elements:draftMaterial.elements
                //UWAGA POWYŻSZY SCHEMAT JEST NA RAZIE WIĄŻĄCY
                // WSZYSTKICH.
                //Json opisujący materiały/content danego kursu,
                //  który przechowujemy w bazie  jest zdefinowany
                // przez użytkownika, tzn jeśli
                // zapomnimy o tych polach to serwer i tak odpowie poprawnie,
            }
            
        },courseId)
    }
    return draftMaterial && draftMaterial.type =='text' ?
        (
            <NewMaterialChapterForm handleSave={()=>handleSave()}/>
        )
        :
        (
            //NewQuiz
            <div>ToDo</div>
        )
}
export {NewCourseForm,NewCourseDescriptionForm}