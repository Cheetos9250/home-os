# Home OS

หน้าเดียวรวมปุ่มเข้าทุกแอป: Study, Language, Money, Life, Case

https://cheetos9250.github.io/home-os/

ลิงก์ Money และ Life เป็นของส่วนตัว: แตะการ์ดครั้งแรกแล้ววางที่อยู่เว็บ เก็บในเครื่องนั้นเท่านั้น ห้ามใส่ใน repo นี้ (public)

เปิดจากที่อยู่รวมทุกแอป (gateway ใน Money OS, ที่อยู่เป็นของส่วนตัว) ได้ด้วย: ปุ่ม Sign in once for all apps จะล็อกอิน Study, Money และ Life ทีเดียว ลิงก์ในหน้านี้จึงต้องเป็น path สัมพัทธ์

ไฟล์เดียวคือ `index.html` ไม่มี build ไม่มี dependency

ไอคอน: Fluent Emoji 3D (Microsoft, MIT License) https://github.com/microsoft/fluentui-emoji ยกเว้น Study และ Language ที่มาจาก repo study-os

ลิงก์ครั้งเดียว: เปิด `https://cheetos9250.github.io/home-os/#links=<base64url ของ {"money":"https://…","life":"https://…"}>` แอปจะเก็บลิงก์ Money และ Life ไว้ในเครื่องนี้แล้วลบส่วนหลัง # ออกจากแถบที่อยู่ทันที (ส่วนหลัง # ไม่ถูกส่งไปเซิร์ฟเวอร์) อย่าเก็บลิงก์แบบนี้ไว้ใน repo
