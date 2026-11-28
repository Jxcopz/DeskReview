// ทำการ import http เข้ามาเพื่อทำการ run server
const express = require('express')
const path = require('path')
const app = express()


const host = 'localhost'
const port = 8000 // localhost:8000

// กำหนดค่าเริ่มต้นของ server เมื่อเปิดหน้าเว็บที่ localhost:8000 ขึ้นมา
const projectRoot = path.join(__dirname, '..')
app.use(express.static(projectRoot))

// ทำการ run server
app.listen(port, host, () => {
    console.log(`Server is running on http://${host}:${port}`)
})