// Đặc sản Cà Mau – các trang (React Router)
import { BrowserRouter, Routes, Route } from "react-router";
import { ProtectedRoute } from "./auth/ProtectedRoute.jsx";
import Shell from "./components/Shell.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Home from "./pages/Home.jsx";
import Detail from "./pages/Detail.jsx";
import Cart from "./pages/Cart.jsx";
import MyOrders from "./pages/MyOrders.jsx";
import OrderDone from "./pages/OrderDone.jsx";
import Admin from "./pages/Admin.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Shell />}>
          <Route path="/" element={<Home />} />
          <Route path="/san-pham/:id" element={<Detail />} />
          <Route path="/gio-hang" element={<Cart />} />
          <Route path="/dang-nhap" element={<Login />} />
          <Route path="/dang-ky" element={<Register />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/don-hang" element={<MyOrders />} />
            <Route path="/don-hang/:code" element={<OrderDone />} />
          </Route>
          <Route element={<ProtectedRoute roles={["ADMIN"]} />}>
            <Route path="/quan-tri" element={<Admin />} />
          </Route>
          <Route path="*" element={<p>Không tìm thấy trang.</p>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
