import sampleProducts from "../data/sample"
import { categories } from "../../mock-api/data"
import { use, useCallback, useState } from "react"
import axios from "axios"
import { getProducts } from "../utils/productsAPI"
import { useGetProducts } from "../hooks/useProducts"
import { FormAddProduct } from "./formAddProduct"
import { TitleFilter } from "./TitleFilter"
import { ToastSuccess } from "./ToastSuccess"


export function DataTable() {
    const { products, loading, error, refetch } = useGetProducts({ page: 1, limit: 10 });
    const [openFormAdd, setOpenFormAdd] = useState(false)
    const [toastStatus, setToastStatus] = useState(false)
    const [formStatus, setFormStatus] = useState(true) // true: add, false: edit




    if (loading) {
        return (
            <div className="loading" data-testid="loading">
                Đang tải...
            </div>
        );
    }
    if (error) {
        return (
            <div className="error-box">
                <p className="error-message" data-testid="error-message">
                    {error}
                </p>
                <button
                    type="button"
                    className="retry-button"
                    data-testid="retry-button"
                    onClick={refetch}
                >
                    Thử lại
                </button>
            </div>
        );
    }
    if (!Array.isArray(products) || products.length === 0) {
        return (
            <div className="empty-state" data-testid="empty-state">
                Không có sản phẩm
            </div>
        );
    }


    return (
        <div className="dataTable">
            {toastStatus &&
                <ToastSuccess toast={formStatus ? "Thêm mới sản phẩm thành công" : "Sửa thông tin sản phẩm thành công"} />}
            <div>
                {/* title & btn */}
                <div className="title-btn">
                    <h2>Sản phẩm</h2>
                    <button onClick={() => setOpenFormAdd(true)} type="button">Thêm sản phẩm</button>
                </div>
                {/* search, filter status, filter sắp xếp */}
                <div className="filter-block">
                    <input type="text" placeholder="Tìm kiếm" />
                    <div id="filter-block">
                        <select name="status" id="">
                            <option value="0">Trạng thái</option>
                            <option value="active">Đang kinh doanh</option>
                            <option value="inactive">Ngừng kinh doanh</option>
                        </select>
                        <select name="order" id="">
                            <option value="">Danh mục</option>
                            {categories.map((c) => (
                                <option key={c.id} value={c.name}>{c.name}</option>
                            ))}

                        </select>

                    </div>


                </div>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>Tên</th>
                        <th>SKU</th>
                        <th>Danh mục</th>
                        <th>Giá</th>
                        <th>Tồn kho</th>
                        <th>Trạng thái</th>
                        <th colSpan={2}>Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    {products.map((product) => (
                        <tr key={product.id}>
                            <td data-label="Tên">{product.name}</td>
                            <td data-label="SKU">{product.sku}</td>
                            <td data-label="Danh mục">
                                {categories.find((c) => c.id == product.category)?.name}
                            </td>
                            <td data-label="Giá">
                                <span>{product.price.toLocaleString("vi-VN")} <u>đ</u></span>
                            </td>
                            <td data-label="Tồn kho">
                                {product.stock <= 0
                                    ? <span style={{ color: "#B81C1D", fontWeight: "500" }}>Hết hàng</span>
                                    : product.stock}
                            </td>
                            <td data-label="Trạng thái">
                                <div className={product.status === "active" ? "stock-active" : "stock-inactive"}>
                                    {product.status === "active" ? "Đang kinh doanh" : "Ngừng kinh doanh"}
                                </div>
                            </td>
                            <td data-label="Thao tác" >
                                <div className="action-btn">
                                    <button className="edit-btn">Sửa</button>
                                    <button className="del-btn">Xóa</button>
                                </div>

                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>


            {openFormAdd && (
                <FormAddProduct onClose={() => setOpenFormAdd(false)}
                    onSuccess={() => {
                        setOpenFormAdd(false)
                        setToastStatus(true)
                        refetch()
                    }} />
            )}
        </div>
    )
}