import  SecondaryButton from "./SecondaryButton"
import PrimaryButton, { PrimaryButtonSubmit } from "./PrimaryButton"
import { useState } from "react"
import { useSelector,useDispatch  } from "react-redux"
import { setCoursePage, setNewCourse } from "../reducers/newCourseReducer";
import { useParams,useNavigate } from "react-router-dom";
const NewCoursePageForm =() =>{
    const newCourse = useSelector(state=>state.newCourse)
    const pageId = useParams().pageId;
    const [pageTitle,setPageTitle] = useState('')
    const [pageContent,setPageContent] = useState('')
    const dispatch = useDispatch()
    const handlePageChange = () =>{
        const currentPage={
            title:pageTitle,
            content:pageContent
        }
        
        dispatch(setCoursePage(currentPage))
        console.log(newCourse)
        setPageContent('')
        setPageTitle('')
    }

    const handleSave = () =>{
        const currentPage={
            title:pageTitle,
            content:pageContent
        }
        handlePageChange()
        console.log(newCourse)
        const apiPayload = {...newCourse,pages:[...newCourse.pages,currentPage]}
        //dalej odpowiedni request do api, aby zapisać w bazie
        console.log("saving new course")
        console.log(apiPayload)
    }
    
    return(
         <div className="flex min-h-full justify-center ">
            <div className="w-7/10 flex flex-col gap-y-4">
            <div className="flex flex-cols items-center justify-between ">
                <div className="font-semibold text-3xl text-open-know-secondary">
                Strona {pageId}/{newCourse.pageNumber}
                </div>
                <div></div>
                <div className="flex gap-x-2">
                    {pageId>1? 
                    <SecondaryButton href={"../new/"+(parseInt(pageId)-1).toString()}>
                       Poprzednia
                    </SecondaryButton>
                    : null}
                    {pageId<newCourse.pageNumber? 
                    <SecondaryButton 
                        href={"../new/"+(parseInt(pageId)+1).toString()}
                        clickHandler={handlePageChange}>
                        Następna
                    </SecondaryButton>
                    : null }
                    {
                        pageId ==newCourse.pageNumber?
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
                    value={pageTitle}
                    onChange={(e)=>setPageTitle(e.target.value)}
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
                    value={pageContent}
                    onChange={(e)=>setPageContent(e.target.value)}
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
    const [selectedAccessLevel,setSelectedAccessLevel] = useState(accessLevels[0])
    const [title,setTitle]=useState('')
    const [tags,setTags] = useState('')
    const [pageNumber,setPageNumber] =useState(1)
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const handleSubmit = (e) =>{
        e.preventDefault()
        const newCourse= {
            title,
            access:selectedAccessLevel.id,
            tags,
            pageNumber:parseInt(pageNumber),
            pages:[]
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
            <div>Liczba stron materiału</div>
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
export {NewCourseForm,NewCoursePageForm}