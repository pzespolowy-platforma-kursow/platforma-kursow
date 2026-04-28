export const TextArea = (props) => {
    return <textarea
                className="block 
                w-full
                h-full
                rounded-md 
                px-3 py-1.5 
                text-base 
                text-black 
                outline-2
                outline-open-know-tertiary 
                -outline-offset-1 
                placeholder:text-gray-500 
                focus:outline-2 
                focus:-outline-offset-2 
                focus:outline-open-know-secondary
                sm:text-sm/6
                resize-none"
                spellCheck="true"
                {...props}
            />
}