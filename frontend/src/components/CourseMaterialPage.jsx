import { useEffect, useState, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import DOMPurify from "dompurify";
import coursesService from "../service/courses";
import { BookmarkIcon, ChevronDownIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { InputField } from "./atoms/InputField";
import { PrimaryButtonSubmit } from "./PrimaryButton";
import { TextArea } from "./atoms/TextArea";
import materialsService from "../service/materials";
import usersService from "../service/users";
import { setNewUser } from "../reducers/userReducer";
import "froala-editor/css/froala_style.min.css";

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

function AttachmentSection({ courseId, materialId, page }) {
  const [selectedFile, setSelectedFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadDone, setUploadDone] = useState(false)
  const [uploadError, setUploadError] = useState(null)
  const inputRef = useRef(null)

  const handleSend = async () => {
    if (!selectedFile) return
    setUploading(true)
    setUploadError(null)
    try {
      await coursesService.submitAttachment(courseId, materialId, page, selectedFile)
      setUploadDone(true)
      setSelectedFile(null)
    } catch {
      setUploadError('Nie udało się przesłać pliku. Spróbuj ponownie.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="mt-4 rounded-xl border border-open-know-primary/30 bg-open-know-primary/5 px-4 py-4">
      <h3 className="mb-2 text-base font-semibold text-open-know-secondary">Prześlij załącznik</h3>
      <p className="mb-3 text-sm text-gray-600">
        Twórca kursu wymaga przesłania pliku dla tej strony materiału.
      </p>
      {uploadDone ? (
        <p className="text-sm font-medium text-green-600">Plik został przesłany pomyślnie.</p>
      ) : (
        <div className="flex items-center gap-x-3 flex-wrap gap-y-2">
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            onChange={(e) => { setSelectedFile(e.target.files?.[0] ?? null); setUploadDone(false); }}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="rounded-md bg-open-know-tertiary px-3 py-1.5 text-sm font-medium text-gray-700"
          >
            Wybierz plik
          </button>
          {selectedFile && (
            <span className="text-sm text-gray-700 truncate max-w-xs">{selectedFile.name}</span>
          )}
          <button
            type="button"
            onClick={handleSend}
            disabled={!selectedFile || uploading}
            className="rounded-md bg-open-know-primary px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploading ? 'Wysyłanie...' : 'Wyślij'}
          </button>
          {uploadError && (
            <span className="text-sm text-red-600">{uploadError}</span>
          )}
        </div>
      )}
    </div>
  )
}

export function MaterialContent({content, courseId, materialId, page}) {
  if (!content || typeof content !== "object") {
    return <p className="text-gray-700">Brak treści materiału.</p>;
  }

  return (
    <div className={`flex flex-col ${content.video && 'h-screen'} gap-y-4`}>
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
                <div className="mt-3 space-y-3 text-base leading-7 text-gray-700 fr-view">
                  {section.paragraphs.map((paragraph, paragraphIndex) => (
                    <div
                      key={paragraphIndex}
                      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(paragraph) }}
                    />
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

      {
        content.video ? (
            <div className="flex flex-col w-full h-full gap-y-4">
              <div className="text-xl">Materiał wideo</div>
              <iframe
                className="flex flex-col w-full h-full"
                src={`${content.video}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                title="Embedded youtube" />
            </div>
        ) : null}

      {renderQuestionBlock(content.sampleQuestion)}

      {content.requiresAttachment && courseId
        ? <AttachmentSection courseId={courseId} materialId={materialId} page={page} />
        : null}
    </div>
  );
}
const BookmarksList = ({bookmarks, itemClicked}) => {

  return (
     <div className="absolute z-2 flex w-max flex-col p-2.5 outline outline-open-know-tertiary rounded-md">
        <div className="flex w-full justify-center">Zakładki</div>
        <div className="p-1">
            {
              bookmarks.length ==0 ?
              'Brak zakładek dla tego materiału'
              : (
                <ul className="flex flex-col gap-y-1">
                    {bookmarks.map(b=>(
                      <li key={b.pageId} className="text-sm">
                        <Link 
                          className="hover:text-open-know-secondary"
                          onClick={() => itemClicked(b.pageNumber)}>
                          {b.note !==''? b.note: <span className="italic">Zakładka</span>}
                        </Link>
                      </li>
                    ))}
                
                </ul>
              )
            }
        </div>
     </div>
  )
}

const getStoredToken = () => {
  try {
    return JSON.parse(window.localStorage.getItem("OpenKnowUser"))?.accessToken ?? null;
  } catch {
    return null;
  }
};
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
  const [bookmarkWindowDisplayed,setBookmarkWindowDisplayed] = useState(false)
  const [bookmarkNote,setBookmarkNote] = useState('') 
  const [bookmarksList,setBookmarksList] = useState(false)
  const [bookmarks,setBookmarks] = useState([])
  const [accessDenied, setAccessDenied] = useState(false);
  const [materialPrice, setMaterialPrice] = useState(null);
  const [showPurchaseConfirm, setShowPurchaseConfirm] = useState(false);
  const [purchasing, setPurchasing] = useState(false);
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user);
  useEffect(() => {
    let cancelled = false;

    async function fetchInitialPage() {
      try {
        setLoading(true);
        setError(null);
        setAccessDenied(false);
        setMaterialPrice(null);

        const [courseData, materials, bookmarksData] = await Promise.all([
          coursesService.getCourseDescription(id),
          coursesService.getMaterials(id),
          coursesService.getBookmarksForMaterial(materialId),
        ]);

        if (cancelled) {
          return;
        }

        const selectedMaterial = courseData?.materials?.find(
          (material) => String(material.id) === String(materialId)
        );
        const detailedMaterial = materials.find(
          (material) => String(material.uniqueid) === String(materialId)
        );

        setCourseName(courseData?.name || "Materiał kursu");
        setMaterialName(detailedMaterial?.name || selectedMaterial?.title || "Materiał");
        setTotalPages(detailedMaterial?.pages_count || null);
        setBookmarks(bookmarksData);

        const price = detailedMaterial?.tokens ?? 0;
        if (price > 0) {
          const token = getStoredToken();
          if (!token) {
            // Not logged in — show payment UI immediately, no API call
            if (!cancelled) {
              setAccessDenied(true);
              setMaterialPrice(price);
              setPageData(null);
              setCurrentPage(1);
            }
            return;
          }
          const { hasAccess } = await materialsService.checkAccess(materialId);
          if (!hasAccess) {
            if (!cancelled) {
              setAccessDenied(true);
              setMaterialPrice(price);
              setPageData(null);
              setCurrentPage(1);
            }
            return;
          }
        }

        const page = await coursesService.getMaterialPage(id, materialId, 1);

        setPageData(page);
        setCurrentPage(page?.page_number || 1);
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

  const handlePurchase = async () => {
    try {
      setPurchasing(true);
      setError(null);
      await materialsService.purchaseMaterial(materialId);

      // Update token balance (non-critical — do not block on failure)
      usersService.getProfile().then((updatedProfile) => {
        const stored = JSON.parse(window.localStorage.getItem("OpenKnowUser")) || {};
        const newAuthData = { ...stored, tokens: updatedProfile.tokens };
        window.localStorage.setItem("OpenKnowUser", JSON.stringify(newAuthData));
        dispatch(setNewUser(newAuthData));
      }).catch(() => {});

      // Purchase succeeded — clear access denied regardless of page load outcome
      setAccessDenied(false);
      setMaterialPrice(null);

      let page;
      try {
        page = await coursesService.getMaterialPage(id, materialId, 1);
      } catch {
        setError("Materiał zakupiony. Odśwież stronę, aby wyświetlić treść.");
        return;
      }

      setPageData(page);
      setCurrentPage(page?.page_number || 1);
      await coursesService.viewMaterialPage(id, materialId, page?.page_number || 1);
    } catch (purchaseError) {
      setError("Nie udało się zakupić materiału. Sprawdź czy masz wystarczającą liczbę tokenów.");
    } finally {
      setShowPurchaseConfirm(false);
      setPurchasing(false);
    }
  };

  if (loading) {
    return <div className="px-6 py-6">Ładowanie materiału...</div>;
  }

  if (accessDenied) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-6">
        <Link
          to={`/course/${id}/materials`}
          className="text-sm font-medium text-open-know-secondary"
        >
          Powrót do listy materiałów
        </Link>
        <h1 className="mt-3 text-2xl font-semibold text-open-know-secondary">
          {materialName}
        </h1>
        <p className="mt-2 text-sm text-gray-600">{courseName}</p>
        <div className="mt-6 rounded-2xl bg-white px-6 py-6 shadow-sm ring-1 ring-gray-200">
          <p className="text-base text-gray-700">
            Ten materiał jest płatny. Koszt: {materialPrice} tokenów.
          </p>
          {user ? (
            <button
              type="button"
              onClick={() => setShowPurchaseConfirm(true)}
              className="mt-4 rounded-md bg-open-know-primary px-4 py-2 text-sm font-medium text-white"
            >
              Kup dostęp
            </button>
          ) : (
            <p className="mt-4 text-sm text-gray-600">Zaloguj się, aby kupić dostęp.</p>
          )}
          {error ? (
            <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          ) : null}
        </div>
        {showPurchaseConfirm ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
            <div className="w-full max-w-md rounded-2xl bg-white px-6 py-5 shadow-lg">
              <h2 className="text-lg font-semibold text-gray-900">Potwierdź zakup</h2>
              <p className="mt-3 text-sm text-gray-700">
                Czy na pewno chcesz kupić ten materiał za {materialPrice} tokenów?
              </p>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowPurchaseConfirm(false)}
                  className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700"
                >
                  Anuluj
                </button>
                <button
                  type="button"
                  onClick={handlePurchase}
                  disabled={purchasing}
                  className="rounded-md bg-open-know-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {purchasing ? "Przetwarzanie..." : "Potwierdź"}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  if (error && !pageData) {
    return <div className="px-6 py-6">{error}</div>;
  }

  const isFirstPage = currentPage <= 1;
  const isLastPage = totalPages ? currentPage >= totalPages : false;

  const handleBookmarkCreate = async () => {
      try{
        const result = await coursesService.createBookmark(pageData.uniqueid,bookmarkNote)
        if(result.data){
          setPageData({...pageData,bookmarks:[result.data]})
          setBookmarks([...bookmarks,{pageId:result.data.pageId,note:result.data.note}])
        }
        setBookmarkWindowDisplayed(false)
      }
      catch(error){
        alert("Nie można utworzyć zakładki")
      }
  }

  const handleBookmarkClick = async ()  =>{
      if(pageData?.bookmarks?.[0]){
        try{
          const result = await coursesService.removeBookmark(pageData.uniqueid)
          if(result.data){
            setPageData({...pageData,bookmarks:[]})
            setBookmarks(bookmarks.filter(b=>b.pageId!=pageData.uniqueid))
          }
        }
          catch(error){
            alert("Nie można usunąć")
          }
       }
          
      else{
        setBookmarkWindowDisplayed(true)
      }
  }
  const hideBookmarkWindow = () => {
      setBookmarkWindowDisplayed(false)
      setBookmarkNote('')
  }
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
        <div className="flex gap-x-4 items-center">
          <div className="relative">
            <div className="flex gap-x-1 items-center">
                <BookmarkIcon 
                  className={`h-6 w-6 
                  ${pageData?.bookmarks?.[0] ? 
                  `text-open-know-secondary` : 
                  `text-open-know-tertiary hover:text-open-know-primary`
                  } 
                  `} 
                  onClick={() => handleBookmarkClick()}
                  />
                  <ChevronDownIcon className="w-3 h-3" 
                    onClick={() => setBookmarksList((displayed) => !displayed)}
                  />
              </div>
                  {
                    bookmarkWindowDisplayed && (
                      <div className="absolute z-2 w-max bg-white flex flex-col gap-y-2 outline outline-open-know-tertiary rounded-md p-2.5">
                        <div className="flex justify-between">
                          <div>Zakładka</div>
                          <XMarkIcon className="h-6 w-6" onClick={() => hideBookmarkWindow()}/>
                          </div>
                        <TextArea value={bookmarkNote} onChange={(e) => setBookmarkNote(e.target.value)} placeholder={'notatka'} maxLength={40}/>
                        <PrimaryButtonSubmit clickHandler={() =>handleBookmarkCreate()}>Utwórz</PrimaryButtonSubmit>
                      </div>
                  )

                }
                {
                  bookmarksList && <BookmarksList bookmarks={bookmarks} itemClicked = {changePage}/>
                }
                  
          </div>
          <div className="rounded-full bg-gray-100 px-4 py-2 text-sm text-gray-700">
            Strona {currentPage}{totalPages ? ` z ${totalPages}` : ""}
          </div>
        </div>
      </div>

      {pageData?.title ? (
        <h2 className="mb-5 text-2xl font-semibold text-black">{pageData.title}</h2>
      ) : null}

      <div className="rounded-2xl bg-white px-6 py-6 shadow-sm ring-1 ring-gray-200">
        {<MaterialContent content={pageData?.content} courseId={id} materialId={materialId} page={currentPage} />}
      </div>

      {error ? (
        <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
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

        <button
          type="button"
          onClick={() => changePage(currentPage + 1)}
          disabled={isLastPage || navigationLoading}
          className="rounded-md bg-open-know-primary px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          Następna strona
        </button>
      </div>
    </div>
  );
}

export default CourseMaterialPage;
