const express = require('express');
const app = express();
const db = require('mysql2')
const port = 2228;
app.use(express.json());

const sql = db.createConnection({
    database: "CodeWave",
    user: "root",
    password: "root"
})
sql.connect((err)=>{
    if (err) {
        console.log(`unable to connect to database because ${err}`);
    } else {
        console.log(`connected successfully`);
    }
})
//create users
app.post('/student',(req,res)=>{
    try {
        const query = `insert into CodeWave.student (full_name,stack,email)value(?,?,?)`
        console.log(query);
        
        const {full_name,stack,email} = req.body
        sql.query(query,[full_name,stack,email],(err,data)=>{
      if (err) {
        res.status(400).json({message: err.message})
        
      } else {
        res.status(200).json({
            message: "successful",
            data: data
        })
      }
        })
    } catch (error) {
        res.status(500).json({
            message: "internal server error",
            error: error.message
        })
    }
})

// read users to get all student

app.get('/student',(req,res)=>{
     try {
        const query = "SELECT * FROM CodeWave.student"
        sql.query(query,(err,result)=>{
           if (err) {
            res.status(400).json({
                message: "internal problem",
                data: err.message
            })
           } else {
            res.status(200).json({
                message: "successful",
                data: result
            })
           }
        })
     } catch (error) {
        res.status(400).json({
            message: "internal issue",
            error: error.message
        })
     }
})
// to get a single student

app.get('/student/:student_ID',(req,res)=>{
      try {
        const query = `SELECT * FROM CodeWave.student WHERE student_ID = ${req.params.student_ID}`
       sql.query(query,(err,result)=>{
           if (err) {
             res.status(400).json({
                message: "internal issues",
                error: err.message
             })
           } else {
             res.status(200).json({
                message: "successful",
                data: result
             })
           }
       })
      } catch (error) {
        res.status(400).json({
            message: err.sqlMessage
        })
      }
})

// to update 
app.patch('/student/:student_ID',(req,res)=>{
    try {
        const query = `UPDATE CodeWave.student set full_name = ?, stack = ?, email = ? WHERE student_ID =${req.params.student_ID}`
        const {full_name,stack,email} = req.body
        sql.query(query,[full_name,stack,email],(err,result)=>{
           if (err) {
            res.status(400).json({
                message: "internal issues",
                error: err.message
             })
           } else {
            res.status(200).json({
                message: "updated successfully",
                data: result
             })
           }
        })
    } catch (error) {
        res.status(400).json({
            message: err.sqlMessage
        })
    }
})
// to delete all
app.delete('/student',(req,res)=>{
     try {
      const query = "DELETE FROM CodeWave.student"
      sql.query(query,(err,result)=>{
        if (err) {
            res.status(400).json({
                message: err.message
            })
        } else {
            res.status(200).json({
                message: "successfully deleted table",
                data: result
            })
        }
      })
        
     } catch (error) {
        res.status(400).json({
            message: err.sqlMessage
        })
     }
})
// to delete by id
app.delete('/student/:id',(req,res)=>{
  try {
    const query = `DELETE FROM CodeWave.student WHERE student_ID = ${req.params.id}`
    sql.query(query,(err,result)=>{
        if (err) {
            res.status(400).json({
                message: err.message
            })
        } else {
            res.status(200).json({
                message: "successfully deleted user",
                data: result
            })
        }
    })
  } catch (error) {
     res.status(400).json({
         message: err.message
     })
  }
})
// create score table
app.post('/score/:student_ID', (req, res) => {
    const { punctuality_score, assignment_score } = req.body;
    const { student_ID } = req.params;
    const total_score = Number(punctuality_score) + Number(assignment_score);

    const query = `SELECT * FROM CodeWave.Student WHERE student_ID = ?`;
    sql.query(query, [student_ID], (err, result) => {
        if (err) return res.status(500).json({ message: err.message });

        if (result.length === 0) {
            return res.status(404).json({ message: "Student not found" });
        }

        const query = `INSERT INTO Score (user_ID, punctuality_score, assignment_score, total_score) VALUES (?, ?, ?, ?)`;
        sql.query(query, [student_ID, punctuality_score, assignment_score, total_score], (err2) => {
            if (err2) {
                res.status(400).json({ message: "something went wrong", error: err2.sqlMessage });
            } else {
                res.status(200).json({ message: "successfully created student score" });
            }
        });
    });
});
// get all score
app.get("/scores",(req,res)=>{
try {
  
    const query = `SELECT a.full_name,a.stack,b.punctuality_score,b.assignment_score,b.total_Score FROM codewave.student a JOIN codewave.score b ON a.student_ID = b.user_Id;`

    sql.query(query,(err,result)=>{
      if(err){
        return res.status(400).json({
         err:err.sqlMessage
        })
      }
       res.status(200).json({message:"kindly find below, student info", data:result})
    })

} catch (err) {
     return res.status(500).json({
      message:"Erro",
      error: err.message
     })
}
})
// get score by id
app.get("/scores/:studentId",(req,res)=>{
 
try {
  const empty =(data)=>{
    
     if (data.length === 0) {
        return "NULL"
     } else {
        return data
     }
}
      const query = `SELECT a.full_name,a.stack,b.punctuality_score,b.assignment_score,b.total_Score FROM codewave.student a JOIN codewave.score b ON a.student_ID = b.user_Id where student_id = ${req.params.studentId}`

    sql.query(query,(err,result)=>{
      if(err){
        return res.status(400).json({
         err:err.sqlMessage
        })
      }
       res.status(200).json({message:"kindly find below, student info", data:empty(result)})
    })

} catch (err) {
     return res.status(500).json({
      message:"Erro",
      error: err.message
     })
}
})

app.listen(port,()=>{
    console.log(`app is running at port ${port}`);
})
