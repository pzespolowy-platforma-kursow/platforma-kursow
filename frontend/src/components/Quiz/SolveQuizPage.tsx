import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import coursesService from "../../service/courses";
import { Quiz, QuizQuestion, QuizAnswer } from "./Quiz";

function mapToQuiz(data: any): Quiz {
  const questions: QuizQuestion[] = data.questions.map(
    (q: any) =>
      new QuizQuestion(
        q.awardedPoints,
        q.answers.map((a: any) => new QuizAnswer(a.text, a.isCorrect, a.id)),
        q.isMultipleChoice,
        q.text,
        q.multipleChoiceAwardPartiallyCorrect,
        q.id,
      ),
  );
  if (data.isPercentageMode) {
    return new Quiz(questions, false, data.minimumPercentageRequired ?? 100);
  }
  return new Quiz(
    questions,
    false,
    100,
    data.minimumPointsRequired ?? undefined,
  );
}

function shuffleAnswers(quiz: Quiz | null, setQuiz: any) {
  if (!quiz) return;
  const quizCopy = quiz.shallowCopy();
  const questions = [];
  for (const q of quizCopy.questions) {
    const answers = q.randomizeAnswers();
    const question = new QuizQuestion(
      q.awardedPoints,
      answers,
      q.isMultipleChoice,
      q.text,
      q.multipleChoiceAwardPartiallyCorrect,
      q.id,
    );
    questions.push(question);
  }
  quizCopy.questions = questions;
  setQuiz(quizCopy);
}

