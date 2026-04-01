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
            name : newCourse.title,
            access : backendAccessLabels[newCourse.access-1], //minus 1, bo różnica indeksowań
            description: newCourse.description,
            shortDescription: newCourse.shortDescription,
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
    
    return(
         <div className="flex min-h-full justify-center ">
            <div className="w-7/10 flex flex-col gap-y-4">
            <div className="flex flex-cols items-center justify-between ">
                <div className="font-semibold text-3xl text-open-know-secondary">
                Strona {pageId}/{pageCount}
                </div>
                <div></div>
                <div className="flex gap-x-2">
                    {pageId>1? 
                    <SecondaryButton href={"../new/"+(parseInt(pageId)-1).toString()}
                        //clickHandler={handlePageChange}
                    >
                       Poprzednia
                    </SecondaryButton>
                    : null}
                    {pageId<pageCount? 
                    <SecondaryButton 
                        href={"../new/"+(parseInt(pageId)+1).toString()}
                        //clickHandler={handlePageChange}
                        >
                        Następna
                    </SecondaryButton>
                    : null }
                    {
                        pageId ==pageCount?
                        <PrimaryButton clickHandler={handleSave}
                            href="../"
                        >
                            Zapisz
                        </PrimaryButton>

                        : null
                    }
                </div>
            </div>
            <div>Tytuł rozdziału</div>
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
                    required
                    value={page.title}
                    onChange={(e)=>dispatch(updateCoursePage({...page,title:e.target.value}))}
                />
            </div>
            <div className="h-6/10">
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
                    value={page.content}
                    onChange={(e)=>dispatch(updateCoursePage({...page,content:e.target.value}))}
                ></textarea>
            </div>
            </div>
        </div>
    )
}
const NewCourseForm = () =>{
    const accessLevels=[
        {name:'publiczny',id:1},
        {name:'chroniony',id:2},
        {name:'prywatny',id:3},
    ]
    const difficultyLevels = [
        {name:'łatwy',id:1},
        {name:'średni',id:2},
        {name:'trudny',id:3},
    ]
    const [selectedAccessLevel,setSelectedAccessLevel] = useState(accessLevels[0])
    const [title,setTitle]=useState('')
    const [descriptionText,setDescriptionText] = useState('')
    const [shortDescriptionText,setShortDescriptionText] = useState('')
    const [tags,setTags] = useState('')
    const [pageNumber,setPageNumber] =useState(1)
    const [points,setPoints] = useState(0)
    const [selectedDifficultyLevel,setSelectedDifficultyLevel] = useState(difficultyLevels[0])
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const handleSubmit = (e) =>{
        e.preventDefault()
        const newCourse= {
            title,
            access:selectedAccessLevel.id,
            description: descriptionText,
            shortDescription: shortDescriptionText,
            tags,
            difficulty:selectedDifficultyLevel,
            points,
            pageNumber:parseInt(pageNumber),
            pages:[...Array(parseInt(pageNumber)).keys()].map(k=>k+1).map(i=>Object({
                id:i,
                title:'',
                content:''
            }))
        }
        dispatch(setNewCourse(newCourse))
        navigate('1')
    }
    return (
    <div className="flex min-h-full justify-center ">
        <form className="w-7/10 flex flex-col gap-y-4" onSubmit={(e) =>handleSubmit(e)}>
            <div className="text-2xl font-semibold text-open-know-secondary">Nowy kurs</div>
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
                    value={title}
                    onChange={(e)=>setTitle(e.target.value)}
                />
            </div>
            <div className="text-medium">Krótki opis kursu</div>
            <div>
                <input
                    className="block w-full rounded-md px-3 py-1.5 text-base text-black outline-2 outline-open-know-tertiary -outline-offset-1 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-open-know-secondary sm:text-sm/6"
                    value={shortDescriptionText}
                    onChange={(e)=>setShortDescriptionText(e.target.value)}
                    placeholder="Krótki podsumowujący opis (do 150 znaków)"
                />
            </div>
            <div className="text-medium">Pełny opis kursu</div>
            <div>
                <textarea
                    className="block w-full rounded-md px-3 py-1.5 text-base text-black outline-2 outline-open-know-tertiary -outline-offset-1 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-open-know-secondary sm:text-sm/6 resize-none"
                    value={descriptionText}
                    onChange={(e)=>setDescriptionText(e.target.value)}
                    placeholder="Pełny, szczegółowy opis kursu"
                />
            </div>
            <div>Rodzaj dostępu</div>
            <div>
                <select name="access-levels" 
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
                 value={selectedAccessLevel.name}
                 onChange={(e)=>setSelectedAccessLevel(accessLevels.find(l=>l.name===e.target.value))}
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
            <div className="grid grid-cols-3">
                <div>Liczba stron materiału</div>
                <div>Liczba punktów</div>
                <div>Poziom trudności</div>
            </div>
            <div className="grid grid-cols-3 gap-x-2">
               <div>
                <input 
                    className="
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
                    type="number"
                    min="1"
                    required
                    value={pageNumber}
                    onChange={(e)=>setPageNumber(e.target.value)}
                />
            </div> 
            <div>
                <input 
                    className="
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
                    type="number"
                    min="1"
                    required
                    value={points}
                    onChange={(e)=>setPoints(e.target.value)}
                />
            </div>
            <div>
                <select name="access-levels" 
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
                 value={selectedDifficultyLevel.name}
                 onChange={(e)=>setSelectedDifficultyLevel(difficultyLevels.find(l=>l.name===e.target.value))}
                 >
                     {
                        difficultyLevels.map(_level=>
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
                    value={tags}
                    onChange={(e)=>setTags(e.target.value)}
                />
            </div>
            <div className="flex justify-end">
                
                <PrimaryButtonSubmit >Dalej</PrimaryButtonSubmit>
            </div>
        
        </form>
    </div>
    )
}
export {NewCourseForm,NewCourseDescriptionForm}