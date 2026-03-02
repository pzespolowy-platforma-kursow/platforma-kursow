import SecondaryButton from "./SecondaryButton"
import { WarnButton } from "./WarnButton"
import {XMarkIcon, ExclamationTriangleIcon} from "@heroicons/react/24/outline"
export const WarnModal = ({message,confirmHandler,abortHandler}) => {
    return (
        <div className="h-screen w-screen top-0 fixed z-1 bg-[rgb(0,0,0)]/40 items-center flex">
            <div className="w-[40%] h-[40%] bg-white m-auto rounded-md">
                <div className="flex w-[100%] rounded-t-md text-open-know-tertiary px-2.5 items-center bg-open-know-secondary h-[15%] justify-between">
                    <div>Ostrzeżenie</div>
                    <XMarkIcon className="w-6 h-6 hover:text-white" onClick={abortHandler}/>
                </div>
                <div className="flex py-10 px-5 h-[65%] items-center gap-x-4">
                    <div className="flex">
                        <ExclamationTriangleIcon className="w-16 h-16 text-open-know-warn" />
                    </div>
                    <div className="flex">
                        {message}
                    </div>
                </div>
                <div className="flex gap-x-2 px-2 self-end justify-end">
                    <SecondaryButton clickHandler={abortHandler}>Anuluj</SecondaryButton>
                    <WarnButton clickHandler={confirmHandler}>Potwierdź</WarnButton>
                </div>
            </div>
        </div>
    )
}