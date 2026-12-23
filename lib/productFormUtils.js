export const MAX_STOCK = 100000000
export const MAX_PRICE = 100000000

export const emptyFitment = () => ({
    make: '',
    model: '',
    generation: '',
    trim: '',
    engine: '',
    yearFrom: '',
    yearTo: '',
})

export const emptySpecification = () => ({ name: '', value: '' })

export const normalizeAttributeName = value =>
    value.trim().toLowerCase().replace(/[\s_]+/g, '-')

export const toNumeric = value =>
    typeof value === 'string' && /^\d+(?:\.\d+)?$/.test(value.trim())
        ? Number(value)
        : value

export const isValidPrice = value =>
    Number.isFinite(value) &&
    value >= 0 &&
    value <= MAX_PRICE &&
    Math.abs(value * 100 - Math.round(value * 100)) < 0.00001

export const getDiscountPreview = (mrp, sellingPrice) => {
    const original = toNumeric(mrp)
    const selling = toNumeric(sellingPrice)
    if (!isValidPrice(original) || !isValidPrice(selling) || selling > original) return null
    return original > 0 ? Math.round(((original - selling) / original) * 10000) / 100 : 0
}

export const getFitmentKey = fitment =>
    JSON.stringify([
        ...['make', 'model', 'generation', 'trim', 'engine'].map(
            key => (fitment[key] ?? '').trim().toLowerCase()
        ),
        fitment.yearFrom,
        fitment.yearTo,
    ])

// A variable parent's stock is never its inventory. Keep the backend payload
// explicit and do not include the read-only discount preview.
export function buildProductPayload(values) {
    return {
        ...(values._id ? { _id: values._id } : {}),
        name: values.name,
        slug: values.slug,
        category: values.category,
        brand: values.brand,
        partNumber: values.partNumber,
        productType: values.productType,
        sku: values.productType === 'single' ? values.sku.trim().toUpperCase() : null,
        stockQuantity: values.productType === 'single' ? values.stockQuantity : 0,
        lowStockThreshold: values.lowStockThreshold,
        mrp: values.mrp,
        sellingPrice: values.sellingPrice,
        fitmentType: values.fitmentType,
        compatibility: values.fitmentType === 'vehicle-specific'
            ? values.compatibility.map(row => ({
                make: row.make,
                model: row.model,
                generation: row.generation,
                trim: row.trim,
                engine: row.engine,
                yearFrom: row.yearFrom,
                yearTo: row.yearTo,
            }))
            : [],
        specifications: values.specifications.map(({ name, value }) => ({
            name: normalizeAttributeName(name), value,
        })),
        description: values.description,
        media: values.media.map(item => item._id),
    }
}
