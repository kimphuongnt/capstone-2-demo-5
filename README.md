# Airbnb Demo 5 – UI Automation Testing

**CyberSoft Capstone Project**

Automation Testing cho website Airbnb – Demo 5 (Cyberbnb), sử dụng **Playwright + TypeScript**.

## 1. Project Overview

Dự án xây dựng bộ kiểm thử tự động giao diện cho ứng dụng Airbnb Demo 5, nhằm kiểm tra các chức năng chính, hành vi người dùng và tính chính xác của các thao tác trên giao diện.

**Application Under Test:** https://demo5.cybersoft.edu.vn/

**Automation Framework:** Playwright Test

**Programming Language:** TypeScript

## 2. Project Objectives

- Xây dựng Automation Framework theo Page Object Model (POM).
- Tổ chức source code rõ ràng, dễ bảo trì và tái sử dụng.
- Kiểm thử các luồng nghiệp vụ chính trên giao diện.
- Áp dụng Data-Driven Testing.
- Sử dụng Auto-waiting và locator phù hợp.
- Tích hợp Logging và HTML Report.
- Tự động lưu Screenshot và Trace khi test thất bại.

## 3. Testing Scope

### 3.1. UI Testing

| Module             | Testing Scope                                          |
| ------------------ | ------------------------------------------------------ |
| Home               | Kiểm tra trang chủ, thành phần giao diện và điều hướng |
| City / Destination | Kiểm tra các địa điểm và lối tắt                       |
| Navigation         | Kiểm tra điều hướng giữa các trang                     |
| Search             | Tìm kiếm chỗ ở theo địa điểm                           |
| Room Detail        | Mở và kiểm tra thông tin phòng                         |
| Booking            | Kiểm tra số khách, lịch nhận/trả phòng và số đêm       |
| Validation         | Kiểm tra giới hạn số khách và yêu cầu đăng nhập        |

### 3.2. Test Categories

- Smoke Testing
- Functional Testing
- Happy Path Testing
- Navigation Testing
- Validation Testing
- Boundary Testing
- UI Testing
- Responsive Testing

### 3.3. Out of Scope

- API Backend và API Automation.
- CI/CD Pipeline.
- Chức năng Login và Register do thành viên khác phụ trách.

## 4. Technology Stack

| Technology      | Purpose                 |
| --------------- | ----------------------- |
| Node.js         | Runtime Environment     |
| TypeScript      | Programming Language    |
| Playwright Test | UI Automation Framework |
| Chromium        | Test Browser            |
| JSON            | Test Data Management    |
| HTML Reporter   | Test Execution Report   |
| Git / GitHub    | Source Code Management  |

## 5. Framework Architecture

Dự án áp dụng Page Object Model (POM), Fixtures và Data-Driven Testing.

| Component            | Responsibility                       |
| -------------------- | ------------------------------------ |
| pages/               | Page Objects, locators và UI actions |
| fixtures/            | Khởi tạo và cung cấp Page Objects    |
| tests/               | Test Scripts và assertions           |
| data/                | Dữ liệu kiểm thử JSON                |
| reporters/           | Logging từng bước thực thi           |
| docs/                | Test Cases và tài liệu kiểm thử      |
| playwright.config.ts | Cấu hình môi trường và báo cáo       |

### Page Object Model

Các Page Objects hiện tại:

- HomePage.ts
- RoomsPage.ts
- RoomDetailPage.ts

Mỗi Page Object quản lý locator và các thao tác tương ứng với trang.

### Fixtures

`fixtures/base-test.ts` mở rộng Playwright Test Fixture và cung cấp các Page Objects cho Test Scripts.

`fixtures/ui-test.ts` kế thừa fixture gốc cho 68 ca mở rộng. Mỗi ca có trang riêng và dùng cấu hình trình duyệt của Playwright. Fixture chặn các yêu cầu ngoài GET, HEAD và OPTIONS để tránh ghi dữ liệu trong phiên khách.

### Data-Driven Testing

Dữ liệu kiểm thử được quản lý tại:

`data/cases.json`

Test Scripts sử dụng dữ liệu này để chạy các kịch bản theo nhiều địa điểm và điều kiện khác nhau.

## 6. Project Structure

