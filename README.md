# ARUMI Apps

เว็บไซต์ดาวน์โหลดแอปของ ARUMI — HTML5 + CSS3 + JavaScript ล้วน ไม่มี Backend ไม่มี Dependencies
โฮสต์ฟรีบน GitHub Pages และเก็บไฟล์ APK บน GitHub Releases

## เผยแพร่บน GitHub Pages
1. สร้าง Repository ใหม่บน GitHub (เช่น `ARUMI-Apps`)
2. อัปโหลดไฟล์ทั้งหมดในโฟลเดอร์นี้ไปที่ root ของ Repository (ต้องมีไฟล์ `.nojekyll` ด้วย — เป็นไฟล์ซ่อน)
3. ไปที่ **Settings → Pages**
4. ที่ **Source** เลือก **Deploy from a branch** แล้วเลือก Branch `main` และโฟลเดอร์ `/ (root)` กด **Save**
5. รอ 1–2 นาที เว็บไซต์จะอยู่ที่ `https://<ชื่อผู้ใช้>.github.io/ARUMI-Apps/`

ทุกลิงก์ในเว็บใช้ Relative Path จึงทำงานได้ทั้งที่ root และใน subpath ของ Repository

## ทดสอบในเครื่อง
เบราว์เซอร์ไม่อนุญาตให้โหลด `data/apps.json` เมื่อเปิดไฟล์ตรง ๆ ให้เปิดผ่านเซิร์ฟเวอร์ภายในเครื่อง:

    python3 -m http.server 8000

แล้วเปิด http://localhost:8000

## เพิ่มแอปใหม่
แก้ไฟล์ `data/apps.json` เพิ่มวัตถุในรายการ `apps`:

    {
      "id": "my-app",
      "name": "ชื่อแอป",
      "tagline": "คำอธิบายสั้น",
      "description": "คำอธิบายเต็ม",
      "platform": "Android",
      "repo": "ชื่อผู้ใช้/ชื่อ-repo",
      "icon": "assets/my-app.svg",
      "features": ["ฟีเจอร์ 1", "ฟีเจอร์ 2"],
      "screenshots": ["assets/shots/my-app-1.png"]
    }

วางไอคอนและภาพหน้าจอไว้ใน `assets/` ไม่ต้องแก้ HTML

## ระบบดาวน์โหลด
- ปุ่ม Download APK ชี้ไปที่ไฟล์ `.apk` ใน Release ล่าสุดโดยตรง หากอ่านข้อมูลไม่ได้จะพาไปที่ `https://github.com/<repo>/releases/latest`
- เวอร์ชัน วันที่ ขนาดไฟล์ และประวัติเวอร์ชัน อ่านจาก GitHub API สาธารณะ (ไม่ต้องใช้ Token) ข้อมูลจึงตรงกับ Release จริงเสมอ
- เมื่อออกเวอร์ชันใหม่ เพียงสร้าง Release พร้อมแนบไฟล์ APK และเขียนสิ่งที่เพิ่มเข้ามา/แก้บั๊กใน Release Notes เว็บจะอัปเดตเอง
- GitHub API จำกัด 60 ครั้ง/ชั่วโมงต่อ IP หากเกิน ปุ่มจะยังพาไปหน้า Release ได้ตามปกติ

## โครงสร้าง
    index.html  apps.html  app.html  updates.html  about.html
    styles/main.css   scripts/main.js
    data/apps.json    assets/
    .nojekyll  LICENSE
