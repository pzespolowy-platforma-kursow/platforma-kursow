import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import coursesService from "../service/courses";

function CourseMaterials() {
  const { id } = useParams();
  const [courseName, setCourseName] = useState("Materiały kursu");
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [certLoading, setCertLoading] = useState(false);
  const [certError, setCertError] = useState(null);

  useEffect(() => {
    async function fetchMaterials() {
      try {
        setLoading(true);
        setError(null);

        const [materialsData, courseData] = await Promise.all([
          coursesService.getMaterials(id),
          coursesService.getCourseDescription(id),
        ]);

        setMaterials(materialsData);
        setCourseName(courseData?.name || "Materiały kursu");
      } catch (err) {
        setError("Nie udało się pobrać materiałów kursu.");
      } finally {
        setLoading(false);
      }
    }

    fetchMaterials();
  }, [id]);

  const handleDownloadCertificate = async () => {
    setCertLoading(true);
    setCertError(null);
    try {
      const url = await coursesService.getCertificate(id);
      window.open(url, '_blank');
    } catch (err) {
      if (err.response?.status === 403) {
        setCertError('Aby pobrać certyfikat, musisz ukończyć wszystkie materiały kursu.');
      } else {
        setCertError('Nie udało się pobrać certyfikatu. Spróbuj ponownie.');
      }
    } finally {
      setCertLoading(false);
    }
  };

  if (loading) {
    return <div className="px-6 py-6">Ładowanie materiałów...</div>;
  }

  if (error) {
    return <div className="px-6 py-6">{error}</div>;
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-6">
      <h1 className="mb-6 text-2xl text-open-know-secondary">
        {courseName}
      </h1>

      {materials.length === 0 ? (
        <div className="rounded-xl bg-gray-100 px-5 py-4 text-gray-700">
          Ten kurs nie ma jeszcze materiałów.
        </div>
      ) : (
        <ul className="space-y-4">
          {materials.map((material) => (
            <li
              key={material.uniqueid}
              className="rounded-xl bg-gray-100 transition-colors hover:bg-gray-200"
            >
              <Link
                to={material.type === 'quiz'
                  ? `/course/${id}/materials/${material.uniqueid}/quiz`
                  : `/course/${id}/materials/${material.uniqueid}`}
                className="block px-5 py-4"
              >
                <h2 className="font-medium text-black">{material.name}</h2>
                <p className="mt-2 text-sm text-gray-600">
                  {material.type === 'quiz' ? 'Przejdź do quizu' : 'Otwórz osobną stronę materiału'}
                </p>
              </Link>

            </li>
          ))}
        </ul>
      )}

      <div className="mt-8 flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={handleDownloadCertificate}
          disabled={certLoading}
          className="rounded-lg bg-open-know-secondary px-6 py-2 text-white transition-colors hover:bg-open-know-primary disabled:opacity-50"
        >
          {certLoading ? 'Generowanie certyfikatu...' : 'Pobierz certyfikat'}
        </button>
        {certError && (
          <p className="text-sm text-red-600">{certError}</p>
        )}
      </div>
    </div>
  );
}

export default CourseMaterials;