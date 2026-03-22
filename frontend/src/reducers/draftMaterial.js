import { createSlice } from "@reduxjs/toolkit";
import { addPage } from "./newCourseReducer";

const draftMaterialSlice = createSlice({
    name:'draftMaterial',
    initialState:null,
    reducers:{
        set(state,action){
            return action.payload
        },
        setDifficultyLevel(state,action) {
            return{
                ...state,
                difficulty:action.payload
            }
        },
        setPointsNumber(state,action){
            return{
                ...state,
                points:action.payload
            }
        },
        setMaterialName(state,action){
            return {
                ...state,
                name:action.payload
            }
        },
        setMaterialType(state,action) {
            return {
                ...state,
                type: action.payload
            }
        },
        setElementsCount(state,action){
            return {
                ...state,
                elementsNumber:action.payload
            }
        },
        setElement(state,action){
            return {
                ...state,
                elements: state.elements ? state.elements.map(p=>p.id===action.payload.id? action.payload : p) : [action.payload]
            }
        }
    }
})

export const actions = draftMaterialSlice.actions

export const setDifficultyLevel = (level)=> {
    return dispatch => {
        dispatch(draftMaterialSlice.actions.setDifficultyLevel(level))
    }
}

export const setElementsCount = (number) => {
    return dispatch => {
        dispatch(draftMaterialSlice.actions.setElementsCount(number))
    }
}

export const setMaterialName = (name) => {
    return dispatch => {
        dispatch(draftMaterialSlice.actions.setMaterialName(name))
    }
}
export const setMaterialType = (type) => {
    return dispatch=> {
        dispatch(draftMaterialSlice.actions.setMaterialType(type))
    }
}

export const setPointsNumber = (number) => {
    return dispatch => {
        dispatch(draftMaterialSlice.actions.setPointsNumber(number))
    }
}

export const setDraftMaterial = (material) => {
    return dispatch => {
        dispatch(draftMaterialSlice.actions.set(material))
    }
}

export const setMaterialElement = (elem) => {
    return dispatch => {
        dispatch(draftMaterialSlice.actions.setElement(elem))
    }
}

export default draftMaterialSlice.reducer