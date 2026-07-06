"use client";

import { useState, useEffect } from "react";
import {
  HiOutlineMagnifyingGlass,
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


export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch customers from Firestore
  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        setLoading(true);
        const q = query(collection(db, "users"), where("role", "==", "USER"));
        const querySnapshot = await getDocs(q);
        
        const customersData = querySnapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            name: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
            email: data.email || "",
            phone: data.phone || data.contactNumber || "",
            address: data.address || "",
            city: data.city || "",
            orders: 0,
            spent: "₹0",
          };
        });
        
        setCustomers(customersData);
      } catch (error) {
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  const handleDelete = async (id) => {
    // Show confirmation dialog
    const confirmed = window.confirm(
      "Are you sure you want to delete this customer? This action cannot be undone."
    );

    if (!confirmed) {
      return;
    }

    try {
      // First, delete from Firebase Authentication
      let authDeleted = false;
      try {
        const token = await adminAuth.currentUser?.getIdToken();
        const response = await fetch("/api/auth/delete-user", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ uid: id }),
        });

        const authData = await response.json();

        if (response.ok) {
          authDeleted = true;
        } else {
        }
      } catch (authError) {
        // Auth deletion failed, continue with Firestore deletion
      }

      // Then, delete from Firestore
      await deleteDoc(doc(db, "users", id));

      // Remove from UI immediately
      setCustomers((current) => current.filter((customer) => customer.id !== id));
      
      alert("Customer deleted successfully!");
    } catch (firestoreError) {
      alert("Failed to delete customer: " + (firestoreError?.message || "Unknown error"));
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "32px",
        background: "#ffffff",
        color: "#333333",
        fontFamily: "Times New Roman, serif",
      }}
    >
      <div style={{ marginBottom: "24px" }}>
        <h1
          style={{
            fontSize: "32px",
            fontWeight: 600,
            letterSpacing: "-1px",
            margin: "0 0 8px 0",
            lineHeight: "1.2",
            color: "#000000",
            fontFamily: "Times New Roman, serif",
          }}
        >
          Customers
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
          Buyers across all orders & campaigns.
        </p>
      </div>

      <div
        style={{
          background: "#ffffff",
          border: "1px solid #000000",
          borderRadius: "16px",
          padding: "24px",
          marginTop: "32px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "24px",
          }}
        >
          <div
            style={{
              position: "relative",
              minWidth: 0,
              flex: 1,
              width: "100%",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                left: "16px",
                display: "flex",
                alignItems: "center",
                color: "#7f7f7f",
              }}
            >
              <HiOutlineMagnifyingGlass size={18} color="#000000" />
            </div>

            <input
              type="search"
              placeholder="Search by name, email, address, city..."
              style={{
                width: "100%",
                borderRadius: "16px",
                border: "1px solid #7f7f7f",
                background: "#ffffff",
                color: "#000000",
                padding: "12px 16px 12px 44px",
                fontSize: "16px",
                outline: "none",
                minHeight: "48px",
                fontFamily: "Times New Roman, serif",
              }}
            />
          </div>

          <button
            type="button"
            onClick={() => setShowModal(true)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              borderRadius: "16px",
              background: "#f5f5f5",
              color: "#000000",
              padding: "12px 22px",
              fontSize: "16px",
              fontWeight: 600,
              border: "1px solid #7f7f7f",
              cursor: "pointer",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#000000";
              e.currentTarget.style.color = "#ffffff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "#f5f5f5";
              e.currentTarget.style.color = "#000000";
            }}
          >
            <HiOutlinePlus size={18} color="inherit" />
            Add Customer
          </button>
        </div>

        <div
          style={{
            marginTop: "24px",
            color: "#7f7f7f",
            fontSize: "14px",
            fontWeight: 500,
          }}
        >
          Total: {customers.length}
        </div>

        {customers.length === 0 ? (
          <div
            style={{
              marginTop: "24px",
              padding: "50px 0",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#000000",
                marginBottom: "16px",
              }}
            >
              <HiOutlineUsers size={48} />
            </div>
            <h2
              style={{
                fontSize: "28px",
                fontWeight: 600,
                margin: "0 0 12px 0",
                color: "#000000",
                fontFamily: "Times New Roman, serif",
              }}
            >
              No customers yet
            </h2>
            <p
              style={{
                margin: 0,
                color: "#7f7f7f",
                fontSize: "15px",
                lineHeight: 1.8,
                fontFamily: "Times New Roman, serif",
                textAlign: "center",
              }}
            >
              Add a customer manually or wait for one to appear here.
            </p>
          </div>
        ) : (
          <div
            style={{
              marginTop: "24px",
              overflowX: "auto",
              borderRadius: "16px",
              border: "1px solid #7f7f7f",
            }}
          >
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                minWidth: "920px",
              }}
            >
              <thead>
                <tr
                  style={{
                    background: "#f5f5f5",
                    color: "#000000",
                    textAlign: "left",
                    fontSize: "14px",
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    borderBottom: "1px solid #7f7f7f",
                  }}
                >
                  <th style={{ padding: "16px 20px", textAlign: "left" }}>CUSTOMER</th>
                  <th style={{ padding: "16px 20px", textAlign: "left" }}>CONTACT</th>
                  <th style={{ padding: "16px 20px", textAlign: "left" }}>ADDRESS</th>
                  <th style={{ padding: "16px 20px", textAlign: "left" }}>ORDERS</th>
                  <th style={{ padding: "16px 20px", textAlign: "left" }}>TOTAL SPENT</th>
                  <th style={{ padding: "16px 20px", textAlign: "left" }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer, index) => (
                  <tr
                    key={customer.id}
                    style={{
                      background: index % 2 === 0 ? "#ffffff" : "#fafafa",
                      borderBottom: "1px solid #e5e5e5",
                    }}
                  >
                    <td style={{ padding: "16px 20px", verticalAlign: "middle" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                        <div
                          style={{
                            width: "44px",
                            height: "44px",
                            borderRadius: "999px",
                            background: "#000000",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "#ffffff",
                            fontWeight: 700,
                            fontSize: "14px",
                          }}
                        >
                          {customer.name.charAt(0)}
                        </div>
                        <span style={{ fontWeight: 700, color: "#000000" }}>{customer.name}</span>
                      </div>
                    </td>
                    <td
                      style={{
                        padding: "16px 20px",
                        verticalAlign: "middle",
                        color: "#000000",
                        fontSize: "14px",
                      }}
                    >
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <HiOutlineEnvelope size={16} color="#000000" />
                          <span>{customer.email}</span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <HiOutlinePhone size={16} color="#000000" />
                          <span>{customer.phone}</span>
                        </div>
                      </div>
                    </td>
                    <td
                      style={{
                        padding: "16px 20px",
                        verticalAlign: "middle",
                        color: "#000000",
                        fontSize: "14px",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <HiOutlineMapPin size={16} color="#000000" />
                        <span>{customer.address}, {customer.city}</span>
                      </div>
                    </td>
                    <td
                      style={{
                        padding: "16px 20px",
                        verticalAlign: "middle",
                        color: "#000000",
                        fontWeight: 700,
                        fontSize: "14px",
                      }}
                    >
                      {customer.orders}
                    </td>
                    <td
                      style={{
                        padding: "16px 20px",
                        verticalAlign: "middle",
                        color: "#000000",
                        fontWeight: 700,
                        fontSize: "14px",
                      }}
                    >
                      {customer.spent}
                    </td>
                    <td style={{ padding: "16px 20px", verticalAlign: "middle" }}>
                      <button
                        type="button"
                        onClick={() => handleDelete(customer.id)}
                        style={{
                          border: "none",
                          background: "transparent",
                          color: "#000000",
                          cursor: "pointer",
                          padding: "8px",
                          display: "flex",
                          alignItems: "center",
                          borderRadius: "6px",
                          transition: "all 0.2s ease",
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = "#f5f5f5";
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = "transparent";
                        }}
                      >
                        <HiOutlineTrash size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <CustomerForm 
        open={showModal} 
        onClose={() => setShowModal(false)} 
        onSuccess={() => {
          // Refresh customers list after creating a new customer
          setLoading(true);
          const fetchCustomers = async () => {
            try {
              const q = query(collection(db, "users"), where("role", "==", "USER"));
              const querySnapshot = await getDocs(q);
              
              const customersData = querySnapshot.docs.map((doc) => {
                const data = doc.data();
                return {
                  id: doc.id,
                  name: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
                  email: data.email || "",
                  phone: data.phone || data.contactNumber || "",
                  address: data.address || "",
                  city: data.city || "",
                  orders: 0,
                  spent: "₹0",
                };
              });
              
              setCustomers(customersData);
            } catch (error) {
              // Error fetching customers
            } finally {
              setLoading(false);
            }
          };
          fetchCustomers();
        }}
      />
    </div>
  );
}

function CustomerForm({ open = true, onClose = () => { }, onSuccess = () => { } }) {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);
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

  if (!open) return null;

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
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(17, 24, 39, 0.35)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 9999,
        padding: "24px",
      }}
    >
      <div
        style={{
          width: "700px",
          maxWidth: "100%",
          maxHeight: "92vh",
          overflowY: "auto",
          background: "#ffffff",
          borderRadius: "20px",
          border: "1px solid #7f7f7f",
          boxShadow: "0 18px 60px rgba(0, 0, 0, 0.14)",
          color: "#000000",
          fontFamily: "Times New Roman, serif",
        }}
      >
        <div
          style={{
            padding: "20px 28px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #e5e7eb",
          }}
        >
          <h2 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>Add new customer</h2>
          <button onClick={onClose} style={{ background: "transparent", border: "none", color: "#000000", cursor: "pointer" }}>
            <HiOutlineXMark size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: "24px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px 16px" }}>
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
            <div style={{ gridColumn: "1 / span 2" }}>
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
            <div style={{ gridColumn: "1 / span 2" }}>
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
                rows={2}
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

          <div style={{ marginTop: "28px", borderTop: "1px solid #e5e7eb", paddingTop: "18px", display: "flex", justifyContent: "flex-end", gap: "12px" }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                height: "42px",
                padding: "0 20px",
                background: "#ffffff",
                color: "#000000",
                border: "1px solid #7f7f7f",
                borderRadius: "12px",
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                height: "42px",
                padding: "0 22px",
                border: "none",
                borderRadius: "12px",
                background: "#111827",
                color: "#ffffff",
                fontWeight: 700,
                cursor: loading ? "not-allowed" : "pointer",
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? "Creating..." : "Create customer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
