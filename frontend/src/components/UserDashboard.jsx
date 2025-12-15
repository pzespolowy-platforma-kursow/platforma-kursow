import { AcademicCapIcon,CircleStackIcon,ChartBarIcon,TrashIcon,PencilIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import { useSelector } from "react-redux";
import PrimaryButton from "./PrimaryButton";
import SecondaryButton from "./SecondaryButton"
import { Route,Navigate,Routes,Link, useNavigate, useParams } from "react-router-dom";
const coursesTableHeaders = ['Nazwa kursu','Data utworzenia','Kategoria','Liczba uczestników']
const MyCourses = () =>{
    const user = useSelector(state=>state.user)
    return (
        <div>
           
        <div className="flex ">
            <div>
            <h2 className="font-medium text-gray-700">Moje kursy</h2>
            <div className="grid grid-cols-2  my-8">
                <div>
                <input 
                placeholder="Szukaj"
                className="block w-6/10 outline-1 rounded-md outline-white/10 
                px-3 py-1.5 -outline-offset-1 bg-open-know-tertiary
                text-gray-700 focus:text-black"/>

                </div>
                <div className="px-5 flex justify-end">
                    <PrimaryButton ariaCurent={undefined} href='/dashboard/mycourses/new'>Utwórz kurs</PrimaryButton>
                </div>
            </div>

            <div className="my-8">
            <table >
                <tbody>
                <tr >
                {
                    coursesTableHeaders.map(header=>
                        <th 
                            key={header}
                            className="bg-open-know-secondary outline outline-open-know-secondary text-white px-2.5 py-2 "
                        >
                            
                            {header}
                        </th>
                    )
                    
                }
                </tr>
                {
                    user.courses.map(course=>
                        <tr key={course.id}>
                            <td className="px-2.5 py-2  outline outline-open-know-tertiary">{course.title}</td>
                            <td className="px-2.5 py-2  outline outline-open-know-tertiary">{course.datetime}</td>
                            <td className="px-2.5 py-2  outline outline-open-know-tertiary">{course.category.title}</td>
                            <td className="px-2.5 py-2  outline outline-open-know-tertiary">{course.membersCount}</td>
                            <td className="px-2.5 py-2  ">
                                <div className="grid grid-cols-2 gap-x-2">
                                <button title="Usuń"><TrashIcon className="rounded-md h-6 w-6 text-gray-500 hover:text-red-400 " /></button>
                                <button title="Edytuj"><PencilIcon className="rounded-md h-6 w-6 text-gray-500 hover:text-open-know-primary " /></button>
                                </div>
                            </td>
                        </tr>
                    )
                }
                </tbody>
            </table>
            </div>
            </div>
        </div>
        </div>
    )
}

const ActiveCourseBlock = (props) => {

    return (
        <div className="">
            <div className="h-full flex flex-col bg-open-know-secondary text-white px-3 py-6 rounded-md font-medium" >
                <div className="my-2.5 text-center">{props.course.title}</div>
                <div className="mt-auto">
                    <hr className="my-4"/>
                    <div className="my-2.5 text-center">Ukończono: 60%</div>
                    <div className="my-2.5 text-center">Liczba punktów: 15</div>
                    <div className="flex justify-center"><PrimaryButton >Kontynuuj naukę</PrimaryButton></div>
                </div>
            </div>
        </div>
    )
}
const ActiveCourses = (props) => {
    const user = useSelector(state=>state.user)
    return (
        <div className="text-gray-700">
            <h1 className="text-xl font-medium">Miło Cię widzieć, {user.username}</h1>
            <div className="my-4 text-black ">
                Mogą Cię zainteresować:
            <div className="flex gap-x-2 p-4" >
                
                {
                    user.courses.map(course =>
                        <div 
                        key={course.id}
                        className="rounded-full bg-open-know-primary text-white px-4 py-2"
                        >
                            {course.title}
                        </div>

                    )
                }
            </div>
            </div>
            <div className="grid gap-4 grid-cols-3 items-stretch my-8 max-h-80 overflow-y-auto">
                {
                    user.courses.map(course =><ActiveCourseBlock key={course.id} course={course} />)
                }
            </div>
           
        </div>
    )
}

const Statistics = (props) =>{
    //To do
    return null
}

const CourseCreatePageForm =() =>{
    const pageId = useParams().pageId;
    console.log((parseInt(pageId)+1).toString())
    return(
         <div className="flex min-h-full justify-center ">
            <div className="w-7/10 flex flex-col gap-y-4">
            <div className="flex flex-cols items-center justify-between ">
                <div className="font-semibold text-3xl text-open-know-secondary">
                Strona {pageId}
                </div>
                <div></div>
                <div className="flex gap-x-2">
                    {pageId>1? 
                    <SecondaryButton href={"../new/"+(parseInt(pageId)-1).toString()}>
                       Poprzednia
                    </SecondaryButton>
                    : null}
                    <SecondaryButton href={"../new/"+(parseInt(pageId)+1).toString()}>
                        Następna
                    </SecondaryButton>
                    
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
                    
                ></textarea>
            </div>
            </div>
        </div>
    )
}
const CourseCreateForm = () =>{
    const accessLevels=[
        {name:'publiczny',id:1},
        {name:'chroniony',id:2},
        {name:'prywatny',id:3},
    ]
    const [selectedAccessLevel,setSelectedAccessLevel] = useState(accessLevels[0])

    return (
    <div className="flex min-h-full justify-center ">
        <form className="w-7/10 flex flex-col gap-y-4">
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
                />
            </div>
            <div className="flex justify-end">
                
                <PrimaryButton href="1">Dalej</PrimaryButton>
                
            </div>
        
        </form>
    </div>
    )
}
const menuItems=[
    ['Aktywne kursy',<AcademicCapIcon className="h-6 w-6 " />,'/dashboard/activecourses'],
    ['Moje kursy',<CircleStackIcon className="h-6 w-6 " />,'/dashboard/mycourses'],
    ['Statystyki',<ChartBarIcon className="h-6 w-6 " />,'/dashboard/statistics'] 
]
const MenuItem = (props) => {
    return(
        <div  className="px-4 py-2">
           <Link
            className="flex gap-x-4 my-1 font-bold"
            to={props.item[2]}
            onClick={props.onClickHandler}
           >
            {props.item[1]}
            {props.item[0]}
            </Link> 
        </div>
    )
}

const UserDashboard = () =>{

    const [selectedItem,setSelectedItem] = useState(menuItems[0])
    
    return(
        <div className="flex max-h-80% h-[90vh] py-5 gap-x-2 mx-4 " >
            <div className="w-1/5 h-10/10 outline-2 outline-open-know-tertiary p-4 rounded-md gap-x-4 flex-grow ">
            {
                menuItems.map(i=>(
                    <div key={i} 
                     className={
                            i===selectedItem?
                            "text-open-know-secondary underline underline-offset-auto":
                            "text-gray-700"
                        }>
                    <MenuItem 
                        
                        item={i} 
                        onClickHandler={()=>setSelectedItem(i)} 
                    />
                    </div>
                ))
            }
            </div>
            <div className="w-4/5 h-10/10 outline-2 outline-open-know-tertiary p-4 rounded-md gap-x-4 flex-grow">
            
                <Routes>
                    <Route path='/activecourses' element={<ActiveCourses />} />
                    <Route path='/' element={ <Navigate replace to='/dashboard/activecourses' />} />
                    <Route path='/mycourses'  >
                        <Route path="" element={<MyCourses />} />
                        <Route path="new" element={<CourseCreateForm />} />
                        <Route path="new/:pageId" element={<CourseCreatePageForm/>}/>
                    </Route>
                    <Route path='/statictics' element={<Statistics />} />
                </Routes>
            
            </div>
        </div>
    )
}

export default UserDashboard