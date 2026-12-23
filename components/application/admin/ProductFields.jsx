'use client'

import React from 'react'
import { Controller } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { FiPlus, FiTrash2 } from 'react-icons/fi'
import { emptyFitment, emptySpecification } from '@/lib/productFormUtils'

export function InputField({ control, name, label, required = false, onValueChange, ...inputProps }) {
    const id = `product-${name.replaceAll('.', '-')}`
    return (
        <Controller
            control={control}
            name={name}
            render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={id}>
                        {label}{required && <span className="text-red-500"> *</span>}
                    </FieldLabel>
                    <Input
                        {...inputProps}
                        {...field}
                        id={id}
                        value={field.value ?? ''}
                        aria-invalid={fieldState.invalid}
                        onChange={event => {
                            field.onChange(event.target.value)
                            onValueChange?.(event.target.value)
                        }}
                    />
                    {fieldState.error && <FieldError errors={[fieldState.error]} />}
                </Field>
            )}
        />
    )
}

export function Section({ title, description, children, action }) {
    return (
        <section className="space-y-4 border-b pb-6 last:border-b-0">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h3 className="font-semibold text-base">{title}</h3>
                    {description && <p className="text-muted-foreground text-sm mt-1">{description}</p>}
                </div>
                {action}
            </div>
            {children}
        </section>
    )
}

const arrayError = error => error?.root ?? (error?.message ? error : null)

export function FitmentFields({ control, fieldArray, errors, disabled }) {
    const { fields, append, remove } = fieldArray
    const error = arrayError(errors)
    return (
        <div className="space-y-3">
            {fields.map((item, index) => (
                <div key={item.id} className="rounded-md border p-4 space-y-3 bg-muted/20">
                    <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-medium">Vehicle {index + 1}</h4>
                        <Button type="button" variant="ghost" size="sm" disabled={disabled} onClick={() => remove(index)}>
                            <FiTrash2 className="text-red-500" /> Remove
                        </Button>
                    </div>
                    <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
                        <InputField control={control} name={`compatibility.${index}.make`} required label="Vehicle Make" placeholder="Hyundai" maxLength={80} />
                        <InputField control={control} name={`compatibility.${index}.model`} required label="Vehicle Model" placeholder="i20" maxLength={100} />
                        <InputField control={control} name={`compatibility.${index}.generation`} label="Generation" placeholder="3rd Generation" maxLength={100} />
                        <InputField control={control} name={`compatibility.${index}.yearFrom`} required label="Year From" type="number" min={1886} max={2100} step={1} />
                        <InputField control={control} name={`compatibility.${index}.yearTo`} required label="Year To" type="number" min={1886} max={2100} step={1} />
                        <InputField control={control} name={`compatibility.${index}.trim`} label="Trim / Variant" placeholder="Sportz (optional)" maxLength={100} />
                        <InputField control={control} name={`compatibility.${index}.engine`} label="Engine" placeholder="1.2L petrol (optional)" maxLength={100} />
                    </div>
                </div>
            ))}
            {error && <FieldError errors={[error]} />}
            <Button
                type="button"
                variant="outline"
                disabled={disabled || fields.length >= 200}
                onClick={() => append(emptyFitment())}
            >
                <FiPlus /> Add Compatible Vehicle
            </Button>
            <p className="text-xs text-muted-foreground">
                Leave generation, trim or engine empty to match any of those within the selected make, model and year range.
            </p>
        </div>
    )
}

export function SpecificationFields({ control, fieldArray, errors, disabled }) {
    const { fields, append, remove } = fieldArray
    const error = arrayError(errors)
    return (
        <div className="space-y-3">
            {fields.map((item, index) => (
                <div key={item.id} className="grid sm:grid-cols-[1fr_1fr_auto] gap-3 items-start rounded-md border p-3">
                    <InputField
                        control={control}
                        name={`specifications.${index}.name`}
                        label="Name"
                        placeholder="Material"
                        maxLength={80}
                        required
                    />
                    <InputField
                        control={control}
                        name={`specifications.${index}.value`}
                        label="Value"
                        placeholder="PU leather"
                        maxLength={300}
                        required
                    />
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="sm:mt-6 text-red-500"
                        aria-label={`Remove specification ${index + 1}`}
                        disabled={disabled}
                        onClick={() => remove(index)}
                    >
                        <FiTrash2 />
                    </Button>
                </div>
            ))}
            {error && <FieldError errors={[error]} />}
            <Button
                type="button"
                variant="outline"
                disabled={disabled || fields.length >= 50}
                onClick={() => append(emptySpecification())}
            >
                <FiPlus /> Add Specification
            </Button>
        </div>
    )
}
