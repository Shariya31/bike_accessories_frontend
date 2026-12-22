'use client'

import React, { useState } from 'react'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from '@/components/ui/input'
import Link from 'next/link'
import Fuse from 'fuse.js'
import searchData from '@/lib/search'

const options = {
    keys: ['label', 'description', 'keywords'],
    threshold: 0.3
}

const fuse = new Fuse(searchData, options)

const SearchModal = ({ open, setOpen }) => {
    const [query, setQuery] = useState('')

    const result = query.trim()
        ? fuse.search(query.trim()).map((r) => r.item)
        : []

    const handleOpenChange = (value) => {
        setOpen(value)

        if (!value) {
            setQuery('')
        }
    }

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="w-[95vw] sm:max-w-150 h-fit! min-h-0! max-h-[80vh] flex flex-col gap-4 overflow-y-auto">

                <DialogHeader>
                    <DialogTitle className="dark:text-black">
                        Quick Search
                    </DialogTitle>

                    <DialogDescription className="dark:text-black">
                        Find and navigate to any admin section instantly.
                        Type a keyword to get started
                    </DialogDescription>
                </DialogHeader>

                <Input
                    className="dark:text-black"
                    placeholder="Search..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    autoFocus
                />

                {query.trim() && (
                    <ul className="max-h-60 overflow-y-auto space-y-1
                        [&::-webkit-scrollbar]:w-1.5
                        [&::-webkit-scrollbar-track]:bg-transparent
                        [&::-webkit-scrollbar-thumb]:bg-gray-300
                        [&::-webkit-scrollbar-thumb]:rounded-full
                        [&::-webkit-scrollbar-thumb:hover]:bg-gray-400">
                        {result.length > 0 ? (
                            result.map((item) => (
                                <li key={item.url}>
                                    <Link
                                        href={item.url}
                                        onClick={() => handleOpenChange(false)}
                                        className="block py-2 px-3 rounded-md hover:bg-gray-100 transition-colors"
                                    >
                                        <h4 className="font-medium dark:text-black">
                                            {item.label}
                                        </h4>

                                        <p className="dark:text-gray-500 text-sm text-muted-foreground">
                                            {item.description}
                                        </p>
                                    </Link>
                                </li>
                            ))
                        ) : (
                            <li className="py-4 text-center text-sm text-gray-500">
                                No results found
                            </li>
                        )}
                    </ul>
                )}

            </DialogContent>
        </Dialog>
    )
}

export default SearchModal