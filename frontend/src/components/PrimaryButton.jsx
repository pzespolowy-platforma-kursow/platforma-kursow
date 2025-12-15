import { Link } from "react-router-dom"
const PrimaryButtonSubmit = (props) =>{
    return(
         <button
        
        type="submit"
        className="bg-open-know-primary
         text-white dark:open-know-primary
         rounded-md px-3 py-2 text-sm font-medium"
                  
      > {props.children} </button>
    )
}
const PrimaryButton = (props) => {

    return(
         <Link
        
        to={props.href}
        aria-current={props.ariaCurrent}
        className="bg-open-know-primary
         text-white dark:open-know-primary
         rounded-md px-3 py-2 text-sm font-medium"
                  
      > {props.children} </Link>
    )
}

export {PrimaryButton,PrimaryButtonSubmit}