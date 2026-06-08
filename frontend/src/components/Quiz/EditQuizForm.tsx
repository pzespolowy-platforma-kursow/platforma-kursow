import { Quiz, QuizQuestion, QuizAnswer } from "./Quiz";
import { TrashIcon, PlusIcon } from "@heroicons/react/24/outline";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import coursesService from "../../service/courses";

const EditQuestionForm = ({
  question,
  setQuestion,
  deleteQuestion,
}: {
  question: QuizQuestion;
  setQuestion: (q: QuizQuestion) => void;
  deleteQuestion: () => void;
}) => {
  const addNewAnswer = () => {
    question.answers.push(new QuizAnswer("Nowa odpowiedź", false));
    setQuestion(question);
  };
  const deleteAnswerHandler = (indexToRemove: number) => {
    const answers = [...question.answers];
    answers[indexToRemove] = { ...answers[indexToRemove] };
    answers[indexToRemove].destroy = true;
    const updatedQuestions = new QuizQuestion(
      question.awardedPoints,
      answers,
      question.isMultipleChoice,
      question.text,
      question.multipleChoiceAwardPartiallyCorrect,
      question.id,
    );
    setQuestion(updatedQuestions);
  };

  return (
    <div className="border border-gray-200 rounded-lg p-4 mt-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <textarea
          value={question.text}
          onChange={(e) => {
            const updatedQuestion = {
              ...question,
              text: e.target.value,
            } as QuizQuestion;
            setQuestion(updatedQuestion);
          }}
          className="text-xl font-semibold bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none px-1 w-full resize-none"
          rows={1}
          onInput={(e) => {
            const target = e.currentTarget;
            target.style.height = "inherit";
            target.style.height = `${target.scrollHeight}px`;
          }}
        />
        <button
          onClick={deleteQuestion}
          className="p-2 hover:bg-red-50 rounded-full transition-colors"
        >
          <TrashIcon className="h-6 w-6 text-red-500" />
        </button>
      </div>

      {/* Question settings */}
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-700">
        <label className="flex items-center gap-2">
          <span>Punkty:</span>
          <input
            type="number"
            min={0}
            value={question.awardedPoints}
            onChange={(e) => {
              const updated = {
                ...question,
                awardedPoints: parseFloat(e.target.value) || 0,
              } as QuizQuestion;
              setQuestion(updated);
            }}
            className="border border-gray-300 rounded px-2 py-0.5 w-16 text-sm"
          />
        </label>
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={question.isMultipleChoice}
            onChange={(e) => {
              const updated = {
                ...question,
                isMultipleChoice: e.target.checked,
              } as QuizQuestion;
              setQuestion(updated);
            }}
          />
          Wielokrotny wybór
        </label>
        {question.isMultipleChoice && (
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={question.multipleChoiceAwardPartiallyCorrect}
              onChange={(e) => {
                const updated = {
                  ...question,
                  multipleChoiceAwardPartiallyCorrect: e.target.checked,
                } as QuizQuestion;
                setQuestion(updated);
              }}
            />
            Przyznaj punkty za częściowo poprawną odpowiedź
          </label>
        )}
      </div>

      {/* Answers Section */}
      <div className="mt-4 space-y-2">
        {question.answers
          .filter((a) => !a.destroy)
          .map((a, index) => (
            <div key={index} className="flex gap-2 items-center">
              <input
                type="checkbox"
                checked={a.isCorrect}
                onChange={(e) => {
                  const target = e.currentTarget;
                  const updatedQuestion = { ...question } as QuizQuestion;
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
                  const updatedQuestion = { ...question } as QuizQuestion;
                  updatedQuestion.answers[index].text = target.value;
                  setQuestion(updatedQuestion);
                }}
              />
              <button
                onClick={() => deleteAnswerHandler(index)}
                className="p-2 hover:bg-red-50 rounded-full transition-colors"
              >
                <TrashIcon className="h-4 w-4 text-red-500" />
              </button>
            </div>
          ))}
        <div
          onClick={addNewAnswer}
          className="flex items-center gap-2 px-2 py-1 w-fit cursor-pointer group transition-colors hover:bg-green-50 rounded-md"
        >
          <PlusIcon className="h-5 w-5 text-green-500 group-hover:text-green-600" />
          <span className="text-sm font-medium text-green-600 group-hover:text-green-700">
            Dodaj nową odpowiedź
          </span>
        </div>
      </div>
    </div>
  );
};

const AddQuestionButton = ({ onClick }: { onClick: () => void }) => {
  return (
    <button
      onClick={onClick}
      className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
    >
      Dodaj pytanie
    </button>
  );
};

const SaveQuizButton = ({
  onClick,
  saving,
}: {
  onClick: () => void;
  saving: boolean;
}) => {
  return (
    <button
      onClick={onClick}
      disabled={saving}
      className="mt-4 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition disabled:opacity-50"
    >
      {saving ? "Zapisywanie..." : "Zapisz quiz"}
    </button>
  );
};

