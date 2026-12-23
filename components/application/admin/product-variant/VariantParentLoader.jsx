'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { useGetProductById } from '@/hooks/product/useGetProductById'
import ProductVariantForm from './ProductVariantForm'

// Mount this component ONLY for a valid, selected product ID. This avoids an
// empty-ID request regardless of whether your existing query hook uses enabled.
export default function VariantParentLoader({ productId, variant, onSave, pending }) {
    const { data, isLoading, isFetching, error, refetch } = useGetProductById(productId)
    const response = data?.data
    const parent = response?.success && String(response.data?._id).toLowerCase() === productId.toLowerCase()
        ? response.data
        : null

    if (!parent) {
        if (isLoading || isFetching) return <p className="py-6 text-sm text-muted-foreground">Loading parent product...</p>
        return (
            <div className="py-6 space-y-3">
                <p className="text-sm text-red-500">{error?.response?.data?.message || response?.message || 'Unable to load parent product.'}</p>
                <Button type="button" variant="outline" onClick={() => refetch()}>Retry</Button>
            </div>
        )
    }

    if (parent.productType !== 'variable' || parent.deletedAt != null) {
        return <p className="py-6 text-sm text-red-500">Variants can only belong to an active variable product.</p>
    }
    if (!['universal', 'vehicle-specific'].includes(parent.fitmentType) ||
        (parent.fitmentType === 'vehicle-specific' && !parent.compatibility?.length)) {
        return <p className="py-6 text-sm text-red-500">Complete the parent product's vehicle compatibility before adding or editing variants.</p>
    }

    return <ProductVariantForm key={`${parent._id}:${variant?._id ?? 'new'}`} parent={parent} variant={variant} onSave={onSave} pending={pending} />
}
