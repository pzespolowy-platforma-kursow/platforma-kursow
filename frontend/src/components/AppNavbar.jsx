import { Disclosure, DisclosureButton, DisclosurePanel, Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { BellIcon } from '@heroicons/react/24/outline'
import inboxService from '../service/inbox'

const navigation = [
  { name: 'Kursy', href: '/', current: false },

]

const userLoggedInNavigation = [
  {name: 'Start',href:'/',current:false}
]


function classNames(...classes) {
  return classes.filter(Boolean).join(' ')
}

const ProfileMenu = (props) => {
  const user = useSelector(state=>state.user)
  if (user==null) 
    return (
      <Link
        key={'Zaloguj'}
        to={'/login'}
        aria-current={'page'}
        className={classNames(
        'bg-open-know-primary text-white dark:open-know-primary'
        ,'rounded-md px-3 py-2 text-sm font-medium',
                    )}
      > Zaloguj </Link>
    )
  return(
    <Menu as="div" className="relative ml-3">
              <MenuButton className="relative flex rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500">
                <span className="absolute -inset-1.5" />
                <span className="sr-only">Open user menu</span>
                <img
                  alt="profile avatar"
                  src={user?.user?.avatar || user?.avatar || "/src/assets/Profile_avatar_placeholder_large.png"}
                  className="size-8 rounded-full bg-gray-800 outline outline-1 -outline-offset-1 outline-white/10 object-cover"
                  onError={(e) => { e.target.src = "/src/assets/Profile_avatar_placeholder_large.png"; }}
                />
              </MenuButton>

              <MenuItems
                transition
                className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg outline outline-1 outline-black/5 transition data-[closed]:scale-95 data-[closed]:transform data-[closed]:opacity-0 data-[enter]:duration-100 data-[leave]:duration-75 data-[enter]:ease-out data-[leave]:ease-in "
              >
                <MenuItem>
                  <Link
                    to="/profile"
                    className="block px-4 py-2 text-sm text-gray-700 data-[focus]:bg-gray-100 data-[focus]:outline-none x"
                  >
                    Twój profil
                  </Link>
                </MenuItem>
                <MenuItem>
                  <Link
                    to="#"
                    className="block px-4 py-2 text-sm text-gray-700 data-[focus]:bg-gray-100 data-[focus]:outline-none "
                  >
                    Ustawienia
                  </Link>
                </MenuItem>
                <MenuItem>
                  <Link
                    to="/logout"
                    className="block px-4 py-2 text-sm text-gray-700 data-[focus]:bg-gray-100 data-[focus]:outline-none "
                    onClick={props.logoutHandler}
                  >
                    Wyloguj
                  </Link>
                </MenuItem>
              </MenuItems>
    </Menu>
  )
}
const AppNavbar = (props) => {
  const user = useSelector(state=>state.user)
  const [selectedNavElem,setSelectedNavElem] = useState(null)
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    if (!user) { setUnreadCount(0); return }
    async function fetchUnread() {
      try {
        const data = await inboxService.getUnreadCount()
        setUnreadCount(data.count)
      } catch { /* ignore */ }
    }
    fetchUnread()
    const interval = setInterval(fetchUnread, 30000)
    return () => clearInterval(interval)
  }, [user])
  return (

    <Disclosure
      as="nav"
      className="relative bg-open-know-secondary dark:bg-open-know-secondary dark:after:pointer-events-none dark:after:absolute dark:after:inset-x-0 dark:after:bottom-0 dark:after:h-px dark:after:bg-white/10"
    >
      <div className="mx-auto max-w-7xl px-2 sm:px-6 lg:px-8">
        <div className="relative flex h-16 items-center justify-between">
          <div className="absolute inset-y-0 left-0 flex items-center sm:hidden">
            {/* Mobile menu button*/}
            <DisclosureButton className="group relative inline-flex items-center justify-center rounded-md p-2 text-gray-400 hover:bg-white/5 hover:text-white focus:outline focus:outline-2 focus:-outline-offset-1 focus:outline-indigo-500">
              <span className="absolute -inset-0.5" />
              <span className="sr-only">Open main menu</span>
  
            </DisclosureButton>
          </div>
          <div className="flex flex-1 items-center justify-center sm:items-stretch sm:justify-start">
            <div className="flex shrink-0 items-center">
              <img
                alt="Your Company"
               
                src="/src/assets/open-know-1.svg"
                className="h-8 w-auto"
              />
            </div>
            <div className="hidden sm:ml-6 sm:block">
              <div className="flex space-x-4">
                {
                  user && userLoggedInNavigation.map(item=>
                  <Link
                    key={item}
                    to='/dashboard'
                    className={classNames([
                     'text-white hover:bg-white/5 hover:text-white rounded-md px-3 py-2 text-sm font-medium'
                    ])}
                    onClick={()=>{
                      
                      setSelectedNavElem(item)}}
                  >{item.name}</Link>
                  )
                }
                {navigation.map((item) => (
                  <Link
                    key={item.name}
                    to={item.href}
                    aria-current={item.current ? 'page' : undefined}
                    className='text-white hover:bg-white/5 hover:text-white
                      rounded-md px-3 py-2 text-sm font-medium'

                    
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
          <div className="absolute inset-y-0 right-0 flex items-center pr-2 sm:static sm:inset-auto sm:ml-6 sm:pr-0">
            {user && (
              <Link
                to="/dashboard/inbox"
                className="relative rounded-full p-1 text-gray-300 hover:text-white focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-indigo-500"
              >
                <span className="sr-only">Skrzynka odbiorcza</span>
                <BellIcon className="size-6" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>
            )}
            
            {/* Profile dropdown */}
            <ProfileMenu {...props}/>
            
          </div>
        </div>
      </div>

      <DisclosurePanel className="sm:hidden">
        <div className="space-y-1 px-2 pb-3 pt-2">
          {navigation.map((item) => (
            <DisclosureButton
              key={item.name}
              as="a"
              href={item.href}
              aria-current={item.current ? 'page' : undefined}
              className={classNames(
                item.current
                  ? 'bg-gray-900 text-white dark:bg-gray-950/50'
                  : 'text-gray-300 hover:bg-white/5 hover:text-white',
                'block rounded-md px-3 py-2 text-base font-medium',
              )}
            >
              {item.name}
            </DisclosureButton>
          ))}
        </div>
      </DisclosurePanel>
    </Disclosure>
  )
}
export default AppNavbar