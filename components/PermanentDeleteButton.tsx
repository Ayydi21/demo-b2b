"use client";

type Props = {
  tagNo: string;
  productName: string;
};

export default function PermanentDeleteButton({
  tagNo,
  productName,
}: Props) {
  const handleDelete = () => {
    const confirmation = prompt(
      `⚠️ PERMANENT DELETE WARNING

Product: ${productName}
Tag No: ${tagNo}

This action cannot be undone.

Type DELETE to continue.`
    );

    if (confirmation !== "DELETE") {
      alert(
        "Permanent delete cancelled."
      );
      return;
    }

    const form =
      document.createElement("form");

    form.method = "POST";

    form.action =
      "/api/admin/products/permanent-delete";

    const tagNoInput =
      document.createElement("input");

    tagNoInput.type = "hidden";

    tagNoInput.name = "tagNo";

    tagNoInput.value = tagNo;

    form.appendChild(
      tagNoInput
    );

    document.body.appendChild(
      form
    );

    form.submit();
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      className="bg-red-700 text-white px-4 py-2 rounded-lg hover:bg-red-800"
    >
      Permanent Delete
    </button>
  );
}