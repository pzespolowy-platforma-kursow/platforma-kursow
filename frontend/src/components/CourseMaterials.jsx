import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import coursesService from "../service/courses";
import materialsService from "../service/materials";
import usersService from "../service/users";
import { useDispatch, useSelector } from "react-redux";
import { setNewUser } from "../reducers/userReducer";

function CourseMaterials() {
  const { id } = useParams();
  const [courseName, setCourseName] = useState("Materiały kursu");
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const dispatch = useDispatch();
  const user = useSelector(state => state.user);

  useEffect(() => {
    async function fetchMaterials() {
      try {
        setLoading(true);
        setError(null);

        const [materialsData, courseData] = await Promise.all([
          coursesService.getMaterials(id),
          coursesService.getCourseDescription(id),
        ]);

        const materialsWithAccess = await Promise.all(
          materialsData.map(async (material) => {
            if (material.tokens > 0) {
              if (!user) {
                return { ...material, hasAccess: false };
              }
              try {
                const { hasAccess } = await materialsService.checkAccess(material.uniqueid);
                return { ...material, hasAccess };
              } catch {
                return { ...material, hasAccess: false };
              }
            }
            return { ...material, hasAccess: true };
          })
        );

        setMaterials(materialsWithAccess);
        setCourseName(courseData?.name || "Materiały kursu");
      } catch (err) {
        setError("Nie udało się pobrać materiałów kursu.");
      } finally {
        setLoading(false);
      }
    }

    fetchMaterials();
  }, [id]);

  const handlePurchase = async (materialId) => {
    try {
      await materialsService.purchaseMaterial(materialId);
      const updatedProfile = await usersService.getProfile();
      const stored = JSON.parse(window.localStorage.getItem("OpenKnowUser")) || user;
      const newAuthData = stored?.user
        ? { ...stored, user: { ...stored.user, tokens: updatedProfile.tokens } }
        : { ...stored, tokens: updatedProfile.tokens };
      window.localStorage.setItem("OpenKnowUser", JSON.stringify(newAuthData));
      dispatch(setNewUser(newAuthData));
      // Refresh materials to update access status
      const materialsData = await coursesService.getMaterials(id);
      const materialsWithAccess = await Promise.all(
        materialsData.map(async (material) => {
          if (material.tokens > 0) {
            if (!user) {
              return { ...material, hasAccess: false };
            }
            try {
              const { hasAccess } = await materialsService.checkAccess(material.uniqueid);
              return { ...material, hasAccess };
            } catch {
              return { ...material, hasAccess: false };
            }
          }
          return { ...material, hasAccess: true };
        })
      );
      setMaterials(materialsWithAccess);
    } catch (error) {
      setError("Nie udało się zakupić materiału. Sprawdź czy masz wystarczającą liczbę tokenów.");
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
              {material.hasAccess ? (
                <Link
                  to={`/course/${id}/materials/${material.uniqueid}`}
                  className="block px-5 py-4"
                >
                  <h2 className="font-medium text-black">{material.name}</h2>
                  <p className="mt-2 text-sm text-gray-600">
                    Otwórz osobną stronę materiału
                  </p>
                </Link>
              ) : (
                <div className="px-5 py-4">
                  <h2 className="font-medium text-black">{material.name}</h2>
                  <p className="mt-2 text-sm text-gray-600">
                    Ten materiał jest płatny. Koszt: {material.tokens} tokenów.
                  </p>
                  {user && (
                    <button
                      onClick={() => handlePurchase(material.uniqueid)}
                      className="mt-2 rounded-md bg-blue-500 px-4 py-2 text-white"
                    >
                      Kup dostęp
                    </button>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default CourseMaterials;