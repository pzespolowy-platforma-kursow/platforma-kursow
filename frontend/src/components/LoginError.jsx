import { useSelector } from "react-redux"
const LoginError = () =>{
    const errorMessage = useSelector(state=>state.errorMessage)
    if (errorMessage == null || errorMessage == '') return null

    return (
        <div className="bg-red-300 text-red-500 px-3 py-1.5 rounded-md">
            {errorMessage}
        </div>
    )
}

export default LoginError