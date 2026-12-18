'use client'
import { QUERY_KEYS } from '@/api/queryKeys'
import BreadCrumb from '@/components/application/admin/BreadCrumb'
import DataTableWrapper from '@/components/application/admin/DataTableWrapper'
import DeleteAction from '@/components/application/admin/DeleteAction'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { DT_CATEGORY_COLUMN, DT_COUPON_COLUMN, DT_CUSTOMERS_COLUMN, DT_PRODUCT_COLUMN, DT_PRODUCT_VARIANT_COLUMN, DT_REVIEW_COLUMN } from '@/lib/column'
import { columnConfig } from '@/lib/helperFunction'
import { ADMIN_DASHBOARD, ADMIN_TRASH } from '@/routes/AdminPannelRoute'
import { useSearchParams } from 'next/navigation'
import React, { useCallback, useMemo } from 'react'


const breadcrumbData = [
  {
    href: ADMIN_DASHBOARD, label: 'Home',
  },
  {
    href: ADMIN_TRASH, label: 'Trash',
  }
]

const TRASH_CONFIG = {
  category: {
    title: 'Category Trash',
    columns: DT_CATEGORY_COLUMN,
    queryKey: QUERY_KEYS.CATEGORY,
    fetchUrl: '/api/v1/category',
    exportUrl: '/api/v1/category/export',
    deleteUrl: '/api/v1/category'
  },
  product: {
    title: 'Product Trash',
    columns: DT_PRODUCT_COLUMN,
    queryKey: QUERY_KEYS.PRODUCTS,
    fetchUrl: '/api/v1/product',
    exportUrl: '/api/v1/product/export',
    deleteUrl: '/api/v1/product'
  },
  product_variant: {
    title: 'Product Variant Trash',
    columns: DT_PRODUCT_VARIANT_COLUMN,
    queryKey: QUERY_KEYS.PRODUCT_VARIANTS,
    fetchUrl: '/api/v1/product-variant',
    exportUrl: '/api/v1/product-variant/export',
    deleteUrl: '/api/v1/product-variant'
  },
  coupon: {
    title: 'Coupon Trash',
    columns: DT_COUPON_COLUMN,
    queryKey: QUERY_KEYS.COUPON,
    fetchUrl: '/api/v1/coupon',
    exportUrl: '/api/v1/coupon/export',
    deleteUrl: '/api/v1/coupon'
  },
  customers: {
    title: 'Customers Trash',
    columns: DT_CUSTOMERS_COLUMN,
    queryKey: QUERY_KEYS.CUSTOMER,
    fetchUrl: '/api/v1/customers',
    exportUrl: '/api/v1/customers/export',
    deleteUrl: '/api/v1/customers'
  },
  review: {
    title: 'Reviews Trash',
    columns: DT_REVIEW_COLUMN,
    queryKey: QUERY_KEYS.CUSTOMER,
    fetchUrl: '/api/v1/reviews',
    exportUrl: '/api/v1/reviews/export',
    deleteUrl: '/api/v1/reviews'
  },
}
const Trash = () => {
  const searchParams = useSearchParams()

  const trashof = searchParams.get('trashof')

  const config = TRASH_CONFIG[trashof]

  const columns = useMemo(() => {
    return columnConfig(config.columns, false, false, true)
  }, [])

  const action = useCallback((row, deleteType, handleDelete) => {
    return [<DeleteAction key='delete' handleDelete={handleDelete} row={row} deleteType={deleteType} />]
  }, [])

  return (
    <div>
      <BreadCrumb breadcrumbData={breadcrumbData} />
      <Card className='py-0 rounded shadow-sm gap-0'>
        <CardHeader className='pt-3 px-3 border-b [.border-b]:pb-2'>
          <div className='flex justify-between items-center'>

            <h4 className='text-semibold text-xl'>{config.title}</h4>

          </div>
        </CardHeader>
        <CardContent className='px-0'>
          <DataTableWrapper
            // queryKey={[...QUERY_KEYS[trashof.toUpperCase()], 'PD']}
            queryKey={[...config.queryKey, 'PD']}
            fetchUrl={config.fetchUrl}
            initialPageSize={10}
            columnsConfig={columns}
            exportEndpoint={config.exportUrl}
            deleteEndpoint={config.deleteUrl}
            deleteType="PD"
            createAction={action}
          />
        </CardContent>
      </Card>
    </div>
  )
}

export default Trash
