"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import {
  HiOutlineBanknotes,
  HiOutlineClipboardDocumentList,
  HiOutlineClock,
  HiOutlineExclamationTriangle,
  HiOutlinePhoto,
  HiOutlineShoppingBag,
  HiOutlineTicket,
  HiOutlineUsers,
} from "react-icons/hi2";
import { db } from "@/lib/firebase";

const money = (value) =>
  `Rs. ${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const getStockTotal = (product) => {
  if (Array.isArray(product.variants) && product.variants.length) {
    return product.variants.reduce(
      (total, variant) => total + (Number(variant.stock) || 0),
      0
    );
  }

  return Number(product.stock) || 0;
};

const linkStyle = {
  background: "transparent",
  border: "none",
  color: "#0066cc",
  fontSize: "16px",
  fontWeight: 500,
  cursor: "pointer",
  padding: "0",
  transition: "color 0.2s ease",
  fontFamily: "Times New Roman, serif",
  textDecoration: "none",
};

export default function DashboardPage() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [banners, setBanners] = useState([]);

  useEffect(() => {
    const unsubscribers = [
      onSnapshot(collection(db, "orders"), (snapshot) =>
        setOrders(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })))
      ),
      onSnapshot(collection(db, "products"), (snapshot) =>
        setProducts(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })))
      ),
      onSnapshot(query(collection(db, "users"), where("role", "==", "USER")), (snapshot) =>
        setCustomers(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })))
      ),
      onSnapshot(collection(db, "coupons"), (snapshot) =>
        setCoupons(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })))
      ),
      onSnapshot(collection(db, "banners"), (snapshot) =>
        setBanners(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })))
      ),
    ];

    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, []);

  const {
    stats,
    pendingOrders,
    recentOrders,
    lowStockProducts,
    recentCustomers,
  } = useMemo(() => {
    const revenue = orders.reduce(
      (total, order) => total + (Number(order.total ?? order.amount) || 0),
      0
    );
    const pending = orders.filter((order) =>
      ["Confirmed", "Packed", "pending"].includes(order.status)
    );
    const lowStock = products.filter((product) => getStockTotal(product) <= 5);
    const activeCoupons = coupons.filter((coupon) => coupon.active).length;
    const activeBanners = banners.filter((banner) => banner.active).length;

    return {
      stats: [
        {
          title: "TOTAL ORDERS",
          value: orders.length,
          icon: HiOutlineClipboardDocumentList,
        },
        {
          title: "TOTAL REVENUE",
          value: money(revenue),
          icon: HiOutlineBanknotes,
        },
        {
          title: "TOTAL PRODUCTS",
          value: products.length,
          icon: HiOutlineShoppingBag,
        },
        {
          title: "TOTAL CUSTOMERS",
          value: customers.length,
          icon: HiOutlineUsers,
        },
        {
          title: "PENDING ORDERS",
          value: pending.length,
          icon: HiOutlineClock,
        },
        {
          title: "LOW STOCK PRODUCTS",
          value: lowStock.length,
          icon: HiOutlineExclamationTriangle,
        },
        {
          title: "ACTIVE COUPONS",
          value: activeCoupons,
          icon: HiOutlineTicket,
        },
        {
          title: "ACTIVE BANNERS",
          value: activeBanners,
          icon: HiOutlinePhoto,
        },
      ],
      pendingOrders: pending.slice(0, 4),
      recentOrders: orders.slice(0, 4),
      lowStockProducts: lowStock.slice(0, 4),
      recentCustomers: customers.slice(0, 4),
    };
  }, [orders, products, customers, coupons, banners]);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#ffffff",
        color: "#333333",
        fontFamily: "Times New Roman, serif",
      }}
    >
      <div style={{ padding: "32px" }}>
        <h1
          style={{
            fontSize: "32px",
            fontWeight: 600,
            letterSpacing: "-1px",
            margin: "0 0 8px 0",
            lineHeight: "1.2",
          }}
        >
          Dashboard
        </h1>

        <p
          style={{
            color: "#9ca3af",
            fontSize: "16px",
            margin: "0",
            fontWeight: 400,
            lineHeight: "1.5",
          }}
        >
          Live overview - orders, inquiries, messages and uploads update in real time.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "24px",
            marginTop: "32px",
          }}
        >
          {stats.map((item) => {
            const IconComponent = item.icon;
            return (
              <div
                key={item.title}
                style={{
                  background: "#ffffff",
                  border: "1px solid #7f7f7f",
                  borderRadius: "16px",
                  padding: "24px",
                  minHeight: "140px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  transition: "all 0.2s ease",
                }}
              >
                <div>
                  <p
                    style={{
                      fontSize: "12px",
                      letterSpacing: "1px",
                      color: "#000000",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      fontFamily: "Times New Roman, serif",
                    }}
                  >
                    {item.title}
                  </p>

                  <h3
                    style={{
                      fontSize: "32px",
                      fontWeight: 600,
                      marginTop: "12px",
                      margin: "12px 0 0 0",
                      color: "#000000",
                      fontFamily: "Times New Roman, serif",
                    }}
                  >
                    {item.value}
                  </h3>
                </div>

                <div
                  style={{
                    height: "48px",
                    width: "48px",
                    borderRadius: "10px",
                    border: "none",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "#000000",
                    flexShrink: 0,
                  }}
                >
                  <IconComponent size={24} color="#ffffff" />
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "24px",
            marginTop: "32px",
          }}
        >
          <DashboardPanel
            title="Pending orders"
            icon={HiOutlineClock}
            href="/admin/orders"
            emptyIcon={HiOutlineClock}
            emptyTitle="No pending orders"
            emptyText="Pending orders placed through checkout appear here for quick processing."
          >
            {pendingOrders.map((order) => (
              <PanelRow
                key={order.id}
                title={order.orderCode || order.id}
                meta={order.customerName || order.customerEmail || "Customer"}
                value={money(order.total ?? order.amount)}
              />
            ))}
          </DashboardPanel>

          <DashboardPanel
            title="Recent orders"
            icon={HiOutlineClipboardDocumentList}
            href="/admin/orders"
            emptyIcon={HiOutlineClipboardDocumentList}
            emptyTitle="No orders yet"
            emptyText="Orders placed through checkout appear here."
          >
            {recentOrders.map((order) => (
              <PanelRow
                key={order.id}
                title={order.orderCode || order.id}
                meta={order.customerName || order.customerEmail || "Customer"}
                value={money(order.total ?? order.amount)}
              />
            ))}
          </DashboardPanel>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "24px",
            marginTop: "24px",
          }}
        >
          <DashboardPanel
            title="Inventory alerts"
            icon={HiOutlineExclamationTriangle}
            href="/admin/inventory"
            emptyIcon={HiOutlineExclamationTriangle}
            emptyTitle="No inventory alerts"
            emptyText="Products with low stock appear here for quick restocking."
          >
            {lowStockProducts.map((product) => (
              <PanelRow
                key={product.id}
                title={product.name || product.title || "Untitled product"}
                meta={product.id}
                value={`${getStockTotal(product)} left`}
              />
            ))}
          </DashboardPanel>

          <DashboardPanel
            title="Customers"
            icon={HiOutlineUsers}
            href="/admin/customers"
            emptyIcon={HiOutlineUsers}
            emptyTitle="No customers yet"
            emptyText="Customers who create accounts or place orders appear here."
            taller
          >
            {recentCustomers.map((customer) => (
              <PanelRow
                key={customer.id}
                title={`${customer.firstName || ""} ${customer.lastName || ""}`.trim() || customer.email || "Customer"}
                meta={customer.email || customer.phone || customer.id}
                value={customer.city || ""}
              />
            ))}
          </DashboardPanel>
        </div>
      </div>
    </div>
  );
}

function DashboardPanel({
  title,
  icon: Icon,
  href,
  emptyIcon: EmptyIcon,
  emptyTitle,
  emptyText,
  children,
  taller = false,
}) {
  const items = Array.isArray(children) ? children.filter(Boolean) : children;
  const hasItems = Array.isArray(items) ? items.length > 0 : Boolean(items);

  return (
    <div
      style={{
        background: "#ffffff",
        border: "1px solid #000000",
        borderRadius: "16px",
        padding: "24px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "24px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <Icon size={24} color="#000000" />
          <h2
            style={{
              fontSize: "24px",
              fontWeight: 600,
              margin: 0,
              color: "#000000",
              fontFamily: "Times New Roman, serif",
            }}
          >
            {title}
          </h2>
        </div>

        <Link href={href} style={linkStyle}>
          View all
        </Link>
      </div>

      <div
        style={{
          height: taller ? "224px" : "208px",
          display: hasItems ? "block" : "flex",
          alignItems: "center",
          justifyContent: "center",
          overflowY: hasItems ? "auto" : "visible",
        }}
      >
        {hasItems ? (
          <div style={{ display: "grid", gap: "12px" }}>{items}</div>
        ) : (
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                marginBottom: "12px",
              }}
            >
              <EmptyIcon size={48} color="#7f7f7f" />
            </div>

            <h3
              style={{
                fontSize: "18px",
                fontWeight: 600,
                margin: 0,
                color: "#7f7f7f",
                fontFamily: "Times New Roman, serif",
              }}
            >
              {emptyTitle}
            </h3>

            <p
              style={{
                color: "#7f7f7f",
                fontSize: "14px",
                marginTop: "8px",
                margin: "8px 0 0 0",
                fontFamily: "Times New Roman, serif",
              }}
            >
              {emptyText}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function PanelRow({ title, meta, value }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: "16px",
        borderBottom: "1px solid #e5e5e5",
        paddingBottom: "10px",
      }}
    >
      <div style={{ minWidth: 0 }}>
        <div
          style={{
            color: "#000000",
            fontWeight: 700,
            fontSize: "15px",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {title}
        </div>
        <div
          style={{
            color: "#7f7f7f",
            fontSize: "13px",
            marginTop: "4px",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {meta}
        </div>
      </div>
      <strong style={{ color: "#000000", flexShrink: 0 }}>{value}</strong>
    </div>
  );
}
