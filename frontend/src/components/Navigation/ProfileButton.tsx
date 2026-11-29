import { useState, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { FaUserCircle } from "react-icons/fa";
import { thunkLogout } from "../../redux/session";
// import OpenModalMenuItem from "./OpenModalMenuItem";
// import SignupFormModal from "../SignupFormModal";
import { useAppSelector } from "../../redux/store";
import { useNavigate } from "react-router-dom";
import { useModal } from "../../context/Modal";
import LoginFormModal from "../LoginFormModal";
import "./Navigation.css";

function ProfileButton(): JSX.Element {
  const dispatch = useDispatch();
  const [showMenu, setShowMenu] = useState(false);
  const user = useAppSelector((store) => store.session.user);
  const ulRef = useRef<any>();
  const navigate = useNavigate();
  const { setModalContent } = useModal();

  const handleClick = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    if (!user) {
      setModalContent(<LoginFormModal />);
      return;
    }
    toggleMenu(e);
  };

  const toggleMenu = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    e.stopPropagation();
    setShowMenu(!showMenu);
  };

  useEffect(() => {
    if (!showMenu) return;

    const closeMenu = (e: any) => {
      if (ulRef.current && !ulRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };

    document.addEventListener("click", closeMenu);

    return () => document.removeEventListener("click", closeMenu);
  }, [showMenu]);

  const closeMenu = () => setShowMenu(false);

  const logout = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    e.preventDefault();
    dispatch(thunkLogout());
    closeMenu();
  };

  return (
    <div className="profile-button-container">
      <button
        onClick={handleClick}
        aria-label={user ? "Profile menu" : "Sign in"}
      >
        <FaUserCircle />
        {!user && <span className="nav-action-label">Sign In</span>}
      </button>
      {showMenu && user && (
        <ul className={"profile-dropdown"} ref={ulRef}>
              <li>{user.username}</li>
              <li>{user.email}</li>
              <li>
                <button onClick={(e) => logout(e)}>Log Out</button>
              </li>
              <li>
                <button
                  onClick={() => {
                    closeMenu();
                    navigate("/users/profile");
                  }}
                >
                  Edit Profile
                </button>
              </li>
        </ul>
      )}
    </div>
  );
}

export default ProfileButton;
