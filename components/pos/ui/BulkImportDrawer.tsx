"use client"

import type { CSVHeader } from "@/lib/shared/utils/csv"
import type { BulkValidationResponse, BulkImportResult, BulkImportStep } from "@/lib/shared/types"

import { useRef, useState, useCallback } from "react"
import { Drawer, DrawerContent, DrawerHeader, DrawerBody, DrawerFooter } from "@heroui/drawer"
import { Button } from "@heroui/button"
import { Chip } from "@heroui/chip"
import { Spinner } from "@heroui/spinner"
import { Alert } from "@heroui/alert"
import {
    DownloadSimpleIcon,
    UploadSimpleIcon,
    CheckCircleIcon,
    ArrowLeftIcon,
} from "@phosphor-icons/react"


import { BulkPreviewTable } from "./BulkPreviewTable"

import { parseCSV, readCSVFile } from "@/lib/shared/utils/csv"
import { MAX_BULK_IMPORT_ROWS } from "@/lib/shared/constants/bulk-import.constants"
import { extractErrorMessage } from "@/lib/client/utils/error-handler"


interface BulkImportDrawerProps {
    isOpen: boolean
    onOpenChange: () => void
    title: string
    description?: string
    headers: CSVHeader[]
    onDownloadTemplate: () => void
    onValidate: (rows: Record<string, unknown>[]) => Promise<BulkValidationResponse>
    onCommit: (rows: Record<string, unknown>[]) => Promise<BulkImportResult>
}

const STEP_LABELS: Record<BulkImportStep, string> = {
    upload: "Upload",
    preview: "Review & Edit",
    confirm: "Summary",
}

const STEPS: BulkImportStep[] = ["upload", "preview", "confirm"]

