import { z } from 'zod'
import {
    MAX_STOCK,
    isValidPrice,
    toNumeric,
    normalizeAttributeName,
    getFitmentKey,
} from './productFormUtils.js'

const objectId = z.string().regex(/^[a-fA-F0-9]{24}$/, 'Select a valid record')
const text = (max, message) => z.string().trim().min(1, message).max(max)
const optionalText = max => z.string().trim().max(max)
const numeric = schema => z.preprocess(toNumeric, schema)
const money = numeric(z.number().refine(isValidPrice, 'Enter a valid price with up to two decimal places'))
const stock = numeric(z.number().int('Enter a whole number').min(0).max(MAX_STOCK))
const year = numeric(z.number().int('Enter a valid year').min(1886).max(2100))

const fitmentSchema = z.object({
    make: text(80, 'Vehicle make is required'),
    model: text(100, 'Vehicle model is required'),
    generation: optionalText(100),
    trim: optionalText(100),
    engine: optionalText(100),
    yearFrom: year,
    yearTo: year,
})

const specificationSchema = z.object({
    name: text(80, 'Specification name is required'),
    value: text(300, 'Specification value is required'),
})

const productFields = z.object({
    name: text(200, 'Product name is required'),
    slug: text(200, 'Slug is required')
        .transform(value => value.toLowerCase())
        .refine(value => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value), 'Use lowercase letters, numbers and single hyphens'),
    category: objectId,
    brand: optionalText(100),
    partNumber: optionalText(100),
    productType: z.enum(['single', 'variable']),
    sku: optionalText(100),
    mrp: money,
    sellingPrice: money,
    stockQuantity: stock,
    lowStockThreshold: stock,
    // Empty placeholder is accepted by the base schema so a useful error
    // message can be added in superRefine (instead of a generic enum error).
    fitmentType: z.enum(['', 'universal', 'vehicle-specific']),
    compatibility: z.array(fitmentSchema).max(200, 'Maximum 200 vehicle fitments'),
    specifications: z.array(specificationSchema).max(50, 'Maximum 50 specifications'),
    media: z.array(z.object({ _id: objectId })).min(1, 'Select at least one image').max(100, 'Maximum 100 media items'),
    description: text(40000, 'Description is required'),
})

const validateProduct = (values, ctx) => {
    const issue = (path, message) => ctx.addIssue({ code: 'custom', path, message })
    if (values.sellingPrice > values.mrp) {
        issue(['sellingPrice'], 'Selling price cannot exceed MRP')
    }
    if (values.productType === 'single' && !values.sku) {
        issue(['sku'], 'SKU is required for a single product')
    }
    if (values.productType === 'variable' && (values.sku || values.stockQuantity !== 0)) {
        issue(['productType'], 'Variable products manage SKU and stock through their variants')
    }

    if (!values.fitmentType) issue(['fitmentType'], 'Select a fitment type')
    if (values.fitmentType === 'universal' && values.compatibility.length) {
        issue(['compatibility'], 'Universal products must have no vehicle fitments')
    }
    if (values.fitmentType === 'vehicle-specific' && !values.compatibility.length) {
        issue(['compatibility'], 'Add at least one compatible vehicle')
    }

    const fitments = new Set()
    values.compatibility.forEach((row, index) => {
        if (row.yearFrom > row.yearTo) issue(['compatibility', index, 'yearTo'], 'End year cannot be before start year')
        const key = getFitmentKey(row)
        if (fitments.has(key)) issue(['compatibility', index, 'model'], 'This vehicle fitment is already added')
        fitments.add(key)
    })

    const specs = new Set()
    values.specifications.forEach((row, index) => {
        const key = normalizeAttributeName(row.name)
        if (specs.has(key)) issue(['specifications', index, 'name'], 'Specification name already exists')
        specs.add(key)
    })

    if (new Set(values.media.map(item => item._id.toLowerCase())).size !== values.media.length) {
        issue(['media'], 'Duplicate media item')
    }

    // CKEditor may represent a visually empty description as HTML.
    if (!values.description.replace(/<[^>]*>/g, '').replace(/&nbsp;|&#160;/gi, ' ').trim()) {
        issue(['description'], 'Enter a product description')
    }
}

export const createProductFormSchema = productFields.superRefine(validateProduct)
export const editProductFormSchema = productFields.extend({ _id: objectId }).superRefine(validateProduct)
