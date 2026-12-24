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
│       └── home-results.csv
│
├── fixtures/
│   └── base-test.ts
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
│   └── rooms.spec.ts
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

### Run All Tests

```powershell
npm test
```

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

Không sử dụng hard-sleep để chờ giao diện trong các kịch bản trên.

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

- Screenshot: `only-on-failure`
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

### Home Execution Evidence

`docs/test-execution/home-results.csv`

Lưu kết quả khảo sát và kiểm thử thực tế của module Home, City, Navigation và Responsive Testing.

Có thể mở CSV bằng Google Sheets thông qua:

**File → Import → Upload**

## 11. Test Execution Results

Theo các báo cáo thực thi đã ghi nhận:

**Playwright Automated Test Run**

| Result  | Count |
| ------- | ----: |
| Passed  |    15 |
| Failed  |     0 |
| Skipped |     1 |
| Total   |    16 |

Execution time: 49.5 seconds.

TypeScript typecheck completed without reported errors.

**Home UI Testing**

| Result  | Count |
| ------- | ----: |
| Passed  |    18 |
| Blocked |     1 |
| Total   |    19 |

Lưu ý: Hai nguồn kết quả là các lần kiểm thử riêng biệt. Các Test Case ID trùng nhau được đối chiếu khi tổng hợp, không cộng trùng để tạo số liệu coverage.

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

## 14. Conclusion

Dự án tập trung xây dựng bộ UI Automation Framework bằng Playwright và TypeScript cho Airbnb Demo 5.

Framework hướng đến khả năng tái sử dụng, dễ bảo trì, kiểm thử các luồng nghiệp vụ chính và cung cấp bằng chứng thực thi thông qua Logging và HTML Report.

**Project:** Airbnb – Demo 5  
**Course:** CyberSoft Capstone  
**Automation:** Playwright + TypeScript
