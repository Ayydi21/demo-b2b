"use client";

import { useRef, useState } from "react";

export default function BulkDeleteProductsPage() {
  const [file, setFile] =
    useState<File | null>(null);

  const [message, setMessage] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [previewLoading, setPreviewLoading] =
    useState(false);

  const [showPreview, setShowPreview] =
    useState(false);

  const [previewData, setPreviewData] =
    useState<any>(null);

  const [summary, setSummary] =
    useState<any>(null);

  const [reportCsv, setReportCsv] =
    useState("");

  const [failedCsv, setFailedCsv] =
    useState("");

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
          "/api/admin/products/delete-preview",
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
        `Preview ready. Delete: ${data.deleteCount}, Errors: ${data.errorCount}`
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

  async function handleDelete(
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

      setSummary(null);

      const formData =
        new FormData();

      formData.append(
        "file",
        file
      );

      const response =
        await fetch(
          "/api/admin/products/bulk-delete",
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
            "Delete failed"
        );
      }

      setSummary(data);

      setReportCsv(
        data.reportCsv || ""
      );

      setFailedCsv(
        data.failedCsv || ""
      );

      if (
        data.deleted === 0 &&
        data.failed > 0
      ) {
        setMessage(
          `❌ Delete failed. ${data.failed} records failed.`
        );
      } else if (
        data.failed > 0
      ) {
        setMessage(
          `⚠️ Delete completed with warnings. Deleted: ${data.deleted}, Failed: ${data.failed}`
        );
      } else {
        setMessage(
          `✅ Delete completed successfully. Deleted: ${data.deleted}`
        );
      }

      setShowPreview(false);
      setPreviewData(null);
      setFile(null);

      if (
        fileInputRef.current
      ) {
        fileInputRef.current.value =
          "";
      }
    } catch (error: any) {
      setMessage(
        error.message ||
          "Delete failed"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto p-10">
      <h1 className="text-4xl font-bold mb-8">
        Bulk Product Delete
      </h1>

      <div className="bg-white rounded-xl shadow p-8">
        <form
          onSubmit={handleDelete}
          className="space-y-6"
        >
          <a
            href="/api/admin/products/delete-sample"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg inline-block"
          >
            Download Delete Sample CSV
          </a>

          <div>
            <label className="block mb-2 font-medium">
              Select Delete CSV
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={(e) => {
                setFile(
                  e.target
                    .files?.[0] || null
                );

                setPreviewData(
                  null
                );
                setSummary(
                  null
                );
                setShowPreview(
                  false
                );
                setMessage("");
              }}
              className="w-full border rounded-lg p-3"
            />
          </div>

          <div className="flex gap-4 flex-wrap">
            {file &&
              !showPreview && (
                <button
                  type="button"
                  onClick={
                    handlePreview
                  }
                  disabled={
                    previewLoading
                  }
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg"
                >
                  {previewLoading
                    ? "Generating Preview..."
                    : "Preview Delete"}
                </button>
              )}

            {showPreview && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setShowPreview(
                      false
                    );
                    setPreviewData(
                      null
                    );
                  }}
                  className="bg-gray-600 text-white px-6 py-3 rounded-lg"
                >
                  Cancel Preview
                </button>

                <button
                  type="submit"
                  disabled={
                    loading
                  }
                  className="bg-red-600 text-white px-6 py-3 rounded-lg"
                >
                  {loading
                    ? "Deleting..."
                    : "Confirm Delete"}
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
            <div className="mt-6 border rounded-lg p-4 bg-red-50">
              <h2 className="text-xl font-bold mb-4">
                Delete Preview
              </h2>

              <div className="grid md:grid-cols-3 gap-4 mb-6">
                <div>
                  <div className="font-semibold">
                    Total Rows
                  </div>
                  <div>
                    {
                      previewData.totalRows
                    }
                  </div>
                </div>

                <div>
                  <div className="font-semibold text-red-600">
                    To Delete
                  </div>
                  <div>
                    {
                      previewData.deleteCount
                    }
                  </div>
                </div>

                <div>
                  <div className="font-semibold text-orange-600">
                    Errors
                  </div>
                  <div>
                    {
                      previewData.errorCount
                    }
                  </div>
                </div>
              </div>

              <div className="overflow-auto">
                <table className="w-full border">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border p-2">
                        Tag No
                      </th>

                      <th className="border p-2">
                        Product
                      </th>

                      <th className="border p-2">
                        Category
                      </th>

                      <th className="border p-2">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {previewData.preview?.map(
                      (
                        item: any,
                        index: number
                      ) => (
                        <tr
                          key={
                            index
                          }
                        >
                          <td className="border p-2">
                            {
                              item.tagNo
                            }
                          </td>

                          <td className="border p-2">
                            {
                              item.productName
                            }
                          </td>

                          <td className="border p-2">
                            {item.category ??
                              "-"}
                          </td>

                          <td className="border p-2">
                            <span
                              className={
                                item.action ===
                                "DELETE"
                                  ? "text-red-600 font-bold"
                                  : "text-orange-600 font-bold"
                              }
                            >
                              {
                                item.action
                              }
                            </span>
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
          <div className="mt-6 border rounded-lg p-4 bg-green-50">
            <h2 className="font-bold mb-4">
              Delete Summary
            </h2>

            <p>
              📄 Total Rows:{" "}
              {
                summary.totalRows
              }
            </p>

            <p>
              🗑️ Deleted:{" "}
              {
                summary.deleted
              }
            </p>

            {summary.failed >
              0 && (
              <p>
                ❌ Failed:{" "}
                {
                  summary.failed
                }
              </p>
            )}

            <div className="flex gap-4 mt-6 flex-wrap">
              <button
                type="button"
                onClick={() =>
                  downloadCsv(
                    reportCsv,
                    `delete-report-${Date.now()}.csv`
                  )
                }
                className="bg-blue-600 text-white px-5 py-3 rounded-lg"
              >
                Download Delete Report
              </button>

              {failedCsv &&
                failedCsv.trim() !==
                  "tagNo,message" && (
                  <button
                    type="button"
                    onClick={() =>
                      downloadCsv(
                        failedCsv,
                        `delete-failed-${Date.now()}.csv`
                      )
                    }
                    className="bg-red-600 text-white px-5 py-3 rounded-lg"
                  >
                    Download Failed Report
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
{`tagNo
PRD001
PRD002
PRD003`}
          </pre>
        </div>
      </div>
    </div>
  );
}