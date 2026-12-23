import { Avatar, AvatarImage } from "@/components/ui/avatar"
import { fitmentDetails, formatFitment, getDisplayAttributes } from './variantFormUtils'
import { Chip } from "@mui/material"
import dayjs from 'dayjs'

const currency = new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2,
})

const money = value => typeof value === 'number' && Number.isFinite(value) ? currency.format(value) : '—'
const empty = value => value === null || value === undefined || value === '' ? '—' : value


export const DT_CATEGORY_COLUMN = [
    {
        accessorKey: 'name',
        header: 'Category Name',
    },
    {
        accessorKey: 'slug',
        header: 'Slug',
    },
]

export const DT_PRODUCT_COLUMN = [
    { accessorKey: 'name', header: 'Product Name' },
    { accessorKey: 'slug', header: 'Slug' },
    { accessorKey: 'category', header: 'Category' },
    {
        accessorKey: 'brand', header: 'Brand',
        Cell: ({ cell }) => empty(cell.getValue()),
    },
    {
        accessorKey: 'partNumber', header: 'Part Number',
        Cell: ({ cell }) => empty(cell.getValue()),
    },
    {
        accessorKey: 'productType', header: 'Product Type',
        Cell: ({ cell }) => {
            const value = cell.getValue()
            return value === 'variable' ? 'Variable' : value === 'single' ? 'Single' : '—'
        },
    },
    {
        accessorKey: 'fitmentType', header: 'Fitment',
        Cell: ({ cell }) => {
            const value = cell.getValue()
            return value === 'vehicle-specific' ? 'Vehicle-specific' : value === 'universal' ? 'Universal' : '—'
        },
    },
    {
        accessorKey: 'sku', header: 'SKU',
        Cell: ({ cell, row }) => row.original.productType === 'variable' ? 'By variant' : empty(cell.getValue()),
    },
    {
        accessorKey: 'mrp', header: 'MRP',
        Cell: ({ cell }) => money(cell.getValue()),
    },
    {
        accessorKey: 'sellingPrice', header: 'Selling Price',
        Cell: ({ cell, row }) => (
            <div>
                <div>{money(cell.getValue())}</div>
                {row.original.productType === 'variable' && (
                    <span className="text-xs text-muted-foreground">Reference</span>
                )}
            </div>
        ),
    },
    {
        accessorKey: 'discountPercentage', header: 'Discount (%)',
        Cell: ({ cell }) => typeof cell.getValue() === 'number' ? `${cell.getValue()}%` : '—',
    },
    {
        accessorKey: 'stockQuantity', header: 'Stock',
        Cell: ({ cell, row }) => {
            if (row.original.productType === 'variable') return 'By variant'
            const quantity = cell.getValue()
            if (typeof quantity !== 'number') return '—'
            const threshold = row.original.lowStockThreshold ?? 5
            return (
                <div>
                    <p className="font-medium">{quantity}</p>
                    {quantity === 0 ? (
                        <span className="text-xs text-red-500">Out of stock</span>
                    ) : quantity <= threshold ? (
                        <span className="text-xs text-amber-600 dark:text-amber-400">Low stock</span>
                    ) : null}
                </div>
            )
        },
    },
    {
        accessorKey: 'lowStockThreshold', header: 'Low Stock Threshold',
        Cell: ({ cell, row }) => row.original.productType === 'variable' ? '—' : empty(cell.getValue()),
    },
]

