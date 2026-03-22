import { useSelector,useDispatch } from "react-redux"
import { useEffect,useState } from "react"
import { useParams,useNavigate, Navigate } from "react-router-dom"
import coursesService from "../service/courses"
import { setMaterialElement,setDraftMaterial } from "../reducers/draftMaterial"
import PrimaryButton from "./PrimaryButton"
import { PrimaryButtonSubmit } from "./PrimaryButton"
import SecondaryButton from './SecondaryButton'
import { setDraftCourse } from "../reducers/draftCourseReducer"
import { CourseForm } from "./CourseForm"
import { DescriptionForm } from "./DescriptionForm"
import { updateAuthoredCourse } from "../reducers/userReducer"
export const NewMaterialChapterForm =({handleSave}) =>{
    const draftMaterial = useSelector(state =>state.draftMaterial)
    console.log(draftMaterial)
    const pageCount = draftMaterial  && draftMaterial.elementsNumber
    const {pageId,materialId,courseId} = useParams();
    const pages = draftMaterial  && draftMaterial.elements
    const page = pages[pageId-1]
    
    const dispatch = useDispatch()
    
    // const handleSave = async () => {
    //     const createdContent = await coursesService.createCourseContent({
    //         name : draftMaterial.name,
    //         type: draftMaterial.type,
    //         content:{
    //            points:draftMaterial.points,
    //            difficulty:draftMaterial.difficulty,
    //            elements:pages
    //             //UWAGA POWYŻSZY SCHEMAT JEST NA RAZIE WIĄŻĄCY
    //             // WSZYSTKICH.
    //             //Json opisujący materiały/content danego kursu,
    //             //  który przechowujemy w bazie  jest zdefinowany
    //             // przez użytkownika, tzn jeśli
    //             // zapomnimy o tych polach to serwer i tak odpowie poprawnie,
    //         }
            
    //     },courseId)
    // }
    if(!draftMaterial)
        return <Navigate to="../" />

    return(
         <div className="flex min-h-full justify-center ">
            <div className="w-7/10 flex flex-col gap-y-4">
            <div className="flex flex-cols items-center justify-between ">
                <div className="font-semibold text-3xl text-open-know-secondary">
                Rozdział {pageId}/{pageCount}
                </div>
                <div></div>
                <div className="flex gap-x-2">
                    {pageId>1? 
                    <SecondaryButton href={
                        materialId ?
                        `../${parseInt(materialId)}/${(parseInt(pageId)-1).toString()}`
                        :
                         `../${(parseInt(pageId)-1).toString()}`
                        }
                        //clickHandler={handlePageChange}
                    >
                       Poprzednia
                    </SecondaryButton>
                    : null}
                    {pageId<pageCount? 
                    <SecondaryButton 
                        href={
                        materialId ?
                        `../${parseInt(materialId)}/${(parseInt(pageId)+1).toString()}`
                        :
                         `../${(parseInt(pageId)+1).toString()}`
                        }
                        //clickHandler={handlePageChange}
                        >
                        Następna
                    </SecondaryButton>
                    : null }
                    {
                        pageId ==pageCount?
                        <PrimaryButton clickHandler={handleSave}
                            href="../../"
                        >
                            Zapisz
                        </PrimaryButton>

                        : null
                    }
                </div>
            </div>
            <div>Tytuł</div>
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
                    onChange={(e)=>dispatch(setMaterialElement({...page,title:e.target.value}))}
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
                    onChange={(e)=>dispatch(setMaterialElement({...page,content:e.target.value}))}
                ></textarea>
            </div>
            </div>
        </div>
    )
}
const MaterialEditElem = ({children,...props}) =>{
    return (
         <div className="flex items-center bg-open-know-tertiary text-black p-2.5 rounded-md justify-between">
                <div>{children}</div>
                <SecondaryButton {...props}>Edytuj</SecondaryButton>
        </div>
    )
}
const NewMaterialElem = ({children}) => {
    return (
    <div className="flex items-center bg-open-know-secondary text-white p-2.5 rounded-md justify-between">
        <div>{children}</div>
        <PrimaryButton href='materials/new'>Edytuj</PrimaryButton>
    </div>
    )
}
export const CourseEditForm = () => {
    const {courseId}= useParams();
    const authoredCourses = useSelector(state => state.user.authoredCourses)
    const editedCourse = authoredCourses && authoredCourses.filter(c=>c.id==courseId)[0]
    console.log(authoredCourses)
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const [materials,setMaterials] = useState(null)
    useEffect(() => {
        async function getMaterials(){
            const courseMaterials = await coursesService.getMaterials(courseId)
            setMaterials(courseMaterials)
            console.log(courseMaterials)
        }
        getMaterials()
        dispatch(setDraftMaterial(null))
    },[])
    const handleEdit = (material) => {
        dispatch(setDraftMaterial(material.content.elements && {
            ...material,
            elements:material.content.elements,
            points:material.content.points,
            difficulty:material.content.difficulty,
            elementsNumber:material.content.elements.length
        }))
        //navigate()
    }
    const handleEditGeneral = () => {
        dispatch(setDraftCourse(editedCourse))
    }
    if(!editedCourse)
        return <Navigate to="../" />
    return (
        <div className="flex min-h-full justify-center">
            <div className="w-7/10 flex flex-col gap-y-4">
            <div className="w-full font-semibold text-2xl text-open-know-secondary">
                Edytujesz kurs "{editedCourse?.name}"
            </div>
            <div className="flex flex-col justify-center gap-y-3">
                <MaterialEditElem href='general' clickHandler={() =>handleEditGeneral()}>Podstawowe informacje</MaterialEditElem>
                <MaterialEditElem href='description' clickHandler={() =>handleEditGeneral()}>Opis kursu</MaterialEditElem>
                <div className="text-xl">Materiały:</div>
                {materials && materials.map(
                    material => (
                    <MaterialEditElem key={material.uniqueid} clickHandler={() => handleEdit(material)} href={`materials/${material.uniqueid}/1`}>
                        {material.name}
                    </MaterialEditElem>
                ))
                }
                <NewMaterialElem >Dodaj materiał</NewMaterialElem>
            </div>
            </div>
        </div>
    )
}

