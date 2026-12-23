'use client'

import React, { useMemo, useState } from 'react'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import ButtonLoading from '@/components/application/ButtonLoading'
import { InputField, Section } from '@/components/application/admin/ProductFields'
import { getDiscountPreview, MAX_PRICE, MAX_STOCK } from '@/lib/productFormUtils'
import { getVariantDefaults, buildVariantPayload } from '@/lib/variantFormUtils'
import { makeVariantFormSchema } from '@/lib/variantFormSchema'
import { showToast } from '@/lib/showToast'
import VariantAttributeFields from './VariantAttributeFields'
import VariantFitmentFields from './VariantFitmentFields'
import VariantMediaField from './VariantMediaField'

export default function ProductVariantForm({ parent, variant, onSave, pending = false }) {
    const isEdit = Boolean(variant)
    const [defaults] = useState(() => getVariantDefaults(parent, variant))
    const schema = useMemo(() => makeVariantFormSchema(parent, isEdit), [parent, isEdit])
    const form = useForm({
        resolver: zodResolver(schema),
        defaultValues: defaults,
        shouldUnregister: false,
    })

    const { control, register, formState } = form
    const { errors, isSubmitting } = formState
    const busy = pending || isSubmitting
    const attributeArray = useFieldArray({ control, name: 'attributes' })
    const [mrp, sellingPrice] = useWatch({ control, name: ['mrp', 'sellingPrice'] })
    const discount = getDiscountPreview(mrp, sellingPrice)

    const onSubmit = async values => {
        try {
            await onSave(buildVariantPayload(values))
        } catch (error) {
            showToast('error', error?.response?.data?.message || error.message || 'Unable to save variant')
        }
    }

    return (
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="mt-5 space-y-6">
            <input type="hidden" {...register('product')} />
            {isEdit && <input type="hidden" {...register('_id')} />}

            <fieldset disabled={busy} className="space-y-6 min-w-0">
                <Section title="Parent Product">
                    <div className="rounded-md border bg-muted/20 p-4 space-y-1">
                        <p className="font-semibold">{parent.name}</p>
                        {parent.brand && <p className="text-sm">{parent.brand}</p>}
                        <p className="text-xs text-muted-foreground">
                            Variable product · {parent.fitmentType === 'universal' ? 'Universal fitment' : 'Vehicle-specific fitment'}
                        </p>
                        {isEdit && <p className="text-xs text-muted-foreground">The parent cannot be changed after variant creation.</p>}
                    </div>
                    {errors.product && <FieldError errors={[errors.product]} />}
                    {errors._id && <FieldError errors={[errors._id]} />}
                </Section>

                <Section title="Variant Attributes">
                    <VariantAttributeFields control={control} fieldArray={attributeArray} errors={errors.attributes} disabled={busy} />
                </Section>

                <Section title="Vehicle Compatibility">
                    <VariantFitmentFields parent={parent} form={form} disabled={busy} />
                </Section>

                <Section title="Pricing & Inventory">
                    <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                        <InputField control={control} name="sku" label="SKU" placeholder="WW-I20-7D-BLK" maxLength={100} required />
                        <InputField control={control} name="mrp" label="MRP (₹)" type="number" min={0} max={MAX_PRICE} step="0.01" placeholder="0.00" required />
                        <InputField control={control} name="sellingPrice" label="Selling Price (₹)" type="number" min={0} max={MAX_PRICE} step="0.01" placeholder="0.00" required />
                        <Field>
                            <FieldLabel htmlFor="variant-discount">Discount Percentage</FieldLabel>
                            <Input id="variant-discount" value={discount === null ? '' : `${discount}%`} placeholder="Calculated automatically" readOnly />
                        </Field>
                        <InputField control={control} name="stockQuantity" label="Stock Quantity" type="number" min={0} max={MAX_STOCK} step={1} required />
                        <InputField control={control} name="lowStockThreshold" label="Low Stock Threshold" type="number" min={0} max={MAX_STOCK} step={1} required />
                    </div>
                </Section>

                <Section title="Variant Media">
                    <VariantMediaField form={form} disabled={busy} />
                </Section>
            </fieldset>

            <ButtonLoading
                type="submit"
                text={isEdit ? 'Save Changes' : 'Add Product Variant'}
                loading={busy}
                disabled={busy}
                className="cursor-pointer"
            />
        </form>
    )
}
