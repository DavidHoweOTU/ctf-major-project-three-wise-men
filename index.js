const express = require('express');
const fileUpload = require('express-fileupload');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const path = require('path');
const { execSync } = require('child_process');
const fs = require('fs');
const { FILE } = require('dns');
const app = express();
const port = 9000;


//look for index.html as our startup page in the file_upload folder
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'landing_page.html'));
});
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.set('views', __dirname + '/file_inclusion');
app.set('view engine', 'pug');

// app.use(express.static('file_upload'));
app.use('/file_upload', express.static(path.join(__dirname, 'file_upload')));
// app.use('/file_inclusion', express.static(path.join(__dirname, 'file_inclusion')));
app.use(session({
    secret: 'HeavenRefiningDemonVenerable',
    saveUninitialized: false,
    resave: false,
}))
// Listen to port 9000
app.listen(port, () => {
    console.log(`Web server listening on ${port}`);
});


// FILE UPLOAD

// Provides temporary directory for file upload
app.use(fileUpload({
    useTempFiles: true,
    tempFileDir: '/tmp/'
}));

// /file_upload POST
app.post('/file_upload', async (request, response) => {
    if (request.files == null) {
        response.send('<h1>Error uploading file</h1><br><h2>No file selected.</h2>');
    }
    const file = request.files.uploaded_files;
    const desired_file_path = path.join(path.join(__dirname, '//file_upload//uploads'), file.name);
    
    // Debugging logs (delete later)
    console.log('Checking file extension and MIME type.');
    console.log(file.name)
    console.log(file.mimetype)

    if (file.name.toLowerCase().endsWith('.txt') && file.mimetype === 'text/plain') {
        console.log('Checking file contents with file command.');
        const output = execSync(`file ${file.tempFilePath}`)
        if (output.includes('text')) {
            file.mv(desired_file_path, (error) => {
                if (error) {
                    response.send(`Error while moving the file: ${error}.`);
                    response.end();
                    return;
                }
                
                const fileContent = fs.readFileSync(desired_file_path, 'utf8');
                const relativePath = 'file_upload/uploads/' + file.name;

                // Read the render_text.html template
                //check for // when running in kali linux
                fs.readFile(path.join(__dirname, '//file_upload//render_text.html'), 'utf8', (err, htmlTemplate) => {
                    if (err) {
                        return response.status(500).send("Error loading HTML template.");
                    }
                    // Replace the template placeholders with file content and path
                    const renderedHtml = htmlTemplate
                        .replace('{{fileContent}}', fileContent)
                        .replace('{{relativePath}}', relativePath);
                    response.status(200).send(renderedHtml);
                });

            });        
        } else {
            response.send('<h1>Error uploading file</h1><br><h2>Incorrect file type. Must be a .txt file.</h2>');
        }
    }
    else {
        response.send('<h1>Error uploading file</h1><br><h2>Incorrect file type. Must be a .txt file.</h2>');
    }
});


// ENUMERATION

// Enumeration challenge page
app.get('/enumeration', (request, result) => {
    result.sendFile(path.join(__dirname, 'enumeration', 'index.html'));
});

// Returns logs directory contents for dropdown
app.get('/enumeration/logs', (request, result) => {
    const logsDirectory = path.join(__dirname, 'enumeration', 'logs');
    fs.readdir(logsDirectory, (err, files) => {
        if (err) {
            console.error('Error reading logs directory:', err);
            return result.status(500).json({ error: 'Failed to read logs directory' });
        }
        result.json(files);
    });
});

// Returns files in file system
app.get('/enumeration/*', (request, response) => {

    decodedURL = decodeURI(request.url);

    // Block access unless accessing /logs
    if (!request.url.startsWith('/enumeration/logs')) {
        console.log(request.url);
        return response.status(404).send(`<h1>Error loading file</h1><br>${decodedURL}<br><h2>Path out of bounds</h2>`);
    }
    // Block path traversal through ../
    if (request.url.includes('..')) {
        console.log(request.url);
        return response.status(404).send(`<h1>Error loading file</h1><br>${decodedURL}<br><h2>Path out of bounds</h2>`);
    }

    const filePath = `${__dirname}${decodedURL}`;

    // Ensure path exists
    if (!fs.existsSync(filePath)) {
        return response.status(404).send(`<h1>Error loading file</h1><br>${decodedURL}<br><h2>File does not exist</h2>`);
    }

    // Read file and send as response
    fs.readFile(filePath, async (err, file) => {
        // Do not provide information if directory exists already
        if (err != null && err.code == 'EISDIR') {
            const sleep = ((ms) => new Promise(resolve => setTimeout(resolve, ms)));
            await sleep(500); // Wait 500 ms if dir exists
            return response.status(404).send(`<h1>Error loading file</h1><br>${decodedURL}<br><h2>File does not exist</h2>`);
        } 
        // Standard server error handling
        if (err) {
            return response.status(500).send(`<h1>Internal server error<h1><br><h2>File could not be loaded<h2>`);
        }

        // Send file
        return response.type('text/plain').send(file);
    })
});

//making sure you can still access file_inclusion directory
app.get('/file_inclusion', (request, response) => {
    return response.sendFile(path.join(__dirname, 'file_inclusion', 'index.html'));
})

app.get('/create_account', (request, response) => {
    return response.sendFile(path.join(__dirname, 'file_inclusion', 'create_account.html'));
})

//verifying if user is signed in
app.get('/profile', (request, response) => {
    if (!request.session.user) {
        return response.redirect('/create_account'); 
    }

    let profilepicurl = request.cookies.profile_pic;
    if (profilepicurl && profilepicurl.startsWith('http://')) {
        try {
            let urlObj = new URL(profilepicurl);
            let relativePath = urlObj.pathname.replace('/file_inclusion/', '');
            const basePath = path.join(__dirname, 'file_inclusion');
            const filePath = path.join(basePath, relativePath);
            
            if (!fs.existsSync(filePath)) {
                return res.status(404).send('File not found.');
            }
            const fileContent = fs.readFileSync(filePath, 'utf8');
            return response.send(`<h1>Local File Inclusion</h1><pre>${fileContent}</pre>`);
        } catch (err) {
            return response.send('Error reading file.');
        }
    }

    response.render('profile', {
        user: request.session.user,
        profilepicture: profilepicurl
    });
})

//creating account
app.post('/create_account', (request, response) => {
    const {link, fname, lname, email} = request.body;
    request.session.user = {
        link,
        fname,
        lname,
        email
    };
    response.cookie('profile_pic', link);
    response.redirect('/file_inclusion');

})



// Catch all 404 error
app.use((request, response) => {
    console.log("404!");
    return response.status(404).send(`<h1>Error loading page</h1><br>${request.path}<br><h2>Path out of bounds</h2>`);
});