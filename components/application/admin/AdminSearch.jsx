'use client'
import { Input } from '@/components/ui/input'
import React, { useState } from 'react'
import { FaSearch } from 'react-icons/fa'
import SearchModal from './SearchModal'

const AdminSearch = () => {
    const [open, setOpen] = useState(false)
    return (
        <div className='md:w-87.5'>
            <div className='relative flex justify-between items-center'>
                <Input
                    readOnly
                    onClick={() => setOpen(true)}
                    className='rounded-full cursor-pointer'
                    placeholder='Search...'
                />
                <button type='button' className='absolute right-3 cursor-defalut'>
                    <FaSearch />
                </button>
            </div>
            <SearchModal open={open} setOpen={setOpen}/>
        </div>
    )
}

export default AdminSearch
