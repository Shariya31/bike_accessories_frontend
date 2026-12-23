import { z } from 'zod'
import { MAX_STOCK, getFitmentKey, isValidPrice, normalizeAttributeName, toNumeric } from './productFormUtils.js'
import { isParentFitmentSubset } from './variantFormUtils.js'

const objectId = z.string().regex(/^[a-fA-F0-9]{24}$/, 'Select a valid record')
const text = (max, message) => z.string().trim().min(1, message).max(max)
const optionalText = max => z.string().trim().max(max)
const numeric = schema => z.preprocess(toNumeric, schema)
const money = numeric(z.number().refine(isValidPrice, 'Enter a valid price with up to two decimal places'))
const stock = numeric(z.number().int('Enter a whole number').min(0).max(MAX_STOCK))
const year = numeric(z.number().int().min(1886).max(2100))

const attribute = z.object({
    name: text(80, 'Attribute name is required'),
    value: text(300, 'Attribute value is required'),
})
const fitment = z.object({
    make: text(80, 'Vehicle make is required'),
    model: text(100, 'Vehicle model is required'),
    generation: optionalText(100),
    trim: optionalText(100),
    engine: optionalText(100),
    yearFrom: year,
    yearTo: year,
})

const fields = z.object({
    product: objectId,
    sku: text(100, 'SKU is required'),
    attributes: z.array(attribute).max(50, 'Maximum 50 attributes'),
    // UI-only mode; the backend interprets an empty compatibility array as inherit.
    fitmentMode: z.enum(['inherit', 'specific']),
    compatibility: z.array(fitment).max(200, 'Maximum 200 fitments'),
    mrp: money,
    sellingPrice: money,
    stockQuantity: stock,
    lowStockThreshold: stock,
    media: z.array(z.object({ _id: objectId })).min(1, 'Select at least one media item').max(100, 'Maximum 100 media items'),
})

export function makeVariantFormSchema(parent, isEdit = false) {
    const schema = isEdit ? fields.extend({ _id: objectId }) : fields

    return schema.superRefine((values, ctx) => {
        const issue = (path, message) => ctx.addIssue({ code: 'custom', path, message })

        if (parent?.productType !== 'variable' || parent.deletedAt != null || String(parent._id).toLowerCase() !== values.product.toLowerCase()) {
            issue(['product'], 'Select an active variable product')
        }

        if (values.sellingPrice > values.mrp) issue(['sellingPrice'], 'Selling price cannot exceed MRP')

        if (values.fitmentMode === 'inherit' && values.compatibility.length) {
            issue(['compatibility'], 'Inherited fitment must have no selected vehicle rows')
        }

        if (values.fitmentMode === 'specific' && !values.compatibility.length) {
            issue(['compatibility'], 'Select at least one vehicle from the parent product')
        }

        if (values.fitmentMode === 'specific' && parent?.fitmentType !== 'vehicle-specific') {
            issue(['fitmentMode'], 'Universal products do not support specific vehicle fitments')
        }

        if (!isParentFitmentSubset(values.compatibility, parent)) {
            issue(['compatibility'], 'Choose only existing fitment rows from the parent product')
        }

        if (!values.attributes.length && !values.compatibility.length) {
            issue(['attributes'], 'Add at least one attribute or choose a specific vehicle fitment')
        }

        const keys = new Set()
        values.attributes.forEach((row, index) => {
            const name = normalizeAttributeName(row.name)
            if (keys.has(name)) issue(['attributes', index, 'name'], 'Attribute name already exists')
            keys.add(name)
        })

        const selectedVehicles = new Set()
        values.compatibility.forEach(row => {
            const key = getFitmentKey(row)
            if (row.yearFrom > row.yearTo || selectedVehicles.has(key)) {
                issue(['compatibility'], 'Invalid or duplicate vehicle fitment')
            }
            selectedVehicles.add(key)
        })

        if (new Set(values.media.map(item => item._id.toLowerCase())).size !== values.media.length) {
            issue(['media'], 'Duplicate media item')
        }
    })
}
