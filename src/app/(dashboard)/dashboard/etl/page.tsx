'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ETL_ENTITY_DEFINITIONS,
  EtlTargetEntity,
  inspectSpreadsheetBuffer,
  getSheetRows,
  autoSuggestMappings,
  validateFullSpreadsheet,
  ParsedWorkbook,
  EtlTransformationResult,
} from '@/lib/etl/transformation-engine';
import {
  FileSpreadsheet,
  Upload,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Download,
  Database,
  Layers,
  FileCheck,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

export default function EtlWorkspacePage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const [selectedEntity, setSelectedEntity] = useState<EtlTargetEntity>('products');
  const [file, setFile] = useState<File | null>(null);
  const [workbook, setWorkbook] = useState<ParsedWorkbook | null>(null);
  const [fileBuffer, setFileBuffer] = useState<ArrayBuffer | null>(null);
  const [activeSheet, setActiveSheet] = useState<string>('');
  const [mappings, setMappings] = useState<Record<string, string>>({});
  const [validationResult, setValidationResult] = useState<EtlTransformationResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [importSummary, setImportSummary] = useState<{
    success: boolean;
    insertedCount: number;
    updatedCount: number;
    errorsCount: number;
    errors: { row: number; error: string }[];
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // 1. Handle File Upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploaded = e.target.files?.[0];
    if (!uploaded) return;

    setFile(uploaded);
    setImportSummary(null);

    const buffer = await uploaded.arrayBuffer();
    setFileBuffer(buffer);

    const parsed = inspectSpreadsheetBuffer(buffer);
    setWorkbook(parsed);
    setActiveSheet(parsed.activeSheet);

    // Auto-suggest mappings for active sheet
    const suggested = autoSuggestMappings(parsed.headers, selectedEntity);
    setMappings(suggested);

    // Validate with initial mappings
    const rows = getSheetRows(buffer, parsed.activeSheet);
    const validated = validateFullSpreadsheet(rows, suggested, selectedEntity);
    setValidationResult(validated);
  };

  // Handle Sheet Change in Multi-Sheet Excel
  const handleSheetChange = (sheetName: string) => {
    if (!fileBuffer) return;
    setActiveSheet(sheetName);

    const rows = getSheetRows(fileBuffer, sheetName);
    const headers = rows.length > 0 ? Object.keys(rows[0]) : [];

    if (workbook) {
      setWorkbook({
        ...workbook,
        activeSheet: sheetName,
        headers,
        sampleRows: rows.slice(0, 10),
        totalRows: rows.length,
      });
    }

    const suggested = autoSuggestMappings(headers, selectedEntity);
    setMappings(suggested);
    const validated = validateFullSpreadsheet(rows, suggested, selectedEntity);
    setValidationResult(validated);
  };

  // Handle Mapping Change
  const handleMappingChange = (targetKey: string, sourceHeader: string) => {
    const nextMappings = { ...mappings, [targetKey]: sourceHeader };
    setMappings(nextMappings);

    if (fileBuffer && activeSheet) {
      const rows = getSheetRows(fileBuffer, activeSheet);
      const validated = validateFullSpreadsheet(rows, nextMappings, selectedEntity);
      setValidationResult(validated);
    }
  };

  // Handle Entity Change
  const handleEntityChange = (entity: EtlTargetEntity) => {
    setSelectedEntity(entity);
    if (workbook) {
      const suggested = autoSuggestMappings(workbook.headers, entity);
      setMappings(suggested);
      if (fileBuffer && activeSheet) {
        const rows = getSheetRows(fileBuffer, activeSheet);
        const validated = validateFullSpreadsheet(rows, suggested, entity);
        setValidationResult(validated);
      }
    }
  };

  // 2. Execute Batch Load
  const handleExecuteImport = async () => {
    if (!validationResult || !file) return;

    try {
      setIsProcessing(true);
      const validRows = validationResult.results
        .filter((r) => r.isValid)
        .map((r) => r.transformed);

      const res = await fetch('/api/etl/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity: selectedEntity,
          rows: validRows,
          fileName: file.name,
          provenance: file.name.endsWith('.xlsx') || file.name.endsWith('.xls') ? 'EXCEL_IMPORT' : 'CSV_IMPORT',
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Import failed');

      setImportSummary({
        success: true,
        insertedCount: data.insertedCount,
        updatedCount: data.updatedCount,
        errorsCount: data.errorsCount,
        errors: data.errors || [],
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Import failed';
      setImportSummary({
        success: false,
        insertedCount: 0,
        updatedCount: 0,
        errorsCount: 1,
        errors: [{ row: 0, error: msg }],
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const entityDef = ETL_ENTITY_DEFINITIONS[selectedEntity];

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
      <DashboardHeader
        title="ETL & Data Management Studio"
        subtitle="Extract, transform, validate, and load external CSV & Excel datasets into Supabase PostgreSQL"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
        action={
          <div className="flex items-center gap-2">
            <Link href="/dashboard/data-import-export">
              <Button variant="secondary" size="md" leftIcon={<Database className="w-4 h-4" />}>
                Import / Export History
              </Button>
            </Link>
          </div>
        }
      />

      <main className="p-4 md:p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        {/* Step 1: Target Entity & File Ingestion */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1 p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-4">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--primary)] font-bold">
                Step 1: Configuration
              </span>
              <h2 className="text-base font-bold text-[var(--text-primary)] mt-1">
                Select Destination Entity
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                Choose the authoritative database table to receive normalized records.
              </p>
            </div>

            <div className="space-y-2">
              {(Object.keys(ETL_ENTITY_DEFINITIONS) as EtlTargetEntity[]).map((key) => {
                const def = ETL_ENTITY_DEFINITIONS[key];
                const isSelected = selectedEntity === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleEntityChange(key)}
                    className={`w-full text-left p-3 rounded-xl border text-xs transition-all flex items-start gap-3 min-h-[44px] cursor-pointer ${
                      isSelected
                        ? 'border-[var(--primary)] bg-[var(--primary-tint)] text-[var(--text-primary)] shadow-xs'
                        : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <Layers className={`w-4 h-4 shrink-0 mt-0.5 ${isSelected ? 'text-[var(--primary)]' : 'text-[var(--text-muted)]'}`} />
                    <div>
                      <div className="font-bold">{def.label}</div>
                      <div className="text-[11px] text-[var(--text-muted)] mt-0.5 line-clamp-1">
                        {def.description}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Upload Card */}
          <Card className="lg:col-span-2 p-5 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] flex flex-col justify-between">
            <div className="space-y-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--primary)] font-bold">
                Step 2: File Ingestion
              </span>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Upload CSV or Excel Workbook (.csv, .xlsx, .xls)
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Supported formats: standard UTF-8 CSV, multi-sheet Microsoft Excel .xlsx and .xls. Files are parsed client-side and validated before database persistence.
              </p>
            </div>

            <div
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 border-2 border-dashed border-[var(--border-strong)] hover:border-[var(--primary)] rounded-2xl p-8 text-center cursor-pointer transition-colors bg-[var(--bg-surface-subtle)] flex flex-col items-center justify-center space-y-3"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv, .xlsx, .xls"
                onChange={handleFileUpload}
                className="hidden"
                aria-label="Upload CSV or Excel file"
              />
              <div className="w-12 h-12 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
                <Upload className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-primary)]">
                  {file ? file.name : 'Click to select or drag and drop file here'}
                </p>
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                  {file
                    ? `${(file.size / 1024).toFixed(1)} KB · ${workbook?.totalRows || 0} rows detected`
                    : 'Maximum recommended file size: 25MB'}
                </p>
              </div>
              <Button variant="secondary" size="sm" type="button" className="pointer-events-none">
                Browse Files
              </Button>
            </div>

            {workbook && workbook.sheetNames.length > 1 && (
              <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  Workbook Sheets Detected:
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {workbook.sheetNames.map((sheet) => (
                    <button
                      key={sheet}
                      type="button"
                      onClick={() => handleSheetChange(sheet)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold min-h-[36px] transition-colors ${
                        activeSheet === sheet
                          ? 'bg-[var(--primary)] text-white'
                          : 'bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] hover:bg-[var(--border-subtle)]'
                      }`}
                    >
                      {sheet}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Step 3: Column Mapping Matrix */}
        {workbook && (
          <Card className="p-5 md:p-6 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--primary)] font-bold">
                  Step 3: Column Mapping
                </span>
                <h3 className="text-base font-bold text-[var(--text-primary)] mt-0.5">
                  Schema & Column Alignment Matrix
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Map columns from your uploaded spreadsheet to the target schema fields.
                </p>
              </div>

              {validationResult && (
                <div className="flex items-center gap-2">
                  <Badge variant={validationResult.validRows > 0 ? 'success' : 'error'}>
                    {validationResult.validRows} / {validationResult.totalRows} Valid Rows
                  </Badge>
                  {validationResult.duplicateRows > 0 && (
                    <Badge variant="warning">{validationResult.duplicateRows} Duplicates</Badge>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {entityDef.fields.map((field) => {
                const mappedColumn = mappings[field.key] || '';
                const isMapped = Boolean(mappedColumn);

                return (
                  <div
                    key={field.key}
                    className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/50 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-[var(--text-primary)]">
                          {field.label}
                        </span>
                        {field.required && (
                          <span className="text-[10px] font-semibold text-rose-500 uppercase">
                            *Req
                          </span>
                        )}
                      </div>
                      <Badge variant="neutral" size="sm">
                        {field.type}
                      </Badge>
                    </div>

                    <p className="text-[11px] text-[var(--text-muted)] line-clamp-1">
                      {field.description}
                    </p>

                    <select
                      value={mappedColumn}
                      onChange={(e) => handleMappingChange(field.key, e.target.value)}
                      className={`w-full p-2 rounded-lg text-xs font-medium border bg-[var(--bg-surface)] text-[var(--text-primary)] min-h-[40px] ${
                        field.required && !isMapped
                          ? 'border-rose-500/60'
                          : 'border-[var(--border-subtle)]'
                      }`}
                      aria-label={`Map column for ${field.label}`}
                    >
                      <option value="">-- Do Not Import / Unmapped --</option>
                      {workbook.headers.map((h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          </Card>
        )}

        {/* Step 4: Live Data Preview & Validation Table */}
        {validationResult && validationResult.results.length > 0 && (
          <Card className="p-5 md:p-6 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--primary)] font-bold">
                  Step 4: Transformation Preview
                </span>
                <h3 className="text-base font-bold text-[var(--text-primary)] mt-0.5">
                  Normalized Sample Records (Top 10 Rows)
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Verify how your spreadsheet data transforms into validated PostgreSQL records.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <Button
                  variant="primary"
                  size="md"
                  disabled={validationResult.validRows === 0 || isProcessing}
                  onClick={handleExecuteImport}
                  leftIcon={isProcessing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <FileCheck className="w-4 h-4" />}
                >
                  {isProcessing
                    ? 'Persisting to Database...'
                    : `Load ${validationResult.validRows} Records`}
                </Button>
              </div>
            </div>

            {/* Import Summary Banner */}
            {importSummary && (
              <div
                className={`p-4 rounded-xl border ${
                  importSummary.success
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                } text-xs space-y-2`}
              >
                <div className="flex items-center gap-2 font-bold text-sm">
                  {importSummary.success ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      <span>ETL Batch Load Completed Successfully</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-5 h-5 text-rose-500" />
                      <span>ETL Batch Execution Error</span>
                    </>
                  )}
                </div>
                <p>
                  Inserted: <strong>{importSummary.insertedCount}</strong> new records · Updated:{' '}
                  <strong>{importSummary.updatedCount}</strong> records · Failed:{' '}
                  <strong>{importSummary.errorsCount}</strong>
                </p>
                {importSummary.errors.length > 0 && (
                  <div className="mt-2 text-[11px] max-h-32 overflow-y-auto space-y-1">
                    {importSummary.errors.map((e, idx) => (
                      <div key={idx} className="font-mono text-rose-600 dark:text-rose-400">
                        Row {e.row}: {e.error}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left" aria-label="Transformation preview table">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] font-mono text-[10px] uppercase">
                    <th scope="col" className="p-3">Row #</th>
                    <th scope="col" className="p-3">Status</th>
                    {entityDef.fields.map((f) => (
                      <th scope="col" key={f.key} className="p-3">
                        {f.label}
                      </th>
                    ))}
                    <th scope="col" className="p-3">Validation Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                  {validationResult.results.slice(0, 10).map((res) => (
                    <tr key={res.rowIndex} className="hover:bg-[var(--bg-surface-subtle)] transition-colors">
                      <td className="p-3 font-mono text-[var(--text-muted)]">{res.rowIndex}</td>
                      <td className="p-3">
                        {res.isValid ? (
                          <Badge variant="success" size="sm">
                            Valid
                          </Badge>
                        ) : (
                          <Badge variant="error" size="sm">
                            Error
                          </Badge>
                        )}
                      </td>
                      {entityDef.fields.map((f) => (
                        <td key={f.key} className="p-3 font-medium text-[var(--text-primary)]">
                          {String(res.transformed[f.key] ?? '—')}
                        </td>
                      ))}
                      <td className="p-3 text-[11px] text-rose-500 max-w-xs truncate">
                        {res.errors.join('; ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </main>
    </div>
  );
}
