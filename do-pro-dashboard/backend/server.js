
require('dotenv').config();
const express = require('express');
const fs = require('fs');
const axios = require('axios');

const app = express();
app.use(express.json());

const DB = './db.json';

function loadDB() {
  if (!fs.existsSync(DB)) return {};
  return JSON.parse(fs.readFileSync(DB));
}

function saveDB(data) {
  fs.writeFileSync(DB, JSON.stringify(data, null, 2));
}

function getDO(key){
  return axios.create({
    baseURL: 'https://api.digitalocean.com/v2',
    headers: { Authorization: `Bearer ${key}` }
  });
}

app.post('/login', (req,res)=>{
  const { userId, apiKey } = req.body;
  let db = loadDB();
  db[userId] = apiKey;
  saveDB(db);
  res.json({status:"ok"});
});

app.get('/droplets/:userId', async (req,res)=>{
  let db = loadDB();
  const key = db[req.params.userId];
  if(!key) return res.status(404).json({error:"No API key"});
  try{
    const api = getDO(key);
    const r = await api.get('/droplets');
    res.json(r.data);
  }catch(e){
    res.status(500).json({error:"failed"});
  }
});

app.listen(3001, ()=>console.log("Backend running 3001"));