export const DT_PRODUCT_VARIANT_COLUMN = [
    { accessorKey: 'product', header: 'Product Name' },
    { accessorKey: 'sku', header: 'SKU' },
    {
        accessorKey: 'attributes',
        header: 'Attributes',
        // The API supports attribute global search, but does not whitelist
        // array field sorting or column filters.
        enableColumnFilter: false,
        enableSorting: false,
        Cell: ({ row }) => {
            const attrs = getDisplayAttributes(row.original)
            return attrs.length ? (
                <div className="flex flex-wrap gap-1 max-w-72">
                    {attrs.map(({ name, value }) => (
                        <span key={name} className="inline-flex gap-1 rounded-md border px-2 py-1 text-xs whitespace-normal break-words">
                            <span className="text-muted-foreground capitalize">{name.replaceAll('-', ' ')}:</span>
                            <span className="font-medium">{value}</span>
                        </span>
                    ))}
                </div>
            ) : '—'
        },
    },
    {
        accessorKey: 'compatibility',
        header: 'Vehicle Fitment',
        enableColumnFilter: false,
        enableSorting: false,
        Cell: ({ cell }) => {
            const rows = cell.getValue() ?? []
            return rows.length ? (
                <div className="space-y-1 max-w-64">
                    {rows.slice(0, 2).map((fitment, index) => {
                        const details = fitmentDetails(fitment)
                        return (
                            <div key={index} className="text-sm whitespace-normal">
                                <div>{formatFitment(fitment)}</div>
                                {details && <div className="text-xs text-muted-foreground">{details}</div>}
                            </div>
                        )
                    })}
                    {rows.length > 2 && (
                        <details>
                            <summary className="cursor-pointer text-xs text-muted-foreground">+{rows.length - 2} more</summary>
                            <div className="mt-1 space-y-1">
                                {rows.slice(2).map((fitment, index) => (
                                    <div key={index} className="text-xs whitespace-normal">
                                        {formatFitment(fitment)}
                                        {fitmentDetails(fitment) && <div className="text-muted-foreground">{fitmentDetails(fitment)}</div>}
                                    </div>
                                ))}
                            </div>
                        </details>
                    )}
                </div>
            ) : <span className="text-muted-foreground">Inherited from parent</span>
        },
    },
    { accessorKey: 'mrp', header: 'MRP', Cell: ({ cell }) => money(cell.getValue()) },
    { accessorKey: 'sellingPrice', header: 'Selling Price', Cell: ({ cell }) => money(cell.getValue()) },
    {
        accessorKey: 'discountPercentage',
        header: 'Discount (%)',
        Cell: ({ cell }) => typeof cell.getValue() === 'number' ? `${cell.getValue()}%` : '—',
    },
    {
        accessorKey: 'stockQuantity',
        header: 'Stock',
        Cell: ({ cell, row }) => {
            const quantity = cell.getValue()
            if (typeof quantity !== 'number') return '—'
            const threshold = row.original.lowStockThreshold ?? 5
            return (
                <div>
                    <p className="font-medium">{quantity}</p>
                    {quantity === 0 ? (
                        <span className="text-xs text-red-500">Out of stock</span>
                    ) : quantity <= threshold ? (
                        <span className="text-xs text-amber-600 dark:text-amber-400">Low stock</span>
                    ) : null}
                </div>
            )
        },
    },
    {
        accessorKey: 'lowStockThreshold',
        header: 'Low Stock Threshold',
        Cell: ({ cell }) => empty(cell.getValue()),
    },
]

export const DT_COUPON_COLUMN = [
    {
        accessorKey: 'code',
        header: 'Code name',
    },

    {
        accessorKey: 'discountPercentage',
        header: 'Discount Percentage',
    },

    {
        accessorKey: 'minShoppingAmount',
        header: 'Min Shopping Amount',
    },

    {
        accessorKey: 'validity',
        header: 'Validity',
        Cell: ({ renderedCellValue }) => (
            new Date() > new Date(renderedCellValue) ? <Chip color='error' label={dayjs(renderedCellValue).format('DD/MM/YYYY')} /> : <Chip color='success' label={dayjs(renderedCellValue).format('DD/MM/YYYY')} />
        )
    },
]

export const DT_CUSTOMERS_COLUMN = [
    {
        accessorKey: 'avatar',
        header: 'Avatar',
        Cell: ({ renderedCellValue }) => (
            <Avatar>
                <AvatarImage src={renderedCellValue?.url} />
            </Avatar>
        )
    },

    {
        accessorKey: 'name',
        header: 'Name',
    },

    {
        accessorKey: 'email',
        header: 'Email',
    },

    {
        accessorKey: 'phone',
        header: 'Phone',
    },

    {
        accessorKey: 'address',
        header: 'Address',
    },

    {
        accessorKey: 'isEmailVerified',
        header: 'Is Verified',
        Cell: ({ renderedCellValue }) => (
            renderedCellValue ? <Chip color='success' label='Verified'/> : <Chip color="error" label='Not Verified'/>
        )
    },
]

export const DT_REVIEW_COLUMN = [

    {
        accessorKey: 'product',
        header: 'Product',
    },

    {
        accessorKey: 'user',
        header: 'User',
    },

    {
        accessorKey: 'title',
        header: 'Title',
    },

    {
        accessorKey: 'rating',
        header: 'Rating',
    },

    {
        accessorKey: 'review',
        header: 'Review',
    },

]