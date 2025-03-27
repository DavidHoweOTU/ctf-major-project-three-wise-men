
const express = require('express');
const fileUpload = require('express-fileupload');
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

// app.use(express.static('file_upload'));
app.use('/file_upload', express.static(path.join(__dirname, 'file_upload')));
// app.use('/enumeration', express.static(path.join(__dirname, 'enumeration')));
app.use('/traversal', express.static(path.join(__dirname, 'traversal')));

app.listen(port, () => {
    console.log(`Web server listening on ${port}`);
});

app.use(fileUpload({
    useTempFiles: true,
    tempFileDir: '/tmp/'
}));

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

app.get('/enumeration', (request, result) => {
    result.sendFile(path.join(__dirname, 'enumeration', 'index.html'));
});

app.get('/enumeration/logs', (request, result) => {
    console.log("logs!");
    const logsDirectory = path.join(__dirname, 'enumeration', 'logs');
    fs.readdir(logsDirectory, (err, files) => {
        if (err) {
            console.error('Error reading logs directory:', err);
            return result.status(500).json({ error: 'Failed to read logs directory' });
        }
        result.json(files);
    });
});

app.use('/enumeration', (request, response, next) => {
    console.log("before!")
    if (!request.url.startsWith('/logs')) {
        return response.status(404).send(`<h1>Error loading file</h1><br>${request.url}<br><h2>Path out of bounds</h2>`);
    }
    console.log("after!")
    next()
});

app.get('/enumeration/logs/:filepath(*)', (request, response) => {
    console.log("filepath!");

    const filePath = `${__dirname}/enumeration/logs/${request.params.filepath}`

    if (!fs.existsSync(filePath)) {
        return response.status(404).send(`<h1>Error loading file</h1><br>${request.url}<br><h2>File does not exist</h2>`);
    }

    response.sendFile(filePath);
});

// Catch all 404 error
app.use((request, response) => {
    console.log("404!");
    return response.status(404).send(`<h1>Error loading file</h1><br>${request.url}<br><h2>Path out of bounds</h2>`);
});