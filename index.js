const express = require("express");
const app = express();
const port = process.env.PORT || 8080;
const path = require("path");
const { v4 : uuidv4 } = require("uuid");
const methodOverride = require("method-override");

app.use(express.urlencoded({extended : true}));
app.use(methodOverride('_method'))

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));

// how many post cards to show on one page (used for pagination)
const POSTS_PER_PAGE = 5;

let posts = [
    {
        id : uuidv4(),
        title : "Why I love Coding",
        username : "apnacollege",
        content : "I love Coding",
        createdAt : new Date()
    },
     {
        id : uuidv4(),
        title : "Hard Work is the key",
        username : "ishikachhikara",
        content : "Hard Work is key of success",
        createdAt : new Date()
    },
     {
        id : uuidv4(),
        title : "My first internship",
        username : "rahulkumar ",
        content : "I got selected for my first internship!!",
        createdAt : new Date()
    },
]

// small helper to format a Date into something readable in the views
function formatDate(date) {
    return new Date(date).toLocaleString("en-IN", {
        day : "numeric",
        month : "short",
        year : "numeric",
        hour : "2-digit",
        minute : "2-digit"
    });
}

app.get("/", (req, res) => {
    res.redirect("/posts");
});

app.get("/posts",(req,res) => {
    // ---- pagination ----
    let page = parseInt(req.query.page) || 1;
    if (page < 1) page = 1;

    let totalPosts = posts.length;
    let totalPages = Math.max(1, Math.ceil(totalPosts / POSTS_PER_PAGE));
    if (page > totalPages) page = totalPages;

    let start = (page - 1) * POSTS_PER_PAGE;
    let end = start + POSTS_PER_PAGE;

    // newest posts first
    let sortedPosts = [...posts].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    let postsForPage = sortedPosts.slice(start, end);

    res.render("index.ejs",{
        posts : postsForPage,
        formatDate,
        currentPage : page,
        totalPages,
        msg : req.query.msg || null
    });
});

app.get("/posts/new", (req,res) => {
    res.render("new.ejs", { error : null, old : { title : "", username : "", content : "" } })
});

app.post("/posts", (req,res) => {
    let {title, username, content} = req.body;

    // basic server-side validation, no empty title/content allowed
    if (!title || !title.trim() || !content || !content.trim()) {
        return res.status(400).render("new.ejs", {
            error : "Title and content cannot be empty.",
            old : { title, username, content }
        });
    }

    let id = uuidv4();
    posts.push({
        id,
        title : title.trim(),
        username : username && username.trim() ? username.trim() : "anonymous",
        content : content.trim(),
        createdAt : new Date()
    });
    res.redirect("/posts?msg=created");
});

app.get("/posts/:id", (req,res) => {
    let {id} = req.params;
    let post = posts.find((p) => id === p.id);
    if (!post) {
        return res.status(404).send("Post not found");
    }
    res.render("show.ejs", {post, formatDate});
});

app.patch("/posts/:id", (req,res) => {
    let{id} = req.params;
    let { title, content } = req.body;
    let post = posts.find((p) => id === p.id);

    if (!post) {
        return res.status(404).send("Post not found");
    }

    // basic server-side validation, same rule as create
    if (!title || !title.trim() || !content || !content.trim()) {
        return res.status(400).render("edit.ejs", {
            post,
            error : "Title and content cannot be empty."
        });
    }

    post.title = title.trim();
    post.content = content.trim();
    res.redirect("/posts?msg=updated");
});

app.get("/posts/:id/edit", (req,res) => {
    let{id} = req.params;
    let post = posts.find((p) => id === p.id);
    if (!post) {
        return res.status(404).send("Post not found");
    }
    res.render("edit.ejs",{post, error : null });
});

app.delete("/posts/:id", (req,res) => {
    let{id} = req.params;
    posts = posts.filter((p) => id !== p.id);
    res.redirect("/posts?msg=deleted");
});

app.listen(port, () => {
    console.log(`Listening to port : ${port}`);
});