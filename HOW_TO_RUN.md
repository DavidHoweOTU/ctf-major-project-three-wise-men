## How to Run the Challenges via Docker

The web app used in these challenges will be deployed through Docker.<br>
Here is how to successfully deploy the app:

### Build the image
Within the current directory, run the following command through the terminal:
```bash
$ sudo docker build -t twm-ctf-project .
```

### Run the container
Now use the following command to run the project:
```bash
$ sudo docker run -p 9000:9000 twm-ctf-project
```

### Access the challenges
Once deployed, you can access the web app through the following link:
#### [http://localhost:9000/](http://localhost:9000/)

### Stop the container
When you are finished with the container, you can use the following commands to stop it:
```bash
$ sudo docker ps
```
Use the above command to find the container ID, then use the following command to stop the close it:
```bash
$ sudo docker stop <container_id>
```

### Remove the image from your system
When you are finished with the challenges entirely, you can remove the docker image from your device with the following command:
```bash
$ sudo docker rmi twm-ctf-project
```