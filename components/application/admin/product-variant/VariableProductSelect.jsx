'use client'

import React, { useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import Select from '@/components/application/Select/Select'
import { useGetProduct } from '@/hooks/product/useGetProduct'
import { getVariableProductOptions } from '@/lib/variantFormUtils'

export default function VariableProductSelect({ selected, onChange, disabled }) {
    const {
        data: productList, isLoading, isError, hasNextPage,
        fetchNextPage, isFetchingNextPage, isFetchNextPageError,
    } = useGetProduct({ limit: 100, deleteType: 'SD' })

    const options = useMemo(() => getVariableProductOptions(productList?.pages), [productList])

    if (isLoading) return <p className="py-4 text-sm text-muted-foreground">Loading products...</p>
    if (isError && !productList?.pages?.length) {
        return <p className="py-4 text-sm text-red-500">Unable to load products. Refresh and try again.</p>
    }

    return (
        <Field>
            <FieldLabel>Parent Product <span className="text-red-500">*</span></FieldLabel>
            <div className="max-w-xl">
                {disabled ? (
                    <p className="rounded-md border p-2 text-sm">{options.find(option => option.value === selected)?.label || 'Saving variant...'}</p>
                ) : <Select options={options} selected={selected} setSelected={onChange} isMulti={false} />}
            </div>
            {!options.length && <p className="text-sm text-muted-foreground">{hasNextPage ? 'No variable products in the loaded results. Load more to continue.' : 'No active variable products found. Create a variable product first.'}</p>}
            {isFetchNextPageError && <p className="text-xs text-red-500">Unable to load more products. Try again.</p>}
            {hasNextPage && (
                <Button type="button" variant="outline" size="sm" disabled={disabled || isFetchingNextPage} onClick={() => fetchNextPage()}>
                    {isFetchingNextPage ? 'Loading...' : 'Load More Products'}
                </Button>
            )}
            <p className="text-xs text-muted-foreground">
                Only active variable products are eligible. Changing the selected parent resets the variant draft.
            </p>
        </Field>
    )
}
