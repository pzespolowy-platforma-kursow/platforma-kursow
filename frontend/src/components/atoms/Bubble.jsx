import { Link } from "react-router"

export const Bubble = ({children,href,...props}) => {
    return (
        <Link to={href || ''} className="
        bg-open-know-secondary
        w-30
        h-30
        text-white
        rounded-full 
        flex
        flex-col
        items-center 
        justify-center
        hover:bg-open-know-primary
        hover:cursor-pointer
        text-sm
        "
            {...props}
        >
           {children} </Link> 
       
    )
}
