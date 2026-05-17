import { useState } from "react"
import { InputField } from "./atoms/InputField"
import { PrimaryButtonSubmit } from "./PrimaryButton"
import loginService from "../service/login"
import { useDispatch } from "react-redux"
import { displayGeneralError } from "../reducers/errorMessageReducer"
const RecoveryInfo = () => {
    return(
        <div className="flex flex-col gap-y-2 justify-center items-center">
            <div className="text-2xl flex text-open-know-secondary">
                Resetujesz hasło!
            </div>
            <div className="flex justify-center">
                Podaj swój adres e-mail, którym logujesz się do swojego konta.
                Zostanie wysłany link do zresetowania hasła, który będzie ważny przez 1 godzinę.
             </div>
        </div>
    )
}

const Message = ({msg}) => {
    return msg && (
        <div className="text-open-know-primary">{msg}</div>
    )
}
export const PasswordRecoveryForm = () => {

    const dispatch = useDispatch()
    const [email,setEmail] = useState('')
    const [message,setMessage] = useState(null)
    const handlePasswordReset = async (e) => {
        e.preventDefault()
        try{
            const result = await loginService.recover(email)
            if(result){
                setMessage('Jeśli podany adres e-mail istnieje w systemie, otrzymasz wiadomość z linkiem do resetowania hasła.')
                setEmail('')
            }
        }
        catch(error){
            dispatch(displayGeneralError(error.response.data.message))
        }
        
    }
    return (
        <div className="flex justify-center mt-10">
            <form className="flex flex-col gap-y-4 w-[30%]" onSubmit={handlePasswordReset}>
                <RecoveryInfo />
                <Message msg={message}/>
                <div>
                    <label>E-mail</label>
                    <InputField value={email} onChange={e => setEmail(e.target.value)}/>
                </div>
                <PrimaryButtonSubmit>Zresetuj hasło</PrimaryButtonSubmit>
            </form>
        </div>
    )
}