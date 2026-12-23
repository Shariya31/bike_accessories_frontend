'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/queryKeys'
import BreadCrumb from '@/components/application/admin/BreadCrumb'
import VariableProductSelect from '@/components/application/admin/product-variant/VariableProductSelect'
import VariantParentLoader from '@/components/application/admin/product-variant/VariantParentLoader'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { ADMIN_DASHBOARD, ADMIN_PRODUCT_VARIANT_SHOW } from '@/routes/AdminPannelRoute'
import { showToast } from '@/lib/showToast'
import { useCreateProductVariant } from '@/hooks/product-variant/useCreateProductVariant'

const breadcrumbData = [
    { href: ADMIN_DASHBOARD, label: 'Home' },
    { href: ADMIN_PRODUCT_VARIANT_SHOW, label: 'Product Variants' },
    { href: '', label: 'Add Variant' },
]

const AddProductVariant = () => {
    const router = useRouter()
    const queryClient = useQueryClient()
    const [productId, setProductId] = useState('')
    const [saving, setSaving] = useState(false)
    const { mutateAsync: createProductVariant, isPending } = useCreateProductVariant()
    const pending = saving || isPending

    const onSave = async payload => {
        setSaving(true)
        try {
            const { data: response } = await createProductVariant({ payload })
            if (!response?.success) throw new Error(response?.message || 'Unable to create variant')
            showToast('success', response.message)
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PRODUCT_VARIANTS }),
                queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PRODUCTS }),
            ])
            router.push(ADMIN_PRODUCT_VARIANT_SHOW)
        } finally {
            setSaving(false)
        }
    }

    const changeProduct = id => {
        if (!pending) setProductId(typeof id === 'string' ? id : '')
    }

    return (
        <div className="w-full">
            <BreadCrumb breadcrumbData={breadcrumbData} />
            <Card className="py-0 rounded shadow-sm">
                <CardHeader className="pt-3 px-3 border-b [.border-b]:pb-2">
                    <h4 className="text-semibold text-xl">Add Product Variant</h4>
                </CardHeader>
                <CardContent className="pb-5">
                    <VariableProductSelect selected={productId} onChange={changeProduct} disabled={pending} />
                    {/^[a-fA-F0-9]{24}$/.test(productId) && (
                        <VariantParentLoader key={productId} productId={productId} onSave={onSave} pending={pending} />
                    )}
                </CardContent>
            </Card>
        </div>
    )
}

export default AddProductVariant
