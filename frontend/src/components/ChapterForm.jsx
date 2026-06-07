import { useState } from "react"
import { InputField } from "./atoms/InputField"
import { TextArea } from "./atoms/TextArea"
import { PrimaryButtonSubmit } from "./PrimaryButton"
import { SecondaryButtonSubmit } from "./SecondaryButton"
import { useDispatch, useSelector } from "react-redux"
import { addSection, initPage, setEditedSectionId, setPageBullets, setPageLead, setPageNote, setPageTitle, setPageVideo, setPageRequiresAttachment, updateSection } from "../reducers/draftPage"
import { MaterialContent } from "./CourseMaterialPage"
import { useNavigate } from "react-router-dom"
import { SelectField } from "./atoms/SelectField"

import 'froala-editor/js/languages/pl'
import 'froala-editor/js/plugins/video.min.js'
import 'froala-editor/css/plugins/video.min.css'
import 'froala-editor/js/third_party/embedly.min.js'
import 'froala-editor/css/third_party/embedly.min.css'
import 'froala-editor/js/plugins/align.min.js'
import 'froala-editor/js/plugins/colors.min.js'
import 'froala-editor/css/plugins/colors.min.css'
import 'froala-editor/js/plugins/draggable.min.js'
import 'froala-editor/css/plugins/draggable.min.css'
import 'froala-editor/js/plugins/emoticons.min.js'
import 'froala-editor/css/plugins/emoticons.min.css'
import 'froala-editor/js/plugins/font_family.min.js'
import 'froala-editor/js/plugins/font_size.min.js'
import 'froala-editor/js/third_party/spell_checker.min.js'
import 'froala-editor/css/third_party/spell_checker.min.css'
import 'froala-editor/js/plugins/table.min.js'
import 'froala-editor/css/plugins/table.min.css'
import 'froala-editor/js/plugins/lists.min.js'
import 'froala-editor/js/plugins/image.min.js'
import 'froala-editor/css/plugins/image.min.css'
import 'font-awesome/css/font-awesome.min.css'
import FroalaEditorComponent from 'react-froala-wysiwyg'
import 'froala-editor/css/froala_style.min.css'
import 'froala-editor/css/froala_editor.pkgd.min.css'
import { DocumentCheckIcon } from "@heroicons/react/24/outline"
const EDITION = {
        GENERAL:1,
        SECTION:2,
        EXTRAS:3,
        PREVIEW:4,
    }
