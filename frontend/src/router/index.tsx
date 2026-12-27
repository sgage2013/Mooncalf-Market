import { createBrowserRouter, Navigate } from "react-router-dom";
import Layout from "./Layout";
import SingleItem from "../components/SingleItem/singleItem";
import Home from "../components/Home/home";
import CategoryPage from "../components/Categories/Categories";
import SubcategoryItems from "../components/SubCategories/Subcategories";
import GetAllReviews from "../components/Reviews/getAllReviews";
import Cart from "../components/Cart/Cart";
import Checkout from "../components/Checkout/Checkout";
import CheckoutForm from "../components/Checkout/CheckoutForm";
import CheckoutSuccess from "../components/Checkout/CheckoutSuccess";
import UpdateUser from "../components/User/UpdateUser";

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      {
        path: "/",
        element: <Navigate to="/home" replace />,
      },
      {
        path: "/login",
        element: <Navigate to="/home" replace />,
      },
      {
        path: "/signup",
        element: <Navigate to="/home" replace />,
      },
      {
        path: "/home",
        element: <Home />,
      },
      {
        path: "/category/:categoryId/:subCategoryId/items/:itemId",
        element: <SingleItem />,
      },
      {
        path: "/category/:categoryId",
        element: <CategoryPage />,
      },
      {
        path: "/category/:categoryId/:subCategoryId/items",
        element: <SubcategoryItems />,
      },
      {
        path: "/items/:itemId/reviews",
        element: <GetAllReviews />,
      },
      {
        path: "/cart",
        element: <Cart />,
      },
      {
        path: '/checkout',
        element: <Checkout />
      },
      { 
        path: "/checkout/create-payment-intent",
        element: <CheckoutForm />
      },
      {
        path: "/checkout/success/:orderId",
        element: <CheckoutSuccess />
      },
      {
        path: "/users/profile",
        element: <UpdateUser />,
      }
    ],
  },
]);
