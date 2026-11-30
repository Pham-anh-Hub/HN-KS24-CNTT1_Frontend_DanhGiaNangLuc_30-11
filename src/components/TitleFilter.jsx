
import { categories } from "../../mock-api/data"

export function TitleFilter() {

    return (
        <div>
            {/* title & btn */}
            <div className="title-btn">
                <h2>Sản phẩm</h2>
                <button type="button">Thêm sản phẩm</button>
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
    )
}