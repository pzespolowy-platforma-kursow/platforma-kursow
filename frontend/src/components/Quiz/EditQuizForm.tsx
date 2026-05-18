import { Quiz, QuizQuestion, QuizAnswer } from "./Quiz"
import { TrashIcon, PlusIcon } from "@heroicons/react/24/outline"
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import coursesService from "../../service/courses";


const EditQuestionForm = ({
    question,
    setQuestion,
    deleteQuestion,
}: {
    question: QuizQuestion,
    setQuestion: (q: QuizQuestion) => void,
    deleteQuestion: () => void,
}) => {

    const addNewAnswer = () => {
        question.answers.push(new QuizAnswer("Nowa odpowiedź", false));
        setQuestion(question);
    }
    const deleteAnswerHandler = (indexToRemove : number) => {
        question.answers = question.answers.filter((_, index) => index !== indexToRemove);
        // Create a new Quiz instance or update the state with a new object
        setQuestion(question)
        
    };

    return (
        <div>
            {/* Header */}
            <div className="flex items-center justify-between gap-4 mt-5">
                <textarea
                    value={question.text}
                    onChange={(e) => {
                        // Create a new instance to trigger React update
                        const updatedQuestion = { ...question, text: e.target.value } as QuizQuestion;
                        setQuestion(updatedQuestion);
                    }}
                    className="text-2xl font-semibold bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none px-1 w-full resize-none"
                    rows={1}
                    onInput={(e) => {
                        const target = e.currentTarget;
                        target.style.height = "inherit";
                        target.style.height = `${target.scrollHeight}px`;
                    }}
                />
                <button onClick={deleteQuestion} className="p-2 hover:bg-red-50 rounded-full transition-colors">
                    <TrashIcon className="h-6 w-6 text-red-500" />
                </button>
            </div>


            {/* Answers Section */}
            <div className="mt-4 space-y-2">
                {question.answers.map((a, index) => (
                    <div key={index} className="flex gap-2 items-center">
                        <input
                            type="checkbox"
                            checked={a.isCorrect}
                            onChange={(e) => {
                                const target = e.currentTarget;
                                const updatedQuestion = {...question } as QuizQuestion;
                                updatedQuestion.answers[index].isCorrect = target.checked;
                                setQuestion(updatedQuestion);
                            }}
                        />
                        <textarea
                            value={a.text}
                            className="resize-none grow"
                            rows={1}
                            onChange={(e) => {
                                const target = e.currentTarget;
                                const updatedQuestion = {...question} as QuizQuestion;
                                updatedQuestion.answers[index].text = target.value;
                                setQuestion(updatedQuestion);
                            }}
                        />
                        <button onClick={() =>deleteAnswerHandler(index)} className="p-2 hover:bg-red-50 rounded-full transition-colors">
                            <TrashIcon className="h-4 w-4 text-red-500" />
                        </button>

                    </div>
                ))}
                <div
                    onClick={addNewAnswer}
                    className="flex items-center gap-2 px-2 py-1 w-fit cursor-pointer group transition-colors hover:bg-green-50 rounded-md"
                >
                    <PlusIcon
                        className="h-5 w-5 text-green-500 group-hover:text-green-600"
                    />
                    <span className="text-sm font-medium text-green-600 group-hover:text-green-700">
                        Dodaj nową odpowiedź
                    </span>
                </div>
            </div>
        </div>
    )
}

const AddQuestionButton = ({ onClick }: { onClick: () => void }) => {
    return (
        <button
            onClick={onClick}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
        >
            Dodaj pytanie
        </button>
    )
}

const SaveQuizButton = ({ onClick, saving }: { onClick: () => void, saving: boolean }) => {
    return (
        <button
            onClick={onClick}
            disabled={saving}
            className="mt-4 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition disabled:opacity-50"
        >
            {saving ? "Zapisywanie..." : "Zapisz quiz"}
        </button>
    )
}

const EditQuizForm = () => {
    const { materialId } = useParams<{ materialId: string }>();
    const navigate = useNavigate();
    const [quiz, setQuiz] = useState<Quiz>(new Quiz([]));
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const loadQuiz = async () => {
            try {
                const data = await coursesService.getQuizForAdmin(materialId);
                const questions = data.questions.map((q: any) =>
                    new QuizQuestion(
                        q.awardedPoints,
                        q.answers.map((a: any) => new QuizAnswer(a.text, a.isCorrect)),
                        q.isMultipleChoice,
                        q.text ?? "",
                        q.multipleChoiceAwardPartiallyCorrect
                    )
                );
                setQuiz(new Quiz(questions, data.minimumPercentageRequired ?? 100));
            } catch {
                // Quiz nie istnieje jeszcze dla tego materiału
            }
        };
        loadQuiz();
    }, [materialId]);

    const questionDeleteHandler = (indexToRemove: number) => {
        const updatedQuestions = quiz.questions.filter((_, index) => index !== indexToRemove);
        setQuiz(new Quiz(updatedQuestions));
    };

    const questionChangeHandler = (index: number, updatedQuestion: QuizQuestion) => {
        const updatedQuestions = [...quiz.questions];
        updatedQuestions[index] = updatedQuestion;
        setQuiz(new Quiz(updatedQuestions));
    }

    const addNewQuestion = () => {
        const newQ = new QuizQuestion(Date.now(), [], false, "Nowe pytanie", false);
        setQuiz(new Quiz([...quiz.questions, newQ]));
    }

    const handleSave = async () => {
        setSaving(true);
        try {
            let existingQuizId: number | null = null;
            try {
                const existing = await coursesService.getQuizForAdmin(materialId);
                existingQuizId = existing.id;
            } catch {
                // Quiz nie istnieje - zostanie utworzony
            }

            if (existingQuizId !== null) {
                await coursesService.deleteQuiz(existingQuizId);
            }

            await coursesService.createQuiz(materialId, {
                minimumPercentageRequired: quiz.minimumPercentageRequired,
                isPercentageMode: false,
                questions: quiz.questions.map(q => ({
                    text: q.text,
                    awardedPoints: q.awardedPoints,
                    isMultipleChoice: q.isMultipleChoice,
                    multipleChoiceAwardPartiallyCorrect: q.multipleChoiceAwardPartiallyCorrect,
                    answers: q.answers.map(a => ({
                        text: a.text,
                        isCorrect: a.isCorrect,
                    })),
                })),
            });

            navigate("../../");
        } catch (error) {
            console.error("Błąd zapisu quizu:", error);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="p-6">
            {quiz.questions.map((q, index) => (
                <EditQuestionForm
                    key={index}
                    question={q}
                    setQuestion={(updatedVal) => questionChangeHandler(index, updatedVal)}
                    deleteQuestion={() => questionDeleteHandler(index)}
                />
            ))}
            <div className="flex gap-4">
                <AddQuestionButton onClick={addNewQuestion} />
                <SaveQuizButton onClick={handleSave} saving={saving} />
            </div>
        </div>
    )
}

export { EditQuizForm };
