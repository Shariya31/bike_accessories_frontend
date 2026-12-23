'use client'

import React, { useState } from 'react'
import { Controller } from 'react-hook-form'
import Image from 'next/image'
import { FiPlus, FiX } from 'react-icons/fi'
import { Button } from '@/components/ui/button'
import { Field, FieldError } from '@/components/ui/field'
import MediaModal from '@/components/application/admin/MediaModal'

export default function VariantMediaField({ form, disabled }) {
    const [open, setOpen] = useState(false)
    const { control, getValues } = form

    return (
        <Controller
            name="media"
            control={control}
            render={({ field, fieldState }) => {
                const selectedMedia = field.value ?? []
                const setSelectedMedia = next =>
                    field.onChange(typeof next === 'function' ? next(getValues('media')) : next)
                const error = fieldState.error?.root ?? (fieldState.error?.message
                    ? fieldState.error
                    : fieldState.error ? { message: 'Select valid, unique media items' } : null)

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
                                                    alt={media.alt || 'Variant media'}
                                                    width={96}
                                                    height={96}
                                                    className="size-full object-cover"
                                                />
                                            ) : <div className="grid h-full place-items-center text-xs text-muted-foreground">Media</div>}
                                            <Button
                                                type="button"
                                                size="icon"
                                                variant="secondary"
                                                disabled={disabled}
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
                            <Button type="button" variant="outline" disabled={disabled} onClick={() => setOpen(true)}>
                                <FiPlus /> Select Media
                            </Button>
                            <p className="text-xs text-muted-foreground">{selectedMedia.length} selected · at least one required</p>
                        </div>
                        {error && <FieldError errors={[error]} />}
                    </Field>
                )
            }}
        />
    )
}
