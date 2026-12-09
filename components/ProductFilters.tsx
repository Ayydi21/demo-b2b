"use client";

import { useRouter } from "next/navigation";

type Props = {
  search: string;
  category: string;
  sort: string;
  pageSize: number;
};

export default function ProductFilters({
  search,
  category,
  sort,
  pageSize,
}: Props) {
  const router = useRouter();

  const updateFilters = (
    updates: {
      sort?: string;
      limit?: string;
    }
  ) => {
    const params =
      new URLSearchParams();

    params.set("page", "1");

    if (search) {
      params.set(
        "search",
        search
      );
    }

    if (category) {
      params.set(
        "category",
        category
      );
    }

    params.set(
      "sort",
      updates.sort ?? sort
    );

    params.set(
      "limit",
      updates.limit ??
        pageSize.toString()
    );

    router.push(
      `/products?${params.toString()}`
    );
  };

  return (
    <div className="flex flex-wrap gap-4 items-center justify-end">
      <select
        value={pageSize}
        onChange={(e) =>
          updateFilters({
            limit:
              e.target.value,
          })
        }
        className="border rounded-lg px-4 py-2"
      >
        <option value="12">
          Show 12
        </option>

        <option value="24">
          Show 24
        </option>

        <option value="48">
          Show 48
        </option>

        <option value="96">
          Show 96
        </option>
      </select>

      <select
        value={sort}
        onChange={(e) =>
          updateFilters({
            sort:
              e.target.value,
          })
        }
        className="border rounded-lg px-4 py-2"
      >
        <option value="latest">
          Latest
        </option>

        <option value="weightAsc">
          Weight: Low → High
        </option>

        <option value="weightDesc">
          Weight: High → Low
        </option>

        <option value="nameAsc">
          Name: A → Z
        </option>

        <option value="nameDesc">
          Name: Z → A
        </option>
      </select>
    </div>
  );
}
