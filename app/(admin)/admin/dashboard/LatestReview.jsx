import React from 'react'

import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Avatar, AvatarImage } from '@/components/ui/avatar'
import ImagePlaceholder from '@/public/assets/images/image-placeholder.webp'
import { FaStar } from "react-icons/fa";
const LatestReview = () => {
    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Order Id</TableHead>
                    <TableHead>Payment Id</TableHead>

                </TableRow>
            </TableHeader>
            <TableBody>
                {Array.from({ length: 10 }).map((_, i) => (
                    <TableRow key={i}>
                        <TableCell className='flex items-center gap-3'>
                            <Avatar>
                                <AvatarImage src={ImagePlaceholder.src} />
                            </Avatar>
                            <span className='line-clamp-1'>Lorem ipsum dolor sit amet.</span>
                        </TableCell>
                        <TableCell>
                            <div className='flex items-center'>
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <span key={i}>
                                        <FaStar className='text-yellow-500'/>
                                    </span>
                                ))}
                            </div>
                        </TableCell>

                    </TableRow>
                ))}
            </TableBody>
        </Table>
    )
}

export default LatestReview
