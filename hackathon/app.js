

// ---------------------- GLOBAL VARIABLES ----------------------
var homePage = document.getElementById("home-page");
var dashboardPage = document.getElementById("dashboard-page");
var homeLink = document.getElementById("home-link");
var dashboardLink = document.getElementById("dashboard-link");
var authBtn = document.querySelector(".auth-btn");
var authModal = document.getElementById("auth-modal");
var closeModal = document.querySelector(".close");
var loginTab = document.getElementById("login-tab");
var signupTab = document.getElementById("signup-tab");
var loginFormContent = document.getElementById("login-form-content");
var signupFormContent = document.getElementById("signup-form-content");

var postsContainer = document.getElementById("posts-container");
var userPostsContainer = document.getElementById("user-posts-container");
var postForm = document.getElementById("post-form");
var postIdInput = document.getElementById("post-id");
var postTitleInput = document.getElementById("post-title");
var postDescriptionInput = document.getElementById("post-description");
var PostImageInput = document.getElementById("post-image");
var cancelEditBtn = document.getElementById("cancel-edit");

var currentUser = null;
var currentFilter = "newest"; // default filter

// ---------------------- INIT APP ----------------------
function initApp() {
    var storedUser = localStorage.getItem("currentUser");
    if (storedUser) {
        currentUser = JSON.parse(storedUser);
        updateAuthUI();
    }

    loadAllPosts();
    setupEventListeners();
}

// ---------------------- EVENT LISTENERS ----------------------
function setupEventListeners() {
    homeLink.addEventListener('click', showHomePage);
    dashboardLink.addEventListener('click', showDashboardPage);
    authBtn.addEventListener("click", toggleAuthModal);

    document.getElementById("filter-newest").addEventListener("click", () => applyFilter("newest"));
    document.getElementById("filter-oldest").addEventListener("click", () => applyFilter("oldest"));
    document.getElementById("filter-liked").addEventListener("click", () => applyFilter("liked"));

    closeModal.addEventListener("click", closeAuthModal);
    window.addEventListener('click', function (event) {
        if (event.target === authModal) closeAuthModal();
    });

    loginTab.addEventListener('click', function () {
        setActiveTab(loginTab, signupTab);
        setActiveForm(document.getElementById("login-form"), document.getElementById("signup-form"));
    });
    signupTab.addEventListener('click', function () {
        setActiveTab(signupTab, loginTab);
        setActiveForm(document.getElementById("signup-form"), document.getElementById("login-form"));
    });

    loginFormContent.addEventListener('submit', handleLogin);
    signupFormContent.addEventListener('submit', handleSignup);
    postForm.addEventListener('submit', handlePostSubmit);
    cancelEditBtn.addEventListener('click', cancelEdit);

    const toggleBtn = document.getElementById("theme-toggle");
    const icon = toggleBtn.querySelector(".icon");
    const body = document.body;

    // Load saved theme
    if (localStorage.getItem("theme") === "dark") {
        body.classList.add("dark-theme");
        icon.textContent = "☀️";
    }

    // Theme toggle
    toggleBtn.addEventListener("click", () => {
        const isDark = body.classList.toggle("dark-theme");
        icon.textContent = isDark ? "☀️" : "🌙";
        localStorage.setItem("theme", isDark ? "dark" : "light");
        icon.style.transform = "rotate(180deg)";
        setTimeout(() => (icon.style.transform = "rotate(0deg)"), 300);
    });
}

// ---------------------- NAVIGATION ----------------------
function showHomePage() {
    homePage.classList.add("active");
    dashboardPage.classList.remove("active");
}
function showDashboardPage() {
    if (!currentUser) { openAuthModal(); return; }
    homePage.classList.remove("active");
    dashboardPage.classList.add("active");
    loadUserPost();
}

// ---------------------- AUTH ----------------------
function openAuthModal() { authModal.classList.add("active"); }
function closeAuthModal() { authModal.classList.remove("active"); }
function toggleAuthModal() { if (currentUser) handleLogout(); else openAuthModal(); }

function setActiveTab(activeTab, inactiveTab) {
    activeTab.classList.add("active");
    inactiveTab.classList.remove("active");
}
function setActiveForm(activeForm, inactiveForm) {
    activeForm.classList.add("active");
    inactiveForm.classList.remove("active");
}
function updateAuthUI() {
    if (currentUser) {
        authBtn.textContent = "logout (" + currentUser.username + ")";
        dashboardLink.style.display = "block";
    } else {
        authBtn.textContent = "Login";
        dashboardLink.style.display = "none";
    }
}

