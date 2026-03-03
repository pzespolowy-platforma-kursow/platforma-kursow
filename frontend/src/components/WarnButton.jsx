import { Link } from "react-router-dom"
export const WarnButtonSubmit = (props) =>{
   <button
        onClick={props.clickHandler?()=>props.clickHandler():()=>null}
        type="submit"
        className="bg-open-know-warn
         text-white dark:open-know-primary
         rounded-md px-3 py-2 text-sm font-medium"
      > {props.children} </button>
}
export const WarnButton = (props) => {
    return(
    <Link
        onClick={props.clickHandler?()=>props.clickHandler():()=>null}
        to={props.href}
        aria-current={props.ariaCurrent}
        className="bg-open-know-warn
         text-white dark:open-know-primary
         rounded-md px-3 py-2 text-sm font-medium"
                  
      > {props.children} </Link>
    )
}