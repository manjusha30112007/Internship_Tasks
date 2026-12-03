import express from "express";
const app = express();
app.use(express.json());
const students = [
    { id: 1, name: "kaviya", department: "AIDS" },
    { id: 2, name: "Bujji", department: "CSE" },
    { id: 3, name: "priya", department: "ECE" }
];
app.get("/students", (req, res) => {
    res.json(students);
});
app.post("/students", (req, res) => {
    const newStudent = {
        id: req.body.id,
        name: req.body.name,
        department: req.body.department
    };
    students.push(newStudent); 
    res.json({
        message: "Student added successfully",
        students: students
    });
});
app.put("/students/:id", (req, res) => {
    const id = Number(req.params.id);

    const student = students.find(s => s.id === id);

    if (!student) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    student.name = req.body.name;
    student.department = req.body.department;

    res.json({
        message: "Student updated successfully",
        student: student
    });
});
app.delete("/students/:id", (req, res) => {
    const id = Number(req.params.id);

    const index = students.findIndex(s => s.id === id);

    if (index === -1) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    const deletedStudent = students.splice(index, 1);

    res.json({
        message: "Student deleted successfully",
        student: deletedStudent[0]
    });
});
app.listen(3000, () => {
    console.log("Server running on port 3000");
});