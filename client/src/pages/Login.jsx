import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { clearError, login } from "../features/auth/authSlice";

export default function Login() {
  const dispatch = useDispatch(); const navigate = useNavigate(); const location = useLocation();
  const { isLoading, error } = useSelector((state) => state.auth);
  const { register, handleSubmit, formState: { errors } } = useForm();
  useEffect(() => () => dispatch(clearError()), [dispatch]);
  const submit = async (values) => { const result = await dispatch(login(values)); if (login.fulfilled.match(result)) { toast.success("Welcome back!"); navigate(location.state?.from?.pathname || "/profile", { replace: true }); } };
  return <section className="auth-section"><div className="auth-card"><span className="eyebrow">Welcome back</span><h1>Sign in to RecipeBox</h1><p className="muted">Your cooking community is waiting.</p>{error && <div className="form-alert">{error}</div>}<form onSubmit={handleSubmit(submit)} noValidate><label>Email<input type="email" autoComplete="email" {...register("email", { required: "Email is required", pattern: { value: /^\S+@\S+\.\S+$/, message: "Enter a valid email" } })} /></label>{errors.email && <span className="field-error">{errors.email.message}</span>}<label>Password<input type="password" autoComplete="current-password" {...register("password", { required: "Password is required" })} /></label>{errors.password && <span className="field-error">{errors.password.message}</span>}<button className="button full" disabled={isLoading}>{isLoading ? "Signing in…" : "Sign in"}</button></form><p className="form-foot">New here? <Link to="/register">Create an account</Link></p></div></section>;
}
