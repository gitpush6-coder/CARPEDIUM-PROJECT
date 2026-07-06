"use client";

import {
  BadgeDollarSign,
  CreditCard,
  Gift,
  Heart,
  MapPinned,
  MessageCircle,
  PackageCheck,
  Settings,
  ShieldCheck,
  Store,
  UserRound,
} from "lucide-react";
import { useViewportFlags } from "@/lib/useViewportFlags";

const accountCards = [
  {
    title: "Rewards Programme",
    description: "Gain access to exclusive rewards and experiences",
    icon: Gift,
  },
  {
    title: "My Orders",
    description: "View and track the progress of your order, or arrange an exchange or return",
    icon: PackageCheck,
  },
  {
    title: "Wish List",
    description: "Add items from the product pages and keep track of their availability",
    icon: Heart,
  },
  {
    title: "Inventory",
    description: "Quickly view and re-order your previous purchases",
    icon: Store,
  },
  {
    title: "Account Details",
    description: "View or change your sign-in information",
    icon: UserRound,
  },
  {
    title: "Address Book",
    description: "Manage your billing or delivery address",
    icon: MapPinned,
  },
  {
    title: "Card Wallet",
    description: "View and manage your payment methods",
    icon: CreditCard,
  },
  {
    title: "Store Credit",
    description: "Check your balance and transactions",
    icon: BadgeDollarSign,
  },
  {
    title: "Preferences",
    description: "View and manage your preferences",
    icon: Settings,
  },
  {
    title: "Privacy Settings",
    description: "View and manage your privacy settings",
    icon: ShieldCheck,
  },
];

function getDisplayName(user) {
  if (!user) {
    return "Customer";
  }

  if (user.firstName || user.lastName) {
    return [user.firstName, user.lastName].filter(Boolean).join(" ");
  }

  if (user.displayName) {
    return user.displayName;
  }

  if (user.email) {
    return user.email.split("@")[0];
  }

  return "Customer";
}

export default function AccountDashboard({ user }) {
  const { isMax1024, isMax768, isMax480 } = useViewportFlags();
  const displayName = getDisplayName(user);

  const gridColumns = isMax768
    ? "1fr"
    : isMax1024
      ? "repeat(2, minmax(0, 1fr))"
      : "repeat(3, minmax(0, 1fr))";

  return (
    <section
      style={{
        width: "100%",
        backgroundColor: "#ffffff",
        color: "#111111",
      }}
    >
      <div
        style={{
          minHeight: isMax480 ? "150px" : "210px",
          background:
            "linear-gradient(90deg, #dbe8e6 0%, #eef4f1 48%, #d7e4e1 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "36px 20px",
          textAlign: "center",
        }}
      >
        <h1
          style={{
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: isMax480 ? "28px" : "36px",
            fontWeight: 400,
            lineHeight: 1.2,
          }}
        >
          Welcome, {displayName}
        </h1>
      </div>

      <div
        style={{
          width: isMax480
            ? "calc(100% - 24px)"
            : isMax768
              ? "calc(100% - 32px)"
              : "calc(100% - 80px)",
          maxWidth: "1320px",
          margin: "0 auto",
          paddingTop: isMax480 ? "28px" : "52px",
          paddingBottom: isMax480 ? "44px" : "76px",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: gridColumns,
            gap: isMax480 ? "14px" : "16px",
          }}
        >
          {accountCards.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.title}
                type="button"
                style={{
                  minHeight: isMax480 ? "190px" : "244px",
                  border: "1px solid #cfcfcf",
                  backgroundColor: "#ffffff",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: isMax480 ? "24px 18px" : "32px 24px",
                  textAlign: "center",
                  color: "#111111",
                }}
              >
                <span
                  style={{
                    width: isMax480 ? "74px" : "96px",
                    height: isMax480 ? "74px" : "96px",
                    borderRadius: "50%",
                    backgroundColor: "#d9f0ef",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: "18px",
                  }}
                >
                  <Icon
                    size={isMax480 ? 34 : 44}
                    strokeWidth={1.35}
                    color="#333333"
                  />
                </span>

                <span
                  style={{
                    display: "block",
                    fontFamily: "Georgia, 'Times New Roman', serif",
                    fontSize: "16px",
                    marginBottom: "8px",
                  }}
                >
                  {item.title}
                </span>

                <span
                  style={{
                    display: "block",
                    maxWidth: "270px",
                    fontFamily: "Georgia, 'Times New Roman', serif",
                    fontSize: "13px",
                    lineHeight: 1.35,
                    color: "#333333",
                  }}
                >
                  {item.description}
                </span>
              </button>
            );
          })}
        </div>

        <div
          style={{
            height: "1px",
            backgroundColor: "#dddddd",
            marginTop: isMax480 ? "42px" : "72px",
            marginBottom: isMax480 ? "36px" : "58px",
          }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            fontFamily: "Georgia, 'Times New Roman', serif",
          }}
        >
          <span
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "50%",
              backgroundColor: "#f2f2f2",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "12px",
            }}
          >
            <MessageCircle size={22} strokeWidth={1.5} color="#555555" />
          </span>
          <p style={{ fontSize: "15px", marginBottom: "6px" }}>
            We&apos;re here to help
          </p>
          <button
            type="button"
            style={{
              border: "none",
              background: "transparent",
              color: "#111111",
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: "13px",
              textDecoration: "underline",
            }}
          >
            Contact us
          </button>
        </div>
      </div>
    </section>
  );
}
