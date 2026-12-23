'use client'

import React, { use } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/queryKeys'
import BreadCrumb from '@/components/application/admin/BreadCrumb'
import ProductForm from '@/components/application/admin/ProductForm'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { ADMIN_DASHBOARD, ADMIN_PRODUCT_SHOW } from '@/routes/AdminPannelRoute'
import { useGetProductById } from '@/hooks/product/useGetProductById'
import { useUpdateProduct } from '@/hooks/product/useUpdateProduct'

const breadcrumbData = [
    { href: ADMIN_DASHBOARD, label: 'Home' },
    { href: ADMIN_PRODUCT_SHOW, label: 'Product' },
    { href: '', label: 'Edit Product' },
]

const EditProduct = ({ params }) => {
    const { id } = use(params)
    const router = useRouter()
    const queryClient = useQueryClient()
    const { data: productData, isLoading, isError, error } = useGetProductById(id)
    const updateMutation = useUpdateProduct()

    const response = productData?.data
    const product = response?.success ? response.data : null

    const onSave = async payload => {
        // Your original update hook takes the raw values and wraps them in
        // { payload } internally (unlike your create hook).
        const result = await updateMutation.mutateAsync(payload)
        const body = result?.data ?? result
        if (body?.success === false) throw new Error(body.message || 'Unable to update product')
        // Preserve the existing update hook's success toast/invalidation behavior.
        await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PRODUCTS })
        router.push(ADMIN_PRODUCT_SHOW)
    }

    return (
        <div className="w-full">
            <BreadCrumb breadcrumbData={breadcrumbData} />
            <Card className="py-0 rounded shadow-sm">
                <CardHeader className="pt-3 px-3 border-b [.border-b]:pb-2">
                    <h4 className="text-semibold text-xl">Edit Product</h4>
                </CardHeader>
                <CardContent className="pb-5">
                    {isLoading ? (
                        <p className="py-6 text-sm text-muted-foreground">Loading product...</p>
                    ) : isError || !product ? (
                        <p className="py-6 text-sm text-red-500">
                            {error?.response?.data?.message || response?.message || 'Product not found or unable to load product.'}
                        </p>
                    ) : !['single', 'variable'].includes(product.productType) ? (
                        <p className="py-6 text-sm text-red-500">This product needs catalog migration before it can be edited.</p>
                    ) : (
                        <ProductForm key={product._id} product={product} onSave={onSave} pending={updateMutation.isPending} />
                    )}
                </CardContent>
            </Card>
        </div>
    )
}

export default EditProduct