const SettingsPanel = ({
  quiz,
  setQuiz,
}: {
  quiz: Quiz;
  setQuiz: (q: Quiz) => void;
}) => {
  const switchToPercentage = () => {
    const updated = quiz.shallowCopy();
    updated.minimumPercentageRequired = quiz.minimumPercentageRequired;
    setQuiz(updated);
  };

  const switchToPoints = () => {
    const updated = quiz.shallowCopy();
    updated.minimumPointsRequired = quiz.minimumPointsRequired;
    setQuiz(updated);
  };

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
      <h2 className="text-lg font-semibold mb-4">Ustawienia quizu</h2>
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium w-52">Tryb zaliczania:</span>
          <div className="flex rounded overflow-hidden border border-gray-300">
            <button
              onClick={switchToPercentage}
              className={`px-3 py-1 text-sm transition-colors ${quiz.isPercentageMode ? "bg-blue-600 text-white" : "bg-white text-gray-700 hover:bg-gray-100"}`}
            >
              Procentowy
            </button>
            <button
              onClick={switchToPoints}
              className={`px-3 py-1 text-sm transition-colors border-l border-gray-300 ${!quiz.isPercentageMode ? "bg-blue-600 text-white" : "bg-white text-gray-700 hover:bg-gray-100"}`}
            >
              Punktowy
            </button>
          </div>
        </div>

        {quiz.isPercentageMode ? (
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium w-52">
              Minimalny procent:
            </label>
            <input
              type="number"
              min={0}
              max={100}
              value={quiz.minimumPercentageRequired}
              onChange={(e) => {
                const updated = quiz.shallowCopy();
                updated.minimumPercentageRequired =
                  parseFloat(e.target.value) || 0;
                setQuiz(updated);
              }}
              className="border border-gray-300 rounded px-2 py-1 w-20 text-sm"
            />
            <span className="text-sm text-gray-500">%</span>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium w-52">
              Minimalna liczba punktów:
            </label>
            <input
              type="number"
              min={0}
              value={quiz.minimumPointsRequired}
              onChange={(e) => {
                const updated = quiz.shallowCopy();
                updated.minimumPointsRequired = parseFloat(e.target.value) || 0;
                setQuiz(updated);
              }}
              className="border border-gray-300 rounded px-2 py-1 w-20 text-sm"
            />
            <span className="text-sm text-gray-500">
              pkt (max: {quiz.maxPoints})
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

const EditQuizForm = () => {
  const { materialId } = useParams<{ materialId: string }>();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState<Quiz>(new Quiz([], true));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadQuiz = async () => {
      try {
        const data = await coursesService.getQuizForAdmin(materialId);
        const questions = data.questions.map(
          (q: any) =>
            new QuizQuestion(
              q.awardedPoints,
              q.answers.map(
                (a: any) => new QuizAnswer(a.text.trim(), a.isCorrect, a.id),
              ),
              q.isMultipleChoice,
              q.text ?? "",
              q.multipleChoiceAwardPartiallyCorrect,
              q.id,
            ),
        );
        setQuiz(
          new Quiz(questions, false, data.minimumPercentageRequired ?? 100),
        );
      } catch {
        setQuiz(new Quiz([], true, 100));
      }
    };
    loadQuiz();
  }, [materialId]);

  const questionDeleteHandler = (indexToRemove: number) => {
    const updatedQuiz: Quiz = quiz.shallowCopy();
    updatedQuiz.questions = [...quiz.questions];
    updatedQuiz.questions[indexToRemove].destroy = true;
    setQuiz(updatedQuiz);
  };

  const questionChangeHandler = (
    index: number,
    updatedQuestion: QuizQuestion,
  ) => {
    const updatedQuiz: Quiz = quiz.shallowCopy();
    updatedQuiz.questions = [...quiz.questions];
    updatedQuiz.questions[index] = updatedQuestion;
    setQuiz(updatedQuiz);
  };

  const addNewQuestion = () => {
    const updatedQuiz = quiz.shallowCopy();
    const newQuestion = new QuizQuestion(1, [], false, "Nowe pytanie", false);
    updatedQuiz.questions = [...quiz.questions, newQuestion];
    setQuiz(updatedQuiz);
  };

  const handleSave = async () => {
    setSaving(true);
    const quizPayload = {
      minimumPointsRequired: quiz.minimumPointsRequired,
      minimumPercentageRequired: quiz.minimumPercentageRequired,
      isPercentageMode: quiz.isPercentageMode,
      questions: quiz.questions.map((q) => ({
        id: q.id,
        text: q.text,
        awardedPoints: q.awardedPoints,
        isMultipleChoice: q.isMultipleChoice,
        multipleChoiceAwardPartiallyCorrect:
          q.multipleChoiceAwardPartiallyCorrect,
        destroy: q.destroy,
        answers: q.answers.map((a) => ({
          id: a.id,
          text: a.text.trim(),
          isCorrect: a.isCorrect,
          destroy: a.destroy,
        })),
      })),
    };
    try {
      if (!quiz.isNew) {
        await coursesService.updateQuiz(materialId, 1, quizPayload);
      } else {
        await coursesService.createQuiz(materialId, 1, quizPayload);
      }
      navigate("../../");
    } catch (error) {
      console.error("Błąd zapisu quizu:", error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6">
      <SettingsPanel quiz={quiz} setQuiz={setQuiz} />
      {quiz.questions
        .filter((q) => !q.destroy)
        .map((q, index) => (
          <EditQuestionForm
            key={index}
            question={q}
            setQuestion={(updatedVal) =>
              questionChangeHandler(index, updatedVal)
            }
            deleteQuestion={() => questionDeleteHandler(index)}
          />
        ))}
      <div className="flex gap-4">
        <AddQuestionButton onClick={addNewQuestion} />
        <SaveQuizButton onClick={handleSave} saving={saving} />
      </div>
    </div>
  );
};

export { EditQuizForm };