function handleLogin(e) {
    e.preventDefault();
    var username = document.getElementById("login-username").value;
    var password = document.getElementById("login-password").value;
    var users = JSON.parse(localStorage.getItem("users")) || [];
    var user = users.find(u => u.username === username && u.password === password);

    if (user) {
        currentUser = user;
        localStorage.setItem("currentUser", JSON.stringify(currentUser));
        updateAuthUI();
        closeAuthModal();
        loginFormContent.reset();
        if (homePage.classList.contains("active")) showDashboardPage();
    } else alert("Invalid username or password");
}

function handleSignup(e) {
    e.preventDefault();
    var username = document.getElementById("signup-username").value;
    var password = document.getElementById("signup-password").value;
    var users = JSON.parse(localStorage.getItem("users")) || [];

    if (users.find(u => u.username === username)) { alert("Username exists!"); return; }

    var newUser = { id: Date.now().toString(), username, password };
    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));
    currentUser = newUser;
    localStorage.setItem("currentUser", JSON.stringify(currentUser));
    updateAuthUI();
    closeAuthModal();
    signupFormContent.reset();
    showDashboardPage();
}

function handleLogout() {
    currentUser = null;
    localStorage.removeItem("currentUser");
    updateAuthUI();
    showHomePage();
}

// ---------------------- POSTS ----------------------
function handlePostSubmit(e) {
    e.preventDefault();
    if (!currentUser) { openAuthModal(); return; }

    var posts = JSON.parse(localStorage.getItem("posts")) || [];
    var title = postTitleInput.value;
    var description = postDescriptionInput.value;
    var imageUrl = PostImageInput.value;
    var postId = postIdInput.value;

    if (!title || !description || !imageUrl) { alert("Fill all fields"); return; }

    if (postId) {
        var post = posts.find(p => p.id === postId && p.authorId === currentUser.id);
        post.title = title; post.description = description; post.imageUrl = imageUrl;
    } else {
        posts.push({
            id: Date.now().toString(),
            title, description, imageUrl,
            authorId: currentUser.id,
            autherUsername: currentUser.username,
            createdAt: new Date().toISOString(),
            likes: 0,
            likedBy: [],
            comments: []
        });
    }

    localStorage.setItem("posts", JSON.stringify(posts));
    resetPostForm();
    loadAllPosts();
    loadUserPost();
}

function editPost(postId) {
    if (!currentUser) return;
    var posts = JSON.parse(localStorage.getItem("posts")) || [];
    var post = posts.find(p => p.id === postId && p.authorId === currentUser.id);
    if (!post) return;

    postIdInput.value = post.id;
    postTitleInput.value = post.title;
    postDescriptionInput.value = post.description;
    PostImageInput.value = post.imageUrl;
    cancelEditBtn.style.display = "inline-block";
    document.querySelector(".post-form-container").scrollIntoView({ behavior: "smooth" });
}

function cancelEdit() { resetPostForm(); }
function resetPostForm() { postForm.reset(); postIdInput.value = ""; cancelEditBtn.style.display = "none"; }

function deletePost(postId) {
    if (!currentUser || !confirm("Are you sure?")) return;
    var posts = JSON.parse(localStorage.getItem("posts")) || [];
    posts = posts.filter(p => !(p.id === postId && p.authorId === currentUser.id));
    localStorage.setItem("posts", JSON.stringify(posts));
    loadAllPosts(); loadUserPost();
}

function handleLike(postId) {
    if (!currentUser) { openAuthModal(); return; }
    var posts = JSON.parse(localStorage.getItem("posts")) || [];
    var post = posts.find(p => p.id === postId);
    if (!post) return;
    if (!post.likedBy) post.likedBy = [];
    if (!post.likes) post.likes = 0;

    if (post.likedBy.includes(currentUser.id)) {
        post.likes--; post.likedBy = post.likedBy.filter(id => id !== currentUser.id);
    } else {
        post.likes++; post.likedBy.push(currentUser.id);
    }

    localStorage.setItem("posts", JSON.stringify(posts));
    loadAllPosts(); loadUserPost();
}

// ---------------------- FILTER ----------------------
function applyFilter(type) {
    currentFilter = type;
    document.querySelectorAll(".filter-btn").forEach(btn => btn.classList.remove("active"));
    document.getElementById("filter-" + type).classList.add("active");
    loadAllPosts();
}

// ---------------------- LOAD POSTS ----------------------
function loadAllPosts() {
    var posts = JSON.parse(localStorage.getItem("posts")) || [];

    if (currentFilter === "newest") posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    if (currentFilter === "oldest") posts.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    if (currentFilter === "liked") posts.sort((a, b) => (b.likes || 0) - (a.likes || 0));

    postsContainer.innerHTML = posts.length === 0
        ? "<p>No posts yet.</p>" : "";

    posts.forEach(post => postsContainer.appendChild(createPostElement(post, false)));
}