export function BulkImportDrawer({
    isOpen,
    onOpenChange,
    title,
    description,
    headers,
    onDownloadTemplate,
    onValidate,
    onCommit,
}: BulkImportDrawerProps) {
    const bodyRef = useRef<HTMLDivElement>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const [step, setStep] = useState<BulkImportStep>("upload")
    const [validationResponse, setValidationResponse] = useState<BulkValidationResponse | null>(null)
    const [commitResult, setCommitResult] = useState<BulkImportResult | null>(null)
    const [isValidating, setIsValidating] = useState(false)
    const [isCommitting, setIsCommitting] = useState(false)
    const [parseError, setParseError] = useState<string | null>(null)
    const [fileName, setFileName] = useState<string | null>(null)

    const resetState = useCallback(() => {
        setStep("upload")
        setValidationResponse(null)
        setCommitResult(null)
        setIsValidating(false)
        setIsCommitting(false)
        setParseError(null)
        setFileName(null)
    }, [])

    const handleFileSelect = useCallback(async (file: File) => {
        setParseError(null)
        setFileName(file.name)
        setIsValidating(true)

        try {
            const content = await readCSVFile(file)
            const parsed = parseCSV(content, headers)

            if (parsed.errors.length > 0 && parsed.rows.length === 0) {
                setParseError(parsed.errors.map(e => e.message).join(". "))
                setIsValidating(false)
                return
            }

            if (parsed.rows.length === 0) {
                setParseError("CSV file contains no data rows")
                setIsValidating(false)
                return
            }

            if (parsed.rows.length > MAX_BULK_IMPORT_ROWS) {
                setParseError(`CSV contains ${parsed.rows.length} rows. Maximum allowed is ${MAX_BULK_IMPORT_ROWS}`)
                setIsValidating(false)
                return
            }

            const rowData = parsed.rows.map(r => r.data)
            const response = await onValidate(rowData)
            setValidationResponse(response)
            setStep("preview")
        } catch (err) {
            const { title, message } = extractErrorMessage(err)
            setParseError(`${title}: ${message}`)
        } finally {
            setIsValidating(false)
        }
    }, [headers, onValidate])

    const handleFileDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        const file = e.dataTransfer.files[0]
        if (file) handleFileSelect(file)
    }, [handleFileSelect])

    const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) handleFileSelect(file)
        e.target.value = ""
    }, [handleFileSelect])

    const handleRowUpdate = useCallback((rowIndex: number, key: string, value: string | number | null) => {
        if (!validationResponse) return
        setValidationResponse(prev => {
            if (!prev) return prev
            const updated = { ...prev }
            updated.validatedRows = prev.validatedRows.map(row => {
                if (row.rowIndex !== rowIndex) return row
                return { ...row, data: { ...row.data, [key]: value } }
            })
            return updated
        })
    }, [validationResponse])

    const handleRevalidate = useCallback(async () => {
        if (!validationResponse) return
        setIsValidating(true)
        try {
            const rowData = validationResponse.validatedRows.map(r => r.data as Record<string, unknown>)
            const response = await onValidate(rowData)
            setValidationResponse(response)
        } finally {
            setIsValidating(false)
        }
    }, [validationResponse, onValidate])

    const handleCommit = useCallback(async (_onClose: () => void) => {
        if (!validationResponse) return
        setIsCommitting(true)
        try {
            const validRows = validationResponse.validatedRows
                .filter(r => r.status !== "error")
                .map(r => r.data as Record<string, unknown>)

            const result = await onCommit(validRows)
            setCommitResult(result)
            setStep("confirm")
        } catch (err) {
            const { title, message } = extractErrorMessage(err)
            setParseError(`${title}: ${message}`)
        } finally {
            setIsCommitting(false)
        }
    }, [validationResponse, onCommit])

    const hasErrors = validationResponse?.summary.errors ? validationResponse.summary.errors > 0 : false

    const currentStepIndex = STEPS.indexOf(step)

    return (
        <Drawer
            isOpen={isOpen}
            onOpenChange={(open) => {
                if (!open) resetState()
                onOpenChange()
            }}
            placement="right"
            size="5xl"
            classNames={{
                base: "max-w-[90vw]",
            }}
        >
            <DrawerContent>
                {(onClose) => (
                    <>
                        <DrawerHeader className="flex flex-col gap-2 border-b border-default-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-xl font-bold">{title}</h2>
                                    {description && <p className="text-sm text-default-500">{description}</p>}
                                </div>
                            </div>

                            <div className="flex items-center gap-2 pt-2">
                                {STEPS.map((s, i) => (
                                    <div key={s} className="flex items-center gap-2">
                                        <Chip
                                            size="sm"
                                            variant={i <= currentStepIndex ? "solid" : "flat"}
                                            color={
                                                i < currentStepIndex ? "success" :
                                                    i === currentStepIndex ? "primary" :
                                                        "default"
                                            }
                                            startContent={i < currentStepIndex ? <CheckCircleIcon size={14} /> : undefined}
                                        >
                                            {STEP_LABELS[s]}
                                        </Chip>
                                        {i < STEPS.length - 1 && (
                                            <div className={`h-px w-8 ${i < currentStepIndex ? "bg-success" : "bg-default-300"}`} />
                                        )}
                                    </div>
                                ))}
                            </div>
                        </DrawerHeader>

                        <DrawerBody>
                            <div ref={bodyRef} className="h-full">
                                {step === "upload" && (
                                    <UploadStep
                                        onDownloadTemplate={onDownloadTemplate}
                                        onFileDrop={handleFileDrop}
                                        onFileInput={handleFileInput}
                                        fileInputRef={fileInputRef}
                                        isValidating={isValidating}
                                        parseError={parseError}
                                        fileName={fileName}
                                        headers={headers}
                                    />
                                )}

                                {step === "preview" && validationResponse && (
                                    <PreviewStep
                                        validationResponse={validationResponse}
                                        headers={headers}
                                        onRowUpdate={handleRowUpdate}
                                        onRevalidate={handleRevalidate}
                                        isValidating={isValidating}
                                        portalContainer={bodyRef.current}
                                    />
                                )}

                                {step === "confirm" && commitResult && (
                                    <ConfirmStep result={commitResult} />
                                )}
                            </div>
                        </DrawerBody>

                        <DrawerFooter className="border-t border-default-200">
                            <div className="flex items-center justify-between w-full">
                                <div>
                                    {step === "preview" && (
                                        <Button
                                            variant="flat"
                                            radius="lg"
                                            startContent={<ArrowLeftIcon size={16} />}
                                            onPress={() => {
                                                setStep("upload")
                                                setValidationResponse(null)
                                                setParseError(null)
                                                setFileName(null)
                                            }}
                                        >
                                            Re-upload
                                        </Button>
                                    )}
                                </div>
                                <div className="flex items-center gap-2">
                                    {step === "confirm" ? (
                                        <Button color="primary" radius="lg" onPress={onClose}>
                                            Done
                                        </Button>
                                    ) : step === "preview" ? (
                                        <>
                                            <Button variant="flat" radius="lg" onPress={onClose}>
                                                Cancel
                                            </Button>
                                            <Button
                                                color="primary"
                                                radius="lg"
                                                isDisabled={hasErrors || isValidating}
                                                isLoading={isCommitting}
                                                startContent={!isCommitting ? <CheckCircleIcon size={16} /> : undefined}
                                                onPress={() => handleCommit(onClose)}
                                            >
                                                {hasErrors ? "Fix errors to continue" : `Import ${validationResponse?.summary.total ?? 0} rows`}
                                            </Button>
                                        </>
                                    ) : (
                                        <Button variant="flat" radius="lg" onPress={onClose}>
                                            Cancel
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </DrawerFooter>
                    </>
                )}
            </DrawerContent>
        </Drawer>
    )
}

function UploadStep({
    onDownloadTemplate,
    onFileDrop,
    onFileInput,
    fileInputRef,
    isValidating,
    parseError,
    fileName,
    headers,
}: {
    onDownloadTemplate: () => void
    onFileDrop: (e: React.DragEvent) => void
    onFileInput: (e: React.ChangeEvent<HTMLInputElement>) => void
    fileInputRef: React.RefObject<HTMLInputElement | null>
    isValidating: boolean
    parseError: string | null
    fileName: string | null
    headers: CSVHeader[]
}) {
    return (
        <div className="py-2 space-y-6">
            <div className="space-y-3">
                <h3 className="text-lg font-semibold">Step 1: Download Template</h3>
                <p className="text-sm text-default-500">
                    Download the CSV template with the correct column headers.
                    If you have existing data, it will be pre-filled in the template.
                </p>
                <Button
                    variant="flat"
                    color="primary"
                    radius="lg"
                    startContent={<DownloadSimpleIcon size={18} />}
                    onPress={onDownloadTemplate}
                >
                    Download Template
                </Button>
            </div>

            <div className="space-y-3">
                <h3 className="text-lg font-semibold">Step 2: Upload Filled CSV</h3>
                <div
                    className="p-8 text-center transition-colors border-2 border-dashed cursor-pointer border-default-300 rounded-xl hover:border-primary"
                    onDrop={onFileDrop}
                    onDragOver={(e) => e.preventDefault()}
                    onClick={() => fileInputRef.current?.click()}
                >
                    {isValidating ? (
                        <div className="flex flex-col items-center gap-3">
                            <Spinner size="lg" variant="wave" />
                            <p className="text-sm text-default-500">Parsing and validating {fileName}...</p>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-3">
                            <UploadSimpleIcon size={40} className="text-default-400" />
                            <div>
                                <p className="font-medium">Drop your CSV file here or click to browse</p>
                                <p className="mt-1 text-sm text-default-400">Maximum {MAX_BULK_IMPORT_ROWS} rows, 5MB limit</p>
                            </div>
                        </div>
                    )}
                    <input
                        ref={fileInputRef as React.RefObject<HTMLInputElement>}
                        type="file"
                        accept=".csv,text/csv"
                        className="hidden"
                        onChange={onFileInput}
                    />
                </div>
            </div>

            {parseError && (
                <Alert color="danger" title="Error" description={parseError} />
            )}

            <div className="space-y-3">
                <h3 className="text-sm font-semibold text-default-500">Expected Columns</h3>
                <div className="flex flex-wrap gap-2">
                    {headers.filter(h => !h.readOnly).map(h => (
                        <Chip
                            key={h.key}
                            size="sm"
                            variant="flat"
                            color={h.required ? "primary" : "default"}
                            startContent={h.required ? <span className="ml-1 text-xs">*</span> : undefined}
                        >
                            {h.label}
                            {h.options && (
                                <span className="ml-1 text-xs text-default-400">
                                    ({h.options.slice(0, 3).join(", ")}...)
                                </span>
                            )}
                        </Chip>
                    ))}
                </div>
            </div>
        </div>
    )
}

function PreviewStep({
    validationResponse,
    headers,
    onRowUpdate,
    onRevalidate,
    isValidating,
    portalContainer,
}: {
    validationResponse: BulkValidationResponse
    headers: CSVHeader[]
    onRowUpdate: (rowIndex: number, key: string, value: string | number | null) => void
    onRevalidate: () => void
    isValidating: boolean
    portalContainer: HTMLElement | null
}) {
    const { summary } = validationResponse

    return (
        <div className="py-2 space-y-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Chip size="sm" color="success" variant="flat">{summary.toCreate} new</Chip>
                    <Chip size="sm" color="primary" variant="flat">{summary.toUpdate} update</Chip>
                    {summary.errors > 0 && (
                        <Chip size="sm" color="danger" variant="flat">{summary.errors} errors</Chip>
                    )}
                    {summary.warnings > 0 && (
                        <Chip size="sm" color="warning" variant="flat">{summary.warnings} warnings</Chip>
                    )}
                </div>
                <Button
                    size="sm"
                    variant="flat"
                    color="primary"
                    radius="lg"
                    isLoading={isValidating}
                    onPress={onRevalidate}
                >
                    Re-validate
                </Button>
            </div>

            {summary.errors > 0 && (
                <Alert
                    color="danger"
                    title="Validation errors detected"
                    description="Fix the highlighted cells below or re-upload a corrected CSV. All rows must pass validation before importing."
                />
            )}

            <BulkPreviewTable
                rows={validationResponse.validatedRows}
                headers={headers}
                onRowUpdate={onRowUpdate}
                portalContainer={portalContainer}
            />
        </div>
    )
}

function ConfirmStep({ result }: { result: BulkImportResult }) {
    return (
        <div className="flex flex-col items-center justify-center gap-6 py-12">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-success/10">
                <CheckCircleIcon size={40} className="text-success" />
            </div>
            <div className="space-y-2 text-center">
                <h3 className="text-xl font-bold">Import Complete</h3>
                <p className="text-default-500">
                    Successfully processed {result.total} rows
                </p>
            </div>
            <div className="flex items-center gap-4">
                {result.created > 0 && (
                    <div className="px-6 py-3 text-center rounded-xl bg-success/10">
                        <p className="text-2xl font-bold text-success">{result.created}</p>
                        <p className="text-xs text-default-500">Created</p>
                    </div>
                )}
                {result.updated > 0 && (
                    <div className="px-6 py-3 text-center rounded-xl bg-primary/10">
                        <p className="text-2xl font-bold text-primary">{result.updated}</p>
                        <p className="text-xs text-default-500">Updated</p>
                    </div>
                )}
                {result.unchanged > 0 && (
                    <div className="px-6 py-3 text-center rounded-xl bg-default-100">
                        <p className="text-2xl font-bold text-default-600">{result.unchanged}</p>
                        <p className="text-xs text-default-500">Unchanged</p>
                    </div>
                )}
            </div>
        </div>
    )
}
