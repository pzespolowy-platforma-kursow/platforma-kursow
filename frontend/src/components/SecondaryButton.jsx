import { Link } from "react-router-dom"
const SecondaryButtonSubmit = (props) =>{
   <button
        type="submit"
        className="bg-open-know-secondary
         text-white dark:open-know-primary
         rounded-md px-3 py-2 text-sm font-medium"
      > {props.children} </button>
}
const SecondaryButton = (props) => {
    return(
    <Link
        to={props.href}
        aria-current={props.ariaCurrent}
        className="bg-open-know-secondary
         text-white dark:open-know-primary
         rounded-md px-3 py-2 text-sm font-medium"
                  
      > {props.children} </Link>
    )
}

export {SecondaryButton,SecondaryButtonSubmit}