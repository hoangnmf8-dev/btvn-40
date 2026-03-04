const express = require("express");
const fs = require("fs/promises");

const app = express();
app.use(express.json());

//Read file function
const readUsersFile = async () => {
  const data = await fs.readFile("./data/users.json", "utf-8");
  return JSON.parse(data);
}

//GET Users
app.get("/users", async (req, res) => {
  const users = await readUsersFile();
  const searchClientValue = req.query.q?.toLowerCase();
  if(searchClientValue) {
    const validContent = users.filter(user => {
      return user?.name?.toLowerCase().includes(searchClientValue) || user?.email?.toLowerCase().includes(searchClientValue);
    });
    res.status(200).json(validContent);
  } else {
    res.status(200).json(users);
  }
});

//GET /users/:id
app.get("/users/:id", async (req, res) => {
  const users = await readUsersFile();
  const userId = req.params.id;
  const userValid = users.find(user => user.id === +userId);
  if(userValid) {
    res.status(200).json(userValid);
  } else {
    res.status(404).json({message: "User not found"});
  }
});

//POST /users
app.post("/users", async (req, res) => {
  const users = await readUsersFile();
  let newUsers = [];
  if(req.body.name && req.body.email) {
    newUsers = [
      ...users,
      {
        id: users.length > 0 ? +users[users.length - 1].id + 1 : 0,
        ...req.body
      }
    ];
    await fs.writeFile("./data/users.json", JSON.stringify(newUsers, null, 2));
    res.status(201).json({
      id: users.length > 0 ? +users[users.length - 1].id + 1 : 0,
      ...req.body
    });
  } else {
    res.status(400).send("Failed to create new user.");
  }
})

// PUT /users/:id (Thay đổi toàn bộ !== patch)
app.put("/users/:id", async (req, res) => {
  const users = await readUsersFile();
  const userId = +req.params.id;
  const userValid = users.find(user => user.id === userId);
  let newUsers = [];
  if(userValid) {
    newUsers = users.map(user => {
      if(user.id === userId) {
        return {
          ...req.body,
          id: userId // Tránh việc client cố tình gửi id thì sẽ ghi đè lại được
        }
      };
      return user;
    });
    await fs.writeFile("./data/users.json", JSON.stringify(newUsers, null, 2));
    res.status(200).json({
      ...req.body,
      id: userId
    });
  } else {
    res.status(404).json({
      message: "User not found"
    });
  }
})

//DELETE /users
app.delete("/users/:id", async (req, res) => {
  const users = await readUsersFile();
  const userId = +req.params.id;
  const userValid = users.find(user => user.id === userId);
  let newUsers = [];

  if(userValid) {
    newUsers = users.filter(user => user.id !== userId);
    await fs.writeFile("./data/users.json", JSON.stringify(newUsers, null, 2));
    res.status(200).json({
      message: "Deleted successfully"
    });
  } else {
    res.status(404).json({
      message: "User not found"
    });
  }
})

//Khởi chạy server
app.listen(3000, () => {
  console.log("Đang chạy với cổng 3000");
})