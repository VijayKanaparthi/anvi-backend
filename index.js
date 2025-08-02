const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
const Todo = require("./model/Todo")

require("dotenv").config()

const app = express()

app.use(express.json())
app.use(cors())

// ENDPOINTS
app.post("/add-todo", async (req, res) => {
  try {
    const userData = req.body

    if (!userData) {
      return res.status(500).json({
        success: false,
      })
    }

    const newTodo = new Todo(userData) // create instance
    const result = await newTodo.save() // save to DB

    return res.status(200).json({
      success: true,
      data: result,
      message: "Todo added successfully",
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

app.get("/todos", async (req, res) => {
  try {
    const data = await Todo.find()
    return res
      .status(200)
      .json({ data: data, success: true, message: "Success" })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

app.put("/update-todo/:id", async (req, res) => {
  try {
    const { id } = req.params
    const { title, description } = req.body
    const updatedTodo = await Todo.findByIdAndUpdate(
      id,
      { title, description },
      { new: true }
    )
    res.status(200).json({ success: true, data: updatedTodo })
  } catch (error) {
    res.status(500).json({ success: false, message: "Error updating todo" })
  }
})

// DELETE a todo by ID
app.delete("/delete-todo/:id", async (req, res) => {
  try {
    const { id } = req.params
    const deletedTodo = await Todo.findByIdAndDelete(id)

    if (!deletedTodo) {
      return res.status(404).json({ success: false, message: "Todo not found" })
    }

    res
      .status(200)
      .json({ success: true, message: "Todo deleted successfully" })
  } catch (error) {
    res.status(500).json({ success: false, message: "Error deleting todo" })
  }
})

const PORT = process.env.PORT

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server Running at ${PORT} && Database Connected...`)
    })
  })
  .catch((err) => {
    console.log("Error in Database: ", err.message)
  })
