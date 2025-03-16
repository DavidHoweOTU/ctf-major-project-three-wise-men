
const express = require('express');
const app = express();
const port = 9000;

//look for index.html as our startup page in the www folder
app.use(express.static('www'));

app.listen(port, () => {
    console.log(`Web server listening on ${port}`);
});
