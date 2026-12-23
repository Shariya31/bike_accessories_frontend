import { getFitmentKey, normalizeAttributeName } from './productFormUtils.js'

export const emptyAttribute = () => ({ name: '', value: '' })

// Keep exactly the fields accepted by the backend (no React Hook Form IDs).
export const toFitment = row => ({
    make: row.make ?? '',
    model: row.model ?? '',
    generation: row.generation ?? '',
    trim: row.trim ?? '',
    engine: row.engine ?? '',
    yearFrom: row.yearFrom,
    yearTo: row.yearTo,
})

export const getParentId = value => typeof value === 'string' ? value : value?._id ?? ''

export const isParentFitmentSubset = (compatibility, parent) => {
    if (!compatibility.length) return true
    if (parent?.fitmentType !== 'vehicle-specific') return false
    const allowed = new Set((parent.compatibility ?? []).map(getFitmentKey))
    return compatibility.every(row => allowed.has(getFitmentKey(row)))
}

export function getVariantDefaults(parent, variant) {
    const attributes = Array.isArray(variant?.attributes)
        ? variant.attributes.map(({ name, value }) => ({ name: name ?? '', value: value ?? '' }))
        : [
            ...(variant?.color ? [{ name: 'color', value: variant.color }] : []),
            ...(variant?.size ? [{ name: 'size', value: variant.size }] : []),
        ]

    const compatibility = (variant?.compatibility ?? []).map(toFitment)

    return {
        ...(variant ? { _id: variant._id } : {}),
        product: parent._id,
        sku: variant?.sku ?? '',
        attributes,
        fitmentMode: compatibility.length ? 'specific' : 'inherit',
        compatibility,
        mrp: variant?.mrp ?? '',
        sellingPrice: variant?.sellingPrice ?? '',
        stockQuantity: variant?.stockQuantity ?? 0,
        lowStockThreshold: variant?.lowStockThreshold ?? 5,
        media: (variant?.media ?? []).filter(Boolean).map(item => ({
            _id: typeof item === 'string' ? item : item._id,
            url: typeof item === 'string' ? '' : item.secure_url ?? item.url ?? '',
            alt: typeof item === 'string' ? '' : item.alt ?? '',
        })),
    }
}

export function buildVariantPayload(values) {
    return {
        ...(values._id ? { _id: values._id } : {}),
        product: values.product,
        sku: values.sku.trim().toUpperCase(),
        attributes: values.attributes.map(({ name, value }) => ({
            name: normalizeAttributeName(name),
            value: value.trim(),
        })),
        compatibility: values.fitmentMode === 'specific' ? values.compatibility.map(toFitment) : [],
        mrp: values.mrp,
        sellingPrice: values.sellingPrice,
        stockQuantity: values.stockQuantity,
        lowStockThreshold: values.lowStockThreshold,
        media: values.media.map(item => item._id),
    }
}

export function getVariableProductOptions(pages = []) {
    const options = new Map()
    for (const page of pages) {
        if (!page?.success || !Array.isArray(page.data)) continue
        for (const product of page.data) {
            if (product.productType !== 'variable' || product.deletedAt != null) continue
            if (!product._id) continue
            options.set(product._id, {
                value: product._id,
                label: product.slug ? `${product.name} — ${product.slug}` : product.name,
            })
        }
    }
    return [...options.values()]
}

export function formatFitment(row) {
    return `${row.make} ${row.model} · ${row.yearFrom}–${row.yearTo}`
}

export function fitmentDetails(row) {
    return [row.generation, row.trim, row.engine].filter(Boolean).join(' · ')
}

// A modern attributes array is authoritative. Legacy color/size is only a fallback.
export function getDisplayAttributes(variant) {
    return Array.isArray(variant.attributes) ? variant.attributes : [
        ...(variant.color ? [{ name: 'color', value: variant.color }] : []),
        ...(variant.size ? [{ name: 'size', value: variant.size }] : []),
    ]
}
