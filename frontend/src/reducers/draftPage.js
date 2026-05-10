import { createSlice } from "@reduxjs/toolkit";

const initialPage = {
    title:'',
    content:{
        type:'article',
        sections:[
            {id:0,heading:'',paragraphs:[]}
        ],
        lead:'',
        note:'',
        bullets:[]
    },
    editedSectionId:0
}

const draftPageSlice = createSlice({
    name:'draftPage',
    initialState:initialPage,
    reducers:{
        setPage(state,action){
            return action.payload
        },
        setTitle(state,action){
            return{
                ...state,
                content :{
                    ...state.content,
                    title:action.payload
                }
                
            }
        },
        setLead(state,action){
            return{
                ...state,
                content: {
                    ...state.content,
                    lead:action.payload
                }
                
            }
        },
        addSection(state,action){
            return{
                ...state,
                content:{
                    ...state.content,
                    sections:[
                        ...state.content.sections,
                        {id:state.content.sections.length,...action.payload}
                    ]
                    
                }
                
            }
        },
        updateSection(state,action){
            return{
                ...state,
                content:{
                    ...state.content,
                    sections:[
                        ...(state.content.sections.map(s=>s.id===action.payload.id ? action.payload : s))
                    ]
                }
            }
        },
        setEditedSectionId(state,action) {
            return {
                ...state,
                editedSectionId:action.payload
            }
        },
        setNote(state,action){
            return{
                ...state,
                content :{
                    ...state.content,
                    note:action.payload
                }
            }
        },
        setBullets(state,action) {
            return {
                ...state,
                content:{
                    ...state.content,
                    bullets: [...action.payload]
                }
            }
        },
        setVideo(state,action){
            return{
                ...state,
                content : {
                    ...state.content,
                    video:action.payload
                }
            }
        },
        setRequiresAttachment(state, action) {
            return {
                ...state,
                content: {
                    ...state.content,
                    requiresAttachment: action.payload
                }
            }
        }
    }
})

export const actions = draftPageSlice.actions


export const initPage = () => {
    return dispatch => {
        dispatch(actions.setPage(initialPage))
    }
}

export const setPageTitle = (title) =>{
    return dispatch => {
        dispatch(actions.setTitle(title))
    }
}
export const setPageLead = (lead) => {
    return dispatch => {
        dispatch(actions.setLead(lead))
    }
}
export const addSection = (section) => {
    return dispatch => {
        dispatch(actions.addSection(section))
    }
}
export const updateSection = (section) => {
    return dispatch => {
        dispatch(actions.updateSection(section))
    }
}
export const setDraftPage = (page) => {
    return dispatch => {
        dispatch(actions.setPage(page))
    }
}
export const setEditedSectionId = (id) => {
    return dispatch => {
        dispatch(actions.setEditedSectionId(id))
    }
}
export const setPageBullets = (bullets) => {
    return dispatch => {
        dispatch(actions.setBullets(bullets))
    }
}
export const setPageNote = (note) => {
    return dispatch => {
        dispatch(actions.setNote(note))
    }
}
export const setPageVideo = (link) => {
    return dispatch => {
        dispatch(actions.setVideo(link))
    }
}
export const setPageRequiresAttachment = (value) => {
    return dispatch => {
        dispatch(actions.setRequiresAttachment(value))
    }
}
export default draftPageSlice.reducer