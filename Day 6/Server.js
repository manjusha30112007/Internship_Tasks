/*import http from 'http';
const server = http.createServer((req, res)=>{
    if(req.method === 'GET' && req.url === '/'){
        res.end("Welcome to home page");
    }
    else if(req.method === 'GET' && req.url === '/About'){
        res.end("Welcome to About page");
    }
    else{
        res.statusCode = 404;
        res.end("Page not found");
    }
});
server.listen(3000, ()=>{
    console.log("Server is running on part 3000");
});*/
/*
import express from "express";
import helmet from "helmet";
import cors from "cors";
import 'dotenv/config'
const app = express();
//const port = 3000
const port=process.env.PORT;

app.use(helmet());

//app.use(cors({
    //origin:"http://localhost:3000"
//}))

app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.get('/students', (req, res) => {
  res.json([
    {id : 1, name: 'Jais'},
    {id : 2, name: 'Veera'}
  ])
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})*/

import express from "express";
import cors from "cors";
import helmet from "helmet";

const app = express();
const PORT = 5001;

// Middleware
app.use(express.json());

app.use(cors({
    origin: "http://localhost:3000"
}));

app.use(helmet());

// Student array
let students = [
    { id: 1, name: "jais", age: 20, department: "AIDS" },
    { id: 2, name: "vicky", age: 21, department: "CSE" },
    { id: 3, name: "veera", age: 20, department: "IT" }
];

// 1. POST - Add a student
app.post("/students", (req, res) => {

    const { name, age, department } = req.body;

    if (!name || !age || !department) {
        return res.status(400).json({
            message: "Please provide all student details"
        });
    }

    const newStudent = {
        id: students.length > 0
            ? Math.max(...students.map(s => s.id)) + 1
            : 1,
        name,
        age,
        department
    };

    students.push(newStudent);

    res.status(201).json({
        message: "Student added successfully",
        student: newStudent
    });
});

// 2. GET - Get all students
app.get("/students", (req, res) => {

    res.status(200).json(students);

});

// 3. GET - Get student by ID
app.get("/students/:id", (req, res) => {

    const id = Number(req.params.id);

    const student = students.find(s => s.id === id);

    if (!student) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    res.status(200).json(student);

});

// 4. PUT - Update student
app.put("/students/:id", (req, res) => {

    const id = Number(req.params.id);

    const student = students.find(s => s.id === id);

    if (!student) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    const { name, age, department } = req.body;

    if (!name || !age || !department) {
        return res.status(400).json({
            message: "Please provide all student details"
        });
    }

    student.name = name;
    student.age = age;
    student.department = department;

    res.status(200).json({
        message: "Student updated successfully",
        student: student
    });

});

// 5. DELETE - Delete student
app.delete("/students/:id", (req, res) => {

    const id = Number(req.params.id);

    const index = students.findIndex(s => s.id === id);

    if (index === -1) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    const deletedStudent = students.splice(index, 1);

    res.status(200).json({
        message: "Student deleted successfully",
        student: deletedStudent[0]
    });

});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
