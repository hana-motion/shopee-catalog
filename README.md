# คู่มือติดตั้ง Shopee-Catalog (ฟรี 100%)

โครงสร้างระบบทั้งหมดทำงานร่วมกันดังนี้:

```text
[เปิดหน้าสินค้า Shopee บน Chrome]
        │  (คลิก Chrome Extension ดึงข้อมูลอัตโนมัติ)
        ▼
[Google Apps Script + Google Sheet]  ◄── หลังบ้าน (เพิ่ม/แก้/ปักหมุด/ลบ)
        │  (กดปุ่ม 🚀 Publish)
        ▼
[GitHub Repository (site/data.json)]
        │  (Auto-Deploy ~30 วินาที)
        ▼
[Cloudflare Pages]  ──► หน้าเว็บ Shopee-Catalog โหลดไว ฟรี 100%
```

---

## ขั้นที่ 1: อัปโหลดโค้ดขึ้น GitHub และเชื่อมต่อ Cloudflare Pages

1. สร้าง Repository ใหม่บน GitHub (ตั้งชื่อเช่น `shopee-catalog` จะตั้งเป็น Private หรือ Public ก็ได้)
2. อัปโหลดโฟลเดอร์ `site/` (ที่มีไฟล์ `index.html`, `styles.css`, `app.js`, `data.json`) ขึ้นไปที่ Repository
3. เข้า **Cloudflare Dashboard** → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
4. เลือก Repository `shopee-catalog` แล้วตั้งค่า:
   - **Production branch:** `main`
   - **Build command:** *(เว้นว่างไว้)*
   - **Build output directory:** `site`
5. กด **Save and Deploy** — คุณจะได้ลิงก์เว็บ เช่น `https://shopee-catalog.pages.dev` ฟรี 100%

---

## ขั้นที่ 2: สร้าง GitHub Token (ให้ Apps Script อัปเดตไฟล์ `site/data.json` ได้)

1. ไปที่ GitHub → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**
2. เลือก **Only select repositories** → เลือก `shopee-catalog`
3. ตรง **Repository permissions** → **Contents** เปลี่ยนเป็น **Read and write**
4. กด Generate แล้วคัดลอก Token เก็บไว้

---

## ขั้นที่ 3: ตั้งค่าหลังบ้าน Google Sheet + Apps Script

1. สร้าง Google Sheet ใหม่ (เช่นตั้งชื่อ `Shopee-Catalog DB`)
2. ไปที่เมนู **Extensions (ส่วนขยาย)** → **Apps Script**
3. นำไฟล์ในโฟลเดอร์ `apps-script/` ไปวาง:
   - คัดลอกโค้ดจาก `apps-script/Code.gs` ไปแทนที่ในไฟล์ `Code.gs`
   - กดปุ่ม `+` เพิ่มไฟล์ HTML ตั้งชื่อ `Admin` แล้วคัดลอกโค้ดจาก `apps-script/Admin.html` ไปวาง
4. ไปที่ไอคอนฟันเฟือง **Project Settings** → เลื่อนลงมาที่ **Script Properties** → กด **Add script property** เพิ่มค่าต่อไปนี้:
   - `ADMIN_TOKEN` = ตั้งรหัสลับของคุณเอง (เช่น `my-secret-2026`)
   - `GITHUB_TOKEN` = Token ที่ได้จากขั้นที่ 2
   - `GITHUB_OWNER` = ชื่อผู้ใช้ GitHub ของคุณ
   - `GITHUB_REPO` = `shopee-catalog`
   - `GITHUB_BRANCH` = `main`
   - `GITHUB_FILE_PATH` = `site/data.json`
5. กด **Run** ฟังก์ชัน `setupSheets` 1 ครั้ง (อนุญาตสิทธิ์ Google Account) → ระบบจะสร้างแท็บ `Categories` และ `Products` ให้อัตโนมัติ
6. กดปุ่ม **Deploy** → **New deployment** → เลือกชนิด **Web app**:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone` *(ปลอดภัยเพราะทุกคำสั่งต้องใช้ `ADMIN_TOKEN` ของคุณเท่านั้น)*
   - กด **Deploy** แล้วคัดลอก **Web App URL** (`https://script.google.com/macros/s/.../exec`) เก็บไว้

> 💡 คุณสามารถเปิด **Web App URL** นี้เป็นหน้า **Admin Dashboard** เพื่อจัดการสินค้าและกด **🚀 Publish ขึ้น Cloudflare** ได้ หรือจะกดจากเมนู `🛍️ Shopee-Catalog` บนแถบเมนูของ Google Sheet โดยตรงก็ได้

---

## ขั้นที่ 4: ติดตั้ง Chrome Extension (`Shopee-Catalog Clipper`)

1. เปิด Google Chrome แล้วพิมพ์ในช่อง URL: `chrome://extensions`
2. เปิดสวิตช์ **Developer mode (โหมดนักพัฒนาซอฟต์แวร์)** มุมขวาบน
3. กดปุ่ม **Load unpacked (โหลดส่วนขยายที่แตกไฟล์แล้ว)**
4. เลือกโฟลเดอร์ `chrome-extension` ในเครื่องของคุณ
5. ปักหมุดไอคอน **Shopee-Catalog Clipper** ไว้บนแถบ Chrome
6. คลิกไอคอน Extension → ใส่ค่าที่ตั้งไว้:
   - **Apps Script Web App URL**
   - **ADMIN_TOKEN**
   - **Shopee Affiliate ID** *(ไม่บังคับ — ถ้าใส่ ระบบจะสร้างลิงก์ Affiliate ให้อัตโนมัติทุกครั้ง)*
7. กด **บันทึกการตั้งค่า**

---

## วิธีใช้งานประจำวัน

1. เปิดดูสินค้าใน `shopee.co.th` อ่านรายละเอียดและรีวิวจนถูกใจ
2. คลิกไอคอน **Shopee-Catalog Clipper** → ข้อมูลชื่อ, ราคา, ราคาเต็ม, ยอดขาย, คะแนน, รูปภาพ และลิงก์จะถูกดึงมาให้อัตโนมัติ
3. เลือกหมวดหมู่ / ใส่โน้ตแอดมิน / ติ๊กปักหมุด (ถ้าต้องการ)
4. กด **💾 บันทึกเข้า Shopee-Catalog** (หรือติ๊ก **🚀 Publish ขึ้นเว็บทันที** เพื่ออัปเดตหน้าเว็บเลย)
5. ภายใน ~30 วินาที สินค้าจะขึ้นแสดงบนหน้าเว็บ Cloudflare Pages ของคุณทันที!
