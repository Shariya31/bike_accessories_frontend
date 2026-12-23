'use client'

import React, { useMemo, useState } from 'react'
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import slugify from 'slugify'
import { decodeHTML } from 'entities'
import Image from 'next/image'
import { FiPlus, FiX } from 'react-icons/fi'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import ButtonLoading from '@/components/application/ButtonLoading'
import Select from '@/components/application/Select/Select'
import Editor from '@/components/application/admin/Editor'
import MediaModal from '@/components/application/admin/MediaModal'
import { useGetCategory } from '@/hooks/category/useGetCategory'
import { showToast } from '@/lib/showToast'
import { createProductFormSchema, editProductFormSchema } from '@/lib/productFormSchema'
import {
    buildProductPayload,
    emptyFitment,
    getDiscountPreview,
    MAX_PRICE,
    MAX_STOCK,
} from '@/lib/productFormUtils'
import { FitmentFields, InputField, Section, SpecificationFields } from './ProductFields'

function getDefaults(product) {
    if (!product) {
        return {
            name: '', slug: '', category: '', brand: '', partNumber: '',
            productType: 'single', sku: '', mrp: '', sellingPrice: '',
            stockQuantity: 0, lowStockThreshold: 5,
            fitmentType: '', compatibility: [], specifications: [],
            description: '', media: [],
        }
    }

    return {
        _id: product._id,
        name: product.name ?? '',
        slug: product.slug ?? '',
        category: product.category?._id ?? product.category ?? '',
        brand: product.brand ?? '',
        partNumber: product.partNumber ?? '',
        productType: product.productType,
        sku: product.sku ?? '',
        mrp: product.mrp ?? '',
        sellingPrice: product.sellingPrice ?? '',
        stockQuantity: product.stockQuantity ?? 0,
        lowStockThreshold: product.lowStockThreshold ?? 5,
        fitmentType: product.fitmentType ?? '',
        compatibility: (product.compatibility ?? []).map(row => ({
            make: row.make ?? '',
            model: row.model ?? '',
            generation: row.generation ?? '',
            trim: row.trim ?? '',
            engine: row.engine ?? '',
            yearFrom: row.yearFrom ?? '',
            yearTo: row.yearTo ?? '',
        })),
        specifications: (product.specifications ?? []).map(row => ({
            name: row.name ?? '',
            value: row.value ?? '',
        })),
        // The upgraded backend stores entity-encoded descriptions.
        // Decode once for the editor and submit raw editor content.
        // Legacy raw HTML is left as-is (migration does not rewrite descriptions).
        description: typeof product.description === 'string'
            ? (/<[a-z!/][^>]*>/i.test(product.description) ? product.description : decodeHTML(product.description))
            : '',
        media: (product.media ?? []).filter(Boolean).map(item => ({
            _id: typeof item === 'string' ? item : item._id,
            url: typeof item === 'string' ? '' : (item.secure_url ?? item.url ?? ''),
            alt: typeof item === 'string' ? '' : (item.alt ?? ''),
        })),
    }
}

const selectClass = 'h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60'

