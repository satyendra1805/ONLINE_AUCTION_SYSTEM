import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Register.css";
import userService from "../../services/userService";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    address: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched] = useState({});

  const validate = (values) => {
    const next = {};

    const name = (values.name || "").trim();
    const email = (values.email || "").trim();
    const mobileRaw = (values.mobile || "").trim();
    const mobile = mobileRaw.replace(/\D/g, "");
    const address = (values.address || "").trim();
    const password = values.password || "";

    if (!name) next.name = "Name is required";
    else if (name.length < 2) next.name = "Name must be at least 2 characters";
    else if (!/^[A-Za-z][A-Za-z\s.'-]*$/.test(name)) {
      next.name = "Name must contain letters only (no digits)";
    }

    if (!email) next.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(email)) next.email = "Enter a valid email";

    if (!mobileRaw) next.mobile = "Mobile number is required";
    else if (!/^\d{10}$/.test(mobile)) next.mobile = "Mobile number must be 10 digits";

    if (!address) next.address = "Address is required";
    else if (address.length < 5) next.address = "Address must be at least 5 characters";

    if (!password) next.password = "Password is required";
    else if (password.length < 6) next.password = "Password must be at least 6 characters";
    else if (!/(?=.*[A-Za-z])(?=.*\d)/.test(password)) {
      next.password = "Password must include letters and numbers";
    }

    return next;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError(""); // Clear error when user types
    if (fieldErrors[e.target.name]) {
      const nextErrors = validate({ ...form, [e.target.name]: e.target.value });
      setFieldErrors((prev) => ({ ...prev, [e.target.name]: nextErrors[e.target.name] }));
    }
  };

  const handleBlur = (e) => {
    const name = e.target.name;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const nextErrors = validate(form);
    setFieldErrors((prev) => ({ ...prev, [name]: nextErrors[name] }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    const nextErrors = validate(form);
    setFieldErrors(nextErrors);
    setTouched({ name: true, email: true, mobile: true, address: true, password: true });
    if (Object.keys(nextErrors).length > 0) {
      setError("Please fix the highlighted fields.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await userService.register({
        name: form.name,
        email: form.email,
        mobile: form.mobile,
        address: form.address,
        password: form.password,
      });

      alert("Registration Success");
      navigate("/user-login");
    } catch (err) {
      const errorMessage = err?.error || err?.message || "Registration failed. Please try again.";
      setError(errorMessage);
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content center-page">
      <form className="form-box large-form" onSubmit={handleRegister}>
        <h2 className="form-title">New User Registration</h2>

        {error && <div className="form-error">{error}</div>}

        <input
          type="text"
          name="name"
          placeholder="Enter Your Name"
          value={form.name}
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
          placeholder="Enter Your Email"
          value={form.email}
          onChange={handleChange}
          onBlur={handleBlur}
          required
          disabled={loading}
        />

        {touched.email && fieldErrors.email && (
          <div className="field-error">{fieldErrors.email}</div>
        )}

        <input
          type="tel"
          name="mobile"
          placeholder="Enter Your Mobile No"
          value={form.mobile}
          onChange={handleChange}
          onBlur={handleBlur}
          required
          inputMode="numeric"
          pattern="\d{10}"
          maxLength={10}
          disabled={loading}
        />

        {touched.mobile && fieldErrors.mobile && (
          <div className="field-error">{fieldErrors.mobile}</div>
        )}

        <input
          type="text"
          name="address"
          placeholder="Enter Your Address"
          value={form.address}
          onChange={handleChange}
          onBlur={handleBlur}
          required
          minLength={5}
          disabled={loading}
        />

        {touched.address && fieldErrors.address && (
          <div className="field-error">{fieldErrors.address}</div>
        )}

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          onBlur={handleBlur}
          required
          minLength={6}
          disabled={loading}
        />

        {touched.password && fieldErrors.password && (
          <div className="field-error">{fieldErrors.password}</div>
        )}

        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? "REGISTERING..." : "REGISTER"}
        </button>
      </form>
    </div>
  );
}

export default Register;
