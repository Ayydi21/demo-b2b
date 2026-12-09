"use client";

import {
  useRouter,
  useSearchParams,
} from "next/navigation";

import {
  useEffect,
  useState,
} from "react";

type Category = {
  id: string;
  name: string;
};

export default function CategorySidebar() {
  const router = useRouter();

  const searchParams =
    useSearchParams();

  const selectedCategory =
    searchParams.get("category");

  const [categories, setCategories] =
    useState<Category[]>([]);

  useEffect(() => {
    async function loadCategories() {
      try {
        const response =
          await fetch("/api/categories");

        const data =
          await response.json();

        setCategories(data);
      } catch (error) {
        console.error(
          "Failed to load categories",
          error
        );
      }
    }

    loadCategories();
  }, []);

  useEffect(() => {
    const savedScroll =
      sessionStorage.getItem(
        "productsScroll"
      );

    if (savedScroll) {
      setTimeout(() => {
        window.scrollTo({
          top: Number(savedScroll),
          behavior: "instant" as ScrollBehavior,
        });
      }, 50);
    }
  }, [selectedCategory]);

  function titleCase(
    value: string
  ) {
    return value
      .toLowerCase()
      .replace(
        /\b\w/g,
        (c) =>
          c.toUpperCase()
      );
  }

  const navigateToCategory = (
    categoryName?: string
  ) => {
    sessionStorage.setItem(
      "productsScroll",
      String(window.scrollY)
    );

    if (!categoryName) {
      router.replace(
        "/products",
        {
          scroll: false,
        }
      );

      return;
    }

    router.push(
      `/products?category=${encodeURIComponent(
        categoryName
      )}`,
      {
        scroll: false,
      }
    );
  };

  return (
    <div className="bg-white rounded-xl shadow p-5">
      <h2 className="font-bold mb-4">
        Categories
      </h2>

      <ul className="space-y-3">

        <li
          onClick={() =>
            navigateToCategory()
          }
          className={`cursor-pointer px-2 py-1 rounded ${
            !selectedCategory
              ? "bg-blue-100 text-blue-700 font-bold"
              : "hover:text-blue-600"
          }`}
        >
          All Products
        </li>

        {categories.map(
          (category) => (
            <li
              key={category.id}
              onClick={() =>
                navigateToCategory(
                  category.name
                )
              }
              className={`cursor-pointer px-2 py-1 rounded ${
                selectedCategory ===
                category.name
                  ? "bg-blue-100 text-blue-700 font-bold"
                  : "hover:text-blue-600"
              }`}
            >
              {titleCase(category.name)}

            </li>
          )
        )}

      </ul>
    </div>
  );
}