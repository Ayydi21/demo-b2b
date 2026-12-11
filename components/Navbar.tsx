"use client";

import Link from "next/link";
import { useCartStore } from "@/store/cartStore";

import {
  useState,
  useEffect,
  useRef,
} from "react";

import {
  useSession,
  signOut,
} from "next-auth/react";

export default function Navbar() {
  const { data: session } =
    useSession();

  const [open, setOpen] =
    useState(false);

  const [
    mobileMenuOpen,
    setMobileMenuOpen,
  ] = useState(false);

  const dropdownRef =
    useRef<HTMLDivElement>(null);

  const items = useCartStore(
    (state) => state.items
  );

  const cartCount = items.reduce(
    (total, item) =>
      total + (item.quantity || 1),
    0
  );

  const isAdmin =
    (session?.user as any)?.role ===
    "ADMIN";

  useEffect(() => {
    function handleClickOutside(
      event: MouseEvent
    ) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(
          event.target as Node
        )
      ) {
        setOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  return (
    <>
      <nav className="bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

          <Link
            href={
              isAdmin
                ? "/admin"
                : "/"
            }
            className="text-2xl font-bold"
          >
            RAJKOS Jewels LLP
          </Link>

          {/* Mobile Menu Button */}

          <button
            type="button"
            className="md:hidden text-3xl"
            onClick={() =>
              setMobileMenuOpen(
                !mobileMenuOpen
              )
            }
          >
            ☰
          </button>

          {/* Desktop Menu */}

          <div className="hidden md:flex gap-6 items-center">

            <Link
              href={
                isAdmin
                  ? "/admin"
                  : "/"
              }
              className="hover:text-gray-300"
            >
              Home
            </Link>

            <Link
              href="/products"
              className="hover:text-gray-300"
            >
              Products
            </Link>

            {session &&
              !isAdmin && (
                <>
                  <Link
                    href="/cart"
                    className="relative hover:text-gray-300"
                  >
                    🛒 Cart

                    {cartCount >
                      0 && (
                      <span
                        className="
                        absolute
                        -top-2
                        -right-4
                        bg-red-500
                        text-white
                        text-xs
                        min-w-[20px]
                        h-5
                        flex
                        items-center
                        justify-center
                        rounded-full
                        px-1
                      "
                      >
                        {cartCount}
                      </span>
                    )}
                  </Link>

                  <Link
                    href="/orders"
                    className="hover:text-gray-300"
                  >
                    Orders
                  </Link>

                  <Link
                    href="/wishlist"
                    className="hover:text-gray-300"
                  >
                    Wishlist
                  </Link>
                </>
              )}

            {isAdmin && (
              <>
                <Link
                  href="/admin"
                  className="hover:text-gray-300"
                >
                  Dashboard
                </Link>

                <Link
                  href="/admin/orders"
                  className="hover:text-gray-300"
                >
                  Orders
                </Link>

                <Link
                  href="/admin/products"
                  className="hover:text-gray-300"
                >
                  Manage Products
                </Link>
              </>
            )}

            {session ? (
              <div
                className="relative"
                ref={dropdownRef}
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpen(!open)
                  }
                  className="flex items-center gap-2 hover:text-gray-300"
                >
                  👤
                  {
                    session.user
                      ?.name
                  }{" "}
                  ▼
                </button>

                {open && (
                  <div className="absolute right-0 mt-3 w-56 bg-white text-black rounded-lg shadow-lg overflow-hidden z-50">

                    <div className="px-4 py-3 border-b bg-gray-50">

                      <p className="font-semibold">
                        {
                          (
                            session.user as any
                          )
                            ?.name
                        }
                      </p>

                      <p className="text-xs text-gray-500 break-all">
                        {
                          (
                            session.user as any
                          )
                            ?.email
                        }
                      </p>

                    </div>

                    <Link
                      href="/profile"
                      onClick={() =>
                        setOpen(false)
                      }
                      className="block px-4 py-3 hover:bg-gray-100"
                    >
                      Profile
                    </Link>

                    {!isAdmin && (
                      <>
                        <Link
                          href="/profile/addresses"
                          onClick={() =>
                            setOpen(false)
                          }
                          className="block px-4 py-3 hover:bg-gray-100"
                        >
                          Addresses
                        </Link>

                        <Link
                          href="/orders"
                          onClick={() =>
                            setOpen(false)
                          }
                          className="block px-4 py-3 hover:bg-gray-100"
                        >
                          My Orders
                        </Link>
                      </>
                    )}

                    {isAdmin && (
                      <>
                        <Link
                          href="/admin"
                          onClick={() =>
                            setOpen(false)
                          }
                          className="block px-4 py-3 hover:bg-gray-100"
                        >
                          Admin Dashboard
                        </Link>

                        <Link
                          href="/admin/users"
                          onClick={() =>
                            setOpen(false)
                          }
                          className="block px-4 py-3 hover:bg-gray-100"
                        >
                          Manage Users
                        </Link>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);

                        try {
                          useCartStore
                            .getState?.()
                            ?.clearCart?.();
                        } catch {}

                        signOut({
                          callbackUrl:
                            "/",
                        });
                      }}
                      className="w-full text-left px-4 py-3 text-red-600 hover:bg-red-50"
                    >
                      Logout
                    </button>

                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="hover:text-gray-300"
              >
                Login
              </Link>
            )}

          </div>

        </div>
      </nav>

      {/* Mobile Menu */}

      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-900 text-white border-t border-slate-700">

          <div className="flex flex-col">

            <Link
              href={
                isAdmin
                  ? "/admin"
                  : "/"
              }
              className="px-6 py-4 border-b border-slate-700"
              onClick={() =>
                setMobileMenuOpen(
                  false
                )
              }
            >
              Home
            </Link>

            <Link
              href="/products"
              className="px-6 py-4 border-b border-slate-700"
              onClick={() =>
                setMobileMenuOpen(
                  false
                )
              }
            >
              Products
            </Link>

            {session &&
              !isAdmin && (
                <>
                  <Link
                    href="/cart"
                    className="px-6 py-4 border-b border-slate-700"
                    onClick={() =>
                      setMobileMenuOpen(
                        false
                      )
                    }
                  >
                    Cart ({cartCount})
                  </Link>

                  <Link
                    href="/orders"
                    className="px-6 py-4 border-b border-slate-700"
                    onClick={() =>
                      setMobileMenuOpen(
                        false
                      )
                    }
                  >
                    Orders
                  </Link>

                  <Link
                    href="/wishlist"
                    className="px-6 py-4 border-b border-slate-700"
                    onClick={() =>
                      setMobileMenuOpen(
                        false
                      )
                    }
                  >
                    Wishlist
                  </Link>

                  <Link
                    href="/profile"
                    className="px-6 py-4 border-b border-slate-700"
                    onClick={() =>
                      setMobileMenuOpen(
                        false
                      )
                    }
                  >
                    Profile
                  </Link>

                  <button
                    className="px-6 py-4 text-left text-red-400"
                    onClick={() =>
                      signOut({
                        callbackUrl:
                          "/",
                      })
                    }
                  >
                    Logout
                  </button>
                </>
              )}

            {!session && (
              <Link
                href="/login"
                className="px-6 py-4"
                onClick={() =>
                  setMobileMenuOpen(
                    false
                  )
                }
              >
                Login
              </Link>
            )}

          </div>

        </div>
      )}
    </>
  );
}