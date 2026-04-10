export const MenuItem = ({children,...props}) => {
    return (
        <div className="
            bg-open-know-tertiary
            text-black
            border-none
            text-center
            flex
            p-2
            cursor-pointer
            w-full
            justify-center
        "
        {...props}
        >
            {children}
        </div>
    )
}