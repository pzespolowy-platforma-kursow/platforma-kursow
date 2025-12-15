import { Link } from "react-router-dom"
const PrimaryButton = (props) => {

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

export default PrimaryButton