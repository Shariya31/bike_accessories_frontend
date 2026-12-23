'use client'

import React from 'react'
import { Controller, useWatch } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { getFitmentKey } from '@/lib/productFormUtils'
import { fitmentDetails, formatFitment, toFitment } from '@/lib/variantFormUtils'

const selectClass = 'h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60'

export default function VariantFitmentFields({ parent, form, disabled }) {
    const { control, setValue, getValues, clearErrors } = form
    const mode = useWatch({ control, name: 'fitmentMode' })
    const parentFitments = (parent.compatibility ?? []).map(toFitment)
    const allowedKeys = new Set(parentFitments.map(getFitmentKey))

    const changeMode = (value, field) => {
        field.onChange(value)
        if (value === 'inherit') setValue('compatibility', [], { shouldDirty: true, shouldValidate: false })
        clearErrors(['compatibility', 'attributes', 'fitmentMode'])
    }

    return (
        <div className="space-y-4">
            <Controller
                control={control}
                name="fitmentMode"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="variant-fitment-mode">Fitment</FieldLabel>
                        <select
                            {...field}
                            id="variant-fitment-mode"
                            className={selectClass}
                            disabled={disabled}
                            aria-invalid={fieldState.invalid}
                            onChange={event => changeMode(event.target.value, field)}
                        >
                            <option value="inherit">Inherit Parent Fitment</option>
                            <option value="specific" disabled={parent.fitmentType !== 'vehicle-specific' || !parentFitments.length}>
                                Select Specific Vehicles
                            </option>
                        </select>
                        {fieldState.error && <FieldError errors={[fieldState.error]} />}
                    </Field>
                )}
            />

            {mode === 'inherit' && (
                <div className="rounded-md border bg-muted/20 p-3 text-sm">
                    {parent.fitmentType === 'universal'
                        ? 'This variant inherits universal compatibility.'
                        : `This variant inherits all ${parentFitments.length} vehicle fitment records from its parent.`}
                </div>
            )}

            <Controller
                control={control}
                name="compatibility"
                render={({ field, fieldState }) => {
                    const selected = field.value ?? []
                    const selectedKeys = new Set(selected.map(getFitmentKey))
                    const invalidRows = selected.some(row => !allowedKeys.has(getFitmentKey(row)))
                    const error = fieldState.error?.root ?? (fieldState.error?.message ? fieldState.error : null)

                    const toggle = (row, checked) => {
                        const key = getFitmentKey(row)
                        const current = getValues('compatibility') ?? []
                        const next = checked
                            ? [...current.filter(item => getFitmentKey(item) !== key), toFitment(row)]
                            : current.filter(item => getFitmentKey(item) !== key)
                        field.onChange(next)
                        clearErrors(['compatibility', 'attributes'])
                    }

                    return (
                        <Field data-invalid={fieldState.invalid}>
                            {mode === 'specific' && (
                                <div className="space-y-3">
                                    <p className="text-sm text-muted-foreground">
                                        Select exact fitment rows from the parent product. You cannot add a different vehicle or change its year range here.
                                    </p>
                                    <div className="max-h-80 overflow-y-auto rounded-md border divide-y">
                                        {parentFitments.map(row => {
                                            const key = getFitmentKey(row)
                                            const details = fitmentDetails(row)
                                            return (
                                                <label key={key} className="flex items-start gap-3 p-3 cursor-pointer hover:bg-muted/30">
                                                    <input
                                                        type="checkbox"
                                                        className="mt-1 size-4 accent-primary"
                                                        checked={selectedKeys.has(key)}
                                                        disabled={disabled}
                                                        onChange={event => toggle(row, event.target.checked)}
                                                    />
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-medium">{formatFitment(row)}</p>
                                                        {details && <p className="text-xs text-muted-foreground">{details}</p>}
                                                    </div>
                                                </label>
                                            )
                                        })}
                                        {!parentFitments.length && <p className="p-3 text-sm text-muted-foreground">No parent vehicle fitments available.</p>}
                                    </div>
                                    <div className="flex flex-wrap gap-2 items-center">
                                        <span className="text-xs text-muted-foreground">{selected.length} selected</span>
                                        <Button type="button" size="sm" variant="outline" disabled={disabled || !parentFitments.length} onClick={() => { field.onChange(parentFitments); clearErrors(['compatibility', 'attributes']) }}>
                                            Select All
                                        </Button>
                                        <Button type="button" size="sm" variant="outline" disabled={disabled || !selected.length} onClick={() => field.onChange([])}>
                                            Clear Selection
                                        </Button>
                                    </div>
                                    {invalidRows && (
                                        <div className="rounded-md border p-3 space-y-2">
                                            <p className="text-sm text-red-500">Some saved fitments are no longer available on the parent.</p>
                                            <Button type="button" size="sm" variant="outline" disabled={disabled} onClick={() => field.onChange(selected.filter(row => allowedKeys.has(getFitmentKey(row))))}>
                                                Remove Unavailable Fitments
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            )}
                            {error && <FieldError errors={[error]} />}
                        </Field>
                    )
                }}
            />
        </div>
    )
}
