export const getToken = () => localStorage.getItem("token");
export const getUserRole = () => localStorage.getItem("role");

export const logout = (navigate) => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("user");
  if (navigate) {
    navigate('/login');
  } else {
    window.location.href = '/login';
  }
};
