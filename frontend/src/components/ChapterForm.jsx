import { useState } from "react"
import { InputField } from "./atoms/InputField"
import { TextArea } from "./atoms/TextArea"
import { PrimaryButtonSubmit } from "./PrimaryButton"
import { SecondaryButtonSubmit } from "./SecondaryButton"
import { useDispatch, useSelector } from "react-redux"
import { addSection, initPage, setEditedSectionId, setPageLead, setPageTitle, updateSection } from "../reducers/draftPage"
import { MaterialContent } from "./CourseMaterialPage"
import { useNavigate } from "react-router-dom"
import { SelectField } from "./atoms/SelectField"
const EDITION = {
        GENERAL:1,
        SECTION:2,
        PREVIEW:3
    }
const GeneralForm = () => {
    const page = useSelector(state => state.draftPage)
    const dispatch = useDispatch()
    return (
        <div className="flex w-full flex-col gap-y-2">
            <div className="text-gray-700">Tytuł rozdziału (strony)</div>
            <InputField value={page.title} onChange={(e) => dispatch(setPageTitle(e.target.value))}/>
            <div className="text-gray-700">Lid</div>
            <InputField value={page.content.lead} onChange={(e) => dispatch(setPageLead(e.target.value))}/>
        </div>
    )
}
const SectionForm = ({sectionState}) => {
    const sections = useSelector(state => state.draftPage.content.sections)
    const currentSectionId = useSelector(state => state.draftPage.editedSectionId)
    const currentSection = sections[currentSectionId]
    const dispatch = useDispatch()
    const newSection = () => {
        dispatch(addSection({heading:'',paragraphs:[]}))
        dispatch(setEditedSectionId(sections.length))
    }
    return(
        <div className="flex h-full w-full flex-col gap-y-2">
            <div className="text-gray-700">Nagłówek</div>
            <InputField value={currentSection.heading} onChange={(e) => dispatch(updateSection({...currentSection,heading:e.target.value}))}/>
            <div className="text-gray-700">Treść sekcji</div>
            <TextArea value={currentSection.paragraphs.join('\n')} onChange={(e) => dispatch(updateSection({...currentSection,paragraphs:[...e.target.value.split('\n')]}))}/>
            <div className="flex w-full justify-end">
                <PrimaryButtonSubmit clickHandler={() => newSection()}>Nowa sekcja</PrimaryButtonSubmit>
            </div>
        </div>
    )
}
const OptionBar = ({selected,handleOptionSelected,handleSave}) => {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const handleNewPage = () => {
        dispatch(initPage())
    }
    const handleAbort = () => {
        dispatch(initPage())
        navigate('../../')
    }
    return (
        <div className="flex 
            w-full p-2.5 outline outline-open-know-tertiary
            text-gray-700 rounded-md justify-between">
            <div className="flex gap-x-2 items-center">
                <div className={`cursor-pointer ${selected==EDITION.GENERAL && 'font-semibold text-open-know-secondary'}`} onClick={() => handleOptionSelected(EDITION.GENERAL)}>Nagłówek</div>
                <div className={`cursor-pointer ${selected==EDITION.SECTION && 'font-semibold text-open-know-secondary'}`} onClick={() => handleOptionSelected(EDITION.SECTION)}>Treść</div>
                <div className={`cursor-pointer ${selected==EDITION.PREVIEW && 'font-semibold text-open-know-secondary'}`} onClick={() => handleOptionSelected(EDITION.PREVIEW)}>Podgląd</div>
            </div>
            <div className="flex gap-x-2">
                 <SecondaryButtonSubmit clickHandler={()=>handleAbort()}>Anuluj</SecondaryButtonSubmit>
                <SecondaryButtonSubmit clickHandler={()=>handleNewPage()}>Nowa strona</SecondaryButtonSubmit>
                <SecondaryButtonSubmit clickHandler={()=>handleSave()}>Utwórz stronę</SecondaryButtonSubmit>
            </div>
        </div>
    )
}
const ChapterPreview = () => {
    const pageContent = useSelector(state => state.draftPage.content)
    return (
        <div className="flex h-[75%] w-full overflow-auto">
            <MaterialContent content={pageContent}/>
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
                selectedEdition == EDITION.PREVIEW && <ChapterPreview />
            }
        </div>
    )
}
const EditOptionsBar = ({selected,handleOptionSelected,handleSave,handleSectionChange}) => {
    const dispatch = useDispatch()
    const page = useSelector(state => state.draftPage)
    const sections = page.content.sections.map((v,i) => ({id:i,name:`Sekcja ${i}`}))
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
                <div className={`cursor-pointer ${selected==EDITION.PREVIEW && 'font-semibold text-open-know-secondary'}`} onClick={() => handleOptionSelected(EDITION.PREVIEW)}>Podgląd</div>
            </div>
            <div className="flex gap-x-2 items-center">
                <SecondaryButtonSubmit clickHandler={()=>handleAbort()}>Anuluj</SecondaryButtonSubmit>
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
                selectedEdition == EDITION.PREVIEW && <ChapterPreview />
            }
        </div>
    )
}