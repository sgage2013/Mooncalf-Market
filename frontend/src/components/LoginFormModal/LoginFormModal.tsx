import { useState } from "react";
import { thunkLogin } from "../../redux/session";
import { useDispatch } from "react-redux";
import { useModal } from "../../context/Modal";
import { AnyAction } from "redux";
import {FaMoon} from "react-icons/fa";
import { FaWandMagicSparkles } from "react-icons/fa6";
import SignupFormModal from "../SignupFormModal";
// import "./LoginForm.css";


interface IErrors {
  email: string;
  password:string
}

function LoginFormModal():JSX.Element {
  const dispatch = useDispatch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<IErrors | AnyAction>({email: "", password: ""});
  const { closeModal, setModalContent } = useModal();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const serverResponse = await dispatch(
      thunkLogin({
        email,
        password,
      })
    );

    if (serverResponse.ok) {
      closeModal();
    } else {
      setErrors(serverResponse);
    }
  };
  const handleDemoLogin = async () => {
  const demoEmail = "ron@weasley.com";
  const demoPassword = "password";
  const res = await dispatch(
    thunkLogin({ email: demoEmail, password: demoPassword })
  );
   if (res.ok) {
      closeModal();
    } else {
      setErrors(res);
    }
  };

  return (
    <>
      <div className="auth-modal-header">
  <div className="auth-modal-icon">
    <FaMoon />
  </div>
  <h2 className="auth-modal-title">Welcome back</h2>
  <p className="auth-modal-sub">Sign in to track orders and saved wares.</p>
</div>
 <div className="auth-tabs">
      <button type="button" className="auth-tab active">Sign in</button>
      <button
        type="button"
        className="auth-tab"
        onClick={() => setModalContent(<SignupFormModal />)}
      >
        Sign up
      </button>
    </div>

      <form onSubmit={(e) => handleSubmit(e)}>
        <label>
          Email
          <input
            type="text"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        {errors.email && <p>{errors.email}</p>}
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {errors.password && <p>{errors.password}</p>}
        <button type="submit">Log In</button>
      </form>
      <div className="auth-divider"><span>or</span></div>

<button type="button" className="auth-demo" onClick={handleDemoLogin}>
  <FaWandMagicSparkles /> Demo Login
</button>
    </>
  );
}


export default LoginFormModal;
