"use client";

import { useEffect, useState } from "react";
import {
  HiOutlineHeart,
  HiOutlineMagnifyingGlass,
  HiOutlineMapPin,
  HiOutlineShoppingBag,
  HiOutlineUser,
} from "react-icons/hi2";
import { createPortal } from "react-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import AccountDropdown from "./AccountDropdown";
import SearchModal from "./SearchModal";
import { auth, db } from "@/lib/firebase";
import { useViewportFlags } from "@/lib/useViewportFlags";

const promoMessages = [
  "Guess what's just landed? Discover the latest arrivals now",
  "Premium menswear for every occasion - Shop Carpe Diem",
  "Summer essentials curated for Carpe Diem",
];

const getLocationText = (location) =>
  [location?.address, location?.city].filter(Boolean).join(", ") || "Add address";

export default function Header() {
  const { isMax768, isMax480 } = useViewportFlags();

  const [promoIndex, setPromoIndex] = useState(0);
  const [userLocation, setUserLocation] = useState(null);
  const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false);
  const [accountIconRect, setAccountIconRect] = useState(null);
  const [isHoveringIcon, setIsHoveringIcon] = useState(false);
  const [isHoveringDropdown, setIsHoveringDropdown] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  // Handle Escape key to close search
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape" && isSearchModalOpen) {
        setIsSearchModalOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isSearchModalOpen]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUserLocation(null);
        return;
      }

      try {
        const userSnapshot = await getDoc(doc(db, "users", firebaseUser.uid));
        if (!userSnapshot.exists()) {
          setUserLocation(null);
          return;
        }

        const userData = userSnapshot.data();
        setUserLocation({
          address: userData.address || "",
          city: userData.city || "",
        });
      } catch (error) {
        if (process.env.NODE_ENV === "development") {
          console.error("Unable to load user location:", error);
        }
        setUserLocation(null);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setPromoIndex((prev) => (prev + 1) % promoMessages.length);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  const locationText = getLocationText(userLocation);

  return (
    <header style={{ width: "100%", backgroundColor: "#ffffff" }}>
      <div
        style={{
          width: "100%",
          height: "32px",
          backgroundColor: "#CBCBCB",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "14px",
        }}
      >
        {promoMessages[promoIndex]}
      </div>

      <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
        <div
          style={{
            maxWidth: "1360px",
            width: "100%",
            paddingLeft: isMax480 ? "12px" : isMax768 ? "16px" : "32px",
            paddingRight: isMax480 ? "12px" : isMax768 ? "16px" : "32px",
            paddingTop: isMax768 ? "12px" : 0,
            paddingBottom: isMax768 ? "12px" : 0,
            height: isMax768 ? "auto" : "68px",
            minHeight: isMax768 ? "64px" : undefined,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "7px",
              color: "#000000",
              transform: isMax768 ? "none" : "translateX(-10px)",
              maxWidth: isMax480 ? "36px" : isMax768 ? "160px" : "280px",
              minWidth: 0,
            }}
          >
            <HiOutlineMapPin
              style={{
                fontSize: "20px",
                color: "#000000",
                flexShrink: 0,
              }}
            />
            <span
              title={locationText}
              style={{
                display: isMax480 ? "none" : undefined,
                fontSize: "14px",
                fontWeight: 400,
                color: "#000000",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                minWidth: 0,
              }}
            >
              {locationText}
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              lineHeight: 1,
              transform: isMax768 ? "none" : "translateX(64px)",
            }}
          >
            <h1
              style={{
                fontSize: isMax480 ? "20px" : isMax768 ? "24px" : "32px",
                letterSpacing: isMax480 ? "2px" : isMax768 ? "3px" : "4px",
                fontWeight: 500,
                fontFamily: "Times New Roman, serif",
              }}
            >
              CARPE DIEM
            </h1>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: isMax480 ? "10px" : isMax768 ? "14px" : "22px",
              fontSize: "14px",
              transform: isMax768 ? "none" : "translateX(2px)",
            }}
          >
            <button
              onClick={() => setIsSearchModalOpen(true)}
              style={{ display: "flex", alignItems: "center", gap: "8px" }}
            >
              <HiOutlineMagnifyingGlass style={{ fontSize: "18px" }} />
              <span style={{ display: isMax768 ? "none" : undefined }}>Search</span>
            </button>

            <button
              onClick={() => {
                window.location.href = "/wishlist";
              }}
            >
              <HiOutlineHeart style={{ fontSize: "18px" }} />
            </button>

            <button
              onClick={() => {
                window.location.href = "/shopping-bag";
              }}
            >
              <HiOutlineShoppingBag style={{ fontSize: "18px" }} />
            </button>

            <div
              style={{
                marginLeft: "8px",
                display: "flex",
                alignItems: "center",
                height: "100%",
              }}
              onMouseEnter={(event) => {
                setAccountIconRect(event.currentTarget.getBoundingClientRect());
                setIsHoveringIcon(true);
              }}
              onMouseLeave={() => {
                setIsHoveringIcon(false);
              }}
            >
              <button
                onClick={() => {
                  window.location.href = "/login";
                }}
              >
                <HiOutlineUser style={{ fontSize: "18px" }} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div style={{ height: "1px", backgroundColor: "#000000" }} />

      {typeof document !== "undefined" &&
        (isHoveringIcon || isHoveringDropdown) &&
        accountIconRect &&
        createPortal(
          <div
            style={{
              position: "fixed",
              top: accountIconRect.bottom + 8,
              left: accountIconRect.left - 350,
              zIndex: 99999,
            }}
            onMouseEnter={() => setIsHoveringDropdown(true)}
            onMouseLeave={() => setIsHoveringDropdown(false)}
          >
            <AccountDropdown />
          </div>,
          document.body
        )}

      {typeof document !== "undefined" &&
        isAccountDropdownOpen &&
        createPortal(
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 99998,
            }}
            onClick={() => setIsAccountDropdownOpen(false)}
          />,
          document.body
        )}

      {typeof document !== "undefined" &&
        isSearchModalOpen &&
        createPortal(
          <SearchModal
            isOpen={isSearchModalOpen}
            onClose={() => setIsSearchModalOpen(false)}
          />,
          document.body
        )}
    </header>
  );
}
