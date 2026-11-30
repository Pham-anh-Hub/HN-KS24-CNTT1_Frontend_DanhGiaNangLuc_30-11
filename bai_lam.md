# Bài làm

- **Họ và tên**: Phạm Phương Anh
- **Mã số sinh viên**: PTIT-HN_210
- **Lớp**: HN-KS24-CNTT1

## Nhật ký giữ – sửa – loại bỏ khi dùng AI

| Câu lệnh chính đã gửi cho AI | Đoạn mã hoặc ý AI đưa ra (tên file) | Quyết định | Lý do | Bằng chứng |
| :--- | :--- | :--- | :--- | :--- |
| Triển khai Mục 4.1, giữ nguyên cụm tìm kiếm và lọc | Tạo bảng và dòng sản phẩm, chuyển `/` sang `/products`, sửa giao diện điện thoại `375px` (`src/components/ProductTable.jsx`, `src/components/ProductRow.jsx`, `src/pages/ProductsPage.jsx`, `src/App.jsx`, `src/App.css`) | **Giữ** | Đúng bố cục, định dạng giá/tồn kho/trạng thái và hiển thị đủ cột trên điện thoại | Chạy `npm run tu-kiem-tra` đạt 3/3 test |
| Triển khai Mục 4.2, sửa `formAddProduct` thành form popup không chuyển trang mới | Gọi API qua `axiosClient`, thêm kiểm tra 5 trường, lỗi `409`/`404`, hộp xác nhận xoá và hiện popup qua đường dẫn con (`src/utils/productsAPI.js`, `src/hooks/useProducts.js`, `src/components/formAddProduct.jsx`, `src/components/ConfirmForm.jsx`, `src/components/ToastSuccess.jsx`, `src/App.jsx`) | **Giữ** | Đủ chức năng thêm, sửa, xoá qua API và giữ nguyên trang danh sách phía sau popup | Chạy `npm run tu-kiem-tra` đạt 3/3 test và `npx vite build` thành công |
| Làm Mục 4.3 ban đầu (debounce, phân trang) và bỏ viền mặc định khi bấm vào ô nhập | Tạo phân trang nút số trang, chờ `400 ms` khi tìm kiếm và bỏ `outline` mặc định (`src/components/Pagination.jsx`, `src/pages/ProductsPage.jsx`, `src/App.css`) | **Sửa** | Phần bỏ viền focus giữ nguyên; phần phân trang và thời gian chờ được sửa lại ở bước sau cho khớp `300 ms`, `"2 / 10"` và đồng bộ URL | Chạy `npx vite build` thành công |
| Lên kế hoạch và làm Mục 4.3: tìm kiếm trễ `300 ms`, lọc có `"Tất cả"`, phân trang `"2 / 10"`, đồng bộ URL | Dùng `useSearchParams` đọc/ghi `q`, `category`, `status`, `page` lên URL và chờ `300 ms` mới gọi API (`src/pages/ProductsPage.jsx`, `src/components/Pagination.jsx`) | **Giữ** | Đáp ứng đúng yêu cầu lọc, phân trang 12 sản phẩm mỗi trang và giữ trạng thái khi mở thẳng URL hoặc bấm Back/Forward | Chạy `npm run tu-kiem-tra` đạt 3/3 test; chạy `npx vite build` thành công |
| Tìm lỗi hook AI khi mạng chậm và viết lại hook dùng `AbortController` | Hook cũ `src/ai/useProductSearch_ai.js` không huỷ yêu cầu cũ; AI viết hook mới `src/hooks/useProductSearch.js` có `AbortController` để huỷ yêu cầu cũ khi tham số đổi | **Sửa** (thay hook cũ bằng `src/hooks/useProductSearch.js`) | Hook cũ làm kết quả tìm kiếm cũ trả về muộn ghi đè kết quả mới; hook mới huỷ yêu cầu cũ ngay khi người dùng đổi từ khoá hoặc bộ lọc | Đối chiếu `mock-api/server.js` (`--mode cham`: `"dien"` trễ 2,5 giây, từ khoá khác trễ 0,1 giây); chạy `npm run tu-kiem-tra` đạt 3/3 test và `npx vite build` thành công |

---

## Mục 4.3.4 – Kiểm tra và sửa lỗi hook `useProductSearch`

### a) Thao tác làm danh sách hiển thị sai khi chạy `npm run api:cham`

Trong chế độ `npm run api:cham` (`mock-api/server.js`), yêu cầu `GET /api/products` có từ khoá `q` bắt đầu bằng `"dien"` bị trễ **2,5 giây**, còn các yêu cầu khác chỉ trễ 0,1 giây

- **Các bước thao tác**:
  1. Chạy API chậm (`npm run api:cham`) và mở trang `/products`.
  2. Gõ `"dien"` vào ô tìm kiếm (`search-input`) và chờ hơn `300 ms` để gửi yêu cầu thứ 1 (`q=dien`).
  3. Ngay sau đó (trước khi đủ 2,5 giây), đổi từ khoá thành `"laptop"` để gửi yêu cầu thứ 2 (`q=laptop`).
- **Kết quả hiển thị**: Sau `0,1 giây`, danh sách hiện đúng các máy Laptop. Nhưng đến giây thứ `2,5`, yêu cầu `"dien"` trả về sau và ghi đè lên danh sách. Kết quả là ô tìm kiếm đang ghi `"laptop"` nhưng bảng lại hiện danh sách **Điện thoại**.
- **Kết quả đúng**: Danh sách trên màn hình phải luôn khớp với từ khoá mới nhất (`"laptop"`), không bị kết quả cũ ghi đè.

### b) Vì sao hook `src/ai/useProductSearch_ai.js` hiển thị sai

- Hook trong `src/ai/useProductSearch_ai.js` gửi yêu cầu mới mỗi khi tham số đổi nhưng không huỷ yêu cầu cũ đang chạy.
- Khi yêu cầu cũ trả về chậm hơn yêu cầu mới, dữ liệu cũ về sau vẫn gọi setData và setTotal, làm đè mất dữ liệu mới nhất.

### c) Cách sửa trong `src/hooks/useProductSearch.js`

- Tạo hook `src/hooks/useProductSearch.js` dùng `AbortController` gắn vào `api.get('/products', { params, signal: controller.signal })`.
- Khi người dùng đổi từ khoá, bộ lọc hoặc chuyển trang, `controller.abort()` huỷ ngay yêu cầu cũ trước đó.
- Bỏ qua lỗi do tự huỷ yêu cầu và chỉ cập nhật danh sách khi yêu cầu chưa bị huỷ.
- Gắn `useProductSearch` vào `src/pages/ProductsPage.jsx` để danh sách luôn khớp với từ khoá mới nhất.
