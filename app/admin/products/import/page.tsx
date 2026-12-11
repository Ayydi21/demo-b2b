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
            Download Jewellery Sample CSV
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

              <div className="overflow-x-auto overflow-y-auto max-h-[70vh] border rounded-lg bg-white">

                <table className="min-w-[1800px] w-full">

                  <thead className="sticky top-0 bg-gray-100 z-10">

                    <tr>

                      <th className="p-3 border">
                        Tag No
                      </th>

                      <th className="p-3 border">
                        Design No
                      </th>

                      <th className="p-3 border">
                        Category
                      </th>

                      <th className="p-3 border">
                        Product
                      </th>

                      <th className="p-3 border">
                        Metal
                      </th>

                      <th className="p-3 border">
                        Purity
                      </th>

                      <th className="p-3 border">
                        Gross Wt
                      </th>

                      <th className="p-3 border">
                        Net Wt
                      </th>

                      <th className="p-3 border">
                        Stone PCS
                      </th>

                      <th className="p-3 border">
                        Stone Weight
                      </th>

                      <th className="p-3 border">
                        Stone MRP
                      </th>

                      <th className="p-3 border">
                        Stone Rows
                      </th>

                    </tr>

                  </thead>

                  <tbody>

                    {previewData.preview?.map(
                      (
                        item: any,
                        index: number
                      ) => (
                        <tr key={index}>

                          <td className="p-3 border">
                            {item.tagNo}
                          </td>

                          <td className="p-3 border font-medium">
                            {item.designNo}
                          </td>

                          <td className="p-3 border">
                            {item.category}
                          </td>

                          <td className="p-3 border">
                            {item.name}
                          </td>

                          <td className="p-3 border">
                            {item.metalType}
                          </td>

                          <td className="p-3 border">
                            {item.purity}
                          </td>

                          <td className="p-3 border">
                            {item.grossWeight}
                          </td>

                          <td className="p-3 border">
                            {item.netWeight}
                          </td>

                          <td className="p-3 border">
                            {item.totalStonePcs}
                          </td>

                          <td className="p-3 border">
                            {item.totalStoneWeight}
                          </td>

                          <td className="p-3 border">
                            {item.totalStoneMrp}
                          </td>

                          <td className="p-3 border">
                            {item.stones}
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

          <h2 className="font-bold text-xl mb-4">
            Jewellery CSV Format
          </h2>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">

            <div className="space-y-2 text-sm">

              <p>
                ✅ Item No → Tag No
              </p>

              <p>
                ✅ Design No imported automatically
              </p>

              <p>
                ✅ Category created from Design
              </p>

              <p>
                ✅ Gold 22K → Metal Type + Purity
              </p>

              <p>
                ✅ Stone details imported automatically
              </p>

              <p>
                ✅ Existing Tag No = Update Product
              </p>

              <p>
                ✅ New Tag No = Create Product
              </p>

              <p>
                ✅ Image URL optional
              </p>

            </div>

            <div className="mt-5 overflow-auto">

              <table className="w-full border text-xs">

                <thead className="bg-gray-100">

                  <tr>
                    <th className="border p-2">
                      Item No
                    </th>

                    <th className="border p-2">
                      Design
                    </th>

                    <th className="border p-2">
                      Metal
                    </th>

                    <th className="border p-2">
                      Gross Wt
                    </th>

                    <th className="border p-2">
                      Net Wt
                    </th>

                    <th className="border p-2">
                      Stone
                    </th>

                    <th className="border p-2">
                      Image Url
                    </th>
                  </tr>

                </thead>

                <tbody>

                  <tr>

                    <td className="border p-2">
                      EAR261658659247
                    </td>

                    <td className="border p-2">
                      EARRING
                    </td>

                    <td className="border p-2">
                      Gold 22K
                    </td>

                    <td className="border p-2">
                      0.83
                    </td>

                    <td className="border p-2">
                      0.77
                    </td>

                    <td className="border p-2">
                      RND / SMALL / 30
                    </td>

                    <td className="border p-2">
                      /uploads/ear-ring.jpg
                    </td>

                  </tr>

                </tbody>

              </table>

            </div>

            <div className="mt-4 text-xs text-gray-600">

              Example Design No row:

              <div className="mt-1 font-mono">
                E-17981
              </div>

            </div>

          </div>

        </div>
      </div>
    </div>
  );
}