require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const dns=require("dns")
const fs=require("fs")
// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.urlencoded({extended:true}))
app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});
app.post("/api/shorturl", (req, res) => {
  let url = req.body.url;
  console.log("Received URL:", url);

  try {
    let hostname = new URL(url).hostname;
    console.log("hostname:",hostname)
    dns.lookup(hostname, function (err) {
      if (err) {
        console.error("DNS Error:", err);
        return res.json({ error: "invalid url" });
      }

     
      
      let   data = JSON.parse(fs.readFileSync("data.json"));
      

      let found = data.find(d => d.original_url === url);
      if (found) return res.json(found);

      let obj = { original_url: url, short_url: data.length + 1 };
      data.push(obj);
      fs.writeFileSync("data.json", JSON.stringify(data));
      res.json(obj);
    });
  } catch {
    return res.json({ error: "invalid url" });
  }
});

app.get("/api/shorturl/:id",(req,res)=>{
  let id=Number(req.params.id)
  let data=JSON.parse(fs.readFileSync("data.json"))
  for(let i=0;i<data.length;i++){
    if(data[i].short_url===id) return res.redirect(data[i].original_url)
  }
  res.status(404).json({message:"short url not found"})
})


// Your first API endpoint
app.get('/api/hello', function(req, res) {
  res.json({ greeting: 'hello API' });
});

app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});