function SolveQuizPage() {
  const { id, materialId } = useParams<{ id: string; materialId: string }>();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selections, setSelections] = useState<Record<number, Set<number>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState<{ earned: number; total: number } | null>(
    null,
  );
  const [courseName, setCourseName] = useState("Kurs");
  const [materialName, setMaterialName] = useState("Quiz");
  const [pointsFromQuestion, setPointsfromQuestion] = useState<
    Map<number, number>
  >(new Map());

  useEffect(() => {
    async function load() {
      try {
        const [quizData, courseData, materials] = await Promise.all([
          coursesService.getQuizForUser(materialId),
          coursesService.getCourseDescription(id),
          coursesService.getMaterials(id),
        ]);
        shuffleAnswers(mapToQuiz(quizData), setQuiz);
        setCourseName(courseData?.name || "Kurs");
        const mat = materials.find(
          (m: any) => String(m.uniqueid) === String(materialId),
        );
        setMaterialName(mat?.name || "Quiz");
      } catch {
        setError("Nie udało się pobrać quizu.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, materialId]);

  function toggleAnswer(
    questionId: number,
    answerId: number,
    isMultiple: boolean,
  ) {
    setSelections((prev) => {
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

  function hasPassed(percentage: number, points: number): boolean {
    if (!quiz) return false;
    let passed = false;
    if (quiz.isPercentageMode) {
      passed = percentage >= quiz.minimumPercentageRequired;
    } else {
      passed = points >= quiz.minimumPointsRequired;
    }
    return passed;
  }

  function handleSubmit() {
    if (!quiz) return;
    let earned = 0;
    let total = 0;
    for (const q of quiz.questions) {
      total += q.awardedPoints;
      let earnedThisQuestion = 0.0;

      const selected = selections[q.id!] ?? new Set<number>();
      let howManyCorrectlySelected = 0;
      let correctAnswers = 0;
      let incorrectAnswers = 0;
      let totalAnswers = 0;
      for (const a of q.answers) {
        const isOk = a.isCorrect == selected.has(a.id!);
        howManyCorrectlySelected += isOk ? 1 : 0;
        if (a.isCorrect) correctAnswers++;
        else incorrectAnswers++;
        totalAnswers++;
      }
      // W przypadku pyytań jednokrotnego wyboru, wystaczy sprawdzić, czy poprawnie zaznaczono więcej niż jest możliwych błędnych odpowiedzi
      if (!q.isMultipleChoice) {
        if (howManyCorrectlySelected > incorrectAnswers)
          earnedThisQuestion = q.awardedPoints;
      } else {
        earnedThisQuestion = q.multipleChoiceAwardPartiallyCorrect
          ? (q.awardedPoints * 1.0 * howManyCorrectlySelected) / totalAnswers
          : q.awardedPoints *
            (howManyCorrectlySelected == totalAnswers ? 1 : 0);
      }
      setPointsfromQuestion((prev) => prev.set(q.id!, earnedThisQuestion));
      earned += earnedThisQuestion;
    }
    setScore({ earned: Math.round(earned * 100) / 100, total });
    setSubmitted(true);

    const percentage = total > 0 ? (earned / total) * 100 : 0;
    const points = earned;
    if (hasPassed(percentage, total))
      coursesService.viewMaterialPage(id, materialId, 1);
  }

  if (loading) return <div className="px-6 py-6">Ładowanie quizu...</div>;
  if (error || !quiz)
    return (
      <div className="px-6 py-6">
        {error ?? "Nie udało się załadować quizu."}
      </div>
    );

  //const passed = percentage !== null ? percentage >= quiz.minimumPercentageRequired : false;
  const percentage =
    score && score.total > 0
      ? (score.earned / score.total) * 100
      : score
        ? 100
        : 0;
  const points = score ? score.earned : 0;
  let passed = hasPassed(percentage, points);
  const ContinueButton = () => {
    return (
      <button
        onClick={() => {
          window.location.href = `/course/${id}/materials`;
        }}
        className="mt-8 w-full rounded-xl bg-green-200 px-6 py-3 font-semibold text-green-800 hover:bg-green-300 transition"
      >
        Przejdź dalej
      </button>
    );
  };

  const TryAgainButton = () => {
    return (
      <button
        onClick={() => {
          setSubmitted(false);
          setSelections({});
          shuffleAnswers(quiz, setQuiz);
          setScore(null);
        }}
        className="mt-8 w-full rounded-xl bg-gray-200 px-6 py-3 font-semibold text-gray-800 hover:bg-gray-300 transition"
      >
        Spróbuj ponownie
      </button>
    );
  };
  return (
    <div className="mx-auto max-w-4xl px-6 py-6">
      <div className="mb-6">
        <Link
          to={`/course/${id}/materials`}
          className="text-sm font-medium text-open-know-secondary"
        >
          Powrót do listy materiałów
        </Link>
        <h1 className="mt-3 text-3xl font-semibold text-open-know-secondary">
          {materialName}
        </h1>
        <p className="mt-2 text-sm text-gray-600">{courseName}</p>
      </div>

      {submitted && score && (
        <div
          className={`mb-6 rounded-xl px-6 py-5 border ${passed ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}
        >
          <p
            className={`text-xl font-semibold ${passed ? "text-green-700" : "text-red-700"}`}
          >
            {passed ? "Zaliczono!" : "Nie zaliczono"}
          </p>
          <p className="mt-1 text-gray-700">
            Wynik: {score.earned} / {score.total} pkt ({percentage?.toFixed(1)}
            %)
          </p>
          {quiz.isPercentageMode ? (
            <p className="mt-1 text-sm text-gray-500">
              Wymagane minimum: {quiz.minimumPercentageRequired}%
            </p>
          ) : (
            <p className="mt-1 text-sm text-gray-500">
              Wymagane minimum: {quiz.minimumPointsRequired} pkt
            </p>
          )}
        </div>
      )}

      <div className="space-y-6">
        {quiz.questions.map((q, qIdx) => {
          const selected = selections[q.id!] ?? new Set<number>();
          return (
            <div
              key={q.id}
              className="rounded-2xl bg-white px-6 py-6 shadow-sm ring-1 ring-gray-200"
            >
              <div className="mb-4 flex items-start justify-between gap-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  {qIdx + 1}. {q.text || "Pytanie"}
                </h2>
                <span className="shrink-0 rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-600">
                  {submitted ? `${pointsFromQuestion.get(q.id!) ?? 0} / ` : ""}
                  {q.awardedPoints} pkt
                </span>
              </div>
              {q.isMultipleChoice && (
                <p className="mb-3 text-sm text-gray-500">
                  Wybierz wszystkie poprawne odpowiedzi
                </p>
              )}
              <div className="space-y-2">
                {q.answers.map((a) => {
                  const isSelected = selected.has(a.id!);
                  let cls =
                    "flex items-center gap-3 rounded-lg px-4 py-3 border cursor-pointer transition-colors ";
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
                        onChange={() =>
                          toggleAnswer(q.id!, a.id!, q.isMultipleChoice)
                        }
                        className="shrink-0 accent-open-know-primary"
                      />
                      <span className="text-gray-800">{a.text}</span>
                      {submitted && a.isCorrect && (
                        <span className="ml-auto text-sm font-medium text-green-600">
                          Poprawna
                        </span>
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
      ) : passed ? (
        <ContinueButton />
      ) : (
        <TryAgainButton />
      )}
    </div>
  );
}

export default SolveQuizPage;
