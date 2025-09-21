const express = require('express');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const app = express();
const PORT = 3001;

app.use(express.json());

const usersFile = path.join(__dirname, 'users.json');

function loadUsers(){
  if(!fs.existsSync(usersFile)) return [];
  try {
    return JSON.parse(fs.readFileSync(usersFile));
  } catch(e){
    return [];
  }
}

function saveUsers(users){
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
}

app.post('/api/register', (req,res)=>{
  const { username, email, password } = req.body;
  if(!username || !email || !password) return res.json({ message: 'Minden mező kitöltése kötelező.' });
  let users = loadUsers();
  if(users.find(u=>u.email===email)) return res.json({ message: 'Ez az email már regisztrálva van.' });
  if(users.find(u=>u.username===username)) return res.json({ message: 'Ez a felhasználónév már foglalt.' });
  const hash = bcrypt.hashSync(password, 8);
  users.push({ username, email, passwordHash: hash, servers: [] });
  saveUsers(users);
  res.json({ message: 'Sikeres regisztráció!' });
});

app.post('/api/login', (req,res)=>{
  const { email, password } = req.body;
  if(!email || !password) return res.json({ success:false, message: 'Minden mező kitöltése kötelező.' });
  let users = loadUsers();
  const user = users.find(u=>u.email===email);
  if(!user) return res.json({ success:false, message: 'Nincs ilyen felhasználó.' });
  const ok = bcrypt.compareSync(password, user.passwordHash);
  if(!ok) return res.json({ success:false, message: 'Hibás jelszó.' });
  return res.json({ success:true, message: 'Sikeres bejelentkezés!', username: user.username });
});

app.get('/api/servers', (req,res)=>{
  const { email } = req.query;
  let users = loadUsers();
  const user = users.find(u=>u.email===email);
  res.json(user ? user.servers : []);
});

app.post('/api/create-server', (req,res)=>{
  const { email, name, type } = req.body;
  let users = loadUsers();
  const user = users.find(u=>u.email===email);
  if(user){
    user.servers.push({ name, type });
    saveUsers(users);
    return res.json({ servers: user.servers });
  } else {
    return res.json({ servers: [] });
  }
});

app.listen(PORT, "0.0.0.0", ()=> console.log('Backend fut a http://0.0.0.0:'+PORT));
