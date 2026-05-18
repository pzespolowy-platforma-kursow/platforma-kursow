import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import coursesService from "../../service/courses";

type Answer = { id: number; text: string; isCorrect: boolean };
type Question = {
    id: number;
    text: string;
    awardedPoints: number;
    isMultipleChoice: boolean;
    multipleChoiceAwardPartiallyCorrect: boolean;
    answers: Answer[];
};
type QuizData = {
    id: number;
    minimumPercentageRequired: number | null;
    questions: Question[];
};

function SolveQuizPage() {
    const { id, materialId } = useParams<{ id: string; materialId: string }>();
    const [quiz, setQuiz] = useState<QuizData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selections, setSelections] = useState<Record<number, Set<number>>>({});
    const [submitted, setSubmitted] = useState(false);
    const [score, setScore] = useState<{ earned: number; total: number } | null>(null);
    const [courseName, setCourseName] = useState("Kurs");
    const [materialName, setMaterialName] = useState("Quiz");

    useEffect(() => {
        async function load() {
            try {
                const [quizData, courseData, materials] = await Promise.all([
                    coursesService.getQuizForUser(materialId),
                    coursesService.getCourseDescription(id),
                    coursesService.getMaterials(id),
                ]);
                setQuiz(quizData);
                setCourseName(courseData?.name || "Kurs");
                const mat = materials.find((m: any) => String(m.uniqueid) === String(materialId));
                setMaterialName(mat?.name || "Quiz");
            } catch {
                setError("Nie udało się pobrać quizu.");
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [id, materialId]);

    function toggleAnswer(questionId: number, answerId: number, isMultiple: boolean) {
        setSelections(prev => {
            const current = new Set(prev[questionId] ?? []);
            if (isMultiple) {
                if (current.has(answerId)) current.delete(answerId);
                else current.add(answerId);
            } else {
                current.clear();
                current.add(answerId);
            }
            return { ...prev, [questionId]: new Set(current) };
        });
    }

    function handleSubmit() {
        if (!quiz) return;
        let earned = 0;
        let total = 0;
        for (const q of quiz.questions) {
            total += q.awardedPoints;
            const selected = selections[q.id] ?? new Set<number>();
            if (!q.isMultipleChoice) {
                const correctId = q.answers.find(a => a.isCorrect)?.id;
                if (correctId !== undefined && selected.has(correctId)) {
                    earned += q.awardedPoints;
                }
            } else {
                const correct = q.answers.filter(a => a.isCorrect);
                const wrong = q.answers.filter(a => !a.isCorrect);
                const correctSelected = correct.filter(a => selected.has(a.id)).length;
                const wrongSelected = wrong.filter(a => selected.has(a.id)).length;
                if (q.multipleChoiceAwardPartiallyCorrect && correct.length > 0) {
                    const ratio = (correctSelected - wrongSelected) / correct.length;
                    earned += q.awardedPoints * Math.max(0, ratio);
                } else if (correctSelected === correct.length && wrongSelected === 0) {
                    earned += q.awardedPoints;
                }
            }
        }
        setScore({ earned: Math.round(earned * 100) / 100, total });
        setSubmitted(true);
    }

    if (loading) return <div className="px-6 py-6">Ładowanie quizu...</div>;
    if (error || !quiz) return <div className="px-6 py-6">{error ?? "Nie udało się załadować quizu."}</div>;

    const percentage = score && score.total > 0 ? (score.earned / score.total) * 100 : score ? 100 : null;
    const passed = percentage !== null ? percentage >= (quiz.minimumPercentageRequired ?? 100) : false;

    return (
        <div className="mx-auto max-w-4xl px-6 py-6">
            <div className="mb-6">
                <Link to={`/course/${id}/materials`} className="text-sm font-medium text-open-know-secondary">
                    Powrót do listy materiałów
                </Link>
                <h1 className="mt-3 text-3xl font-semibold text-open-know-secondary">{materialName}</h1>
                <p className="mt-2 text-sm text-gray-600">{courseName}</p>
            </div>

            {submitted && score && (
                <div className={`mb-6 rounded-xl px-6 py-5 border ${passed ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}>
                    <p className={`text-xl font-semibold ${passed ? "text-green-700" : "text-red-700"}`}>
                        {passed ? "Zaliczono!" : "Nie zaliczono"}
                    </p>
                    <p className="mt-1 text-gray-700">
                        Wynik: {score.earned} / {score.total} pkt ({percentage?.toFixed(1)}%)
                    </p>
                    {quiz.minimumPercentageRequired !== null && (
                        <p className="mt-1 text-sm text-gray-500">
                            Wymagane minimum: {quiz.minimumPercentageRequired}%
                        </p>
                    )}
                </div>
            )}

            <div className="space-y-6">
                {quiz.questions.map((q, qIdx) => {
                    const selected = selections[q.id] ?? new Set<number>();
                    return (
                        <div key={q.id} className="rounded-2xl bg-white px-6 py-6 shadow-sm ring-1 ring-gray-200">
                            <div className="mb-4 flex items-start justify-between gap-4">
                                <h2 className="text-lg font-semibold text-gray-900">
                                    {qIdx + 1}. {q.text || "Pytanie"}
                                </h2>
                                <span className="shrink-0 rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-600">
                                    {q.awardedPoints} pkt
                                </span>
                            </div>
                            {q.isMultipleChoice && (
                                <p className="mb-3 text-sm text-gray-500">Wybierz wszystkie poprawne odpowiedzi</p>
                            )}
                            <div className="space-y-2">
                                {q.answers.map(a => {
                                    const isSelected = selected.has(a.id);
                                    let cls = "flex items-center gap-3 rounded-lg px-4 py-3 border cursor-pointer transition-colors ";
                                    if (submitted) {
                                        if (a.isCorrect) cls += "bg-green-50 border-green-300";
                                        else if (isSelected) cls += "bg-red-50 border-red-300";
                                        else cls += "bg-gray-50 border-gray-200";
                                    } else {
                                        cls += isSelected
                                            ? "bg-open-know-primary/10 border-open-know-primary"
                                            : "bg-gray-50 border-gray-200 hover:bg-gray-100";
                                    }
                                    return (
                                        <label key={a.id} className={cls}>
                                            <input
                                                type={q.isMultipleChoice ? "checkbox" : "radio"}
                                                name={`question-${q.id}`}
                                                checked={isSelected}
                                                disabled={submitted}
                                                onChange={() => toggleAnswer(q.id, a.id, q.isMultipleChoice)}
                                                className="shrink-0 accent-open-know-primary"
                                            />
                                            <span className="text-gray-800">{a.text}</span>
                                            {submitted && a.isCorrect && (
                                                <span className="ml-auto text-sm font-medium text-green-600">Poprawna</span>
                                            )}
                                        </label>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>

            {!submitted ? (
                <button
                    onClick={handleSubmit}
                    className="mt-8 w-full rounded-xl bg-open-know-primary px-6 py-3 font-semibold text-white hover:bg-open-know-primary/90 transition"
                >
                    Sprawdź odpowiedzi
                </button>
            ) : (
                <button
                    onClick={() => { setSubmitted(false); setSelections({}); setScore(null); }}
                    className="mt-8 w-full rounded-xl bg-gray-200 px-6 py-3 font-semibold text-gray-800 hover:bg-gray-300 transition"
                >
                    Spróbuj ponownie
                </button>
            )}
        </div>
    );
}

export default SolveQuizPage;
