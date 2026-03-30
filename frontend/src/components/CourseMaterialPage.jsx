import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import coursesService from "../service/courses";

function renderQuestionBlock(question) {
  if (!question) {
    return null;
  }

  return (
    <div className="rounded-xl bg-gray-100 px-4 py-4">
      <h3 className="text-lg font-semibold text-black">Przykładowe pytanie</h3>
      <p className="mt-3 text-base text-gray-800">{question.question}</p>
      {Array.isArray(question.answers) && question.answers.length > 0 ? (
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-gray-700">
          {question.answers.map((answer, index) => (
            <li key={`${answer}-${index}`}>
              {answer}
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}

function renderMaterialContent(content) {
  if (!content || typeof content !== "object") {
    return <p className="text-gray-700">Brak treści materiału.</p>;
  }

  return (
    <div className="space-y-6">
      {content.lead ? (
        <p className="text-lg leading-8 text-gray-800">{content.lead}</p>
      ) : null}

      {content.description ? (
        <p className="text-base leading-7 text-gray-700">{content.description}</p>
      ) : null}

      {Array.isArray(content.sections) ? (
        <div className="space-y-5">
          {content.sections.map((section, index) => (
            <section key={`${section.heading || 'section'}-${index}`}>
              {section.heading ? (
                <h2 className="text-xl font-semibold text-black">{section.heading}</h2>
              ) : null}
              {Array.isArray(section.paragraphs) ? (
                <div className="mt-3 space-y-3 text-base leading-7 text-gray-700">
                  {section.paragraphs.map((paragraph, paragraphIndex) => (
                    <p key={`${paragraphIndex}-${paragraph}`}>{paragraph}</p>
                  ))}
                </div>
              ) : null}
            </section>
          ))}
        </div>
      ) : null}

      {Array.isArray(content.bullets) && content.bullets.length > 0 ? (
        <ul className="list-disc space-y-2 pl-6 text-base leading-7 text-gray-700">
          {content.bullets.map((item, index) => (
            <li key={`${item}-${index}`}>{item}</li>
          ))}
        </ul>
      ) : null}

      {Array.isArray(content.timestamps) && content.timestamps.length > 0 ? (
        <div>
          <h2 className="text-xl font-semibold text-black">Plan materiału</h2>
          <ul className="mt-3 list-disc space-y-2 pl-6 text-base leading-7 text-gray-700">
            {content.timestamps.map((item, index) => (
              <li key={`${item}-${index}`}>{item}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {content.note ? (
        <div className="rounded-xl border border-open-know-secondary/20 bg-open-know-secondary/5 px-4 py-4 text-sm text-gray-700">
          {content.note}
        </div>
      ) : null}

      {content.takeaway ? (
        <div className="rounded-xl border border-open-know-primary/20 bg-open-know-primary/5 px-4 py-4 text-sm text-gray-700">
          {content.takeaway}
        </div>
      ) : null}

      {renderQuestionBlock(content.sampleQuestion)}
    </div>
  );
}

function CourseMaterialPage() {
  const { id, materialId } = useParams();
  const [courseName, setCourseName] = useState("Materiał kursu");
  const [materialName, setMaterialName] = useState("Materiał");
  const [pageData, setPageData] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [navigationLoading, setNavigationLoading] = useState(false);
  const [completionLoading, setCompletionLoading] = useState(false);
  const [completionMessage, setCompletionMessage] = useState(null);
  const [materialCompleted, setMaterialCompleted] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchInitialPage() {
      try {
        setLoading(true);
        setError(null);
        setCompletionMessage(null);
        setMaterialCompleted(false);

        const [courseData, page] = await Promise.all([
          coursesService.getCourseDescription(id),
          coursesService.getMaterialPage(id, materialId, 1),
        ]);

        if (cancelled) {
          return;
        }

        const selectedMaterial = courseData?.materials?.find(
          (material) => String(material.id) === String(materialId)
        );

        setCourseName(courseData?.name || "Materiał kursu");
        setMaterialName(selectedMaterial?.title || page?.title || "Materiał");
        setPageData(page);
        setCurrentPage(page?.page_number || 1);

        try {
          const materials = await coursesService.getMaterials(id);

          if (!cancelled) {
            const detailedMaterial = materials.find(
              (material) => String(material.uniqueid) === String(materialId)
            );
            setTotalPages(detailedMaterial?.pages_count || null);
          }
        } catch (materialError) {
          if (!cancelled) {
            setTotalPages(null);
          }
        }

        await coursesService.viewMaterialPage(id, materialId, page?.page_number || 1);
      } catch (err) {
        if (!cancelled) {
          setError("Nie udało się pobrać treści materiału.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchInitialPage();

    return () => {
      cancelled = true;
    };
  }, [id, materialId]);

  async function changePage(targetPage) {
    try {
      setNavigationLoading(true);
      setError(null);
      setCompletionMessage(null);

      const page = await coursesService.getMaterialPage(id, materialId, targetPage);

      setPageData(page);
      setCurrentPage(page.page_number);
      await coursesService.viewMaterialPage(id, materialId, page.page_number);
    } catch (err) {
      setError("Nie udało się przełączyć strony materiału.");
    } finally {
      setNavigationLoading(false);
    }
  }

  async function completeMaterial() {
    try {
      setCompletionLoading(true);
      setError(null);

      const result = await coursesService.completeMaterial(id, materialId);

      if (result?.alreadyCompleted) {
        setCompletionMessage("Materiał był już oznaczony jako przeczytany.");
      } else if (typeof result?.percentage === "number") {
        setCompletionMessage(`Materiał oznaczony jako przeczytany. Postęp kursu: ${result.percentage}%.`);
      } else {
        setCompletionMessage("Materiał oznaczony jako przeczytany.");
      }

      setMaterialCompleted(true);
    } catch (err) {
      setError(err?.message || "Nie udało się oznaczyć materiału jako przeczytanego.");
    } finally {
      setCompletionLoading(false);
    }
  }

  if (loading) {
    return <div className="px-6 py-6">Ładowanie materiału...</div>;
  }

  if (error && !pageData) {
    return <div className="px-6 py-6">{error}</div>;
  }

  const isFirstPage = currentPage <= 1;
  const isLastPage = totalPages ? currentPage >= totalPages : false;

  return (
    <div className="mx-auto max-w-4xl px-6 py-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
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
        <div className="rounded-full bg-gray-100 px-4 py-2 text-sm text-gray-700">
          Strona {currentPage}{totalPages ? ` z ${totalPages}` : ""}
        </div>
      </div>

      {pageData?.title ? (
        <h2 className="mb-5 text-2xl font-semibold text-black">{pageData.title}</h2>
      ) : null}

      <div className="rounded-2xl bg-white px-6 py-6 shadow-sm ring-1 ring-gray-200">
        {renderMaterialContent(pageData?.content)}
      </div>

      {error ? (
        <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {completionMessage ? (
        <div className="mt-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">
          {completionMessage}
        </div>
      ) : null}

      <div className="mt-6 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => changePage(currentPage - 1)}
          disabled={isFirstPage || navigationLoading}
          className="rounded-md bg-gray-200 px-4 py-2 text-sm font-medium text-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Poprzednia strona
        </button>

        {isLastPage ? (
          <button
            type="button"
            onClick={completeMaterial}
            disabled={completionLoading || materialCompleted}
            className="rounded-md bg-open-know-primary px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {completionLoading ? "Zapisywanie..." : "Przeczytano materiał"}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => changePage(currentPage + 1)}
            disabled={navigationLoading}
            className="rounded-md bg-open-know-primary px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            Następna strona
          </button>
        )}
      </div>
    </div>
  );
}

export default CourseMaterialPage;