"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  showSuccess,
  showError,
} from "@/src/lib/toast";

type Category = {
  id: string;
  name: string;
};

export default function NewProductPage() {
  const router = useRouter();

  const [name, setName] = useState("");

  const [tagNo, setTagNo] =
    useState("");

  const [designNo, setDesignNo] =
    useState("");

  const [grossWeight, setGrossWeight] =
    useState("");

  const [netWeight, setNetWeight] =
    useState("");

  const [description, setDescription] =
    useState("");

  const [imageUrl, setImageUrl] =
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

  const [price, setPrice] =
    useState("0");

  const [stockQty, setStockQty] =
    useState("");

  const [categoryId, setCategoryId] =
    useState("");

  const [categories, setCategories] =
    useState<Category[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [
    imageUploading,
    setImageUploading,
  ] = useState(false);

  useEffect(() => {
    async function loadCategories() {
      try {
        const response =
          await fetch("/api/categories");

        const data =
          await response.json();

        setCategories(data);
      } catch (error) {
        console.error(error);
      }
    }

    loadCategories();
  }, []);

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
        "Image uploaded successfully"
      );
    } catch (error: any) {
      console.error(error);

      toast.dismiss();

toast.error(
        error.message ||
          "Image upload failed"
      );
    } finally {
      setImageUploading(false);
    }
  }

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!categoryId) {
      toast.dismiss();

toast.error(
        "Please select a category"
      );
      return;
    }

    try {
      setLoading(true);

      const response =
        await fetch(
          "/api/products",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              tagNo,
              designNo,
              name,
              description,
              imageUrl,

              grossWeight:
                Number(grossWeight),

              netWeight:
                Number(netWeight),

              metalType,
              purity,

              makingCharge:
                Number(makingCharge || 0),

              wastagePercent:
                Number(
                  wastagePercent || 0
                ),

              price:
                Number(price || 0),

              stockQty:
                Number(stockQty),

              categoryId,
            }),
          }
        );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            "Failed to create product"
        );
      }
      toast.dismiss();
      showSuccess(
        "Product created successfully ✅"
      );

      router.push(
        "/admin/products"
      );
    } catch (error: any) {
      console.error(error);

      toast.dismiss();

toast.error(
        error.message ||
          "Failed to create product"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-10">
      <h1 className="text-4xl font-bold mb-8">
        Add New Product
      </h1>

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
            onChange={
              handleImageUpload
            }
            className="w-full border p-3 rounded"
          />

          {imageUploading && (
            <p className="mt-2 text-blue-600">
              Uploading image...
            </p>
          )}
        </div>

        {imageUrl && (
          <div>
            <img
              src={imageUrl}
              alt="Preview"
              className="w-48 h-48 object-cover border rounded-lg"
            />

            <p className="text-sm text-gray-500 mt-2">
              {imageUrl}
            </p>
          </div>
        )}

        <input
          type="number"
          placeholder="Price"
          value={price}
          onChange={(e) =>
            setPrice(
              e.target.value
            )
          }
          className="w-full border p-3 rounded"
          required
        />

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
            ? "Creating..."
            : "Create Product"}
        </button>
      </form>
    </div>
  );
}