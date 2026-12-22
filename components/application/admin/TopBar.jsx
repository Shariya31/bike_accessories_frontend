'use client'
import React from 'react'
import ThemeSwitch from './ThemeSwitch'
import UserDropdown from './UserDropdown'
import { Button } from '@/components/ui/button'
import { RiMenu4Fill } from 'react-icons/ri'
import { useSidebar } from '@/components/ui/sidebar'
import AdminSearch from './AdminSearch'
import AdminMobileSearch from './AdminMobileSearch'

const TopBar = () => {
  const {toggleSidebar} = useSidebar()
  return (
     <div className="fixed border-b h-14 w-full top-0 left-0 z-30 md:ps-70 md:pe-8 px-5 flex justify-end md:justify-between items-center bg-white dark:bg-card">
      {/* <div className='flex items-center md:hidden'>
        Todo Add Logo
      </div> */}
      <div className='md:block hidden'>
        <AdminSearch/>
      </div>
      <div className='flex items-center justify-end gap-2'>
        <AdminMobileSearch/>
        <ThemeSwitch/>
        <UserDropdown/>
        <Button className="ms-2 md:hidden" type="button" size='icon' onClick={toggleSidebar}>
          <RiMenu4Fill/>
        </Button>
      </div>
    </div>
  )
}

export default TopBar