```text
demo5-playwright/
│
├── data/
│   └── cases.json
│
├── docs/
│   ├── test-cases.csv
│   └── test-execution/
│       ├── home-results.csv
│       ├── search-results.csv
│       ├── room-list-results.csv
│       ├── room-detail-results.csv
│       └── booking-results.csv
│
├── fixtures/
│   ├── base-test.ts
│   └── ui-test.ts
│
├── pages/
│   ├── HomePage.ts
│   ├── RoomsPage.ts
│   └── RoomDetailPage.ts
│
├── reporters/
│   └── steps.ts
│
├── tests/
│   ├── booking.spec.ts
│   ├── booking-write.spec.ts
│   ├── rooms.spec.ts
│   ├── home-ui.spec.ts
│   ├── search-ui.spec.ts
│   ├── room-list-ui.spec.ts
│   ├── room-detail-ui.spec.ts
│   ├── booking-ui.spec.ts
│   ├── responsive-ui.spec.ts
│   └── validation-ui.spec.ts
│
├── playwright.config.ts
├── package.json
├── package-lock.json
├── tsconfig.json
├── .env.example
├── .gitignore
└── README.md
```

## 7. Installation & Execution

### Requirements

- Node.js 22 trở lên.
- npm.
- Visual Studio Code.
- Git.

### Install Dependencies

```powershell
npm ci
```

### Install Playwright Browser

```powershell
npx playwright install chromium
```

### TypeScript Validation

```powershell
npm run typecheck
```

### Kiểm tra danh sách và chạy 84 ca

`npm test -- --list` liệt kê 84 mã trong 10 file. Lệnh sau chạy cả bộ. Giữ `ENABLE_BOOKING_WRITE=false` khi chạy ở chế độ an toàn.

```powershell
npm test
```

Playwright trả mã thoát khác 0 nếu phát hiện lỗi. Mở báo cáo để phân biệt lỗi giao diện với lỗi môi trường. Kết quả trực tiếp ở `playwright-report/index.html` và `test-results/results.json`. Bảng CSV ghi nhận lượt nộp và không bị ghi đè khi chạy lại.

### Run Smoke Tests

```powershell
npm test -- --grep "@smoke"
```

### Run a Specific Test

```powershell
npm test -- --grep "SRC-01" --headed
```

### Open Playwright UI Mode

```powershell
npm run test:ui
```

### Open HTML Report

```powershell
npm run report
```

## 8. Synchronization & Locator Strategy

Dự án sử dụng Playwright Auto-waiting và các locator theo vai trò, nội dung hoặc cấu trúc phần tử phù hợp.

Ví dụ:

```typescript
await expect(detail.guestCount).toHaveText(/^2\s+khách$/i);
```

Các ca ưu tiên chờ locator, nội dung và trạng thái hiển thị. Một số ca còn dùng khoảng quan sát cố định cho hiệu ứng, bộ lọc và thao tác chưa có yêu cầu rõ ràng.

## 9. Logging & Reporting

### Step Reporter

File: `reporters/steps.ts`

Ghi nhận:

- Tên Test Case.
- Tên bước thực hiện.
- Trạng thái bước.
- Thời gian thực thi.

### HTML Report

Playwright HTML Reporter tổng hợp kết quả của các lần chạy test.

### Screenshot & Trace

Cấu hình hiện tại:

- Screenshot mặc định dùng `only-on-failure`. Đặt `CAPTURE_ALL=true` để chụp cả ca đạt.
- Trace: `retain-on-failure`

Các bằng chứng được lưu trong thư mục kết quả kiểm thử của Playwright.

## 10. Test Documentation

### Main Test Case

`docs/test-cases.csv`

Bảng Test Case chính thức gồm các thông tin:

- Test Case ID
- Title
- Pre-Conditions
- Category
- Test Steps
- Test Data
- Expected Results
- Execution Status
- Actual Results
- Test Environment
- Bug Priority
- Attachments
- Notes

### Kết quả theo nhóm

`docs/test-cases.csv` chứa 84 mã duy nhất. Năm tệp trong `docs/test-execution/` là các phần trích từ bảng tổng, giữ nguyên 13 cột. Khi nhập vào Google Sheets, dùng bảng tổng hoặc năm tệp theo nhóm để tránh đếm trùng. Cột Attachments dùng tên ảnh theo mã ca. Xem ảnh theo ID trong trang tra cứu của gói hoặc nhấp liên kết từ Excel sau khi giải nén.

## 11. Kết quả kiểm thử UI ngày 24/12/2026

