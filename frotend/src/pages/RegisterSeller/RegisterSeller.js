import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./RegisterSeller.css";
import userService from "../../services/userService";

function RegisterSeller() {
  const navigate = useNavigate();
  const loggedUser = JSON.parse(localStorage.getItem("loggedUser"));
  const role = loggedUser?.role || localStorage.getItem("role");

  useEffect(() => {
    if (role !== "admin") {
      alert("Access Denied: Admin access required");
      navigate("/");
    }
  }, [role, navigate]);

  const [seller, setSeller] = useState({
    name: "",
    email: "",
    password: "",
    mobileNumber: "",
    address: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched] = useState({});

  const validate = (values) => {
    const next = {};

    const name = (values.name || "").trim();
    const email = (values.email || "").trim();
    const password = values.password || "";
    const mobileRaw = (values.mobileNumber || "").trim();
    const mobile = mobileRaw.replace(/\D/g, "");
    const address = (values.address || "").trim();

    if (!name) next.name = "Seller name is required";
    else if (name.length < 2) next.name = "Name must be at least 2 characters";
    else if (!/^[A-Za-z][A-Za-z\s.'-]*$/.test(name)) {
      next.name = "Name must contain letters only (no digits)";
    }

    if (!email) next.email = "Seller email is required";
    else if (!/^\S+@\S+\.\S+$/.test(email)) next.email = "Enter a valid email";

    if (!password) next.password = "Password is required";
    else if (password.length < 6) next.password = "Password must be at least 6 characters";
    else if (!/(?=.*[A-Za-z])(?=.*\d)/.test(password)) {
      next.password = "Password must include letters and numbers";
    }

    if (!mobileRaw) next.mobileNumber = "Mobile number is required";
    else if (!/^\d{10}$/.test(mobile)) next.mobileNumber = "Mobile number must be 10 digits";

    if (!address) next.address = "Address is required";
    else if (address.length < 5) next.address = "Address must be at least 5 characters";

    return next;
  };

  const handleChange = (e) => {
    setSeller({ ...seller, [e.target.name]: e.target.value });
    setError("");
    if (fieldErrors[e.target.name]) {
      const nextErrors = validate({ ...seller, [e.target.name]: e.target.value });
      setFieldErrors((prev) => ({ ...prev, [e.target.name]: nextErrors[e.target.name] }));
    }
  };

  const handleBlur = (e) => {
    const name = e.target.name;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const nextErrors = validate(seller);
    setFieldErrors((prev) => ({ ...prev, [name]: nextErrors[name] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nextErrors = validate(seller);
    setFieldErrors(nextErrors);
    setTouched({ name: true, email: true, password: true, mobileNumber: true, address: true });
    if (Object.keys(nextErrors).length > 0) {
      setError("Please fix the highlighted fields.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Register seller with SELLER role using admin endpoint
      const sellerData = {
        ...seller,
        role: "SELLER", // Backend expects uppercase
      };

      await userService.createUserWithRole(sellerData);
      
      alert("Seller Registered Successfully");
      navigate("/admin-home");
    } catch (err) {
      const errorMessage = err?.error || err?.message || "Failed to register seller";
      setError(errorMessage);
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="center-page">
      <form className="form-box large-form" onSubmit={handleSubmit}>
        <h2 className="form-title">REGISTER SELLER</h2>

        {error && <div className="form-error">{error}</div>}

        <input
          type="text"
          name="name"
          placeholder="Seller Name"
          value={seller.name}
          onChange={handleChange}
          onBlur={handleBlur}
          required
          minLength={2}
          pattern="[A-Za-z][A-Za-z\s.'-]*"
          title="Name must contain letters only (no digits)"
          disabled={loading}
        />

        {touched.name && fieldErrors.name && (
          <div className="field-error">{fieldErrors.name}</div>
        )}

        <input
          type="email"
          name="email"
          placeholder="Seller Email"
          value={seller.email}
          onChange={handleChange}
          onBlur={handleBlur}
          required
          disabled={loading}
        />

        {touched.email && fieldErrors.email && (
          <div className="field-error">{fieldErrors.email}</div>
        )}

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={seller.password}
          onChange={handleChange}
          onBlur={handleBlur}
          required
          minLength={6}
          disabled={loading}
        />

        {touched.password && fieldErrors.password && (
          <div className="field-error">{fieldErrors.password}</div>
        )}

        <input
          type="tel"
          name="mobileNumber"
          placeholder="Mobile Number"
          value={seller.mobileNumber}
          onChange={handleChange}
          onBlur={handleBlur}
          required
          inputMode="numeric"
          pattern="\d{10}"
          maxLength={10}
          disabled={loading}
        />

        {touched.mobileNumber && fieldErrors.mobileNumber && (
          <div className="field-error">{fieldErrors.mobileNumber}</div>
        )}

        <input
          type="text"
          name="address"
          placeholder="Address"
          value={seller.address}
          onChange={handleChange}
          onBlur={handleBlur}
          required
          minLength={5}
          disabled={loading}
        />

        {touched.address && fieldErrors.address && (
          <div className="field-error">{fieldErrors.address}</div>
        )}

        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? "REGISTERING..." : "REGISTER SELLER"}
        </button>
      </form>
    </div>
  );
}

export default RegisterSeller;
