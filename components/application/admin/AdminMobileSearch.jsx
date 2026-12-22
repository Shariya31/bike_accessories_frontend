import { Button } from '@/components/ui/button'
import React, { useState } from 'react'
import { FaSearch } from 'react-icons/fa'
import SearchModal from './SearchModal'

const AdminMobileSearch = () => {
    const [open, setOpen] = useState(false)

    return (
        <>
        <Button type='button' size='icon' onClick={()=>setOpen(true)} className='md:hidden' variant='ghost'>
            <FaSearch />
        </Button>
        <SearchModal open={open} setOpen={setOpen}/>
        </>
    )
}

export default AdminMobileSearch
