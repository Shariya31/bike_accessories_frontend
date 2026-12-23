'use client'

import React from 'react'
import { FiPlus, FiTrash2 } from 'react-icons/fi'
import { Button } from '@/components/ui/button'
import { FieldError } from '@/components/ui/field'
import { InputField } from '@/components/application/admin/ProductFields'
import { emptyAttribute } from '@/lib/variantFormUtils'

export default function VariantAttributeFields({ control, fieldArray, errors, disabled }) {
    const { fields, append, remove } = fieldArray
    const error = errors?.root ?? (errors?.message ? errors : null)

    return (
        <div className="space-y-3">
            {fields.map((item, index) => (
                <div key={item.id} className="grid sm:grid-cols-[1fr_1fr_auto] gap-3 items-start rounded-md border p-3">
                    <InputField
                        control={control}
                        name={`attributes.${index}.name`}
                        label="Attribute Name"
                        placeholder="Bulb type, color, size..."
                        maxLength={80}
                        required
                    />
                    <InputField
                        control={control}
                        name={`attributes.${index}.value`}
                        label="Attribute Value"
                        placeholder="H7, black, 4 litres..."
                        maxLength={300}
                        required
                    />
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="sm:mt-6 text-red-500"
                        aria-label={`Remove attribute ${index + 1}`}
                        disabled={disabled}
                        onClick={() => remove(index)}
                    >
                        <FiTrash2 />
                    </Button>
                </div>
            ))}
            {error && <FieldError errors={[error]} />}
            <Button type="button" variant="outline" disabled={disabled || fields.length >= 50} onClick={() => append(emptyAttribute())}>
                <FiPlus /> Add Attribute
            </Button>
            <p className="text-xs text-muted-foreground">
                Color and size are optional attributes, not mandatory fields. At least one attribute or specific vehicle fitment is required.
            </p>
        </div>
    )
}
