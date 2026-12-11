"use client";

import Link from "next/link";
import { useState } from "react";

type Product = {
  id: string;
  tagNo: string;
  designNo: string;
  name: string;

  grossWeight: number;

  netWeight: number;

  metalType: string | null;

  purity: string | null;

  makingCharge: number | null;

  wastagePercent: number | null;

  price: number;

  stockQty: number;

  category: {
    name: string;
  } | null;
};

export default function ProductTable({
  products,
}: {
  products: Product[];
}) {
  const [selectedIds, setSelectedIds] =
    useState<string[]>([]);

  const [showDeleteModal, setShowDeleteModal] =
    useState(false);

  const [deleting, setDeleting] =
    useState(false);

  const [currentPage, setCurrentPage] =
    useState(1);

    const [pageSize, setPageSize] =
    useState(10);

    const [search, setSearch] =
    useState("");

    const [sortBy, setSortBy] =
    useState("name");

  const filteredProducts =
    products.filter((product) =>
      [
        product.name,
        product.tagNo,
        product.designNo,
        product.purity,
        product.metalType,
      ]
        .join(" ")
        .toLowerCase()
        .includes(
          search.toLowerCase()
        )
    );

    const sortedProducts = [
    ...filteredProducts,
    ].sort((a, b) => {
    switch (sortBy) {
        case "weightAsc":
          return (
            a.grossWeight  -
            b.grossWeight
          );

        case "weightDesc":
          return (
            b.grossWeight -
            a.grossWeight
          );

        case "stockAsc":
        return (
            a.stockQty -
            b.stockQty
        );

        case "stockDesc":
        return (
            b.stockQty -
            a.stockQty
        );

        default:
        return a.name.localeCompare(
            b.name
        );
    }
    });

    const totalPages =
    Math.max(
        1,
        Math.ceil(
        sortedProducts.length /
            pageSize
        )
    );

    const paginatedProducts =
    sortedProducts.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

  const allSelected =
    paginatedProducts.length > 0 &&
    paginatedProducts.every((p) =>
      selectedIds.includes(p.id)
    );

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds((prev) =>
        prev.filter(
          (id) =>
            !paginatedProducts.some(
              (p) => p.id === id
            )
        )
      );
    } else {
      const ids =
        paginatedProducts.map(
          (p) => p.id
        );

      setSelectedIds((prev) => [
        ...new Set([
          ...prev,
          ...ids,
        ]),
      ]);
    }
  };

  const toggleProduct = (
    id: string
  ) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter(
            (x) => x !== id
          )
        : [...prev, id]
    );
  };

  const handleBulkDelete =
    async () => {
      try {
        setDeleting(true);

        const response =
          await fetch(
            "/api/admin/products/bulk-soft-delete",
            {
              method: "POST",
              headers: {
                "Content-Type":
                  "application/json",
              },
              body: JSON.stringify({
                ids: selectedIds,
              }),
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

        window.location.reload();
      } catch (error: any) {
        alert(
          error.message ||
            "Delete failed"
        );
      } finally {
        setDeleting(false);
      }
    };

  return (
    <>
      {selectedIds.length > 0 && (
        <div className="mb-6 flex items-center justify-between bg-red-50 border border-red-200 p-4 rounded-lg">
          <div className="font-medium">
            {selectedIds.length} product(s)
            selected
          </div>

          <button
            onClick={() =>
              setShowDeleteModal(
                true
              )
            }
            className="bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700"
          >
            Delete Selected
          </button>
        </div>
      )}

      <div className="mb-6 flex flex-wrap gap-4 items-center justify-between">
        <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => {
            setSearch(
                e.target.value
            );
            setCurrentPage(1);
            }}
            className="border rounded-lg px-4 py-2 w-80"
        />

        <div className="flex gap-3">
            <select
            value={pageSize}
            onChange={(e) => {
                setPageSize(
                Number(
                    e.target.value
                )
                );
                setCurrentPage(1);
            }}
            className="border rounded-lg px-3 py-2"
            >
            <option value={10}>
                Show 10
            </option>

            <option value={25}>
                Show 25
            </option>

            <option value={50}>
                Show 50
            </option>

            <option value={100}>
                Show 100
            </option>
            </select>

            <select
            value={sortBy}
            onChange={(e) =>
                setSortBy(
                e.target.value
                )
            }
            className="border rounded-lg px-3 py-2"
            >
            <option value="name">
                Name A-Z
            </option>

            <option value="weightAsc">
              Weight Low-High
            </option>

            <option value="weightDesc">
              Weight High-Low
            </option>

            <option value="stockAsc">
                Stock Low-High
            </option>

            <option value="stockDesc">
                Stock High-Low
            </option>
            </select>
        </div>
        </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 w-12">
                <input
                  type="checkbox"
                  checked={
                    allSelected
                  }
                  onChange={
                    toggleSelectAll
                  }
                />
              </th>

              <th className="p-4 text-left">
                Tag No
              </th>

              <th className="p-4 text-left">
                Design No
              </th>

              <th className="p-4 text-left">
                Product
              </th>

              <th className="p-4 text-left">
                Category
              </th>

              <th className="p-4 text-left">
                Metal
              </th>

              <th className="p-4 text-left">
                Purity
              </th>

              <th className="p-4 text-left">
                Weight (g)
              </th>

              <th className="p-4 text-left">
                Stock
              </th>


              <th className="p-4 text-left">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {paginatedProducts.map(
              (product) => (
                <tr
                  key={
                    product.id
                  }
                  className="border-t"
                >
                  <td className="p-4">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(
                        product.id
                      )}
                      onChange={() =>
                        toggleProduct(
                          product.id
                        )
                      }
                    />
                  </td>

                  <td className="p-4 font-medium">
                    {product.tagNo}
                  </td>

                  <td className="p-4">
                    {product.designNo}
                  </td>

                  <td className="p-4">
                    {product.name}
                  </td>

                  <td className="p-4">
                    {product
                      .category
                      ?.name ??
                      "No Category"}
                  </td>

                  <td className="p-4">
                    {product.metalType ||
                      "-"}
                  </td>

                  <td className="p-4">
                    {product.purity ||
                      "-"}
                  </td>

                  <td className="p-4">
                    <div>
                      <strong>Gross:</strong>{" "}
                      {product.grossWeight ?? 0} g
                    </div>

                    <div>
                      <strong>Net:</strong>{" "}
                      {product.netWeight ?? 0} g
                    </div>
                  </td>

                  <td className="p-4">
                    {product.stockQty <= 5 ? (
                        <span className="text-red-600 font-bold">
                        ⚠ {product.stockQty}
                        </span>
                    ) : (
                        product.stockQty
                    )}
                  </td>

                  <td className="p-4">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="bg-yellow-500 text-white px-3 py-1 rounded"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              )
            )}

            {filteredProducts.length === 0 && (
              <tr>
                <td
                  colSpan={8}
                  className="text-center p-8 text-gray-500"
                >
                  No products found.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Pagination */}

        {totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t">
            <button
              disabled={
                currentPage === 1
              }
              onClick={() =>
                setCurrentPage(
                  currentPage - 1
                )
              }
              className="px-4 py-2 border rounded disabled:opacity-50"
            >
              Previous
            </button>

            <span>
              Page {currentPage} of{" "}
              {totalPages}
            </span>

            <button
              disabled={
                currentPage ===
                totalPages
              }
              onClick={() =>
                setCurrentPage(
                  currentPage + 1
                )
              }
              className="px-4 py-2 border rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Custom Delete Modal */}

      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-3">
              Delete Products
            </h2>

            <p className="text-gray-600 mb-6">
              Are you sure you want
              to delete{" "}
              <strong>
                {
                  selectedIds.length
                }
              </strong>{" "}
              selected product(s)?
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() =>
                  setShowDeleteModal(
                    false
                  )
                }
                className="px-4 py-2 bg-gray-200 rounded-lg"
              >
                Cancel
              </button>

              <button
                disabled={
                  deleting
                }
                onClick={async () => {
                  setShowDeleteModal(
                    false
                  );
                  await handleBulkDelete();
                }}
                className="px-4 py-2 bg-red-600 text-white rounded-lg"
              >
                {deleting
                  ? "Deleting..."
                  : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}