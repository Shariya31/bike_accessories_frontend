'use client'

import React, { use } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/queryKeys'
import BreadCrumb from '@/components/application/admin/BreadCrumb'
import VariantParentLoader from '@/components/application/admin/product-variant/VariantParentLoader'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { ADMIN_DASHBOARD, ADMIN_PRODUCT_VARIANT_SHOW } from '@/routes/AdminPannelRoute'
import { useGetProductVariantById } from '@/hooks/product-variant/useGetProductVariantById'
import { useUpdateProductVariant } from '@/hooks/product-variant/useUpdateProductVariant'
import { getParentId } from '@/lib/variantFormUtils'

const breadcrumbData = [
    { href: ADMIN_DASHBOARD, label: 'Home' },
    { href: ADMIN_PRODUCT_VARIANT_SHOW, label: 'Product Variants' },
    { href: '', label: 'Edit Variant' },
]

const EditProductVariant = ({ params }) => {
    const { id } = use(params)
    const router = useRouter()
    const queryClient = useQueryClient()
    const { data, isLoading, error } = useGetProductVariantById(id)
    const updateMutation = useUpdateProductVariant()

    const response = data?.data
    const variant = response?.success ? response.data : null
    const parentId = getParentId(variant?.product)

    const onSave = async payload => {
        // Preserve the original edit hook contract: it takes raw values and
        // wraps them in { payload } for the HTTP request.
        const result = await updateMutation.mutateAsync(payload)
        const body = result?.data ?? result
        if (body?.success === false) throw new Error(body.message || 'Unable to update variant')
        await Promise.all([
            queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PRODUCT_VARIANTS }),
            queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PRODUCTS }),
        ])
        router.push(ADMIN_PRODUCT_VARIANT_SHOW)
    }

    return (
        <div className="w-full">
            <BreadCrumb breadcrumbData={breadcrumbData} />
            <Card className="py-0 rounded shadow-sm">
                <CardHeader className="pt-3 px-3 border-b [.border-b]:pb-2">
                    <h4 className="text-semibold text-xl">Edit Product Variant</h4>
                </CardHeader>
                <CardContent className="pb-5">
                    {isLoading ? (
                        <p className="py-6 text-sm text-muted-foreground">Loading variant...</p>
                    ) : !variant ? (
                        <p className="py-6 text-sm text-red-500">{error?.response?.data?.message || response?.message || 'Variant not found.'}</p>
                    ) : !/^[a-fA-F0-9]{24}$/.test(parentId) ? (
                        <p className="py-6 text-sm text-red-500">Variant has no valid parent product.</p>
                    ) : (
                        <VariantParentLoader
                            key={`${variant._id}:${parentId}`}
                            productId={parentId}
                            variant={variant}
                            onSave={onSave}
                            pending={updateMutation.isPending}
                        />
                    )}
                </CardContent>
            </Card>
        </div>
    )
}

export default EditProductVariant