const GeneralForm = () => {
    const page = useSelector(state => state.draftPage)
    const dispatch = useDispatch()
    return (
        <div className="flex w-full flex-col gap-y-2">
            <div className="text-gray-700">Tytuł rozdziału (strony)</div>
            <InputField value={page.content.title || ''} onChange={(e) => dispatch(setPageTitle(e.target.value))}/>
            <div className="text-gray-700">Lid</div>
            <InputField value={page.content.lead || ''} onChange={(e) => dispatch(setPageLead(e.target.value))}/>
        </div>
    )
}
const SectionForm = ({sectionState}) => {
    const sections = useSelector(state => state.draftPage.content.sections)
    const currentSectionId = useSelector(state => state.draftPage.editedSectionId)
    const currentSection = sections[currentSectionId]
    const dispatch = useDispatch()
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000'
    const newSection = () => {
        dispatch(addSection({heading:'',paragraphs:[]}))
        dispatch(setEditedSectionId(sections.length))
    }
    if (!currentSection) return null
    return(
        <div className="flex h-full w-full flex-col gap-y-2">
            <div className="text-gray-700">Nagłówek sekcji</div>
            <InputField
                value={currentSection.heading || ''}
                onChange={(e) => dispatch(updateSection({ ...currentSection, heading: e.target.value }))}
            />
            <div className="text-gray-700">Treść sekcji</div>
            <FroalaEditorComponent
                tag='textarea'
                config={{
                    language: 'pl',
                    imageUploadURL: `${apiUrl}/upload`,
                    videoUploadURL: `${apiUrl}/upload`,
                    imageUploadMethod: 'POST',
                    imageAllowedTypes: ['jpeg', 'jpg', 'png', 'gif', 'webp'],
                }}
                model={currentSection.paragraphs.join('')}
                onModelChange={(model) => dispatch(updateSection({ ...currentSection, paragraphs: [model] }))}
            />
            <div className="flex w-full justify-end">
                <PrimaryButtonSubmit clickHandler={() => newSection()}>Nowa sekcja</PrimaryButtonSubmit>
            </div>
        </div>
    )
}
const ExtrasForm = () => {
    const content = useSelector(state => state.draftPage.content)
    const dispatch = useDispatch()
    return(
        <div className="flex h-full w-full flex-col gap-y-2">
            <div className="text-gray-700">Krótka notatka</div>
            <InputField value={content.note} onChange={ e => dispatch(setPageNote(e.target.value))}/>
            <div className="text-gray-700">Link do wideo</div>
            <InputField placeholder='https://www.youtube.com/embed/0P3nKn0w' value={content.video} onChange={ e => dispatch(setPageVideo(e.target.value))}/>
            <div className="text-gray-700">Podsumowanie w punktach</div>
            <TextArea value={content.bullets?.join('\n')} onChange={e => dispatch(setPageBullets(e.target.value.split('\n')))}/>
            <div className="mt-2 flex items-center gap-x-3">
                <button
                    type="button"
                    onClick={() => dispatch(setPageRequiresAttachment(!content.requiresAttachment))}
                    className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                        content.requiresAttachment
                            ? 'bg-open-know-primary text-white'
                            : 'bg-open-know-tertiary text-gray-700'
                    }`}
                >
                    Załącznik od uczestnika
                </button>
                <span className="text-sm text-gray-500">
                    {content.requiresAttachment
                        ? 'Ta strona będzie wymagać przesłania pliku przez uczestnika'
                        : 'Kliknij, aby oznaczyć stronę jako wymagającą załącznika'}
                </span>
            </div>
        </div>
    )
}
const OptionBar = ({selected,handleOptionSelected,handleSave}) => {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const [isSaveShown, setSaveShown] = useState(false)
    const handleNewPage = () => {
        dispatch(initPage())
    }
    const handleAbort = () => {
        dispatch(initPage())
        navigate('../../')
    }
    const displaySaved = () =>{
        setSaveShown(true)
        setTimeout(() => setSaveShown(false),1000)
    }
    return (
        <div className="flex 
            w-full p-2.5 outline outline-open-know-tertiary
            text-gray-700 rounded-md justify-between">
            <div className="flex gap-x-2 items-center">
                <div className={`cursor-pointer ${selected==EDITION.GENERAL && 'font-semibold text-open-know-secondary'}`} onClick={() => handleOptionSelected(EDITION.GENERAL)}>Nagłówek</div>
                <div className={`cursor-pointer ${selected==EDITION.SECTION && 'font-semibold text-open-know-secondary'}`} onClick={() => handleOptionSelected(EDITION.SECTION)}>Treść</div>
                <div className={`cursor-pointer ${selected==EDITION.EXTRAS && 'font-semibold text-open-know-secondary'}`} onClick={() => handleOptionSelected(EDITION.EXTRAS)}>Dodatki</div>
                <div className={`cursor-pointer ${selected==EDITION.PREVIEW && 'font-semibold text-open-know-secondary'}`} onClick={() => handleOptionSelected(EDITION.PREVIEW)}>Podgląd</div>
            </div>
            
            {
                isSaveShown && (
                    <div className="flex items-center gap-x-2">
                        <div><DocumentCheckIcon className="w-6 h-6 text-open-know-primary"/></div>
                        <div>Zapisano</div>
                    </div>
                )
            }
                
            
            <div className="flex gap-x-2">
                 <SecondaryButtonSubmit clickHandler={()=>handleAbort()}>Wróć</SecondaryButtonSubmit>
                <SecondaryButtonSubmit clickHandler={()=>handleNewPage()}>Nowa strona</SecondaryButtonSubmit>
                <SecondaryButtonSubmit clickHandler={()=>handleSave(() => displaySaved())}>Utwórz stronę</SecondaryButtonSubmit>
            </div>
        </div>
    )
}
const ChapterPreview = () => {
    const page = useSelector(state => state.draftPage)
    return (
        <div className="flex flex-col h-[75%] w-full">
            <div className="text-2xl font-semibold">{page.content.title}</div>
            <div className="flex h-full w-full overflow-auto">
                <MaterialContent content={page.content}/>
            </div>
            
        </div>
        
    )
}
export const ChapterForm = ({handleSave}) => {
    const [selectedEdition,setSelectedEdition] = useState(EDITION.GENERAL)
    return(
        <div className="flex w-full h-full flex-col gap-y-2">
            {/*<div className="flex w-[100%] text-open-know-secondary text-xl">Nowa strona materiału {draftMaterial.name}</div>*/}
            <OptionBar selected={selectedEdition} handleOptionSelected={o => setSelectedEdition(o)} handleSave={handleSave}/>
            {
                selectedEdition==EDITION.GENERAL && <GeneralForm /> ||
                selectedEdition==EDITION.SECTION && <SectionForm /> ||
                selectedEdition == EDITION.PREVIEW && <ChapterPreview /> || 
                selectedEdition == EDITION.EXTRAS && <ExtrasForm />
            }
        </div>
    )
}
const EditOptionsBar = ({selected,handleOptionSelected,handleSave,handleSectionChange}) => {
    const dispatch = useDispatch()
    const page = useSelector(state => state.draftPage)
    const sections = page.content.sections?.map((v,i) => ({id:i,name:`Sekcja ${i}`}))
    const navigate = useNavigate()
    const handleAbort = () => {
        dispatch(initPage())
        navigate('../../')
    }
    const onSectionChanged = (o) => {
        handleSectionChange(o)
    }
    return (
        <div className="flex 
            w-full p-2.5 outline outline-open-know-tertiary
            text-gray-700 rounded-md justify-between">
            <div className="flex gap-x-2 items-center">
                <div className={`cursor-pointer ${selected==EDITION.GENERAL && 'font-semibold text-open-know-secondary'}`} onClick={() => handleOptionSelected(EDITION.GENERAL)}>Nagłówek</div>
                <div className={`cursor-pointer ${selected==EDITION.SECTION && 'font-semibold text-open-know-secondary'}`} onClick={() => handleOptionSelected(EDITION.SECTION)}>Treść</div>
                <div className={`cursor-pointer ${selected==EDITION.EXTRAS && 'font-semibold text-open-know-secondary'}`} onClick={() => handleOptionSelected(EDITION.EXTRAS)}>Dodatki</div>
                <div className={`cursor-pointer ${selected==EDITION.PREVIEW && 'font-semibold text-open-know-secondary'}`} onClick={() => handleOptionSelected(EDITION.PREVIEW)}>Podgląd</div>
            </div>
            <div className="flex gap-x-2 items-center">
                <SecondaryButtonSubmit clickHandler={()=>handleAbort()}>Wróć</SecondaryButtonSubmit>
                {selected==EDITION.SECTION && <SelectField options={sections} selectedId ={page.editedSectionId} onSelect={(id) => dispatch(setEditedSectionId(id))}/> }
                <SecondaryButtonSubmit clickHandler={()=>handleSave()}>Zapisz stronę</SecondaryButtonSubmit>
            </div>
        </div>
    )
}
export const ChapterEditForm = ({handleSave}) => {
    const [selectedEdition,setSelectedEdition] = useState(EDITION.GENERAL)
    const [selectedSection,setSection] = useState(null)
    const page= useSelector(state => state.draftPage)
    return(
        <div className="flex w-full h-full flex-col gap-y-2">
            {/*<div className="flex w-[100%] text-open-know-secondary text-xl">Nowa strona materiału {draftMaterial.name}</div>*/}
            <EditOptionsBar 
                selected={selectedEdition} 
                handleOptionSelected={o => setSelectedEdition(o)} 
                handleSave={handleSave} 
                handleSectionChange={(s) => setSection(s)}
            />
            {
                selectedEdition==EDITION.GENERAL && <GeneralForm /> ||
                selectedEdition==EDITION.SECTION && <SectionForm sectionState ={[selectedSection,setSection]}/> ||
                selectedEdition == EDITION.PREVIEW && <ChapterPreview /> ||
                selectedEdition == EDITION.EXTRAS && <ExtrasForm />
            }
        </div>
    )
}