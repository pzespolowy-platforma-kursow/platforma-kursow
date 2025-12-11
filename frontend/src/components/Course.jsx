import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { getCourseMaterials, enrollInCourse, setCheckpoint } from "../service/materials";
import coursesService from '../service/courses'

const Course = ({course}) => {
    const { id } = useParams();
    const [materials, setMaterials] = useState([]);
    const [enrolled, setEnrolled] = useState(false);
    const [expanded, setExpanded] = useState(null);
    const [courseState, setCourseState] = useState(null);

    useEffect(() => {
        async function load() {
            if (!id && !course) return;
            const courseId = course?.id || Number(id);
            try {
                // Fetch course details when not provided
                if (!course) {
                    const c = await coursesService.getCourseById(courseId);
                    if (c) setCourseState(c);
                }
                const mats = await getCourseMaterials(courseId);
                setMaterials(mats);
            } catch (err) {
                console.error('Failed to load course or materials', err);
            }
        }
        load();
    }, [id, course]);

    const handleEnroll = async () => {
        const user = JSON.parse(window.localStorage.getItem('OpenKnowUser'));
        const userId = user?.id || 1;
        const res = await enrollInCourse(displayCourse?.id || Number(id), userId);
        if (res && res.ok) setEnrolled(true);
    };

    const handleCheckpoint = async (materialId) => {
        const res = await setCheckpoint(displayCourse?.id || Number(id), 1);
        if (res && res.ok) {
            setExpanded(materialId);
        }
    };

    const displayCourse = course || courseState
    if (displayCourse==null && !id) return null;
    return(<>
    {/* blue boxes variant
    <article key={course.id} className="flex max-w-xl flex-col items-start bg-open-know-secondary py-4 px-2 rounded-md justify-between"> */}
    <article key={course.id} className="flex max-w-xl flex-col items-start justify-between"> 
            <div className="flex items-center gap-x-4 text-xs">
                    <time dateTime={course.datetime} className="text-black">
                    {course.date}
                    </time>
                    <span className="font-medium">{course.tags[0]}</span>
                    <a
                    href={course.category.href}
                    className="relative z-10 rounded-full bg-open-know-tertiary px-3 py-1.5 font-medium text-black hover:bg-open-know-secondary hover:text-white"
                    >
                    {course.category.title}
                    </a>
                    
                </div>
                <div className="group relative grow">
                    <h3 className="mt-3 text-lg/6 font-semibold text-black group-hover:text-open-know-secondary">
                    <span>{displayCourse?.title}</span>
                    </h3>
                    <p className="mt-5 line-clamp-3 text-sm/6 text-black">{displayCourse.description}</p>
                </div>
                <div className="relative mt-8 flex items-center gap-x-4 justify-self-end">
                    <img alt="" src={displayCourse.author.imageUrl} className="size-10 rounded-full bg-gray-800" />
                    <div className="text-sm/6">
                    <p className="font-semibold text-black">
                        <a href={displayCourse.author.href}>
                        <span className="absolute inset-0" />
                        {displayCourse.author.name}
                        </a>
                    </p>
                    <p className="text-gray-400">{displayCourse.author.role}</p>
                    </div>
                                        <button className="ml-auto rounded-md bg-open-know-secondary text-white px-3 py-1.5" onClick={handleEnroll}>
                                            {enrolled? 'Zapisano' : 'Zapisz się'}
                                        </button>
            </div>
                        <div className="mt-6">
                            <h4 className="font-semibold">Materiały</h4>
                            <ul className="mt-2">
                                {materials.map(m => (
                                    <li key={m.id} className="mb-2">
                                        <div className="flex items-center gap-2">
                                            <span className="px-2 py-1 bg-open-know-tertiary rounded-md">{m.type}</span>
                                            <button className="underline" onClick={() => setExpanded(expanded === m.id ? null : m.id)}>{m.name}</button>
                                            <button className="ml-auto rounded-md bg-open-know-secondary text-white px-2 py-1" onClick={() => handleCheckpoint(m.id)}>Oznacz ukończone</button>
                                        </div>
                                        {expanded === m.id && (
                                            <pre className="bg-black/5 p-3 rounded-md mt-2 overflow-x-auto text-sm">{typeof m.content === 'object' ? JSON.stringify(m.content, null, 2) : String(m.content)}</pre>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>
    </article>    
   </> )
}

export default Course