import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getCourseMaterials, setCheckpoint, completeCourse, getCourseProgress, completeMaterial } from "../service/materials";
import coursesService from '../service/courses'

const Course = ({course}) => {
    const { id } = useParams();
    const [materials, setMaterials] = useState([]);
    const [enrolled, setEnrolled] = useState(false);
    const [completed, setCompleted] = useState(false);
    const [toast, setToast] = useState('');
    const [expanded, setExpanded] = useState(null);
    const [courseState, setCourseState] = useState(null);

    useEffect(() => {
        async function load() {
            if (!id && !course) return;
            const courseId = course?.id || Number(id);
            try {
                // Always fetch course details to get materials with completion flags
                const c = course || await coursesService.getCourseById(courseId);
                if (c) {
                    setCourseState(c);
                    if (Array.isArray(c.materials)) setMaterials(c.materials);
                }
                const local = JSON.parse(window.localStorage.getItem('OpenKnowUser'))
                const userId = local?.id
                // enrollment check only when logged in
                if (userId) {
                    const userCourses = await coursesService.getUserCourses(userId)
                    const isEnrolled = Array.isArray(userCourses) && userCourses.some(cu => cu.id === courseId)
                    setEnrolled(isEnrolled)
                    // progress check
                    const progress = await getCourseProgress(courseId, userId)
                    setCompleted(!!progress?.completed)
                } else {
                    setEnrolled(false)
                    setCompleted(false)
                }
            } catch (err) {
                console.error('Failed to load course or materials', err);
            }
        }
        load();
    }, [id, course]);

    const handleUnenroll = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        if (e && e.stopPropagation) e.stopPropagation();
        const courseId = displayCourse?.id || Number(id);
        try {
            const ok = await coursesService.unenroll(courseId);
            if (ok) {
                setEnrolled(false);
                setToast('Wypisano z kursu');
                try { window.dispatchEvent(new CustomEvent('enrollment-changed', { detail: { courseId, enrolled: false } })); } catch(e){}
            }
        } catch (err) {
            console.error('Unenroll failed', err);
            setToast('Błąd podczas wypisania');
        }
        try {
            const local = JSON.parse(window.localStorage.getItem('OpenKnowUser'));
            const userId = local?.id || 1;
            await coursesService.getUserCourses(userId);
        } catch {}
    };

    const handleCheckpoint = async (materialId, e) => {
        if (e && e.preventDefault) e.preventDefault();
        if (e && e.stopPropagation) e.stopPropagation();
        const res = await setCheckpoint(displayCourse?.id || Number(id), 1);
        if (res && res.ok) {
            setExpanded(materialId);
        }
    };

    const handleComplete = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        if (e && e.stopPropagation) e.stopPropagation();
        const user = JSON.parse(window.localStorage.getItem('OpenKnowUser'));
        const userId = user?.id || 1;
        const res = await completeCourse(displayCourse?.id || Number(id), userId)
        if (res && res.success) setCompleted(true)
    }

    const displayCourse = course || courseState
    const localUser = JSON.parse(window.localStorage.getItem('OpenKnowUser') || 'null')
    const isGuest = !localUser
    if (displayCourse==null && !id) return null;
    return(<>
    {toast && (
        <div className="fixed top-4 right-4 bg-black/80 text-white px-3 py-2 rounded" onAnimationEnd={() => setToast('')}>{toast}</div>
    )}
    {/* blue boxes variant
    <article key={course.id} className="flex max-w-xl flex-col items-start bg-open-know-secondary py-4 px-2 rounded-md justify-between"> */}
    <article key={displayCourse?.id || id} className="flex max-w-xl flex-col items-start justify-between"> 
            <div className="flex items-center gap-x-4 text-xs">
                    <time dateTime={displayCourse?.datetime} className="text-black">
                    {displayCourse?.date}
                    </time>
                    <span className="font-medium">{displayCourse?.tags?.[0]}</span>
                    <a
                    href={displayCourse?.category?.href}
                    className="relative z-10 rounded-full bg-open-know-tertiary px-3 py-1.5 font-medium text-black hover:bg-open-know-secondary hover:text-white"
                    >
                    {displayCourse?.category?.title}
                    </a>
                    
                </div>
                <div className="group relative grow">
                    <h3 className="mt-3 text-lg/6 font-semibold text-black group-hover:text-open-know-secondary">
                    <a href={`/course/${displayCourse?.id || id}`}>{displayCourse?.title}</a>
                    </h3>
                    <p className="mt-5 line-clamp-3 text-sm/6 text-black">{displayCourse?.description}</p>
                </div>
                <div className="relative mt-8 flex items-center gap-x-4 justify-self-end">
                    <img alt="" src={displayCourse?.author?.imageUrl} className="size-10 rounded-full bg-gray-800" />
                    <div className="text-sm/6">
                    <p className="font-semibold text-black">
                        <a href={displayCourse?.author?.href}>
                        {displayCourse?.author?.name}
                        </a>
                    </p>
                    <p className="text-gray-400">{displayCourse?.author?.role}</p>
                    </div>
                                        {isGuest ? (
                                            <Link to={`/login`} className={`ml-auto inline-block rounded-md px-3 py-1.5 bg-open-know-secondary text-white`}>
                                                Zaloguj, aby zapisać się
                                            </Link>
                                        ) : enrolled ? (
                                            <Link to={`/course/${displayCourse?.id || id}/confirm-unenroll`} className={`ml-auto inline-block rounded-md px-3 py-1.5 bg-green-600 text-white`}>
                                                Wypisz się
                                            </Link>
                                        ) : (
                                            <Link to={`/course/${displayCourse?.id || id}/confirm-enroll`} className={`ml-auto inline-block rounded-md px-3 py-1.5 bg-open-know-secondary text-white`}>
                                                Zapisz się
                                            </Link>
                                        )}
            </div>
                        <div className="mt-6">
                            <h4 className="font-semibold">Materiały</h4>
                            <ul className="mt-2">
                                {materials.map(m => (
                                    <li key={m.id} className="mb-2">
                                        <div className="flex items-center gap-2">
                                            <span className="px-2 py-1 bg-open-know-tertiary rounded-md">{m.type}</span>
                                            <button type="button" className="underline" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setExpanded(expanded === m.id ? null : m.id); }}>{m.name}</button>
                                                                                        <button
                                                                                            type="button"
                                                                                            className={`ml-auto rounded-md px-2 py-1 ${m.completed ? 'bg-green-600 text-white' : 'bg-open-know-secondary text-white'}`}
                                                                                            onClick={async (e) => {
                                                                                                e.preventDefault();
                                                                                                e.stopPropagation();
                                                                                                const local = JSON.parse(window.localStorage.getItem('OpenKnowUser'))
                                                                                                const userId = local?.id || 1
                                                                                                const res = await completeMaterial(displayCourse?.id || Number(id), m.id, userId)
                                                                                                if (res && typeof res.progressPercent === 'number') {
                                                                                                    setMaterials(prev => prev.map(x => x.id === m.id ? { ...x, completed: true } : x))
                                                                                                    setCompleted(res.progressPercent >= 100)
                                                                                                }
                                                                                            }}
                                                                                        >Oznacz ukończone</button>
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