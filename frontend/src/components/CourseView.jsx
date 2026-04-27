import {useParams } from "react-router-dom"
import PrimaryButton from "./PrimaryButton"
import { useDispatch, useSelector } from "react-redux"
import { GlobeAltIcon, LockClosedIcon, UserGroupIcon} from "@heroicons/react/24/outline"
import { WarnButton } from "./WarnButton"
import { useEffect, useState } from "react"
import coursesService from "../service/courses"
import inboxService from "../service/inbox"
import { setUserCourses } from "../reducers/userReducer"
import { WarnModal } from "./WarnModal"
import StarRating from "./atoms/StarRating"
const TreeElem = ({name}) => {
    return (
        <div className="flex gap-x-3">
            <div className="flex border-open-know-tertiary border-l-2 items-center w-[5%]">
                <hr className="text-open-know-tertiary outline-1 w-[100%]" />
            </div>
            <div>{name}</div>
        </div>
    )
}
const Tree = ({elems,title})=>{
    if(!elems || elems.length==0){
        return null
    }
    const main=elems.slice(0,-1)
    const last= elems[elems.length-1]
    
    return (
        <div className="flex flex-col mt-4 gap-2">
            <div className="text-lg text-open-know-secondary">{title}</div>
            {main.map(m=>(
                <TreeElem key={m.id} name={m.title}/>
            ))}
            <div>{last.title} </div>
        </div>
    )
}

