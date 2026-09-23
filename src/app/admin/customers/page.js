"use client";

import { useEffect, useMemo, useState, useRef, useCallback } from "react";
import {
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlineMapPin,
  HiOutlineUsers,
  HiOutlineEnvelope,
  HiOutlinePhone,
  HiOutlineXMark,
  HiOutlineEye,
  HiOutlineEyeSlash,
} from "react-icons/hi2";
import { adminAuth, db, userManagementAuth } from "@/lib/firebase";
import { createUserWithEmailAndPassword, signOut, updateProfile } from "firebase/auth";
import { doc, setDoc, serverTimestamp, collection, query, where, getDocs, deleteDoc } from "firebase/firestore";
import AdminPage from "@/components/admin/common/AdminPage";
import AdminSearch from "@/components/admin/common/AdminSearch";
import AdminPrimaryButton from "@/components/admin/common/AdminPrimaryButton";
import AdminFormModal from "@/components/admin/form/AdminFormModal";
import AdminTable from "@/components/admin/common/AdminTable";
import EmptyState from "@/components/admin/common/EmptyState";
import LoadingState from "@/components/admin/common/LoadingState";
import AdminBreadcrumb from "@/components/admin/common/AdminBreadcrumb";
import DeleteDialog from "@/components/admin/common/DeleteDialog";
import { useViewportFlags } from "@/lib/useViewportFlags";

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [customerLoading, setCustomerLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);

  const isMounted = useRef(true);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const q = query(collection(db, "users"), where("role", "==", "USER"));
      const querySnapshot = await getDocs(q);

      const customersData = querySnapshot.docs.map((docItem) => {
        const data = docItem.data();
        return {
          id: docItem.id,
          name: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
          email: data.email || "",
          phone: data.phone || data.contactNumber || "",
          address: data.address || "",
          city: data.city || "",
          orders: 0,
          spent: "₹0",
        };
      });

      if (isMounted.current) setCustomers(customersData);
    } catch (error) {
      console.error("Unable to load customers:", error);
    } finally {
      if (isMounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    isMounted.current = true;
    // Defer fetch to avoid calling setState synchronously inside the effect
    const t = setTimeout(() => {
      if (isMounted.current) fetchCustomers();
    }, 0);
    return () => {
      clearTimeout(t);
      isMounted.current = false;
    };
  }, [fetchCustomers]);

  const filteredCustomers = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return customers;

    return customers.filter((customer) => {
      const haystack = [customer.name, customer.email, customer.phone, customer.address, customer.city]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [customers, searchTerm]);

  const requestDelete = (id) => {
    setPendingDeleteId(id);
    setDeleteDialogOpen(true);
  };

  

  const confirmDelete = async () => {
    if (!pendingDeleteId) return;

    try {
      let authDeleted = false;
      try {
        const token = await adminAuth.currentUser?.getIdToken();
        const response = await fetch("/api/auth/delete-user", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ uid: pendingDeleteId }),
        });

        if (response.ok) {
          authDeleted = true;
        }
      } catch (authError) {
        console.error("Unable to delete auth entry:", authError);
      }

      await deleteDoc(doc(db, "users", pendingDeleteId));
      setCustomers((current) => current.filter((customer) => customer.id !== pendingDeleteId));

      if (authDeleted) {
        alert("Customer deleted successfully!");
      }
    } catch (firestoreError) {
      alert("Failed to delete customer: " + (firestoreError?.message || "Unknown error"));
    } finally {
      setPendingDeleteId(null);
      setDeleteDialogOpen(false);
    }
  };

  return (
    <AdminPage
      title="Customers"
      description="Buyers across all orders & campaigns."
      actions={(
        <AdminBreadcrumb items={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Customers" }]} />
      )}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px", width: "100%", marginTop: "8px" }}>
        <AdminSearch
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search by name, email, address, city..."
        />
        <AdminPrimaryButton type="button" onClick={() => setShowModal(true)}>
          Add Customer
        </AdminPrimaryButton>
      </div>

      {/* <div style={{ marginTop: "24px", color: "#7f7f7f", fontSize: "14px", fontWeight: 500 }}>
        Total: {filteredCustomers.length}
      </div> */}

      {loading ? (
        <LoadingState message="Loading customers..." />
      ) : filteredCustomers.length === 0 ? (
        <EmptyState title="No customers found" description="Try a different search term or add a customer manually." icon={HiOutlineUsers} />
      ) : (
        <AdminTable
          headers={["CUSTOMER", "CONTACT", "ADDRESS", "ORDERS", "SPENT", "ACTIONS"]}
          containerStyle={{ borderRadius: "16px", border: "1px solid #7f7f7f", marginTop: "24px" }}
          theadStyle={{ background: "#f5f5f5", color: "#000000", textAlign: "left", fontSize: "14px", fontWeight: 700, letterSpacing: "0.1em", borderBottom: "1px solid #7f7f7f" }}
          thStyle={{ padding: "16px 20px" }}
        >
          {filteredCustomers.map((customer) => (
            <tr key={customer.id} style={{ borderBottom: "1px solid #f3f4f6" }}>
              <td style={{ padding: "16px 20px" }}>
                <div style={{ fontWeight: 600 }}>{customer.name || "Unnamed customer"}</div>
                <div style={{ color: "#6b7280", fontSize: "13px", marginTop: "4px" }}>{customer.email}</div>
              </td>
              <td style={{ padding: "16px 20px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <HiOutlineEnvelope size={14} />
                  <span>{customer.email}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "6px" }}>
                  <HiOutlinePhone size={14} />
                  <span>{customer.phone}</span>
                </div>
              </td>
              <td style={{ padding: "16px 20px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <HiOutlineMapPin size={14} />
                  <span>{customer.address || "—"}</span>
                </div>
                <div style={{ color: "#6b7280", fontSize: "13px", marginTop: "4px" }}>{customer.city || "—"}</div>
              </td>
              <td style={{ padding: "16px 20px" }}>{customer.orders}</td>
              <td style={{ padding: "16px 20px" }}>{customer.spent}</td>
              <td style={{ padding: "16px 20px" }}>
                <button type="button" onClick={() => requestDelete(customer.id)} style={{ border: "none", background: "transparent", color: "#b91c1c", cursor: "pointer" }}>
                  <HiOutlineTrash size={18} />
                </button>
              </td>
            </tr>
          ))}
        </AdminTable>
      )}

      {showModal && (
        <CustomerForm
          onClose={() => setShowModal(false)}
          onSuccess={fetchCustomers}
          loading={customerLoading}
          setLoading={setCustomerLoading}
        />
      )}

      <DeleteDialog
        isOpen={deleteDialogOpen}
        title="Delete customer"
        message="This will remove the selected customer from the admin list."
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => {
          setDeleteDialogOpen(false);
          setPendingDeleteId(null);
        }}
      />
    </AdminPage>
  );
}

function CustomerForm({ onClose = () => {}, onSuccess = () => {}, loading = false, setLoading = () => {} }) {
  const { isMax768 } = useViewportFlags();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    firstName: "",
    lastName: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
    newsletter: true,
  });

  // Helper function to capitalize first letter
  const capitalizeFirstLetter = (str) => {
    if (!str) return "";
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  // Helper function to validate password
  const validatePassword = (password) => {
    if (!password) return "";
    if (password.length < 8) return "Password must be at least 8 characters";
    if (!/[A-Z]/.test(password)) return "Password must contain an uppercase letter";
    if (!/\d/.test(password)) return "Password must contain a number";
    return "";
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    // Validation for phone (exactly 10 digits)
    if (name === "phone") {
      const digitsOnly = value.replace(/\D/g, "");
      if (digitsOnly.length > 10) {
        setErrors((prev) => ({
          ...prev,
          phone: "Phone number must be exactly 10 digits",
        }));
        setFormData((prev) => ({
          ...prev,
          phone: digitsOnly.slice(0, 10),
        }));
        return;
      }
      if (value && !/^\d*$/.test(value)) {
        setErrors((prev) => ({
          ...prev,
          phone: "Only numbers allowed",
        }));
        return;
      } else if (digitsOnly.length > 0 && digitsOnly.length < 10) {
        setErrors((prev) => ({
          ...prev,
          phone: `${10 - digitsOnly.length} more digits required`,
        }));
      } else if (digitsOnly.length === 10) {
        setErrors((prev) => ({
          ...prev,
          phone: "",
        }));
      } else {
        setErrors((prev) => ({
          ...prev,
          phone: "",
        }));
      }
    }

    // Validation for pincode (exactly 6 digits)
    if (name === "pincode") {
      const digitsOnly = value.replace(/\D/g, "");
      if (digitsOnly.length > 6) {
        setErrors((prev) => ({
          ...prev,
          pincode: "Pincode must be exactly 6 digits",
        }));
        setFormData((prev) => ({
          ...prev,
          pincode: digitsOnly.slice(0, 6),
        }));
        return;
      }
      if (value && !/^\d*$/.test(value)) {
        setErrors((prev) => ({
          ...prev,
          pincode: "Only numbers allowed",
        }));
        return;
      } else if (digitsOnly.length > 0 && digitsOnly.length < 6) {
        setErrors((prev) => ({
          ...prev,
          pincode: `${6 - digitsOnly.length} more digits required`,
        }));
      } else if (digitsOnly.length === 6) {
        setErrors((prev) => ({
          ...prev,
          pincode: "",
        }));
      } else {
        setErrors((prev) => ({
          ...prev,
          pincode: "",
        }));
      }
    }

    // Validation for password
    if (name === "password") {
      const passwordError = validatePassword(value);
      setErrors((prev) => ({
        ...prev,
        password: passwordError,
      }));
    }

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handlePhoneKeyDown = (e) => {
    const allowedKeys = [
      "Backspace",
      "Delete",
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "ArrowDown",
      "Tab",
      "Home",
      "End",
    ];

    if (allowedKeys.includes(e.key) || e.ctrlKey || e.metaKey) {
      return;
    }

    const hasSelection = e.currentTarget.selectionStart !== e.currentTarget.selectionEnd;

    if (/^\d$/.test(e.key) && e.currentTarget.value.length >= 10 && !hasSelection) {
      e.preventDefault();
      setErrors((prev) => ({
        ...prev,
        phone: "Only 10 characters allowed",
      }));
    }
  };

  const handlePincodeKeyDown = (e) => {
    const allowedKeys = [
      "Backspace",
      "Delete",
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "ArrowDown",
      "Tab",
      "Home",
      "End",
    ];

    if (allowedKeys.includes(e.key) || e.ctrlKey || e.metaKey) {
      return;
    }

    const hasSelection = e.currentTarget.selectionStart !== e.currentTarget.selectionEnd;

    if (/^\d$/.test(e.key) && e.currentTarget.value.length >= 6 && !hasSelection) {
      e.preventDefault();
      setErrors((prev) => ({
        ...prev,
        pincode: "Only 6 characters allowed",
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const phoneError = formData.phone.length === 10 ? "" : "Phone number must be exactly 10 digits";
    const pincodeError = formData.pincode.length === 6 ? "" : "Pincode must be exactly 6 digits";

    if (phoneError || pincodeError) {
      setErrors((prev) => ({
        ...prev,
        phone: phoneError,
        pincode: pincodeError,
      }));
      alert("Please fix the errors in the form before submitting.");
      return;
    }

    // Validate phone, pincode, and password
    if (errors.phone || errors.pincode || errors.password) {
      alert("Please fix the errors in the form before submitting.");
      return;
    }

    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(
        userManagementAuth,
        formData.email,
        formData.password
      );

      const firebaseUser = userCredential.user;

      await updateProfile(userCredential.user, {
        displayName: `${formData.firstName} ${formData.lastName}`,
      });

      await setDoc(doc(db, "users", firebaseUser.uid), {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        firstName: capitalizeFirstLetter(formData.firstName),
        lastName: capitalizeFirstLetter(formData.lastName),
        phone: formData.phone,
        address: capitalizeFirstLetter(formData.address),
        city: capitalizeFirstLetter(formData.city),
        pincode: formData.pincode,
        newsletter: formData.newsletter,
        role: "USER",
        createdAt: serverTimestamp(),
      });

      await signOut(userManagementAuth);

      alert("Customer created successfully!");
      setFormData({
        email: "",
        password: "",
        firstName: "",
        lastName: "",
        phone: "",
        address: "",
        city: "",
        pincode: "",
        newsletter: true,
      });
      setErrors({});
      onSuccess();
      onClose();
    } catch (error) {
      setLoading(false);

      if (error.code === "auth/email-already-in-use") {
        alert("Email already exists");
      } else if (error.code === "auth/weak-password") {
        alert("Password is too weak");
      } else if (error.code === "auth/invalid-email") {
        alert("Invalid email");
      } else {
        alert(error.message);
      }
    }
  };

  const inputStyle = {
    width: "100%",
    height: "46px",
    background: "#ffffff",
    border: "1px solid #7f7f7f",
    borderRadius: "14px",
    padding: "0 14px",
    color: "#000000",
    outline: "none",
    fontSize: "15px",
    fontFamily: "Times New Roman, serif",
  };

  const labelStyle = {
    fontSize: "12px",
    color: "#4b5563",
    fontWeight: 700,
    marginBottom: "8px",
    display: "block",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
  };

  return (
    <AdminFormModal
      isOpen
      title="Add customer"
      submitButtonText={loading ? "Creating..." : "Create customer"}
      loading={loading}
      formId="customer-form"
      onClose={onClose}
    >
      <form id="customer-form" onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", minHeight: "100%" }}>
        <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: isMax768 ? "1fr" : "1fr 1fr", gap: "20px 16px" }}>
          <div>
            <label style={labelStyle}>First Name</label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                style={inputStyle}
                placeholder="John"
                required
              />
            </div>
            <div>
              <label style={labelStyle}>Last Name</label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                style={inputStyle}
                placeholder="Doe"
                required
              />
            </div>
            <div>
              <label style={labelStyle}>Phone</label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                onKeyDown={handlePhoneKeyDown}
                inputMode="numeric"
                maxLength="10"
                style={{
                  ...inputStyle,
                  border: errors.phone ? "1px solid #dc2626" : "1px solid #7f7f7f",
                }}
                placeholder="9876543210"
                required
              />
              {errors.phone && (
                <p style={{ fontSize: "12px", color: "#dc2626", marginTop: "6px", margin: "6px 0 0 0" }}>
                  {errors.phone}
                </p>
              )}
            </div>
            <div>
              <label style={labelStyle}>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                style={inputStyle}
                placeholder="john@example.com"
                required
              />
            </div>
            <div style={{ gridColumn: "1 / span 2" }}>
              <label style={labelStyle}>Password</label>
              <div style={{ position: "relative" }}>
                <input
                  type={passwordVisible ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter password"
                  style={{
                    ...inputStyle,
                    border: errors.password ? "1px solid #dc2626" : "1px solid #7f7f7f",
                  }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setPasswordVisible(!passwordVisible)}
                  style={{
                    position: "absolute",
                    right: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: "4px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {passwordVisible ? (
                    <HiOutlineEye size={20} color="#666666" />
                  ) : (
                    <HiOutlineEyeSlash size={20} color="#666666" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p style={{ fontSize: "12px", color: "#dc2626", marginTop: "6px", margin: "6px 0 0 0" }}>
                  {errors.password}
                </p>
              )}
              <p style={{ fontSize: "11px", color: "#666666", marginTop: "6px", margin: "6px 0 0 0" }}>
                Your password must be eight characters or more and contain an uppercase letter and number
              </p>
            </div>
            <div>
              <label style={labelStyle}>City</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                style={inputStyle}
                placeholder="Pune"
                required
              />
            </div>
            <div>
              <label style={labelStyle}>Pin Code</label>
              <input
                type="text"
                name="pincode"
                value={formData.pincode}
                onChange={handleChange}
                onKeyDown={handlePincodeKeyDown}
                inputMode="numeric"
                maxLength="6"
                style={{
                  ...inputStyle,
                  border: errors.pincode ? "1px solid #dc2626" : "1px solid #7f7f7f",
                }}
                placeholder="411001"
                required
              />
              {errors.pincode && (
                <p style={{ fontSize: "12px", color: "#dc2626", marginTop: "6px", margin: "6px 0 0 0" }}>
                  {errors.pincode}
                </p>
              )}
            </div>
            <div style={{ gridColumn: "1 / span 2" }}>
              <label style={labelStyle}>Address</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                rows={1}
                placeholder="Enter complete address"
                style={{
                  width: "100%",
                  background: "#ffffff",
                  border: "1px solid #7f7f7f",
                  borderRadius: "14px",
                  padding: "14px",
                  color: "#000000",
                  resize: "vertical",
                  outline: "none",
                  fontFamily: "Times New Roman, serif",
                }}
                required
              />
            </div>
          </div>
        </div>
      </form>
    </AdminFormModal>
  );
}
