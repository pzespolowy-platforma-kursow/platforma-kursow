import { useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { InputField } from "./atoms/InputField"
import { PrimaryButtonSubmit } from "./PrimaryButton"
import loginService from "../service/login"
import { useDispatch } from "react-redux"
import { displayGeneralError } from "../reducers/errorMessageReducer"

const ResetPasswordForm = () => {
    const [searchParams] = useSearchParams()
    const token = searchParams.get('token')
    const navigate = useNavigate()
    const dispatch = useDispatch()

    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [message, setMessage] = useState(null)

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (newPassword !== confirmPassword) {
            dispatch(displayGeneralError('Hasła nie są zgodne.'))
            return
        }
        if (!token) {
            dispatch(displayGeneralError('Brak tokenu resetowania. Sprawdź link z e-maila.'))
            return
        }
        try {
            const result = await loginService.resetPassword(token, newPassword)
            if (result) {
                setMessage('Hasło zostało zmienione. Możesz się teraz zalogować.')
                setTimeout(() => navigate('/login'), 2000)
            }
        } catch (error) {
            dispatch(displayGeneralError(error.response?.data?.message || 'Nie udało się zresetować hasła.'))
        }
    }

    return (
        <div className="flex justify-center mt-10">
            <form className="flex flex-col gap-y-4 w-[30%]" onSubmit={handleSubmit}>
                <div className="flex flex-col gap-y-2 justify-center items-center">
                    <div className="text-2xl flex text-open-know-secondary">
                        Ustaw nowe hasło
                    </div>
                    <div className="flex justify-center text-center">
                        Podaj nowe hasło dla swojego konta.
                    </div>
                </div>
                {message && <div className="text-open-know-primary">{message}</div>}
                <div>
                    <label>Nowe hasło</label>
                    <InputField
                        type="password"
                        value={newPassword}
                        onChange={e => setNewPassword(e.target.value)}
                    />
                </div>
                <div>
                    <label>Potwierdź hasło</label>
                    <InputField
                        type="password"
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                    />
                </div>
                <PrimaryButtonSubmit>Zmień hasło</PrimaryButtonSubmit>
            </form>
        </div>
    )
}

export default ResetPasswordForm