export default function ProductForm({ product, onSave, pending = false }) {
    const isEdit = Boolean(product)
    const [open, setOpen] = useState(false)
    const [defaults] = useState(() => getDefaults(product))

    const form = useForm({
        resolver: zodResolver(isEdit ? editProductFormSchema : createProductFormSchema),
        defaultValues: defaults,
        shouldUnregister: false,
    })

    const { control, getValues, setValue, getFieldState, clearErrors, formState } = form
    const { errors, isSubmitting } = formState
    const busy = pending || isSubmitting

    const compatibilityArray = useFieldArray({ control, name: 'compatibility' })
    const specificationsArray = useFieldArray({ control, name: 'specifications' })

    const [productType, fitmentType, mrp, sellingPrice, currentCategory] = useWatch({
        control, name: ['productType', 'fitmentType', 'mrp', 'sellingPrice', 'category'],
    })
    const isVariable = productType === 'variable'
    const discount = getDiscountPreview(mrp, sellingPrice)

    const {
        data: categoryList,
        isLoading: categoryLoading,
        isError: categoryError,
        hasNextPage,
        fetchNextPage,
        isFetchingNextPage,
        isFetchNextPageError,
    } = useGetCategory({ limit: 100, deleteType: 'SD' })

    const categoryOptions = useMemo(() => {
        const options = new Map()
        for (const page of categoryList?.pages ?? []) {
            if (page.success && Array.isArray(page.data)) {
                page.data.forEach(cat => options.set(cat._id, { label: cat.name, value: cat._id }))
            }
        }
        // A saved category might be in a later page. Preserve it during edit.
        if (isEdit && currentCategory && !options.has(currentCategory)) {
            options.set(currentCategory, {
                value: currentCategory,
                label: product.category?.name ?? 'Current category (not in loaded results)',
            })
        }
        return [...options.values()]
    }, [categoryList, currentCategory, isEdit, product?.category])

    const updateName = name => {
        // Preserve existing product URLs on edit; auto-generate on create
        // only while the admin has not manually typed a slug.
        if (!isEdit && !getFieldState('slug').isDirty) {
            const slug = slugify(name, { lower: true, strict: true, trim: true })
                .replace(/-+/g, '-').replace(/^-|-$/g, '')
            setValue('slug', slug, { shouldValidate: getFieldState('slug').invalid })
        }
    }

    const changeProductType = (value, onChange) => {
        onChange(value)
        if (value === 'variable') {
            setValue('sku', '', { shouldDirty: true })
            setValue('stockQuantity', 0, { shouldDirty: true })
            setValue('lowStockThreshold', 5, { shouldDirty: true })
            clearErrors(['sku', 'stockQuantity', 'lowStockThreshold'])
        }
    }

    const changeFitmentType = (value, onChange) => {
        onChange(value)
        if (value !== 'vehicle-specific') {
            compatibilityArray.replace([])
        } else if (!getValues('compatibility').length) {
            compatibilityArray.append(emptyFitment())
        }
        clearErrors('compatibility')
    }

    const onSubmit = async values => {
        try {
            await onSave(buildProductPayload(values))
            // The page navigates away only after the mutation succeeds.
        } catch (error) {
            showToast('error', error?.response?.data?.message || error.message || 'Unable to save product')
        }
    }

    if (categoryLoading) return <p className="py-6 text-sm text-muted-foreground">Loading categories...</p>
    if (categoryError && !categoryList?.pages?.length) {
        return <p className="py-6 text-sm text-red-500">Error loading categories. Refresh and try again.</p>
    }

    return (
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="mt-5 space-y-6">
            <fieldset disabled={busy} className="space-y-6 min-w-0">
                <Section title="Product Details">
                    <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                        <InputField control={control} name="name" label="Product Name" placeholder="7D Premium Floor Mats" maxLength={200} required onValueChange={updateName} />
                        <InputField control={control} name="slug" label="Slug" placeholder="7d-premium-floor-mats" maxLength={200} required />
                        <Controller
                            name="category"
                            control={control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel>Category <span className="text-red-500">*</span></FieldLabel>
                                    <Select options={categoryOptions} selected={field.value} setSelected={field.onChange} isMulti={false} />
                                    {fieldState.error && <FieldError errors={[fieldState.error]} />}
                                    {isFetchNextPageError && <p className="text-xs text-red-500">Unable to load more categories. Try again.</p>}
                                    {hasNextPage && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            disabled={busy || isFetchingNextPage}
                                            onClick={() => fetchNextPage()}
                                        >
                                            {isFetchingNextPage ? 'Loading...' : 'Load More Categories'}
                                        </Button>
                                    )}
                                </Field>
                            )}
                        />
                        <InputField control={control} name="brand" label="Accessory Brand" placeholder="Manufacturer name" maxLength={100} />
                        <InputField control={control} name="partNumber" label="Part Number" placeholder="OEM / supplier part number" maxLength={100} />
                        <Controller
                            name="productType"
                            control={control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="product-type">Product Type <span className="text-red-500">*</span></FieldLabel>
                                    <select
                                        {...field}
                                        id="product-type"
                                        className={selectClass}
                                        disabled={busy || isEdit}
                                        aria-invalid={fieldState.invalid}
                                        onChange={event => changeProductType(event.target.value, field.onChange)}
                                    >
                                        <option value="single">Single Product</option>
                                        <option value="variable">Variable Product</option>
                                    </select>
                                    {isEdit && <p className="text-xs text-muted-foreground">Product type cannot be changed after creation.</p>}
                                    {fieldState.error && <FieldError errors={[fieldState.error]} />}
                                </Field>
                            )}
                        />
                    </div>
                </Section>

                <Section
                    title="Pricing & Inventory"
                    description={isVariable ? 'Parent prices are for display only. Actual price, SKU and stock are managed through product variants.' : undefined}
                >
                    <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                        <InputField control={control} name="mrp" label={isVariable ? 'Reference MRP (₹)' : 'MRP (₹)'} type="number" min={0} max={MAX_PRICE} step="0.01" placeholder="0.00" required />
                        <InputField control={control} name="sellingPrice" label={isVariable ? 'Reference Selling Price (₹)' : 'Selling Price (₹)'} type="number" min={0} max={MAX_PRICE} step="0.01" placeholder="0.00" required />
                        <Field>
                            <FieldLabel htmlFor="product-discount">Discount Percentage</FieldLabel>
                            <Input id="product-discount" value={discount === null ? '' : `${discount}%`} placeholder="Calculated automatically" readOnly />
                        </Field>
                        {!isVariable && (
                            <>
                                <InputField control={control} name="sku" label="SKU" placeholder="WW-MAT-001" maxLength={100} required />
                                <InputField control={control} name="stockQuantity" label="Stock Quantity" type="number" min={0} max={MAX_STOCK} step={1} required />
                                <InputField control={control} name="lowStockThreshold" label="Low Stock Threshold" type="number" min={0} max={MAX_STOCK} step={1} required />
                            </>
                        )}
                    </div>
                </Section>

                <Section title="Vehicle Compatibility">
                    <div className="max-w-sm">
                        <Controller
                            name="fitmentType"
                            control={control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="product-fitment">Fitment Type <span className="text-red-500">*</span></FieldLabel>
                                    <select
                                        {...field}
                                        id="product-fitment"
                                        className={selectClass}
                                        aria-invalid={fieldState.invalid}
                                        onChange={event => changeFitmentType(event.target.value, field.onChange)}
                                    >
                                        <option value="" disabled>Select Fitment Type</option>
                                        <option value="universal">Universal</option>
                                        <option value="vehicle-specific">Vehicle Specific</option>
                                    </select>
                                    {fieldState.error && <FieldError errors={[fieldState.error]} />}
                                </Field>
                            )}
                        />
                    </div>
                    {fitmentType === 'vehicle-specific' && (
                        <>
                            {isEdit && isVariable && (
                                <p className="text-xs text-muted-foreground">
                                    Fitments used by existing variants must be removed from those variants before removing them here.
                                </p>
                            )}
                            <FitmentFields control={control} fieldArray={compatibilityArray} errors={errors.compatibility} disabled={busy} />
                        </>
                    )}
                    {fitmentType === 'universal' && <p className="text-sm text-muted-foreground">No vehicle-specific fitment records are required.</p>}
                </Section>

                <Section title="Specifications">
                    <SpecificationFields control={control} fieldArray={specificationsArray} errors={errors.specifications} disabled={busy} />
                </Section>

                <Section title="Description">
                    <Controller
                        name="description"
                        control={control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel>Description <span className="text-red-500">*</span></FieldLabel>
                                <Editor
                                    initialData={defaults.description}
                                    onChange={(_event, editor) => field.onChange(editor.getData())}
                                />
                                {fieldState.error && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                </Section>

                <Section title="Product Media">
                    <Controller
                        name="media"
                        control={control}
                        render={({ field, fieldState }) => {
                            const selectedMedia = field.value ?? []
                            const setSelectedMedia = next =>
                                field.onChange(typeof next === 'function' ? next(getValues('media')) : next)
                            return (
                                <Field data-invalid={fieldState.invalid}>
                                    <div className="border border-dashed rounded-md p-5 space-y-4">
                                        <MediaModal
                                            open={open}
                                            setOpen={setOpen}
                                            selectedMedia={selectedMedia}
                                            setSelectedMedia={setSelectedMedia}
                                            isMultiple={true}
                                        />
                                        {!!selectedMedia.length && (
                                            <div className="flex flex-wrap gap-3">
                                                {selectedMedia.map((media, index) => (
                                                    <div key={media._id} className="relative w-24 h-24 rounded border bg-muted overflow-hidden">
                                                        {media.url || media.secure_url ? (
                                                            <Image
                                                                src={media.url || media.secure_url}
                                                                alt={media.alt || 'Product media'}
                                                                width={96}
                                                                height={96}
                                                                className="size-full object-cover"
                                                            />
                                                        ) : <div className="grid h-full place-items-center text-xs text-muted-foreground">Media</div>}
                                                        <Button
                                                            type="button"
                                                            size="icon"
                                                            variant="secondary"
                                                            className="absolute right-1 top-1 size-6"
                                                            aria-label={`Remove media ${index + 1}`}
                                                            onClick={() => setSelectedMedia(current => current.filter((_, i) => i !== index))}
                                                        >
                                                            <FiX />
                                                        </Button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                        <Button type="button" variant="outline" onClick={() => setOpen(true)}>
                                            <FiPlus /> Select Media
                                        </Button>
                                        <p className="text-xs text-muted-foreground">{selectedMedia.length} selected · at least one required</p>
                                    </div>
                                    {fieldState.error && <FieldError errors={[fieldState.error.root ?? (fieldState.error.message ? fieldState.error : { message: 'Select valid, unique media items' })]} />}
                                </Field>
                            )
                        }}
                    />
                </Section>
            </fieldset>
            <ButtonLoading
                type="submit"
                text={isEdit ? 'Save Changes' : 'Add Product'}
                loading={busy}
                disabled={busy}
                className="cursor-pointer"
            />
        </form>
    )
}
