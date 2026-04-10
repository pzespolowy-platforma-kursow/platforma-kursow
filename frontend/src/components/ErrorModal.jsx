import { useDispatch, useSelector } from "react-redux"
import SecondaryButton from "./SecondaryButton"
import { WarnButton } from "./WarnButton"
import {XMarkIcon, ExclamationCircleIcon} from "@heroicons/react/24/outline"
import { clearGeneralError } from "../reducers/errorMessageReducer"
export const ErrorModal = () => {
    const message = useSelector(state => state.errorMessage.generalError)
    const dispatch = useDispatch()
    const abortHandler = () => {
        dispatch(clearGeneralError())
    }
    if(!message)
        return null
    return (
        <div className="flex h-full w-full top-0 fixed z-1 bg-[rgb(0,0,0)]/40 items-center">
            <div className="flex flex-col w-[30%] h-[30%] p-2.5 bg-none m-auto rounded-md">
                <div className="flex w-[100%] rounded-t-md text-open-know-tertiary p-1 items-center bg-open-know-secondary h-[30%] justify-between">
                    <div>Błąd</div>
                    <XMarkIcon className="w-6 h-6 hover:text-white" onClick={abortHandler}/>
                </div>
                <div className="flex py-5 px-2.5 bg-white items-center gap-x-4">
                    <div className="flex">
                        <ExclamationCircleIcon className="w-16 h-16 text-open-know-warn" />
                    </div>
                    <div className="flex">
                        {message}
                    </div>
                </div>
                <div className="flex w-full gap-x-2 p-2 bg-white self-end justify-end">
                    <SecondaryButton clickHandler={abortHandler}>Rozumiem</SecondaryButton>
                </div>
            </div>
        </div>
    )
}