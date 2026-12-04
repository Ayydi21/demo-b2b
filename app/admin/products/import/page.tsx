"use client";

import { useRef, useState } from "react";

export default function ImportProductsPage() {
  const [file, setFile] =
    useState<File | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [reportCsv, setReportCsv] =
    useState("");

  const [failedCsv, setFailedCsv] =
    useState("");

  const [summary, setSummary] =
    useState<{
      created: number;
      updated: number;
      skipped: number;
      totalRows: number;
    } | null>(null);

  const [previewData, setPreviewData] =
  useState<any>(null);

  const [previewLoading, setPreviewLoading] =
    useState(false);

  const [showPreview, setShowPreview] =
    useState(false);

  const fileInputRef =
  useRef<HTMLInputElement>(null);

  function downloadCsv(
    content: string,
    filename: string
  ) {
    const blob = new Blob(
      [content],
      {
        type: "text/csv;charset=utf-8;",
      }
    );

    const url =
      window.URL.createObjectURL(
        blob
      );

    const link =
      document.createElement("a");

    link.href = url;
    link.download =
      filename;

    document.body.appendChild(
      link
    );

    link.click();

    document.body.removeChild(
      link
    );

    window.URL.revokeObjectURL(
      url
    );
  }

  async function handlePreview() {
    if (!file) {
      setMessage(
        "Please select a CSV file"
      );
      return;
    }

    try {
      setPreviewLoading(true);

      const formData =
        new FormData();

      formData.append(
        "file",
        file
      );

      const response =
        await fetch(
          "/api/admin/products/import-preview",
          {
            method: "POST",
            body: formData,
          }
        );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            "Preview failed"
        );
      }

      setPreviewData(data);

      setShowPreview(true);

      setMessage(
        `Preview ready. Creates: ${data.createCount}, Updates: ${data.updateCount}, Errors: ${data.errorCount}`
      );
    } catch (error: any) {
      setMessage(
        error.message ||
          "Preview failed"
      );
    } finally {
      setPreviewLoading(false);
    }
  }

  async function handleUpload(
    e: React.FormEvent
  ) {
    e.preventDefault();

    if (!file) {
      setMessage(
        "Please select a CSV file"
      );
      return;
    }

    try {
      setLoading(true);

      setMessage("");

      // clear old reports only when starting a new import
      setSummary(null);

      const formData =
        new FormData();

      formData.append(
        "file",
        file
      );

      const response =
        await fetch(
          "/api/admin/products/import",
          {
            method: "POST",
            body: formData,
          }
        );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            "Upload failed"
        );
      }

      setSummary({
        created:
          data.created,
        updated:
          data.updated,
        skipped:
          data.skipped,
        totalRows:
          data.totalRows,
      });

      setReportCsv(
        data.reportCsv || ""
      );

      setFailedCsv(
        data.failedCsv || ""
      );

      if (
            data.created === 0 &&
            data.updated === 0 &&
            data.skipped > 0
          ) {
            setMessage(
              `❌ Import failed. All ${data.skipped} rows were rejected. Download the failed records report for details.`
            );
          } else if (
            data.skipped > 0
          ) {
            setMessage(
              `⚠️ Import completed with warnings. Created: ${data.created}, Updated: ${data.updated}, Failed: ${data.skipped}`
            );
          } else {
            if (
                  data.created === 0 &&
                  data.updated === 0
                ) {
                  setMessage(
                    "❌ No products were imported. Please check the file format or download the error report."
                  );
                } else {
                  setMessage(
                    `✅ Import completed successfully. Created: ${data.created}, Updated: ${data.updated}, Failed: ${data.skipped}.`
                  );
                }
          }

        // hide preview after successful import
        setShowPreview(false);
        setPreviewData(null);

        // keep report and summary visible
        setFile(null);

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }

    } catch (error: any) {
      setMessage(
        error.message ||
          "Import failed"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto p-10">
      <h1 className="text-4xl font-bold mb-8">
        Import Products
      </h1>
        
      <div className="bg-white rounded-xl shadow p-8">
        <form
          onSubmit={handleUpload}
          className="space-y-6"
        >
          <a
            href="/api/admin/products/sample-csv"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg inline-block mr-4"
          >
            Download Sample CSV
          </a>
          <div>
            <label className="block mb-2 font-medium">
              Select CSV File
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={(e) => {
                setFile(
                  e.target.files?.[0] ||
                    null
                );

                setShowPreview(false);
                setPreviewData(null);
                setSummary(null);
                setMessage("");
              }}
              className="w-full border rounded-lg p-3"
            />
          </div>

          <div className="flex gap-4 flex-wrap">
            {file && !showPreview && (
              <button
                type="button"
                onClick={handlePreview}
                disabled={previewLoading}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg"
              >
                {previewLoading
                  ? "Generating Preview..."
                  : "Preview CSV"}
              </button>
            )}

            {showPreview && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setShowPreview(false);
                    setPreviewData(null);
                    setMessage("");
                  }}
                  className="bg-gray-600 text-white px-6 py-3 rounded-lg"
                >
                  Cancel Preview
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="bg-green-600 text-white px-6 py-3 rounded-lg"
                >
                  {loading
                    ? "Importing..."
                    : "Confirm Import"}
                </button>
              </>
            )}
          </div>
        </form>

        {message && (
          <div className="mt-6 p-4 rounded-lg bg-gray-100">
            {message}
          </div>
        )}

        {showPreview &&
          previewData && (
            <div className="mt-6 border rounded-lg p-4 bg-blue-50">
              <h2 className="text-xl font-bold mb-4">
                Import Preview
              </h2>

              <div className="grid md:grid-cols-4 gap-4 mb-6">
                <div>
                  <div className="font-semibold">
                    Total Rows
                  </div>
                  <div>
                    {previewData.totalRows}
                  </div>
                </div>

                <div>
                  <div className="font-semibold text-green-600">
                    Create
                  </div>
                  <div>
                    {previewData.createCount}
                  </div>
                </div>

                <div>
                  <div className="font-semibold text-blue-600">
                    Update
                  </div>
                  <div>
                    {previewData.updateCount}
                  </div>
                </div>

                <div>
                  <div className="font-semibold text-red-600">
                    Errors
                  </div>
                  <div>
                    {previewData.errorCount}
                  </div>
                </div>
              </div>

              <div className="overflow-auto">
                <table className="w-full border">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="p-2 border">
                        Tag No
                      </th>

                      <th className="p-2 border">
                        Product
                      </th>

                      <th className="p-2 border">
                        Action
                      </th>

                      <th className="p-2 border">
                        Current Price
                      </th>

                      <th className="p-2 border">
                        New Price
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {previewData.preview
                      ?.slice(0, 50)
                      .map(
                        (
                          item: any,
                          index: number
                        ) => (
                          <tr
                            key={index}
                          >
                            <td className="p-2 border">
                              {item.tagNo}
                            </td>

                            <td className="p-2 border">
                              {item.name}
                            </td>

                            <td className="p-2 border">
                              <span
                                className={
                                  item.action ===
                                  "CREATE"
                                    ? "text-green-600 font-bold"
                                    : item.action ===
                                      "UPDATE"
                                    ? "text-blue-600 font-bold"
                                    : "text-red-600 font-bold"
                                }
                              >
                                {
                                  item.action
                                }
                              </span>
                            </td>

                            <td className="p-2 border">
                              {item.currentPrice ??
                                "-"}
                            </td>

                            <td className="p-2 border">
                              {item.newPrice ??
                                "-"}
                            </td>
                          </tr>
                        )
                      )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          
        {summary && (
          <div
              className={`mt-6 border rounded-lg p-4 ${
                summary.skipped > 0
                  ? "bg-red-50 border-red-200"
                  : "bg-green-50 border-green-200"
              }`}
            >
            <h2 className="font-bold mb-4">
              Import Summary
            </h2>

            <div className="space-y-2">
              <p>
                ✅ Total Rows:
                {" "}
                {
                  summary.totalRows
                }
              </p>

              <p>
                ✅ Created:
                {" "}
                {
                  summary.created
                }
              </p>

              <p>
                ✅ Updated:
                {" "}
                {
                  summary.updated
                }
              </p>

              {summary.skipped > 0 && (  <>
                  <p>
                    ❌ Failed / Skipped:
                    {" "}
                    {summary.skipped}
                  </p>

                  <p className="mt-3 text-red-600 font-medium">
                    Download the Failed Records report
                    to see the exact Tag No and error
                    message.
                  </p>
                </>
              )}

            </div>

            <div className="flex gap-4 mt-6 flex-wrap">
              <button
                type="button"
                disabled={
                  !reportCsv ||
                  reportCsv.trim() ===
                    "tagNo,name,status,message"
                }
                onClick={() =>
                  downloadCsv(
                    reportCsv,
                    `import-report-${Date.now()}.csv`
                  )
                }
                className="bg-blue-600 text-white px-5 py-3 rounded-lg disabled:opacity-50"
              >
                Download Full Report
              </button>

              {failedCsv &&
              failedCsv.trim() !==
                "tagNo,name,message" && (
                <button
                  type="button"
                  onClick={() =>
                    downloadCsv(
                      failedCsv,
                      `failed-products-${Date.now()}.csv`
                    )
                  }
                  className="bg-red-600 text-white px-5 py-3 rounded-lg"
                >
                  Download Failed Records
                </button>
              )}
            </div>
          </div>
        )}

        <div className="mt-10">
          <h2 className="font-bold mb-3">
            CSV Format
          </h2>

          <pre className="bg-gray-100 p-4 rounded-lg text-sm overflow-auto">
{`TagNo,DesignNo,name,description,price,stockQty,category,imageUrl
PRD001,DES001,iPhone 16,Apple Smartphone,79999,50,Electronics,/uploads/iphone.jpg
PRD002,DES002,Gaming Mouse,RGB Mouse,1999,100,Accessories,/uploads/mouse.jpg`}
          </pre>
        </div>
      </div>
    </div>
  );
}