import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import coursesService from "../service/courses";

function CourseMaterials() {
  const { id } = useParams();
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchMaterials() {
      try {
        setLoading(true);
        setError(null);

        const data = await coursesService.getMaterials(id);
        setMaterials(data);
      } catch (err) {
        setError("Nie udało się pobrać materiałów kursu.");
      } finally {
        setLoading(false);
      }
    }

    fetchMaterials();
  }, [id]);

  if (loading) {
    return <div>Ładowanie materiałów...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  return (
    <div>
      <h1>Materiały kursu</h1>

      {materials.length === 0 ? (
        <p>Ten kurs nie ma jeszcze materiałów.</p>
      ) : (
        <ul>
          {materials.map((material) => (
            <li key={material.uniqueid}>
              <h2>{material.name}</h2>
              <p>Typ: {material.type}</p>
              <p>Liczba stron: {material.pages_count}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default CourseMaterials;