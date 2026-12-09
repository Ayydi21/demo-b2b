"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  useParams,
  useRouter,
} from "next/navigation";

import {
  showSuccess,
  showError,
} from "@/src/lib/toast";

import toast from "react-hot-toast";

type Category = {
  id: string;
  name: string;
};

export default function EditProductPage() {
  const params = useParams();

  const productId =
    params.id as string;

  const router = useRouter();

  const [name, setName] =
    useState("");

  const [
    description,
    setDescription,
  ] = useState("");

  const [imageUrl, setImageUrl] =
    useState("");

  const [price, setPrice] =
    useState("");

  const [tagNo, setTagNo] =
    useState("");

  const [designNo, setDesignNo] =
    useState("");

  const [grossWeight, setGrossWeight] =
    useState("");

  const [netWeight, setNetWeight] =
    useState("");

  const [metalType, setMetalType] =
    useState("Gold");

  const [purity, setPurity] =
    useState("22KT");

  const [
    makingCharge,
    setMakingCharge,
  ] = useState("");

  const [
    wastagePercent,
    setWastagePercent,
  ] = useState("");

  const [stockQty, setStockQty] =
    useState("");

  const [
    categoryId,
    setCategoryId,
  ] = useState("");

  const [categories, setCategories] =
    useState<Category[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [
    imageUploading,
    setImageUploading,
  ] = useState(false);

  const [pageLoading, setPageLoading] =
    useState(true);

  useEffect(() => {
    loadCategories();
    loadProduct();
  }, []);

  async function loadCategories() {
    try {
      const response =
        await fetch(
          "/api/categories"
        );

      const data =
        await response.json();

      setCategories(data);
    } catch (error) {
      console.error(error);
    }
  }

  async function loadProduct() {
    try {

      const response =
        await fetch(
          `/api/products/${productId}`
        );

      if (!response.ok) {
        throw new Error(
          "Failed to load product"
        );
      }

      const product =
        await response.json();

      setName(product.name || "");

      setDescription(
        product.description || ""
      );

      setImageUrl(
        product.imageUrl || ""
      );

      setPrice(
        String(product.price || "")
      );

     setTagNo(
        product.tagNo || ""
      );

      setDesignNo(
        product.designNo || ""
      );

      setGrossWeight(
        String(
          product.grossWeight || ""
        )
      );

      setNetWeight(
        String(
          product.netWeight || ""
        )
      );

      setMetalType(
        product.metalType || "Gold"
      );

      setPurity(
        product.purity || "22KT"
      );

      setMakingCharge(
        String(product.makingCharge || "")
      );

      setWastagePercent(
        String(product.wastagePercent || "")
      );

      setStockQty(
        String(product.stockQty || "")
      );

      setCategoryId(
        product.categoryId || ""
      );
    } catch (error) {
      console.error(error);

      toast.dismiss();

      toast.error(
        "Failed to load product"
      );
    } finally {
      setPageLoading(false);
    }
  }


  async function handleImageUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file =
      e.target.files?.[0];

    if (!file) return;

    try {
      setImageUploading(true);

      const formData =
        new FormData();

      formData.append(
        "file",
        file
      );

      const response =
        await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            "Upload failed"
        );
      }

      setImageUrl(
        data.imageUrl
      );

      toast.dismiss();

      showSuccess(
        "Image uploaded successfully ✅"
      );
    } catch (error: any) {
      toast.dismiss();

toast.error(
        error.message ||
          "Upload failed"
      );
    } finally {
      setImageUploading(false);
    }
  }

  async function handleSubmit(
    e: React.FormEvent
  ) {
    e.preventDefault();

    try {
      setLoading(true);

      const response =
        await fetch(
          `/api/products/${productId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
            name,

            description,

            imageUrl,

            categoryId,

            tagNo,

            designNo,

            grossWeight:
              Number(grossWeight),

            netWeight:
              Number(netWeight),

            metalType,

            purity,

            makingCharge:
              Number(
                makingCharge || 0
              ),

            wastagePercent:
              Number(
                wastagePercent || 0
              ),

            price:
              Number(price || 0),

            stockQty:
              Number(stockQty),
          }),
          }
        );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            "Failed to update product"
        );
      }

      toast.dismiss();

      showSuccess(
        "Product updated successfully ✅"
      );

      router.push(
        "/admin/products"
      );
    } catch (error: any) {
      toast.dismiss();

toast.error(
        error.message
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    const confirmed =
      confirm(
        "Are you sure you want to delete this product?"
      );

    if (!confirmed) return;

    try {
      const response =
        await fetch(
          `/api/products/${productId}`,
          {
            method: "DELETE",
          }
        );

      if (!response.ok) {
        throw new Error(
          "Delete failed"
        );
      }
      toast.dismiss();
      showSuccess(
        "Product deleted ✅"
      );

      router.push(
        "/admin/products"
      );
    } catch (error) {
      toast.dismiss();

toast.error(
        "Failed to delete product"
      );
    }
  }

  if (pageLoading) {
    return (
      <div className="p-10">
        Loading product...
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-10">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">
          Edit Product
        </h1>

        <button
          onClick={handleDelete}
          className="bg-red-600 text-white px-4 py-2 rounded"
        >
          Delete
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        <div className="grid md:grid-cols-2 gap-4">

            <input
              type="text"
              placeholder="Tag No"
              value={tagNo}
              onChange={(e) =>
                setTagNo(
                  e.target.value
                )
              }
              className="w-full border p-3 rounded"
              required
            />

            <input
              type="text"
              placeholder="Design No"
              value={designNo}
              onChange={(e) =>
                setDesignNo(
                  e.target.value
                )
              }
              className="w-full border p-3 rounded"
              required
            />

          </div>

          <input
            type="text"
            placeholder="Item Name"
            value={name}
            onChange={(e) =>
              setName(
                e.target.value
              )
            }
            className="w-full border p-3 rounded"
            required
          />


        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) =>
            setDescription(
              e.target.value
            )
          }
          className="w-full border p-3 rounded"
          rows={4}
        />

        <div>
          <label className="block mb-2 font-medium">
            Category
          </label>

          <select
            value={categoryId}
            onChange={(e) =>
              setCategoryId(
                e.target.value
              )
            }
            className="w-full border p-3 rounded"
            required
          >
            <option value="">
              Select Category
            </option>

            {categories.map(
              (category) => (
                <option
                  key={category.id}
                  value={category.id}
                >
                  {category.name}
                </option>
              )
            )}
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Product Image
          </label>

          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="w-full border p-3 rounded"
          />

          {imageUploading && (
            <p className="text-blue-600 mt-2">
              Uploading image...
            </p>
          )}

          {imageUrl && (
            <div className="mt-4">
              <img
                src={imageUrl}
                alt="Product Preview"
                className="w-48 h-48 object-cover border rounded-lg"
              />

              <p className="text-sm text-gray-500 mt-2">
                {imageUrl}
              </p>
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-4">

            <input
              type="number"
              step="0.001"
              placeholder="Gross Weight (g)"
              value={grossWeight}
              onChange={(e) =>
                setGrossWeight(
                  e.target.value
                )
              }
              className="w-full border p-3 rounded"
              required
            />

            <input
              type="number"
              step="0.001"
              placeholder="Net Weight (g)"
              value={netWeight}
              onChange={(e) =>
                setNetWeight(
                  e.target.value
                )
              }
              className="w-full border p-3 rounded"
              required
            />

          </div>

        <select
          value={metalType}
          onChange={(e) =>
            setMetalType(
              e.target.value
            )
          }
          className="w-full border p-3 rounded"
        >
          <option value="Gold">
            Gold
          </option>

          <option value="Silver">
            Silver
          </option>

          <option value="Platinum">
            Platinum
          </option>
        </select>

        <select
          value={purity}
          onChange={(e) =>
            setPurity(
              e.target.value
            )
          }
          className="w-full border p-3 rounded"
        >
          <option value="24KT">
            24KT
          </option>

          <option value="22KT">
            22KT
          </option>

          <option value="18KT">
            18KT
          </option>

          <option value="925">
            925 Silver
          </option>
        </select>

        <input
          type="number"
          placeholder="Making Charge"
          value={makingCharge}
          onChange={(e) =>
            setMakingCharge(
              e.target.value
            )
          }
          className="w-full border p-3 rounded"
        />

        <input
          type="number"
          placeholder="Wastage %"
          value={wastagePercent}
          onChange={(e) =>
            setWastagePercent(
              e.target.value
            )
          }
          className="w-full border p-3 rounded"
        />

        <input
          type="number"
          placeholder="Reference Price"
          value={price}
          onChange={(e) =>
            setPrice(
              e.target.value
            )
          }
          className="w-full border p-3 rounded"
        />


        <input
          type="number"
          placeholder="Stock Quantity"
          value={stockQty}
          onChange={(e) =>
            setStockQty(
              e.target.value
            )
          }
          className="w-full border p-3 rounded"
          required
        />

        <button
          type="submit"
          disabled={
            loading ||
            imageUploading
          }
          className="bg-blue-600 text-white px-6 py-3 rounded"
        >
          {loading
            ? "Updating..."
            : "Update Product"}
        </button>
      </form>
    </div>
  );
}