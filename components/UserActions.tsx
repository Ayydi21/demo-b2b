"use client";

import { useRouter } from "next/navigation";
import {
  showSuccess,
  showError,
} from "@/src/lib/toast";

interface Props {
  userId: string;
  status: string;
  isActive: boolean;
}

export default function UserActions({
  userId,
  status,
  isActive,
}: Props) {
  const router = useRouter();

  async function updateUser(
    payload: any,
    successMessage: string
  ) {
    try {
      const response =
        await fetch(
          `/api/admin/users/${userId}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify(
              payload
            ),
          }
        );

      if (!response.ok) {
        throw new Error();
      }

      showSuccess(
        successMessage
      );

      router.refresh();
    } catch {
      showError(
        "Operation failed"
      );
    }
  }

  return (
    <>
      {status ===
        "PENDING" && (
        <>
          <button
            onClick={() =>
              updateUser(
                {
                  status:
                    "APPROVED",
                },
                "User approved ✅"
              )
            }
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
          >
            Approve
          </button>

          <button
            onClick={() =>
              updateUser(
                {
                  status:
                    "REJECTED",
                },
                "User rejected"
              )
            }
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
          >
            Reject
          </button>
        </>
      )}

      {isActive ? (
        <button
          onClick={() =>
            updateUser(
              {
                isActive: false,
              },
              "User disabled"
            )
          }
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
        >
          Disable
        </button>
      ) : (
        <button
          onClick={() =>
            updateUser(
              {
                isActive: true,
              },
              "User enabled"
            )
          }
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
        >
          Enable
        </button>
      )}
    </>
  );
}