function loadUserPost() {
    if (!currentUser) { userPostsContainer.innerHTML = "<p>Please log in.</p>"; return; }
    var posts = JSON.parse(localStorage.getItem("posts")) || [];
    var userPosts = posts.filter(p => p.authorId === currentUser.id);
    userPosts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    userPostsContainer.innerHTML = userPosts.length === 0
        ? "<p>You haven't created any posts.</p>" : "";

    userPosts.forEach(post => userPostsContainer.appendChild(createPostElement(post, true)));
}

// ---------------------- CREATE POST ELEMENT ----------------------
function createPostElement(post, isEditable) {
    var postDiv = document.createElement("div");
    postDiv.className = "post-card";

    var imageElement = document.createElement("img");
    imageElement.className = "post-image";
    imageElement.src = post.imageUrl;
    imageElement.alt = post.title;

    var contentDiv = document.createElement("div");
    contentDiv.className = "post-content";

    var titleElement = document.createElement("h3");
    titleElement.className = "post-title";
    titleElement.textContent = post.title;

    var descriptionElement = document.createElement("p");
    descriptionElement.className = "post-description";
    descriptionElement.textContent = post.description;

    var authorTime = document.createElement("div");
    authorTime.className = "post-author-time";
    var timeString = new Date(post.createdAt).toLocaleString([], { dateStyle: "short", timeStyle: "short" });
    authorTime.textContent = `By ${post.autherUsername} • ${timeString}`;

    contentDiv.appendChild(titleElement);
    contentDiv.appendChild(descriptionElement);
    contentDiv.appendChild(authorTime);

    // Like button
    var likeBtn = document.createElement("button");
    likeBtn.className = "btn-like";
    post.likes = post.likes || 0;
    post.likedBy = post.likedBy || [];
    likeBtn.textContent = post.likedBy.includes(currentUser?.id) ? `❤️ ${post.likes}` : `🤍 ${post.likes}`;
    likeBtn.onclick = () => handleLike(post.id);

    contentDiv.appendChild(likeBtn);

    // Comment section
    var commentContainer = document.createElement("div");
    commentContainer.className = "comment-section";

    var commentInput = document.createElement("input");
    commentInput.type = "text";
    commentInput.placeholder = "Add a comment...";
    commentInput.className = "comment-input";

    var commentSubmit = document.createElement("button");
    commentSubmit.className = "btn-comment-submit";
    commentSubmit.textContent = "Post";
    commentSubmit.onclick = () => {
        if (!currentUser) { openAuthModal(); return; }
        var commentText = commentInput.value.trim();
        if (!commentText) return;

        var posts = JSON.parse(localStorage.getItem("posts")) || [];
        var currentPost = posts.find(p => p.id === post.id);
        if (!currentPost.comments) currentPost.comments = [];
        currentPost.comments.push({ user: currentUser.username, text: commentText });

        localStorage.setItem("posts", JSON.stringify(posts));
        commentInput.value = "";
        loadAllPosts(); loadUserPost();
    };

    commentContainer.appendChild(commentInput);
    commentContainer.appendChild(commentSubmit);

    var commentList = document.createElement("div");
    commentList.className = "comment-list";
    post.comments = post.comments || [];
    post.comments.forEach(c => {
        var item = document.createElement("div");
        item.className = "comment-item";
        item.textContent = `${c.user}: ${c.text}`;
        commentList.appendChild(item);
    });
    commentContainer.appendChild(commentList);

    contentDiv.appendChild(commentContainer);

    // Edit/Delete buttons
    if (isEditable) {
        var actionsDiv = document.createElement("div");
        actionsDiv.className = "post-actions";

        var editBtn = document.createElement("button");
        editBtn.className = "btn btn-edit";
        editBtn.textContent = "Edit";
        editBtn.onclick = () => editPost(post.id);

        var deleteBtn = document.createElement("button");
        deleteBtn.className = "btn btn-delete";
        deleteBtn.textContent = "Delete";
        deleteBtn.onclick = () => deletePost(post.id);

        actionsDiv.appendChild(editBtn);
        actionsDiv.appendChild(deleteBtn);
        contentDiv.appendChild(actionsDiv);
    }

    postDiv.appendChild(imageElement);
    postDiv.appendChild(contentDiv);
    return postDiv;
}

// ---------------------- INIT ----------------------
document.addEventListener("DOMContentLoaded", initApp);