export const NewMaterialForm = () => {
    const difficultyLevels = [
        {name:'łatwy',id:1},
        {name:'średni',id:2},
        {name:'trudny',id:3},
    ]
    const materialTypes = [
        {name:'text',id:1},
        {name: 'quiz',id:2}
    ]
    const [name,setName] = useState('')
    const [pageNumber,setPageNumber] = useState(0)
    const [points,setPoints] = useState(0)
    const [selectedDifficultyLevel,setSelectedDifficultyLevel] = useState(difficultyLevels[0])
    const [materialType,setMaterialType] = useState(materialTypes[0].name)
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const handleSubmit = (e) => {
        e.preventDefault()
        dispatch(setDraftMaterial({
            name,
            elementsNumber:parseInt(pageNumber),
            points:parseInt(points),
            difficulty:selectedDifficultyLevel,
            type:materialType,
            elements:[...Array(parseInt(pageNumber)).keys()].map(k=>k+1).map(i=>Object({
                id:i,
                title:'',
                content:''
            }))
        }))
        navigate('1')
    }
    return(
    <div className="flex min-h-full justify-center">
        <div className="w-7/10 flex flex-col gap-y-2">
            <div className="w-full text-2xl text-open-know-secondary">
                Nowy materiał
             </div>
            <form className="flex flex-col gap-y-4" method="POST" onSubmit={handleSubmit}>
                <div>
                    <div className="text-medium" >Nazwa materiału</div>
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
                            value={name}
                            onChange={(e)=>setName(e.target.value)}
                        />
                    </div>
                </div>
                <div>
                    <div>Rodzaj materiału</div>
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
                        value={materialType}
                        onChange={(e)=>setMaterialType(materialTypes.find(t=>t.name===e.target.value).name)}
                        >
                            
                            {
                                materialTypes.map(_type=>
                                    <option
                                    value={_type.name} 
                                    key={_type.id}
                                    >
                                        {_type.name}
                                    </option>
                                )
                            }
                        </select>
                        
                </div>
                </div>
                <div>
                <div className="grid grid-cols-3">
                <div>{materialType==materialTypes[0].name && 'Liczba rozdziałów' || 'Liczba pytań'}</div>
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
            </div>
            <div className="flex justify-end">
                <div className="flex gap-x-2">
                    <SecondaryButton href="../../">Anuluj</SecondaryButton>
                    <PrimaryButtonSubmit>Dalej</PrimaryButtonSubmit>
                </div>
                
            </div>
            </form>
        </div>
    </div>
)
}
export const EditGeneral = () => {
    const navigate =useNavigate()
    const onSubmit = (e) => {
        e.preventDefault()
        //wyślij update i sprawdź odpowiedź
        navigate('../')
    }
    return(
        <div className="flex w-[100%] justify-center">
            <div className="flex flex-col w-[100%] items-center ">
                <div className="flex w-[100%] justify-center text-open-know-secondary text-2xl">Edytujesz podstawowe informacje</div>
                <CourseForm handleSubmit={onSubmit} primaryLabel='Zapisz'/>
            </div>
        </div>
    )
}

export const EditDescription = () => {
    const navigate =useNavigate()
    const dispatch = useDispatch()
    const draftCourse = useSelector(state=>state.draftCourse)
    const onSubmit = async (e) => {
        e.preventDefault()
        const updatedCourse = await coursesService.updateCourseDescription(draftCourse.description,draftCourse.id)
        dispatch(updateAuthoredCourse(updatedCourse))
        navigate('../')
    }
    return(
        <div className="flex h-full w-[100%] justify-center">
            <div className="flex flex-col h-full w-[80%] items-center gap-y-2">
                <div className="flex justify-start text-open-know-secondary text-2xl">Edytujesz opis</div>
                <DescriptionForm handleSubmit={onSubmit}/>
            </div>
        </div>
    ) 
}

export const EditMaterial = () =>{
    const {courseId} = useParams();
    const draftMaterial = useSelector(state=>state.draftMaterial)
    const handleSave = async () => {
        // const createdContent = await coursesService.createCourseContent({
        //     name : draftMaterial.name,
        //     type: draftMaterial.type,
        //     content:{
        //        points:draftMaterial.points,
        //        difficulty:draftMaterial.difficulty,
        //        elements:draftMaterial.elements
        //         //UWAGA POWYŻSZY SCHEMAT JEST NA RAZIE WIĄŻĄCY
        //         // WSZYSTKICH.
        //         //Json opisujący materiały/content danego kursu,
        //         //  który przechowujemy w bazie  jest zdefinowany
        //         // przez użytkownika, tzn jeśli
        //         // zapomnimy o tych polach to serwer i tak odpowie poprawnie,
        //     }
            
        // },courseId)
    }
    return draftMaterial.type =='text' ?
        (
            <NewMaterialChapterForm handleSave={()=>handleSave()}/>
        )
        :
        (
            //EditQuiz
            <div>ToDo</div>
        )
}