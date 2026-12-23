'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/queryKeys'
import BreadCrumb from '@/components/application/admin/BreadCrumb'
import ProductForm from '@/components/application/admin/ProductForm'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { ADMIN_DASHBOARD, ADMIN_PRODUCT_SHOW } from '@/routes/AdminPannelRoute'
import { showToast } from '@/lib/showToast'
import { useCreateProduct } from '@/hooks/product/useCreateProduct'

const breadcrumbData = [
    { href: ADMIN_DASHBOARD, label: 'Home' },
    { href: ADMIN_PRODUCT_SHOW, label: 'Product' },
    { href: '', label: 'Add Product' },
]

const AddProduct = () => {
    const router = useRouter()
    const queryClient = useQueryClient()
    const { mutateAsync: createProduct, isPending } = useCreateProduct()

    const onSave = async payload => {
        const { data: response } = await createProduct({ payload })
        if (!response?.success) throw new Error(response?.message || 'Unable to create product')
        showToast('success', response.message)
        await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PRODUCTS })
        router.push(ADMIN_PRODUCT_SHOW)
    }

    return (
        <div className="w-full">
            <BreadCrumb breadcrumbData={breadcrumbData} />
            <Card className="py-0 rounded shadow-sm">
                <CardHeader className="pt-3 px-3 border-b [.border-b]:pb-2">
                    <h4 className="text-semibold text-xl">Add Product</h4>
                </CardHeader>
                <CardContent className="pb-5">
                    <ProductForm onSave={onSave} pending={isPending} />
                </CardContent>
            </Card>
        </div>
    )
}

export default AddProduct
