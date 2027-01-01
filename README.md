# Dư Dả

**Hiểu tiền. Sống dư dả.** Ứng dụng quản lý tài chính cá nhân bằng tiếng Việt, tiền VND, dùng trên điện thoại như một app, chạy được khi không có mạng.

- Không cần đăng nhập. Sổ nằm trên máy của người dùng, app không gửi dữ liệu đi đâu.
- Không CDN, không theo dõi, không bước build. Chính sách CSP trong `index.html` chặn mọi kết nối ra ngoài.

Ứng dụng: https://87vsn22rnm-png.github.io/du-da/

Bản TEST: https://87vsn22rnm-png.github.io/du-da/test/

## Cài lên điện thoại

| Máy | Cách làm |
|---|---|
| iPhone | Mở địa chỉ app bằng Safari, bấm Chia sẻ, chọn "Thêm vào MH chính". Từ đó chỉ mở app bằng icon: Safari và icon giữ hai sổ riêng. |
| Android | Mở bằng Chrome, menu ba chấm, "Cài đặt ứng dụng". |

Sao lưu đều đặn ở **Cài đặt, Sao lưu ngay**. Nên đặt mật khẩu cho file. Quên mật khẩu thì không mở lại được.

## Mã nguồn

| File | Việc |
|---|---|
| `js/core.js` | Tính toán thuần: số dư, thẻ, dự báo, chốt kỳ, CSV, nhận xét, sao lưu, kiểm tra dữ liệu. Không đụng màn hình hay bộ nhớ. |
| `js/store.js` | localStorage, bản sao IndexedDB, tách kho dữ liệu TEST. |
| `js/app.js` | Giao diện, lưu nguyên khối, hàng chờ đồng bộ, khóa PIN. |
| `js/vendor.js` | Preact, htm và bộ icon, đi kèm app. |
| `tools/gold.mjs`, `tools/fx.mjs`, `.github/workflows/gold.yml` | GitHub Actions lấy giá vàng PNJ và tỷ giá Vietcombank công khai, ghi `data/gold.json`, `data/fx.json` cạnh app. |
| `sw.js` | Dùng offline. Mỗi phiên bản một cache. |

Chạy trên máy: `python3 -m http.server` trong thư mục này rồi mở `http://localhost:8000`.

## Kiểm thử

```
node --test tests/core.test.js   # phần tính toán
node tests/e2e.js                # toàn bộ app trong Chromium, cần Playwright và python3-openpyxl
node tests/e2e.js 19,23          # chỉ vài mục
```

## Phát hành

Mã nguồn ở nhánh `main`. Trang web ở nhánh `gh-pages`, chỉ gồm các file app cần.

1. Sửa mã, tăng `VER` trong `js/app.js` **và** `VERSION` trong `sw.js` cho giống nhau, chạy đủ test, commit.
2. `tools/publish.sh test` rồi `git push origin gh-pages`: lên địa chỉ `/test/`.
3. Dùng thử theo `docs/UAT-CHECKLIST.md`.
4. Khi đã duyệt: `git tag v2.0.0`, `tools/publish.sh prod v2.0.0`, `git push origin gh-pages --tags`.

Người đang dùng thấy "Có phiên bản mới" và tự bấm cập nhật. Muốn quay lại bản cũ, publish lại tag cũ (kèm một `VERSION` mới).

**Không đổi** tên repo sau khi phát hành (địa chỉ đổi là điện thoại mở ra sổ trống), các khóa `sotc-*` trong localStorage và giá trị `app: "so-thu-chi"` trong file sao lưu.

## Nối máy chủ sau này

`connect()` trong `js/app.js` là chỗ duy nhất cần thay. Trả về `null` thì app chạy trên máy. Trả về `{db, me}` thì app đồng bộ, với `me` là mã người dùng đã xác thực và `db` có `collection(path).onSnapshot(f)` cùng `doc(path).get/set/update/delete`. Lỗi mạng có `code: "unavailable"`. Mã máy chủ, khóa và dữ liệu người dùng không được đặt trong repo này; địa chỉ máy chủ phải thêm vào `connect-src` của CSP. Bản chạy trong Claude dùng sẵn đúng giao diện này.
