import { useState} from "react"
import { MenuItem } from "./MenuItem"

export const SelectField = ({options, selectedId, onSelect}) => {
    const [isDropped, toggleDropped] = useState(false)
    //const [selectedId,setSelectedId] = useState(0)
    const selected = selectedId 
        ? options.find(o => o.id === selectedId) || options[0]
        : options[0]

    const handleSelect = (option) => {
        toggleDropped(false)
        //setSelectedId(option.id)
        if (onSelect) {
            onSelect(option.id)
        }
        if (option.callback) {
            option.callback()
        }
    }

    return (
        <div className="text-sm flex-col justify-center cursor-default">
            <div className="
                flex 
                justify-between 
                items-center 
                gap-x-2 
                outline 
                rounded-sm 
                outline-2 
                outline-open-know-tertiary 
                px-3 
                py-1.5"
                onClick={()=>toggleDropped(state=>!state)}
            >

               <div className="pr-3">{selected.label ?? selected.name}</div>
                 <svg height="10" width="20" xmlns="http://www.w3.org/2000/svg">
                   {
                    !isDropped ? (
                        <>
                        <line x1="0" y1="0" x2="10" y2="10" style={{stroke:'rgb(202, 202, 202)',strokeWidth:1}} />
                        <line x1="10" y1="10" x2="20" y2="0" style={{stroke:'rgb(202, 202, 202)',strokeWidth:1}} />
                        </>
                    ):
                    (
                        <>
                        <line x1="0" y1="10" x2="10" y2="0" style={{stroke:'rgb(202, 202, 202)',strokeWidth:1}} />
                        <line x1="10" y1="0" x2="20" y2="10" style={{stroke:'rgb(202, 202, 202)',strokeWidth:1}} />
                        </>
                    )
                   }
                    
                </svg> 
            </div>
            <div className="relative justify-center text-center z-10">
           { isDropped && ( 
                <div className="absolute text-black bg-my-tertiary w-full">
                    {
                        options.map(o=>(
                       <MenuItem 
                        onClick={()=> handleSelect(o)}
                        key={o.id}>
                            {o.label ?? o.name}
                        </MenuItem>))
                    }
                </div>
            )}
            </div> 
            
        </div>
    )
}
