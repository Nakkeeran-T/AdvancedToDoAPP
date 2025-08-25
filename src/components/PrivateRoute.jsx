import React from "react";
import { Navigate } from "react-router-dom";
import { getToken, getUserRole } from "../utils/auth";

const PrivateRoute = ({ children, role }) => {
  const token = getToken();
  const userRole = getUserRole();

  if (!token) return <Navigate to="/login" />;
  if (role && role !== userRole) return <Navigate to="/login" />;

  return children;
};

export default PrivateRoute;
