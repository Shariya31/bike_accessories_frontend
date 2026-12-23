'use client'

import React, { useCallback, useMemo } from 'react'
import Link from 'next/link'
import { FiPlus } from 'react-icons/fi'
import { QUERY_KEYS } from '@/api/queryKeys'
import BreadCrumb from '@/components/application/admin/BreadCrumb'
import DataTableWrapper from '@/components/application/admin/DataTableWrapper'
import DeleteAction from '@/components/application/admin/DeleteAction'
import EditAction from '@/components/application/admin/EditAction'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { DT_PRODUCT_VARIANT_COLUMN } from '@/lib/column'
import { columnConfig } from '@/lib/helperFunction'
import {
    ADMIN_DASHBOARD,
    ADMIN_PRODUCT_VARIANT_ADD,
    ADMIN_PRODUCT_VARIANT_EDIT,
    ADMIN_PRODUCT_VARIANT_SHOW,
    ADMIN_TRASH,
} from '@/routes/AdminPannelRoute'

const breadcrumbData = [
    { href: ADMIN_DASHBOARD, label: 'Home' },
    { href: ADMIN_PRODUCT_VARIANT_SHOW, label: 'Product Variant' },
]

const ShowProductVariant = () => {
    const columns = useMemo(() => {
        const configured = columnConfig(DT_PRODUCT_VARIANT_COLUMN)
        // Even if columnConfig applies common defaults, these two are
        // display-only arrays, so never send them as server sort/filter IDs.
        return configured.map(column => {
            const definition = DT_PRODUCT_VARIANT_COLUMN.find(item => item.accessorKey === (column.accessorKey ?? column.id))
            if (!definition) return column
            return {
                ...column,
                ...(definition.Cell ? { Cell: definition.Cell } : {}),
                ...(['attributes', 'compatibility'].includes(definition.accessorKey)
                    ? { enableSorting: false, enableColumnFilter: false }
                    : {}),
            }
        })
    }, [])

    const action = useCallback((row, deleteType, handleDelete) => [
        <EditAction key="edit" href={ADMIN_PRODUCT_VARIANT_EDIT(row.original._id)} />,
        <DeleteAction key="delete" handleDelete={handleDelete} row={row} deleteType={deleteType} />,
    ], [])

    return (
        <div>
            <BreadCrumb breadcrumbData={breadcrumbData} />
            <Card className="py-0 rounded shadow-sm gap-0">
                <CardHeader className="pt-3 px-3 border-b [.border-b]:pb-2">
                    <div className="flex flex-wrap justify-between items-center gap-3">
                        <h4 className="text-semibold text-xl">Show Product Variants</h4>
                        <Button asChild>
                            <Link href={ADMIN_PRODUCT_VARIANT_ADD}><FiPlus /> New Variant</Link>
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="px-0">
                    <DataTableWrapper
                        queryKey={[...QUERY_KEYS.PRODUCT_VARIANTS, 'SD']}
                        fetchUrl="/api/v1/product-variant"
                        initialPageSize={10}
                        columnsConfig={columns}
                        exportEndpoint="/api/v1/product-variant/export"
                        deleteEndpoint="/api/v1/product-variant"
                        deleteType="SD"
                        trashView={`${ADMIN_TRASH}?trashof=product_variant`}
                        createAction={action}
                    />
                </CardContent>
            </Card>
        </div>
    )
}

export default ShowProductVariant