export const CourseView = () => {
    const dispatch = useDispatch()
    const user = useSelector(state=>state.user)
    const id = useParams().id
    const [modalVisible,setModalVisible] = useState(false)
    const [description,setDescription] = useState({})
    const [isApplying, setIsApplying] = useState(false)
    const [hasApplied, setHasApplied] = useState(false)
    const [hoverRating, setHoverRating] = useState(0)
    const [userRating, setUserRating] = useState(0)
    const [reviews, setReviews] = useState([])
    const [reviewText, setReviewText] = useState('')
    const [isSubmittingReview, setIsSubmittingReview] = useState(false)
    const [showQuestionForm, setShowQuestionForm] = useState(false)
    const [questionSubject, setQuestionSubject] = useState('')
    const [questionBody, setQuestionBody] = useState('')
    const [isSendingQuestion, setIsSendingQuestion] = useState(false)
    const [questionSent, setQuestionSent] = useState(false)
    const modalAbortHandler = () => {
        setModalVisible(false)
    }
    const enrollHandler = async (e) => {
        user &&  await coursesService.enrollToCourse(id)
        const myCourses  = await coursesService.getActiveCourses()
        dispatch(setUserCourses(myCourses))
    }
    const applyToPartialCourseHandler = async () => {
        if (!user) {
            return
        }

        try {
            setIsApplying(true)
            const result = await coursesService.applyToPartialCourse(id)
            if (result?.success) {
                setHasApplied(true)
            }
        } catch (error) {
            alert('Nie udało się wysłać zgłoszenia. Spróbój ponownie')
        } finally {
            setIsApplying(false)
        }
    }
    const courseLeaveHandler = () => {
        try{
            coursesService.leaveCourse(id)
            dispatch(setUserCourses( user.courses.filter(c=>c.id!=id)))
        }
        catch (error){
            alert('Nie udało się wypisać z kursu. Spróbój ponownie')
        }
        
        setModalVisible(false)
    }
    useEffect(()=>{
        async function  getDescription(){
            const description = await coursesService.getCourseDescription(id);
            setDescription(description)
        }
        async function getReviews() {
            const data = await coursesService.getReviews(id)
            setReviews(data)
        }
        getDescription()
        getReviews()
    },[])

    const handleRate = async (rating) => {
        if (!user) return
        const updated = await coursesService.rateCourse(id, rating)
        setDescription(prev => ({ ...prev, ...updated }))
        setUserRating(rating)
    }
    const handleAddReview = async (e) => {
        e.preventDefault()
        if (!reviewText.trim()) return
        try {
            setIsSubmittingReview(true)
            const newReview = await coursesService.addReview(id, reviewText.trim())
            setReviews(prev => [newReview, ...prev.filter(r => r.uniqueid !== newReview.uniqueid)])
            setReviewText('')
            setDescription(prev => ({ ...prev, reviewCount: (prev.reviewCount || 0) + (reviews.some(r => r.uniqueid === newReview.uniqueid) ? 0 : 1) }))
        } finally {
            setIsSubmittingReview(false)
        }
    }
    const handleSendQuestion = async (e) => {
        e.preventDefault()
        if (!questionSubject.trim() || !questionBody.trim()) return
        try {
            setIsSendingQuestion(true)
            await inboxService.sendQuestion(id, questionSubject.trim(), questionBody.trim())
            setQuestionSent(true)
            setQuestionSubject('')
            setQuestionBody('')
        } finally {
            setIsSendingQuestion(false)
        }
    }

    const currentCourse = user && user.courses &&  user.courses.filter(c=>c.id==id)[0]
    const isPartialCourse = description.access === 'partial'
    const canApplyToPartialCourse = isPartialCourse && !currentCourse
    
    const accessCategories = [
        {name:'Publiczny',apiName:'public', icon: <GlobeAltIcon className="size-5"/>},
        {name:'Chroniony',apiName:'partial', icon: <UserGroupIcon className="size-5"/>},
        {name:'Prywatny',apiName:'hidden', icon: <LockClosedIcon className="size-5"/>}
    ]
    const courseDesc = "Lorem ipsum dolor sit amet consectetur, adipisicing elit. Impedit ducimus est quas delectus vel saepe eius? Ipsum dolore quidem similique aperiam. Beatae nesciunt laborum cupiditate praesentium repudiandae. Ratione culpa et, enim dolore, mollitia, hic praesentium rerum voluptatem dolor cum quis nesciunt ullam vero! Impedit excepturi assumenda natus. Id eaque fuga dolorem architecto error quidem beatae atque deserunt nostrum soluta. Inventore ab provident nesciunt magni fuga explicabo odio at est laudantium soluta aperiam, voluptatum quibusdam iure tenetur cum quia reiciendis neque libero voluptates, vero velit illum aspernatur. Aperiam, ab? Totam cupiditate deserunt fuga dolorem nam, dicta eum laborum amet culpa, sapiente qui quis alias sit? Ipsa expedita eius ex cupiditate tenetur sint incidunt omnis praesentium autem excepturi atque odio commodi nemo quas laborum labore tempora quisquam magnam itaque, fugit distinctio beatae voluptas! Molestias nisi aliquid unde."
    const isEnrolled = Boolean(currentCourse)
    const hasMaterials = Array.isArray(description.materials) && description.materials.length > 0
    return (
        <div className="flex justify-center py-4 gap-y-1">
            {modalVisible && <WarnModal 
                abortHandler={modalAbortHandler} 
                confirmHandler={courseLeaveHandler}
                message='Czy na pewno chcesz opuścić kurs ?'
                /> }
            <div className="flex-col p-3 w-[70%]">
                <div className="flex justify-between">
                    <div className="text-2xl text-open-know-secondary">{description.name}</div>
                    <div>
                        {
                        currentCourse ? 
                        <WarnButton clickHandler={()=>setModalVisible(true)}>Wypisz się</WarnButton>
                        : canApplyToPartialCourse && user ?
                        <button
                            type="button"
                            onClick={applyToPartialCourseHandler}
                            disabled={isApplying || hasApplied}
                            className="bg-open-know-primary text-white dark:open-know-primary rounded-md px-3 py-2 text-sm font-medium disabled:opacity-80"
                        >
                            {hasApplied ? 'Zgłoszenie wysłane' : isApplying ? 'Zapisywanie...' : 'Zapisz się'}
                        </button>
                        :
                        <PrimaryButton clickHandler={enrollHandler} href={user ? null : '/login'}>Zapisz się</PrimaryButton>    
                        }
                    </div>
                </div>
                <div className="flex flex-col gap-y-1">
                    <div className="flex text-sm">{description.author || 'Autor'}</div>
                    <div className="flex items-center text-sm gap-x-1">
                        {accessCategories.filter(c=>c.apiName==description.access)[0]?.icon} 
                        {accessCategories.filter(c=>c.apiName==description.access)[0]?.name}
                    </div>
                    <div className="flex items-center gap-x-3 mt-1">
                        <StarRating avgRating={description.avgRating} ratingCount={description.ratingCount} />
                        {description.reviewCount > 0 && (
                            <a
                                href="#reviews"
                                className="text-sm text-open-know-secondary hover:underline"
                            >
                                {description.reviewCount} {description.reviewCount === 1 ? 'opinia' : description.reviewCount < 5 ? 'opinie' : 'opinii'}
                            </a>
                        )}
                        {user && (
                            <div className="flex items-center gap-x-1 text-sm text-gray-400">
                                <span>Oceń:</span>
                                {[1,2,3,4,5].map(i => (
                                    <button
                                        key={i}
                                        className={`text-xl leading-none ${
                                            i <= (hoverRating || userRating) ? 'text-open-know-secondary' : 'text-gray-300'
                                        } hover:text-open-know-secondary`}
                                        onMouseEnter={() => setHoverRating(i)}
                                        onMouseLeave={() => setHoverRating(0)}
                                        onClick={() => handleRate(i)}
                                    >
                                        ★
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
                
                <div className="mt-5">{description.description || courseDesc}</div>
                
                <Tree elems={description.materials} title={'Materiały'}/>
                    {isEnrolled && (
                      <div className="mt-auto flex justify-end pt-6">
                        <PrimaryButton href={`/course/${id}/materials`}>
                          Zobacz materiały
                        </PrimaryButton>
                      </div>
                    )}

                <div id="reviews" className="mt-8">
                    <div className="text-lg text-open-know-secondary mb-4">Opinie</div>
                    {user && (
                        <form onSubmit={handleAddReview} className="mb-6 flex flex-col gap-y-2">
                            <textarea
                                className="w-full border border-gray-300 rounded-md p-2 text-sm resize-none focus:outline-none focus:border-open-know-secondary"
                                rows={3}
                                placeholder="Napisz swoją opinię..."
                                value={reviewText}
                                onChange={e => setReviewText(e.target.value)}
                            />
                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={isSubmittingReview || !reviewText.trim()}
                                    className="bg-open-know-primary text-white rounded-md px-4 py-2 text-sm font-medium disabled:opacity-50"
                                >
                                    {isSubmittingReview ? 'Wysyłanie...' : 'Dodaj opinię'}
                                </button>
                            </div>
                        </form>
                    )}
                    {reviews.length === 0 ? (
                        <div className="text-sm text-gray-400">Brak opinii dla tego kursu.</div>
                    ) : (
                        <div className="flex flex-col gap-y-4">
                            {reviews.map(review => (
                                <div key={review.uniqueid} className="border border-gray-200 rounded-md p-3">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-sm font-medium text-open-know-secondary">{review.user?.name}</span>
                                        <span className="text-xs text-gray-400">{new Date(review.createdAt).toLocaleDateString('pl-PL')}</span>
                                    </div>
                                    <div className="text-sm text-gray-700">{review.content}</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {user && (
                    <div className="mt-8">
                        <div className="text-lg text-open-know-secondary mb-4">Zadaj pytanie autorowi</div>
                        {questionSent ? (
                            <div className="rounded-md bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">
                                Pytanie zostało wysłane! Odpowiedź znajdziesz w skrzynce odbiorczej.
                                <button
                                    type="button"
                                    className="ml-3 underline"
                                    onClick={() => setQuestionSent(false)}
                                >
                                    Zadaj kolejne pytanie
                                </button>
                            </div>
                        ) : showQuestionForm ? (
                            <form onSubmit={handleSendQuestion} className="flex flex-col gap-y-2">
                                <input
                                    type="text"
                                    className="w-full border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:border-open-know-secondary"
                                    placeholder="Temat pytania..."
                                    value={questionSubject}
                                    onChange={e => setQuestionSubject(e.target.value)}
                                />
                                <textarea
                                    className="w-full border border-gray-300 rounded-md p-2 text-sm resize-none focus:outline-none focus:border-open-know-secondary"
                                    rows={4}
                                    placeholder="Treść pytania..."
                                    value={questionBody}
                                    onChange={e => setQuestionBody(e.target.value)}
                                />
                                <div className="flex gap-x-2 justify-end">
                                    <button
                                        type="button"
                                        onClick={() => setShowQuestionForm(false)}
                                        className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
                                    >
                                        Anuluj
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSendingQuestion || !questionSubject.trim() || !questionBody.trim()}
                                        className="rounded-md bg-open-know-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                                    >
                                        {isSendingQuestion ? 'Wysyłanie...' : 'Wyślij pytanie'}
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setShowQuestionForm(true)}
                                className="rounded-md border border-open-know-secondary px-4 py-2 text-sm font-medium text-open-know-secondary hover:bg-open-know-tertiary"
                            >
                                Zadaj pytanie
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}