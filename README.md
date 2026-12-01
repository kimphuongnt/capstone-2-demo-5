# Demo 5 Cyberbnb · Playwright

Bộ test automation mới cho [Demo 5](https://demo5.cybersoft.edu.vn/), sử dụng TypeScript và Playwright Test. Phạm vi gồm điều hướng, tìm chỗ ở, chi tiết phòng, chuẩn bị đặt phòng và quy tắc của khu vực đặt phòng. Luồng tạo đặt phòng dùng phiên của tài khoản test do nhóm chuẩn bị. Hai chức năng đăng nhập và đăng ký thuộc phần việc của thành viên khác.

## Chạy trên Windows với VS Code

Cài Node.js 22 trở lên. Giải nén ZIP, mở thư mục `demo5-playwright` trong VS Code, rồi chạy trong terminal PowerShell.

```powershell
npm ci
npx playwright install chromium
npm run typecheck
npm test
npm run report
```

- `npm test -- --grep "@smoke"` chỉ chạy các test điều hướng nhanh.
- `npm test -- --grep "SRC-01" --headed` chạy một case và hiện cửa sổ trình duyệt.
- `npm run test:ui` mở UI Mode để xem từng bước, locator và ảnh chụp.
- `Copy-Item .env.example .env` tạo cấu hình riêng nếu cần đổi URL, trình duyệt, headless, timeout hoặc số workers. Nếu đổi trình duyệt, chạy `npx playwright install` với tên trình duyệt tương ứng.
- Log terminal và HTML report dùng cùng ID với bảng `docs/test-cases.csv`. Khi case fail, xem ảnh đính kèm trong báo cáo.

## Chạy BOOK-05 với phiên tài khoản test

Đây là case tạo một lượt đặt phòng trên Demo 5. Mặc định case được skip. Nếu nhóm có sẵn `storageState` từ phần đăng nhập, đặt file đó trong `playwright/.auth/`. Nếu cần tạo phiên trên máy bạn, mở Playwright Codegen rồi đăng nhập bằng tài khoản test trong cửa sổ trình duyệt, sau đó đóng cửa sổ để lưu phiên.

```powershell
New-Item -ItemType Directory -Force playwright/.auth
npx playwright codegen --save-storage=playwright/.auth/demo5.json https://demo5.cybersoft.edu.vn/
```

Điền hai biến sau vào `.env`, sau đó chạy riêng case này.

```dotenv
BOOKING_STORAGE_STATE=playwright/.auth/demo5.json
ENABLE_BOOKING_WRITE=true
```

```powershell
npm test -- --grep "BOOK-05"
```

Tắt `ENABLE_BOOKING_WRITE` sau khi chạy xong nếu lần chạy tiếp theo chỉ kiểm tra luồng khách. Giữ file phiên, .env và báo cáo của case đăng nhập riêng tư. Mẫu .gitignore đã bỏ qua thư mục phiên mặc định và báo cáo.

## Cấu trúc

| Vị trí | Nội dung |
|---|---|
| `pages/` | Page Objects chứa locator và thao tác UI |
| `fixtures/base-test.ts` | Cấp Page Objects cho test, dùng fixture Playwright để mở và đóng context riêng |
| `tests/` | Kịch bản, assertions và các bước hiển thị trong báo cáo |
| `data/cases.json` | Bộ dữ liệu bên ngoài dùng cho test tham số hóa |
| `reporters/steps.ts` | In trạng thái và thời gian mỗi bước |
| `playwright.config.ts` | URL, trình duyệt, timeout, workers, HTML report và screenshot khi fail |
| `docs/test-cases.csv` | Bảng test case mới, có ID, dữ liệu, bước và kết quả mong đợi |

Các assertion của Playwright tự chờ trạng thái mong đợi. Suite dùng dữ liệu công khai của Demo 5, gồm phòng mẫu số 1. Nếu lớp sửa hoặc xóa phòng này, cập nhật đường dẫn, tên và sức chứa trong `data/cases.json` cùng bảng test case. Có thể nhập CSV qua **File → Import** trong Google Sheets để lấy link nộp bài.
