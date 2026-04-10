import { createSlice } from "@reduxjs/toolkit";

const initialPage = {
    title:'',
    content:{
        type:'article',
        sections:[
            {id:0,heading:'',paragraphs:[]}
        ],
        lead:'',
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
                title:action.payload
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
        setBullets(state,action){
            return{
                ...state,
                bullets:[...action.payload]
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
export default draftPageSlice.reducer