| Tệp | Nhóm | Tổng | Pass | Fail | Blocked | Skipped |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| home-results.csv | Trang chủ | 19 | 18 | 0 | 1 | 0 |
| search-results.csv | Tìm kiếm | 22 | 14 | 3 | 5 | 0 |
| room-list-results.csv | Danh sách | 7 | 5 | 1 | 1 | 0 |
| room-detail-results.csv | Chi tiết | 14 | 10 | 2 | 2 | 0 |
| booking-results.csv | Đặt phòng | 22 | 17 | 2 | 2 | 1 |
| **Tổng** | | **84** | **64** | **8** | **11** | **1** |

Cả 84 ca cùng chạy qua `npm test` bằng Playwright Test, bao gồm 16 ca ban đầu và 68 ca đã tích hợp. Lượt ghi nhận trên Chromium bật CAPTURE_ALL và dùng 3 worker. TypeScript kiểm tra thành công.

- Playwright ghi nhận 64 passed, 8 failed và 12 skipped. Trong nhóm skipped, 11 ca đã thao tác và ghi quan sát với nhãn `Blocked` trước khi dừng chờ tiêu chí. Chỉ BOOK-05 bỏ qua từ đầu để tránh tạo đặt phòng ngoài phạm vi được duyệt.
- 72/84 ca có kết luận (85,7%). Trong đó 64/72 đạt (88,9%). Đây là tỷ lệ theo số ca. SRC-09 và SRC-12 cùng phát hiện lỗi chọn nhanh ngày quá khứ khi tìm kiếm nên 8 ca Fail tương ứng 7 vấn đề.
- Báo cáo ở thư mục `report/` của gói nộp giữ nguyên kết quả và ảnh của lần chạy này. Mở `index.html` ở thư mục gốc để lọc theo ID, xem từng ảnh và đối chiếu với bảng Excel. HTML Report cho phép tìm theo cùng ID.

## 12. Booking Write Test

Test Case BOOK-05 thực hiện tạo booking có ghi dữ liệu.

Mặc định test được Skip để tránh tạo dữ liệu ngoài ý muốn.

Chỉ chạy khi:

- Có tài khoản test được nhóm cấp.
- Có storageState hợp lệ.
- Được phép tạo booking trên môi trường demo.

Không commit `.env`, storageState hoặc thông tin tài khoản lên GitHub.

## 13. Team Responsibility

| Member      | Responsibility                                           |
| ----------- | -------------------------------------------------------- |
| Kim Phượng  | UI Automation Testing, UI Test Cases và tài liệu phần UI |
| Anh Nguyên  | API Backend và API Automation                            |
| Chánh Khang | Phần CI/CD và phối hợp tích hợp theo phân công nhóm      |

Các phần việc của thành viên khác được quản lý và trình bày riêng.

## 14. Kịch bản demo ngắn

1. Mở `index.html` trong thư mục đã giải nén. Lọc theo trạng thái hoặc tìm mã ca. Dùng tab Phạm vi trong Excel để giải thích cách đối chiếu chức năng và mã kiểm thử.
2. Trong thư mục `demo5-playwright`, chạy `npm test -- --list --reporter=list` để đếm mã, sau đó chạy `npm test -- --grep "@smoke" --headed` để trình bày cách dùng chung kịch bản với bốn bộ dữ liệu.
3. Mở `tests/booking.spec.ts`, giải thích fixture cấp đối tượng trang cho BOOK-01. Dùng `npm test -- --grep "BOOK-01" --headed` để minh họa tăng và giảm số khách.
4. Trong báo cáo đã đóng gói, tìm BOOK-14. So sánh ngày tìm kiếm và ngày trên thẻ đặt phòng. Phân biệt ca có sai lệch, ca thiếu tiêu chí và ca tắt ghi dữ liệu.
5. Báo cáo đóng gói lưu kết quả lúc nộp. `npm run report` trong dự án mở báo cáo của lần chạy mới nhất. Nếu mạng chậm khi bảo vệ, dùng ảnh và nhật ký đã đóng gói.

## 15. Conclusion

Dự án tập trung xây dựng bộ UI Automation Framework bằng Playwright và TypeScript cho Airbnb Demo 5.

Framework hướng đến khả năng tái sử dụng, dễ bảo trì, kiểm thử các luồng nghiệp vụ chính và cung cấp bằng chứng thực thi thông qua Logging và HTML Report.

**Project:** Airbnb – Demo 5  
**Course:** CyberSoft Capstone  
**Automation:** Playwright + TypeScript
