## File Inclusion Challenge Walkthrough
##### by David Howe

Though we helped each other a bit with each challenge, this one was developed primarily by Demi. For Challenge 3, we're required to exploit the functionality of the app through remote file inclusion to access a file that contains the flag.

![The home page for the web app showing three challenges with the third one highlighted, describing the goal of the challenge.](rfi_1.png?raw=true)

When we press Proceed, we are taken to a page with two options. For now let's create an account.

![A basic HTML website with a link to an account creation page and a page to view an existing profile.](rfi_2.png?raw=true)

The page includes a form with account information. It includes a field for a first name, last name, and email address. Usually these would be a point of interest for me, but since the challenge is on remote file inclusion, the thing that interests me is the link for the profile picture. Let's fill out the form and make a normal account with a link to a picture.

![An account creation form with fields for a link to a profile picture, first name, last name, and email, with a Create Account button to the side.](rfi_3.png?raw=true)

Once we hit "Create Account", we are taken back to the home page with the two options from before. If we choose to view the existing account, it seems like everything works as intended.

![A webpage displaying account information of the last user registered through the form. The profile pic shows a cat using a stuffed toy as a pillow for a nap. The cat is incredibly cute.](rfi_4.png?raw=true)

Let's poke around a bit and see what we can break. First of all, I tried to use a non-image link to see if it would populate on the page, but no dice. I got the same issue when trying to change the extension in a proxy.

![An empty page with the error message "Error reading file."](rfi_5.png?raw=true)

This error isn't very descriptive, but it does tell us that the link is at least being stored. I figured given the scope of the project, there likely wasn't a database or file directory full of files for each user, so where's the next best place to store personal session data? A cookie!

!["The account viewing page with the developer window open in Firefox showing cookies under Storage. The profile_pic cookie stores an encoded link to the image on the site.](rfi_6.png?raw=true)

Sure enough, checking the cookies in my browser reveals a stored value for "profile_pic"! If we aren't able to save a malicious link to the cookie through the website, then we may be able to edit it ourselves in the browser! The hint at the start said the file would be hidden in the "/file_inclusion" directory. If you also did the other challenges, you can probably assume that the file is named "secrets.txt". Let's try to access it through the cookie.

![The account viewing page which includes the phrase "I so need a new laptop" in place of the usual profile picture.](rfi_7.png?raw=true)

And there it is! The flag is "I so need a new laptop", which certainly sounds like something Demi would say... 

In case you were wondering "can't you just got to localhost:9000/file_inclusion/secrets.txt through the browser?", that was the very first thing I tried, and thankfully he included a defense against it. Hopefully you found this challenge as interesting as I did!